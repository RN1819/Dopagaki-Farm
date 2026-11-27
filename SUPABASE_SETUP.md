# Supabase設定（ドパガキ版）

通常版と同じSupabaseプロジェクトを使います。新しいプロジェクトを作る必要はありません。`js/supabase-config.js`には通常版と同じProject URL・Publishable keyを設定済みです。Authのアカウントは共有し、ゲームデータは通常版の`player_saves`と混ざらないよう、ドパガキ版専用の`dopagaki_player_saves`テーブルに保存します。

既存プロジェクトのSQL Editorで、次のSQLを一度実行してください。

```sql
create table if not exists public.dopagaki_player_saves (
    user_id uuid primary key references auth.users (id) on delete cascade,
    player_name text not null,
    save_data jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

alter table public.dopagaki_player_saves enable row level security;

drop policy if exists "Players can read their own Dopagaki saves" on public.dopagaki_player_saves;
create policy "Players can read their own Dopagaki saves"
    on public.dopagaki_player_saves for select
    using (auth.uid() = user_id);

drop policy if exists "Players can create their own Dopagaki saves" on public.dopagaki_player_saves;
create policy "Players can create their own Dopagaki saves"
    on public.dopagaki_player_saves for insert
    with check (auth.uid() = user_id);

drop policy if exists "Players can update their own Dopagaki saves" on public.dopagaki_player_saves;
create policy "Players can update their own Dopagaki saves"
    on public.dopagaki_player_saves for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

grant select, insert, update on public.dopagaki_player_saves to authenticated;
```

`start.html`をWebサーバー経由で開き、通常版で使っているIDとパスワードで「ログイン」してください。同じIDを新規作成する必要はありません。ゲームIDは`@game.local`形式のメールアドレスとして認証するため、Supabase Authのメール確認は無効にしてください。
