// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  🛒 ショップ定義
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const FERTILIZER_EFFECT_SECONDS = 5;
const SUPER_FERTILIZER_EFFECT_SECONDS = 3;
const SUPER_FERTILIZER_ICON = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140" viewBox="0 0 120 140">'
    + '<rect width="120" height="140" rx="14" fill="#fff3e0"/>'
    + '<text x="60" y="82" font-size="62" text-anchor="middle">✨</text>'
    + '<text x="60" y="125" font-size="10" text-anchor="middle" fill="#555">スーパー栄養剤</text>'
    + '</svg>'
);

const SHOP_ITEMS = [
    // ── 道具 ──
    {
        id:'fertilizer', category:'tool',
        name:'肥料', emoji:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTQwIiB2aWV3Qm94PSIwIDAgMTIwIDE0MCI+CiAgPHJlY3Qgd2lkdGg9IjEyMCIgaGVpZ2h0PSIxNDAiIHJ4PSIxNCIgZmlsbD0iI2U4ZjVlOSIgb3BhY2l0eT0iMC44NSIvPgogIDx0ZXh0IHg9IjYwIiB5PSI4MCIgZm9udC1zaXplPSI2NCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+8J+nqjwvdGV4dD4KICA8dGV4dCB4PSI2MCIgeT0iMTI1IiBmb250LXNpemU9IjEwIiBmaWxsPSIjNTU1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiI+6IKl5paZPC90ZXh0Pgo8L3N2Zz4=',
        price:20, levelReq:1,
        desc:'5秒間、成長速度が2倍になります',
        onBuy(){ fertilizerCount++; showNotification('🧪 肥料を購入しました！','success'); }
    },
    {
        id:'super_fertilizer', category:'tool',
        name:'スーパー栄養剤', emoji:SUPER_FERTILIZER_ICON,
        price:150, levelReq:5,
        desc:'3秒間、成長速度が4倍になります',
        onBuy(){ superFertilizerCount++; showNotification('✨ スーパー栄養剤を購入しました！','success'); }
    },
    // ── 種 ──
    {
        id:'tomato', category:'seed',
        name:'トマトの種', emoji:'image/tomato_seed_packet.png',
        price:20, levelReq:0,
        desc:'基本の種です。購入後、栽培に使用できます (収穫時50コイン)',
        onBuy(){ seedInventory.tomato++; showNotification('🍅 トマトの種を購入しました！','success'); }
    },
    {
        id:'blueberry', category:'seed',
        name:'ブルーベリーの種', emoji:'image/blueberry_seed_packet.png',
        price:50, levelReq:3,
        desc:'次の栽培で使用できます (収穫時80コイン)',
        onBuy(){ seedInventory.blueberry++; showNotification('🫐 ブルーベリーの種を購入しました！','success'); }
    },
    {
        id:'kumquat', category:'seed',
        name:'金柑の種', emoji:'image/kinkan_seed_packet.png',
        price:100, levelReq:5,
        desc:'次の栽培で使用できます (収穫時150コイン)',
        onBuy(){ seedInventory.kumquat++; showNotification('🍊 金柑の種を購入しました！','success'); }
    },
    {
        id:'hime_apple', category:'seed',
        name:'姫りんごの種', emoji:'image/hime_seed_packet.png',
        price:200, levelReq:8,
        desc:'次の栽培で使用できます (収穫時300コイン)',
        onBuy(){ seedInventory.hime_apple++; showNotification('🍎 姫りんごの種を購入しました！','success'); }
    },
    {
        id:'pineapple', category:'seed',
        name:'パイナップルの種', emoji:'image/pine_seed_packet.png',
        price:500, levelReq:50,
        desc:'次の栽培で使用できます (収穫時700コイン)',
        onBuy(){ seedInventory.pineapple++; showNotification('🍍 パイナップルの種を購入しました！','success'); }
    },
];

const PLANT_TYPES = {
    tomato: { name:'トマト', image:'tomato', reward:50, waterDecay:10, growthPerSecond:1000 / 20 },
    blueberry: { name:'ブルーベリー', image:'blueberry', reward:80, waterDecay:14, growthPerSecond:1000 / 20 },
    kumquat: { name:'金柑', image:'kinkan', reward:150, waterDecay:18, growthPerSecond:1000 / 20 },
    hime_apple: { name:'姫りんご', image:'hime', reward:300, waterDecay:22, growthPerSecond:1000 / 20 },
    pineapple: { name:'パイナップル', image:'pine', reward:700, waterDecay:22, growthPerSecond:1000 / 60 }
};

const FRUITING_STAGE = '実り成樹';
const STAGE_IMAGES = {
    blueberry: {
        '種': 'image/seed.png',
        '芽': 'image/sprout.png',
        '若葉': 'image/sapling.png',
        '成樹': 'image/adult_blueberry.png',
        [FRUITING_STAGE]: 'image/blueberry.png'
    },
    tomato: {
        '種': 'image/seed_tomato.png',
        '芽': 'image/sprout_tomato.png',
        '若葉': 'image/sapling_tomato.png',
        '成樹': 'image/adult_tomato.png',
        [FRUITING_STAGE]: 'image/tomato.png'
    },
    kinkan: {
        '種': 'image/seed_kinkan.png',
        '芽': 'image/sprout_kinkan.png',
        '若葉': 'image/sapling_kinkan.png',
        '成樹': 'image/adult_kinkan.png',
        [FRUITING_STAGE]: 'image/kinkan.png'
    },
    hime: {
        '種': 'image/seed_hime.png',
        '芽': 'image/sprout_hime.png',
        '若葉': 'image/sapling_hime.png',
        '成樹': 'image/adult_hime.png',
        [FRUITING_STAGE]: 'image/hime.png'
    },
    pine: {
        '種': 'image/seed_pine.png',
        '芽': 'image/sprout_pine.png',
        '若葉': 'image/sapling_pine.png',
        '成樹': 'image/adult_ppine.png',
        [FRUITING_STAGE]: 'image/pine.png'
    }
};
const WITHERED_STAGE_IMAGES = {
    blueberry: {
        '芽': 'image/dead1.png',
        '若葉': 'image/dead2.png',
        '成樹': 'image/dead3.png'
    },
    tomato: {
        '芽': 'image/dead1_tomato.png',
        '若葉': 'image/dead2_tomato.png',
        '成樹': 'image/dead3_tomato.png'
    },
    kinkan: {
        '芽': 'image/dead1_kinkan.png',
        '若葉': 'image/dead2_kinkan.png',
        '成樹': 'image/dead3_kinkan.png'
    },
    hime: {
        '芽': 'image/dead1_hime.png',
        '若葉': 'image/dead2_hime.png',
        '成樹': 'image/dead3_hime.png'
    },
    pine: {
        '芽': 'image/dead1_pine.png',
        '若葉': 'image/dead2_pine.png',
        '成樹': 'image/dead3_pine.png'
    }
};
const TUTORIAL_DURATION_SECONDS = 15;
const DRY_TIMEOUT_SECONDS = 5;
const TUTORIAL_WATER_DECAY_PER_SECOND = 0.95;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ゲーム変数
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let water = 30;
let growth = 0;
let stage = '種';
let gameActive = true;
let coins = 0;
let fertilizerCount = 0;
let superFertilizerCount = 0;
let fertilizerTimer = 0;
let fertilizerPower = 0;
let fertilizerCooldown = 0;
let playerLevel = 0;
let playerExp = 0;
const expNeeded = 150;
let dryTimer = DRY_TIMEOUT_SECONDS;
let gameStarted = true;
let gameEnded = false;
let rootRot = false;
let rootRotSeverity = 0;
let tutorialActive = true;
let tutorialStep = 'plant';
let tutorialSecondsRemaining = TUTORIAL_DURATION_SECONDS;
let missionWaterCount = 0;
let missionItemCount = 0;
let waterMissionClaimed = false, itemMissionClaimed = false;
// 種インベントリ
let seedInventory = { tomato:1, blueberry:0, kumquat:0, hime_apple:0, pineapple:0 };
let currentPlantId = 'tomato';
let canChooseSeed = true;

