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

## コイン・経験値の保護

上記の初期SQLを適用した後、リポジトリ内の`SUPABASE_ECONOMY_SECURITY.sql`をSupabase SQL Editorで実行してください。既存のセーブ表への直接書き込みを止め、認証済みプレイヤーのコイン、経験値、レベル、種・肥料在庫、栽培中の植物をサーバー側で管理します。ゲーム内の購入・栽培・収穫などもこのSQLのRPCを使うため、SQLを適用するまではログインプレイの経済機能は利用できません。

**実行前にSupabaseのバックアップを作成してください。** 経済・栽培データは移行時に引き継がず、各アカウントの初回ログイン時にサーバー初期値へ置き換えます。旧セーブがあり、チュートリアル完了済みと確認できるアカウントは20コイン、レベル0、経験値0、トマト種1個、栽培中の植物なしになります。それ以外は0コイン、レベル0、経験値0、トマト種1個から始まり、未受取のチュートリアル報酬は一度だけ受け取れます。背景設定など経済以外のセーブ項目は保持します。

ゲームオーバー時にコインが20未満で種も残っていない場合は、1アカウントにつき一度だけ、サーバーから20コインの復帰ボーナスを受け取れます。これは従来のローカル処理と異なり、ブラウザーから繰り返しコインを作れないようサーバーで回数を制限します。

SQLの更新があった場合は、バックアップ後にこのファイルの最新版をSQL Editorで再実行してください。既存の経済データは保持され、追加列や関数が更新されます。水やりの連打防止は短い間隔に制限し、植物の水分減少中に次の水やりが長時間ブロックされないようにしています。水やり不具合への補償は対象アカウントごとに一度だけ記録します。

未ログインのローカルプレイは引き続き利用できますが、ブラウザー内に保存されるため、開発者ツールによる改変防止の対象外です。
