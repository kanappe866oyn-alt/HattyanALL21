// config.js の内容を読み込み
const CONFIG = typeof GameConfig !== 'undefined' ? GameConfig : {};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const titleElement = document.getElementById('game-title');
titleElement.innerText = CONFIG.title || "Game";

const THEME = CONFIG.theme || {};
const COLOR_TEXT = THEME.text || 'white';
const COLOR_BORDER = THEME.textBorder || 'black';

const SIZES = CONFIG.characterSize || { 
    player: { width: 40, height: 40 },
    // ここを新しい形式に合わせる
    enemies: {
        normal: { width: 40, height: 40 },
        flying: { width: 40, height: 40 },
        fast:   { width: 40, height: 40 },
        boss:   { width: 100, height: 100 },
        true_boss: { width: 100, height: 100 },
        cannon: { width: 40, height: 40 },
        projectile: { width: 20, height: 20 },
        true_projectile: { width: 20, height: 20 }
    },
    coin: { width: 30, height: 30 }
};

if (!SIZES.enemies) {
    SIZES.enemies = {
        normal: SIZES.enemy || { width: 40, height: 40 },
        flying: SIZES.enemy || { width: 40, height: 40 },
        fast:   SIZES.enemy || { width: 40, height: 40 },
        boss:   SIZES.boss  || { width: 100, height: 100 },
        true_boss: SIZES.boss || { width: 100, height: 100 },
        cannon: { width: 40, height: 40 },
        projectile: { width: 20, height: 20 },
        true_projectile: { width: 20, height: 20 }
    };
}

const MOVE_SPEED = 5;
const BLOCK_SIZE = 30;
const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

const DIFFICULTY_SETTINGS = {
    easy: {
        gravity: 0.45, jumpStrength: -14, enemySpeedRate: 0.7, label: "EASY", 
        saveKey: "myGameSaveEasy", perfectKey: "myGamePerfectEasy", secretKey: "myGameSecretEasy"
    },
    hard: {
        gravity: 0.6, jumpStrength: -13, enemySpeedRate: 1.3, label: "HARD", 
        saveKey: "myGameSaveHard", perfectKey: "myGamePerfectHard", secretKey: "myGameSecretHard"
    }
};

let currentParams = { ...DIFFICULTY_SETTINGS.hard };

const STATE_TITLE = 0;
const STATE_SELECT = 1;
const STATE_PLAYING = 2;
const STATE_GOAL = 3;
const STATE_GAMEOVER = 4;
const STATE_SECRET_REWARD = 5;
const STATE_DIFFICULTY = 6;
const STATE_ENDING = 7;
const STATE_TRUE_ENDING = 8;

let gameState = STATE_TITLE;
let isNewGame = false;
let showInstructions = false;
let score = 0;
let cameraX = 0;
let currentLevel = 1;
let maxUnlockedEasy = 1;
let maxUnlockedHard = 1;
let perfectsEasy = [];
let perfectsHard = [];
let secretUnlockedEasy = false;
let secretUnlockedHard = false;

let playerLives = 1;
let playerInvincible = false;
let playerInvincibleTimer = 0;
let damageFlashTimer = 0;

const MAX_LEVEL = 10;
const SECRET_LEVEL = 11;

let stage = null;
let player = new Player();
let playerProjectiles = [];
let shotCooldown = 0;

const playerImage = new Image();
const playerJumpImage = new Image();
const playerShotImage = new Image();
const playerHurtImage = new Image();
const playerHappyImage = new Image();
const menuCharImage = new Image();
const selectCharImage = new Image();
const coinImage = new Image();
let creditProducerImage = new Image();
let creditModelImage = new Image();
const movingPlatImage = new Image();
const collabImage = new Image();
const endingImage = new Image();
const trueEndingImage = new Image();
const gameOverCharImage = new Image();
const enemyImages = {}; 

if (CONFIG.useImageFile) {
    playerImage.src = CONFIG.imagePaths.player; 
    if (CONFIG.imagePaths.playerHurt) playerHurtImage.src = CONFIG.imagePaths.playerHurt;
    if (CONFIG.imagePaths.playerHappy) playerHappyImage.src = CONFIG.imagePaths.playerHappy;
    if (CONFIG.imagePaths.menuChar) menuCharImage.src = CONFIG.imagePaths.menuChar;
    if (CONFIG.imagePaths.selectChar) selectCharImage.src = CONFIG.imagePaths.selectChar;
    if (CONFIG.imagePaths.coin) coinImage.src = CONFIG.imagePaths.coin;
    if (CONFIG.imagePaths.movingPlatform) movingPlatImage.src = CONFIG.imagePaths.movingPlatform;
    if (CONFIG.imagePaths.collab) collabImage.src = CONFIG.imagePaths.collab;
    if (CONFIG.imagePaths.ending) endingImage.src = CONFIG.imagePaths.ending;
    if (CONFIG.imagePaths.trueEnding) trueEndingImage.src = CONFIG.imagePaths.trueEnding;
    if (CONFIG.imagePaths.gameOverChar) gameOverCharImage.src = CONFIG.imagePaths.gameOverChar;
    if (CONFIG.imagePaths.creditProducer) creditProducerImage.src = CONFIG.imagePaths.creditProducer;
    if (CONFIG.imagePaths.creditModel)    creditModelImage.src    = CONFIG.imagePaths.creditModel;
    if (CONFIG.imagePaths.enemies) {
        for (const [type, path] of Object.entries(CONFIG.imagePaths.enemies)) {
            if (type === 'cannon') continue;
            enemyImages[type] = new Image();
            enemyImages[type].src = path;
        }
    }
}

// ============================================
// 共通関数
// ============================================
function checkLineRectCollision(x1, y1, x2, y2, rx, ry, rw, rh) {
    const getLaserX = (y) => x1 + (x2 - x1) * (y / GAME_HEIGHT);
    const laserXTop = getLaserX(ry); 
    const laserXBottom = getLaserX(ry + rh); 
    const margin = 3; 
    const pLeft = rx - margin;
    const pRight = rx + rw + margin;
    
    if ((laserXTop >= pLeft && laserXTop <= pRight) || 
        (laserXBottom >= pLeft && laserXBottom <= pRight)) {
        return true;
    }
    if ((laserXTop < pLeft && laserXBottom > pRight) || 
        (laserXTop > pRight && laserXBottom < pLeft)) {
        return true;
    }
    return false;
}