const PROFILE_STORAGE_KEY = 'gardenGameProfile';
const PROGRESS_STORAGE_KEY = 'gardenGameProgress';
const BGM_STORAGE_KEY = 'dopagakiGardenGameBgm';
const BACKGROUND_PROGRESS_STORAGE_KEY = 'dopagakiGardenBackgroundProgress';
const GARDEN_BACKGROUND_HARVEST_TARGET = 50;
const PROFILE_PHOTO_MAX_FILE_SIZE = 10 * 1024 * 1024;
const PROFILE_PHOTO_MAX_DIMENSION = 384;
const GARDEN_BACKGROUNDS = {
    normal: { name:'通常', image:'image/haikei.png' },
    garden: { name:'田園', image:'image/haikei3.png' },
    tropical: { name:'トロピカル', image:'image/haikei1.png' }
};
const bgmAudio = document.getElementById('bgm-audio');
let bgmEnabled = localStorage.getItem(BGM_STORAGE_KEY) !== 'off';
let completedGardenHarvests = 0;
let selectedGardenBackground = 'normal';
let tropicalBackgroundUnlocked = false;
const defaultProfile = { nickname:'プレイヤー', avatar:'👤', photo:'' };
let profile = loadProfile();
let profileDraft = { ...profile };
let progressSaveWarningShown = false;
let secureEconomyEnabled = false;
let secureEconomyInitialization = Promise.resolve({ authenticated:false });

function applySecureEconomy(economy){
    if (!economy
        || !Number.isSafeInteger(economy.coins)
        || !Number.isSafeInteger(economy.playerExp)
        || !Number.isSafeInteger(economy.playerLevel)
        || !economy.seedInventory
        || !Number.isSafeInteger(economy.fertilizerCount)
        || !Number.isSafeInteger(economy.superFertilizerCount)) {
        throw new Error('サーバーから受け取った経済データが正しくありません。');
    }

    const previousLevel = playerLevel;
    coins = economy.coins;
    playerExp = economy.playerExp;
    playerLevel = economy.playerLevel;
    seedInventory = { ...economy.seedInventory };
    fertilizerCount = economy.fertilizerCount;
    superFertilizerCount = economy.superFertilizerCount;
    missionWaterCount = economy.missionWaterCount;
    missionItemCount = economy.missionItemCount;
    waterMissionClaimed = economy.waterMissionClaimed;
    itemMissionClaimed = economy.itemMissionClaimed;
    if (typeof economy.currentPlantId === 'string'
        && Object.prototype.hasOwnProperty.call(PLANT_TYPES, economy.currentPlantId)) {
        currentPlantId = economy.currentPlantId;
    }
    if (typeof economy.canChooseSeed === 'boolean') {
        canChooseSeed = economy.canChooseSeed;
    }
    if (economy.tutorialRewardClaimed === true) tutorialActive = false;

    const coinBalance = '🪙 ' + coins;
    const coinDisplay = document.getElementById('coin-display');
    const shopCoinDisplay = document.getElementById('shop-coin-display');
    const itemDisplay = document.getElementById('item-display');
    const levelDisplay = document.getElementById('player-level');
    if (coinDisplay) coinDisplay.innerText = coinBalance;
    if (shopCoinDisplay) shopCoinDisplay.innerText = coinBalance;
    if (itemDisplay) {
        itemDisplay.innerText = '🧪 ' + fertilizerCount + '個 / ✨ ' + superFertilizerCount + '個';
    }
    if (levelDisplay) levelDisplay.innerText = 'Lv.' + playerLevel;

    if (previousLevel !== playerLevel) renderShop();
}

window.applySecureEconomy = applySecureEconomy;

async function performSecureAction(action, value, option){
    const initialization = await secureEconomyInitialization;
    if (!window.dopagakiSecureEconomy) return { authenticated:false };
    if (initialization.authenticated && initialization.error) {
        return { authenticated:true, error:initialization.error };
    }

    try {
        return await window.dopagakiSecureEconomy.action(action, value, option);
    } catch (error) {
        console.error('サーバー側でゲーム操作を確認できませんでした。', error);
        showNotification(
            error && error.message
                ? '⚠️ ' + error.message
                : '⚠️ サーバーに接続できません。操作は保存されませんでした。',
            'warning'
        );
        return { authenticated:secureEconomyEnabled, error };
    }
}

function notifySecureMissionReward(action, data){
    if (!data || data.rewardCoins <= 0) return;
    const missionName = action === 'water' ? '水やりミッション' : '肥料ミッション';
    showNotification(
        '🎁 ' + missionName + '達成！+' + data.rewardCoins + 'コイン / +' + data.rewardExp + 'EXP',
        'success'
    );
}

function loadProfile(){
    try {
        const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (!saved) return { ...defaultProfile };
        return normalizeProfile(JSON.parse(saved));
    } catch (error) {
        console.error('プロフィールを読み込めませんでした。', error);
        return { ...defaultProfile };
    }
}

function normalizeProfile(value){
    if (!value || typeof value !== 'object') return { ...defaultProfile };
    const photo = typeof value.photo === 'string'
        && value.photo.startsWith('data:image/')
        && value.photo.length <= PROFILE_PHOTO_MAX_FILE_SIZE
        ? value.photo
        : '';
    return {
        nickname: typeof value.nickname === 'string' && value.nickname.trim()
            ? value.nickname.trim().slice(0, 10)
            : defaultProfile.nickname,
        avatar: typeof value.avatar === 'string' && value.avatar
            ? value.avatar
            : defaultProfile.avatar,
        photo
    };
}

function isValidProfile(value){
    return value
        && typeof value === 'object'
        && typeof value.nickname === 'string'
        && typeof value.avatar === 'string'
        && (typeof value.photo === 'string' || value.photo === undefined);
}

function applyCloudProfile(value){
    if (!isValidProfile(value)) return false;
    profile = normalizeProfile(value);
    profileDraft = { ...profile };
    try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
        console.error('クラウドプロフィールを端末に保存できませんでした。', error);
    }
    renderProfileHUD();
    return true;
}

function updateBgmToggle(){
    const button = document.getElementById('bgm-toggle');
    const status = document.getElementById('bgm-toggle-status');
    if (!button || !status) return;

    status.textContent = bgmEnabled ? 'ON' : 'OFF';
    button.setAttribute('aria-pressed', String(bgmEnabled));
    button.setAttribute('aria-label', 'BGMを' + (bgmEnabled ? 'オフ' : 'オン') + 'にする');
}

function playBgm(){
    if (!bgmEnabled || !bgmAudio) return;

    const playRequest = bgmAudio.play();
    if (playRequest) {
        playRequest.then(() => {
            document.removeEventListener('click', startBgmAfterInteraction);
            document.removeEventListener('keydown', startBgmAfterInteraction);
        }).catch(error => {
            if (error.name === 'NotAllowedError') return;
            console.error('BGMの再生に失敗しました。', error);
            showNotification('BGMを再生できませんでした。音声ファイルを確認してください。', 'warning');
        });
    }
}

function startBgmAfterInteraction(event){
    if (event && event.target.closest && event.target.closest('#bgm-toggle')) return;
    playBgm();
}

function toggleBgm(){
    bgmEnabled = !bgmEnabled;
    localStorage.setItem(BGM_STORAGE_KEY, bgmEnabled ? 'on' : 'off');
    updateBgmToggle();

    if (bgmEnabled) {
        playBgm();
    } else if (bgmAudio) {
        bgmAudio.pause();
    }
    saveProgress();
    if (tutorialActive && typeof window.queueCloudSave === 'function') {
        window.queueCloudSave({ bgmEnabled, backgroundProgress: getGardenBackgroundProgress() });
    }
}

function saveProfile(){
    try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
        console.error('プロフィールを端末に保存できませんでした。', error);
        showNotification('⚠️ プロフィールを端末に保存できませんでした', 'warning');
    }
    if (typeof window.queueCloudSave === 'function') {
        window.queueCloudSave({ profile });
    }
}

