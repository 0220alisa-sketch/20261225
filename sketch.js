// ===== 遊戲狀態與全域變數 =====
let gameState = 'TITLE'; // 'TITLE', 'CHAR_SELECT', 'INTRO_STORY', 'INTRO_TOUR', 'PLAY', 'RIDING', 'SHOP', 'LEVEL_PAGE'
let playerNickname = '小小音樂家';

let bgmSound;
let bgmLoaded = false;
let fallbackBgmTimer = null;
let fallbackBgmInterval = null;
let useFallbackBgm = false;
let sfxVolume = 0.7;
let musicVolume = 0.7;
let isBgmRunning = false;
let rawAudioCtx = null;
let audioUnlockBtnEl = null;

// 首頁左下角角色圖片（並排晃動）
let titleGirl1Img = null;
let titleGirl2Img = null;

let touchDirs = { up: false, down: false, left: false, right: false };

// 關卡音樂播放狀態
let isPlayingTrack = -1;
let playStartTime = 0;
let playDurationMs = 0;
let activeOscs = [];
let activeTimers = [];
let trackSkipBtnEl = null;

// 音符飛船騎乘傳送狀態
let ridingTrack = -1;
let rideStartTime = 0;
let rideDurationMs = 1800;

// ===== 開場劇情與運鏡狀態 =====
const INTRO_ASSET_PATHS = {
  fallHero: 'assets/girl_fall.png',
  guideGirl: 'assets/girl2.png',
  bustHero: 'assets/bust_hero.png',
  bustGuide: 'assets/bust_guide.png',
  bustKeeper: 'assets/bust_keeper.png'
};

const INTRO_SNOW_DIALOGUES = [
  { speaker: 'hero', text: '哇——好久沒下這麼大的雪了！欸，你們等等我啊，別跑太快！' },
  { speaker: 'hero', text: '呼、呼……雪地好滑喔，我這就追上——' }
];

const INTRO_TOUR_STEPS = [
  { speaker: 'girl2', name: '居民', text: '你醒啦！這裡是『小小音樂家』的雪國大地圖，每條五線譜都連著不同的旋律關卡。', focus: 'player' },
  { speaker: 'hero', name: null, text: '嘶……頭有點暈，剛才好像滑倒了？這裡的音符還會發光耶！', focus: 'player' },
  { speaker: 'girl2', name: '居民', text: '沒事就好！不過最近雪地裡不太平靜，飄來飄去的樂器妖怪會突然湊上來，看到牠們記得多留心喔。', focus: 'player' },
  { speaker: 'girl2', name: '居民', text: '對了，那邊就是『魔法樂器行』。在關卡裡收集到音樂靈感後，可以去那裡換節拍器、調音夾或魔法譜架，對付關卡跟妖怪都會輕鬆很多。', focus: 'shop' },
  { speaker: 'hero', name: null, text: '聽起來超可靠！等我收集到靈感，一定去樂器行逛逛。', focus: 'shop' },
  { speaker: 'girl2', name: '居民', text: '準備好了就出發吧！想先去哪一條五線譜看看呢？', focus: 'player' }
];

let introStory = { phase: 'WALK_IN', heroX: -120, dialogueIdx: 0, fallStartMs: 0, fadeStartMs: 0 };
let introTour = { phase: 'DIALOGUE', wakeStartMs: 0, stepIdx: 0, camX: 460, camY: 720, targetCamX: 460, targetCamY: 720 };
let introOverlayEl = null;

// ===== 2D 像素風大地圖設定 =====
const WORLD_W = 3400;
const WORLD_H = 2300;
const TILE = 64;

let imgHeroIdle, imgHeroWalk, imgHeroRun, imgHeroSnow, imgHeroFall, imgGuideGirl2, imgGuitarEvil, imgShopKeeper;
let imgRhythmTree, imgRhythmHouse;
let fairyImgs = {
  trumpet: null, trumpet1: null,
  guitar: null,  guitar1: null,
  piano: null,   piano1: null,
  drumset: null, drumset1: null
};

let player = { x: 460, y: 720, radius: 26, speed: 310, facing: 1, isMoving: false, isWalkingSide: false };

// ===== 魔法樂器行設定與狀態 =====
const MAGIC_SHOP_CONFIG = {
  pos: { x: 860, y: 1680, doorX: 980, doorY: 1860 },
  items: [
    { id: 'metronome', name: '節拍器', cost: 30, hintEffect: '排除干擾選項', attackEffect: '節奏震波（輕量傷害）' },
    { id: 'tunerClip', name: '調音夾', cost: 60, hintEffect: '顯示關鍵提示＋加 5 秒', attackEffect: '共鳴音波（中量傷害）' },
    { id: 'musicStand', name: '魔法譜架', cost: 100, hintEffect: '標示正確答案（每關限 1 次）', attackEffect: '交響砲擊（大量爆擊）' }
  ],
  dialogues: [
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '歡迎光臨魔法樂器行！嘘……別被外面那些飄來飄去的精靈妖怪聽見了。' },
    { speaker: '小小音樂家', who: 'hero', text: '哇，老闆，這裡賣的是普通的樂器嗎？' },
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '當然不是！普通的樂器只能發出聲音，我這裡賣的是能藏進你口袋裡的『隱藏技能』。' },
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '像是櫃檯上的『節拍器（30）』、『調音夾（60）』和『魔法譜架（100）』，答不出題時能給提示或答案，還能打妖怪！' },
    { speaker: '小小音樂家', who: 'hero', text: '聽起來好厲害！我也想變得更強！' },
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '不過呢，你得先去外面的五線譜關卡收集『音樂靈感』，隨時都可以回來找我兌換喔！' }
  ],
  purchaseDialogues: {
    metronome: [
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '眼光不錯！這台『節拍器』能穩住你的拍子，遇到音樂問答時會自動幫你排除 1 個干擾選項。' },
      { speaker: '小小音樂家', who: 'hero', text: '聽起來超實用！連妖怪的節奏震波也能順便擋一下嗎？' },
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '沒錯，在關卡問答介面點選『節拍器』就能派上用場，記得多留心選項變化！' }
    ],
    tunerClip: [
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '這把『調音夾』夾上琴頭就能聽出破綻，問答時能顯示關鍵提示，還能替你多爭取 5 秒思考時間。' },
      { speaker: '小小音樂家', who: 'hero', text: '多 5 秒太救命了！遇到冷門樂理題也不用慌。' },
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '對付共鳴音波也很合適，拿去好好搭配你的節奏吧！' }
    ],
    musicStand: [
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '鎮店之寶『魔法譜架』！每關限用 1 次，能直接在問答裡標示正確答案，交響氣場也最足。' },
      { speaker: '小小音樂家', who: 'hero', text: '哇，連譜架都會發光！這樣我更有信心挑戰高分了。' },
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '省著點在最難的那一題再用，祝你一路滿分通關！' }
    ]
  }
};

const FAIRY_MONSTER_META = {
  piano:   { name: '鋼琴妖怪',   baseImg: 'piano',   altImg: 'piano1',   line: '琴鍵咬人可不賠醫藥費喔，敢不敢彈對我一個和弦？' },
  guitar:  { name: '吉他妖怪',   baseImg: 'guitar',  altImg: 'guitar1',  line: '音量開到最大就對了，雪地裡的安靜由我來打破！' },
  trumpet: { name: '小喇叭妖怪', baseImg: 'trumpet', altImg: 'trumpet1', line: '嘟——！這記高音有沒有把你的帽子吹飛啊？' },
  drumset: { name: '爵士鼓妖怪', baseImg: 'drumset', altImg: 'drumset1', line: '節拍一亂我就敲爆你的五線譜，跟得上就來！' }
};

let musicInspiration = 0;
const ownedShopItems = { metronome: false, tunerClip: false, musicStand: false };

let savedMapPos = { x: 980, y: 1900 };
let isShopDialogueOpen = false;
let shopDialogueMode = 'WELCOME';
let shopPurchaseItemId = null;
let shopDialogueIndex = 0;
let isTransitioning = false;
let shopPropHitboxes = [];

let activeFairyTarget = null;
let fairyDialogueStep = 0;
let fairyCooldownUntil = 0;

let transitionEl = null;
let ePromptEl = null;
let shopExitBtnEl = null;
let shopHudEl = null;
let shopDialogueEl = null;
let shopToastEl = null;
let shopToastTimer = null;
let fairyDialogueEl = null;
let rhythmOverlayEl = null;
let rhythmGuitarFxTimer = null;
let rhythmPenaltySpriteTimer = null;

let trees = [], flowers = [], floatingNotes = [], fairyInstruments = [], lamps = [], benches = [], snowflakes = [];

// ===== 第一關音遊＋問答設定（左下上右） =====
const RHYTHM_DIRS = ['left', 'down', 'up', 'right'];
const RHYTHM_DIR_LABELS = { left: '←', down: '↓', up: '↑', right: '→' };
const RHYTHM_DIR_MIDI = { left: 60, down: 64, up: 67, right: 72 };

const LEVEL_QUIZ_BANK = {
  0: [
    { q: '貝多芬的《給愛麗絲》聽起來比較像哪一種感覺？', opts: ['溫柔輕快的鋼琴曲', '緊張刺激的警笛聲', '沉重的軍隊進行曲', '完全沒有拍子的噪音'], ans: 0, hint: '它是鋼琴小品，旋律很柔和喔！' },
    { q: '鋼琴上最常見的白鍵音名排列是哪一組？', opts: ['C - D - E - F', 'A - X - Y - Z', '1 - 3 - 5 - 9', '紅 - 黃 - 藍 - 綠'], ans: 0, hint: 'Do、Re、Mi、Fa 對應的英文字母是 C、D、E、F。' },
    { q: '在五線譜中，哪一個符號通常放在最前面表示高音譜號？', opts: ['高音譜號（G 譜號）', '休止符', '升記號（#）', '反覆記號'], ans: 0, hint: '螺旋圈圈會繞在第二線的 G 音上。' },
    { q: '看到樂譜上的「p（piano）」代表什麼意思？', opts: ['輕柔地演奏', '很大聲地敲打', '立刻停止不彈', '速度變成兩倍'], ans: 0, hint: '跟關卡名稱「鋼琴花園」一樣是輕柔的意思。' }
  ]
};

let rhythmSession = null;
let rhythmRafId = null;
let rhythmLastFrameMs = 0;
let rhythmBgLoopTimer = null;
let rhythmBgNoteTimers = [];
let rhythmSceneryItems = [];

const staves = [
  {
    id: 0, title: '第一關 鋼琴花園', desc: '歡迎來到貝多芬《給愛麗絲》的雪國鋼琴花園！',
    oscType: 'triangle', color: '#ffd6e4', pathColor: '#eef8ff', y: 720,
    notes: [
      { m: 76, d: 0.28 }, { m: 75, d: 0.28 }, { m: 76, d: 0.28 }, { m: 75, d: 0.28 },
      { m: 76, d: 0.28 }, { m: 71, d: 0.28 }, { m: 74, d: 0.28 }, { m: 72, d: 0.28 },
      { m: 69, d: 0.6  }, { m: 0,  d: 0.16 },
      { m: 60, d: 0.28 }, { m: 64, d: 0.28 }, { m: 69, d: 0.28 }, { m: 71, d: 0.6  }
    ]
  },
  {
    id: 1, title: '第二關 吉他海灣', desc: '歡迎來到莫札特《小星星變奏曲》的冰霜吉他海灣！',
    oscType: 'sine', color: '#bde0fe', pathColor: '#f4faff', y: 1150,
    notes: [
      { m: 60, d: 0.36 }, { m: 60, d: 0.36 }, { m: 67, d: 0.36 }, { m: 67, d: 0.36 },
      { m: 69, d: 0.36 }, { m: 69, d: 0.36 }, { m: 67, d: 0.72 }
    ]
  },
  {
    id: 2, title: '第三關 管樂草原', desc: '歡迎來到柴可夫斯基《胡桃鉗》進行曲的雪原管樂場！',
    oscType: 'sawtooth', color: '#e2d4f0', pathColor: '#f7f9fc', y: 1580,
    notes: [
      { m: 67, d: 0.25 }, { m: 67, d: 0.25 }, { m: 67, d: 0.45 }, { m: 0, d: 0.1 }
    ]
  }
];