// ============================================
// ステージデータ生成
// ============================================
function createStage(level) {
    const platColor = THEME.platform || '#8b5a2b';
    const enemyColor = THEME.enemy || 'red';
    const cW = SIZES.coin ? SIZES.coin.width : 30; 
    const cH = SIZES.coin ? SIZES.coin.height : 30;

    let platforms = [];
    let movingPlatforms = [];
    let fadingPlatforms = [];
    let fallingPlatforms = []; 
    let spikes = [];
    let enemies = [];
    let coins = [];
    let projectiles = [];
    let creditsScrollY = 0;
    let firebars = [];
    let movingSpikes = [];
    let goal = { x: 0, y: 0, width: BLOCK_SIZE, height: BLOCK_SIZE, color: THEME.goal || 'gold' };

    const rate = currentParams.enemySpeedRate;
    const isHard = (currentParams.label === "HARD");

    platforms.push({ x: 0, y: GAME_HEIGHT - BLOCK_SIZE, width: BLOCK_SIZE * 5, height: BLOCK_SIZE, color: platColor });

    const addCoins = (positions) => {
        positions.forEach(pos => {
            coins.push({ x: pos.x, y: pos.y, width: cW, height: cH, collected: false });
        });
    };

    const createBoss = (x, y, isTrueBoss = false) => {
        const maxHp = isTrueBoss ? 50 : (isHard ? 40 : 25);
        const spd = isTrueBoss ? 1.6 * rate : 1.5 * rate;
        const size = isTrueBoss ? SIZES.enemies.true_boss : SIZES.enemies.boss;
        
        return {
            type: isTrueBoss ? 'true_boss' : 'boss',
            x: x, y: -200, targetY: y,
            width: size.width, height: size.height,
            color: isTrueBoss ? 'purple' : 'darkred',
            hp: maxHp, maxHp: maxHp, speed: spd, movingRight: false,
            baseY: y, startX: x - 300, endX: x + 100, 
            isActive: false, isAppearing: false,
            triggerX: BLOCK_SIZE * 15,
            state: 'move', stateTimer: 0, attackTimer: 100,
            isInvincible: false, invincibleTimer: 0, floatOffset: 0, jumpTimer: 0,
            laserCycleCount: 0, laserPhase: 'none', laserTimer: 0, laserTargetX: 0, laserTargets: [],

            isDying: false, 
            deathTimer: 0
        };
    };

    // Levels.js 読み込み
    let data = null;
    if (typeof LEVEL_DATA !== 'undefined') {
        if (currentParams.label === "HARD" && LEVEL_DATA.HARD) {
            data = LEVEL_DATA.HARD[level];
        } else if (LEVEL_DATA.EASY) {
            data = LEVEL_DATA.EASY[level];
        }
    }

    if (data) {
        if (data.background) {
            const bgElement = document.getElementById('gameCanvas');
            if (bgElement) bgElement.style.backgroundColor = data.background;
            const bgDiv = document.getElementById('game-background');
            if (bgDiv) {
                if (data.backgroundImage) {
                    bgDiv.style.backgroundImage = `url('${data.backgroundImage}')`;
                } else {
                    bgDiv.style.backgroundImage = 'none';
                }
            }
        }

        if (data.platforms) {
            data.platforms.forEach(p => {
                platforms.push({
                    x: BLOCK_SIZE * p.x,
                    y: GAME_HEIGHT - BLOCK_SIZE * p.y,
                    width: BLOCK_SIZE * p.w,
                    height: BLOCK_SIZE,
                    color: p.color || platColor
                });
            });
        }
        if (data.movingPlatforms) {
            data.movingPlatforms.forEach(p => {
                movingPlatforms.push({
                    x: BLOCK_SIZE * p.x,
                    y: GAME_HEIGHT - BLOCK_SIZE * p.y,
                    width: BLOCK_SIZE * p.w,
                    height: BLOCK_SIZE,
                    color: p.color || 'silver',
                    speedX: p.speedX || 0,
                    speedY: p.speedY || 0,
                    minX: p.minX ? BLOCK_SIZE * p.minX : 0,
                    maxX: p.maxX ? BLOCK_SIZE * p.maxX : 0,
                    minY: p.minY ? GAME_HEIGHT - BLOCK_SIZE * p.maxY : 0,
                    maxY: p.maxY ? GAME_HEIGHT - BLOCK_SIZE * p.minY : 0
                });
            });
        }
        if (data.fadingPlatforms) {
            data.fadingPlatforms.forEach(p => {
                fadingPlatforms.push({
                    x: BLOCK_SIZE * p.x,
                    y: GAME_HEIGHT - BLOCK_SIZE * p.y,
                    width: BLOCK_SIZE * p.w,
                    height: BLOCK_SIZE,
                    timer: p.timer || 150,
                    maxTimer: p.timer || 150,
                    active: true
                });
            });
        }
        if (data.fallingPlatforms) {
            data.fallingPlatforms.forEach(p => {
                fallingPlatforms.push({
                    x: BLOCK_SIZE * p.x,
                    y: GAME_HEIGHT - BLOCK_SIZE * p.y,
                    width: BLOCK_SIZE * p.w,
                    height: BLOCK_SIZE,
                    color: '#d3a377',
                    triggered: false,
                    fallTimer: p.timer || 30,
                    velocityY: 0
                });
            });
        }
        if (data.spikes) {
            data.spikes.forEach(s => {
                const sy = s.y > 1 ? GAME_HEIGHT - BLOCK_SIZE * s.y : GAME_HEIGHT - BLOCK_SIZE - 15;
                spikes.push({
                    x: BLOCK_SIZE * s.x,
                    y: sy,
                    width: BLOCK_SIZE * s.w,
                    height: 15,
                    color: s.color || '#e74c3c'
                });
            });
        }
        if (data.firebars) {
            data.firebars.forEach(f => {
                firebars.push({
                    x: BLOCK_SIZE * f.x + BLOCK_SIZE/2,
                    y: GAME_HEIGHT - BLOCK_SIZE * f.y + BLOCK_SIZE/2,
                    length: f.length || 3,
                    angle: 0,
                    speed: f.speed || 0.05
                });
            });
        }
        // ▼▼▼ 追加：動くトゲの読み込み ▼▼▼
        if (data.movingSpikes) {
            data.movingSpikes.forEach(ms => {
                movingSpikes.push({
                    x: BLOCK_SIZE * ms.x,
                    y: GAME_HEIGHT - BLOCK_SIZE * ms.y, // 足場の高さ
                    width: BLOCK_SIZE,
                    height: 0,    // 最初は隠れている
                    maxHeight: 20, // 飛び出す高さ
                    timer: ms.timer || 0,
                    state: 0 // 状態管理用
                });
            });
        }
        // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
        if (data.enemies) {
            data.enemies.forEach(e => {
                // ★安全装置: configにない敵タイプ(shooter等)が来ても、40x40サイズで動くようにする
                let size = { width: 40, height: 40 };
                if (SIZES.enemies && SIZES.enemies[e.type]) {
                    size = SIZES.enemies[e.type];
                }
                
                if (e.type === 'cannon') {
                    enemies.push({
                        type: 'cannon',
                        x: BLOCK_SIZE * e.x,
                        y: GAME_HEIGHT - BLOCK_SIZE * e.y - size.height,
                        width: size.width, 
                        height: size.height,
                        color: '#444',
                        attackTimer: e.timer || 150,
                        direction: e.dir || -1
                    });
                } else {
                    const speedRate = e.speedRate || 1.0;
                    enemies.push({
                        type: e.type,
                        x: BLOCK_SIZE * e.x,
                        y: GAME_HEIGHT - BLOCK_SIZE * e.y - size.height,
                        width: size.width, 
                        height: size.height,
                        color: enemyColor,
                        speed: (e.type === 'fast' ? 8 : 2) * rate * speedRate,
                        // ▼▼▼ 追加：縦移動のための設定 ▼▼▼
                        axis: e.axis || 'x', // 'y'なら縦移動
                        
                        // 縦移動範囲の計算（Canvas座標系なので、上に行くほどYは小さくなる）
                        startY: GAME_HEIGHT - BLOCK_SIZE * e.y - size.height, // 最高点（上）
                        endY: GAME_HEIGHT - BLOCK_SIZE * (e.y - (e.range || 0)) - size.height, // 最下点（下）
                        movingPositive: true, // 最初は下に向かって動く
                        // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
                        movingRight: (e.movingRight !== undefined) ? e.movingRight : true,
                        startX: BLOCK_SIZE * (e.x - (e.range || 2)),
                        endX: BLOCK_SIZE * (e.x + (e.range || 10)),
                        attackTimer: 100
                    });
                }
            });
        }
        if (data.coins) {
            const coinPositions = data.coins.map(c => ({
                x: BLOCK_SIZE * c.x,
                y: GAME_HEIGHT - BLOCK_SIZE * c.y
            }));
            addCoins(coinPositions);
        }
        if (data.goal) {
            goal.x = BLOCK_SIZE * data.goal.x;
            goal.y = GAME_HEIGHT - BLOCK_SIZE * data.goal.y;
        }

        return { platforms, movingPlatforms, fadingPlatforms, fallingPlatforms, spikes, enemies, coins, goal, projectiles, firebars,movingSpikes };
    }

    // ボス戦（データがない場合用）
    switch(level) {
        case 10: 
            const bossSize = (SIZES.enemies && SIZES.enemies.boss) ? SIZES.enemies.boss : { width: 100, height: 100 };
            platforms.push({x:0, y:GAME_HEIGHT-BLOCK_SIZE*2, width:BLOCK_SIZE*40, height:BLOCK_SIZE, color:'gold'});
            platforms.push({x:0, y:GAME_HEIGHT-BLOCK_SIZE*12, width:BLOCK_SIZE, height:BLOCK_SIZE*10, color:'gold', isWall: true});
            platforms.push({x:BLOCK_SIZE*39, y:GAME_HEIGHT-BLOCK_SIZE*12, width:BLOCK_SIZE, height:BLOCK_SIZE*10, color:'gold', isWall: true});
            platforms.push({x:BLOCK_SIZE*10, y:GAME_HEIGHT-BLOCK_SIZE*5, width:BLOCK_SIZE*5, height:BLOCK_SIZE, color:'gold'});
            platforms.push({x:BLOCK_SIZE*25, y:GAME_HEIGHT-BLOCK_SIZE*5, width:BLOCK_SIZE*5, height:BLOCK_SIZE, color:'gold'});
            spikes.push({x:BLOCK_SIZE*6, y:GAME_HEIGHT-BLOCK_SIZE*2-15, width:BLOCK_SIZE*3, height:15, color:'#e74c3c'});
            spikes.push({x:BLOCK_SIZE*36, y:GAME_HEIGHT-BLOCK_SIZE*2-15, width:BLOCK_SIZE*3, height:15, color:'#e74c3c'});
            enemies.push(createBoss(BLOCK_SIZE*30, GAME_HEIGHT-BLOCK_SIZE*2-bossSize.height, false));
            addCoins([{x:BLOCK_SIZE*12, y:GAME_HEIGHT-BLOCK_SIZE*7}, {x:BLOCK_SIZE*27, y:GAME_HEIGHT-BLOCK_SIZE*7}]);
            goal.x=-100; goal.y=-100;
            break;

        case SECRET_LEVEL: 
            const trueBossSize = (SIZES.enemies && SIZES.enemies.true_boss) ? SIZES.enemies.true_boss : { width: 100, height: 100 };
            platforms.push({x:0, y:GAME_HEIGHT-BLOCK_SIZE*2, width:BLOCK_SIZE*40, height:BLOCK_SIZE, color:'purple'});
            platforms.push({x:0, y:GAME_HEIGHT-BLOCK_SIZE*15, width:BLOCK_SIZE, height:BLOCK_SIZE*13, color:'purple'});
            platforms.push({x:BLOCK_SIZE*39, y:GAME_HEIGHT-BLOCK_SIZE*15, width:BLOCK_SIZE, height:BLOCK_SIZE*13, color:'purple'});
            platforms.push({x:BLOCK_SIZE*5, y:GAME_HEIGHT-BLOCK_SIZE*5, width:BLOCK_SIZE*3, height:BLOCK_SIZE, color:'purple'});
            platforms.push({x:BLOCK_SIZE*32, y:GAME_HEIGHT-BLOCK_SIZE*5, width:BLOCK_SIZE*3, height:BLOCK_SIZE, color:'purple'});
            platforms.push({x:BLOCK_SIZE*15, y:GAME_HEIGHT-BLOCK_SIZE*8, width:BLOCK_SIZE*10, height:BLOCK_SIZE, color:'purple'});
            enemies.push(
                createBoss(BLOCK_SIZE*30, GAME_HEIGHT-BLOCK_SIZE*2-trueBossSize.height, true),
                { type: 'flying', x: BLOCK_SIZE*10, y: GAME_HEIGHT-BLOCK_SIZE*10, range: 20, speedRate: 2.0 }
            );
            addCoins([{x:BLOCK_SIZE*20, y:GAME_HEIGHT-BLOCK_SIZE*10}, {x:BLOCK_SIZE*6, y:GAME_HEIGHT-BLOCK_SIZE*7}, {x:BLOCK_SIZE*33, y:GAME_HEIGHT-BLOCK_SIZE*7}]);
            goal.x=-100; goal.y=-100;
            break;
    }
    return { platforms, movingPlatforms, fadingPlatforms, fallingPlatforms, spikes, enemies, coins, goal, projectiles, firebars };
}

// ============================================
// ゲーム管理
// ============================================
function loadSaveData() {
    // ▼▼▼ 修正：画面外の背景を「薄く暗く」設定 ▼▼▼
    if (CONFIG.theme.webpageBackgroundImage) {
        // ここがポイント！ rgba(0,0,0, 0.7) という半透明の黒を画像の上に重ねます
        // 最後の 0.7 という数字を小さくすると明るく、大きくすると暗くなります
        document.body.style.backgroundImage = `linear-gradient(rgba(112, 111, 111, 0.7), rgba(112, 112, 112, 0.7)), url('${CONFIG.theme.webpageBackgroundImage}')`;
        
        document.body.style.backgroundSize = "cover";
        document.body.style.backgroundPosition = "center";
        document.body.style.backgroundRepeat = "no-repeat";
        // 背景を固定してスクロールしても動かないようにする（スマホで特に有効）
        document.body.style.backgroundAttachment = "fixed"; 

    } else if (CONFIG.theme.webpageBackgroundColor) {
        // 画像がない場合は単色
        document.body.style.backgroundColor = CONFIG.theme.webpageBackgroundColor;
        document.body.style.backgroundImage = "none";
    }
    // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
    damageFlashTimer = 0;
    const savedEasy = localStorage.getItem(DIFFICULTY_SETTINGS.easy.saveKey);
    const savedHard = localStorage.getItem(DIFFICULTY_SETTINGS.hard.saveKey);
    maxUnlockedEasy = savedEasy ? parseInt(savedEasy) : 1;
    maxUnlockedHard = savedHard ? parseInt(savedHard) : 1;

    if (maxUnlockedEasy > MAX_LEVEL) maxUnlockedEasy = MAX_LEVEL;
    if (maxUnlockedHard > MAX_LEVEL) maxUnlockedHard = MAX_LEVEL;

    const perfEasy = localStorage.getItem(DIFFICULTY_SETTINGS.easy.perfectKey);
    const perfHard = localStorage.getItem(DIFFICULTY_SETTINGS.hard.perfectKey);
    perfectsEasy = perfEasy ? JSON.parse(perfEasy) : [];
    perfectsHard = perfHard ? JSON.parse(perfHard) : [];

    const secEasy = localStorage.getItem(DIFFICULTY_SETTINGS.easy.secretKey);
    const secHard = localStorage.getItem(DIFFICULTY_SETTINGS.hard.secretKey);
    secretUnlockedEasy = (secEasy === 'true');
    secretUnlockedHard = (secHard === 'true');

    gameState = STATE_TITLE;
    document.querySelector('.message-text').innerText = "SELECT DIFFICULTY";
    showShareButton(false);
    
    if (CONFIG.theme.bgImageTitle) changeBackground(CONFIG.theme.bgImageTitle);
}

function getMaxLevelForCurrentMode() { return (currentParams.label === "HARD") ? maxUnlockedHard : maxUnlockedEasy; }
function getPerfectsForCurrentMode() { return (currentParams.label === "HARD") ? perfectsHard : perfectsEasy; }
function isSecretUnlocked() { return (currentParams.label === "HARD") ? secretUnlockedHard : secretUnlockedEasy; }

function saveProgress(nextLevel) {
    if (currentParams.label === "HARD") {
        if (nextLevel > maxUnlockedHard) { maxUnlockedHard = nextLevel; localStorage.setItem(currentParams.saveKey, maxUnlockedHard); }
    } else {
        if (nextLevel > maxUnlockedEasy) { maxUnlockedEasy = nextLevel; localStorage.setItem(currentParams.saveKey, maxUnlockedEasy); }
    }
}

function savePerfect(level) {
    if (currentParams.label === "HARD") {
        perfectsHard[level] = true; localStorage.setItem(currentParams.perfectKey, JSON.stringify(perfectsHard));
    } else {
        perfectsEasy[level] = true; localStorage.setItem(currentParams.perfectKey, JSON.stringify(perfectsEasy));
    }
}

function unlockSecretImage() {
    if (currentParams.label === "HARD") {
        secretUnlockedHard = true; localStorage.setItem(currentParams.secretKey, 'true');
    } else {
        secretUnlockedEasy = true; localStorage.setItem(currentParams.secretKey, 'true');
    }
}

function isAllPerfect() {
    const p = getPerfectsForCurrentMode();
    for(let i=1; i<=MAX_LEVEL; i++) { if(!p[i]) return false; }
    return true;
}

function goToStageSelect() {
    gameState = STATE_SELECT;
    document.querySelector('.message-text').innerText = `${currentParams.label}: ステージを選んでね`;
    showShareButton(false);
}

function startGame(level) {
    if (level > getMaxLevelForCurrentMode() && level !== SECRET_LEVEL) return;
    if (level === SECRET_LEVEL && !isAllPerfect()) return;
    currentLevel = level;
    resetStagePosition();
    gameState = STATE_PLAYING;
    bossBattleStarted = false;
    const stgName = (level === SECRET_LEVEL) ? "SECRET" : level;
    document.querySelector('.message-text').innerText = `STAGE ${stgName} START!`;
    showShareButton(false);
}

function showSecretReward() {
    gameState = STATE_SECRET_REWARD;
    document.querySelector('.message-text').innerText = "Congrats!";
    showShareButton(true);
}