function isValidProgress(progress){
    const isInRange = (value, min, max) =>
        Number.isFinite(value) && value >= min && value <= max;
    const validSeedInventory = progress.seedInventory
        && Object.keys(PLANT_TYPES).every(id =>
            (id === 'pineapple' && progress.seedInventory[id] === undefined)
            || (Number.isInteger(progress.seedInventory[id]) && progress.seedInventory[id] >= 0)
        );
    const validStages = ['種', '芽', '若葉', '成樹', FRUITING_STAGE, '枯死'];

    return progress
        && progress.version === 1
        && progress.tutorialActive === false
        && validStages.includes(progress.stage)
        && Object.prototype.hasOwnProperty.call(PLANT_TYPES, progress.currentPlantId)
        && typeof progress.gameActive === 'boolean'
        && typeof progress.rootRot === 'boolean'
        && typeof progress.canChooseSeed === 'boolean'
        && typeof progress.waterMissionClaimed === 'boolean'
        && typeof progress.itemMissionClaimed === 'boolean'
        && (progress.bgmEnabled === undefined || typeof progress.bgmEnabled === 'boolean')
        && (progress.backgroundProgress === undefined
            || isValidGardenBackgroundProgress(progress.backgroundProgress))
        && validSeedInventory
        && isInRange(progress.water, 0, 100)
        && isInRange(progress.growth, 0, 1000)
        && isInRange(progress.coins, 0, Number.MAX_SAFE_INTEGER)
        && isInRange(progress.fertilizerCount, 0, Number.MAX_SAFE_INTEGER)
        && (progress.superFertilizerCount === undefined
            || isInRange(progress.superFertilizerCount, 0, Number.MAX_SAFE_INTEGER))
        && isInRange(progress.fertilizerTimer, 0, 30)
        && (progress.fertilizerPower === undefined
            || ([0, 2, 4].includes(progress.fertilizerPower)
                && ((progress.fertilizerTimer === 0) === (progress.fertilizerPower === 0))))
        && isInRange(progress.fertilizerCooldown, 0, 10)
        && isInRange(progress.playerLevel, 0, Number.MAX_SAFE_INTEGER)
        && isInRange(progress.playerExp, 0, expNeeded)
        && isInRange(progress.dryTimer, 0, DRY_TIMEOUT_SECONDS)
        && isInRange(progress.rootRotSeverity, 0, 100)
        && isInRange(progress.missionWaterCount, 0, 3)
        && isInRange(progress.missionItemCount, 0, 1)
        && isInRange(progress.tutorialSecondsRemaining, 0, TUTORIAL_DURATION_SECONDS)
        && ['plant', 'water', 'growing', 'harvest'].includes(progress.tutorialStep);
}

function getGardenBackgroundProgress(){
    return {
        completedHarvests: completedGardenHarvests,
        selectedBackground: selectedGardenBackground,
        tropicalUnlocked: tropicalBackgroundUnlocked
    };
}

function isValidGardenBackgroundProgress(progress){
    return progress
        && Number.isInteger(progress.completedHarvests)
        && progress.completedHarvests >= 0
        && Object.prototype.hasOwnProperty.call(GARDEN_BACKGROUNDS, progress.selectedBackground)
        && typeof progress.tropicalUnlocked === 'boolean';
}

function restoreGardenBackgroundProgress(progress){
    if (!isValidGardenBackgroundProgress(progress)) return false;

    completedGardenHarvests = progress.completedHarvests;
    tropicalBackgroundUnlocked = progress.tropicalUnlocked || playerLevel >= 50;
    selectedGardenBackground = progress.selectedBackground;
    if (selectedGardenBackground === 'garden' && completedGardenHarvests < GARDEN_BACKGROUND_HARVEST_TARGET) {
        selectedGardenBackground = 'normal';
    } else if (selectedGardenBackground === 'tropical' && !tropicalBackgroundUnlocked) {
        selectedGardenBackground = 'normal';
    }
    return true;
}

function loadGardenBackgroundProgress(){
    const storedProgress = localStorage.getItem(BACKGROUND_PROGRESS_STORAGE_KEY);
    if (!storedProgress) return;

    try {
        const progress = JSON.parse(storedProgress);
        if (!restoreGardenBackgroundProgress(progress)) {
            throw new Error('背景進捗データの形式が正しくありません。');
        }
    } catch (error) {
        console.error('背景進捗を読み込めませんでした。', error);
        localStorage.removeItem(BACKGROUND_PROGRESS_STORAGE_KEY);
    }
}

function saveGardenBackgroundProgress(){
    try {
        localStorage.setItem(
            BACKGROUND_PROGRESS_STORAGE_KEY,
            JSON.stringify(getGardenBackgroundProgress())
        );
    } catch (error) {
        console.error('背景進捗を保存できませんでした。', error);
        showNotification('⚠️ 背景の解放状況を保存できませんでした', 'warning');
    }
}

function applyGardenBackground(){
    const gameContainer = document.getElementById('game-container');
    const background = GARDEN_BACKGROUNDS[selectedGardenBackground];
    if (!gameContainer || !background) return;

    Object.keys(GARDEN_BACKGROUNDS).forEach(id => {
        gameContainer.classList.toggle('background-' + id, id === selectedGardenBackground);
    });
    gameContainer.style.backgroundImage = 'url("' + background.image + '")';
}

function renderGardenBackgroundSettings(){
    const progressLabel = document.getElementById('background-progress');
    const choiceList = document.getElementById('background-choice-list');
    if (!progressLabel || !choiceList) return;

    progressLabel.textContent = '対象植物の収穫：'
        + Math.min(completedGardenHarvests, GARDEN_BACKGROUND_HARVEST_TARGET)
        + ' / ' + GARDEN_BACKGROUND_HARVEST_TARGET
        + (completedGardenHarvests >= GARDEN_BACKGROUND_HARVEST_TARGET ? '（田園背景 解放済み）' : '');

    choiceList.innerHTML = Object.keys(GARDEN_BACKGROUNDS).map(id => {
        const background = GARDEN_BACKGROUNDS[id];
        const locked = id === 'garden'
            ? completedGardenHarvests < GARDEN_BACKGROUND_HARVEST_TARGET
            : id === 'tropical' && !tropicalBackgroundUnlocked;
        const unlockHint = id === 'garden'
            ? '（通常4種を50回収穫で解放）'
            : id === 'tropical' ? '（Lv.50で解放）' : '';
        return '<button class="background-choice" type="button"'
            + ' onclick="selectGardenBackground(\'' + id + '\')"'
            + ' aria-pressed="' + String(selectedGardenBackground === id) + '"'
            + (locked ? ' disabled' : '') + '>'
            + (selectedGardenBackground === id ? '✅ ' : '')
            + background.name + unlockHint
            + '</button>';
    }).join('');
}

function selectGardenBackground(backgroundId){
    const isUnlocked = backgroundId === 'normal'
        || (backgroundId === 'garden' && completedGardenHarvests >= GARDEN_BACKGROUND_HARVEST_TARGET)
        || (backgroundId === 'tropical' && tropicalBackgroundUnlocked);
    if (!isUnlocked || !Object.prototype.hasOwnProperty.call(GARDEN_BACKGROUNDS, backgroundId)) {
        showNotification('🔒 この背景はまだ解放されていません', 'warning');
        return;
    }

    selectedGardenBackground = backgroundId;
    applyGardenBackground();
    saveGardenBackgroundProgress();
    renderGardenBackgroundSettings();
    updateUI();
}

function getTropicalGrowthMultiplier(){
    return selectedGardenBackground === 'tropical' && currentPlantId === 'pineapple' ? 1.5 : 1;
}

function saveProgress(){
    if (tutorialActive) return;
    if (gameEnded) {
        localStorage.removeItem(PROGRESS_STORAGE_KEY);
        if (typeof window.queueCloudSave === 'function') {
            window.queueCloudSave({
                bgmEnabled,
                backgroundProgress: getGardenBackgroundProgress(),
                profile
            });
        }
        return;
    }

    const progress = {
        version: 1,
        water,
        growth,
        stage,
        gameActive,
        coins,
        fertilizerCount,
        superFertilizerCount,
        fertilizerTimer,
        fertilizerPower,
        fertilizerCooldown,
        playerLevel,
        playerExp,
        dryTimer,
        rootRot,
        rootRotSeverity,
        tutorialActive,
        tutorialStep,
        tutorialSecondsRemaining,
        missionWaterCount,
        missionItemCount,
        waterMissionClaimed,
        itemMissionClaimed,
        seedInventory,
        currentPlantId,
        canChooseSeed,
        bgmEnabled,
        backgroundProgress: getGardenBackgroundProgress(),
        profile
    };

    try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
        if (typeof window.queueCloudSave === 'function') {
            window.queueCloudSave(progress);
        }
    } catch (error) {
        console.error('ゲーム進捗を保存できませんでした。', error);
        if (!progressSaveWarningShown) {
            showNotification('⚠️ ゲーム進捗を保存できませんでした', 'warning');
            progressSaveWarningShown = true;
        }
    }
}

