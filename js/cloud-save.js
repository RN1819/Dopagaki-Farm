(function () {
    const supabaseClient = window.gardenSupabaseClient;
    let saveTimer = null;
    let pendingProgress = null;
    let saveInProgress = false;
    let activeSave = Promise.resolve(true);
    let saveWarningShown = false;
    const cloudSaveInterval = 5000;

    async function getAuthenticatedSession() {
        if (!supabaseClient) return null;
        const { data, error } = await supabaseClient.auth.getSession();
        if (error) throw error;
        return data.session;
    }

    function applyServerData(data) {
        if (data && data.economy && typeof window.applySecureEconomy === 'function') {
            window.applySecureEconomy(data.economy);
        }
    }

    function createRequestId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }

        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            const bytes = new Uint8Array(16);
            window.crypto.getRandomValues(bytes);
            bytes[6] = (bytes[6] & 0x0f) | 0x40;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;
            return Array.from(bytes, (byte, index) =>
                ([4, 6, 8, 10].includes(index) ? '-' : '') + byte.toString(16).padStart(2, '0')
            ).join('');
        }

        throw new Error('安全な操作IDを生成できないブラウザーです。');
    }

    async function saveToCloud(progress) {
        if (!supabaseClient) return false;

        try {
            const session = await getAuthenticatedSession();
            if (!session) return true;

            const { data, error: saveError } = await supabaseClient
                .rpc('dopagaki_save_game_progress', { p_progress: progress });
            if (saveError) throw saveError;

            applyServerData(data);
            saveWarningShown = false;
            return true;
        } catch (error) {
            console.error('ドパガキ版のクラウドセーブに失敗しました。', error);
            if (!saveWarningShown && typeof window.showNotification === 'function') {
                window.showNotification('⚠️ クラウド保存に失敗しました', 'warning');
                saveWarningShown = true;
            }
            return false;
        }
    }

    window.dopagakiSecureEconomy = {
        async initialize() {
            const session = await getAuthenticatedSession();
            if (!session) return { authenticated: false };

            const { data, error } = await supabaseClient.rpc('dopagaki_get_game_data');
            if (error) {
                error.authenticated = true;
                throw error;
            }

            applyServerData(data);
            return { authenticated: true, data };
        },
        async action(action, value, option) {
            const session = await getAuthenticatedSession();
            if (!session) return { authenticated: false };

            const { data, error } = await supabaseClient.rpc('dopagaki_economy_action', {
                p_action: action,
                p_value: value || null,
                p_option: option === true,
                p_request_id: createRequestId()
            });
            if (error) throw error;

            applyServerData({ economy: data });
            return { authenticated: true, data };
        }
    };

    window.queueCloudSave = function (progress) {
        if (!supabaseClient) return;

        pendingProgress = Object.assign(
            {},
            pendingProgress || {},
            JSON.parse(JSON.stringify(progress))
        );
        if (saveTimer !== null || saveInProgress) return;

        saveTimer = setTimeout(flushCloudSave, cloudSaveInterval);
    };

    async function flushCloudSave() {
        saveTimer = null;
        if (saveInProgress || !pendingProgress) return;

        const snapshot = pendingProgress;
        pendingProgress = null;
        saveInProgress = true;
        activeSave = saveToCloud(snapshot);
        try {
            await activeSave;
        } finally {
            saveInProgress = false;
            if (pendingProgress) {
                saveTimer = setTimeout(flushCloudSave, cloudSaveInterval);
            }
        }
    }

    window.clearCloudSave = async function (saveData) {
        if (!supabaseClient) return false;
        if (saveTimer !== null) {
            clearTimeout(saveTimer);
            saveTimer = null;
        }
        pendingProgress = null;
        if (saveInProgress) await activeSave;

        try {
            const session = await getAuthenticatedSession();
            if (!session) return true;

            const { data, error } = await supabaseClient.rpc(
                'dopagaki_reset_game_progress',
                { p_settings: saveData || {} }
            );
            if (error) throw error;

            applyServerData(data);
            saveWarningShown = false;
            return true;
        } catch (error) {
            console.error('ドパガキ版のクラウドセーブを初期化できませんでした。', error);
            if (!saveWarningShown && typeof window.showNotification === 'function') {
                window.showNotification('⚠️ Supabaseの経済保護設定が必要です', 'warning');
                saveWarningShown = true;
            }
            return false;
        }
    };
})();
