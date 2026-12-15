(function () {
    const progressStorageKey = 'gardenGameProgress';
    const bgmStorageKey = 'dopagakiGardenGameBgm';
    const backgroundProgressStorageKey = 'dopagakiGardenBackgroundProgress';
    const saveTable = 'dopagaki_player_saves';
    const howToDialog = document.getElementById('how-to-dialog');
    const continueLink = document.getElementById('continue-link');
    const authForm = document.getElementById('auth-form');
    const loggedInInfo = document.getElementById('logged-in-info');
    const currentPlayerName = document.getElementById('current-player-name');
    const accountNote = document.getElementById('account-note');
    const accountBox = document.getElementById('account-box');
    const accountOverlay = document.getElementById('account-overlay');
    const accountOpenButton = document.getElementById('account-open');
    const supabaseClient = window.gardenSupabaseClient;

    function openAccountPanel() {
        accountBox.classList.add('open');
        accountOverlay.hidden = false;
        accountOpenButton.setAttribute('aria-expanded', 'true');
        document.getElementById('player-id-input').focus();
    }

    function closeAccountPanel() {
        accountBox.classList.remove('open');
        accountOverlay.hidden = true;
        accountOpenButton.setAttribute('aria-expanded', 'false');
    }

    function setAccountMessage(message) {
        accountNote.textContent = message;
    }

    function syncBackgroundProgress(progress) {
        if (progress
            && Number.isInteger(progress.completedHarvests)
            && progress.completedHarvests >= 0
            && ['normal', 'garden', 'tropical'].includes(progress.selectedBackground)
            && typeof progress.tropicalUnlocked === 'boolean') {
            localStorage.setItem(backgroundProgressStorageKey, JSON.stringify(progress));
        } else {
            localStorage.removeItem(backgroundProgressStorageKey);
        }
    }

    function readBackgroundProgress() {
        const storedProgress = localStorage.getItem(backgroundProgressStorageKey);
        if (!storedProgress) return null;

        try {
            return JSON.parse(storedProgress);
        } catch (error) {
            console.error('背景進捗を読み込めませんでした。', error);
            localStorage.removeItem(backgroundProgressStorageKey);
            return null;
        }
    }

    function setAuthEnabled(enabled) {
        document.querySelectorAll('#auth-form input, #auth-form button').forEach(element => {
            element.disabled = !enabled;
        });
    }

    function validateInputs(id, password) {
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(id)) {
            alert('IDは3〜20文字の半角英数字（または _ ）で入力してください。');
            return false;
        }
        if (password.length < 6) {
            alert('パスワードは6文字以上で入力してください。');
            return false;
        }
        return true;
    }

    function updateContinueLink(saveData) {
        continueLink.hidden = !saveData
            || saveData.version !== 1
            || saveData.tutorialActive !== false;
    }

    function loadLocalSave() {
        const storedSave = localStorage.getItem(progressStorageKey);
        if (!storedSave) {
            updateContinueLink(null);
            return;
        }

        try {
            updateContinueLink(JSON.parse(storedSave));
        } catch (error) {
            console.error('ローカルのゲーム進捗を読み込めませんでした。', error);
            setAccountMessage('この端末の保存データを読み込めませんでした。');
            updateContinueLink(null);
        }
    }

    async function checkAuthAndLoadSave() {
        if (!supabaseClient) {
            authForm.hidden = false;
            loggedInInfo.hidden = true;
            accountOpenButton.textContent = '☁️ データ引き継ぎ・ログイン';
            setAuthEnabled(false);
            setAccountMessage(window.gardenSupabaseError);
            loadLocalSave();
            return;
        }

        setAuthEnabled(true);
        try {
            const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
            if (sessionError) throw sessionError;

            let user = null;
            if (sessionData.session) {
                const { data, error } = await supabaseClient.auth.getUser();
                if (error) throw error;
                user = data.user;
            }

            if (!user) {
                authForm.hidden = false;
                loggedInInfo.hidden = true;
                accountOpenButton.textContent = '☁️ データ引き継ぎ・ログイン';
                setAccountMessage('※通常版と同じID・パスワードで遊べます');
                loadLocalSave();
                return;
            }

            authForm.hidden = true;
            loggedInInfo.hidden = false;
            currentPlayerName.textContent = (user.email || '').replace('@game.local', '');
            accountOpenButton.textContent = '👤 アカウント';

            const { data: saveRow, error: saveError } = await supabaseClient
                .from(saveTable)
                .select('save_data')
                .eq('user_id', user.id)
                .maybeSingle();
            if (saveError) throw saveError;

            if (saveRow && saveRow.save_data && typeof saveRow.save_data.bgmEnabled === 'boolean') {
                localStorage.setItem(bgmStorageKey, saveRow.save_data.bgmEnabled ? 'on' : 'off');
            }
            syncBackgroundProgress(saveRow && saveRow.save_data
                ? saveRow.save_data.backgroundProgress
                : null);
            if (saveRow && saveRow.save_data && Object.keys(saveRow.save_data).length > 0) {
                localStorage.setItem(progressStorageKey, JSON.stringify(saveRow.save_data));
                updateContinueLink(saveRow.save_data);
            } else {
                updateContinueLink(null);
            }
        } catch (error) {
            console.error('アカウントまたはクラウドセーブを読み込めませんでした。', error);
            setAccountMessage('Supabaseに接続できません。設定・テーブル・RLSを確認してください。');
            loadLocalSave();
        }
    }

    async function register() {
        const id = document.getElementById('player-id-input').value.trim();
        const password = document.getElementById('player-pw-input').value;
        if (!validateInputs(id, password)) return;

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email: `${id}@game.local`,
                password
            });
            if (error) throw error;
            if (!data.user) throw new Error('登録ユーザーを取得できませんでした。');
            if (!data.session) {
                alert('登録は完了しましたがログインされていません。Authのメール確認設定をOFFにしてください。');
                return;
            }

            const { error: saveError } = await supabaseClient
                .from(saveTable)
                .upsert({
                    user_id: data.user.id,
                    player_name: id,
                    save_data: {}
                }, { onConflict: 'user_id' });
            if (saveError) throw saveError;

            alert(`ID「${id}」を作成しました！`);
            localStorage.removeItem(progressStorageKey);
            localStorage.removeItem(backgroundProgressStorageKey);
            await checkAuthAndLoadSave();
            closeAccountPanel();
        } catch (error) {
            console.error('アカウントを作成できませんでした。', error);
            const message = error instanceof Error ? error.message : String(error);
            if (message.toLowerCase().includes('email rate limit exceeded')) {
                alert('Supabase Authのメール送信制限に達しています。しばらく待ち、メール確認設定を確認してから再試行してください。');
                return;
            }
            alert(`登録に失敗しました: ${message}`);
        }
    }

    async function login() {
        const id = document.getElementById('player-id-input').value.trim();
        const password = document.getElementById('player-pw-input').value;
        if (!validateInputs(id, password)) return;

        try {
            const { error } = await supabaseClient.auth.signInWithPassword({
                email: `${id}@game.local`,
                password
            });
            if (error) throw error;

            alert(`おかえりなさい、${id} さん！`);
            await checkAuthAndLoadSave();
            closeAccountPanel();
        } catch (error) {
            console.error('ログインできませんでした。', error);
            alert('ログインに失敗しました。ID・パスワード・Supabase設定を確認してください。');
        }
    }

    async function logout() {
        try {
            const { error } = await supabaseClient.auth.signOut();
            if (error) throw error;

            localStorage.removeItem(progressStorageKey);
            localStorage.removeItem(backgroundProgressStorageKey);
            await checkAuthAndLoadSave();
        } catch (error) {
            console.error('ログアウトできませんでした。', error);
            alert('ログアウトに失敗しました。時間をおいて再度お試しください。');
        }
    }

    document.getElementById('register-btn').addEventListener('click', register);
    document.getElementById('login-btn').addEventListener('click', login);
    document.getElementById('logout-btn').addEventListener('click', logout);
    accountOpenButton.addEventListener('click', openAccountPanel);
    document.getElementById('account-close').addEventListener('click', closeAccountPanel);
    accountOverlay.addEventListener('click', closeAccountPanel);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeAccountPanel();
    });
    document.getElementById('new-game-link').addEventListener('click', async event => {
        const href = event.currentTarget.href;
        localStorage.removeItem(progressStorageKey);
        if (!supabaseClient || typeof window.clearCloudSave !== 'function') return;

        event.preventDefault();
        const enabled = localStorage.getItem(bgmStorageKey) !== 'off';
        const cleared = await window.clearCloudSave({
            bgmEnabled: enabled,
            backgroundProgress: readBackgroundProgress()
        });
        if (!cleared) {
            alert('クラウドの前回セーブを消去できませんでした。ネット接続を確認してください。');
        }
        window.location.href = href;
    });
    document.getElementById('how-to-open').addEventListener('click', () => howToDialog.showModal());
    document.getElementById('how-to-close').addEventListener('click', () => howToDialog.close());
    document.getElementById('how-to-ok').addEventListener('click', () => howToDialog.close());

    checkAuthAndLoadSave();
})();