const STAFF_LEFT = 540, STAFF_RIGHT = 2760, BOX_X = 410, UFO_X = 2900;

function isMobileViewport() {
  return window.innerWidth <= 900 || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
}

function applyMobileViewportStyles() {
  if (!document.head.querySelector('#mobile-game-fix-style')) {
    const style = document.createElement('style');
    style.id = 'mobile-game-fix-style';
    style.textContent = `
      html, body {
        touch-action: none;
        overscroll-behavior: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }
      button, .rhythm-pad-btn, .pad-btn {
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      @media (max-width: 900px) {
        #rhythm-quiz-options {
          grid-template-columns: 1fr !important;
        }
        #rhythm-level-overlay .rhythm-pad-btn {
          height: 68px !important;
          font-size: 1.8rem !important;
        }
        #intro-dialogue-box .dialogue-avatar-frame,
        #shop-dlg-avatar,
        #fairy-dlg-img {
          max-width: 128px;
          max-height: 120px;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

function loadTitleGirls() {
  if (typeof loadImage !== 'function') return;
  titleGirl1Img = loadImage('assets/girl1.png', () => {}, () => { titleGirl1Img = null; });
  titleGirl2Img = loadImage('assets/girl2.png', () => {}, () => { titleGirl2Img = null; });
}

function drawTitleGirlsLeft(t) {
  const baseY = height * 0.87, bustH = constrain(height * 0.24, 110, 225), gap = bustH * 0.92, startX = Math.max(85, width * 0.14);
  const drawOneBust = (img, cx, phase) => {
    if (!img || img.width <= 0) return;
    const swayY = Math.sin(t * 2.2 + phase) * 4, swayRot = Math.sin(t * 1.8 + phase) * 0.025;
    const drawW = bustH * (img.width / img.height), cropH = img.height * 0.62;
    push(); noStroke(); fill(18, 34, 68, 95); ellipse(cx, baseY + bustH * 0.45, drawW * 0.85, 18); pop();
    push(); translate(cx, baseY + swayY); rotate(swayRot); imageMode(CENTER); noSmooth();
    image(img, 0, 0, drawW, bustH, 0, 0, img.width, cropH); pop();
  };
  drawOneBust(titleGirl1Img, startX, 0);
  drawOneBust(titleGirl2Img, startX + gap, 1.1);
}

function drawTitleBackdrop(t) {
  for (let y = 0; y < height; y += 6) {
    const ratio = y / Math.max(1, height);
    const c = ratio < 0.65 ? lerpColor(color('#102347'), color('#4c78a8'), ratio / 0.65) : lerpColor(color('#4c78a8'), color('#9b8ec4'), (ratio - 0.65) / 0.35);
    noStroke(); fill(c); rect(0, y, width, 8);
  }
  drawTitleGirlsLeft(t);
}

function preload() {
  if (typeof loadSound === 'function') {
    bgmSound = loadSound(
      'assets/bgm.mp3',
      () => { bgmLoaded = true; useFallbackBgm = false; if (isPlayingTrack === -1 && gameState !== 'LEVEL_PAGE') startBgmLoop(); },
      () => { bgmLoaded = false; useFallbackBgm = true; }
    );
  } else useFallbackBgm = true;

  loadTitleGirls();
  imgHeroIdle = loadImage('assets/girl.png', () => {}, () => {});
  imgHeroWalk = loadImage('assets/girl_walk.png', () => {}, () => {});
  imgHeroRun = loadImage('assets/girl_run.png', () => {}, () => {});
  imgHeroSnow = loadImage('assets/snow.png', () => {}, () => {});
  imgHeroFall = loadImage(INTRO_ASSET_PATHS.fallHero, () => {}, () => {});
  imgGuideGirl2 = loadImage(INTRO_ASSET_PATHS.guideGirl, () => {}, () => {});
  imgGuitarEvil = loadImage('assets/guitar1.png', () => {}, () => {});
  imgShopKeeper = loadImage('assets/girl1.png', () => {}, () => {});
  imgRhythmTree = loadImage('assets/tree.png', () => {}, () => {});
  imgRhythmHouse = loadImage('assets/house.png', () => {}, () => {});

  fairyImgs.trumpet  = loadImage('assets/trumpet.png', () => {}, () => {});
  fairyImgs.trumpet1 = loadImage('assets/trumpet1.png', () => {}, () => {});
  fairyImgs.guitar   = loadImage('assets/guitar.png', () => {}, () => {});
  fairyImgs.guitar1  = loadImage('assets/guitar1.png', () => {}, () => {});
  fairyImgs.piano    = loadImage('assets/piano.png', () => {}, () => {});
  fairyImgs.piano1   = loadImage('assets/piano1.png', () => {}, () => {});
  fairyImgs.drumset  = loadImage('assets/drumset.png', () => {}, () => {});
  fairyImgs.drumset1 = loadImage('assets/drumset1.png', () => {}, () => {});
}

function setup() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  pixelDensity(dpr);
  const cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('position', 'fixed'); cnv.style('top', '0'); cnv.style('left', '0'); cnv.style('z-index', '1');
  noSmooth();
  applyMobileViewportStyles();
  initWorldProps(); initSnowflakes(); setupMobilePadEvents();
  createAudioUnlockButton(); createTrackSkipButton(); createEPromptOverlay(); createTransitionOverlay();
  createIntroStoryUI(); createShopUI(); createFairyDialogueUI(); createRhythmOverlay();
  startBgmLoop();

  document.addEventListener('pointerdown', unlockAndPlayAudio, { passive: true });
  document.addEventListener('click', (e) => { unlockAndPlayAudio(); if (e.target.closest('button')) playSfxClick(); });

  window.addEventListener('keydown', (e) => {
    if (isTransitioning) return;
    unlockAndPlayAudio();
    if (gameState === 'INTRO_STORY' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); advanceIntroStoryDialogue(); return; }
    if (gameState === 'INTRO_TOUR' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); advanceIntroTourStep(); return; }
    if (gameState === 'LEVEL_PAGE' && rhythmSession && rhythmSession.phase === 'PLAYING') {
      const dir = keyToRhythmDir(e);
      if (dir) { e.preventDefault(); handleRhythmHit(dir); return; }
    }
    if (e.code === 'Enter') {
      if (activeFairyTarget) { e.preventDefault(); advanceFairyDialogue(); return; }
      if (gameState === 'SHOP' && isShopDialogueOpen) { e.preventDefault(); nextShopDialogue(); return; }
    }
    if (e.code === 'KeyE' || e.key === 'e' || e.key === 'E') {
      if (activeFairyTarget) { advanceFairyDialogue(); return; }
      if (gameState === 'PLAY' && isPlayingTrack === -1) {
        if (isNearShopDoor()) { enterMagicShop(); return; }
        const idx = getNearestNoteBoxIndex();
        if (idx !== -1) playTrack(idx);
      } else if (gameState === 'SHOP') {
        if (isShopDialogueOpen) closeShopDialogue(); else openShopDialogue();
      }
    }
  });
}

function createAudioUnlockButton() {
  if (audioUnlockBtnEl) return;
  audioUnlockBtnEl = document.createElement('button');
  audioUnlockBtnEl.id = 'audio-unlock-btn';
  audioUnlockBtnEl.innerText = '♪ 點擊開聲';
  audioUnlockBtnEl.style.cssText = `position:fixed;left:14px;top:14px;z-index:50;cursor:pointer;padding:8px 16px;border-radius:999px;border:2px solid #ffe08a;background:rgba(20,28,52,0.92);color:#ffe08a;font-weight:900;font-size:0.92rem;`;
  audioUnlockBtnEl.onclick = unlockAndPlayAudio;
  document.body.appendChild(audioUnlockBtnEl);
}

async function unlockAndPlayAudio() {
  const ctx = ensureWebAudio();
  if (ctx && ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
  if (isPlayingTrack === -1 && gameState !== 'LEVEL_PAGE') { startBgmLoop(); if (musicVolume > 0 && !isBgmRunning) startFallbackBgmLoop(); }
  playSfxClick();
  if (ctx && ctx.state === 'running' && audioUnlockBtnEl) audioUnlockBtnEl.style.display = 'none';
}

function ensureWebAudio() {
  try {
    if (typeof userStartAudio === 'function') userStartAudio();
    const p5Ctx = typeof getAudioContext === 'function' ? getAudioContext() : null;
    if (p5Ctx && p5Ctx.state === 'suspended' && typeof p5Ctx.resume === 'function') p5Ctx.resume().catch(() => {});
  } catch (e) {}
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!rawAudioCtx) rawAudioCtx = new AudioCtx();
  if (rawAudioCtx.state === 'suspended') rawAudioCtx.resume().catch(() => {});
  return rawAudioCtx;
}

function playWebTone(freq, durSec = 0.16, type = 'triangle', gainPeak = 0.14) {
  const ctx = ensureWebAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.04, durSec));
    osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + durSec + 0.03);
  } catch (e) {}
}

function playMidiTone(midi, durSec = 0.16, oscType = 'triangle', gainScale = 0.28) {
  if (musicVolume <= 0 || !midi) return;
  playWebTone(440 * Math.pow(2, (midi - 69) / 12), durSec, oscType, gainScale * musicVolume * 0.45);
}

function applyBustAvatar(imgEl, candidates) {
  if (!imgEl || !candidates || !candidates.length) return;
  imgEl.onerror = null;
  imgEl.style.transform = 'none';
  imgEl.style.objectFit = 'contain';
  imgEl.style.imageRendering = 'pixelated';
  imgEl.src = candidates[0];
}

function createIntroStoryUI() {
  if (introOverlayEl) return;
  introOverlayEl = document.createElement('div');
  introOverlayEl.id = 'intro-story-overlay';
  introOverlayEl.style.cssText = `position:fixed;inset:0;z-index:36;display:none;pointer-events:none;font-family:'Noto Sans TC',sans-serif;`;
  introOverlayEl.innerHTML = `
    <div id="intro-dialogue-box" style="display:none;pointer-events:auto;position:fixed;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,980px);max-height:48dvh;background:linear-gradient(180deg,rgba(55,65,81,0.96) 0%,rgba(31,41,55,0.98) 100%);border:3px solid #f2b5d4;border-radius:18px;padding:18px 22px 16px;color:#f9fafb;">
      <div class="dialogue-avatar-frame" style="position:absolute;left:18px;bottom:calc(100% + 4px);width:160px;height:142px;pointer-events:none;">
        <img id="intro-dlg-avatar" src="assets/bust_guide.png" style="width:100%;height:100%;object-fit:contain;" />
      </div>
      <div id="intro-dlg-speaker" style="color:#ffe38e;font-size:1.15rem;font-weight:900;margin-bottom:8px;">居民</div>
      <div id="intro-dlg-text" style="font-size:1.08rem;line-height:1.65;min-height:52px;margin:4px 0 14px;"></div>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button id="intro-dlg-prev" style="cursor:pointer;font-weight:800;color:#f3f4f6;background:rgba(17,24,39,0.75);border:1.5px solid rgba(242,181,212,0.65);border-radius:999px;padding:8px 16px;">上一句</button>
        <button id="intro-dlg-next" style="cursor:pointer;font-weight:900;color:#1f2937;background:linear-gradient(90deg,#ffe08a 0%,#f2b5d4 100%);border:none;border-radius:999px;padding:8px 22px;">下一句</button>
      </div>
    </div>
  `;
  document.body.appendChild(introOverlayEl);
  document.getElementById('intro-dlg-prev').onclick = () => {
    if (gameState === 'INTRO_STORY' && introStory.phase === 'DIALOGUE' && introStory.dialogueIdx > 0) { introStory.dialogueIdx--; renderIntroStoryDialogue(); }
    else if (gameState === 'INTRO_TOUR' && introTour.phase === 'DIALOGUE' && introTour.stepIdx > 0) { introTour.stepIdx--; applyIntroTourFocus(); }
  };
  document.getElementById('intro-dlg-next').onclick = () => {
    if (gameState === 'INTRO_STORY') advanceIntroStoryDialogue(); else if (gameState === 'INTRO_TOUR') advanceIntroTourStep();
  };
}