function restoreProgress(){
    const storedProgress = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!storedProgress) return false;

    let progress;
    try {
        progress = JSON.parse(storedProgress);
    } catch (error) {
        console.error('保存したゲーム進捗を読み込めませんでした。', error);
        localStorage.removeItem(PROGRESS_STORAGE_KEY);
        return false;
    }

    if (!isValidProgress(progress)) {
        console.warn('保存データの形式が正しくないため、ゲーム進捗を破棄しました。');
        localStorage.removeItem(PROGRESS_STORAGE_KEY);
        return false;
    }

    water = progress.water;
    growth = progress.growth;
    stage = progress.stage;
    gameActive = progress.gameActive;
    coins = progress.coins;
    fertilizerCount = progress.fertilizerCount;
    superFertilizerCount = progress.superFertilizerCount || 0;
    fertilizerTimer = progress.fertilizerTimer;
    fertilizerPower = progress.fertilizerPower || (fertilizerTimer > 0 ? 2 : 0);
    fertilizerCooldown = progress.fertilizerCooldown;
    playerLevel = progress.playerLevel;
    playerExp = progress.playerExp;
    dryTimer = progress.dryTimer;
    rootRot = progress.rootRot;
    rootRotSeverity = progress.rootRotSeverity;
    tutorialActive = false;
    tutorialStep = progress.tutorialStep;
    tutorialSecondsRemaining = progress.tutorialSecondsRemaining;
    missionWaterCount = progress.missionWaterCount;
    missionItemCount = progress.missionItemCount;
    waterMissionClaimed = progress.waterMissionClaimed;
    itemMissionClaimed = progress.itemMissionClaimed;
    seedInventory = { tomato:0, blueberry:0, kumquat:0, hime_apple:0, pineapple:0, ...progress.seedInventory };
    currentPlantId = progress.currentPlantId;
    canChooseSeed = progress.canChooseSeed;
    restoreGardenBackgroundProgress(progress.backgroundProgress);
    if (playerLevel >= 50) tropicalBackgroundUnlocked = true;
    saveGardenBackgroundProgress();
    if (typeof progress.bgmEnabled === 'boolean') {
        bgmEnabled = progress.bgmEnabled;
        localStorage.setItem(BGM_STORAGE_KEY, bgmEnabled ? 'on' : 'off');
    }
    gameStarted = true;
    gameEnded = false;
    return true;
}

function renderProfileHUD(){
    const avatarEl = document.getElementById('profile-avatar');
    if (!avatarEl) return;

    if (profile.photo) {
        avatarEl.style.backgroundImage = 'url("' + profile.photo + '")';
        avatarEl.classList.add('has-photo');
        avatarEl.textContent = '';
    } else {
        avatarEl.style.backgroundImage = '';
        avatarEl.classList.remove('has-photo');
        avatarEl.textContent = profile.avatar || '👤';
    }
}

function renderProfileModal(){
    const nicknameInput = document.getElementById('profile-nickname');
    if (nicknameInput) nicknameInput.value = profileDraft.nickname || defaultProfile.nickname;

    const preview = document.getElementById('profile-preview');
    if (preview) {
        if (profileDraft.photo) {
            preview.style.backgroundImage = 'url("' + profileDraft.photo + '")';
            preview.classList.add('has-photo');
            preview.textContent = '';
        } else {
            preview.style.backgroundImage = '';
            preview.classList.remove('has-photo');
            preview.textContent = profileDraft.avatar || '👤';
        }
    }

    document.querySelectorAll('.avatar-choice').forEach(button => {
        const isActive = !profileDraft.photo && (button.dataset.avatar === (profileDraft.avatar || '👤'));
        button.classList.toggle('active', isActive);
    });
}