function resetStagePosition() {
    score = 0;
    stage = createStage(currentLevel);
    // ★修正：残機設定
    if (currentLevel === 10 || currentLevel === SECRET_LEVEL) { 
        playerLives = 3; // ボス戦は3機
    } else { 
        // EASYなら2機、HARDなら1機
        playerLives = (currentParams.label === 'EASY') ? 2 : 1; 
    }
    playerInvincible = false;
    playerInvincibleTimer = 0;
    
    player.reset();

    if (currentLevel === 10 || currentLevel === SECRET_LEVEL) {
        // 地面(GAME_HEIGHT - BLOCK_SIZE*2)の上に、プレイヤーを置く
        player.y = GAME_HEIGHT - BLOCK_SIZE * 2 - player.height;
    }
    playerProjectiles = []; // 弾リセット
    
    cameraX = 0;
    if(currentLevel === 10 || currentLevel === SECRET_LEVEL) cameraX = 0; 
}

// --- ボスAI（8方向弾幕 追加版） ---
// --- ボスAI（レーザー安全地帯1箇所・8方向弾幕あり） ---
function updateBossBehavior(boss) {
    // 0. 初期化
    if (typeof boss.hasUsedLaser === 'undefined') {
        boss.hasUsedLaser = false;
    }

    // 1. 死に際演出
    if (boss.isDying) {
        boss.deathTimer--;
        if (boss.deathTimer % 5 === 0) {
            const exX = boss.x + Math.random() * boss.width;
            const exY = boss.y + Math.random() * boss.height;
            createExplosion(exX, exY, 'orange');
        }
        boss.x += (Math.random() - 0.5) * 10; 
        if (boss.deathTimer <= 0) {
            boss.isActive = false;
            gameState = STATE_ENDING;
            creditsScrollY = GAME_HEIGHT + 50; 
            showShareButton(true);
            if(currentLevel === MAX_LEVEL || currentLevel === SECRET_LEVEL) {
                savePerfect(currentLevel);
            }
        }
        return; 
    }

    if (!boss.isActive) return;

    // 2. 出現演出
    if (boss.isAppearing) {
        boss.y += 5;
        if (boss.y >= boss.targetY) {
            boss.y = boss.targetY;
            boss.isAppearing = false;
            boss.baseY = boss.targetY;
        }
        return;
    }

    // 3. 無敵時間
    if (boss.isInvincible) {
        boss.invincibleTimer--;
        boss.x += (Math.random()*4 - 2);
        if (boss.invincibleTimer <= 0) {
            boss.isInvincible = false;
            boss.stateTimer = 0; 
        }
        return; 
    }

    // 4. 衛星レーザー攻撃
    const laserThreshold = boss.maxHp * 0.6; 
    if (boss.type === 'true_boss' && boss.hp <= laserThreshold && !boss.hasUsedLaser) {
        if (boss.state !== 'laser_attack') {
            boss.laserPhase = 'up';
            boss.state = 'laser_attack';
            boss.laserCycleCount = 0;
        }
        if (boss.state === 'laser_attack') {
            // [フェーズ1] 上昇
            if (boss.laserPhase === 'up') {
                boss.y -= 8; 
                if (boss.y < -300) { boss.y = -300; boss.laserPhase = 'aim'; boss.laserTimer = 0; }
            }
            // [フェーズ2] 予兆（超高密度レーザー！）
            else if (boss.laserPhase === 'aim') {
                if (boss.laserTimer === 0) {
                    boss.laserTargets = [];
                    
                    const arenaWidth = BLOCK_SIZE * 40; 
                    
                    // ★修正：間隔を「30」まで狭めて、壁のようにする
                    const interval = 30; 
                    const count = Math.floor(arenaWidth / interval);
                    
                    // 安全地帯（ここだけ3本分空ける）
                    // 端っこすぎるとエラーになるので -4 する
                    const safeIndex = Math.floor(Math.random() * (count - 4));

                    for(let i=0; i<count; i++) {
                        // 安全地帯（3本分）はスキップして隙間を作る
                        if (i >= safeIndex && i < safeIndex + 3) continue;
                        
                        boss.laserTargets.push({ 
                            x: i * interval + 20, // 位置調整
                        });
                    }
                    
                    boss.laserTimer = 90; // 予兆時間
                }
                
                boss.laserTimer--;
                if (boss.laserTimer <= 0) {
                    boss.laserPhase = 'fire';
                    boss.laserTimer = 60; 
                }
            }
            // [フェーズ3] 照射
            else if (boss.laserPhase === 'fire') {
                boss.laserTimer--;
                boss.laserTargets.forEach(target => {
                     if(checkLineRectCollision(target.x + 20, -500, target.x + 20, GAME_HEIGHT, player.x, player.y, player.width, player.height)) {
                         handlePlayerDamage();
                     }
                });
                if (boss.laserTimer <= 0) {
                    boss.laserCycleCount++; 
                    if (boss.laserCycleCount >= 3) boss.laserPhase = 'down';
                    else { boss.laserPhase = 'aim'; boss.laserTimer = 0; }
                }
            }
            // [フェーズ4] 帰還
            else if (boss.laserPhase === 'down') {
                boss.y += 8;
                if (boss.y >= boss.baseY) {
                    boss.y = boss.baseY;
                    boss.state = 'move';      
                    boss.laserPhase = 'none';
                    boss.laserCycleCount = 0;
                    boss.hasUsedLaser = true; 
                }
            }
            return; 
        }
    }

    // 5. 通常行動
    boss.stateTimer++;

    switch(boss.state) {
        case 'move':
            if(currentParams.label === "HARD") {
                boss.floatOffset = (boss.floatOffset || 0) + 0.05;
                boss.y = (boss.baseY - 60) + Math.sin(boss.floatOffset) * 50;
            }
            if(boss.movingRight) {
                boss.x += boss.speed;
                if(boss.x > boss.endX) boss.movingRight = false;
            } else {
                boss.x -= boss.speed;
                if(boss.x < boss.startX) boss.movingRight = true;
            }

            if(boss.isInvincible === false && !boss.isJumping) {
                boss.jumpTimer--;
                if(boss.jumpTimer <= 0 && Math.random() < 0.03) { 
                    boss.isJumping = true;
                    boss.velocityY = -12; 
                    boss.baseYTemp = boss.baseY; 
                }
            }

            if (boss.stateTimer > 80 && Math.random() < 0.03) { 
                const rand = Math.random();
                if (rand < 0.33) boss.state = 'charge';
                else if (rand < 0.66) boss.state = 'shoot_spread';
                else boss.state = 'shoot_8way';
                boss.stateTimer = 0;
            }
            break;

        case 'charge':
            boss.x += (Math.random()*6 - 3); 
            if (boss.stateTimer > 30) { 
                boss.state = 'dash';
                boss.stateTimer = 0;
                boss.dashSpeed = (player.x < boss.x) ? -8 : 8; 
            }
            break;

        case 'dash':
            boss.x += boss.dashSpeed;
            if (boss.stateTimer > 30) {
                boss.state = 'move';
                boss.stateTimer = 0;
            }
            break;
            
        case 'shoot_spread':
            boss.stateTimer++;
            if (boss.stateTimer === 20) { 
                const pSize = (boss.type === 'true_boss') ? SIZES.enemies.true_projectile : SIZES.enemies.projectile;
                const dirs = [-1, 0, 1]; 
                dirs.forEach(d => {
                    stage.projectiles.push({ 
                        x: boss.x + boss.width/2, y: boss.y + boss.height/2, 
                        width: pSize.width, height: pSize.height, 
                        speedX: (player.x < boss.x ? -5 : 5) + d * 2, 
                        speedY: -2, 
                        color: 'yellow' 
                    });
                });
            }
            if (boss.stateTimer > 40) {
                boss.state = 'move';
                boss.stateTimer = 0;
            }
            break;

        case 'shoot_8way':
            boss.stateTimer++;
            if (boss.stateTimer === 20) { 
                const dirs = [0, 45, 90, 135, 180, 225, 270, 315];
                const speed = 6; 
                dirs.forEach(angleDeg => {
                    const angleRad = angleDeg * (Math.PI / 180);
                    stage.projectiles.push({ 
                        x: boss.x + boss.width/2, 
                        y: boss.y + boss.height/2, 
                        width: 15, height: 15, 
                        speedX: Math.cos(angleRad) * speed, 
                        speedY: Math.sin(angleRad) * speed, 
                        color: '#e74c3c', 
                        forceColor: true  
                    });
                });
            }
            if (boss.stateTimer > 50) { 
                boss.state = 'move';
                boss.stateTimer = 0;
            }
            break;
    }

    if (boss.isJumping) {
        boss.velocityY += 0.5; 
        boss.y += boss.velocityY;
        if (boss.y > boss.baseYTemp + Math.sin(boss.floatOffset || 0)*50) { 
            boss.y = boss.baseYTemp + Math.sin(boss.floatOffset || 0)*50;
            boss.velocityY = 0;
            boss.isJumping = false;
            boss.jumpTimer = 80; 
            
            const pSize = (boss.type === 'true_boss') ? SIZES.enemies.true_projectile : SIZES.enemies.projectile;
            stage.projectiles.push({ x: boss.x, y: boss.y + boss.height - 20, width: pSize.width, height: pSize.height, speedX: -5, speedY: 0, color: 'red' });
            stage.projectiles.push({ x: boss.x + boss.width, y: boss.y + boss.height - 20, width: pSize.width, height: pSize.height, speedX: 5, speedY: 0, color: 'red' });
            createExplosion(boss.x + boss.width/2, boss.y + boss.height, 'white');
        }
    }
}

function handlePlayerDamage() {
    if (playerInvincible) return;
    if (player.y > GAME_HEIGHT) { setGameOver(); return; }

    if (currentLevel === 10 || currentLevel === SECRET_LEVEL) {
        playerLives--;
        damageFlashTimer = 10; 
        if (playerLives <= 0) {
            setGameOver();
        } else {
            playerInvincible = true;
            playerInvincibleTimer = 120; 
            player.velocityY = -5;
            player.x -= 20;
        }
    } else {
        setGameOver();
    }
}

// ■ プレイヤーの弾を発射する関数
function shoot() {

    if (shotCooldown > 0) return;

    const shotW = 15; const shotH = 15;
    playerProjectiles.push({
        x: player.x + player.width / 2,
        y: player.y + player.height / 2,
        width: 15,
        height: 15,
        speedX: 10 * player.direction, 
        life: 60 
    });
    shotCooldown = 20;
}