function startIntroStory() {
  showTrackSkipButton(false); if (ePromptEl) ePromptEl.style.display = 'none';
  introStory = { phase: 'WALK_IN', heroX: -120, dialogueIdx: 0, fallStartMs: 0, fadeStartMs: 0 };
  gameState = 'INTRO_STORY'; introOverlayEl.style.display = 'block';
  document.getElementById('intro-dialogue-box').style.display = 'none';
}

function advanceIntroStoryDialogue() {
  if (introStory.phase !== 'DIALOGUE') return;
  introStory.dialogueIdx++;
  if (introStory.dialogueIdx < INTRO_SNOW_DIALOGUES.length) renderIntroStoryDialogue();
  else {
    document.getElementById('intro-dialogue-box').style.display = 'none';
    introStory.phase = 'FALLING'; introStory.fallStartMs = millis();
    playWebTone(260, 0.24, 'triangle', 0.22 * sfxVolume);
    setTimeout(() => playWebTone(150, 0.3, 'sine', 0.22 * sfxVolume), 120);
  }
}

function renderIntroStoryDialogue() {
  const line = INTRO_SNOW_DIALOGUES[introStory.dialogueIdx];
  applyBustAvatar(document.getElementById('intro-dlg-avatar'), [INTRO_ASSET_PATHS.bustHero]);
  document.getElementById('intro-dlg-speaker').innerText = playerNickname;
  document.getElementById('intro-dlg-text').innerText = line.text;
  document.getElementById('intro-dlg-prev').style.display = introStory.dialogueIdx > 0 ? 'inline-block' : 'none';
  document.getElementById('intro-dlg-next').innerText = introStory.dialogueIdx === INTRO_SNOW_DIALOGUES.length - 1 ? '往前衝！' : '下一句';
  document.getElementById('intro-dialogue-box').style.display = 'block';
}

function startIntroTour() {
  gameState = 'INTRO_TOUR'; player.x = 460; player.y = 720;
  introTour = { phase: 'DIALOGUE', wakeStartMs: millis(), stepIdx: 0, camX: player.x - width / 2, camY: player.y - height / 2, targetCamX: player.x - width / 2, targetCamY: player.y - height / 2 };
  applyIntroTourFocus();
}

function applyIntroTourFocus() {
  const step = INTRO_TOUR_STEPS[introTour.stepIdx];
  if (!step) return;
  if (step.focus === 'shop') {
    const p = MAGIC_SHOP_CONFIG.pos;
    introTour.targetCamX = (p.x + 120) - width / 2; introTour.targetCamY = (p.y + 80) - height / 2;
  } else {
    introTour.targetCamX = player.x - width / 2; introTour.targetCamY = player.y - height / 2;
  }
  const avatar = document.getElementById('intro-dlg-avatar');
  if (step.speaker === 'hero') { applyBustAvatar(avatar, [INTRO_ASSET_PATHS.bustHero]); document.getElementById('intro-dlg-speaker').innerText = playerNickname; }
  else { applyBustAvatar(avatar, [INTRO_ASSET_PATHS.bustGuide]); document.getElementById('intro-dlg-speaker').innerText = '居民'; }
  document.getElementById('intro-dlg-text').innerText = step.text;
  document.getElementById('intro-dlg-prev').style.display = introTour.stepIdx > 0 ? 'inline-block' : 'none';
  document.getElementById('intro-dlg-next').innerText = introTour.stepIdx === INTRO_TOUR_STEPS.length - 1 ? '開始冒險' : '下一句';
  document.getElementById('intro-dialogue-box').style.display = 'block';
}

function advanceIntroTourStep() {
  if (gameState !== 'INTRO_TOUR' || introTour.phase !== 'DIALOGUE') return;
  introTour.stepIdx++;
  if (introTour.stepIdx < INTRO_TOUR_STEPS.length) applyIntroTourFocus(); else finishIntroToMap();
}

function finishIntroToMap() {
  introOverlayEl.style.display = 'none'; document.getElementById('intro-dialogue-box').style.display = 'none';
  player.x = 460; player.y = 720; player.isMoving = false; player.isWalkingSide = false;
  gameState = 'PLAY';
  document.getElementById('key-hints').classList.remove('hidden');
  document.getElementById('hud-settings-btn').classList.remove('hidden');
  document.getElementById('mobile-controls').classList.remove('hidden');
  startBgmLoop();
}

function drawIntroSnowScene(dt, t) {
  const groundY = height * (2 / 3);
  for (let y = 0; y < groundY; y += 6) { fill(lerpColor(color('#1c3b63'), color('#c7e3f6'), y / groundY)); noStroke(); rect(0, y, width, 8); }
  fill('#eef7ff'); triangle(width * 0.08, groundY, width * 0.28, groundY - 190, width * 0.50, groundY); triangle(width * 0.42, groundY, width * 0.68, groundY - 220, width * 0.96, groundY);
  fill('#f4faff'); rect(0, groundY, width, height - groundY);
  const centerX = width * 0.5, charY = groundY + 12;
  if (introStory.phase === 'WALK_IN') {
    introStory.heroX += 240 * dt;
    if (introStory.heroX >= centerX - 110) { introStory.heroX = centerX - 110; introStory.phase = 'DIALOGUE'; renderIntroStoryDialogue(); }
    const bounce = Math.abs(Math.sin(t * 11)) * 9;
    const img = (imgHeroWalk && imgHeroWalk.width > 0) ? imgHeroWalk : imgHeroIdle;
    if (img) { imageMode(CENTER); image(img, introStory.heroX, charY - 46 - bounce, 118, 128); imageMode(CORNER); }
  } else if (introStory.phase === 'DIALOGUE') {
    if (imgHeroIdle) { imageMode(CENTER); image(imgHeroIdle, centerX - 110, charY - 46, 118, 128); imageMode(CORNER); }
  } else {
    const elapsed = millis() - introStory.fallStartMs;
    const shakeX = elapsed < 360 ? Math.sin(t * 55) * 8 : 0;
    const fallImg = (imgHeroFall && imgHeroFall.width > 0) ? imgHeroFall : ((imgHeroSnow && imgHeroSnow.width > 0) ? imgHeroSnow : imgHeroIdle);
    if (fallImg) { push(); translate(centerX + shakeX, charY - 26); imageMode(CENTER); image(fallImg, 0, 0, 164, 132); pop(); }
    if (introStory.phase === 'FALLING' && elapsed >= 1800) { introStory.phase = 'FADE_OUT'; introStory.fadeStartMs = millis(); }
    if (introStory.phase === 'FADE_OUT') {
      const p = constrain((millis() - introStory.fadeStartMs) / 850, 0, 1);
      fill(5, 7, 15, p * 255); rect(0, 0, width, height);
      if (p >= 1) startIntroTour();
    }
  }
  updateAndDrawSnow(dt, t);
}

function drawIntroTourScene(dt, t) {
  introTour.camX = lerp(introTour.camX, introTour.targetCamX, min(1, dt * 4.2));
  introTour.camY = lerp(introTour.camY, introTour.targetCamY, min(1, dt * 4.2));
  background('#2b5b84'); push(); translate(-introTour.camX, -introTour.camY);
  drawWinterSeaAndSnowIsland(t); drawDock(); drawFountainPlaza(t); drawStavesAndNotes(t); drawUfos(t);
  drawMagicShop(MAGIC_SHOP_CONFIG.pos.x, MAGIC_SHOP_CONFIG.pos.y);
  trees.forEach(tr => drawPixelTree(tr.x, tr.y));
  fairyInstruments.forEach(fi => drawFairyMonster(fi, t));
  drawPlayer(t); pop(); updateAndDrawSnow(dt, t);
}

function createTrackSkipButton() {
  if (trackSkipBtnEl) return;
  trackSkipBtnEl = document.createElement('button');
  trackSkipBtnEl.id = 'track-skip-btn'; trackSkipBtnEl.innerText = 'Skip → 飛碟';
  trackSkipBtnEl.style.cssText = `position:fixed;right:18px;bottom:92px;z-index:32;display:none;cursor:pointer;padding:10px 20px;border-radius:999px;border:2px solid #ffe08a;background:linear-gradient(90deg,rgba(255,224,138,0.96) 0%,rgba(189,224,254,0.96) 100%);color:#141c33;font-weight:900;font-size:0.98rem;`;
  trackSkipBtnEl.onclick = () => { if (isPlayingTrack !== -1) skipTrackToUfo(isPlayingTrack); };
  document.body.appendChild(trackSkipBtnEl);
}

function showTrackSkipButton(show) { if (trackSkipBtnEl) trackSkipBtnEl.style.display = show ? 'block' : 'none'; }
function keyToRhythmDir(e) {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') return 'up';
  if (e.code === 'ArrowDown' || e.code === 'KeyS') return 'down';
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') return 'left';
  if (e.code === 'ArrowRight' || e.code === 'KeyD') return 'right';
  return null;
}

function handleShopCanvasTap(px, py) {
  if (gameState !== 'SHOP' || isShopDialogueOpen || isTransitioning) return;
  for (const box of shopPropHitboxes) {
    if (px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h) { buyShopItem(box.item); break; }
  }
}
function mousePressed() { handleShopCanvasTap(mouseX, mouseY); }
function touchStarted() {
  if (touches && touches.length > 0) handleShopCanvasTap(touches[0].x, touches[0].y);
}
function windowResized() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  pixelDensity(dpr);
  resizeCanvas(windowWidth, windowHeight);
}

// ===== 音遊雪地透視街景＋懲罰切換 snow.png & guitar.png 3 秒 =====
function initRhythmScenery() {
  const layer = document.getElementById('rhythm-scenery-layer');
  if (!layer) return;
  layer.innerHTML = '';
  const specs = [
    { side: -1, kind: 'tree',  prog: 0.08, speed: 0.34, size: 78 },
    { side:  1, kind: 'tree',  prog: 0.24, speed: 0.34, size: 78 },
    { side: -1, kind: 'house', prog: 0.42, speed: 0.36, size: 112 },
    { side:  1, kind: 'house', prog: 0.61, speed: 0.36, size: 112 },
    { side: -1, kind: 'tree',  prog: 0.78, speed: 0.34, size: 78 },
    { side:  1, kind: 'tree',  prog: 0.92, speed: 0.34, size: 78 }
  ];
  rhythmSceneryItems = specs.map((sp) => {
    const img = document.createElement('img');
    img.className = 'rhythm-scenery-prop';
    img.src = sp.kind === 'house' ? 'assets/house.png' : 'assets/tree.png';
    img.style.width = `${sp.size}px`;
    img.style.height = `${sp.size}px`;
    img.style.objectFit = 'contain';
    layer.appendChild(img);
    return { ...sp, el: img };
  });
  updateRhythmScenery(0, false);
}