function openProfileModal(){
    profileDraft = { ...profile };
    renderProfileModal();
    const modal = document.getElementById('profile-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
}

function closeProfileModal(){
    profileDraft = { ...profile };
    renderProfileModal();
    const modal = document.getElementById('profile-modal');
    if (!modal) return;
    modal.classList.add('hidden');
}

function applyProfileFromModal(){
    const nicknameInput = document.getElementById('profile-nickname');
    if (nicknameInput) {
        const nextName = nicknameInput.value.trim().slice(0, 10);
        profileDraft.nickname = nextName || defaultProfile.nickname;
        nicknameInput.value = profileDraft.nickname;
    }

    profile = { ...profileDraft };
    saveProfile();
    renderProfileHUD();
    closeProfileModal();
    showNotification('👤 プロフィールを保存しました', 'success');
}

function bindProfileEvents(){
    const trigger = document.getElementById('profile-trigger');
    const modalClose = document.getElementById('profile-close');
    const cancelBtn = document.getElementById('profile-cancel');
    const saveBtn = document.getElementById('profile-save');
    const photoInput = document.getElementById('profile-photo-input');
    const clearPhotoBtn = document.getElementById('profile-clear-photo');
    const modal = document.getElementById('profile-modal');

    if (trigger) trigger.addEventListener('click', openProfileModal);
    if (modalClose) modalClose.addEventListener('click', closeProfileModal);
    if (cancelBtn) cancelBtn.addEventListener('click', function(){
        profileDraft = { ...profile };
        renderProfileModal();
        closeProfileModal();
    });
    if (saveBtn) saveBtn.addEventListener('click', applyProfileFromModal);
    if (modal) {
        modal.addEventListener('click', function(event){
            if (event.target === modal) {
                profileDraft = { ...profile };
                renderProfileModal();
                closeProfileModal();
            }
        });
    }
    if (photoInput) {
        photoInput.addEventListener('change', function(event){
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                showNotification('⚠️ 画像ファイルを選択してください', 'warning');
                return;
            }
            if (file.size > PROFILE_PHOTO_MAX_FILE_SIZE) {
                showNotification('⚠️ 画像は10MB以下のものを選択してください', 'warning');
                photoInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onerror = function(){
                showNotification('⚠️ 画像を読み込めませんでした', 'warning');
                photoInput.value = '';
            };
            reader.onload = function(){
                const image = new Image();
                image.onerror = function(){
                    showNotification('⚠️ この画像を表示できませんでした', 'warning');
                    photoInput.value = '';
                };
                image.onload = function(){
                    const scale = Math.min(
                        1,
                        PROFILE_PHOTO_MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight)
                    );
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                    const context = canvas.getContext('2d');
                    if (!context) {
                        showNotification('⚠️ 画像を処理できませんでした', 'warning');
                        photoInput.value = '';
                        return;
                    }
                    context.fillStyle = '#fff';
                    context.fillRect(0, 0, canvas.width, canvas.height);
                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    try {
                        profileDraft.photo = canvas.toDataURL('image/jpeg', 0.82);
                        profileDraft.avatar = '👤';
                        renderProfileModal();
                    } catch (error) {
                        console.error('プロフィール画像を変換できませんでした。', error);
                        showNotification('⚠️ 画像を処理できませんでした', 'warning');
                    }
                    photoInput.value = '';
                };
                image.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }
    if (clearPhotoBtn) {
        clearPhotoBtn.addEventListener('click', function(){
            profileDraft.photo = '';
            renderProfileModal();
        });
    }

    document.querySelectorAll('.avatar-choice').forEach(button => {
        button.addEventListener('click', () => {
            const nextAvatar = button.dataset.avatar || '👤';
            profileDraft.avatar = nextAvatar;
            profileDraft.photo = '';
            renderProfileModal();
        });
    });

    document.addEventListener('keydown', function(event){
        if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            profileDraft = { ...profile };
            renderProfileModal();
            closeProfileModal();
        }
    });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  通知
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const activeNotifications = new Map();

function resetNotificationTimeout(key, notification){
    clearTimeout(notification.timeout);
    notification.timeout = setTimeout(() => {
        if (activeNotifications.get(key) !== notification) return;
        activeNotifications.delete(key);
        notification.element.remove();
    }, 1600);
}

function showNotification(msg, type){
    const container = document.getElementById('notification-container');
    if (!container) return;

    const key = JSON.stringify([type, msg]);
    const existing = activeNotifications.get(key);
    if (existing) {
        existing.element.classList.remove('toast-notification');
        void existing.element.offsetWidth;
        existing.element.classList.add('toast-notification');
        resetNotificationTimeout(key, existing);
        return;
    }

    const toast = document.createElement('div');
    toast.className = 'toast-notification toast-' + type;
    toast.innerText = msg;
    container.appendChild(toast);
    const notification = { element:toast, timeout:null };
    activeNotifications.set(key, notification);
    resetNotificationTimeout(key, notification);
}

function toggleSettings(){
    const panel = document.getElementById('settings-panel');
    const button = document.querySelector('.btn-open-settings');
    if (!panel || !button) return;

    const isOpen = panel.classList.toggle('open');
    panel.setAttribute('aria-hidden', String(!isOpen));
    button.setAttribute('aria-expanded', String(isOpen));
}

async function returnToTitleScreen(){
    if (tutorialActive || gameEnded) {
        localStorage.removeItem(PROGRESS_STORAGE_KEY);
        if (typeof window.clearCloudSave === 'function') {
            await window.clearCloudSave({
                bgmEnabled,
                backgroundProgress: getGardenBackgroundProgress()
            });
        }
    }
    else saveProgress();
    window.location.href = 'start.html';
}

function toggleSettingsSection(sectionId, button){
    const section = document.getElementById(sectionId);
    if (!section) return;

    const isOpen = section.hidden;
    section.hidden = !isOpen;
    button.setAttribute('aria-expanded', String(isOpen));
    button.classList.toggle('is-open', isOpen);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  💧 水分ステータスメッセージ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function updateWaterStatusMsg(pct){
    const element = document.getElementById('water-status-msg');
    const fill = document.getElementById('water-fill');
    let waterLevel = 'ok';
    if (pct <= 0) waterLevel = 'critical';
    else if (pct > 80) waterLevel = 'overwater';
    else if (pct < 20) waterLevel = 'dry';

    if (fill) fill.className = 'meter-bar-fill water-level-' + waterLevel;
    if (!element) return;

    if (stage === '枯死' || stage === FRUITING_STAGE) {
        element.textContent = '';
        element.className = '';
        return;
    }

    if (pct <= 0) {
        element.textContent = '💀 水分ゼロ！猶予タイマー作動中！';
        element.className = 'water-msg-critical';
    } else if (pct > 80) {
        element.textContent = '⚠️ 水が多すぎます！根腐れのリスクがあります';
        element.className = 'water-msg-overwater';
    } else if (pct < 20) {
        element.textContent = '⚠️ 土が乾き始めています。早く水やりをしましょう！';
        element.className = 'water-msg-dry';
    } else {
        element.textContent = '✅ 水分量は適切です';
        element.className = 'water-msg-ok';
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  UI全体更新
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function updateUI(){
    document.getElementById('game-container').classList.toggle('tutorial-active', tutorialActive);
    const statusPanel = document.querySelector('.status-panel');
    if (statusPanel) statusPanel.hidden = canChooseSeed;

    const waterPercent = Math.min(100, Math.max(0, water));
    const growthPercent = Math.min(100, Math.max(0, growth / 10));

    document.getElementById('water-fill').style.width = Math.round(waterPercent) + '%';
    document.getElementById('growth-fill').style.width = Math.round(growthPercent) + '%';
    document.getElementById('water-text-percent').innerText = Math.round(waterPercent) + '%';
    document.getElementById('growth-text-percent').innerText = Math.round(growthPercent) + '%';
    const coinBalance = '🪙 ' + coins;
    document.getElementById('coin-display').innerText = coinBalance;
    document.getElementById('shop-coin-display').innerText = coinBalance;
    document.getElementById('item-display').innerText =
        '🧪 ' + fertilizerCount + '個 / ✨ ' + superFertilizerCount + '個';
    document.getElementById('player-level').innerText = 'Lv.' + playerLevel;
    document.getElementById('exp-fill').style.width = (playerExp / expNeeded) * 100 + '%';

    // ✅ 状態プレート（パネル内で常に見える）
    const sp = document.getElementById('plant-status');
    const displayedStage = tutorialActive && tutorialStep === 'plant' ? '未植付' : stage;
    if (sp) sp.innerText = '状態：' + displayedStage + (displayedStage === '枯死' ? ' 🥀' : '');
    const plantType = PLANT_TYPES[currentPlantId];
    const plantName = document.getElementById('plant-name-display');
    if (plantName) plantName.innerText = '🌱 ' + plantType.name + '栽培';

    const tutorialGuide = document.getElementById('tutorial-guide');
    if (tutorialGuide) {
        tutorialGuide.hidden = !tutorialActive;
        const instruction = document.getElementById('tutorial-instruction');
        const countdown = document.getElementById('tutorial-countdown');
        const waterTip = tutorialGuide.querySelector('.tutorial-water-tip');
        const modeNote = tutorialGuide.querySelector('.tutorial-mode-note');
        tutorialGuide.dataset.step = tutorialStep;
        if (tutorialActive && instruction && countdown) {
            if (tutorialStep === 'plant') {
                instruction.textContent = '1/4 トマトの種を選んで植えましょう。';
                countdown.textContent = '';
                if (waterTip) waterTip.hidden = true;
                if (modeNote) modeNote.hidden = false;
            } else if (tutorialStep === 'water') {
                instruction.textContent = '2/4 光っている水やりボタンを押しましょう。';
                countdown.textContent = '';
                if (waterTip) waterTip.hidden = false;
                if (modeNote) modeNote.hidden = true;
            } else if (tutorialStep === 'growing') {
                instruction.textContent = '3/4 成長中。水分を確認し、20%未満なら水やりしましょう。';
                countdown.textContent = '収穫まで ' + tutorialSecondsRemaining + '秒';
                if (waterTip) waterTip.hidden = false;
                if (modeNote) modeNote.hidden = true;
            } else {
                instruction.textContent = '4/4 収穫して20コインを受け取りましょう。';
                countdown.textContent = '';
                if (waterTip) waterTip.hidden = true;
                if (modeNote) modeNote.hidden = true;
            }
        }
    }

    updateWaterStatusMsg(waterPercent);

    // バフバッジ
    const bb = document.getElementById('buff-badge');
    if (bb) {
        const activeBuffs = [];
        if (fertilizerTimer > 0) {
            activeBuffs.push('🔥' + fertilizerPower + '倍中(' + fertilizerTimer + '秒)');
        }
        if (!canChooseSeed && gameActive && stage !== FRUITING_STAGE && stage !== '枯死'
            && getTropicalGrowthMultiplier() > 1) {
            activeBuffs.push('🏝️ トロピカル1.5倍');
        }
        if (activeBuffs.length > 0) {
            bb.style.display = 'inline-block';
            bb.innerText = activeBuffs.join(' + ');
        } else {
            bb.style.display = 'none';
        }
    }

    // 根腐れパネル
    const rrPanel = document.getElementById('root-rot-panel');
    if (rrPanel) {
        if (rootRot && stage !== '枯死' && stage !== FRUITING_STAGE) {
            rrPanel.style.display = 'block';
            document.getElementById('rr-severity').textContent = Math.round(rootRotSeverity);
            document.getElementById('rr-bar-fill').style.width = Math.min(100, rootRotSeverity) + '%';
        } else {
            rrPanel.style.display = 'none';
        }
    }

    // ミッション
    const mw=document.getElementById('mission-water');
    if (mw) {
        if (missionWaterCount >= 3) {
            mw.innerText = '✅ 水やり達成！(+30枚)';
            mw.className = 'mission-item mission-success';
        } else {
            mw.innerText = '💧 水やり (' + missionWaterCount + ' / 3)';
            mw.className = 'mission-item';
        }
    }
    const mi=document.getElementById('mission-item');
    if (mi) {
        mi.hidden = playerLevel < 1;
        if (missionItemCount >= 1) {
            mi.innerText = '✅ 栄養剤達成！(+50枚)';
            mi.className = 'mission-item mission-success';
        } else {
            mi.innerText = '🧪 栄養剤 (' + missionItemCount + ' / 1)';
            mi.className = 'mission-item';
        }
    }

    // 植物画像
    const img = document.getElementById('plant-visual');
    const plantStageArea = img.parentElement;
    if (plantStageArea) plantStageArea.classList.toggle('is-unplanted', canChooseSeed);
    const plantImages = STAGE_IMAGES[plantType.image];
    img.style.visibility = canChooseSeed || (tutorialActive && tutorialStep === 'plant')
        ? 'hidden'
        : 'visible';
    if (stage === '枯死') {
        if (growth < 200) {
            img.src = plantImages['種'];
            img.style.filter = 'grayscale(1)';
        } else {
            const witheredStage = growth < 400 ? '芽' : growth < 600 ? '若葉' : '成樹';
            img.src = WITHERED_STAGE_IMAGES[plantType.image][witheredStage];
            img.style.filter = '';
        }
    } else {
        img.style.filter = rootRot
            ? 'sepia(' + Math.min(0.5, rootRotSeverity / 100 * 0.5).toFixed(2)
                + ') hue-rotate(' + Math.round(rootRotSeverity * 0.3) + 'deg)'
            : '';
        img.src = plantImages[stage];
    }
    const isSeedVisual = stage === '種' || (stage === '枯死' && growth < 200);
    img.classList.toggle('is-grown', !isSeedVisual);
    img.classList.toggle('is-pineapple', currentPlantId === 'pineapple' && !isSeedVisual);

    // ボタン生成
    const lz=document.getElementById('action-left-zone');
    const rz=document.getElementById('action-right-zone');
    const choicePanel=document.getElementById('seed-choice-panel');
    if(choicePanel){
        const choices = Object.keys(PLANT_TYPES).filter(id=>seedInventory[id]>0);
        choicePanel.className = canChooseSeed
            ? 'seed-choice-panel is-visible' : 'seed-choice-panel';
        if (!canChooseSeed) {
            choicePanel.innerHTML = '';
        } else if (choices.length > 0) {
            choicePanel.innerHTML =
                '<div class="seed-choice-title">植える種を選んでください</div><div class="seed-choice-list seed-choice-count-'+choices.length+'">'+
                choices.map(id=>'<button class="btn-seed-choice'
                    + (tutorialActive && tutorialStep === 'plant' && id === 'tomato' ? ' tutorial-seed-target' : '')
                    + '" onclick="plantSeed(\''+id+'\')">'+PLANT_TYPES[id].name+' ('+seedInventory[id]+'個)</button>').join('')+
                '</div>';
        } else {
            choicePanel.innerHTML =
                '<div class="seed-choice-title">育てる種がないため進めません。種をショップにてご購入ください</div>'+
                '<button class="btn-seed-choice" onclick="openShop()">🛒 ショップを開く</button>';
        }
    }
    if (!lz || !rz) {
        saveProgress();
        return;
    }

    let leftMarkup;
    let rightMarkup;
    if (tutorialActive && tutorialStep === 'plant') {
        leftMarkup = '';
        rightMarkup = '';
    } else if (stage === FRUITING_STAGE) {
        leftMarkup = '';
        rightMarkup = '<button class="btn-harvest" onclick="harvestPlant()">🧺 収穫する！</button>';
    } else if (stage === '枯死') {
        leftMarkup = '';
        rightMarkup = '<button class="btn-harvest btn-retry" onclick="replantPlant()">🌱 もう一度植える</button>';
    } else {
        const tutorialWaterTarget = tutorialActive && tutorialStep === 'water';
        const tutorialWaterLocked = tutorialActive && tutorialStep === 'plant';
        leftMarkup = '<button class="btn-water'
            + (tutorialWaterTarget ? ' tutorial-water-target' : '')
            + '" onclick="giveWater()" '
            + (tutorialWaterLocked ? 'disabled' : '')
            + '>水をあげる</button>';
        const treat = rootRot
            ? '<button class="btn-treat" onclick="treatRootRot()">✂️ 腐根を切除する (30コイン)</button>'
            : '';
        rightMarkup = tutorialActive ? '' : '<button class="btn-item" onclick="useFertilizer()" '
            + (fertilizerCount <= 0 || fertilizerCooldown > 0 || !gameActive || canChooseSeed ? 'disabled' : '')
            + '>🧪 肥料を使う (' + fertilizerCount + '個)'
            + (fertilizerCooldown > 0 ? ' (あと' + fertilizerCooldown + '秒)' : '')
            + '</button><button class="btn-item" onclick="useSuperFertilizer()" '
            + (superFertilizerCount <= 0 || fertilizerCooldown > 0 || !gameActive || canChooseSeed ? 'disabled' : '')
            + '>✨ スーパー栄養剤を使う (' + superFertilizerCount + '個)'
            + (fertilizerCooldown > 0 ? ' (あと' + fertilizerCooldown + '秒)' : '')
            + '</button>' + treat;
    }
    if (lz.innerHTML !== leftMarkup) lz.innerHTML = leftMarkup;
    if (rz.innerHTML !== rightMarkup) rz.innerHTML = rightMarkup;
    saveProgress();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  経験値・レベルアップ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function gainExp(amt){
    if (tutorialActive || secureEconomyEnabled) return;

    playerExp += amt;
    const wasTropicalBackgroundUnlocked = tropicalBackgroundUnlocked;
    while (playerExp >= expNeeded) {
        playerExp -= expNeeded;
        playerLevel++;
        showNotification('🎉 レベルアップ！Lv.' + playerLevel + ' になりました！', 'success');
        renderShop(); // レベルアップ時にショップ表示を更新
    }
    if (playerLevel >= 50 && !tropicalBackgroundUnlocked) {
        tropicalBackgroundUnlocked = true;
    }
    if (!wasTropicalBackgroundUnlocked && tropicalBackgroundUnlocked) {
        saveGardenBackgroundProgress();
        renderGardenBackgroundSettings();
        showNotification('🏝️ トロピカル背景が解放されました！', 'success');
    }
    updateUI();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ミッション
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function checkMissions(){
    if (tutorialActive || secureEconomyEnabled) return;

    if (missionWaterCount === 3 && !waterMissionClaimed) {
        coins += 30;
        waterMissionClaimed = true;
        showNotification('🎁 水やりミッション達成！+30コイン', 'success');
        gainExp(10);
    }

    if (missionItemCount === 1 && !itemMissionClaimed) {
        coins += 50;
        itemMissionClaimed = true;
        showNotification('🎁 肥料ミッション達成！+50コイン', 'success');
        gainExp(30);
    }

    if (waterMissionClaimed && itemMissionClaimed) {
        showNotification('🎉 全ミッション達成！次のお題に更新！', 'success');
        missionWaterCount = 0;
        missionItemCount = 0;
        waterMissionClaimed = false;
        itemMissionClaimed = false;
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  アクション
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function giveWater(){
    if (stage === FRUITING_STAGE || stage === '枯死'
        || (tutorialActive && tutorialStep !== 'water' && tutorialStep !== 'growing')
        || (!gameActive && !(tutorialActive && tutorialStep === 'water'))) return;

    let secureAction;
    if (water < 100) {
        secureAction = performSecureAction('water');
        const previousWater = water;
        water += 15;
        if (water > 100) water = 100;
        dryTimer = DRY_TIMEOUT_SECONDS;
        showNotification('💧 水をあげました！', 'water');
        if (!tutorialActive && !rootRot && previousWater <= 80 && water > 80
            && Math.random() < 0.9) {
            rootRot = true;
            rootRotSeverity = 0;
            showNotification('🍂 根腐れが発生しました！早急に対処してください！', 'warning');
        }
        if (tutorialActive && tutorialStep === 'water') {
            tutorialStep = 'growing';
            tutorialSecondsRemaining = TUTORIAL_DURATION_SECONDS;
            gameActive = true;
        }
    } else {
        showNotification('❌ 水は満タンです！', 'warning');
    }
    updateUI();
    if (!secureAction) return;

    const secureResult = await secureAction;
    if (secureResult.authenticated) {
        if (!secureResult.error) {
            notifySecureMissionReward('water', secureResult.data);
        }
    } else if (!tutorialActive) {
        if (missionWaterCount < 3) missionWaterCount++;
        checkMissions();
        updateUI();
    }
}
async function useFertilizer(isSuperFertilizer){
    if (tutorialActive) return;
    if (!gameActive || canChooseSeed || stage === FRUITING_STAGE || stage === '枯死') return;

    if (fertilizerCooldown > 0) {
        showNotification('⏳ 肥料はあと' + fertilizerCooldown + '秒で使えます', 'warning');
        updateUI();
        return;
    }

    const inventoryCount = isSuperFertilizer ? superFertilizerCount : fertilizerCount;
    if (inventoryCount > 0) {
        const secureResult = await performSecureAction(
            'use_fertilizer',
            isSuperFertilizer ? 'super_fertilizer' : 'fertilizer'
        );
        if (secureResult.authenticated && secureResult.error) return;
        if (secureResult.authenticated) {
            notifySecureMissionReward('use_fertilizer', secureResult.data);
        }

        if (isSuperFertilizer) {
            if (!secureResult.authenticated) superFertilizerCount--;
            fertilizerTimer = SUPER_FERTILIZER_EFFECT_SECONDS;
            fertilizerPower = 4;
            showNotification('✨ スーパー栄養剤を使用！3秒間成長4倍！', 'success');
        } else {
            if (!secureResult.authenticated) fertilizerCount--;
            fertilizerTimer = FERTILIZER_EFFECT_SECONDS;
            fertilizerPower = 2;
            showNotification('🧪 肥料を使用！5秒間成長2倍！', 'success');
        }
        fertilizerCooldown = 10;
        if (!secureResult.authenticated) {
            if (missionItemCount < 1) missionItemCount++;
            checkMissions();
        }
    } else {
        showNotification(
            isSuperFertilizer ? '❌ スーパー栄養剤がありません！' : '❌ 肥料がありません！',
            'warning'
        );
    }
    updateUI();
}
function useSuperFertilizer(){
    useFertilizer(true);
}
async function treatRootRot(){
    if (!rootRot) return;

    if (coins >= 30) {
        const secureResult = await performSecureAction('treat_root_rot');
        if (secureResult.authenticated && secureResult.error) return;
        if (!secureResult.authenticated) coins -= 30;
        rootRot = false;
        rootRotSeverity = 0;
        growth = Math.max(0, growth - 50);
        water = Math.max(15, water - 20);
        showNotification('✂️ 殺菌ハサミで腐根を切除し、新しい土に植え替えました！', 'success');
        updateUI();
    } else {
        showNotification('❌ コインが足りません！(30コイン必要)', 'warning');
    }
}
async function harvestPlant(){
    if (tutorialActive) {
        if (tutorialStep !== 'harvest' || stage !== FRUITING_STAGE) return;
        const secureResult = await performSecureAction('tutorial_reward');
        if (secureResult.authenticated && secureResult.error) return;
        if (!secureResult.authenticated) coins += 20;
        tutorialActive = false;
        resetGame();
        canChooseSeed = true;
        updateUI();
        showRoundResult(
            'チュートリアル完了！',
            '20コインを獲得しました。次はショップで種を買い、栽培を始めましょう。',
            '栽培を始める'
        );
        return;
    }

    const harvestedPlantId = currentPlantId;
    const plantType = PLANT_TYPES[harvestedPlantId];
    const secureResult = await performSecureAction('harvest');
    if (secureResult.authenticated && secureResult.error) return;
    const reward = secureResult.authenticated
        ? secureResult.data.rewardCoins
        : plantType.reward;
    if (!secureResult.authenticated) coins += plantType.reward;
    showNotification('🧺 ' + plantType.name + 'を収穫して' + reward + 'コインGET！', 'success');
    if (['tomato', 'blueberry', 'kumquat', 'hime_apple'].includes(harvestedPlantId)) {
        completedGardenHarvests++;
        if (completedGardenHarvests === GARDEN_BACKGROUND_HARVEST_TARGET) {
            showNotification('🌻 田園背景が解放されました！', 'success');
        }
        saveGardenBackgroundProgress();
        renderGardenBackgroundSettings();
    }
    if (!secureResult.authenticated) gainExp(60);
    resetGame();
    canChooseSeed = true;
    updateUI();
    showRoundResult(
        '収穫成功！',
        plantType.name + 'を収穫して' + reward + 'コインを獲得しました。',
        undefined,
        reward
    );
}
function resetGame(){
    water = 30;
    growth = 0;
    stage = '種';
    gameActive = true;
    dryTimer = DRY_TIMEOUT_SECONDS;
    fertilizerTimer = 0;
    fertilizerPower = 0;
    rootRot = false;
    rootRotSeverity = 0;
    updateUI();
}
async function plantSeed(seedId){
    if (tutorialActive && (tutorialStep !== 'plant' || seedId !== 'tomato')) {
        showNotification('❌ チュートリアルではトマトの種を植えてください', 'warning');
        return;
    }
    if (!Object.prototype.hasOwnProperty.call(seedInventory, seedId) || seedInventory[seedId] <= 0) {
        showNotification('❌ その種はありません！', 'warning');
        return;
    }
    const secureResult = await performSecureAction(
        'plant_seed',
        seedId,
        selectedGardenBackground === 'tropical'
    );
    if (secureResult.authenticated && secureResult.error) return;
    if (!secureResult.authenticated) seedInventory[seedId]--;
    currentPlantId = seedId;
    canChooseSeed = false;
    resetGame();
    if (tutorialActive) {
        tutorialStep = 'water';
        gameActive = false;
        updateUI();
    }
    showNotification('🌱 ' + PLANT_TYPES[seedId].name + 'を植えました！', 'success');
}
async function replantPlant(){
    const secureResult = await performSecureAction('abandon_plant');
    if (secureResult.authenticated && secureResult.error) return;
    canChooseSeed = true;
    resetGame();
    canChooseSeed = true;
    updateUI();
}

function canContinueGame(){
    const hasSeeds = Object.values(seedInventory).some(count => count > 0);
    const canBuySeeds = SHOP_ITEMS.some(item =>
        item.category === 'seed'
        && playerLevel >= item.levelReq
        && coins >= item.price
    );
    return hasSeeds || canBuySeeds;
}

function showRoundResult(title, message, buttonLabel, harvestReward){
    if (!canContinueGame()) {
        showGameOver(message + ' 次の種を買うコインがなく、続けられません。');
        return;
    }

    const resultScreen = document.getElementById('result-screen');
    document.getElementById('result-screen-title').textContent = title;
    document.getElementById('result-screen-message').textContent = message;
    const isHarvest = Number.isFinite(harvestReward);
    resultScreen.classList.toggle('harvest-result', isHarvest);
    document.getElementById('result-screen-icon').textContent = isHarvest ? '🧺' : '🌿';
    document.getElementById('harvest-reward-pop').textContent =
        isHarvest ? '+' + harvestReward + ' 🪙' : '';
    const resultButton = document.getElementById('result-screen-button');
    resultButton.textContent = buttonLabel || '続ける';
    resultButton.hidden = false;
    document.getElementById('gameover-retry-button').hidden = true;
    resultScreen.setAttribute('aria-hidden', 'false');
    resultScreen.classList.add('is-visible');
}

function showGameOver(message){
    gameEnded = true;
    localStorage.removeItem(PROGRESS_STORAGE_KEY);
    if (typeof window.clearCloudSave === 'function') {
        window.clearCloudSave({
            bgmEnabled,
            backgroundProgress: getGardenBackgroundProgress()
        });
    }
    closeShop();
    const resultScreen = document.getElementById('result-screen');
    resultScreen.classList.remove('harvest-result');
    document.getElementById('result-screen-icon').textContent = '🌿';
    document.getElementById('harvest-reward-pop').textContent = '';
    document.getElementById('result-screen-title').textContent = 'ゲームオーバー';
    document.getElementById('result-screen-message').textContent = message;
    document.getElementById('result-screen-button').hidden = true;
    document.getElementById('gameover-retry-button').hidden = false;
    resultScreen.setAttribute('aria-hidden', 'false');
    resultScreen.classList.add('is-visible');
}

function continueAfterResult(){
    if (!canContinueGame()) {
        showGameOver('次の種を買うコインがなく、続けられません。');
        return;
    }
    const resultScreen = document.getElementById('result-screen');
    document.getElementById('gameover-retry-button').hidden = true;
    resultScreen.classList.remove('is-visible');
    resultScreen.setAttribute('aria-hidden', 'true');
}

async function restartFromMidpoint(){
    const secureResult = await performSecureAction('restart_from_midpoint');
    if (secureResult.authenticated && secureResult.error) return;

    gameEnded = false;
    gameStarted = true;
    tutorialActive = false;
    tutorialStep = 'plant';
    tutorialSecondsRemaining = TUTORIAL_DURATION_SECONDS;
    fertilizerTimer = 0;
    fertilizerPower = 0;
    fertilizerCooldown = 0;
    if (!secureResult.authenticated) {
        coins = 20;
        fertilizerCount = 0;
        superFertilizerCount = 0;
        playerLevel = 0;
        playerExp = 0;
        missionWaterCount = 0;
        missionItemCount = 0;
        waterMissionClaimed = false;
        itemMissionClaimed = false;
        seedInventory = { tomato:0, blueberry:0, kumquat:0, hime_apple:0, pineapple:0 };
    } else {
        showNotification('🪙 1回限りの復帰ボーナスとして20コインを受け取りました。', 'success');
    }
    currentPlantId = 'tomato';
    canChooseSeed = true;
    resetGame();

    const resultScreen = document.getElementById('result-screen');
    document.getElementById('gameover-retry-button').hidden = true;
    resultScreen.classList.remove('is-visible');
    resultScreen.setAttribute('aria-hidden', 'true');
    renderShop();
    updateUI();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  毎秒ティック
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function gameTick(){
    if (!gameStarted || gameEnded) return;

    const cooldownWasActive = fertilizerCooldown > 0;
    if (cooldownWasActive) fertilizerCooldown--;
    if (!gameActive || canChooseSeed) {
        if (cooldownWasActive) updateUI();
        return;
    }

    if (tutorialActive) {
        if (tutorialStep !== 'growing') return;
        water = Math.max(0, water - TUTORIAL_WATER_DECAY_PER_SECOND);
        tutorialSecondsRemaining--;
        growth = Math.min(
            1000,
            (TUTORIAL_DURATION_SECONDS - tutorialSecondsRemaining) / TUTORIAL_DURATION_SECONDS * 1000
        );

        const previousStage = stage;
        if (tutorialSecondsRemaining <= 0) {
            stage = FRUITING_STAGE;
            tutorialStep = 'harvest';
            gameActive = false;
            showNotification('🎉 チュートリアルの植物が育ちました！収穫しましょう', 'success');
        } else if (growth >= 600) {
            stage = '成樹';
        } else if (growth >= 400) {
            stage = '若葉';
        } else if (growth >= 200) {
            stage = '芽';
        } else {
            stage = '種';
        }

        if (stage !== previousStage && stage !== FRUITING_STAGE) {
            showNotification('🌱 「' + stage + '」に育ちました！', 'success');
        }
        updateUI();
        return;
    }

    const plantType = PLANT_TYPES[currentPlantId];
    const wasDry = water <= 0;
    if (!rootRot && water > 0) {
        water -= plantType.waterDecay;
        if (water < 0) water = 0;
    }

    // 水分0%→枯死カウントダウン
    if (water <= 0 && stage !== '枯死' && stage !== FRUITING_STAGE) {
        if (wasDry) {
            dryTimer--;
            if (dryTimer % 5 === 0 && dryTimer > 0) {
                showNotification('⚠️ 植物が枯れそう！あと ' + dryTimer + ' 秒以内に水やりを！', 'warning');
            }
        } else {
            showNotification('⚠️ 植物が枯れそう！あと ' + dryTimer + ' 秒以内に水やりを！', 'warning');
        }
        if (dryTimer <= 0) {
            stage = '枯死';
            gameActive = false;
            showNotification('💀 水が足りず枯死しました...', 'warning');
            updateUI();
            showRoundResult('栽培失敗', '水分不足で植物が枯れてしまいました。');
            return;
        }
    }
    if (stage === FRUITING_STAGE || stage === '枯死') return;

    // 根腐れ進行（発生から10秒で枯死）
    if (rootRot) {
        const previousSeverity = Math.floor(rootRotSeverity / 20);
        rootRotSeverity = Math.min(100, rootRotSeverity + 10);
        const currentSeverity = Math.floor(rootRotSeverity / 20);
        if (currentSeverity > previousSeverity && rootRotSeverity < 100) {
            showNotification('🍂 根腐れ悪化... (深刻度 ' + Math.round(rootRotSeverity) + '%)', 'warning');
        }
        if (rootRotSeverity >= 100) {
            stage = '枯死';
            gameActive = false;
            rootRot = false;
            rootRotSeverity = 0;
            showNotification('💀 根腐れで枯死しました...', 'warning');
            updateUI();
            showRoundResult('栽培失敗', '根腐れで植物が枯れてしまいました。');
            return;
        }
    }

    // 成長計算（水分0%は1/3スピード）
    let growthAmount = rootRot
        ? 0
        : water <= 0 ? plantType.growthPerSecond / 3 : plantType.growthPerSecond;
    if (fertilizerTimer > 0) growthAmount *= fertilizerPower;
    growthAmount *= getTropicalGrowthMultiplier();
    const previousStage = stage;
    growth += growthAmount;
    if (growth >= 1000 - 1e-9) growth = 1000;
    if (!rootRot && !secureEconomyEnabled) gainExp(2);

    if (growth >= 1000) {
        stage = FRUITING_STAGE;
        showNotification('🎉 収穫可能になりました！', 'success');
    } else if (growth >= 600) {
        stage = '成樹';
    } else if (growth >= 400) {
        stage = '若葉';
    } else if (growth >= 200) {
        stage = '芽';
    } else {
        stage = '種';
    }
    if (stage !== previousStage && stage !== FRUITING_STAGE) {
        showNotification('🌱 「' + stage + '」に育ちました！', 'success');
    }
    if (fertilizerTimer > 0) {
        fertilizerTimer--;
        if (fertilizerTimer === 0) fertilizerPower = 0;
    }
    updateUI();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  🛒 ショップ
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function openShop(){
    document.getElementById('shop-modal').classList.add('open');
    renderShop();
}
function closeShop(){
    document.getElementById('shop-modal').classList.remove('open');
}

// モーダル背景クリックで閉じる
document.getElementById('shop-modal').addEventListener('click', function(event){
    if (event.target === this) closeShop();
});

function renderShop(){
    const tools = SHOP_ITEMS.filter(item => item.category === 'tool');
    const seeds = SHOP_ITEMS.filter(item => item.category === 'seed');
    document.getElementById('shop-tools').innerHTML = tools.map(shopItemHTML).join('');
    document.getElementById('shop-seeds').innerHTML = seeds.map(shopItemHTML).join('');
}

function shopItemHTML(item){
    const unlocked = playerLevel >= item.levelReq;
    const cls = unlocked ? 'shop-item unlocked' : 'shop-item locked';
    const lockBadge = unlocked ? '' : '<div class="lock-badge">🔒</div>';
    const levelLabel = unlocked
        ? '<span style="color:#66bb33;font-size:10px">✅ 解放済み</span>'
        : '<span style="color:#e57373;font-size:10px">Lv.' + item.levelReq + 'で解放</span>';
    return `
    <div class="${cls}" id="shop-item-${item.id}">
        ${lockBadge}
        <img class="shop-item-img" src="${item.emoji}" alt="${item.name}">
        <div class="shop-item-name">${item.name}</div>
        <div class="shop-item-desc">${item.desc}</div>
        <div class="shop-item-price">🪙 ${item.price}コイン</div>
        <div class="shop-item-level">${levelLabel}</div>
        <button class="btn-buy" onclick="buyItem('${item.id}')" ${!unlocked ? 'disabled' : ''}>
            購入する
        </button>
    </div>`;
}

async function buyItem(id){
    const item = SHOP_ITEMS.find(shopItem => shopItem.id === id);
    if (!item) return;
    if (playerLevel < item.levelReq) {
        showNotification('❌ レベルが足りません！', 'warning');
        return;
    }
    if (coins < item.price) {
        showNotification('❌ コインが足りません！', 'warning');
        return;
    }

    const secureResult = await performSecureAction('buy_item', id);
    if (secureResult.authenticated && secureResult.error) return;
    if (!secureResult.authenticated) {
        coins -= item.price;
        item.onBuy();
    } else {
        showNotification('✅ ' + item.name + 'を購入しました！', 'success');
    }
    renderShop();
    updateUI();
    if (gameStarted && canChooseSeed && !canContinueGame()) {
        showGameOver('次の種を買うコインがなく、続けられません。');
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  起動
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
renderProfileHUD();
bindProfileEvents();
loadGardenBackgroundProgress();
const continueRequested = new URLSearchParams(window.location.search).get('mode') === 'continue';
const progressRestored = restoreProgress();
if (playerLevel >= 50 && !tropicalBackgroundUnlocked) {
    tropicalBackgroundUnlocked = true;
}
applyGardenBackground();
saveGardenBackgroundProgress();
renderGardenBackgroundSettings();
updateBgmToggle();
const bgmToggle = document.getElementById('bgm-toggle');
if (bgmToggle) bgmToggle.addEventListener('click', toggleBgm);
document.addEventListener('click', startBgmAfterInteraction);
document.addEventListener('keydown', startBgmAfterInteraction);
if (continueRequested && !progressRestored) {
    showNotification('保存データが見つからないため、最初から開始します。', 'warning');
}
updateUI();
window.addEventListener('pagehide', saveProgress);
secureEconomyInitialization = window.dopagakiSecureEconomy
    ? window.dopagakiSecureEconomy.initialize()
        .then(result => {
            secureEconomyEnabled = result.authenticated;
            if (result.authenticated) {
                const cloudProfile = result.data && result.data.saveData
                    ? result.data.saveData.profile
                    : null;
                if (!applyCloudProfile(cloudProfile)) {
                    window.queueCloudSave({ profile });
                }
            }
            updateUI();
            return result;
        })
        .catch(error => {
            secureEconomyEnabled = error.authenticated === true;
            console.error('サーバー側経済保護を初期化できませんでした。', error);
            if (secureEconomyEnabled) {
                showNotification(
                    '⚠️ サーバー側経済保護を初期化できません。ネット接続またはSupabaseのSQL設定を確認してください。',
                    'warning'
                );
            }
            updateUI();
            return { authenticated:secureEconomyEnabled, error };
        })
    : Promise.resolve({ authenticated:false });
secureEconomyInitialization.then(() => setInterval(gameTick, 1000));