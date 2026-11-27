(function () {
    const saveTable = 'dopagaki_player_saves';
    const supabaseClient = window.gardenSupabaseClient;
    let saveTimer = null;
    let pendingProgress = null;
    let saveInProgress = false;
    let activeSave = Promise.resolve(true);
    let saveWarningShown = false;
    const cloudSaveInterval = 5000;

    async function saveToCloud(progress) {
        if (!supabaseClient) return false;

        try {
            const { data, error: authError } = await supabaseClient.auth.getSession();
            if (authError) throw authError;
            if (!data.session) return true;

            const { error: saveError } = await supabaseClient
                .from(saveTable)
                .upsert({
                    user_id: data.session.user.id,
                    player_name: (data.session.user.email || '').replace('@game.local', ''),
                    save_data: progress,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'user_id' });
            if (saveError) throw saveError;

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

    window.queueCloudSave = function (progress) {
        if (!supabaseClient) return;

        pendingProgress = JSON.parse(JSON.stringify(progress));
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
        return saveToCloud(saveData);
    };
})();