function updateRhythmScenery(dt, isPenalty) {
  if (!rhythmSceneryItems.length) return;
  const stage = document.getElementById('rhythm-snow-stage');
  const stageW = stage ? stage.clientWidth || window.innerWidth : window.innerWidth;
  const stageH = stage ? stage.clientHeight || window.innerHeight : window.innerHeight;
  const horizonY = stageH * 0.51;
  const groundBottomY = stageH * 0.96;
  const speedMul = isPenalty ? 1.55 : 1.0;

  for (const item of rhythmSceneryItems) {
    item.prog += item.speed * speedMul * dt;
    if (item.prog > 1.08) {
      item.prog -= 1.08;
      item.kind = item.kind === 'tree' ? 'house' : 'tree';
      item.el.src = item.kind === 'house' ? 'assets/house.png' : 'assets/tree.png';
    }
    const p = Math.max(0, item.prog);
    const depth = Math.pow(p, 1.45);
    const y = horizonY + (groundBottomY - horizonY) * depth;
    const laneSpread = stageW * (0.14 + depth * 0.36);
    const x = stageW * 0.5 + item.side * laneSpread;
    const scale = 0.24 + depth * 1.15;
    const opacity = Math.min(1, p * 2.4) * (p > 0.95 ? Math.max(0, (1.08 - p) / 0.13) : 1);
    item.el.style.opacity = opacity.toFixed(2);
    item.el.style.transform = `translate3d(${(x - item.el.offsetWidth / 2).toFixed(1)}px, ${(y - item.el.offsetHeight).toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
  }
}

function setRhythmMonsterSprite(imgEl, preferredKey = 'guitar') {
  if (!imgEl) return;
  const candidates = preferredKey === 'guitar_plain'
    ? ['assets/guitar.png', 'assets/guitar1.png']
    : preferredKey === 'piano'
      ? ['assets/piano.png', 'assets/piano1.png', 'assets/guitar1.png']
      : ['assets/guitar_run.png', 'assets/guitar1.png', 'assets/piano.png'];
  let idx = 0;
  const tryNext = () => {
    if (idx >= candidates.length) { imgEl.onerror = null; return; }
    imgEl.onerror = tryNext;
    imgEl.src = candidates[idx++];
  };
  tryNext();
}

function applyPenaltySpritesFor3Seconds() {
  clearTimeout(rhythmPenaltySpriteTimer);
  const runnerImg = document.getElementById('rhythm-runner-img');
  const monImg = document.getElementById('rhythm-monster-img');
  if (runnerImg) {
    runnerImg.onerror = null;
    runnerImg.src = 'assets/snow.png';
  }
  if (monImg) {
    delete monImg.dataset.inited;
    setRhythmMonsterSprite(monImg, 'guitar_plain');
  }
  rhythmPenaltySpriteTimer = setTimeout(() => {
    restoreRhythmSpritesAfterPenalty();
  }, 3000);
}

function restoreRhythmSpritesAfterPenalty() {
  clearTimeout(rhythmPenaltySpriteTimer);
  rhythmPenaltySpriteTimer = null;
  const runnerImg = document.getElementById('rhythm-runner-img');
  const monImg = document.getElementById('rhythm-monster-img');
  if (runnerImg) {
    runnerImg.src = 'assets/girl_run.png';
    runnerImg.onerror = () => { runnerImg.onerror = null; runnerImg.src = 'assets/girl_walk.png'; };
  }
  if (monImg) {
    delete monImg.dataset.inited;
    const key = rhythmSession ? rhythmSession.monsterKey : 'guitar';
    setRhythmMonsterSprite(monImg, key || 'guitar');
  }
}

function triggerRhythmSkillVisual(durationMs = 650) {
  if (!rhythmSession) return;
  rhythmSession.skillFxUntil = millis() + durationMs;
  const stage = document.getElementById('rhythm-snow-stage');
  const runnerImg = document.getElementById('rhythm-runner-img');
  const isPenalty = rhythmSession.effectType === 'PENALTY' && millis() < rhythmSession.effectEndMs;
  if (stage) stage.classList.add('skill-active');
  if (runnerImg && !isPenalty) {
    runnerImg.src = 'assets/girl_run.png';
    runnerImg.onerror = () => { runnerImg.onerror = null; runnerImg.src = 'assets/girl_walk.png'; };
  }
  clearTimeout(rhythmGuitarFxTimer);
  rhythmGuitarFxTimer = setTimeout(() => {
    if (stage) stage.classList.remove('skill-active');
  }, durationMs);
}

function adjustRhythmChase(delta, pushSkillFx = false) {
  const s = rhythmSession;
  if (!s) return;
  s.chaseDistance = Math.max(4, Math.min(92, (s.chaseDistance ?? 68) + delta));
  if (pushSkillFx) triggerRhythmSkillVisual(450);
  syncRhythmChaseVisual();
}

function syncRhythmChaseVisual() {
  const s = rhythmSession;
  if (!s) return;
  const wrap = document.getElementById('rhythm-monster-wrap');
  const meter = document.getElementById('rhythm-chase-meter');
  const monImg = document.getElementById('rhythm-monster-img');
  const runnerWrap = document.getElementById('rhythm-runner-wrap');
  if (!wrap || !meter) return;

  const dist = s.chaseDistance ?? 68;
  const closeness = 1 - Math.max(0, Math.min(1, dist / 100));
  const bottomPct = 34 - closeness * 11;
  const scale = 0.78 + closeness * 0.28;
  wrap.style.bottom = `${bottomPct}%`;
  wrap.style.transform = `translateX(-50%) scale(${scale.toFixed(2)})`;
  wrap.classList.toggle('chasing-close', dist <= 28);

  if (runnerWrap) {
    const isSkill = s.skillFxUntil && millis() < s.skillFxUntil;
    const rScale = isSkill ? 1.13 : 1.05;
    runnerWrap.style.transform = `translateX(-50%) scale(${rScale})`;
  }

  if (dist <= 22) meter.innerText = '⚠️ 妖怪快追上了！';
  else if (dist <= 52) meter.innerText = '追擊中：偏近';
  else meter.innerText = '追擊距離：安全';

  if (monImg && !monImg.dataset.inited) {
    monImg.dataset.inited = '1';
    setRhythmMonsterSprite(monImg, s.monsterKey || 'guitar');
  }
}

function createRhythmOverlay() {
  if (rhythmOverlayEl) return;
  rhythmOverlayEl = document.createElement('div');
  rhythmOverlayEl.id = 'rhythm-level-overlay';
  rhythmOverlayEl.style.cssText = `position:fixed;inset:0;height:100dvh;z-index:45;display:none;flex-direction:column;justify-content:space-between;background:#0e182e;color:#fff8f0;user-select:none;overflow:hidden;`;
  rhythmOverlayEl.innerHTML = `
    <div id="rhythm-snow-stage">
      <div class="snow-ground-scroll"></div>
      <div id="rhythm-scenery-layer" class="rhythm-scenery-layer"></div>
      <div id="rhythm-runner-wrap">
        <img id="rhythm-runner-img" src="assets/girl_run.png" alt="雪地奔跑主角" />
      </div>
      <div id="rhythm-monster-wrap">
        <div id="rhythm-chase-meter">追擊距離：安全</div>
        <img id="rhythm-monster-img" src="assets/guitar_run.png" alt="追擊妖怪" />
      </div>
    </div>
    <div style="position:relative;z-index:5;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(12,16,32,0.85);border-bottom:2px solid rgba(189,224,254,0.35);">
      <div>
        <div id="rhythm-title" style="font-size:1.05rem;font-weight:900;color:#ffe08a;">第一關 鋼琴花園</div>
        <div id="rhythm-status-badge" style="font-size:0.8rem;color:#bde0fe;margin-top:2px;">雪地透視街景 × 妖怪追擊 × 鋼琴塊節奏</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:800;font-size:0.88rem;">
        <div id="rhythm-score">分數：0</div>
        <div id="rhythm-quiz-prog">問答：0 / 3</div>
        <div id="rhythm-inspiration">✦ 靈感：0</div>
        <button id="rhythm-exit-btn" style="cursor:pointer;padding:6px 12px;border-radius:999px;border:1.5px solid #f2b5d4;background:rgba(36,18,59,0.92);color:#fff;font-weight:700;">返回地圖</button>
      </div>
    </div>
    <div id="rhythm-stage-wrap" style="position:relative;z-index:3;flex:1;min-height:0;display:flex;justify-content:center;align-items:stretch;overflow:hidden;padding:8px 12px 4px;">
      <div id="rhythm-lanes" style="position:relative;width:min(96vw,520px);height:100%;background:rgba(12,17,36,0.68);border:2px solid rgba(189,224,254,0.55);border-radius:18px;overflow:hidden;backdrop-filter:blur(2px);">
        <div style="position:absolute;left:0;right:0;bottom:22px;height:6px;background:linear-gradient(90deg,#ffe08a,#ff8fab,#bde0fe);z-index:4;"></div>
      </div>
      <div id="rhythm-penalty-badge">
        <img src="assets/snow.png" alt="懲罰雪花" />
        <span id="rhythm-penalty-text">懲罰 3 秒（1.5× 追趕）</span>
      </div>
      <div id="rhythm-intro-modal" style="display:none;position:absolute;inset:0;z-index:20;background:rgba(8,12,26,0.88);align-items:center;justify-content:center;padding:16px;">
        <div style="width:min(94vw,480px);background:#1b2242;border:3px solid #ffe08a;border-radius:22px;padding:24px;text-align:center;">
          <div style="font-size:1.35rem;font-weight:900;color:#ffe08a;margin-bottom:10px;">🎵 操作說明</div>
          <p style="margin:0 0 20px;line-height:1.8;">在雪地奔跑躲避妖怪追擊時，使用下方按鍵或 <b>← ↓ ↑ →</b> 接音符，途中穿插 <b>3 題音樂問答</b>。</p>
          <button id="rhythm-start-btn" style="cursor:pointer;padding:12px 36px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a 0%,#ff8fab 100%);color:#161d36;font-size:1.1rem;font-weight:900;">START</button>
        </div>
      </div>
      <div id="rhythm-effect-banner" style="display:none;position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:11;padding:8px 20px;border-radius:999px;background:rgba(14,18,36,0.92);border:2px solid #ffe08a;color:#ffe08a;font-weight:900;"></div>
      <div id="rhythm-countdown-box" style="display:none;position:absolute;inset:0;z-index:12;background:rgba(9,12,26,0.65);align-items:center;justify-content:center;flex-direction:column;">
        <div id="rhythm-countdown-label" style="font-size:1.1rem;color:#ffe08a;font-weight:800;">準備回到雪地音遊！</div>
        <div id="rhythm-countdown-num" style="font-size:4rem;font-weight:900;">3</div>
      </div>
      <div id="rhythm-quiz-modal" style="display:none;position:absolute;inset:0;z-index:15;background:rgba(8,11,24,0.88);align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="width:min(95vw,560px);max-height:85dvh;overflow-y:auto;background:#1b2242;border:3px solid #ffe08a;border-radius:20px;padding:18px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
            <span id="rhythm-quiz-tag" style="background:#ffe08a;color:#1b2242;font-weight:900;padding:4px 12px;border-radius:999px;">音樂問答 1/3</span>
            <span id="rhythm-quiz-timer" style="font-size:1.2rem;font-weight:900;color:#ff8fab;">20s</span>
          </div>
          <div id="rhythm-quiz-question" style="font-size:1.08rem;font-weight:800;margin-bottom:12px;"></div>
          <div id="rhythm-quiz-hint" style="display:none;margin-bottom:10px;padding:8px 12px;border-radius:10px;background:rgba(189,224,254,0.16);color:#bde0fe;"></div>
          <div id="rhythm-quiz-options" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;"></div>
          <div id="rhythm-quiz-items" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
        </div>
      </div>
      <div id="rhythm-result-modal" style="display:none;position:absolute;inset:0;z-index:18;background:rgba(9,12,26,0.9);align-items:center;justify-content:center;padding:16px;">
        <div style="width:min(92vw,420px);background:#1b2242;border:3px solid #bde0fe;border-radius:20px;padding:24px;text-align:center;">
          <div style="font-size:1.45rem;font-weight:900;color:#ffe08a;margin-bottom:8px;">🎵 關卡完成！</div>
          <div id="rhythm-result-summary" style="font-size:1.05rem;line-height:1.7;margin-bottom:18px;"></div>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button id="rhythm-retry-btn" style="cursor:pointer;padding:10px 18px;border-radius:999px;border:none;background:#ffe08a;color:#1b2242;font-weight:900;">再玩一次</button>
            <button id="rhythm-finish-btn" style="cursor:pointer;padding:10px 18px;border-radius:999px;border:2px solid #bde0fe;background:transparent;color:#fff;font-weight:800;">回雪地地圖</button>
          </div>
        </div>
      </div>
    </div>
    <div style="position:relative;z-index:5;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:8px 14px calc(14px + env(safe-area-inset-bottom));background:rgba(10,13,26,0.92);">
      <button class="rhythm-pad-btn" data-dir="left" style="height:62px;border-radius:16px;border:2px solid #bde0fe;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">←</button>
      <button class="rhythm-pad-btn" data-dir="down" style="height:62px;border-radius:16px;border:2px solid #ffd6e4;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">↓</button>
      <button class="rhythm-pad-btn" data-dir="up" style="height:62px;border-radius:16px;border:2px solid #ffe08a;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">↑</button>
      <button class="rhythm-pad-btn" data-dir="right" style="height:62px;border-radius:16px;border:2px solid #cdb4db;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">→</button>
    </div>
  `;
  document.body.appendChild(rhythmOverlayEl);

  const lanesEl = document.getElementById('rhythm-lanes');
  RHYTHM_DIRS.forEach((dir, i) => {
    const col = document.createElement('div');
    col.style.cssText = `position:absolute;top:0;bottom:0;left:${i * 25}%;width:25%;border-right:${i < 3 ? '1px solid rgba(255,255,255,0.12)' : 'none'};display:flex;align-items:flex-end;justify-content:center;padding-bottom:30px;pointer-events:none;`;
    col.innerHTML = `<span id="lane-target-${dir}" style="width:58px;height:48px;border-radius:12px;border:2px solid rgba(255,224,138,0.85);background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;font-size:1.45rem;font-weight:900;color:#ffe08a;">${RHYTHM_DIR_LABELS[dir]}</span>`;
    lanesEl.appendChild(col);
  });

  document.getElementById('rhythm-start-btn').onclick = confirmRhythmStart;
  document.getElementById('rhythm-exit-btn').onclick = returnToMap;
  document.getElementById('rhythm-retry-btn').onclick = () => startLevelRhythmGame(rhythmSession ? rhythmSession.trackIndex : 0);
  document.getElementById('rhythm-finish-btn').onclick = returnToMap;
  document.querySelectorAll('.rhythm-pad-btn').forEach(btn => {
    const dir = btn.dataset.dir;
    const trigger = (e) => {
      e.preventDefault();
      unlockAndPlayAudio();
      if (gameState === 'LEVEL_PAGE' && rhythmSession && rhythmSession.phase === 'PLAYING') handleRhythmHit(dir);
    };
    btn.addEventListener('pointerdown', trigger, { passive: false });
  });
}

function confirmRhythmStart() {
  const s = rhythmSession;
  if (!s || s.phase !== 'INTRO') return;
  unlockAndPlayAudio();
  document.getElementById('rhythm-intro-modal').style.display = 'none';
  s.phase = 'PLAYING'; s.lastQuizPlayedMs = millis();
  startRhythmBackingTrack(s.trackIndex);
  rhythmLastFrameMs = performance.now();
  if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  rhythmRafId = requestAnimationFrame(rhythmLoop);
}

function startLevelRhythmGame(trackIndex) {
  showTrackSkipButton(false); stopCurrentTrack(); stopBgmLoop(); stopRhythmBackingTrack();
  restoreRhythmSpritesAfterPenalty();
  if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  createRhythmOverlay();
  initRhythmScenery();

  const st = staves[trackIndex] || staves[0];
  const playableSource = st.notes.filter(n => n.m > 0);
  const totalNotes = Math.max(18, Math.min(26, playableSource.length * 2 || 18));
  const quizTriggers = [4, 10, 15];
  const bank = [...(LEVEL_QUIZ_BANK[trackIndex] || LEVEL_QUIZ_BANK[0])].sort(() => Math.random() - 0.5);
  const questions = bank.slice(0, 3);

  const notes = [];
  let accumY = -80;
  for (let i = 0; i < totalNotes; i++) {
    const src = playableSource[i % playableSource.length] || { m: 60, d: 0.3 };
    notes.push({ index: i, dir: RHYTHM_DIRS[i % 4], midi: src.m, dur: src.d || 0.26, y: accumY, hit: false, missed: false, quizAfter: quizTriggers.includes(i), quizTriggered: false });
    accumY -= 190;
  }

  rhythmSession = {
    trackIndex, title: st.title, oscType: st.oscType || 'triangle', notes,
    score: 0, inspirationEarned: 0, quizIndex: 0, questions, phase: 'INTRO',
    baseSpeed: isMobileViewport() ? 290 : 340,
    lastQuizPlayedMs: -999999, minQuizGapMs: 3600,
    pendingEffect: 'NONE', pendingIsTimeout: false, effectType: 'NONE', effectEndMs: 0,
    quizEndMs: 0, quizTimerId: null, countdownTimerId: null, musicStandUsed: false, eliminatedOpts: [],
    chaseDistance: 68, skillFxUntil: 0, monsterKey: 'guitar'
  };

  const monImg = document.getElementById('rhythm-monster-img');
  if (monImg) { delete monImg.dataset.inited; setRhythmMonsterSprite(monImg, 'guitar'); }

  document.getElementById('rhythm-title').innerText = `${st.title}（鋼琴塊 ${totalNotes} 鍵＋3 題問答）`;
  document.getElementById('rhythm-intro-modal').style.display = 'flex';
  document.getElementById('rhythm-quiz-modal').style.display = 'none';
  document.getElementById('rhythm-countdown-box').style.display = 'none';
  document.getElementById('rhythm-effect-banner').style.display = 'none';
  document.getElementById('rhythm-result-modal').style.display = 'none';
  rhythmOverlayEl.style.display = 'flex';
  renderRhythmNotes(); syncRhythmHud();
}

function startRhythmBackingTrack(trackIndex) {
  stopRhythmBackingTrack();
  const st = staves[trackIndex] || staves[0];
  if (!st || musicVolume <= 0) return;
  const scheduleLoop = () => {
    if (!rhythmSession || rhythmSession.phase === 'DONE') return;
    let offsetMs = 200;
    st.notes.forEach(n => {
      const durMs = Math.max(120, (n.d || 0.3) * 1000);
      if (n.m > 0) {
        const t = setTimeout(() => { if (rhythmSession && rhythmSession.phase === 'PLAYING') playMidiTone(n.m, Math.min((n.d || 0.3) * 0.85, 0.42), st.oscType || 'triangle', 0.22); }, offsetMs);
        rhythmBgNoteTimers.push(t);
      }
      offsetMs += durMs;
    });
    rhythmBgLoopTimer = setTimeout(scheduleLoop, offsetMs + 250);
  };
  scheduleLoop();
}

function stopRhythmBackingTrack() { clearTimeout(rhythmBgLoopTimer); rhythmBgLoopTimer = null; rhythmBgNoteTimers.forEach(t => clearTimeout(t)); rhythmBgNoteTimers = []; }
function canTriggerQuizNow(s) { return s && s.quizIndex < s.questions.length && (millis() - s.lastQuizPlayedMs) >= s.minQuizGapMs; }
function tryTriggerNoteQuiz(n) {
  const s = rhythmSession;
  if (!s || !n || !n.quizAfter || n.quizTriggered || !canTriggerQuizNow(s)) return false;
  n.quizTriggered = true; s.lastQuizPlayedMs = millis(); openRhythmQuiz(); return true;
}

function rhythmLoop(now) {
  if (gameState !== 'LEVEL_PAGE' || !rhythmSession) return;
  const dt = Math.min((now - rhythmLastFrameMs) / 1000, 0.05);
  rhythmLastFrameMs = now;
  const isPenalty = rhythmSession.effectType === 'PENALTY' && millis() < rhythmSession.effectEndMs;
  if (rhythmSession.phase === 'PLAYING') {
    updateRhythmNotes(dt);
    updateRhythmScenery(dt, isPenalty);
  }
  renderRhythmNotes(); syncRhythmHud();
  if (rhythmSession.phase !== 'DONE') rhythmRafId = requestAnimationFrame(rhythmLoop);
}

function updateRhythmNotes(dt) {
  const s = rhythmSession;
  const hitY = document.getElementById('rhythm-lanes').clientHeight - 54;
  const isPenalty = s.effectType === 'PENALTY' && millis() < s.effectEndMs;
  const curSpeed = s.baseSpeed * (isPenalty ? 1.5 : 1.0);
  s.chaseDistance = Math.max(4, (s.chaseDistance ?? 68) - (isPenalty ? 6.5 : 2.2) * dt);
  for (const n of s.notes) {
    if (n.hit || n.missed) continue;
    n.y += curSpeed * dt;
    if (n.y > hitY + 62) { n.missed = true; adjustRhythmChase(-9, false); if (tryTriggerNoteQuiz(n)) return; }
  }
  if (s.notes.every(n => n.hit || n.missed)) finishRhythmLevel();
}

function handleRhythmHit(dir) {
  const s = rhythmSession;
  if (!s || s.phase !== 'PLAYING') return;
  const hitY = document.getElementById('rhythm-lanes').clientHeight - 54;
  let bestNote = null, bestDist = 118;
  for (const n of s.notes) {
    if (n.hit || n.missed || n.dir !== dir) continue;
    const d = Math.abs(n.y - hitY);
    if (d <= bestDist) { bestDist = d; bestNote = n; }
  }
  if (!bestNote) return;
  bestNote.hit = true;
  adjustRhythmChase(4.5, true);
  playMidiTone(bestNote.midi || RHYTHM_DIR_MIDI[dir], 0.14, 'triangle', 0.35);
  const pts = s.effectType === 'GOLDEN' ? 2 : 1;
  s.score += pts; s.inspirationEarned += pts; musicInspiration += pts;
  if (tryTriggerNoteQuiz(bestNote)) return;
  if (s.notes.every(n => n.hit || n.missed)) finishRhythmLevel();
}

function renderRhythmNotes() {
  const s = rhythmSession;
  const lanesEl = document.getElementById('rhythm-lanes');
  lanesEl.querySelectorAll('.rhythm-note-block').forEach(el => el.remove());
  for (const n of s.notes) {
    if (n.hit || n.missed) continue;
    const laneIdx = RHYTHM_DIRS.indexOf(n.dir);
    const el = document.createElement('div');
    el.className = 'rhythm-note-block';
    el.style.cssText = `position:absolute;left:calc(${laneIdx * 25}% + 5%);top:${n.y}px;width:15%;height:84px;border-radius:10px;background:${n.quizAfter ? 'linear-gradient(180deg,#ffe08a,#ff8fab)' : 'linear-gradient(180deg,#ffffff,#bde0fe)'};border:2px solid #0e182e;color:#121933;font-size:1.5rem;font-weight:900;display:flex;align-items:center;justify-content:center;pointer-events:none;`;
    el.innerText = RHYTHM_DIR_LABELS[n.dir];
    lanesEl.appendChild(el);
  }
}

function openRhythmQuiz() {
  const s = rhythmSession;
  if (!s || s.quizIndex >= s.questions.length) { finishRhythmLevel(); return; }
  s.phase = 'QUIZ'; s.eliminatedOpts = [];
  const qData = s.questions[s.quizIndex];
  document.getElementById('rhythm-quiz-tag').innerText = `音樂問答 ${s.quizIndex + 1} / 3`;
  document.getElementById('rhythm-quiz-question').innerText = qData.q;
  document.getElementById('rhythm-quiz-hint').style.display = 'none';
  const optsWrap = document.getElementById('rhythm-quiz-options');
  optsWrap.innerHTML = '';
  qData.opts.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'rhythm-opt-btn'; btn.dataset.optIdx = idx; btn.innerText = optText;
    btn.style.cssText = `cursor:pointer;padding:12px;border-radius:14px;border:2px solid #bde0fe;background:#26315e;color:#fff;font-weight:800;text-align:left;`;
    btn.onclick = () => submitRhythmQuizAnswer(idx === qData.ans);
    optsWrap.appendChild(btn);
  });
  renderRhythmShopItemButtons(qData);
  s.quizEndMs = millis() + 20000;
  document.getElementById('rhythm-quiz-modal').style.display = 'flex';
  clearInterval(s.quizTimerId);
  const tick = () => {
    const rem = Math.max(0, Math.ceil((s.quizEndMs - millis()) / 1000));
    document.getElementById('rhythm-quiz-timer').innerText = `${rem}s`;
    if (rem <= 0) { clearInterval(s.quizTimerId); submitRhythmQuizAnswer(false, true); }
  };
  tick(); s.quizTimerId = setInterval(tick, 200);
}