// ============================================
// Update
// ============================================
function update() {
    if (gameState !== STATE_PLAYING) return;

    if (damageFlashTimer > 0) damageFlashTimer--;
    if (playerInvincible) {
        playerInvincibleTimer--;
        if (playerInvincibleTimer <= 0) playerInvincible = false;
    }
    if (shotCooldown > 0) shotCooldown--;

    player.update();
    
    // --- カメラ処理 ---
    if (player.x > cameraX + GAME_WIDTH / 3) {
        cameraX = player.x - GAME_WIDTH / 3;
    }
    if (cameraX < 0) cameraX = 0;

    if (currentLevel === 10 || currentLevel === SECRET_LEVEL) {
        const stageWidth = BLOCK_SIZE * 40;
        if (cameraX > stageWidth - GAME_WIDTH) {
            cameraX = stageWidth - GAME_WIDTH;
        }
    }

    // --- 着地判定 ---
    const handleLanding = (p) => {
        if (player.velocityY > 0 && player.y + player.height - player.velocityY <= p.y + (p.speedY||0) + 10) {
            if (!player.onGround && player.velocityY > 3) { player.land(); }
            player.y = p.y - player.height; 
            player.velocityY = 0; 
            player.onGround = true; 
            player.isJumping = false;
            return true;
        }
        return false;
    };

    // --- 床の更新と当たり判定 ---
    stage.movingPlatforms.forEach(p => {
        p.x += p.speedX; p.y += p.speedY;
        if(p.minX !== 0 && (p.x < p.minX || p.x > p.maxX)) p.speedX *= -1;
        if(p.minY !== 0 && (p.y < p.minY || p.y > p.maxY)) p.speedY *= -1;
        if (checkRectCollision(player, p)) {
            if (handleLanding(p)) {
                player.x += p.speedX; if(p.speedY > 0) player.y += p.speedY;
            } else if (player.velocityY < 0 && player.y >= p.y + p.height - 5) {
                player.y = p.y + p.height; player.velocityY = 0;
            }
        }
    });
    stage.platforms.forEach(p => {
        if (checkRectCollision(player, p)) {
            if (p.isWall) {
                const dx = (player.x + player.width/2) - (p.x + p.width/2);
                const overlapY = Math.min(player.y + player.height, p.y + p.height) - Math.max(player.y, p.y);
                if (overlapY > 10) { 
                    if (dx > 0) player.x = p.x + p.width;
                    else player.x = p.x - player.width;
                    return; 
                }
            }
            if (handleLanding(p)) {} 
            else if (player.velocityY < 0 && player.y >= p.y + p.height - 5) {
                player.y = p.y + p.height; player.velocityY = 0;
            }
        }
    });
    stage.fadingPlatforms.forEach(p => {
        if (p.active) { p.timer--; if (p.timer <= 0) { p.active = false; p.timer = 100; } } 
        else { p.timer--; if (p.timer <= 0) { p.active = true; p.timer = p.maxTimer; } }
        if (p.active && checkRectCollision(player, p)) {
            if (handleLanding(p)) {}
        }
    });
    stage.fallingPlatforms.forEach(p => {
        if (p.triggered) {
            if(p.fallTimer > 0) {
                p.fallTimer--;
                if (checkRectCollision(player, p)) handleLanding(p);
            } else { p.velocityY += 0.5; p.y += p.velocityY; }
        } else {
            if (checkRectCollision(player, p)) {
                if (handleLanding(p)) p.triggered = true; 
            }
        }
    });

    if (player.y > GAME_HEIGHT) handlePlayerDamage();

    // --- プレイヤーの弾更新 ---
    for (let i = playerProjectiles.length - 1; i >= 0; i--) {
        let p = playerProjectiles[i];
        p.x += p.speedX;
        p.life--;

        if (p.life <= 0 || p.x < cameraX || p.x > cameraX + GAME_WIDTH) {
            playerProjectiles.splice(i, 1);
            continue;
        }

        for (let j = stage.enemies.length - 1; j >= 0; j--) {
            let enemy = stage.enemies[j];
            if (Math.abs(player.x - enemy.x) > GAME_WIDTH) continue;

            if (checkRectCollision(p, enemy)) {
                // ボスに当たった時
                if (enemy.type === 'boss' || enemy.type === 'true_boss') {
                    if (enemy.isActive && !enemy.isInvincible && enemy.state !== 'isAppearing' && !enemy.isDying) {
                        enemy.hp -= 1; // ショットは小ダメージ
                        enemy.isInvincible = true; 
                        enemy.invincibleTimer = 30; 
                        createExplosion(p.x, p.y, 'yellow'); 
                        playerProjectiles.splice(i, 1);
                        
                        if (enemy.hp <= 0) {
                             // ★重要：死に際演出へ移行し、エンドロール位置をセット！
                             enemy.hp = 0;
                             enemy.isDying = true;
                             enemy.deathTimer = 180;
                             // これがないとエンドロールが出ない！
                             creditsScrollY = GAME_HEIGHT + 50; 
                        }
                        break; 
                    }
                } else {
                    // 雑魚敵
                    createExplosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2, enemy.color);
                    stage.enemies.splice(j, 1); 
                    score += 200;
                    playerProjectiles.splice(i, 1); 
                    break;
                }
            }
        }
    }

    // --- 敵の更新 ---
    stage.enemies.forEach((enemy, index) => {
        if (Math.abs(player.x - enemy.x) > GAME_WIDTH) return;

        if(enemy.type !== 'shooter' && enemy.type !== 'cannon') { 
            if (enemy.axis === 'y') {
                if (enemy.movingPositive) { enemy.y += enemy.speed; if (enemy.y >= enemy.endY) enemy.movingPositive = false; }
                else { enemy.y -= enemy.speed; if (enemy.y <= enemy.startY) enemy.movingPositive = true; }
            } else {
                if (enemy.movingRight) { enemy.x += enemy.speed; if (enemy.x + enemy.width >= enemy.endX) enemy.movingRight = false; }
                else { enemy.x -= enemy.speed; if (enemy.x <= enemy.startX) enemy.movingRight = true; }
            }
        }

        // ボスAI
        if (enemy.type === 'boss' || enemy.type === 'true_boss') {
            if (enemy.isDying || enemy.isActive) {
                if (!enemy.isActive && !enemy.isDying) { 
                     if (player.x > enemy.triggerX) { enemy.isActive = true; enemy.isAppearing = true; }
                } else {
                     updateBossBehavior(enemy);
                }
            } else {
                if (player.x > enemy.triggerX) { enemy.isActive = true; enemy.isAppearing = true; }
            }
        }

        // 敵の射撃
        if (['boss', 'true_boss', 'shooter', 'cannon'].includes(enemy.type)) {
            if ((enemy.type === 'boss' || enemy.type === 'true_boss') && !enemy.isActive) return;

            let canShoot = true;
            if ((enemy.type === 'boss' || enemy.type === 'true_boss') && (enemy.isInvincible || enemy.state === 'dash' || enemy.state === 'laser_attack' || enemy.isDying)) canShoot = false;
            
            if (canShoot) {
                enemy.attackTimer--;
                if (enemy.attackTimer <= 0) {
                    let sx = 0; let sy = 0;
                    // キャノン（狙い撃ち）
                    if(enemy.type === 'cannon') {
                        const ex = enemy.x + enemy.width / 2;
                        const ey = enemy.y + enemy.height / 2;
                        const px = player.x + player.width / 2;
                        const py = player.y + player.height / 2;
                        const angle = Math.atan2(py - ey, px - ex);
                        sx = Math.cos(angle) * 6;
                        sy = Math.sin(angle) * 6;
                        enemy.attackTimer = 60;
                    } 
                    else { 
                        let direction = player.x < enemy.x ? -1 : 1; 
                        let spd = (enemy.type === 'shooter') ? 4 : 6 * currentParams.enemySpeedRate; 
                        if(enemy.type === 'boss' || enemy.type === 'true_boss') sy = -3; 
                        sx = spd * direction;
                        enemy.attackTimer = (currentParams.label === "HARD") ? 80 : 120;
                    }
                    
                    let pSize = { width: 20, height: 20 };
                    if (enemy.type === 'true_boss') pSize = SIZES.enemies.true_projectile;
                    else if (SIZES.enemies.projectile) pSize = SIZES.enemies.projectile;

                    stage.projectiles.push({ 
                        x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height / 2, 
                        width: pSize.width, height: pSize.height, 
                        speedX: sx, speedY: sy, color: 'yellow' 
                    });
                }
            }
        }

        // プレイヤーとの衝突（踏みつけ or ダメージ）
        if (checkRectCollision(player, enemy)) {
            if ((enemy.type === 'boss' || enemy.type === 'true_boss') && !enemy.isActive) return;
            if ((enemy.type === 'boss' || enemy.type === 'true_boss') && (enemy.isInvincible || enemy.state === 'dash' || enemy.state === 'laser_attack' || enemy.isAppearing || enemy.isDying)) { 
                if (enemy.state === 'dash' || enemy.isAppearing) handlePlayerDamage(); 
                return; 
            }
            const isStomping = player.velocityY > 0 && player.y + player.height < enemy.y + enemy.height * 0.6; 
            if (isStomping) {
                player.velocityY = currentParams.jumpStrength * 0.8;
                if (enemy.type === 'boss' || enemy.type === 'true_boss') {
                    enemy.hp -= 5; // 踏みつけは大ダメージ
                    enemy.isInvincible = true; enemy.invincibleTimer = 60; enemy.state = 'move';
                    
                    if (enemy.hp <= 0) {
                        // ★重要：死に際演出へ移行し、エンドロール位置をセット！
                        enemy.hp = 0;
                        enemy.isDying = true;
                        enemy.deathTimer = 180;
                        // これがないとエンドロールが出ない！
                        creditsScrollY = GAME_HEIGHT + 50;
                    }
                } else if (enemy.type === 'cannon') { player.velocityY = -8; } 
                else { 
                    createExplosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2, enemy.color);
                    stage.enemies.splice(index, 1); 
                    score += 200; 
                }
            } else { 
                handlePlayerDamage(); 
            }
        }
    });

    // --- ファイアバー ---
    if (stage.firebars) {
        stage.firebars.forEach(f => {
            f.angle += f.speed;
            const ballSize = 15;
            for (let i = 0; i < f.length; i++) {
                const r = (i + 1) * 20; 
                const bx = f.x + Math.cos(f.angle) * r;
                const by = f.y + Math.sin(f.angle) * r;
                if (bx > player.x - ballSize && bx < player.x + player.width + ballSize &&
                    by > player.y - ballSize && by < player.y + player.height + ballSize) {
                    handlePlayerDamage();
                }
            }
        });
    }

    // --- 敵の弾 ---
    for (let i = stage.projectiles.length - 1; i >= 0; i--) {
        const p = stage.projectiles[i];
        p.x += p.speedX; p.y += p.speedY; if(p.speedY !== 0) p.speedY += 0.1; 
        if (p.x < cameraX - 100 || p.x > cameraX + GAME_WIDTH + 100 || p.y > GAME_HEIGHT) { stage.projectiles.splice(i, 1); continue; }
        if (checkRectCollision(player, p)) handlePlayerDamage();
    }

    // --- ギミック ---
    stage.spikes.forEach(s => { if (checkRectCollision(player, s)) handlePlayerDamage(); });
    
    // 動くトゲ (ここ1箇所だけにしました！)
    if (stage.movingSpikes) {
        stage.movingSpikes.forEach(ms => {
            ms.timer++;
            const cycle = 180;
            const t = ms.timer % cycle;
            if (t < 60) ms.height = 0;
            else if (t < 80) ms.height = ms.maxHeight * ((t - 60) / 20);
            else if (t < 140) ms.height = ms.maxHeight;
            else if (t < 160) ms.height = ms.maxHeight * (1 - (t - 140) / 20);

            // 優しめ判定
            if (ms.height > 10) { 
                const graceY = 15; const graceX = 12; 
                const spikeHitbox = { x: ms.x + graceX, y: ms.y - ms.height + graceY, width: ms.width - (graceX * 2), height: ms.height - graceY };
                if (spikeHitbox.height > 0 && checkRectCollision(player, spikeHitbox)) handlePlayerDamage();
            }
        });
    }

    stage.coins.forEach(coin => { if (!coin.collected && checkRectCollision(player, coin)) { coin.collected = true; score += 100; } });

    // --- ゴール判定 ---
    if (checkRectCollision(player, stage.goal)) {
        const totalCoins = stage.coins.length;
        const collectedCoins = stage.coins.filter(c => c.collected).length;
        const isPerfect = (totalCoins > 0 && totalCoins === collectedCoins);

        if(isPerfect && currentLevel <= MAX_LEVEL) savePerfect(currentLevel);

        if (currentLevel === SECRET_LEVEL) {
             if(isPerfect) { unlockSecretImage(); showSecretReward(); } 
             else { gameState = STATE_GOAL; showShareButton(true); document.querySelector('.message-text').innerText = "コインを全部集めよう..."; }
        } else {
             gameState = STATE_GOAL;
             if (currentLevel < MAX_LEVEL) { saveProgress(currentLevel + 1); }
             showShareButton(true);
             document.querySelector('.message-text').innerText = isPerfect ? "PERFECT GOAL!" : "GOAL!";
        }
    }
    
    updateParticles();
}

