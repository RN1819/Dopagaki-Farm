create table if not exists public.dopagaki_player_economy (
    user_id uuid primary key references auth.users (id) on delete cascade,
    coins bigint not null default 0 check (coins >= 0),
    player_exp integer not null default 0 check (player_exp between 0 and 149),
    player_level integer not null default 0 check (player_level >= 0),
    seed_inventory jsonb not null default '{"tomato":1,"blueberry":0,"kumquat":0,"hime_apple":0,"pineapple":0}'::jsonb,
    fertilizer_count integer not null default 0 check (fertilizer_count >= 0),
    super_fertilizer_count integer not null default 0 check (super_fertilizer_count >= 0),
    active_plant text check (active_plant in ('tomato', 'blueberry', 'kumquat', 'hime_apple', 'pineapple')),
    planted_at timestamptz,
    planted_tropical boolean not null default false,
    growth_credit_seconds integer not null default 0 check (growth_credit_seconds >= 0),
    growth_exp_awarded integer not null default 0 check (growth_exp_awarded >= 0),
    last_growth_xp_at timestamptz,
    tutorial_reward_claimed boolean not null default false,
    recovery_reset_used boolean not null default false,
    water_bug_compensation_used boolean not null default false,
    mission_water_count integer not null default 0 check (mission_water_count between 0 and 3),
    mission_item_count integer not null default 0 check (mission_item_count between 0 and 1),
    water_mission_claimed boolean not null default false,
    item_mission_claimed boolean not null default false,
    last_water_at timestamptz,
    last_fertilizer_at timestamptz,
    updated_at timestamptz not null default now(),
    constraint active_plant_has_start_time check ((active_plant is null) = (planted_at is null))
);

alter table public.dopagaki_player_economy
    add column if not exists recovery_reset_used boolean not null default false;
alter table public.dopagaki_player_economy
    add column if not exists water_bug_compensation_used boolean not null default false;

create table if not exists public.dopagaki_economy_action_receipts (
    user_id uuid not null references auth.users (id) on delete cascade,
    request_id uuid not null,
    action text not null,
    result jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    primary key (user_id, request_id)
);

alter table public.dopagaki_player_economy enable row level security;
alter table public.dopagaki_economy_action_receipts enable row level security;
revoke all on public.dopagaki_player_economy from public, anon, authenticated;
revoke all on public.dopagaki_economy_action_receipts from public, anon, authenticated;

drop policy if exists "Players can create their own Dopagaki saves" on public.dopagaki_player_saves;
drop policy if exists "Players can update their own Dopagaki saves" on public.dopagaki_player_saves;
drop policy if exists "Players can delete their own Dopagaki saves" on public.dopagaki_player_saves;
drop policy if exists "Players can read their own Dopagaki saves" on public.dopagaki_player_saves;
create policy "Players can read their own Dopagaki saves"
    on public.dopagaki_player_saves for select
    using (auth.uid() = user_id);

revoke all on public.dopagaki_player_saves from public, anon, authenticated;
grant select on public.dopagaki_player_saves to authenticated;

create or replace function public.dopagaki_ensure_economy()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_user_id uuid := auth.uid();
    v_save_data jsonb;
    v_legacy_save boolean := false;
    v_tutorial_claimed boolean := false;
    v_initial_coins integer := 0;
    v_player_name text;
begin
    if v_user_id is null then
        raise exception 'ログインが必要です。' using errcode = '28000';
    end if;

    select save_data
      into v_save_data
      from public.dopagaki_player_saves
     where user_id = v_user_id
     for update;

    if not found then
        select coalesce(nullif(split_part(email, '@', 1), ''), 'Player')
          into v_player_name
          from auth.users
         where id = v_user_id;

        insert into public.dopagaki_player_saves (user_id, player_name, save_data)
        values (v_user_id, coalesce(v_player_name, 'Player'), '{}'::jsonb)
        on conflict (user_id) do nothing;
    else
        v_legacy_save := jsonb_typeof(v_save_data) = 'object'
            and v_save_data ? 'version'
            and coalesce(v_save_data ->> 'version', '') = '1';
        v_tutorial_claimed := v_legacy_save
            and coalesce(v_save_data ->> 'tutorialActive', 'false') = 'false';
        if v_legacy_save and v_tutorial_claimed then
            v_initial_coins := 20;
        end if;
    end if;

    insert into public.dopagaki_player_economy (
        user_id,
        coins,
        seed_inventory,
        tutorial_reward_claimed
    )
    values (
        v_user_id,
        v_initial_coins,
        '{"tomato":1,"blueberry":0,"kumquat":0,"hime_apple":0,"pineapple":0}'::jsonb,
        v_tutorial_claimed
    )
    on conflict (user_id) do nothing;