function renderRhythmShopItemButtons(qData) {
  const s = rhythmSession, wrap = document.getElementById('rhythm-quiz-items');
  wrap.innerHTML = '';
  const addBtn = (label, disabled, onClick) => {
    const b = document.createElement('button');
    b.innerText = label; b.disabled = disabled;
    b.style.cssText = `cursor:${disabled ? 'not-allowed' : 'pointer'};opacity:${disabled ? '0.45' : '1'};padding:6px 12px;border-radius:999px;border:1.5px solid #ffe08a;background:rgba(255,224,138,0.14);color:#ffe08a;font-weight:800;font-size:0.84rem;`;
    b.onclick = onClick; wrap.appendChild(b);
  };
  addBtn('節拍器（排除干擾）', !ownedShopItems.metronome, () => {
    const wrong = qData.opts.map((_, i) => i).filter(i => i !== qData.ans && !s.eliminatedOpts.includes(i));
    if (wrong.length) { s.eliminatedOpts.push(wrong[0]); const btn = wrap.parentElement.querySelector(`.rhythm-opt-btn[data-opt-idx="${wrong[0]}"]`); if (btn) { btn.disabled = true; btn.style.opacity = '0.25'; } triggerRhythmSkillVisual(650); }
  });
  addBtn('調音夾（提示＋5秒）', !ownedShopItems.tunerClip, () => {
    s.quizEndMs += 5000; const hintEl = document.getElementById('rhythm-quiz-hint'); hintEl.innerText = `💡 提示：${qData.hint}`; hintEl.style.display = 'block'; triggerRhythmSkillVisual(750);
  });
  addBtn(`魔法譜架（標示答案${s.musicStandUsed ? '・已用' : ''}）`, !ownedShopItems.musicStand || s.musicStandUsed, () => {
    s.musicStandUsed = true; const btn = wrap.parentElement.querySelector(`.rhythm-opt-btn[data-opt-idx="${qData.ans}"]`); if (btn) { btn.style.borderColor = '#72efdd'; btn.style.background = '#1f5c54'; } triggerRhythmSkillVisual(950);
  });
}