// ============================================
// Draw
// ============================================
// ============================================
// Draw
// ============================================
function draw() {
    // 1. 「使いたい画像」と「使いたい色」の候補を決める
    let targetImage = null; 
    let targetColor = THEME.background || '#333';

    // --- A. タイトル・難易度選択画面 ---
    if (gameState === STATE_TITLE || gameState === STATE_DIFFICULTY) {
        if (CONFIG.theme.bgImageTitle) targetImage = CONFIG.theme.bgImageTitle;
        if (CONFIG.theme.backgroundTitle) targetColor = CONFIG.theme.backgroundTitle;
    } 
    // --- B. エンディング画面 ---
    else if (gameState === STATE_ENDING) {
        targetColor = '#2c3e50'; 
    } 
    // --- C. ゲームプレイ中 ---
    else {
        // ★修正：ここが間違っていました！EASY/HARDの階層からデータを取ります
        let data = null;
        if (typeof LEVEL_DATA !== 'undefined') {
            if (currentParams.label === "HARD" && LEVEL_DATA.HARD) {
                data = LEVEL_DATA.HARD[currentLevel];
            } else if (LEVEL_DATA.EASY) {
                data = LEVEL_DATA.EASY[currentLevel];
            }
        }

        // データが見つかれば背景を適用
        if (data) {
            if (data.backgroundImage) targetImage = data.backgroundImage;
            if (data.background) targetColor = data.background;
        }
        
        // 画像指定もステージ色指定もない場合、モードごとの基本色を適用
        if (!targetImage && !data?.background) {
            if (currentParams.label === "EASY") {
                if (CONFIG.theme.backgroundEasy) targetColor = CONFIG.theme.backgroundEasy;
            } else if (currentParams.label === "HARD") {
                if (CONFIG.theme.backgroundHard) targetColor = CONFIG.theme.backgroundHard;
            }
        }
    }

    // 2. 決定した内容を反映
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT); // Canvasの絵を消す
    ctx.globalAlpha = 1.0; // 透明度リセット

    if (targetImage) {
        // ★画像がある場合
        changeBackground(targetImage);      
        canvas.style.backgroundColor = 'transparent'; 
    } else {
        // ★画像がない場合
        changeBackground(null); // 画像を消す
        canvas.style.backgroundColor = targetColor; // 色を塗る
    }
    
    // --- 以下、いつもの描画処理 ---
    
    if (damageFlashTimer > 0) {
        ctx.fillStyle = 'rgba(255,0,0,0.3)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    if (gameState === STATE_TITLE) { drawTitleScreen(); return; }
    if (gameState === STATE_DIFFICULTY) { drawDifficultyScreen(); return; }
    if (gameState === STATE_SELECT) { drawSelectScreen(); return; }
    if (gameState === STATE_SECRET_REWARD) { drawSecretRewardScreen(); return; }
    if (gameState === STATE_ENDING) { drawEndingScreen(); return; }
    if (gameState === STATE_TRUE_ENDING) { drawTrueEndingScreen(); return; }

    drawUI();
    
    stage.movingPlatforms.forEach(p => {
        if (movingPlatImage.complete && movingPlatImage.naturalWidth !== 0) { ctx.drawImage(movingPlatImage, p.x - cameraX, p.y, p.width, p.height); } else { drawRect(p, p.color); }
    });
    stage.fadingPlatforms.forEach(p => {
        if (p.active) { if (p.timer < 30 && Math.floor(Date.now() / 50) % 2 === 0) ctx.globalAlpha = 0.5; drawRect(p, p.color); ctx.globalAlpha = 1.0; } 
        else { ctx.globalAlpha = 0.2; drawRect(p, p.color); ctx.globalAlpha = 1.0; }
    });
    stage.fallingPlatforms.forEach(p => {
        if (p.triggered && p.fallTimer > 0 && Math.floor(Date.now() / 20) % 2 === 0) { ctx.save(); ctx.translate(Math.random()*4-2, 0); drawRect(p, p.color); ctx.restore(); } else { drawRect(p, p.color); }
    });
    stage.platforms.forEach(p => drawRect(p, p.color));
    
    stage.spikes.forEach(s => {
        ctx.fillStyle = s.color;
        const spikeW = 15; 
        const count = Math.ceil(s.width / spikeW);
        for (let i = 0; i < count; i++) {
            const sx = s.x - cameraX + i * spikeW;
            const sy = s.y + s.height;
            if (sx > GAME_WIDTH || sx + spikeW < 0) continue;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + spikeW/2, sy - s.height);
            ctx.lineTo(sx + spikeW, sy);
            ctx.fill();
        }
    });

    // 動くトゲ
    if (stage.movingSpikes) {
        ctx.fillStyle = '#e74c3c'; 
        stage.movingSpikes.forEach(ms => {
            if (ms.height > 0) {
                const sx = ms.x - cameraX;
                const sy = ms.y;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + ms.width / 2, sy - ms.height); 
                ctx.lineTo(sx + ms.width, sy);
                ctx.fill();
            }
        });
    }

    drawCoins();
    drawEnemies(); 
    drawProjectiles();

    playerProjectiles.forEach(p => {
        if (playerShotImage.complete && playerShotImage.naturalWidth !== 0) {
            ctx.save();
            ctx.translate(p.x - cameraX, p.y);
            ctx.scale(Math.sign(p.speedX), 1); 
            ctx.drawImage(playerShotImage, -p.width/2, -p.height/2, p.width, p.height);
            ctx.restore();
        } else {
            ctx.fillStyle = '#f1c40f';
            ctx.beginPath();
            ctx.arc(p.x - cameraX, p.y, p.width/2, 0, Math.PI*2);
            ctx.fill();
        }
    });
    
    if (stage.firebars) {
        stage.firebars.forEach(f => {
            const cx = f.x - cameraX;
            const cy = f.y;
            ctx.fillStyle = '#555';
            ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI*2); ctx.fill();
            for (let i = 0; i < f.length; i++) {
                const r = (i + 1) * 20;
                const bx = cx + Math.cos(f.angle) * r;
                const by = cy + Math.sin(f.angle) * r;
                ctx.fillStyle = `hsl(${Date.now() % 60 + 10}, 100%, 50%)`; 
                ctx.beginPath();
                ctx.arc(bx, by, 8, 0, Math.PI*2);
                ctx.fill();
            }
        });
    }
    
    stage.enemies.forEach(e => {
        if(e.type === 'true_boss' && e.state === 'laser_attack' && e.laserTargets) {
            if (e.laserPhase === 'aim') {
                // 予兆（緑の線）
                ctx.strokeStyle = 'lime'; ctx.lineWidth = 2; // 細くする
                ctx.setLineDash([5, 5]); // 点線にする
                e.laserTargets.forEach(target => {
                    ctx.beginPath();
                    // ★修正：ボスからではなく、空（y=0）から垂直に引く
                    ctx.moveTo(target.x - cameraX + 20, 0); 
                    ctx.lineTo(target.x - cameraX + 20, GAME_HEIGHT); 
                    ctx.stroke();
                });
                ctx.setLineDash([]); // 点線リセット
            } else if (e.laserPhase === 'fire') {
                // 発射（極太レーザー）
                // 2重に描画して光っているように見せる
                e.laserTargets.forEach(target => {
                    // 外側の光
                    ctx.strokeStyle = 'rgba(255, 0, 255, 0.4)'; ctx.lineWidth = 30;
                    ctx.beginPath();
                    ctx.moveTo(target.x - cameraX + 20, 0);
                    ctx.lineTo(target.x - cameraX + 20, GAME_HEIGHT);
                    ctx.stroke();

                    // 中心の芯
                    ctx.strokeStyle = 'white'; ctx.lineWidth = 10; 
                    ctx.beginPath();
                    ctx.moveTo(target.x - cameraX + 20, 0);
                    ctx.lineTo(target.x - cameraX + 20, GAME_HEIGHT);
                    ctx.stroke();
                });
            }
        }
    });

    drawRect(stage.goal, stage.goal.color);
    player.draw(ctx, cameraX);
    drawParticles();

    if (gameState === STATE_GAMEOVER) drawGameOverScreen();
    if (gameState === STATE_GOAL) drawGoalScreen();
}

function drawRect(obj, color) { ctx.fillStyle = color; ctx.fillRect(obj.x - cameraX, obj.y, obj.width, obj.height); }

function drawEnemies() {
    stage.enemies.forEach(e => {
        if ((e.type === 'boss' || e.type === 'true_boss') && e.isDying) {
            ctx.globalAlpha = e.deathTimer / 180; // 180から0に向かって薄くなる
        } else {
            ctx.globalAlpha = 1.0;
        }

        if ((e.type === 'boss' || e.type === 'true_boss')) {
            if (!e.isActive) return;
            if (e.state === 'dash') { ctx.globalAlpha = 0.5; let img = enemyImages[e.type]; if (img && img.complete) ctx.drawImage(img, e.x - cameraX - e.dashSpeed*2, e.y, e.width, e.height); ctx.globalAlpha = 1.0; }
            if (e.type === 'true_boss' && e.state.startsWith('laser') && e.laserPhase !== 'down' && e.laserPhase !== 'up') return; 
            if (e.isInvincible && Math.floor(Date.now() / 100) % 2 === 0) return; 
        }
        // ▼▼▼ 修正：大砲の描画（砲身を削除し、四角＋丸のみに） ▼▼▼
        if (e.type === 'cannon') {
            // 1. 四角い本体
            ctx.fillStyle = e.color || '#444'; 
            ctx.fillRect(e.x - cameraX, e.y + e.height/2, e.width, e.height/2); 
            
            // (以前あった砲身の描画コードは削除しました)

            // 2. 中心の黒丸
            ctx.fillStyle = 'black';
            ctx.beginPath();
            // 本体の中心座標
            const centerX = e.x - cameraX + e.width / 2;
            const centerY = e.y + e.height * 0.75;
            const radius = 8; 
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();

            return;
        }
        // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
        let img = enemyImages['normal'];
        if (e.type === 'flying') img = enemyImages['flying'];
        if (e.type === 'fast') img = enemyImages['fast'];
        if (e.type === 'shooter') img = enemyImages['shooter'];
        if (e.type === 'boss') img = enemyImages['boss'];
        if (e.type === 'true_boss') img = enemyImages['true_boss'];

        if (img && img.complete && img.naturalWidth !== 0) { ctx.drawImage(img, e.x - cameraX, e.y, e.width, e.height); } else { drawRect(e, e.color); }
    });
}

function drawProjectiles() {
    const projImg = enemyImages['projectile'];
    
    stage.projectiles.forEach(p => {
        // ★修正：「forceColor（色強制）」フラグがある場合は、画像があっても無視して丸を描く
        if (!p.forceColor && projImg && projImg.complete && projImg.naturalWidth !== 0) { 
            // 通常：画像を描画
            ctx.drawImage(projImg, p.x - cameraX, p.y, p.width, p.height); 
        } else { 
            // 色のみ：丸を描画
            ctx.beginPath(); 
            ctx.arc(p.x - cameraX + p.width/2, p.y + p.height/2, p.width/2, 0, Math.PI*2); 
            ctx.fillStyle = p.color || 'yellow'; 
            ctx.fill(); 
        }
    });
}

function drawCoins() {
     stage.coins.forEach(coin => {
        if (!coin.collected) {
            if (coinImage.complete && coinImage.naturalWidth !== 0) { const cx = coin.x - cameraX; const cy = coin.y; ctx.drawImage(coinImage, cx, cy, coin.width, coin.height); } 
            else { ctx.beginPath(); const cx = coin.x - cameraX + coin.width / 2; const cy = coin.y + coin.height / 2; ctx.arc(cx, cy, coin.width / 2, 0, Math.PI * 2); ctx.fillStyle = 'gold'; ctx.fill(); }
        }
    });
}

function drawUI() {
    const isBoss = (currentLevel === 10 || currentLevel === SECRET_LEVEL);
    
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; 
    ctx.fillRect(10, 10, 220, 90);

    ctx.fillStyle = COLOR_TEXT; ctx.textAlign = 'left'; ctx.font = '16px Arial';
    ctx.fillText(`STAGE: ${currentLevel === SECRET_LEVEL ? "SECRET" : currentLevel}`, 20, 35);
    ctx.fillText(`SCORE: ${score}`, 20, 60);
    
    ctx.fillStyle = currentParams.label === 'EASY' ? '#2ecc71' : '#e74c3c';
    ctx.fillText(`MODE: ${currentParams.label}`, 20, 85);

    if (playerLives > 0) {
        ctx.fillStyle = '#e74c3c';
        ctx.font = '20px Arial';
        ctx.fillText("♥".repeat(playerLives), 160, 35);
    }

    if (isBoss) {
        const boss = stage.enemies.find(e => e.type === 'boss' || e.type === 'true_boss');
        if (boss && boss.isActive && boss.hp > 0) {
            const barW = 200; 
            const barH = 15;  
            const barX = (GAME_WIDTH - barW) / 2;
            const barY = 50;  

            ctx.fillStyle = 'white'; ctx.textAlign = 'center'; ctx.font = 'bold 16px Arial';
            ctx.fillText("BOSS", barX + barW/2, barY - 5);

            ctx.fillStyle = 'black';
            ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);

            const ratio = boss.hp / boss.maxHp;
            ctx.fillStyle = ratio > 0.5 ? '#2ecc71' : '#e74c3c';
            ctx.fillRect(barX, barY, barW * ratio, barH);
        }
    }
}