end;
$$;

create or replace function public.dopagaki_award_exp(p_user_id uuid, p_amount integer)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_total integer;
    v_level integer;
begin
    if p_amount <= 0 then
        return;
    end if;

    select player_exp + p_amount, player_level
      into v_total, v_level
      from public.dopagaki_player_economy
     where user_id = p_user_id
     for update;

    while v_total >= 150 loop
        v_total := v_total - 150;
        v_level := v_level + 1;
    end loop;

    update public.dopagaki_player_economy
       set player_exp = v_total,
           player_level = v_level,
           updated_at = clock_timestamp()
     where user_id = p_user_id;
end;
$$;

create or replace function public.dopagaki_sync_growth_exp(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_economy public.dopagaki_player_economy%rowtype;
    v_elapsed integer;
    v_cap integer;
    v_award integer;
begin
    select *
      into v_economy
      from public.dopagaki_player_economy
     where user_id = p_user_id
     for update;

    if not found or v_economy.active_plant is null then
        return;
    end if;

    v_cap := case when v_economy.active_plant = 'pineapple' then 120 else 40 end;
    if v_economy.growth_exp_awarded >= v_cap then
        return;
    end if;

    if v_economy.last_growth_xp_at is null then
        update public.dopagaki_player_economy
           set last_growth_xp_at = clock_timestamp()
         where user_id = p_user_id;
        return;
    end if;

    v_elapsed := greatest(
        0,
        floor(extract(epoch from (clock_timestamp() - v_economy.last_growth_xp_at)))::integer
    );
    v_award := least(v_elapsed * 2, v_cap - v_economy.growth_exp_awarded);
    if v_award <= 0 then
        return;
    end if;

    update public.dopagaki_player_economy
       set growth_exp_awarded = growth_exp_awarded + v_award,
           last_growth_xp_at = last_growth_xp_at + make_interval(secs => v_elapsed),
           updated_at = clock_timestamp()
     where user_id = p_user_id;

    perform public.dopagaki_award_exp(p_user_id, v_award);
end;
$$;

create or replace function public.dopagaki_economy_state(
    p_user_id uuid,
    p_action text default null,
    p_reward_coins integer default 0,
    p_reward_exp integer default 0
)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
    select jsonb_build_object(
        'coins', e.coins,
        'playerExp', e.player_exp,
        'playerLevel', e.player_level,
        'seedInventory', e.seed_inventory,
        'fertilizerCount', e.fertilizer_count,
        'superFertilizerCount', e.super_fertilizer_count,
        'currentPlantId', coalesce(e.active_plant, 'tomato'),
        'canChooseSeed', e.active_plant is null,
        'tutorialRewardClaimed', e.tutorial_reward_claimed,
        'recoveryResetUsed', e.recovery_reset_used,
        'missionWaterCount', e.mission_water_count,
        'missionItemCount', e.mission_item_count,
        'waterMissionClaimed', e.water_mission_claimed,
        'itemMissionClaimed', e.item_mission_claimed,
        'action', p_action,
        'rewardCoins', p_reward_coins,
        'rewardExp', p_reward_exp
    )
      from public.dopagaki_player_economy e
     where e.user_id = p_user_id;
$$;

create or replace function public.dopagaki_get_game_data()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_user_id uuid := auth.uid();
    v_save_data jsonb;
    v_economy public.dopagaki_player_economy%rowtype;
    v_growth numeric := 0;
    v_stage text := '種';
    v_elapsed numeric := 0;
    v_growth_seconds numeric;
    v_base_seconds integer;
    v_tropical_multiplier numeric;
begin
    perform public.dopagaki_ensure_economy();
    perform public.dopagaki_sync_growth_exp(v_user_id);

    select save_data
      into v_save_data
      from public.dopagaki_player_saves
     where user_id = v_user_id;

    select *
      into v_economy
      from public.dopagaki_player_economy
     where user_id = v_user_id;

    if v_economy.active_plant is not null then
        v_base_seconds := case when v_economy.active_plant = 'pineapple' then 60 else 20 end;
        v_tropical_multiplier := case when v_economy.planted_tropical then 1.5 else 1 end;
        v_elapsed := greatest(0, extract(epoch from (clock_timestamp() - v_economy.planted_at)));
        v_growth_seconds := (v_elapsed + v_economy.growth_credit_seconds) * v_tropical_multiplier;
        v_growth := least(1000, round(1000 * v_growth_seconds / v_base_seconds));
        v_stage := case
            when v_growth >= 1000 then '実り成樹'
            when v_growth >= 600 then '成樹'
            when v_growth >= 400 then '若葉'
            when v_growth >= 200 then '芽'
            else '種'
        end;

        v_save_data := coalesce(v_save_data, '{}'::jsonb) || jsonb_build_object(
            'currentPlantId', v_economy.active_plant,
            'canChooseSeed', false,
            'stage', v_stage,
            'growth', v_growth,
            'gameActive', v_growth < 1000,
            'water', 30,
            'rootRot', false,
            'rootRotSeverity', 0,
            'fertilizerTimer', 0,
            'fertilizerPower', 0,
            'fertilizerCooldown', 0
        );
    else
        v_save_data := coalesce(v_save_data, '{}'::jsonb) || jsonb_build_object(
            'currentPlantId', 'tomato',
            'canChooseSeed', true,
            'stage', '種',
            'growth', 0,
            'gameActive', true,
            'water', 30,
            'rootRot', false,
            'rootRotSeverity', 0,
            'fertilizerTimer', 0,
            'fertilizerPower', 0,
            'fertilizerCooldown', 0
        );
    end if;

    v_save_data := v_save_data || jsonb_build_object(
        'coins', v_economy.coins,
        'playerExp', v_economy.player_exp,
        'playerLevel', v_economy.player_level,
        'seedInventory', v_economy.seed_inventory,
        'fertilizerCount', v_economy.fertilizer_count,
        'superFertilizerCount', v_economy.super_fertilizer_count,
        'missionWaterCount', v_economy.mission_water_count,
        'missionItemCount', v_economy.mission_item_count,
        'waterMissionClaimed', v_economy.water_mission_claimed,
        'itemMissionClaimed', v_economy.item_mission_claimed,
        'tutorialActive', not v_economy.tutorial_reward_claimed,
        'tutorialStep', 'plant',
        'tutorialSecondsRemaining', 15
    );

    return jsonb_build_object(
        'saveData', v_save_data,
        'economy', public.dopagaki_economy_state(v_user_id)
    );
end;
$$;

create or replace function public.dopagaki_save_game_progress(p_progress jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_user_id uuid := auth.uid();
    v_progress jsonb;
    v_economy public.dopagaki_player_economy%rowtype;
    v_player_name text;
begin
    if jsonb_typeof(p_progress) is distinct from 'object' then
        raise exception 'ゲームデータの形式が正しくありません。' using errcode = '22023';
    end if;

    perform public.dopagaki_ensure_economy();
    perform public.dopagaki_sync_growth_exp(v_user_id);

    select save_data
      into v_progress
      from public.dopagaki_player_saves
     where user_id = v_user_id;

    select *
      into v_economy
      from public.dopagaki_player_economy
     where user_id = v_user_id;

    v_progress := coalesce(v_progress, '{}'::jsonb) || p_progress;
    v_progress := v_progress || jsonb_build_object(
        'coins', v_economy.coins,
        'playerExp', v_economy.player_exp,
        'playerLevel', v_economy.player_level,
        'seedInventory', v_economy.seed_inventory,
        'fertilizerCount', v_economy.fertilizer_count,
        'superFertilizerCount', v_economy.super_fertilizer_count,
        'missionWaterCount', v_economy.mission_water_count,
        'missionItemCount', v_economy.mission_item_count,
        'waterMissionClaimed', v_economy.water_mission_claimed,
        'itemMissionClaimed', v_economy.item_mission_claimed,
        'currentPlantId', coalesce(v_economy.active_plant, 'tomato'),
        'canChooseSeed', v_economy.active_plant is null,
        'tutorialActive', not v_economy.tutorial_reward_claimed
    );

    select coalesce(nullif(split_part(email, '@', 1), ''), 'Player')
      into v_player_name
      from auth.users
     where id = v_user_id;

    update public.dopagaki_player_saves
       set save_data = v_progress,
           player_name = coalesce(v_player_name, player_name),
           updated_at = clock_timestamp()
     where user_id = v_user_id;

    return jsonb_build_object(
        'saveData', v_progress,
        'economy', public.dopagaki_economy_state(v_user_id)
    );
end;
$$;

create or replace function public.dopagaki_reset_game_progress(p_settings jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_user_id uuid := auth.uid();
    v_settings jsonb := coalesce(p_settings, '{}'::jsonb);
begin
    perform public.dopagaki_ensure_economy();
    perform public.dopagaki_sync_growth_exp(v_user_id);

    update public.dopagaki_player_economy
       set active_plant = null,
           planted_at = null,
           planted_tropical = false,
           growth_credit_seconds = 0,
           growth_exp_awarded = 0,
           last_growth_xp_at = null,
           last_water_at = null,
           updated_at = clock_timestamp()
     where user_id = v_user_id;

    update public.dopagaki_player_saves
       set save_data = jsonb_strip_nulls(jsonb_build_object(
               'bgmEnabled', v_settings -> 'bgmEnabled',
               'backgroundProgress', v_settings -> 'backgroundProgress'
           )),
           updated_at = clock_timestamp()
     where user_id = v_user_id;

    return public.dopagaki_get_game_data();
end;
$$;

create or replace function public.dopagaki_economy_action(
    p_action text,
    p_value text default null,
    p_option boolean default false,
    p_request_id uuid default gen_random_uuid()
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_user_id uuid := auth.uid();
    v_economy public.dopagaki_player_economy%rowtype;
    v_receipt jsonb;
    v_rows integer;
    v_price integer;
    v_level_required integer;
    v_reward_coins integer := 0;
    v_reward_exp integer := 0;
    v_growth_xp integer := 0;
    v_base_seconds integer;
    v_required_seconds integer;
    v_tropical_multiplier numeric;
    v_fertilizer_seconds integer;
    v_now timestamptz := clock_timestamp();
begin
    if v_user_id is null then
        raise exception 'ログインが必要です。' using errcode = '28000';
    end if;
    if p_action is null or p_action not in (
        'buy_item', 'plant_seed', 'abandon_plant', 'harvest', 'restart_from_midpoint',
        'tutorial_reward', 'water', 'use_fertilizer', 'treat_root_rot'
    ) then
        raise exception '許可されていない操作です。' using errcode = '22023';
    end if;
    if p_option is null then
        raise exception '操作オプションが正しくありません。' using errcode = '22023';
    end if;

    perform public.dopagaki_ensure_economy();

    delete from public.dopagaki_economy_action_receipts
     where user_id = v_user_id
       and created_at < v_now - interval '30 days';

    insert into public.dopagaki_economy_action_receipts (user_id, request_id, action)
    values (v_user_id, p_request_id, p_action)
    on conflict (user_id, request_id) do nothing;
    get diagnostics v_rows = row_count;
    if v_rows = 0 then
        select result
          into v_receipt
          from public.dopagaki_economy_action_receipts
         where user_id = v_user_id
           and request_id = p_request_id;
        return v_receipt;
    end if;

    select *
      into v_economy
      from public.dopagaki_player_economy
     where user_id = v_user_id
     for update;
    v_now := clock_timestamp();

    if p_action = 'restart_from_midpoint' then
        if v_economy.recovery_reset_used then
            raise exception 'やり直し救済は1アカウントにつき1回までです。' using errcode = '22023';
        end if;
        if v_economy.coins >= 20
            or coalesce((v_economy.seed_inventory ->> 'tomato')::integer, 0) > 0
            or coalesce((v_economy.seed_inventory ->> 'blueberry')::integer, 0) > 0
            or coalesce((v_economy.seed_inventory ->> 'kumquat')::integer, 0) > 0
            or coalesce((v_economy.seed_inventory ->> 'hime_apple')::integer, 0) > 0
            or coalesce((v_economy.seed_inventory ->> 'pineapple')::integer, 0) > 0 then
            raise exception 'まだやり直し救済が必要な状態ではありません。' using errcode = '22023';
        end if;

        update public.dopagaki_player_economy
           set coins = 20,
               player_exp = 0,
               player_level = 0,
               seed_inventory = '{"tomato":0,"blueberry":0,"kumquat":0,"hime_apple":0,"pineapple":0}'::jsonb,
               fertilizer_count = 0,
               super_fertilizer_count = 0,
               active_plant = null,
               planted_at = null,
               planted_tropical = false,
               growth_credit_seconds = 0,
               growth_exp_awarded = 0,
               last_growth_xp_at = null,
               last_water_at = null,
               tutorial_reward_claimed = true,
               recovery_reset_used = true,
               mission_water_count = 0,
               mission_item_count = 0,
               water_mission_claimed = false,
               item_mission_claimed = false,
               last_fertilizer_at = null,
               updated_at = v_now
         where user_id = v_user_id;
        v_reward_coins := 20 - v_economy.coins;

    elsif p_action = 'buy_item' then
        select item.price, item.level_required
          into v_price, v_level_required
          from (values
              ('fertilizer', 20, 1),
              ('super_fertilizer', 150, 5),
              ('tomato', 20, 0),
              ('blueberry', 50, 3),
              ('kumquat', 100, 5),
              ('hime_apple', 200, 8),
              ('pineapple', 500, 50)
          ) as item(id, price, level_required)
         where item.id = p_value;

        if not found then
            raise exception '商品が見つかりません。' using errcode = '22023';
        end if;
        if v_economy.player_level < v_level_required then
            raise exception 'レベルが足りません。' using errcode = '22023';
        end if;
        if v_economy.coins < v_price then
            raise exception 'コインが足りません。' using errcode = '22023';
        end if;

        update public.dopagaki_player_economy
           set coins = coins - v_price,
               fertilizer_count = fertilizer_count + case when p_value = 'fertilizer' then 1 else 0 end,
               super_fertilizer_count = super_fertilizer_count + case when p_value = 'super_fertilizer' then 1 else 0 end,
               seed_inventory = case
                   when p_value in ('tomato', 'blueberry', 'kumquat', 'hime_apple', 'pineapple')
                   then jsonb_set(seed_inventory, array[p_value], to_jsonb(coalesce((seed_inventory ->> p_value)::integer, 0) + 1), true)
                   else seed_inventory
               end,
               updated_at = v_now
         where user_id = v_user_id;
        v_reward_coins := -v_price;

    elsif p_action = 'plant_seed' then
        if p_value is null or p_value not in ('tomato', 'blueberry', 'kumquat', 'hime_apple', 'pineapple') then
            raise exception '種の種類が正しくありません。' using errcode = '22023';
        end if;
        v_level_required := case p_value
            when 'tomato' then 0
            when 'blueberry' then 3
            when 'kumquat' then 5
            when 'hime_apple' then 8
            when 'pineapple' then 50
        end;
        if v_economy.player_level < v_level_required then
            raise exception 'この種はレベルが足りません。' using errcode = '22023';
        end if;
        if v_economy.active_plant is not null then
            raise exception '現在の植物を収穫または植え替えてください。' using errcode = '22023';
        end if;
        if not v_economy.tutorial_reward_claimed and p_value <> 'tomato' then
            raise exception 'チュートリアルではトマトを選んでください。' using errcode = '22023';
        end if;
        if coalesce((v_economy.seed_inventory ->> p_value)::integer, 0) <= 0 then
            raise exception 'その種はありません。' using errcode = '22023';
        end if;
        if p_value = 'pineapple' and v_economy.player_level < 50 then
            raise exception 'パイナップルはレベル50で解放されます。' using errcode = '22023';
        end if;
        if p_option and (p_value <> 'pineapple' or v_economy.player_level < 50) then
            raise exception 'トロピカル効果は解放されていません。' using errcode = '22023';
        end if;

        update public.dopagaki_player_economy
           set seed_inventory = jsonb_set(
                   seed_inventory,
                   array[p_value],
                   to_jsonb((seed_inventory ->> p_value)::integer - 1),
                   true
               ),
               active_plant = p_value,
               planted_at = v_now,
               planted_tropical = p_option,
               growth_credit_seconds = 0,
               growth_exp_awarded = 0,
               last_growth_xp_at = v_now,
               last_water_at = null,
               last_fertilizer_at = null,
               updated_at = v_now
         where user_id = v_user_id;

    elsif p_action = 'abandon_plant' then
        if v_economy.active_plant is null then
            raise exception '栽培中の植物がありません。' using errcode = '22023';
        end if;

        perform public.dopagaki_sync_growth_exp(v_user_id);
        update public.dopagaki_player_economy
           set active_plant = null,
               planted_at = null,
               planted_tropical = false,
               growth_credit_seconds = 0,
               growth_exp_awarded = 0,
               last_growth_xp_at = null,
               last_water_at = null,
               updated_at = v_now
         where user_id = v_user_id;

    elsif p_action = 'harvest' then
        if v_economy.active_plant is null then
            raise exception '栽培中の植物がありません。' using errcode = '22023';
        end if;
        v_base_seconds := case when v_economy.active_plant = 'pineapple' then 60 else 20 end;
        v_tropical_multiplier := case when v_economy.planted_tropical then 1.5 else 1 end;
        v_required_seconds := greatest(
            1,
            ceil(v_base_seconds / v_tropical_multiplier - v_economy.growth_credit_seconds)::integer
        );
        if v_now < v_economy.planted_at + make_interval(secs => v_required_seconds) then
            raise exception 'まだ収穫できません。植物が育つまでお世話を続けてください。' using errcode = '22023';
        end if;

        v_reward_coins := case v_economy.active_plant
            when 'tomato' then 50
            when 'blueberry' then 80
            when 'kumquat' then 150
            when 'hime_apple' then 300
            when 'pineapple' then 700
        end;
        perform public.dopagaki_sync_growth_exp(v_user_id);
        update public.dopagaki_player_economy
           set coins = coins + v_reward_coins,
               active_plant = null,
               planted_at = null,
               planted_tropical = false,
               growth_credit_seconds = 0,
               growth_exp_awarded = 0,
               last_growth_xp_at = null,
               last_water_at = null,
               updated_at = v_now
         where user_id = v_user_id;
        v_reward_exp := 60;
        perform public.dopagaki_award_exp(v_user_id, v_reward_exp);

    elsif p_action = 'tutorial_reward' then
        if not v_economy.tutorial_reward_claimed then
            update public.dopagaki_player_economy
               set coins = coins + 20,
                   tutorial_reward_claimed = true,
                   active_plant = null,
                   planted_at = null,
                   planted_tropical = false,
                   growth_credit_seconds = 0,
                   growth_exp_awarded = 0,
                   last_growth_xp_at = null,
                   updated_at = v_now
             where user_id = v_user_id;
            v_reward_coins := 20;
        end if;

    elsif p_action = 'water' then
        if v_economy.active_plant is null then
            raise exception '栽培中の植物がありません。' using errcode = '22023';
        end if;
        if not v_economy.tutorial_reward_claimed then
            null;
        else
            if v_economy.last_water_at is not null
                and v_now < v_economy.last_water_at + interval '500 milliseconds' then
                raise exception '水やりは少し待ってから行ってください。' using errcode = '22023';
            end if;
            update public.dopagaki_player_economy
               set mission_water_count = least(3, mission_water_count + 1),
                   last_water_at = v_now,
                   updated_at = v_now
             where user_id = v_user_id;

            select *
              into v_economy
              from public.dopagaki_player_economy
             where user_id = v_user_id
             for update;
            if v_economy.mission_water_count = 3 and not v_economy.water_mission_claimed then
                update public.dopagaki_player_economy
                   set coins = coins + 30,
                       water_mission_claimed = true,
                       updated_at = v_now
                 where user_id = v_user_id;
                v_reward_coins := v_reward_coins + 30;
                v_reward_exp := v_reward_exp + 10;
                perform public.dopagaki_award_exp(v_user_id, 10);
            end if;
        end if;

    elsif p_action = 'use_fertilizer' then
        if v_economy.active_plant is null then
            raise exception '栽培中の植物がありません。' using errcode = '22023';
        end if;
        if v_economy.last_fertilizer_at is not null
            and v_now < v_economy.last_fertilizer_at + interval '10 seconds' then
            raise exception '肥料はあとで使用できます。' using errcode = '22023';
        end if;
        if p_value = 'fertilizer' then
            if v_economy.fertilizer_count <= 0 then
                raise exception '肥料がありません。' using errcode = '22023';
            end if;
            v_fertilizer_seconds := 5;
            update public.dopagaki_player_economy
               set fertilizer_count = fertilizer_count - 1,
                   growth_credit_seconds = least(
                       case when active_plant = 'pineapple' then 59 else 19 end,
                       growth_credit_seconds + v_fertilizer_seconds
                   ),
                   last_fertilizer_at = v_now,
                   updated_at = v_now
             where user_id = v_user_id;
        elsif p_value = 'super_fertilizer' then
            if v_economy.super_fertilizer_count <= 0 then
                raise exception 'スーパー栄養剤がありません。' using errcode = '22023';
            end if;
            v_fertilizer_seconds := 9;
            update public.dopagaki_player_economy
               set super_fertilizer_count = super_fertilizer_count - 1,
                   growth_credit_seconds = least(
                       case when active_plant = 'pineapple' then 59 else 19 end,
                       growth_credit_seconds + v_fertilizer_seconds
                   ),
                   last_fertilizer_at = v_now,
                   updated_at = v_now
             where user_id = v_user_id;
        else
            raise exception '肥料の種類が正しくありません。' using errcode = '22023';
        end if;

        if v_economy.tutorial_reward_claimed then
            update public.dopagaki_player_economy
               set mission_item_count = 1,
                   updated_at = v_now
             where user_id = v_user_id;
            select *
              into v_economy
              from public.dopagaki_player_economy
             where user_id = v_user_id
             for update;
            if v_economy.mission_item_count = 1 and not v_economy.item_mission_claimed then
                update public.dopagaki_player_economy
                   set coins = coins + 50,
                       item_mission_claimed = true,
                       updated_at = v_now
                 where user_id = v_user_id;
                v_reward_coins := 50;
                v_reward_exp := 30;
                perform public.dopagaki_award_exp(v_user_id, 30);
            end if;
        end if;
    elsif p_action = 'treat_root_rot' then
        if v_economy.active_plant is null then
            raise exception '栽培中の植物がありません。' using errcode = '22023';
        end if;
        if v_economy.coins < 30 then
            raise exception 'コインが足りません。' using errcode = '22023';
        end if;
        update public.dopagaki_player_economy
           set coins = coins - 30,
               updated_at = v_now
         where user_id = v_user_id;
        v_reward_coins := -30;
    end if;

    select *
      into v_economy
      from public.dopagaki_player_economy
     where user_id = v_user_id
     for update;
    if v_economy.water_mission_claimed and v_economy.item_mission_claimed then
        update public.dopagaki_player_economy
           set mission_water_count = 0,
               mission_item_count = 0,
               water_mission_claimed = false,
               item_mission_claimed = false,
               updated_at = v_now
         where user_id = v_user_id;
    end if;

    select *
      into v_economy
      from public.dopagaki_player_economy
     where user_id = v_user_id;
    v_receipt := public.dopagaki_economy_state(
        v_user_id,
        p_action,
        v_reward_coins,
        v_reward_exp
    );
    update public.dopagaki_economy_action_receipts
       set result = v_receipt
     where user_id = v_user_id
       and request_id = p_request_id;

    return v_receipt;
end;
$$;

revoke all on function public.dopagaki_ensure_economy() from public, anon, authenticated;
revoke all on function public.dopagaki_award_exp(uuid, integer) from public, anon, authenticated;
revoke all on function public.dopagaki_sync_growth_exp(uuid) from public, anon, authenticated;
revoke all on function public.dopagaki_economy_state(uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.dopagaki_get_game_data() from public, anon;
revoke all on function public.dopagaki_save_game_progress(jsonb) from public, anon;
revoke all on function public.dopagaki_reset_game_progress(jsonb) from public, anon;
revoke all on function public.dopagaki_economy_action(text, text, boolean, uuid) from public, anon;

grant execute on function public.dopagaki_get_game_data() to authenticated;
grant execute on function public.dopagaki_save_game_progress(jsonb) to authenticated;
grant execute on function public.dopagaki_reset_game_progress(jsonb) to authenticated;
grant execute on function public.dopagaki_economy_action(text, text, boolean, uuid) to authenticated;