function submitRhythmQuizAnswer(isCorrect, isTimeout = false) {
  const s = rhythmSession;
  if (!s || s.phase !== 'QUIZ') return;
  clearInterval(s.quizTimerId); document.getElementById('rhythm-quiz-modal').style.display = 'none';
  s.quizIndex++; s.pendingEffect = isCorrect ? 'GOLDEN' : 'PENALTY'; s.pendingIsTimeout = isTimeout;
  if (isCorrect) { musicInspiration += 5; s.inspirationEarned += 5; adjustRhythmChase(18, true); playWebTone(1046, 0.22, 'triangle', 0.16 * sfxVolume); }
  else { adjustRhythmChase(-22, false); playWebTone(220, 0.28, 'sawtooth', 0.14 * sfxVolume); }
  startReturnCountdown();
}

function startReturnCountdown() {
  const s = rhythmSession; if (!s) return;
  s.phase = 'COUNTDOWN';
  const box = document.getElementById('rhythm-countdown-box'), labelEl = document.getElementById('rhythm-countdown-label'), numEl = document.getElementById('rhythm-countdown-num');
  const endAt = millis() + 3000; box.style.display = 'flex';
  const tick = () => {
    if (!rhythmSession || rhythmSession.phase !== 'COUNTDOWN') return;
    const remMs = Math.max(0, endAt - millis());
    labelEl.innerText = s.pendingEffect === 'PENALTY' ? '答錯了！倒數結束後懲罰 3 秒' : '答對了！倒數結束後獎勵 3 秒';
    numEl.innerText = Math.max(1, Math.ceil(remMs / 1000));
    if (remMs <= 0) {
      clearInterval(s.countdownTimerId); box.style.display = 'none';
      s.effectType = s.pendingEffect; s.effectEndMs = millis() + 3000; s.lastQuizPlayedMs = millis();
      const banner = document.getElementById('rhythm-effect-banner');
      if (s.effectType === 'GOLDEN') {
        banner.innerText = '🌟 黃金時刻 3 秒（分數 ×2）';
        banner.style.display = 'block';
        restoreRhythmSpritesAfterPenalty();
      } else {
        banner.style.display = 'none';
        applyPenaltySpritesFor3Seconds();
      }
      s.phase = 'PLAYING'; rhythmLastFrameMs = performance.now(); rhythmRafId = requestAnimationFrame(rhythmLoop);
    }
  };
  clearInterval(s.countdownTimerId); tick(); s.countdownTimerId = setInterval(tick, 150);
}

function finishRhythmLevel() {
  const s = rhythmSession; if (!s || s.phase === 'DONE') return;
  s.phase = 'DONE'; clearInterval(s.quizTimerId); clearInterval(s.countdownTimerId);
  restoreRhythmSpritesAfterPenalty();
  stopRhythmBackingTrack(); if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  document.getElementById('rhythm-result-summary').innerHTML = `總得分：<b>${s.score}</b> 分<br>獲得音樂靈感：<b>+${s.inspirationEarned}</b> 點（目前共 ${musicInspiration} 點）`;
  document.getElementById('rhythm-result-modal').style.display = 'flex';
}

function syncRhythmHud() {
  const s = rhythmSession; if (!s) return;
  document.getElementById('rhythm-score').innerText = `分數：${s.score}`;
  document.getElementById('rhythm-quiz-prog').innerText = `問答：${s.quizIndex} / 3`;
  document.getElementById('rhythm-inspiration').innerText = `✦ 靈感：${musicInspiration}`;

  const stage = document.getElementById('rhythm-snow-stage');
  const badge = document.getElementById('rhythm-penalty-badge');
  const banner = document.getElementById('rhythm-effect-banner');
  const isPenalty = s.effectType === 'PENALTY' && millis() < s.effectEndMs;
  if (stage) stage.classList.toggle('penalty-mode', isPenalty);
  if (badge) badge.style.display = isPenalty ? 'flex' : 'none';
  if (banner) {
    if (isPenalty) banner.style.display = 'none';
    else if (s.effectType !== 'NONE' && millis() >= s.effectEndMs) { s.effectType = 'NONE'; banner.style.display = 'none'; }
  }
  syncRhythmChaseVisual();
}

function initWorldProps() {
  trees = [{ x: 240, y: 420 }, { x: 220, y: 920 }, { x: 240, y: 1380 }, { x: 250, y: 1840 }, { x: 340, y: 260 }, { x: 960, y: 250 }, { x: 1420, y: 260 }, { x: 2040, y: 250 }, { x: 2540, y: 260 }, { x: 3060, y: 310 }];
  lamps = [{ x: 520, y: 600 }, { x: 1650, y: 600 }, { x: 2740, y: 600 }];
  benches = [{ x: 860, y: 440 }, { x: 1860, y: 440 }];
  const baseFairies = [
    { id: 0, x: 640, y: 500, key: 'piano', glow: '#ffc2d1', p: 0.2 },
    { id: 1, x: 1380, y: 510, key: 'guitar', glow: '#caf0f8', p: 1.1 },
    { id: 2, x: 2180, y: 520, key: 'trumpet', glow: '#ffe5b4', p: 2.0 },
    { id: 3, x: 820, y: 940, key: 'drumset', glow: '#e2c2ff', p: 0.7 }
  ];
  fairyInstruments = baseFairies.map(f => ({ ...f, homeX: f.x, homeY: f.y, vx: 30, vy: 20, moveTimer: 1.5 }));
}

function updateFairyMonsters(dt) {
  if (activeFairyTarget || isTransitioning) return;
  for (const fi of fairyInstruments) {
    fi.moveTimer -= dt;
    if (fi.moveTimer <= 0) { const a = Math.random() * Math.PI * 2; fi.vx = Math.cos(a) * 45; fi.vy = Math.sin(a) * 45; fi.moveTimer = 1.5 + Math.random() * 1.5; }
    fi.x = constrain(fi.x + fi.vx * dt, 240, WORLD_W - 240); fi.y = constrain(fi.y + fi.vy * dt, 240, WORLD_H - 240);
  }
}

function createFairyDialogueUI() {
  if (fairyDialogueEl) return;
  fairyDialogueEl = document.createElement('div');
  fairyDialogueEl.style.cssText = `position:fixed;inset:0;z-index:40;display:none;font-family:'Noto Sans TC',sans-serif;`;
  fairyDialogueEl.innerHTML = `
    <div style="position:fixed;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,900px);max-height:48dvh;background:rgba(20,28,54,0.96);border:3px solid #bde0fe;border-radius:22px;padding:20px 22px 18px;color:#f8fbff;">
      <div class="dialogue-avatar-frame" style="position:absolute;left:18px;bottom:calc(100% + 4px);width:160px;height:142px;pointer-events:none;">
        <img id="fairy-dlg-img" class="dialogue-bust-avatar" src="assets/piano.png" style="width:100%;height:100%;object-fit:contain;" />
      </div>
      <div id="fairy-dlg-speaker" style="color:#ffe08a;font-size:1.12rem;font-weight:900;margin-bottom:8px;">鋼琴妖怪</div>
      <div id="fairy-dlg-text" style="font-size:1.06rem;line-height:1.62;min-height:48px;margin-bottom:14px;"></div>
      <div style="display:flex;justify-content:space-between;gap:10px;">
        <button id="fairy-dlg-close" style="cursor:pointer;padding:8px 18px;border-radius:999px;border:1.5px solid #bde0fe;background:transparent;color:#bde0fe;font-weight:800;">離開</button>
        <button id="fairy-dlg-next" style="cursor:pointer;padding:8px 20px;border-radius:999px;border:none;background:#ffe08a;color:#162238;font-weight:900;">繼續</button>
      </div>
    </div>
  `;
  document.body.appendChild(fairyDialogueEl);
  document.getElementById('fairy-dlg-close').onclick = closeFairyDialogue;
  document.getElementById('fairy-dlg-next').onclick = advanceFairyDialogue;
}

function getTouchingFairyMonster() { for (const fi of fairyInstruments) if (Math.hypot(player.x - fi.x, player.y - fi.y) <= player.radius + 42) return fi; return null; }
function openFairyDialogue(fi) { touchDirs = { up: false, down: false, left: false, right: false }; activeFairyTarget = fi; fairyDialogueStep = 0; fairyDialogueEl.style.display = 'block'; renderFairyDialogue(); }
function advanceFairyDialogue() { fairyDialogueStep++; if (fairyDialogueStep >= 3) closeFairyDialogue(); else renderFairyDialogue(); }
function closeFairyDialogue() { activeFairyTarget = null; fairyDialogueStep = 0; fairyCooldownUntil = millis() + 1800; if (fairyDialogueEl) fairyDialogueEl.style.display = 'none'; }
function renderFairyDialogue() {
  if (!activeFairyTarget) return;
  const meta = FAIRY_MONSTER_META[activeFairyTarget.key];
  applyBustAvatar(document.getElementById('fairy-dlg-img'), [`assets/${fairyDialogueStep === 2 ? meta.altImg : meta.baseImg}.png`, 'assets/girl.png']);
  document.getElementById('fairy-dlg-speaker').innerText = fairyDialogueStep === 1 ? playerNickname : meta.name;
  document.getElementById('fairy-dlg-text').innerText = fairyDialogueStep === 1 ? '別小看我！' : meta.line;
}