// ■ 修正：タイトル画面（説明ボタン対応版）
// ■ 修正：タイトル画面（操作説明を全画面・大文字で見やすく）
function drawTitleScreen() {
    const titleColor = CONFIG.theme.titleText || COLOR_TEXT;
    
    // --- 通常のタイトル画面描画 ---
    ctx.textAlign = 'center'; 
    ctx.font = 'bold 40px Arial'; 
    ctx.lineWidth = 5; 
    ctx.strokeStyle = COLOR_BORDER;
    ctx.fillStyle = titleColor; 
    ctx.strokeText(CONFIG.title || "Game", GAME_WIDTH/2, 60); 
    ctx.fillText(CONFIG.title || "Game", GAME_WIDTH/2, 60);

    if (menuCharImage.complete && menuCharImage.naturalWidth !== 0) {
        const w = (CONFIG.uiSizes && CONFIG.uiSizes.title) ? CONFIG.uiSizes.title.width : 120;
        const h = (CONFIG.uiSizes && CONFIG.uiSizes.title) ? CONFIG.uiSizes.title.height : 120;
        const x = (GAME_WIDTH - w) / 2;
        const y = 90; 
        ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 20;
        ctx.drawImage(menuCharImage, x, y, w, h);
        ctx.shadowBlur = 0;
    }

    const btnW = 160; const btnH = 50; const startY = GAME_HEIGHT - 90;

    ctx.fillStyle = '#3498db'; 
    ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 - 170, startY, btnW, btnH, 10); ctx.fill();
    ctx.fillStyle = 'white'; ctx.font = 'bold 20px Arial'; 
    ctx.fillText("はじめから", GAME_WIDTH/2 - 170 + btnW/2, startY + 32);

    ctx.fillStyle = '#2ecc71'; 
    ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 + 10, startY, btnW, btnH, 10); ctx.fill();
    ctx.fillStyle = 'white'; 
    ctx.fillText("つづきから", GAME_WIDTH/2 + 10 + btnW/2, startY + 32);

    const helpBtnW = 120; const helpBtnH = 30; const helpY = startY + 60;
    ctx.fillStyle = '#95a5a6'; 
    ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 - helpBtnW/2, helpY, helpBtnW, helpBtnH, 15); ctx.fill();
    ctx.fillStyle = 'white'; ctx.font = 'bold 14px Arial';
    ctx.fillText("❓ 操作方法", GAME_WIDTH/2, helpY + 20);
}

function drawDifficultyScreen() {
    ctx.fillStyle = COLOR_TEXT; ctx.textAlign = 'center'; ctx.font = 'bold 30px Arial'; ctx.lineWidth = 4; ctx.strokeStyle = COLOR_BORDER;
    ctx.strokeText("SELECT DIFFICULTY", GAME_WIDTH/2, 100); 
    ctx.fillText("SELECT DIFFICULTY", GAME_WIDTH/2, 100);

    const btnW = 120; const btnH = 50; const startY = GAME_HEIGHT/2;

    ctx.fillStyle = '#2ecc71'; 
    ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 - 130, startY, btnW, btnH, 10); ctx.fill();
    ctx.fillStyle = 'white'; ctx.font = 'bold 24px Arial'; 
    ctx.fillText("EASY", GAME_WIDTH/2 - 130 + btnW/2, startY + 33);

    ctx.fillStyle = '#e74c3c'; 
    ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 + 10, startY, btnW, btnH, 10); ctx.fill();
    ctx.fillStyle = 'white'; 
    ctx.fillText("HARD", GAME_WIDTH/2 + 10 + btnW/2, startY + 33);

    ctx.fillStyle = '#7f8c8d';
    ctx.font = '16px Arial';
    ctx.fillText("BACK", GAME_WIDTH/2, GAME_HEIGHT - 50);
}

function drawSelectScreen() {
    ctx.fillStyle = COLOR_TEXT; ctx.textAlign = 'center'; ctx.font = 'bold 30px Arial'; ctx.lineWidth = 4; ctx.strokeStyle = COLOR_BORDER;
    ctx.strokeText(`SELECT STAGE (${currentParams.label})`, GAME_WIDTH/2, 50); ctx.fillText(`SELECT STAGE (${currentParams.label})`, GAME_WIDTH/2, 50);
    
    const unlocked = getMaxLevelForCurrentMode();
    const perfs = getPerfectsForCurrentMode(); 
    let perfectCount = 0;
    const btnW = 60; const btnH = 60; const gap = 20;
    const startX = (GAME_WIDTH - (btnW * 5 + gap * 4)) / 2; const startY = 100;
    
    for (let i = 1; i <= MAX_LEVEL; i++) {
        const row = Math.floor((i - 1) / 5); const col = (i - 1) % 5;
        const x = startX + col * (btnW + gap); const y = startY + row * (btnH + gap);
        const isLocked = i > unlocked;
        ctx.fillStyle = isLocked ? '#555' : (i === unlocked ? '#e67e22' : '#5d9e5d');
        ctx.beginPath(); ctx.roundRect(x, y, btnW, btnH, 10); ctx.fill();
        ctx.fillStyle = isLocked ? '#888' : 'white'; ctx.font = 'bold 24px Arial'; ctx.fillText(isLocked ? "🔒" : i, x + btnW/2, y + btnH/2 + 8);
        if (perfs[i]) { ctx.fillText("👑", x + btnW/2, y - 5); perfectCount++; }
    }
    if (perfectCount >= MAX_LEVEL && currentParams.label === "HARD") {
        ctx.fillStyle = 'purple'; ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 - 70, 280, 140, 50, 10); ctx.fill();
        ctx.fillStyle = 'white'; ctx.font = 'bold 20px Arial'; ctx.fillText("SECRET", GAME_WIDTH/2, 312);
    }
    if (isSecretUnlocked() && currentParams.label === "HARD") {
        ctx.fillStyle = '#00a8ff'; ctx.beginPath(); ctx.roundRect(GAME_WIDTH - 120, 20, 100, 40, 10); ctx.fill();
        ctx.fillStyle = 'white'; ctx.font = '16px Arial'; ctx.fillText("📷 GALLERY", GAME_WIDTH - 70, 45);
    }
    ctx.fillStyle = '#999'; ctx.beginPath(); ctx.roundRect(GAME_WIDTH/2 - 60, GAME_HEIGHT - 60, 120, 40, 10); ctx.fill();
    ctx.fillStyle = 'white'; ctx.font = '16px Arial'; ctx.fillText("TITLE", GAME_WIDTH/2, GAME_HEIGHT - 35);

    // ★修正：menuCharImage ではなく selectCharImage を使うように変更
    if (selectCharImage.complete && selectCharImage.naturalWidth !== 0) {
        const w = (CONFIG.uiSizes && CONFIG.uiSizes.select) ? CONFIG.uiSizes.select.width : 150;
        const h = (CONFIG.uiSizes && CONFIG.uiSizes.select) ? CONFIG.uiSizes.select.height : 150;
        const charX = GAME_WIDTH - w + 20; 
        const charY = GAME_HEIGHT - h + 20;
        
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)"; ctx.shadowBlur = 15; 
        ctx.drawImage(selectCharImage, charX, charY, w, h); 
        ctx.shadowBlur = 0;
    }
}

function drawGameOverScreen() {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    const leftCenterX = GAME_WIDTH / 3;
    const rightCenterX = GAME_WIDTH * 2 / 3 + 30;
    const centerY = GAME_HEIGHT / 2 - 30;

    ctx.fillStyle = COLOR_TEXT; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = COLOR_BORDER;
    ctx.font = 'bold 40px Arial'; ctx.strokeText("GAME OVER", leftCenterX, centerY); ctx.fillText("GAME OVER", leftCenterX, centerY);
    ctx.font = 'bold 20px Arial'; ctx.lineWidth = 3; ctx.strokeText("残念...", leftCenterX, centerY + 50); ctx.fillText("残念...", leftCenterX, centerY + 50);

    let img = gameOverCharImage; 
    if (!img.complete || img.naturalWidth === 0) { img = playerHurtImage; }

    if (img.complete && img.naturalWidth !== 0) {
        // ★修正：configのサイズを使う
        const w = (CONFIG.uiSizes && CONFIG.uiSizes.gameover) ? CONFIG.uiSizes.gameover.width : 180;
        const h = (CONFIG.uiSizes && CONFIG.uiSizes.gameover) ? CONFIG.uiSizes.gameover.height : 180;
        
        const imgX = rightCenterX - w / 2;
        const imgY = centerY - h / 2;

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 20;
        ctx.drawImage(img, imgX, imgY, w, h);
        ctx.restore();
    }
}

function drawGoalScreen() {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    if (playerHappyImage.complete && playerHappyImage.naturalWidth !== 0) {
        // ★修正：configのサイズを使う
        const w = (CONFIG.uiSizes && CONFIG.uiSizes.goal) ? CONFIG.uiSizes.goal.width : 300;
        const h = (CONFIG.uiSizes && CONFIG.uiSizes.goal) ? CONFIG.uiSizes.goal.height : 300;
        
        ctx.drawImage(playerHappyImage, GAME_WIDTH - w - 30, GAME_HEIGHT - h - 20, w, h);
    }
    ctx.fillStyle = COLOR_TEXT; ctx.textAlign = 'center'; ctx.font = 'bold 50px Arial'; ctx.strokeStyle = COLOR_BORDER; ctx.lineWidth = 5;
    const textX = GAME_WIDTH / 4; const textY = GAME_HEIGHT / 2;
    ctx.strokeText("GOAL!!", textX, textY); ctx.fillText("GOAL!!", textX, textY);
    ctx.font = 'bold 20px Arial'; ctx.strokeText(`Score: ${score}`, textX, textY + 40); ctx.fillText(`Score: ${score}`, textX, textY + 40);
}

function drawSecretRewardScreen() {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    if (collabImage.complete && collabImage.naturalWidth !== 0) {
        const scale = Math.min((GAME_WIDTH - 40) / collabImage.width, (GAME_HEIGHT - 100) / collabImage.height);
        const w = collabImage.width * scale; const h = collabImage.height * scale;
        const x = (GAME_WIDTH - w) / 2; const y = 40;
        ctx.drawImage(collabImage, x, y, w, h);
    } else {
        ctx.fillStyle = 'white'; ctx.textAlign = 'center'; ctx.fillText("SECRET IMAGE (Not Found)", GAME_WIDTH/2, GAME_HEIGHT/2);
    }
    ctx.fillStyle = 'white'; ctx.textAlign = 'center'; ctx.font = 'bold 20px Arial';
    ctx.fillText("スクショしてシェアしよう！", GAME_WIDTH/2, GAME_HEIGHT - 60);
}

// ============================================
// エンディング画面 (EASY:画像 / HARD:スタッフロール)
// ============================================
// ============================================
// エンディング画面 (EASY:画像 / HARD:スタッフロール)
// ============================================
function drawEndingScreen() {
    
    // ------------------------------------------------
    // パターンA：EASYモード
    // ------------------------------------------------
    if (currentParams.label === "EASY") {
        ctx.fillStyle = '#2c3e50'; 
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        if (endingImage.complete && endingImage.naturalWidth !== 0) {
            ctx.drawImage(endingImage, 0, 0, GAME_WIDTH, GAME_HEIGHT);
        } else {
            if (playerHappyImage.complete) {
                ctx.drawImage(playerHappyImage, GAME_WIDTH/2 - 50, GAME_HEIGHT/2 - 50, 100, 100);
            }
        }

        ctx.textAlign = 'center'; 
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 4;
        ctx.fillStyle = 'white'; 

        ctx.font = 'bold 40px Arial';
        ctx.strokeText("EASYMODE CLEAR!", GAME_WIDTH/2, 100);
        ctx.fillText("EASYMODE CLEAR!", GAME_WIDTH/2, 100);

        ctx.font = '20px Arial';
        ctx.strokeText("俺の冒険はこれからだぜ！！", GAME_WIDTH/2, GAME_HEIGHT - 100);
        ctx.fillText("俺の冒険はこれからだぜ！！", GAME_WIDTH/2, GAME_HEIGHT - 100);
        
        ctx.fillStyle = '#f1c40f'; 
        ctx.strokeText(`FINAL SCORE: ${score}`, GAME_WIDTH/2, GAME_HEIGHT - 60);
        ctx.fillText(`FINAL SCORE: ${score}`, GAME_WIDTH/2, GAME_HEIGHT - 60);
        
        const titleBtn = document.getElementById('title-btn');
        if (titleBtn) titleBtn.style.display = 'block';
    }

    // ------------------------------------------------
    // パターンB：HARDモード（スタッフロール）
    // ------------------------------------------------
    else {
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        const credits = (CONFIG.credits) ? CONFIG.credits : [];
        const itemSpacing = 250; 
        
        // 最後のメッセージ("Thank you...")の相対位置
        const lastMessageOffset = 200 + (credits.length * itemSpacing);
        // 現在のY位置
        const currentLastY = creditsScrollY + lastMessageOffset;
        
        // 画面真ん中(200)に来るまでスクロール
        const stopY = GAME_HEIGHT / 2;

        if (currentLastY > stopY) {
            creditsScrollY -= 1.5; // スクロール速度
            const titleBtn = document.getElementById('title-btn');
            if (titleBtn) titleBtn.style.display = 'none';
        } else {
            creditsScrollY = stopY - lastMessageOffset;
            const titleBtn = document.getElementById('title-btn');
            if (titleBtn) titleBtn.style.display = 'block';
        }

        ctx.textAlign = 'center'; 

        ctx.fillStyle = '#f1c40f'; ctx.font = 'bold 30px Arial';
        ctx.fillText("HARD MODE CLEARED!", GAME_WIDTH/2, creditsScrollY);

        credits.forEach((c, index) => {
            const y = creditsScrollY + 200 + (index * itemSpacing);

            if (y > -200 && y < GAME_HEIGHT + 200) {
                ctx.fillStyle = '#95a5a6'; ctx.font = '14px Arial';
                ctx.fillText(c.role, GAME_WIDTH/2, y);

                // 画像選び
                let icon = null;
                switch(c.imageKey) {
                    // ★新しく追加した画像（製作者・モデル）
                    case "creditProducer": icon = creditProducerImage; break;
                    case "creditModel":    icon = creditModelImage; break;

                    // ★ゲーム内の敵画像（使い回し）
                    // config.jsで "enemyNormal" と書いたら、enemyImages.normal を使う
                    case "enemyNormal":    icon = enemyImages.normal; break;
                    case "enemyFlying":    icon = enemyImages.flying; break;
                    case "enemyFast":      icon = enemyImages.fast; break;
                    
                    // ★ボス画像
                    case "boss":           icon = enemyImages.boss; break;
                    case "true_boss":      icon = enemyImages.true_boss; break;

                    // プレイヤー・その他
                    case "playerEasy":     icon = playerImage; break;
                    case "playerHard":     icon = playerImage; break;
                    case "menuChar":       icon = menuCharImage; break;
                    case "selectChar":     icon = selectCharImage; break;
                    case "coin":           icon = coinImage; break;
                    case "ending":         icon = endingImage; break;
                    
                    default: icon = null; break;
                }

                let hasImage = (c.imageKey && icon && icon.complete && icon.naturalWidth !== 0);
                if (hasImage) {
                    const size = 100;
                    ctx.drawImage(icon, GAME_WIDTH/2 - size/2, y + 30, size, size);
                }

                ctx.fillStyle = 'white'; ctx.font = 'bold 20px Arial';
                const nameOffset = hasImage ? 160 : 50;
                ctx.fillText(c.name, GAME_WIDTH/2, y + nameOffset);
            }
        });

        const lastY = creditsScrollY + lastMessageOffset;
        ctx.fillStyle = 'white'; ctx.font = 'bold 24px Arial';
        ctx.fillText("Thank You For Playing!", GAME_WIDTH/2, lastY);
        
        ctx.fillStyle = '#f1c40f'; ctx.font = '18px Arial';
        ctx.fillText(`FINAL SCORE: ${score}`, GAME_WIDTH/2, lastY + 50);
    }
}

