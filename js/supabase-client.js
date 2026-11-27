(function () {
    const config = window.GARDEN_SUPABASE_CONFIG;
    const projectUrl = config && typeof config.url === 'string'
        ? config.url.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '')
        : '';
    const isConfigured = config
        && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(projectUrl)
        && typeof config.publishableKey === 'string'
        && config.publishableKey.length > 0;

    if (!window.supabase || !isConfigured) {
        window.gardenSupabaseClient = null;
        window.gardenSupabaseError = !window.supabase
            ? 'Supabase SDKを読み込めませんでした。インターネット接続を確認してください。'
            : 'js/supabase-config.js にSupabaseのProject URLを設定してください。';
        console.error(window.gardenSupabaseError);
        return;
    }

    try {
        window.gardenSupabaseClient = window.supabase.createClient(
            projectUrl,
            config.publishableKey
        );
        window.gardenSupabaseError = null;
    } catch (error) {
        window.gardenSupabaseClient = null;
        window.gardenSupabaseError = 'Supabaseクライアントを初期化できませんでした。';
        console.error(window.gardenSupabaseError, error);
    }
})();