function initSnowflakes() { snowflakes = Array.from({ length: 120 }, () => ({ x: Math.random() * 1920, y: Math.random() * 1080, r: 2 + Math.random() * 4, speedY: 35 + Math.random() * 50, drift: (Math.random() - 0.5) * 24, phase: Math.random() * Math.PI * 2, alpha: 150 + Math.random() * 90 })); }
function updateAndDrawSnow(dt, t) {
  noStroke();
  for (const flake of snowflakes) {
    flake.y += flake.speedY * dt; flake.x += (flake.drift + Math.sin(t * 1.4 + flake.phase) * 16) * dt;
    if (flake.y > height + 16) { flake.y = -12; flake.x = Math.random() * (width + 120) - 60; }
    fill(255, 255, 255, flake.alpha); ellipse(flake.x, flake.y, flake.r * 2, flake.r * 2);
  }
}

function createTransitionOverlay() { if (transitionEl) return; transitionEl = document.createElement('div'); transitionEl.style.cssText = `position:fixed;inset:0;background:#090612;opacity:0;pointer-events:none;z-index:60;transition:opacity 0.45s ease-in-out;`; document.body.appendChild(transitionEl); }
function fadeAndRun(callback) {
  if (isTransitioning || !transitionEl) return;
  isTransitioning = true; transitionEl.style.pointerEvents = 'auto'; transitionEl.style.opacity = '1';
  setTimeout(() => { callback(); setTimeout(() => { transitionEl.style.opacity = '0'; setTimeout(() => { transitionEl.style.pointerEvents = 'none'; isTransitioning = false; }, 460); }, 180); }, 460);
}
function createEPromptOverlay() { if (ePromptEl) return; ePromptEl = document.createElement('div'); ePromptEl.style.cssText = `position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(24,15,42,0.92);color:#ffe08a;border:2px solid #f2b5d4;border-radius:999px;padding:8px 20px;font-weight:700;z-index:26;pointer-events:none;display:none;white-space:nowrap;`; document.body.appendChild(ePromptEl); }

function createShopUI() {
  if (!shopExitBtnEl) { shopExitBtnEl = document.createElement('button'); shopExitBtnEl.innerText = '← 推門回到雪地'; shopExitBtnEl.style.cssText = `position:fixed;top:calc(14px + env(safe-area-inset-top));left:14px;z-index:28;display:none;cursor:pointer;padding:8px 16px;border-radius:999px;border:2px solid #f2b5d4;background:rgba(34,20,56,0.92);color:#fff3e6;font-weight:700;`; shopExitBtnEl.onclick = exitMagicShop; document.body.appendChild(shopExitBtnEl); }
  if (!shopHudEl) { shopHudEl = document.createElement('div'); shopHudEl.style.cssText = `position:fixed;top:calc(62px + env(safe-area-inset-top));right:14px;z-index:28;display:none;pointer-events:none;padding:8px 16px;border-radius:999px;border:2px solid #f2b5d4;background:rgba(24,15,42,0.92);color:#ffe08a;font-weight:800;`; document.body.appendChild(shopHudEl); }
  if (!shopToastEl) { shopToastEl = document.createElement('div'); shopToastEl.style.cssText = `position:fixed;left:50%;top:114px;transform:translateX(-50%);z-index:65;display:none;pointer-events:none;padding:8px 22px;border-radius:999px;background:linear-gradient(90deg,#ffe08a,#f2b5d4);color:#24123b;font-weight:800;`; document.body.appendChild(shopToastEl); }
  if (!shopDialogueEl) {
    shopDialogueEl = document.createElement('div'); shopDialogueEl.style.cssText = `position:fixed;inset:0;z-index:35;display:none;font-family:'Noto Sans TC',sans-serif;`;
    shopDialogueEl.innerHTML = `
      <div style="position:fixed;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,980px);max-height:48dvh;background:rgba(31,41,55,0.98);border:3px solid #f2b5d4;border-radius:18px;padding:18px 22px 16px;color:#f9fafb;">
        <div class="dialogue-avatar-frame" style="position:absolute;left:18px;bottom:calc(100% + 4px);width:160px;height:142px;pointer-events:none;">
          <img id="shop-dlg-avatar" class="dialogue-bust-avatar" src="assets/bust_keeper.png" style="width:100%;height:100%;object-fit:contain;" />
        </div>
        <div id="shop-dlg-speaker" style="color:#ffe38e;font-size:1.15rem;font-weight:900;margin-bottom:8px;">魔法樂器行老闆</div>
        <div id="shop-dlg-text" style="font-size:1.06rem;line-height:1.65;min-height:52px;margin-bottom:14px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button id="shop-dlg-prev" style="cursor:pointer;padding:8px 16px;border-radius:999px;border:1.5px solid #f2b5d4;background:transparent;color:#fff;font-weight:800;">上一句</button>
          <button id="shop-dlg-next" style="cursor:pointer;padding:8px 22px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a,#f2b5d4);color:#1f2937;font-weight:900;">下一句</button>
        </div>
      </div>
    `;
    document.body.appendChild(shopDialogueEl);
    document.getElementById('shop-dlg-prev').onclick = prevShopDialogue;
    document.getElementById('shop-dlg-next').onclick = nextShopDialogue;
  }
}

function showShopToast(msg) { if (!shopToastEl) return; shopToastEl.innerText = msg; shopToastEl.style.display = 'block'; clearTimeout(shopToastTimer); shopToastTimer = setTimeout(() => { shopToastEl.style.display = 'none'; }, 2400); }
function syncShopHud() { if (shopHudEl) shopHudEl.innerText = `✦ 音樂靈感：${musicInspiration}`; }
function isNearShopDoor() { const p = MAGIC_SHOP_CONFIG.pos; return Math.hypot(player.x - p.doorX, player.y - p.doorY) < 95; }
function enterMagicShop() { savedMapPos = { x: player.x, y: player.y }; showTrackSkipButton(false); fadeAndRun(() => { gameState = 'SHOP'; isShopDialogueOpen = false; document.getElementById('mobile-controls').classList.add('hidden'); document.getElementById('key-hints').classList.add('hidden'); shopExitBtnEl.style.display = 'block'; shopHudEl.style.display = 'block'; syncShopHud(); }); }
function exitMagicShop() { closeShopDialogue(); fadeAndRun(() => { gameState = 'PLAY'; player.x = savedMapPos.x; player.y = savedMapPos.y + 18; document.getElementById('mobile-controls').classList.remove('hidden'); document.getElementById('key-hints').classList.remove('hidden'); shopExitBtnEl.style.display = 'none'; shopHudEl.style.display = 'none'; startBgmLoop(); }); }
function getActiveShopDialogues() { return (shopDialogueMode === 'PURCHASE' && shopPurchaseItemId) ? (MAGIC_SHOP_CONFIG.purchaseDialogues[shopPurchaseItemId] || MAGIC_SHOP_CONFIG.dialogues) : MAGIC_SHOP_CONFIG.dialogues; }
function openShopDialogue() { isShopDialogueOpen = true; shopDialogueMode = 'WELCOME'; shopDialogueIndex = 0; shopDialogueEl.style.display = 'block'; renderShopDialogue(); }
function openShopPurchaseDialogue(id) { isShopDialogueOpen = true; shopDialogueMode = 'PURCHASE'; shopPurchaseItemId = id; shopDialogueIndex = 0; shopDialogueEl.style.display = 'block'; renderShopDialogue(); }
function closeShopDialogue() { isShopDialogueOpen = false; shopDialogueMode = 'WELCOME'; shopPurchaseItemId = null; shopDialogueEl.style.display = 'none'; }
function prevShopDialogue() { if (shopDialogueIndex > 0) { shopDialogueIndex--; renderShopDialogue(); } }
function nextShopDialogue() { const list = getActiveShopDialogues(); if (shopDialogueIndex < list.length - 1) { shopDialogueIndex++; renderShopDialogue(); } else closeShopDialogue(); }
function renderShopDialogue() {
  const list = getActiveShopDialogues(), d = list[shopDialogueIndex];
  applyBustAvatar(document.getElementById('shop-dlg-avatar'), d.who === 'hero' ? [INTRO_ASSET_PATHS.bustHero] : [INTRO_ASSET_PATHS.bustKeeper]);
  document.getElementById('shop-dlg-speaker').innerText = d.who === 'hero' ? playerNickname : d.speaker;
  document.getElementById('shop-dlg-text').innerText = d.text;
  document.getElementById('shop-dlg-prev').style.display = shopDialogueIndex > 0 ? 'inline-block' : 'none';
  document.getElementById('shop-dlg-next').innerText = shopDialogueIndex === list.length - 1 ? '結束' : '下一句';
}
function buyShopItem(item) {
  if (ownedShopItems[item.id]) { showShopToast(`已擁有「${item.name}」`); return; }
  if (musicInspiration < item.cost) { showShopToast(`音樂靈感不足（需要 ${item.cost} 點）`); return; }
  musicInspiration -= item.cost; ownedShopItems[item.id] = true; syncShopHud();
  showShopToast(`解鎖「${item.name}」！`); openShopPurchaseDialogue(item.id);
}

function draw() {
  if (document.body) document.body.classList.toggle('title-mode', gameState === 'TITLE');
  const dt = Math.min(deltaTime / 1000, 0.05), t = millis() / 1000;
  if (gameState === 'TITLE' || gameState === 'CHAR_SELECT') { drawTitleBackdrop(t); updateAndDrawSnow(dt, t); return; }
  if (gameState === 'INTRO_STORY') { drawIntroSnowScene(dt, t); return; }
  if (gameState === 'INTRO_TOUR') { drawIntroTourScene(dt, t); return; }
  if (gameState === 'SHOP') { drawShopFirstPerson(); return; }
  if (gameState !== 'PLAY' && gameState !== 'RIDING') { clear(); return; }

  if (gameState === 'PLAY' && !activeFairyTarget) {
    updatePlayer(dt); updateFairyMonsters(dt);
    if (isPlayingTrack === -1 && !isTransitioning && millis() > fairyCooldownUntil) {
      const hitFairy = getTouchingFairyMonster();
      if (hitFairy) openFairyDialogue(hitFairy);
    }
  }

  const camX = player.x - width / 2, camY = player.y - height / 2;
  background('#2b5b84'); push(); translate(-camX, -camY);
  drawWinterSeaAndSnowIsland(t); drawDock(); drawFountainPlaza(t); drawStavesAndNotes(t); drawUfos(t);
  drawMagicShop(MAGIC_SHOP_CONFIG.pos.x, MAGIC_SHOP_CONFIG.pos.y);
  trees.forEach(tr => drawPixelTree(tr.x, tr.y));
  fairyInstruments.forEach(fi => drawFairyMonster(fi, t));
  drawPlayer(t); pop(); updateAndDrawSnow(dt, t);

  if (ePromptEl) {
    if (gameState === 'PLAY' && isPlayingTrack === -1 && !isTransitioning && !activeFairyTarget) {
      if (isNearShopDoor()) { ePromptEl.style.display = 'block'; ePromptEl.innerText = '✨ 點擊/按 E 進入魔法樂器行'; }
      else { const nearIdx = getNearestNoteBoxIndex(); if (nearIdx !== -1) { ePromptEl.style.display = 'block'; ePromptEl.innerText = `🎵 點擊/按 E 播放：${staves[nearIdx].title}`; } else ePromptEl.style.display = 'none'; }
    } else ePromptEl.style.display = 'none';
  }
}