// --- ボスAI（修正版：安全地帯をプレイヤーの近くに生成） ---
function updateBossBehavior(boss) {
    if (typeof boss.hasUsedLaser === 'undefined') {
        boss.hasUsedLaser = false;
    }

    // 1. 死に際演出
    if (boss.isDying) {
        boss.deathTimer--;
        if (boss.deathTimer % 5 === 0) {
            const exX = boss.x + Math.random() * boss.width;
            const exY = boss.y + Math.random() * boss.height;
            createExplosion(exX, exY, 'orange');
        }
        boss.x += (Math.random() - 0.5) * 10; 
        if (boss.deathTimer <= 0) {
            boss.isActive = false;
            if (boss.type === 'true_boss') {
                gameState = STATE_TRUE_ENDING;
            } else {
                gameState = STATE_ENDING;
                creditsScrollY = GAME_HEIGHT + 50; 
            }
            showShareButton(true);
            if(currentLevel === MAX_LEVEL || currentLevel === SECRET_LEVEL) {
                savePerfect(currentLevel);
            }
        }
        return; 
    }

    if (!boss.isActive) return;

    // 2. 出現演出
    if (boss.isAppearing) {
        boss.y += 5;
        if (boss.y >= boss.targetY) {
            boss.y = boss.targetY;
            boss.isAppearing = false;
            boss.baseY = boss.targetY;
        }
        return;
    }

    // 3. 無敵時間
    if (boss.isInvincible) {
        boss.invincibleTimer--;
        boss.x += (Math.random()*4 - 2);
        if (boss.invincibleTimer <= 0) {
            boss.isInvincible = false;
            boss.stateTimer = 0; 
        }
        return; 
    }

    // 4. 衛星レーザー攻撃
    const laserThreshold = boss.maxHp * 0.6; 
    if (boss.type === 'true_boss' && boss.hp <= laserThreshold && !boss.hasUsedLaser) {
        if (boss.state !== 'laser_attack') {
            boss.laserPhase = 'up';
            boss.state = 'laser_attack';
            boss.laserCycleCount = 0;
        }
        if (boss.state === 'laser_attack') {
            // [フェーズ1] 上昇
            if (boss.laserPhase === 'up') {
                boss.y -= 8; 
                if (boss.y < -300) { boss.y = -300; boss.laserPhase = 'aim'; boss.laserTimer = 0; }
            }
            // [フェーズ2] 予兆（安全地帯・極狭版）
            else if (boss.laserPhase === 'aim') {
                if (boss.laserTimer === 0) {
                    boss.laserTargets = [];
                    
                    const arenaWidth = BLOCK_SIZE * 40; 
                    const interval = 30; // レーザーの間隔（密度）
                    const count = Math.floor(arenaWidth / interval) + 2;
                    
                    // プレイヤーの近くに安全地帯を作る（画面外に行かないように）
                    const playerIndex = Math.floor(player.x / interval);
                    
                    // 安全地帯の幅を狭くする！ (5 -> 3)
                    // これで「プレイヤー1.5人分」くらいの隙間になります
                    const gapSize = 1; 
                    
                    // プレイヤー周辺（前後4本）のどこかに隙間を作る
                    let safeStart = playerIndex + Math.floor(Math.random() * 8 - 4);
                    
                    // 画面外にはみ出さないように補正
                    if (safeStart < 2) safeStart = 2;
                    if (safeStart > count - gapSize - 2) safeStart = count - gapSize - 2;

                    for(let i=0; i<count; i++) {
                        // 安全地帯（3本分）だけスキップして穴を開ける
                        if (i >= safeStart && i < safeStart + gapSize) continue;
                        
                        boss.laserTargets.push({ 
                            x: i * interval, 
                        });
                    }
                    
                    boss.laserTimer = 90; // 予兆時間
                }
                
                boss.laserTimer--;
                if (boss.laserTimer <= 0) { boss.laserPhase = 'fire'; boss.laserTimer = 60; }
            }
            // [フェーズ3] 照射
            else if (boss.laserPhase === 'fire') {
                boss.laserTimer--;
                boss.laserTargets.forEach(target => {
                     if(checkLineRectCollision(target.x + 20, -500, target.x + 20, GAME_HEIGHT, player.x, player.y, player.width, player.height)) {
                         handlePlayerDamage();
                     }
                });
                if (boss.laserTimer <= 0) {
                    boss.laserCycleCount++; 
                    if (boss.laserCycleCount >= 3) boss.laserPhase = 'down';
                    else { boss.laserPhase = 'aim'; boss.laserTimer = 0; }
                }
            }
            // [フェーズ4] 帰還
            else if (boss.laserPhase === 'down') {
                boss.y += 8;
                if (boss.y >= boss.baseY) {
                    boss.y = boss.baseY;
                    boss.state = 'move';      
                    boss.laserPhase = 'none';
                    boss.laserCycleCount = 0;
                    boss.hasUsedLaser = true; 
                }
            }
            return; 
        }
    }

    // 5. 通常行動
    boss.stateTimer++;

    switch(boss.state) {
        case 'move':
            if(currentParams.label === "HARD") {
                boss.floatOffset = (boss.floatOffset || 0) + 0.05;
                boss.y = (boss.baseY - 60) + Math.sin(boss.floatOffset) * 50;
            }
            if(boss.movingRight) {
                boss.x += boss.speed;
                if(boss.x > boss.endX) boss.movingRight = false;
            } else {
                boss.x -= boss.speed;
                if(boss.x < boss.startX) boss.movingRight = true;
            }

            if(boss.isInvincible === false && !boss.isJumping) {
                boss.jumpTimer--;
                if(boss.jumpTimer <= 0 && Math.random() < 0.03) { 
                    boss.isJumping = true;
                    boss.velocityY = -12; 
                    boss.baseYTemp = boss.baseY; 
                }
            }

            if (boss.stateTimer > 80 && Math.random() < 0.03) { 
                const rand = Math.random();
                if (rand < 0.33) boss.state = 'charge';
                else if (rand < 0.66) boss.state = 'shoot_spread';
                else boss.state = 'shoot_8way';
                boss.stateTimer = 0;
            }
            break;

        case 'charge':
            boss.x += (Math.random()*6 - 3); 
            if (boss.stateTimer > 30) { 
                boss.state = 'dash';
                boss.stateTimer = 0;
                boss.dashSpeed = (player.x < boss.x) ? -8 : 8; 
            }
            break;

        case 'dash':
            boss.x += boss.dashSpeed;
            if (boss.stateTimer > 30) {
                boss.state = 'move';
                boss.stateTimer = 0;
            }
            break;
            
        case 'shoot_spread':
            boss.stateTimer++;
            if (boss.stateTimer === 20) { 
                const pSize = (boss.type === 'true_boss') ? SIZES.enemies.true_projectile : SIZES.enemies.projectile;
                const dirs = [-1, 0, 1]; 
                dirs.forEach(d => {
                    stage.projectiles.push({ 
                        x: boss.x + boss.width/2, y: boss.y + boss.height/2, 
                        width: pSize.width, height: pSize.height, 
                        speedX: (player.x < boss.x ? -5 : 5) + d * 2, 
                        speedY: -2, 
                        color: 'yellow' 
                    });
                });
            }
            if (boss.stateTimer > 40) {
                boss.state = 'move';
                boss.stateTimer = 0;
            }
            break;

        case 'shoot_8way':
            boss.stateTimer++;
            if (boss.stateTimer === 20) { 
                const dirs = [0, 45, 90, 135, 180, 225, 270, 315];
                const speed = 6; 
                dirs.forEach(angleDeg => {
                    const angleRad = angleDeg * (Math.PI / 180);
                    stage.projectiles.push({ 
                        x: boss.x + boss.width/2, 
                        y: boss.y + boss.height/2, 
                        width: 15, height: 15, 
                        speedX: Math.cos(angleRad) * speed, 
                        speedY: Math.sin(angleRad) * speed, 
                        color: '#e74c3c', 
                        forceColor: true  
                    });
                });
            }
            if (boss.stateTimer > 50) { 
                boss.state = 'move';
                boss.stateTimer = 0;
            }
            break;
    }

    if (boss.isJumping) {
        boss.velocityY += 0.5; 
        boss.y += boss.velocityY;
        if (boss.y > boss.baseYTemp + Math.sin(boss.floatOffset || 0)*50) { 
            boss.y = boss.baseYTemp + Math.sin(boss.floatOffset || 0)*50;
            boss.velocityY = 0;
            boss.isJumping = false;
            boss.jumpTimer = 80; 
            
            const pSize = (boss.type === 'true_boss') ? SIZES.enemies.true_projectile : SIZES.enemies.projectile;
            stage.projectiles.push({ x: boss.x, y: boss.y + boss.height - 20, width: pSize.width, height: pSize.height, speedX: -5, speedY: 0, color: 'red' });
            stage.projectiles.push({ x: boss.x + boss.width, y: boss.y + boss.height - 20, width: pSize.width, height: pSize.height, speedX: 5, speedY: 0, color: 'red' });
            createExplosion(boss.x + boss.width/2, boss.y + boss.height, 'white');
        }
    }
}

// ============================================
// Input & Particles
// ============================================
let currentBgImage = null; // 今の画像を覚えておく変数

function changeBackground(imageUrl) {
    // 同じ画像なら何もしない（処理を軽くするため）
    if (currentBgImage === imageUrl) return;
    currentBgImage = imageUrl;

    // ★修正ポイント：'game-background' ではなく、'canvas' に直接画像をセットする
    if (imageUrl) {
        canvas.style.backgroundImage = `url('${imageUrl}')`;
        
        // 画像をキャンバスの大きさにピッタリ合わせる設定
        canvas.style.backgroundSize = "cover";
        canvas.style.backgroundPosition = "center";
        canvas.style.backgroundRepeat = "no-repeat";
    } else {
        canvas.style.backgroundImage = 'none'; // 画像なし
    }
}

function checkRectCollision(r1, r2) { return r1.x < r2.x + r2.width && r1.x + r1.width > r2.x && r1.y < r2.y + r2.height && r1.y + r1.height > r2.y; }

function setGameOver() {
    gameState = STATE_GAMEOVER;
    const retryBtn = document.getElementById('retry-btn'); if(retryBtn) retryBtn.innerText = "🔄 もう一度";
    showShareButton(true); document.querySelector('.message-text').innerText = "残念... リトライしてね";
}

function handleInputStart(e) {
    if(e.type === 'touchstart') e.preventDefault();
    let clientX, clientY;
    if(e.type === 'touchstart') { clientX = e.touches[0].clientX; clientY = e.touches[0].clientY; } else { clientX = e.clientX; clientY = e.clientY; }
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width; const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX; const y = (clientY - rect.top) * scaleY;

    if (gameState === STATE_TITLE) {
        
        const modal = document.getElementById('help-modal');
        if (modal && modal.style.display === 'flex') {
            return; 
        }

        // ... (以下、通常時のボタン判定はそのまま) ...
        const btnW = 160; const btnH = 50; const startY = GAME_HEIGHT - 90;
        
        const newGameX = GAME_WIDTH/2 - 170;
        if(x >= newGameX && x <= newGameX + btnW && y >= startY && y <= startY + btnH) {
            isNewGame = true;
            gameState = STATE_DIFFICULTY;
            return;
        }
        
        const continueX = GAME_WIDTH/2 + 10;
        if(x >= continueX && x <= continueX + btnW && y >= startY && y <= startY + btnH) {
            isNewGame = false;
            loadSaveData();
            gameState = STATE_DIFFICULTY;
            return;
        }

        const helpBtnW = 120; const helpBtnH = 30; const helpY = startY + 60;
        const helpX = GAME_WIDTH/2 - helpBtnW/2;
        if (x >= helpX && x <= helpX + helpBtnW && y >= helpY && y <= helpY + helpBtnH) {
            if (modal) modal.style.display = 'flex'; // HTMLを表示！
            return;
        }
        return;
    }

    if (gameState === STATE_DIFFICULTY) {
        const btnW = 120; const btnH = 50; const startY = GAME_HEIGHT/2;
        
        const setupMode = (modeSettings, isEasy) => {
            currentParams = { ...modeSettings };
            
            if (CONFIG.useImageFile) {
                const path = isEasy ? CONFIG.imagePaths.playerEasy : CONFIG.imagePaths.playerHard;
                if (path) playerImage.src = path;
                const jumpPath = isEasy ? CONFIG.imagePaths.jumpEasy : CONFIG.imagePaths.jumpHard;
                if (jumpPath) playerJumpImage.src = jumpPath;
                const shotPath = isEasy ? CONFIG.imagePaths.shotEasy : CONFIG.imagePaths.shotHard;
                if (shotPath) playerShotImage.src = shotPath;
            }

            const bgPath = isEasy ? CONFIG.theme.bgImageEasy : CONFIG.theme.bgImageHard;
            if (bgPath) changeBackground(bgPath);
            
            if (isNewGame) { 
                if (isEasy) {
                    maxUnlockedEasy = 1; 
                    perfectsEasy = [];
                    localStorage.setItem(DIFFICULTY_SETTINGS.easy.saveKey, 1);
                    localStorage.setItem(DIFFICULTY_SETTINGS.easy.perfectKey, JSON.stringify([]));
                } else {
                    maxUnlockedHard = 1; 
                    perfectsHard = [];
                    localStorage.setItem(DIFFICULTY_SETTINGS.hard.saveKey, 1);
                    localStorage.setItem(DIFFICULTY_SETTINGS.hard.perfectKey, JSON.stringify([]));
                }
            } else { 
                loadSaveData(); 
            }
            goToStageSelect();
        };

        const easyX = GAME_WIDTH/2 - 130;
        if(x >= easyX && x <= easyX + btnW && y >= startY && y <= startY + btnH) {
            setupMode(DIFFICULTY_SETTINGS.easy, true);
            return;
        }

        const hardX = GAME_WIDTH/2 + 10;
        if(x >= hardX && x <= hardX + btnW && y >= startY && y <= startY + btnH) {
            setupMode(DIFFICULTY_SETTINGS.hard, false);
            return;
        }

        if (y > GAME_HEIGHT - 80) {
            gameState = STATE_TITLE;
            return;
        }
        return;
    }

    if (gameState === STATE_SELECT) {
        if(x >= GAME_WIDTH/2 - 60 && x <= GAME_WIDTH/2 + 60 && y >= GAME_HEIGHT - 60 && y <= GAME_HEIGHT - 20) { gameState = STATE_TITLE; return; }
        if (isSecretUnlocked() && currentParams.label === "HARD") { if(x >= GAME_WIDTH - 120 && x <= GAME_WIDTH - 20 && y >= 20 && y <= 60) { showSecretReward(); return; } }
        const unlocked = getMaxLevelForCurrentMode();
        const btnW = 60; const btnH = 60; const gap = 20; const startX = (GAME_WIDTH - (btnW * 5 + gap * 4)) / 2; const startY = 100;
        for (let i = 1; i <= MAX_LEVEL; i++) {
            if (i > unlocked) continue;
            const row = Math.floor((i - 1) / 5); const col = (i - 1) % 5;
            const bx = startX + col * (btnW + gap); const by = startY + row * (btnH + gap);
            if (x >= bx && x <= bx + btnW && y >= by && y <= by + btnH) { startGame(i); return; }
        }
        if (isAllPerfect() && currentParams.label === "HARD") { const bx = GAME_WIDTH/2 - 70; const by = 280; if (x >= bx && x <= bx + 140 && y >= by && y <= by + 50) { startGame(SECRET_LEVEL); return; } }
        return;
    }
    if (gameState === STATE_PLAYING) {
        player.jump();
    }
}

canvas.addEventListener('mousedown', handleInputStart);
canvas.addEventListener('touchstart', handleInputStart, { passive: false });

document.addEventListener('keydown', e => {
    if (gameState === STATE_PLAYING) {
        if (e.code === 'ArrowLeft') player.movingLeft = true; if (e.code === 'ArrowRight') player.movingRight = true;
        if (e.code === 'Space' || e.code === 'ArrowUp') { 
            player.jump();
        }
        if (e.code === 'KeyZ' || e.code === 'ShiftLeft') {
            shoot();
        }
    }
});
document.addEventListener('keyup', e => { if (e.code === 'ArrowLeft') player.movingLeft = false; if (e.code === 'ArrowRight') player.movingRight = false; });

const leftBtn = document.getElementById('left-btn');
const rightBtn = document.getElementById('right-btn');
const jumpBtn = document.getElementById('jump-btn');

const setupTouch = (btn, actionStart, actionEnd) => {
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); actionStart(); }, { passive: false });
    btn.addEventListener('touchend', (e) => { e.preventDefault(); actionEnd(); }, { passive: false });
    btn.addEventListener('mousedown', (e) => { e.preventDefault(); actionStart(); });
    btn.addEventListener('mouseup', (e) => { e.preventDefault(); actionEnd(); });
};
setupTouch(leftBtn, () => player.movingLeft = true, () => player.movingLeft = false);
setupTouch(rightBtn, () => player.movingRight = true, () => player.movingRight = false);

jumpBtn.addEventListener('touchstart', (e) => { if(gameState === STATE_PLAYING) { player.jump(); } }, { passive: false });
jumpBtn.addEventListener('mousedown', (e) => { if(gameState === STATE_PLAYING) { player.jump(); } });

const actionBtn = document.getElementById('action-btn');
if (actionBtn) {
    actionBtn.addEventListener('touchstart', (e) => { 
        e.preventDefault(); 
        if(gameState === STATE_PLAYING) shoot(); 
    }, { passive: false });
    
    actionBtn.addEventListener('mousedown', (e) => { 
        e.preventDefault(); 
        if(gameState === STATE_PLAYING) shoot(); 
    });
}

// ============================================
// ボタン制御 (UI)
// ============================================
const shareContainer = document.getElementById('share-container');
const retryBtn = document.getElementById('retry-btn');
const titleBtn = document.getElementById('title-btn'); // ★追加: タイトルへ戻るボタン

function showShareButton(show) {
    shareContainer.style.display = show ? 'flex' : 'none';
    if (!show) return;

    // --- 共通設定：タイトルボタン ---
    // もしHTML側にボタンがあれば表示設定する
    if (titleBtn) {
        titleBtn.style.display = 'block'; // 常に表示
        titleBtn.innerText = "🏠 タイトルへ";
        titleBtn.onclick = () => { 
            loadSaveData(); // タイトル画面に戻る処理
        };
    }

    // --- 場面ごとの設定 ---
    
    // 1. ゲームオーバーの時
    if (gameState === STATE_GAMEOVER) {
        retryBtn.style.display = 'block';
        retryBtn.innerText = "🔄 もう一度";
        retryBtn.onclick = () => { 
            resetStagePosition(); 
            gameState = STATE_PLAYING; 
            showShareButton(false); 
            document.querySelector('.message-text').innerText = "GO!"; 
        };
    } 
    // 2. ゴール（クリア）の時
    else if (gameState === STATE_GOAL) {
        retryBtn.style.display = 'block';
        if (currentLevel < MAX_LEVEL) { 
            retryBtn.innerText = "次のステージへ ➡️"; 
            retryBtn.onclick = () => { goToStageSelect(); }; 
        } else { 
            retryBtn.innerText = "ステージ選択へ"; 
            retryBtn.onclick = () => goToStageSelect(); 
        }
    } 
    // 3. エンディングの時
    else if (gameState === STATE_ENDING) {
        retryBtn.style.display = 'none'; // リトライは不要なので消す
        if (titleBtn) titleBtn.innerText = "タイトルへ戻る"; // 文言を目立たせる
    }
    // 4. その他の画面（シークレットなど）
    else {
        retryBtn.style.display = 'none';
    }
}

// ============================================
// パーティクルシステム
// ============================================
let particles = [];

function createExplosion(x, y, color) {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x, y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 30 + Math.random() * 10,
            color: color || 'orange',
            size: 5 + Math.random() * 5
        });
    }
}

function createDustEffect(x, y) {
    for (let i = 0; i < 5; i++) {
        particles.push({
            x: x, y: y,
            vx: (Math.random() - 0.5) * 4,
            vy: -Math.random() * 2,
            life: 20,
            color: '#eee',
            size: 3 + Math.random() * 3
        });
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        p.size *= 0.95;
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x - cameraX, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

const closeHelpBtn = document.getElementById('close-help-btn');
const helpModal = document.getElementById('help-modal');

if (closeHelpBtn && helpModal) {
    // PCクリック用
    closeHelpBtn.addEventListener('click', () => {
        helpModal.style.display = 'none'; // 隠す
    });
    // スマホタッチ用
    closeHelpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        helpModal.style.display = 'none'; // 隠す
    }, { passive: false });
}

// ============================================
// 真エンディング画面 (裏ボス撃破後)
// ============================================
function drawTrueEndingScreen() {
    // 1. 背景（感動的な画像）を描画
    // 画像が読み込まれていれば表示、なければ白背景
    if (trueEndingImage.complete && trueEndingImage.naturalWidth !== 0) {
        ctx.drawImage(trueEndingImage, 0, 0, GAME_WIDTH, GAME_HEIGHT);
    } else {
        ctx.fillStyle = 'white'; 
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // 2. 感動的なメッセージとタイトル
    ctx.textAlign = 'center'; 

    // タイトル（金色で豪華に）
    ctx.fillStyle = '#f1c40f'; 
    ctx.font = 'bold 40px Arial';
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; // 影を付けてリッチに
    ctx.fillText("TRUE ENDING", GAME_WIDTH/2, 40);
    ctx.shadowBlur = 0; // 影リセット

    // メッセージ
    ctx.fillStyle = '#2c3e50'; // 落ち着いた色（背景に合わせて調整してください）
    // 背景が暗い場合は 'white' などに変更してください
    
    ctx.font = 'bold 24px Arial';
    ctx.fillText("長い戦いは終わった…", GAME_WIDTH/2, GAME_HEIGHT/2 - 130);
    ctx.fillText("世界に平和が訪れたのだ。", GAME_WIDTH/2, GAME_HEIGHT/2 - 100);

    // 最後の感謝
    ctx.font = '25px Arial';
    ctx.fillText("Thank you for playing the whole game!", GAME_WIDTH/2, GAME_HEIGHT - 10);

    // 最終スコア
    ctx.fillStyle = '#f01717ff';
    ctx.font = 'bold 28px Arial';
    ctx.fillText(`FINAL SCORE: ${score}`, GAME_WIDTH/2, GAME_HEIGHT - 30);

    // タイトルへ戻るボタンを表示
    const titleBtn = document.getElementById('title-btn');
    if (titleBtn) titleBtn.style.display = 'block';
}
loadSaveData();
function loop() { update(); draw(); requestAnimationFrame(loop); }
loop();