function drawFairyMonster(fi, t) { const fy = fi.y + Math.sin(t * 2.6 + fi.p) * 11, img = fairyImgs[FAIRY_MONSTER_META[fi.key].baseImg]; if (img && img.width > 0) { push(); translate(fi.x, fy - 12); imageMode(CENTER); image(img, 0, 0, 96, 96); pop(); } }
function drawShopFirstPerson() {
  const t = millis() / 1000, counterTopY = height * 0.56;
  background('#24143e'); fill('#5c3824'); rect(0, counterTopY, width, height - counterTopY);
  const itemS = constrain(width / 1200, 0.72, 1.15), propY = counterTopY + (height - counterTopY) * 0.36, xs = [width * 0.22, width * 0.50, width * 0.78];
  shopPropHitboxes = [];
  MAGIC_SHOP_CONFIG.items.forEach((item, idx) => {
    const px = xs[idx]; fill('#ffe08a'); ellipse(px, propY + Math.sin(t * 3 + idx) * 4, 70 * itemS, 70 * itemS);
    fill(20, 12, 38, 225); stroke('#f2b5d4'); strokeWeight(2); rect(px - 68, propY + 46, 136, 28, 999);
    noStroke(); fill('#ffe08a'); textAlign(CENTER, CENTER); textSize(12); text(`${item.name} · ${ownedShopItems[item.id] ? '已擁有' : item.cost + ' 靈感'}`, px, propY + 60);
    shopPropHitboxes.push({ x: px - 68 * itemS, y: propY - 60 * itemS, w: 136 * itemS, h: 140 * itemS, item });
  });
}
function drawMagicShop(sx, sy) { fill('#1f3a5f'); rect(sx, sy + 52, 240, 122, 8); fill('#3d2c8d'); rect(sx - 18, sy, 276, 62, 12); fill('#f4c95d'); textAlign(CENTER, CENTER); textSize(19); text('✨ 魔法樂器行 ✨', sx + 120, sy + 28); }
function drawWinterSeaAndSnowIsland() { noStroke(); fill('#2b5b84'); rect(-TILE * 4, -TILE * 4, WORLD_W + TILE * 8, WORLD_H + TILE * 8); fill('#eef7ff'); rect(116, 116, WORLD_W - 232, WORLD_H - 232, 30); }
function drawDock() { fill('#7f6a78'); rect(1620, WORLD_H - 170, 160, 260); }
function drawFountainPlaza() { fill('#dceaf5'); rect(1010, 330, 260, 140, 18); }
function drawStavesAndNotes() {
  staves.forEach(st => {
    fill(st.pathColor); stroke('#b8d4e8'); strokeWeight(3); rect(STAFF_LEFT - 170, st.y - 78, (UFO_X - STAFF_LEFT) + 270, 156, 14);
    stroke('#4a607a'); strokeWeight(4); for (let l = -2; l <= 2; l++) line(STAFF_LEFT, st.y + l * 22, STAFF_RIGHT, st.y + l * 22);
    noStroke(); fill('#3b2c35'); textAlign(CENTER, CENTER); textSize(16); text(st.title, BOX_X, st.y - 46); fill(st.color); rect(BOX_X - 38, st.y - 30, 76, 60, 10);
  });
}
function drawUfos(t) {
  staves.forEach((st, idx) => {
    let ux = UFO_X, uy = st.y + Math.sin(t * 3 + idx) * 8;
    if (gameState === 'RIDING' && ridingTrack === idx) { const prog = constrain((millis() - rideStartTime) / rideDurationMs, 0, 1); ux = UFO_X + prog * prog * 260; uy = st.y - prog * prog * 360; player.x = ux; player.y = uy - 12; if (prog >= 1) openLevelPage(idx); }
    fill('#ffe066'); rect(ux - 54, uy + 8, 108, 14, 6);
  });
}
function drawPixelTree(x, y) { if (imgRhythmTree && imgRhythmTree.width > 0) { imageMode(CENTER); image(imgRhythmTree, x, y - 54, 92, 112); imageMode(CORNER); return; } fill('#3b6e5c'); rect(x - 46, y - 110, 92, 68, 6); }
function drawPlayer(t) { const bounce = player.isMoving ? Math.abs(Math.sin(t * 11)) * 9 : 0, img = player.isWalkingSide ? imgHeroWalk : imgHeroIdle; if (img) { push(); translate(player.x, player.y - 40 - bounce); scale(player.facing, 1); imageMode(CENTER); image(img, 0, 0, 86, 94); pop(); } }

function updatePlayer(dt) {
  if (isTransitioning) return;
  if (isPlayingTrack !== -1 && playDurationMs > 0) {
    const st = staves[isPlayingTrack], prog = constrain((millis() - playStartTime) / playDurationMs, 0, 1);
    player.x = lerp(BOX_X + 20, UFO_X, prog); player.y = st.y; player.isMoving = true; player.isWalkingSide = true; player.facing = 1;
    if (prog >= 1) { const finished = isPlayingTrack; showTrackSkipButton(false); stopCurrentTrack(); startRidingUfo(finished); }
    return;
  }
  let mx = 0, my = 0;
  if (keyIsDown(87) || keyIsDown(UP_ARROW) || touchDirs.up) my -= 1;
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW) || touchDirs.down) my += 1;
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW) || touchDirs.left) { mx -= 1; player.facing = -1; }
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW) || touchDirs.right) { mx += 1; player.facing = 1; }
  if (mx !== 0 || my !== 0) { const len = Math.hypot(mx, my); player.x = constrain(player.x + (mx / len) * player.speed * dt, 200, WORLD_W - 200); player.y = constrain(player.y + (my / len) * player.speed * dt, 200, WORLD_H - 200); player.isMoving = true; player.isWalkingSide = (mx !== 0); }
  else { player.isMoving = false; player.isWalkingSide = false; }
}

function getNearestNoteBoxIndex() { for (let i = 0; i < staves.length; i++) if (Math.hypot(player.x - BOX_X, player.y - staves[i].y) < 95) return i; return -1; }
function skipTrackToUfo(trackIdx) { showTrackSkipButton(false); stopCurrentTrack(); startRidingUfo(trackIdx); }
function startRidingUfo(trackIdx) { showTrackSkipButton(false); gameState = 'RIDING'; ridingTrack = trackIdx; rideStartTime = millis(); stopBgmLoop(); playTeleportSfx(); }
function openLevelPage(trackIndex) { showTrackSkipButton(false); gameState = 'LEVEL_PAGE'; startLevelRhythmGame(trackIndex); }
function returnToMap() {
  showTrackSkipButton(false); stopRhythmBackingTrack(); restoreRhythmSpritesAfterPenalty();
  if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  rhythmSession = null; if (rhythmOverlayEl) rhythmOverlayEl.style.display = 'none';
  gameState = 'PLAY'; if (ridingTrack !== -1) { player.x = 460; player.y = staves[ridingTrack].y; }
  ridingTrack = -1; startBgmLoop();
}

function startFallbackBgmLoop() {
  stopFallbackBgmLoop(); if (musicVolume <= 0) return;
  const pattern = [60, 64, 67, 72, 67, 64, 62, 67]; let step = 0; isBgmRunning = true;
  playMidiTone(pattern[0], 0.32, 'sine', 0.25); step++;
  fallbackBgmInterval = setInterval(() => { if (isPlayingTrack !== -1 || gameState === 'LEVEL_PAGE' || musicVolume <= 0) { stopFallbackBgmLoop(); isBgmRunning = false; return; } playMidiTone(pattern[step % pattern.length], 0.32, 'sine', 0.25); step++; }, 460);
}
function stopFallbackBgmLoop() { clearTimeout(fallbackBgmTimer); clearInterval(fallbackBgmInterval); fallbackBgmTimer = null; fallbackBgmInterval = null; }
function startBgmLoop() {
  if (isPlayingTrack !== -1 || gameState === 'LEVEL_PAGE' || musicVolume <= 0) return;
  ensureWebAudio();
  if (bgmSound && bgmLoaded && typeof bgmSound.isPlaying === 'function') { stopFallbackBgmLoop(); try { bgmSound.setVolume(musicVolume); bgmSound.setLoop(true); if (!bgmSound.isPlaying()) bgmSound.play(); isBgmRunning = true; return; } catch (e) {} }
  startFallbackBgmLoop();
}
function stopBgmLoop() { isBgmRunning = false; stopFallbackBgmLoop(); try { if (bgmSound && bgmSound.isPlaying()) bgmSound.pause(); } catch (e) {} }
function stopCurrentTrack() { activeTimers.forEach(t => clearTimeout(t)); activeTimers = []; isPlayingTrack = -1; }
function playTrack(trackIndex) {
  ensureWebAudio(); stopBgmLoop(); stopCurrentTrack();
  const st = staves[trackIndex]; if (!st || musicVolume <= 0) { startBgmLoop(); return; }
  isPlayingTrack = trackIndex; playStartTime = millis(); showTrackSkipButton(true);
  let offsetMs = 0;
  st.notes.forEach(note => { const durMs = note.d * 1000; if (note.m > 0) activeTimers.push(setTimeout(() => { if (isPlayingTrack === trackIndex) playMidiTone(note.m, Math.max(0.08, note.d * 0.88), st.oscType, 0.34); }, offsetMs)); offsetMs += durMs; });
  playDurationMs = offsetMs;
}
function playTeleportSfx() { [330, 523, 784, 1046, 1320].forEach((f, i) => setTimeout(() => playWebTone(f, 0.18, 'triangle', 0.22 * sfxVolume), i * 95)); }
function playSfxClick() { if (sfxVolume > 0) playWebTone(880, 0.08, 'sine', 0.16 * sfxVolume); }

function openCharSelect() { document.getElementById('title-screen').classList.add('hidden'); document.getElementById('char-screen').classList.remove('hidden'); gameState = 'CHAR_SELECT'; }
function backToTitle() { document.getElementById('char-screen').classList.add('hidden'); document.getElementById('title-screen').classList.remove('hidden'); gameState = 'TITLE'; }
function startGame() { playerNickname = document.getElementById('nickname-input').value.trim() || '小小音樂家'; document.getElementById('char-screen').classList.add('hidden'); document.getElementById('hud-settings-btn').classList.remove('hidden'); player.x = 460; player.y = 720; startIntroStory(); }
function openSettings() { document.getElementById('settings-modal').classList.remove('hidden'); }
function closeSettings() { document.getElementById('settings-modal').classList.add('hidden'); }
function updateVolumes() { sfxVolume = parseFloat(document.getElementById('sfx-slider').value); musicVolume = parseFloat(document.getElementById('bgm-slider').value); document.getElementById('sfx-val').innerText = Math.round(sfxVolume * 100) + '%'; document.getElementById('bgm-val').innerText = Math.round(musicVolume * 100) + '%'; if (musicVolume <= 0) stopBgmLoop(); else if (!isBgmRunning) startBgmLoop(); }
function toggleFullscreen() { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); }
document.addEventListener('fullscreenchange', () => { const btn = document.getElementById('fs-btn'); if (btn) btn.innerText = document.fullscreenElement ? '✖ 退出全螢幕' : '⛶ 全螢幕'; });
function setupMobilePadEvents() {
  document.querySelectorAll('.pad-btn').forEach(btn => {
    const dir = btn.dataset.dir;
    const setTrue = (e) => { e.preventDefault(); unlockAndPlayAudio(); touchDirs[dir] = true; };
    const setFalse = (e) => { e.preventDefault(); touchDirs[dir] = false; };
    btn.addEventListener('pointerdown', setTrue, { passive: false });
    btn.addEventListener('pointerup', setFalse, { passive: false });
    btn.addEventListener('pointercancel', setFalse, { passive: false });
    btn.addEventListener('pointerleave', setFalse);
  });
}
