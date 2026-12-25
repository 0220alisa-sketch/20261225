// ===== 遊戲狀態與全域變數 =====
let gameState = 'TITLE'; // 'TITLE', 'CHAR_SELECT', 'INTRO_STORY', 'INTRO_TOUR', 'PLAY', 'RIDING', 'SHOP', 'LEVEL_PAGE', 'ENDING_STORY', 'FINAL_SUMMARY', 'REALITY_RETURN'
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

// 通關靈感門檻
const REQUIRED_INSPIRATION = 25;

// ===== 開場劇情與運鏡狀態 =====
const INTRO_ASSET_PATHS = {
  fallHero: 'assets/girl_fall.png',
  dizzyHero: 'assets/girl3.png',
  guideGirl: 'assets/girl2.png',
  bustHero: 'assets/bust_hero.png',
  bustGuide: 'assets/bust_guide.png',
  bustKeeper: 'assets/bust_keeper.png'
};

const ITEM_ASSET_PATHS = {
  metronome: 'assets/aaa.png',
  tunerClip: 'assets/bbb.png',
  musicStand: 'assets/ccc.png',
  shopHouse: 'assets/magichouse.png',
  shopBg: 'assets/bg.png',
  keeper: 'assets/girl1.png',
  bag: 'assets/bag.png'
};

const STAGE_MONSTER_CONFIG = {
  0: {
    key: 'guitar',
    name: '吉他妖怪',
    normal: 'assets/guitar.png',
    down: 'assets/guitar1.png',
    attack: 'assets/guitar2.png',
    run: 'assets/guitar2.png'
  },
  1: {
    key: 'piano',
    name: '鋼琴妖怪',
    normal: 'assets/piano.png',
    down: 'assets/piano1.png',
    attack: 'assets/piano2.png',
    run: 'assets/piano_run.png'
  },
  2: {
    key: 'trumpet',
    name: '小喇叭妖怪',
    normal: 'assets/trumpet.png',
    down: 'assets/trumpet1.png',
    attack: 'assets/trumpet2.png',
    run: 'assets/trumpet_run.png'
  }
};

const INTRO_SNOW_DIALOGUES = [
  { speaker: 'hero', text: '哇——好久沒下這麼大的雪了！欸，你們等等我啊，別跑太快！' },
  { speaker: 'hero', text: '呼、呼……雪地好滑喔，我這就追上——' }
];

const INTRO_TOUR_STEPS = [
  { speaker: 'dizzy', name: null, text: '嘶……頭好暈，我怎麼會躺在這裡？剛才是不是滑倒了……', focus: 'player' },
  { speaker: 'girl2', name: '居民', text: '你醒啦！這裡是『小小音樂家』的雪國大地圖，每條五線譜都連著不同的旋律關卡。', focus: 'player' },
  { speaker: 'hero', name: null, text: '啊、稍微清醒一點了！這裡的音符還會發光耶！', focus: 'player' },
  { speaker: 'girl2', name: '居民', text: '沒事就好！不過最近雪地裡不太平靜，飄來飄去的樂器妖怪會突然湊上來，看到牠們記得多留心喔。', focus: 'player' },
  { speaker: 'girl2', name: '居民', text: '對了，那邊就是『魔法樂器行』。在關卡裡收集到音樂靈感後，可以去那裡換節拍器、調音夾或魔法譜架，對付關卡跟妖怪都會輕鬆很多。', focus: 'shop' },
  { speaker: 'hero', name: null, text: '聽起來超可靠！等我收集到靈感，一定去樂器行逛逛。', focus: 'shop' },
  { speaker: 'girl2', name: '居民', text: '準備好了就出發吧！想先去哪一條五線譜看看呢？', focus: 'player' }
];

const ENDING_STORY_LINES = [
  { who: 'guide', name: '居民', text: '三座旋律關卡全數通過了！雪國的五線譜重新亮起暖白色的光。' },
  { who: 'keeper', name: '魔法樂器行老闆', text: '呵呵，連最後的號角聲都被你穩穩接住了，看來你已經不需要再靠魔法道具囉。' },
  { who: 'hero', name: null, text: '原來節奏、拍號跟聽辨不是死背的東西，真的跟著音樂走就會懂！' },
  { who: 'guide', name: '居民', text: '天色漸漸亮了，該醒來把這份旋律帶回現實世界了。下次再來雪國玩吧！' }
];

let introStory = { phase: 'WALK_IN', heroX: -120, dialogueIdx: 0, fallStartMs: 0, fadeStartMs: 0 };
let introTour = { phase: 'DIALOGUE', wakeStartMs: 0, stepIdx: 0, camX: 460, camY: 720, targetCamX: 460, targetCamY: 720 };
let introOverlayEl = null;

// ===== 2D 像素風大地圖設定 =====
const WORLD_W = 3400;
const WORLD_H = 2300;
const TILE = 64;

let imgHeroIdle, imgHeroWalk, imgHeroRun, imgHeroSnow, imgHeroFall, imgHeroDizzy, imgGuideGirl2, imgGuitarEvil, imgShopKeeper, imgShopBg;
let imgUfo, imgFireFx, imgRhythmTree, imgRhythmHouse, imgMagicShopHouse, imgBagIcon;
let itemImgs = { metronome: null, tunerClip: null, musicStand: null };
let fairyImgs = {
  trumpet: null, trumpet1: null, trumpet2: null, trumpetRun: null,
  guitar: null,  guitar1: null,  guitar2: null,
  piano: null,   piano1: null,   piano2: null,   pianoRun: null,
  drumset: null, drumset1: null
};

let player = { x: 460, y: 720, radius: 26, speed: 310, facing: 1, isMoving: false, isWalkingSide: false };

// ===== 魔法樂器行設定與狀態 =====
const MAGIC_SHOP_CONFIG = {
  pos: { x: 860, y: 1680, doorX: 980, doorY: 1860 },
  items: [
    { id: 'metronome', name: '節拍器', cost: 30, imgKey: 'metronome', hintEffect: '排除干擾選項（每關限用 1 次）', attackEffect: '節奏震波（消耗 1 個）' },
    { id: 'tunerClip', name: '調音夾', cost: 60, imgKey: 'tunerClip', hintEffect: '顯示關鍵提示＋加 5 秒（每關限用 1 次）', attackEffect: '共鳴音波（消耗 1 個）' },
    { id: 'musicStand', name: '魔法譜架', cost: 100, imgKey: 'musicStand', hintEffect: '標示正確答案（每關限用 1 次）', attackEffect: '交響砲擊（消耗 1 個）' }
  ],
  dialogues: [
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '歡迎光臨魔法樂器行！嘘……別被外面那些飄來飄去的精靈妖怪聽見了。' },
    { speaker: '小小音樂家', who: 'hero', text: '哇，老闆，這裡賣的是普通的樂器嗎？' },
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '當然不是！道具都是消耗品，每關只能用 1 次、用完就要再來買喔！' },
    { speaker: '魔法樂器行老闆', who: 'keeper', text: '櫃檯上的『節拍器（30）』、『調音夾（60）』和『魔法譜架（100）』，隨時可以打開右上角「我的背包」查看數量。' }
  ],
  purchaseDialogues: {
    metronome: [
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '眼光不錯！這台『節拍器』已放進你的背包，問答時可幫你排除 1 個干擾選項（每關限用 1 次）。' },
      { speaker: '小小音樂家', who: 'hero', text: '太棒了，等等去背包確認一下數量！' }
    ],
    tunerClip: [
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '這把『調音夾』已放進你的背包，問答時能顯示關鍵提示並多爭取 5 秒（每關限用 1 次）。' },
      { speaker: '小小音樂家', who: 'hero', text: '遇到難題就不怕時間不夠了！' }
    ],
    musicStand: [
      { speaker: '魔法樂器行老闆', who: 'keeper', text: '鎮店之寶『魔法譜架』已放進你的背包，能直接標示正確答案（每關限用 1 次）。' },
      { speaker: '小小音樂家', who: 'hero', text: '關鍵時刻一定要派上用場！' }
    ]
  }
};

const FAIRY_MONSTER_META = {
  piano:   { name: '鋼琴妖怪',   baseImg: 'piano',   altImg: 'piano1',   line: '琴鍵咬人可不賠醫藥費喔，敢不敢彈對我一個和弦？' },
  guitar:  { name: '吉他妖怪',   baseImg: 'guitar',  altImg: 'guitar2',  line: '音量開到最大就對了，雪地裡的安靜由我來打破！' },
  trumpet: { name: '小喇叭妖怪', baseImg: 'trumpet', altImg: 'trumpet1', line: '嘟——！這記高音有沒有把你的帽子吹飛啊？' },
  drumset: { name: '爵士鼓妖怪', baseImg: 'drumset', altImg: 'drumset1', line: '節拍一亂我就敲爆你的五線譜，跟得上就來！' }
};

let musicInspiration = 0;
const itemInventory = { metronome: 0, tunerClip: 0, musicStand: 0 };
const stageVisitCount = {};
const stageCleared = [false, false, false];
const stageBestStats = {
  0: { score: 0, hit: 0, total: 0, cleared: false },
  1: { score: 0, hit: 0, total: 0, cleared: false },
  2: { score: 0, hit: 0, total: 0, cleared: false }
};
let quizWrongHistory = [];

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
let stageProgressEl = null;
let shopExitBtnEl = null;
let shopHudEl = null;
let shopDialogueEl = null;
let shopToastEl = null;
let shopToastTimer = null;
let fairyDialogueEl = null;
let rhythmOverlayEl = null;
let endingOverlayEl = null;
let wrongReviewModalEl = null;
let bagBtnEl = null;
let bagModalEl = null;
let rhythmGuitarFxTimer = null;
let rhythmPenaltySpriteTimer = null;
let rhythmItemAttackTimer = null;
let rhythmMeteorInterval = null;
let rhythmMeteorRafId = null;
let endingStepIdx = 0;

let trees = [], flowers = [], floatingNotes = [], fairyInstruments = [], lamps = [], benches = [], snowflakes = [];

// ===== 各關音遊＋問答設定（國小生友善題庫，每關 15 題抽 3 題） =====
const RHYTHM_DIRS = ['left', 'down', 'up', 'right'];
const RHYTHM_DIR_LABELS = { left: '←', down: '↓', up: '↑', right: '→' };
const RHYTHM_DIR_MIDI = { left: 60, down: 64, up: 67, right: 72 };

const LEVEL_QUIZ_BANK = {
  0: [
    { q: '《小星星》一開始唱的「Do、Do、Sol、Sol」，聽起來像什麼？', opts: ['亮晶晶又好聽的歌', '救護車的聲音', '打雷的聲音', '完全沒聲音'], ans: 0, hint: '就是我們小時候常唱的兒歌喔！' },
    { q: '鋼琴上的白鍵，照順序唱前三個是哪一組？', opts: ['Do、Re、Mi', 'A、B、C', '一、二、三', '紅、黃、藍'], ans: 0, hint: '就像爬樓梯一樣往上唱。' },
    { q: '樂譜上看到「p」代表要怎麼彈？', opts: ['輕輕地、小聲一點', '用力敲超大聲', '馬上關掉音樂', '跳起來'], ans: 0, hint: '怕吵到小寶寶的時候就會小聲。' },
    { q: '樂譜上看到「f」代表什麼意思？', opts: ['大聲、有精神', '偷偷小聲', '休息不彈', '睡覺'], ans: 0, hint: '跟「輕輕地」相反。' },
    { q: '看到「休止符」的時候，應該怎麼做？', opts: ['停一下、不要出聲', '一直拍手', '加快兩倍', '大喊一聲'], ans: 0, hint: '就像走路遇到紅燈先停一下。' },
    { q: '鋼琴有黑鍵也有白鍵，哪一種比較多？', opts: ['白鍵比較多', '黑鍵比較多', '一樣多', '沒有白鍵'], ans: 0, hint: '看整排琴鍵就知道了。' },
    { q: '四分音符在最常見的拍子裡，通常是幾拍？', opts: ['1 拍', '10 拍', '半天', '沒有拍子'], ans: 0, hint: '跟著秒針滴答走一下就是 1 拍。' },
    { q: '「#（升記號）」放在音符前面，音高會怎麼變？', opts: ['變高一點點', '變低很多', '變不見', '變彩色'], ans: 0, hint: '井字號像往上推的箭頭。' },
    { q: '「♭（降記號）」放在音符前面，音高會怎麼變？', opts: ['變低一點點', '變超大聲', '變快', '變長'], ans: 0, hint: '往下移半格。' },
    { q: '《給愛麗絲》聽起來比較像哪一種心情？', opts: ['溫柔、輕快', '生氣打架', '警笛響了', '恐怖片'], ans: 0, hint: '像在花園散步的感覺。' },
    { q: '彈鋼琴時，腳踩右邊的踏板可以讓聲音？', opts: ['連起來、比較久', '立刻變不見', '變成鼓聲', '變小字'], ans: 0, hint: '讓琴聲像抱抱一樣延續。' },
    { q: '把好幾個音「一起按下去」，叫做什麼？', opts: ['和弦', '句號', '橡皮擦', '調色盤'], ans: 0, hint: '好幾個好朋友一起合體。' },
    { q: '看到「漸強」的意思是？', opts: ['聲音慢慢變大', '聲音突然消失', '換成唱歌', '加快走路'], ans: 0, hint: '從耳語變成講話。' },
    { q: '看到「漸弱」的意思是？', opts: ['聲音慢慢變小', '聲音一直爆衝', '跳過整首', '換樂器'], ans: 0, hint: '像火車慢慢開遠。' },
    { q: '玩節奏遊戲時，看到音符快到線上要？', opts: ['跟著拍子按方向鍵', '亂按一通', '關螢幕', '發呆'], ans: 0, hint: '對準拍點才拿得到靈感喔！' }
  ],
  1: [
    { q: '吉他主要是靠什麼發出聲音的？', opts: ['撥動或刷弦', '用嘴吹氣', '用腳踩', '用槌子敲鐵片'], ans: 0, hint: '手指或 pick 刷過琴弦就會響。' },
    { q: '《小星星》的拍子給人什麼感覺？', opts: ['整齊、清楚、好記', '亂七八糟', '像警鈴', '完全沒節奏'], ans: 0, hint: '大家一起拍手很容易跟上。' },
    { q: '「變奏曲」就像是？', opts: ['同一首歌換不同穿法', '把歌刪掉', '只剩一個字', '變成畫畫'], ans: 0, hint: '主角沒變，但節奏或伴奏變好玩了。' },
    { q: '3/4 拍數拍子的感覺很像？', opts: ['1-2-3 轉圈圈', '只有 1 下', '1-2-3-4-5-6-7-8', '不用數'], ans: 0, hint: '像華爾滋舞步。' },
    { q: '小節線在樂譜上的功用是？', opts: ['把拍子分好、方便看', '當作裝飾貼紙', '把紙剪斷', '關掉音量'], ans: 0, hint: '讓數拍子不會算錯。' },
    { q: '看到反覆記號（|: ... :|）要？', opts: ['再彈一次那一段', '直接撕掉', '跳到最後', '變靜音'], ans: 0, hint: '像再玩一次剛剛那段。' },
    { q: '「mf」的意思大約是？', opts: ['中等偏大聲', '完全沒聲音', '耳朵會痛', '只能拍手'], ans: 0, hint: '比輕柔再有精神一點。' },
    { q: '「附點音符」的時間會比原本的？', opts: ['多一點點', '少一半', '變成 0', '不變'], ans: 0, hint: '小圓點會幫原本的音加一半時間。' },
    { q: '「切分音」聽起來常會有什麼感覺？', opts: ['很有彈性、跳跳的', '像睡著了', '像關機', '沒聲音'], ans: 0, hint: '重音落在意想不到的地方。' },
    { q: '速度寫「Allegro」代表？', opts: ['活潑、比較快', '像烏龜爬', '完全停止', '只能吹哨子'], ans: 0, hint: '適合開心的曲子。' },
    { q: '速度寫「Lento」或「Adagio」代表？', opts: ['比較慢、穩穩的', '超快賽車', '兩倍速', '沒拍子'], ans: 0, hint: '適合慢慢欣賞。' },
    { q: '彈吉他前調音是為了讓？', opts: ['音高準確、好聽', '琴身變亮', '弦變粗', '譜架變高'], ans: 0, hint: '音準了合奏才不會走音。' },
    { q: '「跳音（小圓點）」聽起來像？', opts: ['像青蛙跳一下就停', '像膠水黏住', '像刮風', '沒聲音'], ans: 0, hint: '短短的、很有彈力。' },
    { q: '「圓滑線」聽起來像？', opts: ['溜滑梯一樣連在一起', '一直卡住', '敲桌子', '關機'], ans: 0, hint: '音跟音之間很順。' },
    { q: '想拿到 25 個靈感通關，要怎麼做？', opts: ['打中音符＋答對問答', '全部放掉不管', '直接按返回', '不看題目'], ans: 0, hint: '音符跟問答都會給靈感喔！' }
  ],
  2: [
    { q: '小喇叭是靠什麼發出聲音的？', opts: ['嘴唇吹氣振動', '用弓拉弦', '用棒子敲鼓', '按鍵盤'], ans: 0, hint: '嘟——！銅管樂器靠氣吹。' },
    { q: '「進行曲」聽起來最像？', opts: ['大家整齊走步', '在床上翻滾', '完全靜止', '鬧鐘壞掉'], ans: 0, hint: '運動會進場常聽得到。' },
    { q: '長笛吹奏時，主要是？', opts: ['用氣流吹過吹口', '用槌子敲', '用腳踩', '用梳子刮'], ans: 0, hint: '木管家族的一員。' },
    { q: '管樂團裡，指揮拿指揮棒主要是為了？', opts: ['帶大家抓拍子和表情', '幫大家吹氣', '修樂器', '發譜'], ans: 0, hint: '全團都要看指揮的手勢。' },
    { q: '「rit.（漸慢）」的意思是？', opts: ['速度慢慢變慢', '立刻變超快', '跳回第一頁', '換成唱歌'], ans: 0, hint: '曲子快結束時常會慢下來。' },
    { q: '低音號（Tuba）在樂團裡負責？', opts: ['穩穩的低音底座', '最高音裝飾', '拿譜架', '按鈴鐺'], ans: 0, hint: '聲音厚厚沉沉的。' },
    { q: '長號最特別的地方是？', opts: ['有一根可以推拉的管子', '有 88 個琴鍵', '有鼓皮', '有琴弓'], ans: 0, hint: '推遠拉近音高會變。' },
    { q: '法國號（圓號）的聲音常給人？', opts: ['溫暖、圓圓的感覺', '尖銳警笛聲', '敲鐵罐聲', '沒聲音'], ans: 0, hint: '像森林裡的號角。' },
    { q: '單簧管主要是靠什麼發聲？', opts: ['簧片振動', '琴弦摩擦', '搖鈴鐺', '拍手'], ans: 0, hint: '吹嘴上有竹片。' },
    { q: '大家一起吹同一個音卻聽起來很合，叫做？', opts: ['音準很好', '譜架夠高', '衣服一樣', '紙很大張'], ans: 0, hint: '合奏最重視音準。' },
    { q: '《胡桃鉗》進行曲給人什麼感覺？', opts: ['童話、明亮、有精神', '很可怕', '睡著了', '沒節奏'], ans: 0, hint: '很有聖誕與故事感。' },
    { q: '樂曲最後看到「終止線」代表？', opts: ['這首曲子結束了', '要倒著彈', '音量歸零', '換成畫畫'], ans: 0, hint: '一細一粗的直線。' },
    { q: '打擊樂器裡，哪一種是敲出來的？', opts: ['小鼓／定音鼓', '長笛', '小提琴', '口琴'], ans: 0, hint: '用鼓棒敲擊發聲。' },
    { q: '答錯問答時，雪地會發生什麼事？', opts: ['懲罰 3 秒、妖怪追更快', '直接送 100 分', '自動過關', '沒事'], ans: 0, hint: '答對才是黃金時刻喔！' },
    { q: '道具在每一關最多可以用幾次？', opts: ['1 次', '100 次', '無限次', '不能用'], ans: 0, hint: '用完要記得回魔法樂器行買。' }
  ]
};

const RHYTHM_STAGE_OPENING_SCRIPT = {
  0: [
    { who: 'dizzy', name: null, text: '欸？怎麼突然有飛碟啊……頭還在暈耶，我現在手上又沒有道具……' },
    { who: 'hero', name: null, text: '沒關係，先穩住節奏跟牠硬碰硬！' },
    { who: 'guide', name: '居民', text: '小心！這片鋼琴花園被吉他妖怪盯上了，記得拿到至少 25 個靈感才能通關喔！' },
    { who: 'boss', name: '吉他妖怪', text: '不到 25 個靈感就想過關？拍子亂掉就給我進雪堆！' }
  ],
  1: [
    { who: 'hero', name: null, text: '呼……搭第二次飛碟了，似乎快習慣了耶！剛剛那種飄起來的感覺沒那麼可怕了。' },
    { who: 'guide', name: '居民', text: '別太早放鬆喔！這片吉他海灣最近被鋼琴妖怪盯上了，一樣要集滿 25 個靈感！' },
    { who: 'boss', name: '鋼琴妖怪', text: '叮——咚！琴鍵可不是拿來摸魚的，靈感不夠就別想過關！' },
    { who: 'hero', name: null, text: '放馬過來吧！這次我連節奏跟道具都更熟了！' }
  ],
  2: [
    { who: 'hero', name: null, text: '哈哈，完全適應飛碟了！終於來到最後一關——管樂草原！' },
    { who: 'guide', name: '居民', text: '最後一關可不能大意，集滿 25 個靈感就能敲開結局大門！' },
    { who: 'boss', name: '小喇叭妖怪', text: '嘟——叭！敢衝到最後一關？就看你能不能撐到 25 個靈感！' },
    { who: 'hero', name: null, text: '最後衝刺了！把這趟雪國冒險的旋律完美收尾吧！' }
  ]
};

const RHYTHM_STAGE_REVISIT_SCRIPT = {
  0: [
    { who: 'boss', name: '吉他妖怪', text: '咦？你又回來啦？這次有湊到 25 個靈感嗎？' },
    { who: 'hero', name: null, text: '這次我可不會再慌了，節奏跟道具都準備好了！' },
    { who: 'guide', name: '居民', text: '提醒一下，道具每關只能用 1 次、用完就要去樂器行補貨喔！' }
  ],
  1: [
    { who: 'boss', name: '鋼琴妖怪', text: '咦？又來啦？上次被琴鍵夾到還沒學乖嗎！' },
    { who: 'hero', name: null, text: '才不是呢，我是特地回來挑戰 25 靈感通關的！' },
    { who: 'guide', name: '居民', text: '記得喔，道具每關還是只能用 1 次，手氣跟拍子都要顧好！' }
  ],
  2: [
    { who: 'boss', name: '小喇叭妖怪', text: '又是你啊？怎麼，耳朵還沒被吹麻就又回來啦？' },
    { who: 'hero', name: null, text: '再來一局也一樣，這座草原的 25 靈感我拿定了！' },
    { who: 'guide', name: '居民', text: '終點就在眼前了，保持冷靜把 3 題問答全拿下來！' }
  ]
};

let rhythmOpeningState = { active: false, step: 0, lines: [] };
let rhythmSession = null;
let rhythmRafId = null;
let rhythmLastFrameMs = 0;
let rhythmBgLoopTimer = null;
let rhythmBgNoteTimers = [];
let rhythmSceneryItems = [];

const staves = [
  {
    id: 0, title: '第一關 鋼琴花園', desc: '歡迎來到貝多芬《給愛麗絲》的雪國鋼琴花園！',
    oscType: 'triangle', bassMidi: 45, color: '#ffd6e4', pathColor: '#eef8ff', y: 720,
    notes: [
      { m: 76, d: 0.28 }, { m: 75, d: 0.28 }, { m: 76, d: 0.28 }, { m: 75, d: 0.28 },
      { m: 76, d: 0.28 }, { m: 71, d: 0.28 }, { m: 74, d: 0.28 }, { m: 72, d: 0.28 },
      { m: 69, d: 0.56 }, { m: 0,  d: 0.14 },
      { m: 60, d: 0.28 }, { m: 64, d: 0.28 }, { m: 69, d: 0.28 }, { m: 71, d: 0.56 },
      { m: 0,  d: 0.14 },
      { m: 64, d: 0.28 }, { m: 68, d: 0.28 }, { m: 71, d: 0.28 }, { m: 72, d: 0.56 }
    ]
  },
  {
    id: 1, title: '第二關 吉他海灣', desc: '歡迎來到莫札特《小星星變奏曲》的冰霜吉他海灣！',
    oscType: 'sine', bassMidi: 48, color: '#bde0fe', pathColor: '#f4faff', y: 1150,
    notes: [
      { m: 60, d: 0.30 }, { m: 60, d: 0.30 }, { m: 67, d: 0.30 }, { m: 67, d: 0.30 },
      { m: 69, d: 0.30 }, { m: 69, d: 0.30 }, { m: 67, d: 0.58 },
      { m: 65, d: 0.30 }, { m: 65, d: 0.30 }, { m: 64, d: 0.30 }, { m: 64, d: 0.30 },
      { m: 62, d: 0.30 }, { m: 62, d: 0.30 }, { m: 60, d: 0.58 },
      { m: 67, d: 0.30 }, { m: 67, d: 0.30 }, { m: 65, d: 0.30 }, { m: 65, d: 0.30 },
      { m: 64, d: 0.30 }, { m: 64, d: 0.30 }, { m: 62, d: 0.58 },
      { m: 67, d: 0.30 }, { m: 67, d: 0.30 }, { m: 65, d: 0.30 }, { m: 65, d: 0.30 },
      { m: 64, d: 0.30 }, { m: 64, d: 0.30 }, { m: 62, d: 0.62 }
    ]
  },
  {
    id: 2, title: '第三關 管樂草原', desc: '歡迎來到柴可夫斯基《胡桃鉗》進行曲的雪原管樂場！',
    oscType: 'sawtooth', bassMidi: 43, color: '#e2d4f0', pathColor: '#f7f9fc', y: 1580,
    notes: [
      { m: 67, d: 0.24 }, { m: 67, d: 0.24 }, { m: 67, d: 0.44 }, { m: 64, d: 0.22 }, { m: 67, d: 0.22 }, { m: 72, d: 0.52 },
      { m: 71, d: 0.24 }, { m: 69, d: 0.24 }, { m: 67, d: 0.48 }, { m: 0,  d: 0.12 },
      { m: 67, d: 0.24 }, { m: 67, d: 0.24 }, { m: 67, d: 0.44 }, { m: 74, d: 0.24 }, { m: 72, d: 0.24 }, { m: 69, d: 0.52 },
      { m: 67, d: 0.24 }, { m: 64, d: 0.24 }, { m: 62, d: 0.48 }, { m: 0,  d: 0.12 },
      { m: 60, d: 0.26 }, { m: 64, d: 0.26 }, { m: 67, d: 0.26 }, { m: 72, d: 0.64 }
    ]
  }
];

const STAFF_LEFT = 540, STAFF_RIGHT = 2760, BOX_X = 410, UFO_X = 2900;

function loadTitleGirls() {
  if (typeof loadImage !== 'function') return;
  titleGirl1Img = loadImage('assets/girl1.png', () => {}, () => { titleGirl1Img = null; });
  titleGirl2Img = loadImage('assets/girl2.png', () => {}, () => { titleGirl2Img = null; });
}

function drawTitleGirlsLeft(t) {
  const baseY = height * 0.87, bustH = constrain(height * 0.24, 130, 225), gap = bustH * 0.92, startX = Math.max(105, width * 0.14);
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
  imgHeroDizzy = loadImage(INTRO_ASSET_PATHS.dizzyHero, () => {}, () => {});
  imgGuideGirl2 = loadImage(INTRO_ASSET_PATHS.guideGirl, () => {}, () => {});
  imgGuitarEvil = loadImage('assets/guitar2.png', () => {}, () => {
    imgGuitarEvil = loadImage('assets/guitar1.png', () => {}, () => {});
  });
  imgShopKeeper = loadImage(ITEM_ASSET_PATHS.keeper, () => {}, () => {});
  imgShopBg = loadImage(ITEM_ASSET_PATHS.shopBg, () => {}, () => { imgShopBg = null; });
  imgMagicShopHouse = loadImage(ITEM_ASSET_PATHS.shopHouse, () => {}, () => { imgMagicShopHouse = null; });
  imgBagIcon = loadImage(ITEM_ASSET_PATHS.bag, () => {}, () => { imgBagIcon = null; });
  itemImgs.metronome = loadImage(ITEM_ASSET_PATHS.metronome, () => {}, () => { itemImgs.metronome = null; });
  itemImgs.tunerClip = loadImage(ITEM_ASSET_PATHS.tunerClip, () => {}, () => { itemImgs.tunerClip = null; });
  itemImgs.musicStand = loadImage(ITEM_ASSET_PATHS.musicStand, () => {}, () => { itemImgs.musicStand = null; });

  imgUfo = loadImage('assets/ufo.png', () => {}, () => { imgUfo = null; });
  imgFireFx = loadImage('assets/fire.png', () => {}, () => { imgFireFx = null; });
  imgRhythmTree = loadImage('assets/tree.png', () => {}, () => {});
  imgRhythmHouse = loadImage('assets/house.png', () => {}, () => {});

  fairyImgs.trumpet    = loadImage('assets/trumpet.png', () => {}, () => {});
  fairyImgs.trumpet1   = loadImage('assets/trumpet1.png', () => {}, () => {});
  fairyImgs.trumpet2   = loadImage('assets/trumpet2.png', () => {}, () => {});
  fairyImgs.trumpetRun = loadImage('assets/trumpet_run.png', () => {}, () => {});
  fairyImgs.guitar     = loadImage('assets/guitar.png', () => {}, () => {});
  fairyImgs.guitar1    = loadImage('assets/guitar1.png', () => {}, () => {});
  fairyImgs.guitar2    = loadImage('assets/guitar2.png', () => {}, () => {});
  fairyImgs.piano      = loadImage('assets/piano.png', () => {}, () => {});
  fairyImgs.piano1     = loadImage('assets/piano1.png', () => {}, () => {});
  fairyImgs.piano2     = loadImage('assets/piano2.png', () => {}, () => {});
  fairyImgs.pianoRun   = loadImage('assets/piano_run.png', () => {}, () => {});
  fairyImgs.drumset    = loadImage('assets/drumset.png', () => {}, () => {});
  fairyImgs.drumset1   = loadImage('assets/drumset1.png', () => {}, () => {});
}

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('position', 'fixed'); cnv.style('top', '0'); cnv.style('left', '0'); cnv.style('z-index', '1');
  noSmooth();
  initWorldProps(); initSnowflakes(); setupMobilePadEvents();
  createAudioUnlockButton(); createStageProgressBar(); createTrackSkipButton(); createEPromptOverlay(); createTransitionOverlay();
  createBagUI(); createIntroStoryUI(); createShopUI(); createFairyDialogueUI(); createRhythmOverlay(); createEndingAndSummaryUI();
  startBgmLoop();

  document.addEventListener('pointerdown', unlockAndPlayAudio, { passive: true });
  document.addEventListener('click', (e) => { unlockAndPlayAudio(); if (e.target.closest('button')) playSfxClick(); });

  window.addEventListener('keydown', (e) => {
    if (isTransitioning) return;
    unlockAndPlayAudio();
    if (wrongReviewModalEl && wrongReviewModalEl.style.display === 'flex' && e.code === 'Escape') { closeWrongReviewModal(); return; }
    if (bagModalEl && bagModalEl.style.display === 'flex' && e.code === 'Escape') { closeBagModal(); return; }
    if (gameState === 'ENDING_STORY' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); advanceEndingStory(); return; }
    if (gameState === 'INTRO_STORY' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); advanceIntroStoryDialogue(); return; }
    if (gameState === 'INTRO_TOUR' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); advanceIntroTourStep(); return; }
    if (gameState === 'LEVEL_PAGE' && rhythmOpeningState.active && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); advanceRhythmOpening(); return; }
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
        if (idx !== -1) tryStartStageFlow(idx);
      } else if (gameState === 'SHOP') {
        if (isShopDialogueOpen) closeShopDialogue(); else openShopDialogue();
      }
    }
  });
}

// ===== 錯題回顧 Modal（關卡結算 & 總結算共用） =====
function createEndingAndSummaryUI() {
  if (!wrongReviewModalEl) {
    wrongReviewModalEl = document.createElement('div');
    wrongReviewModalEl.id = 'wrong-review-modal';
    wrongReviewModalEl.style.cssText = `
      position:fixed;inset:0;z-index:68;display:none;align-items:center;justify-content:center;
      background:rgba(7,11,24,0.84);padding:16px;font-family:'Noto Sans TC',sans-serif;
    `;
    wrongReviewModalEl.innerHTML = `
      <div style="width:min(94vw,640px);max-height:82vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#222b52 0%,#141a33 100%);border:3px solid #ffe08a;border-radius:22px;padding:22px;color:#fff8f0;box-shadow:0 22px 54px rgba(0,0,0,0.65);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div id="wrong-review-title" style="font-size:1.25rem;font-weight:900;color:#ffe08a;">📝 錯題回顧</div>
          <button id="wrong-review-close" style="cursor:pointer;padding:6px 14px;border-radius:999px;border:1.5px solid #bde0fe;background:transparent;color:#bde0fe;font-weight:800;">關閉</button>
        </div>
        <div id="wrong-review-list" style="overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-right:4px;"></div>
      </div>
    `;
    document.body.appendChild(wrongReviewModalEl);
    document.getElementById('wrong-review-close').onclick = closeWrongReviewModal;
    wrongReviewModalEl.addEventListener('click', (e) => { if (e.target === wrongReviewModalEl) closeWrongReviewModal(); });
  }

  if (!endingOverlayEl) {
    endingOverlayEl = document.createElement('div');
    endingOverlayEl.id = 'ending-summary-overlay';
    endingOverlayEl.style.cssText = `
      position:fixed;inset:0;z-index:56;display:none;align-items:center;justify-content:center;
      background:radial-gradient(circle at top,#243b6b 0%,#0d1428 72%);padding:20px;
      font-family:'Noto Sans TC',sans-serif;color:#fff8f0;
    `;
    endingOverlayEl.innerHTML = `
      <div id="ending-story-card" style="display:none;position:relative;width:min(94vw,880px);background:rgba(20,29,54,0.96);border:3px solid #ffe08a;border-radius:24px;padding:30px 30px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.6);">
        <div style="position:absolute;left:24px;bottom:calc(100% + 6px);width:176px;height:160px;pointer-events:none;">
          <img id="ending-avatar" src="assets/bust_guide.png" alt="結局頭像" style="display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;image-rendering:pixelated;" />
        </div>
        <div style="font-size:0.86rem;color:#bde0fe;font-weight:800;margin-bottom:4px;">✨ 雪國終章・旋律共鳴</div>
        <div id="ending-speaker" style="font-size:1.25rem;font-weight:900;color:#ffe08a;margin-bottom:10px;">居民</div>
        <div id="ending-text" style="font-size:1.16rem;line-height:1.75;min-height:66px;margin-bottom:18px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:12px;">
          <button id="ending-skip-btn" style="cursor:pointer;padding:8px 18px;border-radius:999px;border:1.5px solid #bde0fe;background:transparent;color:#bde0fe;font-weight:800;">跳過劇情</button>
          <button id="ending-next-btn" style="cursor:pointer;padding:10px 24px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a,#ff8fab);color:#18203a;font-weight:900;">下一句</button>
        </div>
      </div>

      <div id="final-summary-card" style="display:none;width:min(94vw,620px);background:linear-gradient(180deg,#232d58 0%,#151b36 100%);border:3px solid #ffe08a;border-radius:26px;padding:28px 26px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
        <div style="display:inline-block;padding:5px 16px;border-radius:999px;background:linear-gradient(90deg,#ffe08a,#ff8fab);color:#171e38;font-weight:900;font-size:0.92rem;margin-bottom:10px;">🏆 三關全破總結算</div>
        <div style="font-size:1.62rem;font-weight:900;margin-bottom:6px;">小小音樂家・冒險成績單</div>
        <div id="final-summary-sub" style="color:#bde0fe;font-size:0.95rem;margin-bottom:18px;"></div>
        <div id="final-summary-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:18px;"></div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
          <button id="final-wrong-btn" style="cursor:pointer;padding:11px 20px;border-radius:999px;border:2px solid #ff8fab;background:rgba(255,143,171,0.14);color:#ffd6e4;font-weight:900;">查看錯題</button>
          <button id="final-retry-btn" style="cursor:pointer;padding:11px 22px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a,#ff8fab);color:#171e38;font-weight:900;">再玩一次</button>
          <button id="final-reality-btn" style="cursor:pointer;padding:11px 22px;border-radius:999px;border:2px solid #bde0fe;background:rgba(255,255,255,0.08);color:#fff;font-weight:800;">回到現實</button>
        </div>
      </div>

      <div id="reality-return-card" style="display:none;width:min(92vw,560px);background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);border:3px solid #94a3b8;border-radius:26px;padding:34px 28px;text-align:center;color:#0f172a;box-shadow:0 24px 60px rgba(0,0,0,0.5);">
        <div style="font-size:2.4rem;margin-bottom:10px;">🎧📖</div>
        <div style="font-size:1.5rem;font-weight:900;margin-bottom:8px;">回到現實</div>
        <div id="reality-return-text" style="font-size:1.05rem;line-height:1.75;color:#334155;margin-bottom:22px;">
          耳機裡最後一個和弦慢慢淡出，窗外透進清晨的陽光。你闔上樂譜筆記，把雪國的節奏記在心裡。
        </div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          <button id="reality-wrong-btn" style="cursor:pointer;padding:11px 20px;border-radius:999px;border:2px solid #475569;background:#fff;color:#0f172a;font-weight:800;">再看一次錯題</button>
          <button id="reality-restart-btn" style="cursor:pointer;padding:11px 24px;border-radius:999px;border:none;background:#0f172a;color:#ffe08a;font-weight:900;">重新開始一輪</button>
        </div>
      </div>
    `;
    document.body.appendChild(endingOverlayEl);

    document.getElementById('ending-next-btn').onclick = advanceEndingStory;
    document.getElementById('ending-skip-btn').onclick = openFinalSummary;
    document.getElementById('final-wrong-btn').onclick = () => openWrongReviewModal(false);
    document.getElementById('final-retry-btn').onclick = () => restartFullRun(false);
    document.getElementById('final-reality-btn').onclick = enterRealityReturn;
    document.getElementById('reality-wrong-btn').onclick = () => openWrongReviewModal(false);
    document.getElementById('reality-restart-btn').onclick = () => restartFullRun(true);
  }
}

function openWrongReviewModal(onlyCurrentStage = false) {
  if (!wrongReviewModalEl) return;
  const curTitle = rhythmSession ? rhythmSession.title : '';
  const list = onlyCurrentStage
    ? quizWrongHistory.filter(x => x.stageTitle === curTitle)
    : quizWrongHistory;

  document.getElementById('wrong-review-title').innerText = onlyCurrentStage
    ? `📝 本關錯題回顧（${list.length} 題）`
    : `📝 全關卡錯題回顧（${list.length} 題）`;

  const wrap = document.getElementById('wrong-review-list');
  if (!list.length) {
    wrap.innerHTML = `<div style="padding:20px;border-radius:16px;background:rgba(114,239,221,0.12);border:1.5px solid #72efdd;color:#72efdd;text-align:center;font-weight:800;">太棒了！目前沒有錯題紀錄 ✨</div>`;
  } else {
    wrap.innerHTML = list.map((item, i) => `
      <div style="padding:14px 16px;border-radius:16px;background:rgba(255,255,255,0.06);border:1.5px solid rgba(255,143,171,0.45);text-align:left;">
        <div style="font-size:0.82rem;color:#bde0fe;font-weight:800;margin-bottom:4px;">#${i + 1} · ${item.stageTitle}</div>
        <div style="font-size:1.02rem;font-weight:900;color:#ffe08a;margin-bottom:8px;">${item.q}</div>
        <div style="font-size:0.9rem;color:#ff8fab;">你的作答：${item.chosen}</div>
        <div style="font-size:0.9rem;color:#72efdd;margin-top:2px;">正確答案：${item.answer}</div>
        <div style="font-size:0.85rem;color:#e2e8f0;margin-top:6px;">💡 解析：${item.hint}</div>
      </div>
    `).join('');
  }
  wrongReviewModalEl.style.display = 'flex';
}

function closeWrongReviewModal() {
  if (wrongReviewModalEl) wrongReviewModalEl.style.display = 'none';
}

function startEndingStory() {
  if (rhythmOverlayEl) rhythmOverlayEl.style.display = 'none';
  stopRhythmBackingTrack();
  clearAllRhythmSpriteTimers();
  gameState = 'ENDING_STORY';
  endingStepIdx = 0;
  syncBagButtonVisibility();
  endingOverlayEl.style.display = 'flex';
  document.getElementById('ending-story-card').style.display = 'block';
  document.getElementById('final-summary-card').style.display = 'none';
  document.getElementById('reality-return-card').style.display = 'none';
  renderEndingStoryStep();
}

function renderEndingStoryStep() {
  const line = ENDING_STORY_LINES[endingStepIdx];
  if (!line) return;
  const avatarEl = document.getElementById('ending-avatar');
  if (line.who === 'hero') {
    setHumanAvatar(avatarEl, 'hero');
    document.getElementById('ending-speaker').innerText = playerNickname;
  } else if (line.who === 'keeper') {
    setHumanAvatar(avatarEl, 'keeper');
    document.getElementById('ending-speaker').innerText = line.name;
  } else {
    setHumanAvatar(avatarEl, 'guide');
    document.getElementById('ending-speaker').innerText = line.name;
  }
  document.getElementById('ending-text').innerText = line.text;
  document.getElementById('ending-next-btn').innerText =
    endingStepIdx === ENDING_STORY_LINES.length - 1 ? '查看總結算' : '下一句';
}

function advanceEndingStory() {
  endingStepIdx++;
  if (endingStepIdx < ENDING_STORY_LINES.length) renderEndingStoryStep();
  else openFinalSummary();
}

function openFinalSummary() {
  gameState = 'FINAL_SUMMARY';
  document.getElementById('ending-story-card').style.display = 'none';
  document.getElementById('reality-return-card').style.display = 'none';
  document.getElementById('final-summary-card').style.display = 'block';

  const totalScore = Object.values(stageBestStats).reduce((acc, s) => acc + (s.score || 0), 0);
  const totalHit = Object.values(stageBestStats).reduce((acc, s) => acc + (s.hit || 0), 0);
  const totalNotes = Object.values(stageBestStats).reduce((acc, s) => acc + (s.total || 0), 0);
  const clearedCount = stageCleared.filter(Boolean).length;

  document.getElementById('final-summary-sub').innerText = `${playerNickname} 已完成 ${clearedCount} / 3 座旋律關卡`;
  document.getElementById('final-summary-grid').innerHTML = `
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(255,224,138,0.45);border-radius:16px;padding:14px;">
      <div style="font-size:0.84rem;color:#bde0fe;">三關最佳總分</div>
      <div style="font-size:1.55rem;font-weight:900;color:#ffe08a;">${totalScore}</div>
    </div>
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(255,143,171,0.45);border-radius:16px;padding:14px;">
      <div style="font-size:0.84rem;color:#bde0fe;">累積命中音符</div>
      <div style="font-size:1.55rem;font-weight:900;color:#ff8fab;">${totalHit} / ${totalNotes}</div>
    </div>
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(114,239,221,0.45);border-radius:16px;padding:14px;">
      <div style="font-size:0.84rem;color:#bde0fe;">現有音樂靈感</div>
      <div style="font-size:1.45rem;font-weight:900;color:#72efdd;">✦ ${musicInspiration}</div>
    </div>
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(189,224,254,0.45);border-radius:16px;padding:14px;">
      <div style="font-size:0.84rem;color:#bde0fe;">錯題累積數</div>
      <div style="font-size:1.45rem;font-weight:900;color:#ffd6e4;">${quizWrongHistory.length} 題</div>
    </div>
  `;
}

function enterRealityReturn() {
  gameState = 'REALITY_RETURN';
  document.getElementById('ending-story-card').style.display = 'none';
  document.getElementById('final-summary-card').style.display = 'none';
  document.getElementById('reality-return-card').style.display = 'block';
  document.getElementById('reality-return-text').innerText =
    `耳機裡最後一個和弦慢慢淡出，窗外透進清晨的陽光。${playerNickname}闔上樂譜筆記，把雪國的節奏記在心裡。`;
  startBgmLoop();
}

function restartFullRun(goToTitle = false) {
  closeWrongReviewModal();
  if (endingOverlayEl) endingOverlayEl.style.display = 'none';
  if (rhythmOverlayEl) rhythmOverlayEl.style.display = 'none';
  musicInspiration = 0;
  itemInventory.metronome = 0;
  itemInventory.tunerClip = 0;
  itemInventory.musicStand = 0;
  stageCleared[0] = false;
  stageCleared[1] = false;
  stageCleared[2] = false;
  quizWrongHistory = [];
  Object.keys(stageBestStats).forEach(k => {
    stageBestStats[k] = { score: 0, hit: 0, total: 0, cleared: false };
  });
  player.x = 460;
  player.y = 720;
  syncStageProgressUI();
  if (goToTitle) {
    gameState = 'TITLE';
    document.getElementById('title-screen').classList.remove('hidden');
    document.getElementById('char-screen').classList.add('hidden');
    document.getElementById('hud-settings-btn').classList.add('hidden');
    document.getElementById('key-hints').classList.add('hidden');
    document.getElementById('mobile-controls').classList.add('hidden');
    syncBagButtonVisibility();
  } else {
    startLevelRhythmGame(0);
  }
}

// ===== 左上角闖關進度條 =====
function createStageProgressBar() {
  if (stageProgressEl) return;
  stageProgressEl = document.createElement('div');
  stageProgressEl.id = 'stage-progress-bar';
  stageProgressEl.style.cssText = `
    position:fixed;left:18px;top:18px;z-index:35;display:none;align-items:center;gap:10px;
    padding:7px 14px;border-radius:999px;border:2px solid #ffe08a;
    background:rgba(16,24,48,0.92);box-shadow:0 8px 20px rgba(0,0,0,0.38);
    font-family:'Noto Sans TC',sans-serif;pointer-events:none;
  `;
  stageProgressEl.innerHTML = `
    <span style="font-size:0.82rem;font-weight:900;color:#ffe08a;white-space:nowrap;">闖關進度</span>
    <div id="stage-progress-badges" style="display:flex;align-items:center;gap:8px;"></div>
  `;
  document.body.appendChild(stageProgressEl);
  syncStageProgressUI();
}

function syncStageProgressUI() {
  if (!stageProgressEl) return;
  const show = gameState !== 'TITLE' && gameState !== 'CHAR_SELECT' && gameState !== 'INTRO_STORY' && gameState !== 'ENDING_STORY' && gameState !== 'FINAL_SUMMARY' && gameState !== 'REALITY_RETURN';
  stageProgressEl.style.display = show ? 'flex' : 'none';
  if (audioUnlockBtnEl && show) audioUnlockBtnEl.style.display = 'none';

  const wrap = document.getElementById('stage-progress-badges');
  if (!wrap) return;
  const stages = [
    { idx: 0, name: '吉他妖怪', img: 'assets/guitar.png', locked: false },
    { idx: 1, name: '鋼琴妖怪', img: 'assets/piano.png', locked: !stageCleared[0] },
    { idx: 2, name: '小喇叭妖怪', img: 'assets/trumpet.png', locked: !stageCleared[0] }
  ];
  wrap.innerHTML = stages.map(st => {
    const cleared = !!stageCleared[st.idx];
    return `
      <div title="${st.name}${cleared ? '（已完成）' : (st.locked ? '（需先破完第一關）' : '（可挑戰）')}" style="
        position:relative;width:42px;height:42px;border-radius:50%;
        border:2.5px solid ${cleared ? '#ff5d73' : (st.locked ? '#64748b' : '#bde0fe')};
        background:${cleared ? 'rgba(255,93,115,0.18)' : 'rgba(255,255,255,0.08)'};
        display:flex;align-items:center;justify-content:center;overflow:hidden;
        opacity:${st.locked && !cleared ? '0.52' : '1'};
      ">
        <img src="${st.img}" alt="${st.name}" style="width:34px;height:34px;object-fit:contain;image-rendering:pixelated;filter:${cleared ? 'grayscale(0.45) brightness(0.85)' : 'none'};" />
        ${cleared ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.38);color:#ff4d6d;font-size:1.55rem;font-weight:900;line-height:1;text-shadow:0 0 6px #000;">✕</div>` : ''}
      </div>
    `;
  }).join('');
}

function canEnterStage(trackIdx) {
  if (trackIdx === 0) return true;
  return !!stageCleared[0];
}

function tryStartStageFlow(trackIdx) {
  if (!canEnterStage(trackIdx)) {
    showShopToast('🔒 還沒破完第一關（吉他妖怪），不能去第二、三關喔！');
    return;
  }
  playTrack(trackIdx);
}

// ===== 設定下方的「我的背包」按鈕與面板 =====
function createBagUI() {
  if (!bagBtnEl) {
    bagBtnEl = document.createElement('button');
    bagBtnEl.id = 'hud-bag-btn';
    bagBtnEl.title = '我的背包';
    bagBtnEl.style.cssText = `
      position:fixed;right:18px;top:64px;z-index:34;display:none;cursor:pointer;
      padding:6px 12px;border-radius:999px;border:2px solid #ffe08a;
      background:rgba(20,28,52,0.92);color:#ffe08a;font-weight:900;font-size:0.88rem;
      align-items:center;gap:6px;box-shadow:0 6px 16px rgba(0,0,0,0.35);
    `;
    bagBtnEl.innerHTML = `
      <img src="${ITEM_ASSET_PATHS.bag}" alt="背包" onerror="this.style.display='none'" style="width:22px;height:22px;object-fit:contain;image-rendering:pixelated;" />
      <span>我的背包</span>
    `;
    bagBtnEl.onclick = openBagModal;
    document.body.appendChild(bagBtnEl);
  }

  if (!bagModalEl) {
    bagModalEl = document.createElement('div');
    bagModalEl.id = 'bag-modal';
    bagModalEl.style.cssText = `
      position:fixed;inset:0;z-index:55;display:none;align-items:center;justify-content:center;
      background:rgba(8,12,26,0.78);font-family:'Noto Sans TC',sans-serif;padding:16px;
    `;
    bagModalEl.innerHTML = `
      <div style="width:min(92vw,520px);background:linear-gradient(180deg,#232c54 0%,#151b36 100%);border:3px solid #ffe08a;border-radius:22px;padding:24px;color:#fff8f0;box-shadow:0 20px 48px rgba(0,0,0,0.6);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:10px;font-size:1.28rem;font-weight:900;color:#ffe08a;">
            <img src="${ITEM_ASSET_PATHS.bag}" alt="背包" onerror="this.style.display='none'" style="width:32px;height:32px;object-fit:contain;image-rendering:pixelated;" />
            <span>我的背包</span>
          </div>
          <button id="bag-close-btn" style="cursor:pointer;padding:6px 14px;border-radius:999px;border:1.5px solid #bde0fe;background:transparent;color:#bde0fe;font-weight:800;">關閉</button>
        </div>
        <div style="font-size:0.88rem;color:#bde0fe;margin-bottom:14px;">道具為消耗品：每關限用 1 次，用完需回魔法樂器行再購買。</div>
        <div id="bag-items-list" style="display:flex;flex-direction:column;gap:10px;"></div>
      </div>
    `;
    document.body.appendChild(bagModalEl);
    document.getElementById('bag-close-btn').onclick = closeBagModal;
    bagModalEl.addEventListener('click', (e) => { if (e.target === bagModalEl) closeBagModal(); });
  }
}

function syncBagButtonVisibility() {
  if (!bagBtnEl) return;
  const settingsBtn = document.getElementById('hud-settings-btn');
  const settingsHidden = settingsBtn ? settingsBtn.classList.contains('hidden') : true;
  const show = !settingsHidden && gameState !== 'TITLE' && gameState !== 'CHAR_SELECT' && gameState !== 'INTRO_STORY' && gameState !== 'ENDING_STORY' && gameState !== 'FINAL_SUMMARY' && gameState !== 'REALITY_RETURN';
  bagBtnEl.style.display = show ? 'inline-flex' : 'none';
  syncStageProgressUI();
}

function openBagModal() {
  if (!bagModalEl) return;
  const listEl = document.getElementById('bag-items-list');
  listEl.innerHTML = MAGIC_SHOP_CONFIG.items.map(item => {
    const qty = itemInventory[item.id] || 0;
    const usedThisStage = !!(rhythmSession && rhythmSession.usedItemsInStage && rhythmSession.usedItemsInStage[item.id]);
    return `
      <div style="display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,0.06);border:1.5px solid rgba(189,224,254,0.35);">
        <img src="${ITEM_ASSET_PATHS[item.imgKey]}" alt="${item.name}" style="width:52px;height:52px;object-fit:contain;image-rendering:pixelated;background:rgba(0,0,0,0.22);border-radius:12px;padding:4px;" />
        <div style="flex:1;">
          <div style="font-weight:900;font-size:1.04rem;color:#ffe08a;">${item.name} × ${qty}</div>
          <div style="font-size:0.86rem;color:#e2e8f0;margin-top:2px;">${item.hintEffect}</div>
        </div>
        <div style="font-size:0.82rem;font-weight:800;color:${usedThisStage ? '#ff8fab' : (qty > 0 ? '#72efdd' : '#94a3b8')};">
          ${usedThisStage ? '本關已用' : (qty > 0 ? '可攜帶' : '未持有')}
        </div>
      </div>
    `;
  }).join('');
  bagModalEl.style.display = 'flex';
}

function closeBagModal() {
  if (bagModalEl) bagModalEl.style.display = 'none';
}

function createAudioUnlockButton() {
  if (audioUnlockBtnEl) return;
  audioUnlockBtnEl = document.createElement('button');
  audioUnlockBtnEl.id = 'audio-unlock-btn';
  audioUnlockBtnEl.innerText = '♪ 點擊開聲';
  audioUnlockBtnEl.style.cssText = `position:fixed;left:18px;top:76px;z-index:50;cursor:pointer;padding:8px 16px;border-radius:999px;border:2px solid #ffe08a;background:rgba(20,28,52,0.92);color:#ffe08a;font-weight:900;font-size:0.92rem;`;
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

function playBoomSfx() {
  const ctx = ensureWebAudio();
  if (!ctx || sfxVolume <= 0) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(Math.min(0.45, 0.38 * sfxVolume), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);

    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const nGain = ctx.createGain();
    noise.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 0.22);
    nGain.gain.setValueAtTime(Math.min(0.35, 0.26 * sfxVolume), now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  } catch (e) {}
}

function playMidiTone(midi, durSec = 0.16, oscType = 'triangle', gainScale = 0.28) {
  if (musicVolume <= 0 || !midi) return;
  playWebTone(440 * Math.pow(2, (midi - 69) / 12), durSec, oscType, gainScale * musicVolume * 0.45);
}

function applyBustAvatar(imgEl, candidates) {
  if (!imgEl || !candidates || !candidates.length) return;
  const uniqueCandidates = [...new Set(candidates.filter(Boolean))];
  let idx = 0;

  imgEl.style.display = 'block';
  imgEl.style.position = 'static';
  imgEl.style.width = '100%';
  imgEl.style.height = '100%';
  imgEl.style.transform = 'none';
  imgEl.style.objectFit = 'contain';
  imgEl.style.objectPosition = 'center bottom';
  imgEl.style.imageRendering = 'pixelated';

  const tryNext = () => {
    if (idx >= uniqueCandidates.length) {
      imgEl.onerror = null;
      return;
    }
    const nextSrc = uniqueCandidates[idx++];
    imgEl.onerror = tryNext;
    imgEl.src = nextSrc;
  };
  tryNext();
}

function setHumanAvatar(imgEl, kind = 'hero') {
  if (kind === 'dizzy') {
    applyBustAvatar(imgEl, [INTRO_ASSET_PATHS.dizzyHero, 'assets/girl3.png', 'girl3.png']);
  } else if (kind === 'guide') {
    applyBustAvatar(imgEl, [INTRO_ASSET_PATHS.bustGuide, 'assets/bust_guide.png', 'bust_guide.png']);
  } else if (kind === 'keeper') {
    applyBustAvatar(imgEl, [INTRO_ASSET_PATHS.bustKeeper, 'assets/bust_keeper.png', 'bust_keeper.png']);
  } else {
    applyBustAvatar(imgEl, [INTRO_ASSET_PATHS.bustHero, 'assets/bust_hero.png', 'bust_hero.png']);
  }
}

function createIntroStoryUI() {
  if (introOverlayEl) return;
  introOverlayEl = document.createElement('div');
  introOverlayEl.id = 'intro-story-overlay';
  introOverlayEl.style.cssText = `position:fixed;inset:0;z-index:36;display:none;pointer-events:none;font-family:'Noto Sans TC',sans-serif;`;
  introOverlayEl.innerHTML = `
    <div id="intro-dialogue-box" style="display:none;pointer-events:auto;position:fixed;left:50%;bottom:26px;transform:translateX(-50%);width:min(92vw,980px);background:linear-gradient(180deg,rgba(55,65,81,0.96) 0%,rgba(31,41,55,0.98) 100%);border:3px solid #f2b5d4;border-radius:18px;padding:22px 28px 18px;color:#f9fafb;">
      <div class="dialogue-avatar-frame" style="position:absolute;left:18px;bottom:calc(100% + 4px);width:188px;height:168px;pointer-events:none;">
        <img id="intro-dlg-avatar" src="assets/bust_guide.png" />
      </div>
      <div id="intro-dlg-speaker" style="color:#ffe38e;font-size:1.22rem;font-weight:900;margin-bottom:10px;">居民</div>
      <div id="intro-dlg-text" style="font-size:1.15rem;line-height:1.72;min-height:58px;margin:4px 0 16px;"></div>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button id="intro-dlg-prev" style="cursor:pointer;font-weight:800;color:#f3f4f6;background:rgba(17,24,39,0.75);border:1.5px solid rgba(242,181,212,0.65);border-radius:999px;padding:7px 16px;">上一句</button>
        <button id="intro-dlg-next" style="cursor:pointer;font-weight:900;color:#1f2937;background:linear-gradient(90deg,#ffe08a 0%,#f2b5d4 100%);border:none;border-radius:999px;padding:8px 22px;">下一句（Enter）</button>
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
  syncBagButtonVisibility();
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
  setHumanAvatar(document.getElementById('intro-dlg-avatar'), 'hero');
  document.getElementById('intro-dlg-speaker').innerText = playerNickname;
  document.getElementById('intro-dlg-text').innerText = line.text;
  document.getElementById('intro-dlg-prev').style.display = introStory.dialogueIdx > 0 ? 'inline-block' : 'none';
  document.getElementById('intro-dlg-next').innerText = introStory.dialogueIdx === INTRO_SNOW_DIALOGUES.length - 1 ? '往前衝！（Enter）' : '下一句（Enter）';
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
  if (step.speaker === 'dizzy') {
    setHumanAvatar(avatar, 'dizzy');
    document.getElementById('intro-dlg-speaker').innerText = `${playerNickname}（頭暈中）`;
  } else if (step.speaker === 'hero') {
    setHumanAvatar(avatar, 'hero');
    document.getElementById('intro-dlg-speaker').innerText = playerNickname;
  } else {
    setHumanAvatar(avatar, 'guide');
    document.getElementById('intro-dlg-speaker').innerText = '居民';
  }
  document.getElementById('intro-dlg-text').innerText = step.text;
  document.getElementById('intro-dlg-prev').style.display = introTour.stepIdx > 0 ? 'inline-block' : 'none';
  document.getElementById('intro-dlg-next').innerText = introTour.stepIdx === INTRO_TOUR_STEPS.length - 1 ? '開始冒險（Enter）' : '下一句（Enter）';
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
  syncBagButtonVisibility();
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
  trackSkipBtnEl.style.cssText = `position:fixed;right:22px;bottom:88px;z-index:32;display:none;cursor:pointer;padding:11px 22px;border-radius:999px;border:2px solid #ffe08a;background:linear-gradient(90deg,rgba(255,224,138,0.96) 0%,rgba(189,224,254,0.96) 100%);color:#141c33;font-weight:900;font-size:1rem;`;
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
function mousePressed() {
  if (gameState !== 'SHOP' || isShopDialogueOpen || isTransitioning) return;
  for (const box of shopPropHitboxes) {
    if (mouseX >= box.x && mouseX <= box.x + box.w && mouseY >= box.y && mouseY <= box.y + box.h) { buyShopItem(box.item); break; }
  }
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); }

// ===== 音遊雪地透視街景＋右上/左下飛彈攻擊特效 & 蹦音效 =====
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
  const stageW = stage ? (stage.clientWidth || window.innerWidth) : window.innerWidth;
  const stageH = stage ? (stage.clientHeight || window.innerHeight) : window.innerHeight;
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

function getStageMonsterCfg(trackIndex = 0) {
  return STAGE_MONSTER_CONFIG[trackIndex] || STAGE_MONSTER_CONFIG[0];
}

function setRhythmMonsterSprite(imgEl, mode = 'normal', trackIndex = 0) {
  if (!imgEl) return;
  const cfg = getStageMonsterCfg(trackIndex);
  let candidates;
  if (mode === 'attack') candidates = [cfg.attack, cfg.down, cfg.normal];
  else if (mode === 'run') candidates = [cfg.run, cfg.attack, cfg.normal];
  else if (mode === 'down') candidates = [cfg.down, cfg.normal];
  else candidates = [cfg.normal, cfg.down];
  let idx = 0;
  const tryNext = () => {
    if (idx >= candidates.length) { imgEl.onerror = null; return; }
    imgEl.onerror = tryNext;
    imgEl.src = candidates[idx++];
  };
  tryNext();
}

function launchSingleFireMeteor() {
  const stage = document.getElementById('rhythm-snow-stage');
  const monWrap = document.getElementById('rhythm-monster-wrap');
  const fireImg = document.getElementById('rhythm-fire-fx');
  if (!stage || !monWrap || !fireImg) return;

  const stageRect = stage.getBoundingClientRect();
  const monRect = monWrap.getBoundingClientRect();
  const targetX = (monRect.left + monRect.width * 0.5) - stageRect.left;
  const targetY = (monRect.top + monRect.height * 0.55) - stageRect.top;

  const fromTopRight = Math.random() < 0.5;
  const startX = fromTopRight ? stageRect.width + 110 : -110;
  const startY = fromTopRight ? -110 : stageRect.height + 70;
  const angleDeg = (Math.atan2(targetY - startY, targetX - startX) * 180) / Math.PI;

  if (rhythmMeteorRafId) cancelAnimationFrame(rhythmMeteorRafId);
  const flightMs = 460;
  const startAt = performance.now();
  let impacted = false;

  fireImg.style.display = 'block';
  fireImg.style.opacity = '1';
  playBoomSfx();

  const stepMeteor = (now) => {
    const p = Math.min(1, (now - startAt) / flightMs);
    const ease = 1 - Math.pow(1 - p, 2.2);
    const curX = startX + (targetX - startX) * ease;
    const curY = startY + (targetY - startY) * ease;

    if (p < 0.82) {
      const scale = 0.85 + p * 0.75;
      fireImg.style.transform = `translate3d(${(curX - 90).toFixed(1)}px, ${(curY - 90).toFixed(1)}px, 0) rotate(${angleDeg.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
    } else {
      if (!impacted) {
        impacted = true;
        playBoomSfx();
        monWrap.classList.add('hit-flash');
        setTimeout(() => monWrap.classList.remove('hit-flash'), 260);
      }
      const burstP = (p - 0.82) / 0.18;
      const burstScale = 1.45 + burstP * 0.9;
      const burstAlpha = Math.max(0, 1 - burstP);
      fireImg.style.opacity = burstAlpha.toFixed(2);
      fireImg.style.transform = `translate3d(${(targetX - 90).toFixed(1)}px, ${(targetY - 90).toFixed(1)}px, 0) scale(${burstScale.toFixed(2)})`;
    }

    if (p < 1 && rhythmSession && rhythmSession.phase !== 'DONE') {
      rhythmMeteorRafId = requestAnimationFrame(stepMeteor);
    } else {
      fireImg.style.display = 'none';
      rhythmMeteorRafId = null;
    }
  };
  rhythmMeteorRafId = requestAnimationFrame(stepMeteor);
}

function applyItemAttackFor3Seconds() {
  clearTimeout(rhythmItemAttackTimer);
  clearInterval(rhythmMeteorInterval);
  const monImg = document.getElementById('rhythm-monster-img');
  const trackIdx = rhythmSession ? rhythmSession.trackIndex : 0;
  if (rhythmSession) rhythmSession.itemAttackEndMs = millis() + 3000;
  if (monImg) { delete monImg.dataset.inited; setRhythmMonsterSprite(monImg, 'attack', trackIdx); }
  launchSingleFireMeteor();
  rhythmMeteorInterval = setInterval(() => {
    if (rhythmSession && rhythmSession.phase !== 'DONE' && millis() < rhythmSession.itemAttackEndMs) launchSingleFireMeteor();
  }, 720);

  rhythmItemAttackTimer = setTimeout(() => {
    clearInterval(rhythmMeteorInterval);
    rhythmMeteorInterval = null;
    if (rhythmSession) rhythmSession.itemAttackEndMs = 0;
    const isPenalty = rhythmSession && rhythmSession.effectType === 'PENALTY' && millis() < rhythmSession.effectEndMs;
    if (monImg) { delete monImg.dataset.inited; setRhythmMonsterSprite(monImg, isPenalty ? 'run' : 'normal', trackIdx); }
  }, 3000);
}

function applyPenaltySpritesFor3Seconds() {
  clearTimeout(rhythmPenaltySpriteTimer);
  const runnerImg = document.getElementById('rhythm-runner-img');
  const monImg = document.getElementById('rhythm-monster-img');
  const trackIdx = rhythmSession ? rhythmSession.trackIndex : 0;
  if (runnerImg) { runnerImg.onerror = null; runnerImg.src = 'assets/snow.png'; }
  if (monImg && !(rhythmSession && millis() < rhythmSession.itemAttackEndMs)) { delete monImg.dataset.inited; setRhythmMonsterSprite(monImg, 'run', trackIdx); }
  rhythmPenaltySpriteTimer = setTimeout(() => { restoreRhythmSpritesAfterPenalty(); }, 3000);
}

function restoreRhythmSpritesAfterPenalty() {
  clearTimeout(rhythmPenaltySpriteTimer);
  rhythmPenaltySpriteTimer = null;
  const runnerImg = document.getElementById('rhythm-runner-img');
  const monImg = document.getElementById('rhythm-monster-img');
  const trackIdx = rhythmSession ? rhythmSession.trackIndex : 0;
  if (runnerImg) { runnerImg.src = 'assets/girl_run.png'; runnerImg.onerror = () => { runnerImg.onerror = null; runnerImg.src = 'assets/girl_walk.png'; }; }
  if (monImg && !(rhythmSession && millis() < rhythmSession.itemAttackEndMs)) { delete monImg.dataset.inited; setRhythmMonsterSprite(monImg, 'normal', trackIdx); }
}

function clearAllRhythmSpriteTimers() {
  clearTimeout(rhythmPenaltySpriteTimer);
  clearTimeout(rhythmItemAttackTimer);
  clearInterval(rhythmMeteorInterval);
  if (rhythmMeteorRafId) cancelAnimationFrame(rhythmMeteorRafId);
  rhythmPenaltySpriteTimer = null; rhythmItemAttackTimer = null; rhythmMeteorInterval = null; rhythmMeteorRafId = null;
  const fireImg = document.getElementById('rhythm-fire-fx');
  if (fireImg) fireImg.style.display = 'none';
}

function triggerRhythmSkillVisual(durationMs = 650) {
  if (!rhythmSession) return;
  rhythmSession.skillFxUntil = millis() + durationMs;
  const stage = document.getElementById('rhythm-snow-stage');
  const runnerImg = document.getElementById('rhythm-runner-img');
  const isPenalty = rhythmSession.effectType === 'PENALTY' && millis() < rhythmSession.effectEndMs;
  if (stage) stage.classList.add('skill-active');
  if (runnerImg && !isPenalty) { runnerImg.src = 'assets/girl_run.png'; runnerImg.onerror = () => { runnerImg.onerror = null; runnerImg.src = 'assets/girl_walk.png'; }; }
  clearTimeout(rhythmGuitarFxTimer);
  rhythmGuitarFxTimer = setTimeout(() => { if (stage) stage.classList.remove('skill-active'); }, durationMs);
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
  const isAttacking = s.itemAttackEndMs && millis() < s.itemAttackEndMs;
  const isPenalty = s.effectType === 'PENALTY' && millis() < s.effectEndMs;
  const shakeX = isAttacking ? Math.sin(millis() * 0.06) * 8 : 0;
  const scale = (0.78 + closeness * 0.28) * (isAttacking ? 1.1 : 1.0);
  wrap.style.bottom = `${bottomPct}%`;
  wrap.style.transform = `translateX(calc(-50% + ${shakeX.toFixed(1)}px)) scale(${scale.toFixed(2)})`;
  wrap.classList.toggle('chasing-close', dist <= 28);

  if (runnerWrap) {
    const isSkill = s.skillFxUntil && millis() < s.skillFxUntil;
    runnerWrap.style.transform = `translateX(-50%) scale(${isSkill ? 1.13 : 1.05})`;
  }

  if (isAttacking) meter.innerText = '🔥 道具爆擊中！';
  else if (dist <= 22) meter.innerText = '⚠️ 妖怪快追上了！';
  else if (dist <= 52) meter.innerText = '追擊中：偏近';
  else meter.innerText = '追擊距離：安全';

  if (monImg && !monImg.dataset.inited) {
    monImg.dataset.inited = '1';
    setRhythmMonsterSprite(monImg, isAttacking ? 'attack' : (isPenalty ? 'run' : 'normal'), s.trackIndex || 0);
  }
}

function createRhythmOverlay() {
  if (rhythmOverlayEl) return;
  rhythmOverlayEl = document.createElement('div');
  rhythmOverlayEl.id = 'rhythm-level-overlay';
  rhythmOverlayEl.style.cssText = `position:fixed;inset:0;z-index:45;display:none;flex-direction:column;justify-content:space-between;background:#0e182e;color:#fff8f0;user-select:none;overflow:hidden;font-family:'Noto Sans TC',sans-serif;`;
  rhythmOverlayEl.innerHTML = `
    <div id="rhythm-snow-stage">
      <div class="snow-ground-scroll"></div>
      <div id="rhythm-scenery-layer" class="rhythm-scenery-layer"></div>
      <div id="rhythm-runner-wrap">
        <img id="rhythm-runner-img" src="assets/girl_run.png" alt="雪地奔跑主角" />
      </div>
      <div id="rhythm-monster-wrap">
        <div id="rhythm-chase-meter">追擊距離：安全</div>
        <img id="rhythm-monster-img" src="assets/guitar2.png" alt="追擊妖怪" />
      </div>
      <img id="rhythm-fire-fx" src="assets/fire.png" alt="攻擊特效" style="display:none;position:absolute;left:0;top:0;width:180px;height:180px;object-fit:contain;pointer-events:none;z-index:14;filter:drop-shadow(0 0 18px rgba(255,140,40,0.95));" />
    </div>
    <div style="position:relative;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:12px 20px 12px 250px;background:rgba(12,16,32,0.85);border-bottom:2px solid rgba(189,224,254,0.35);">
      <div>
        <div id="rhythm-title" style="font-size:1.12rem;font-weight:900;color:#ffe08a;">第一關 鋼琴花園</div>
        <div id="rhythm-status-badge" style="font-size:0.84rem;color:#bde0fe;margin-top:2px;">雪地透視街景 × 妖怪追擊 × 鋼琴塊節奏（需 25 靈感通關）</div>
      </div>
      <div style="display:flex;gap:12px;align-items:center;font-weight:800;font-size:0.95rem;">
        <div id="rhythm-score">分數：0</div>
        <div id="rhythm-quiz-prog">問答：0 / 3</div>
        <div id="rhythm-inspiration">✦ 靈感：0</div>
        <button id="rhythm-exit-btn" style="cursor:pointer;padding:6px 14px;border-radius:999px;border:1.5px solid #f2b5d4;background:rgba(36,18,59,0.92);color:#fff;font-weight:700;">返回地圖</button>
      </div>
    </div>
    <div id="rhythm-stage-wrap" style="position:relative;z-index:3;flex:1;display:flex;justify-content:center;align-items:stretch;overflow:hidden;padding:10px 16px 6px;">
      <div id="rhythm-lanes" style="position:relative;width:min(94vw,520px);height:100%;background:rgba(12,17,36,0.68);border:2px solid rgba(189,224,254,0.55);border-radius:18px;overflow:hidden;backdrop-filter:blur(2px);">
        <div style="position:absolute;left:0;right:0;bottom:22px;height:6px;background:linear-gradient(90deg,#ffe08a,#ff8fab,#bde0fe);z-index:4;"></div>
      </div>
      <div id="rhythm-penalty-badge">
        <img src="assets/snow.png" alt="懲罰雪花" />
        <span id="rhythm-penalty-text">懲罰 3 秒（1.5× 追趕）</span>
      </div>
      <div id="rhythm-intro-modal" style="display:none;position:absolute;inset:0;z-index:20;background:rgba(8,12,26,0.88);align-items:center;justify-content:center;padding:16px;">
        <div style="width:min(94vw,520px);background:#1b2242;border:3px solid #ffe08a;border-radius:22px;padding:26px;text-align:left;">
          <div style="font-size:1.38rem;font-weight:900;color:#ffe08a;margin-bottom:12px;text-align:center;">🎵 操作說明</div>
          <ul style="margin:0 0 14px;padding-left:20px;line-height:1.82;font-size:0.98rem;">
            <li><b>通關條件</b>：本關至少拿到 <b>25 個音樂靈感</b> 才算通關，未達標需再玩一次！</li>
            <li><b>操作說明</b>：使用 <b>← ↓ ↑ →</b> 或 <b>WASD</b> 接音符，每關固定穿插 <b>3 題音樂問答</b>。</li>
            <li><b>獎懲機制</b>：答對進入「黃金時刻 3 秒（分數 ×2）」；答錯觸發「懲罰 3 秒（1.5× 追趕）」與雪花提示。</li>
          </ul>
          <div id="rhythm-intro-cheer" style="text-align:center;font-size:1.08rem;font-weight:900;color:#ff8fab;margin-bottom:18px;">加油，打倒吉他妖怪！</div>
          <div style="text-align:center;">
            <button id="rhythm-start-btn" style="cursor:pointer;padding:12px 36px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a 0%,#ff8fab 100%);color:#161d36;font-size:1.1rem;font-weight:900;">START</button>
          </div>
        </div>
      </div>
      <div id="rhythm-effect-banner" style="display:none;position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:11;padding:8px 20px;border-radius:999px;background:rgba(14,18,36,0.92);border:2px solid #ffe08a;color:#ffe08a;font-weight:900;"></div>
      <div id="rhythm-countdown-box" style="display:none;position:absolute;inset:0;z-index:12;background:rgba(9,12,26,0.65);align-items:center;justify-content:center;flex-direction:column;">
        <div id="rhythm-countdown-label" style="font-size:1.1rem;color:#ffe08a;font-weight:800;">準備回到雪地音遊！</div>
        <div id="rhythm-countdown-num" style="font-size:4rem;font-weight:900;">3</div>
      </div>
      <div id="rhythm-quiz-modal" style="display:none;position:absolute;inset:0;z-index:15;background:rgba(8,11,24,0.88);align-items:center;justify-content:center;padding:16px;">
        <div style="width:min(94vw,560px);background:#1b2242;border:3px solid #ffe08a;border-radius:20px;padding:22px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
            <span id="rhythm-quiz-tag" style="background:#ffe08a;color:#1b2242;font-weight:900;padding:4px 12px;border-radius:999px;">音樂問答 1/3</span>
            <span id="rhythm-quiz-timer" style="font-size:1.2rem;font-weight:900;color:#ff8fab;">20s</span>
          </div>
          <div id="rhythm-quiz-question" style="font-size:1.12rem;font-weight:800;margin-bottom:12px;"></div>
          <div id="rhythm-quiz-hint" style="display:none;margin-bottom:10px;padding:8px 12px;border-radius:10px;background:rgba(189,224,254,0.16);color:#bde0fe;"></div>
          <div id="rhythm-quiz-options" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;"></div>
          <div id="rhythm-quiz-items" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
        </div>
      </div>
      <div id="rhythm-result-modal" style="display:none;position:absolute;inset:0;z-index:18;background:rgba(9,12,26,0.92);align-items:center;justify-content:center;padding:16px;overflow:hidden;">
        <div style="position:absolute;left:max(18px,3vw);bottom:18px;z-index:2;pointer-events:none;display:flex;flex-direction:column;align-items:center;">
          <div id="rhythm-result-boss-bubble" style="background:rgba(28,33,56,0.95);border:2px solid #cbd5e1;color:#e2e8f0;padding:6px 13px;border-radius:14px;font-size:0.86rem;font-weight:800;margin-bottom:6px;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,0.45);">💫 嗚哇……被彈飛了</div>
          <img id="rhythm-result-boss-img" src="assets/guitar1.png" alt="關卡妖怪" style="width:154px;height:154px;object-fit:contain;image-rendering:pixelated;" />
        </div>
        <div style="position:absolute;right:max(18px,3vw);bottom:18px;z-index:2;pointer-events:none;display:flex;flex-direction:column;align-items:center;">
          <div id="rhythm-result-hero-bubble" style="position:relative;background:linear-gradient(90deg,#ffe08a,#ffd6e4);border:2.5px solid #fff8f0;color:#1b2242;padding:8px 15px;border-radius:16px;font-size:0.95rem;font-weight:900;margin-bottom:8px;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,0.45);">終於贏了！節奏超穩 ✨</div>
          <img id="rhythm-result-hero-img" src="assets/girl_happy.png" alt="結算主角" style="width:176px;height:176px;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.5));" />
        </div>
        <div style="position:relative;z-index:3;width:min(94vw,490px);background:linear-gradient(180deg,#232c54 0%,#171d38 100%);border:3px solid #ffe08a;border-radius:24px;padding:26px 22px;text-align:center;box-shadow:0 20px 48px rgba(0,0,0,0.6);">
          <div id="rhythm-result-rank" style="display:inline-block;padding:4px 16px;border-radius:999px;background:linear-gradient(90deg,#ffe08a,#ff8fab);color:#161d36;font-weight:900;font-size:0.95rem;margin-bottom:8px;">RANK A</div>
          <div id="rhythm-result-heading" style="font-size:1.55rem;font-weight:900;color:#fff8f0;margin-bottom:6px;">🎵 關卡結算</div>
          <div id="rhythm-result-subtitle" style="font-size:0.92rem;color:#bde0fe;margin-bottom:16px;">雪國演奏挑戰完成！</div>
          <div id="rhythm-result-summary" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px;"></div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
            <button id="rhythm-wrong-btn" style="cursor:pointer;padding:10px 18px;border-radius:999px;border:2px solid #ff8fab;background:rgba(255,143,171,0.14);color:#ffd6e4;font-weight:900;font-size:0.94rem;">看錯題</button>
            <button id="rhythm-retry-btn" style="cursor:pointer;padding:10px 20px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a,#ff8fab);color:#1b2242;font-weight:900;font-size:0.94rem;">再玩一次</button>
            <button id="rhythm-ending-btn" style="display:none;cursor:pointer;padding:10px 20px;border-radius:999px;border:2px solid #72efdd;background:rgba(114,239,221,0.18);color:#72efdd;font-weight:900;font-size:0.94rem;">✨ 結局劇情</button>
            <button id="rhythm-finish-btn" style="cursor:pointer;padding:10px 20px;border-radius:999px;border:2px solid #bde0fe;background:rgba(255,255,255,0.08);color:#fff;font-weight:800;font-size:0.94rem;">回雪地地圖</button>
          </div>
        </div>
      </div>
    </div>
    <div style="position:relative;z-index:5;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px 18px 18px;background:rgba(10,13,26,0.92);">
      <button class="rhythm-pad-btn" data-dir="left" style="height:60px;border-radius:16px;border:2px solid #bde0fe;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">←</button>
      <button class="rhythm-pad-btn" data-dir="down" style="height:60px;border-radius:16px;border:2px solid #ffd6e4;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">↓</button>
      <button class="rhythm-pad-btn" data-dir="up" style="height:60px;border-radius:16px;border:2px solid #ffe08a;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">↑</button>
      <button class="rhythm-pad-btn" data-dir="right" style="height:60px;border-radius:16px;border:2px solid #cdb4db;background:#23315c;color:#fff;font-size:1.6rem;font-weight:900;cursor:pointer;">→</button>
    </div>
  `;
  document.body.appendChild(rhythmOverlayEl);

  const monImg = document.getElementById('rhythm-monster-img');
  if (monImg) { monImg.onerror = () => { monImg.onerror = null; monImg.src = 'assets/guitar1.png'; }; }
  const fireImg = document.getElementById('rhythm-fire-fx');
  if (fireImg) { fireImg.onerror = () => { fireImg.style.display = 'none'; }; }
  const resultHeroImg = document.getElementById('rhythm-result-hero-img');
  if (resultHeroImg) { resultHeroImg.onerror = () => { resultHeroImg.onerror = null; resultHeroImg.src = 'assets/girl.png'; }; }
  const resultBossImg = document.getElementById('rhythm-result-boss-img');
  if (resultBossImg) { resultBossImg.onerror = () => { resultBossImg.onerror = null; resultBossImg.src = 'assets/guitar.png'; }; }

  const lanesEl = document.getElementById('rhythm-lanes');
  RHYTHM_DIRS.forEach((dir, i) => {
    const col = document.createElement('div');
    col.style.cssText = `position:absolute;top:0;bottom:0;left:${i * 25}%;width:25%;border-right:${i < 3 ? '1px solid rgba(255,255,255,0.12)' : 'none'};display:flex;align-items:flex-end;justify-content:center;padding-bottom:30px;pointer-events:none;`;
    col.innerHTML = `<span id="lane-target-${dir}" style="width:62px;height:50px;border-radius:12px;border:2px solid rgba(255,224,138,0.85);background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:900;color:#ffe08a;">${RHYTHM_DIR_LABELS[dir]}</span>`;
    lanesEl.appendChild(col);
  });

  document.getElementById('rhythm-start-btn').onclick = confirmRhythmStart;
  document.getElementById('rhythm-exit-btn').onclick = returnToMap;
  document.getElementById('rhythm-wrong-btn').onclick = () => openWrongReviewModal(true);
  document.getElementById('rhythm-retry-btn').onclick = () => startLevelRhythmGame(rhythmSession ? rhythmSession.trackIndex : 0);
  document.getElementById('rhythm-ending-btn').onclick = startEndingStory;
  document.getElementById('rhythm-finish-btn').onclick = returnToMap;
  document.querySelectorAll('.rhythm-pad-btn').forEach(btn => {
    const dir = btn.dataset.dir;
    const trigger = (e) => { e.preventDefault(); if (gameState === 'LEVEL_PAGE' && rhythmSession && rhythmSession.phase === 'PLAYING') handleRhythmHit(dir); };
    btn.addEventListener('touchstart', trigger, { passive: false });
    btn.addEventListener('mousedown', trigger);
  });
}

function ensureRhythmOpeningUI() {
  const wrap = document.getElementById('rhythm-stage-wrap');
  if (!wrap || document.getElementById('rhythm-opening-layer')) return;

  const layer = document.createElement('div');
  layer.id = 'rhythm-opening-layer';
  layer.style.cssText = `
    display:none;position:absolute;inset:0;z-index:22;
    background:rgba(8,12,26,0.72);
    pointer-events:auto;font-family:'Noto Sans TC',sans-serif;
  `;
  layer.innerHTML = `
    <div style="position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(92vw,860px);background:rgba(24,32,58,0.97);border:3px solid #ffe08a;border-radius:20px;padding:22px 26px 18px;color:#fff8f0;">
      <div style="position:absolute;left:20px;bottom:calc(100% + 4px);width:156px;height:142px;pointer-events:none;background:transparent;">
        <img id="rhythm-op-avatar" src="assets/bust_hero.png" alt="對話頭像" style="display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;image-rendering:pixelated;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.45));" />
      </div>
      <div id="rhythm-op-speaker" style="color:#ffe08a;font-size:1.18rem;font-weight:900;margin-bottom:6px;">居民</div>
      <div id="rhythm-op-text" style="font-size:1.1rem;line-height:1.65;min-height:52px;margin-bottom:14px;"></div>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button id="rhythm-op-skip" style="cursor:pointer;padding:7px 16px;border-radius:999px;border:1.5px solid #bde0fe;background:transparent;color:#bde0fe;font-weight:800;">跳過劇情</button>
        <button id="rhythm-op-next" style="cursor:pointer;padding:8px 22px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a,#ff8fab);color:#18203a;font-weight:900;">下一句</button>
      </div>
    </div>
  `;
  wrap.appendChild(layer);

  document.getElementById('rhythm-op-skip').onclick = finishRhythmOpeningToIntro;
  document.getElementById('rhythm-op-next').onclick = advanceRhythmOpening;
}

function startRhythmOpening(trackIndex) {
  ensureRhythmOpeningUI();
  const cfg = getStageMonsterCfg(trackIndex);
  const prevVisits = stageVisitCount[trackIndex] || 0;
  stageVisitCount[trackIndex] = prevVisits + 1;

  const lines = prevVisits > 0
    ? (RHYTHM_STAGE_REVISIT_SCRIPT[trackIndex] || [
        { who: 'boss', name: cfg.name, text: `咦？你又回來啦？這次有湊到 ${REQUIRED_INSPIRATION} 個靈感嗎？` },
        { who: 'hero', name: null, text: '當然，再來一次吧！' }
      ])
    : RHYTHM_STAGE_OPENING_SCRIPT[trackIndex];

  const layer = document.getElementById('rhythm-opening-layer');
  const introModal = document.getElementById('rhythm-intro-modal');
  const cheerEl = document.getElementById('rhythm-intro-cheer');
  if (cheerEl) cheerEl.innerText = `加油，集滿 ${REQUIRED_INSPIRATION} 靈感打倒${cfg.name}！`;

  if (!lines || !lines.length) {
    rhythmOpeningState.active = false;
    if (layer) layer.style.display = 'none';
    if (introModal) introModal.style.display = 'flex';
    return;
  }

  rhythmOpeningState = { active: true, step: 0, lines, trackIndex };
  if (introModal) introModal.style.display = 'none';
  layer.style.display = 'block';
  renderRhythmOpeningStep();
}

function renderRhythmOpeningStep() {
  const line = rhythmOpeningState.lines[rhythmOpeningState.step];
  if (!line) return;
  const cfg = getStageMonsterCfg(rhythmOpeningState.trackIndex || 0);

  const avatarEl = document.getElementById('rhythm-op-avatar');
  if (line.who === 'dizzy') {
    setHumanAvatar(avatarEl, 'dizzy');
    document.getElementById('rhythm-op-speaker').innerText = `${playerNickname}（頭暈中）`;
  } else if (line.who === 'hero') {
    setHumanAvatar(avatarEl, 'hero');
    document.getElementById('rhythm-op-speaker').innerText = playerNickname;
  } else if (line.who === 'guide') {
    setHumanAvatar(avatarEl, 'guide');
    document.getElementById('rhythm-op-speaker').innerText = line.name;
  } else {
    applyBustAvatar(avatarEl, [cfg.attack, cfg.normal, cfg.down]);
    document.getElementById('rhythm-op-speaker').innerText = line.name || cfg.name;
    playWebTone(190, 0.2, 'sawtooth', 0.14 * sfxVolume);
  }

  document.getElementById('rhythm-op-text').innerText = line.text;
  document.getElementById('rhythm-op-next').innerText =
    rhythmOpeningState.step === rhythmOpeningState.lines.length - 1 ? '查看操作說明' : '下一句';
}

function advanceRhythmOpening() {
  if (!rhythmOpeningState.active) return;
  rhythmOpeningState.step++;
  if (rhythmOpeningState.step < rhythmOpeningState.lines.length) renderRhythmOpeningStep();
  else finishRhythmOpeningToIntro();
}

function finishRhythmOpeningToIntro() {
  rhythmOpeningState.active = false;
  const layer = document.getElementById('rhythm-opening-layer');
  const introModal = document.getElementById('rhythm-intro-modal');
  if (layer) layer.style.display = 'none';
  if (introModal) introModal.style.display = 'flex';
}

function confirmRhythmStart() {
  const s = rhythmSession;
  if (!s || s.phase !== 'INTRO') return;
  document.getElementById('rhythm-intro-modal').style.display = 'none';
  stopBgmLoop();
  s.phase = 'PLAYING'; s.lastQuizPlayedMs = millis();
  startRhythmBackingTrack(s.trackIndex);
  rhythmLastFrameMs = performance.now();
  if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  rhythmRafId = requestAnimationFrame(rhythmLoop);
}

function startLevelRhythmGame(trackIndex) {
  showTrackSkipButton(false); stopCurrentTrack(); stopRhythmBackingTrack();
  clearAllRhythmSpriteTimers();
  restoreRhythmSpritesAfterPenalty();
  if (endingOverlayEl) endingOverlayEl.style.display = 'none';
  if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  gameState = 'LEVEL_PAGE';
  createRhythmOverlay();
  initRhythmScenery();

  const st = staves[trackIndex] || staves[0];
  const cfg = getStageMonsterCfg(trackIndex);
  const playableSource = st.notes.filter(n => n.m > 0);
  const totalNotes = Math.max(18, Math.min(26, playableSource.length || 18));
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
    baseSpeed: 340, lastQuizPlayedMs: -999999, minQuizGapMs: 0,
    pendingEffect: 'NONE', pendingIsTimeout: false, pendingItemAttack: false,
    effectType: 'NONE', effectEndMs: 0, itemAttackEndMs: 0,
    quizUsedItem: false, quizEndMs: 0, quizTimerId: null, countdownTimerId: null,
    usedItemsInStage: { metronome: false, tunerClip: false, musicStand: false },
    eliminatedOpts: [],
    chaseDistance: 68, skillFxUntil: 0, monsterKey: cfg.key, armedSkill: null
  };

  const monImg = document.getElementById('rhythm-monster-img');
  if (monImg) { delete monImg.dataset.inited; setRhythmMonsterSprite(monImg, 'normal', trackIndex); }

  document.getElementById('rhythm-title').innerText = `${st.title}（鋼琴塊 ${totalNotes} 鍵＋隨機 3 題問答）`;
  document.getElementById('rhythm-quiz-modal').style.display = 'none';
  document.getElementById('rhythm-countdown-box').style.display = 'none';
  document.getElementById('rhythm-effect-banner').style.display = 'none';
  document.getElementById('rhythm-result-modal').style.display = 'none';
  rhythmOverlayEl.style.display = 'flex';
  syncBagButtonVisibility();
  renderRhythmNotes(); syncRhythmHud();
  startRhythmOpening(trackIndex);
}

function startRhythmBackingTrack(trackIndex) {
  stopRhythmBackingTrack();
  const st = staves[trackIndex] || staves[0];
  if (!st || musicVolume <= 0) return;
  const scheduleLoop = () => {
    if (!rhythmSession || rhythmSession.phase === 'DONE') return;
    let offsetMs = 200;
    let step = 0;
    st.notes.forEach(n => {
      const durMs = Math.max(120, (n.d || 0.3) * 1000);
      if (n.m > 0) {
        const t = setTimeout(() => {
          if (rhythmSession && rhythmSession.phase === 'PLAYING') {
            playMidiTone(n.m, Math.min((n.d || 0.3) * 0.85, 0.42), st.oscType || 'triangle', 0.22);
            if (step % 2 === 0 && st.bassMidi) {
              playMidiTone(st.bassMidi + (step % 4 === 2 ? 7 : 0), 0.22, 'sine', 0.14);
            }
          }
        }, offsetMs);
        rhythmBgNoteTimers.push(t);
      }
      offsetMs += durMs;
      step++;
    });
    rhythmBgLoopTimer = setTimeout(scheduleLoop, offsetMs + 220);
  };
  scheduleLoop();
}

function stopRhythmBackingTrack() { clearTimeout(rhythmBgLoopTimer); rhythmBgLoopTimer = null; rhythmBgNoteTimers.forEach(t => clearTimeout(t)); rhythmBgNoteTimers = []; }

function triggerNoteQuizUnconditional(n) {
  const s = rhythmSession;
  if (!s || !n || !n.quizAfter || n.quizTriggered) return false;
  if (s.quizIndex >= s.questions.length) return false;
  n.quizTriggered = true;
  s.lastQuizPlayedMs = millis();
  openRhythmQuiz();
  return true;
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
    if (n.y > hitY + 62) {
      n.missed = true;
      adjustRhythmChase(-9, false);
      if (triggerNoteQuizUnconditional(n)) return;
    }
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
  if (triggerNoteQuizUnconditional(bestNote)) return;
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
  s.phase = 'QUIZ'; s.eliminatedOpts = []; s.quizUsedItem = false;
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
    btn.onclick = () => submitRhythmQuizAnswer(idx === qData.ans, false, optText);
    optsWrap.appendChild(btn);
  });
  renderRhythmShopItemButtons(qData);
  s.quizEndMs = millis() + 20000;
  document.getElementById('rhythm-quiz-modal').style.display = 'flex';
  clearInterval(s.quizTimerId);
  const tick = () => {
    const rem = Math.max(0, Math.ceil((s.quizEndMs - millis()) / 1000));
    document.getElementById('rhythm-quiz-timer').innerText = `${rem}s`;
    if (rem <= 0) { clearInterval(s.quizTimerId); submitRhythmQuizAnswer(false, true, '（時間到未作答）'); }
  };
  tick(); s.quizTimerId = setInterval(tick, 200);
}

function consumeStageItem(itemId) {
  const s = rhythmSession;
  if (!s) return false;
  if ((itemInventory[itemId] || 0) <= 0 || s.usedItemsInStage[itemId]) return false;
  itemInventory[itemId] -= 1;
  s.usedItemsInStage[itemId] = true;
  s.quizUsedItem = true;
  return true;
}

function renderRhythmShopItemButtons(qData) {
  const s = rhythmSession, wrap = document.getElementById('rhythm-quiz-items');
  wrap.innerHTML = '';
  const addBtn = (itemId, label, onClick) => {
    const qty = itemInventory[itemId] || 0;
    const usedStage = !!(s.usedItemsInStage && s.usedItemsInStage[itemId]);
    const disabled = qty <= 0 || usedStage;
    const b = document.createElement('button');
    b.innerText = `${label}（剩 ${qty}）${usedStage ? '・本關已用' : ''}`;
    b.disabled = disabled;
    b.style.cssText = `cursor:${disabled ? 'not-allowed' : 'pointer'};opacity:${disabled ? '0.45' : '1'};padding:6px 12px;border-radius:999px;border:1.5px solid #ffe08a;background:rgba(255,224,138,0.14);color:#ffe08a;font-weight:800;font-size:0.84rem;`;
    b.onclick = () => {
      if (!consumeStageItem(itemId)) return;
      onClick();
      renderRhythmShopItemButtons(qData);
    };
    wrap.appendChild(b);
  };
  addBtn('metronome', '節拍器（排除干擾）', () => {
    const wrong = qData.opts.map((_, i) => i).filter(i => i !== qData.ans && !s.eliminatedOpts.includes(i));
    if (wrong.length) { s.eliminatedOpts.push(wrong[0]); const btn = wrap.parentElement.querySelector(`.rhythm-opt-btn[data-opt-idx="${wrong[0]}"]`); if (btn) { btn.disabled = true; btn.style.opacity = '0.25'; } triggerRhythmSkillVisual(650); }
  });
  addBtn('tunerClip', '調音夾（提示＋5秒）', () => {
    s.quizEndMs += 5000; const hintEl = document.getElementById('rhythm-quiz-hint'); hintEl.innerText = `💡 提示：${qData.hint}`; hintEl.style.display = 'block'; triggerRhythmSkillVisual(750);
  });
  addBtn('musicStand', '魔法譜架（標示答案）', () => {
    const btn = wrap.parentElement.querySelector(`.rhythm-opt-btn[data-opt-idx="${qData.ans}"]`); if (btn) { btn.style.borderColor = '#72efdd'; btn.style.background = '#1f5c54'; } triggerRhythmSkillVisual(950);
  });
}

function submitRhythmQuizAnswer(isCorrect, isTimeout = false, chosenText = '') {
  const s = rhythmSession;
  if (!s || s.phase !== 'QUIZ') return;
  clearInterval(s.quizTimerId); document.getElementById('rhythm-quiz-modal').style.display = 'none';
  const qData = s.questions[s.quizIndex - 1] || s.questions[s.quizIndex];
  s.quizIndex++;
  s.pendingEffect = isCorrect ? 'GOLDEN' : 'PENALTY';
  s.pendingIsTimeout = isTimeout;
  s.pendingItemAttack = !!s.quizUsedItem;
  if (isCorrect) {
    musicInspiration += 5; s.inspirationEarned += 5; adjustRhythmChase(18, true);
    playWebTone(1046, 0.22, 'triangle', 0.16 * sfxVolume);
  } else {
    if (qData) {
      quizWrongHistory.push({
        stageTitle: s.title,
        q: qData.q,
        chosen: isTimeout ? '（超時未作答）' : (chosenText || '未作答'),
        answer: qData.opts[qData.ans],
        hint: qData.hint
      });
    }
    adjustRhythmChase(-22, false);
    playWebTone(220, 0.28, 'sawtooth', 0.14 * sfxVolume);
  }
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
      if (s.pendingItemAttack) {
        s.pendingItemAttack = false;
        adjustRhythmChase(16, true);
        applyItemAttackFor3Seconds();
      }
      s.phase = 'PLAYING'; rhythmLastFrameMs = performance.now(); rhythmRafId = requestAnimationFrame(rhythmLoop);
    }
  };
  clearInterval(s.countdownTimerId); tick(); s.countdownTimerId = setInterval(tick, 150);
}

function finishRhythmLevel() {
  const s = rhythmSession; if (!s || s.phase === 'DONE') return;
  s.phase = 'DONE'; clearInterval(s.quizTimerId); clearInterval(s.countdownTimerId);
  clearAllRhythmSpriteTimers();
  restoreRhythmSpritesAfterPenalty();
  stopRhythmBackingTrack(); if (rhythmRafId) cancelAnimationFrame(rhythmRafId);

  const cfg = getStageMonsterCfg(s.trackIndex);
  const hitCount = s.notes.filter(n => n.hit).length;
  const passed = s.inspirationEarned >= REQUIRED_INSPIRATION;

  if (passed) {
    stageCleared[s.trackIndex] = true;
    syncStageProgressUI();
  }
  const prevBest = stageBestStats[s.trackIndex] || { score: 0, hit: 0, total: 0, cleared: false };
  stageBestStats[s.trackIndex] = {
    score: Math.max(prevBest.score, s.score),
    hit: Math.max(prevBest.hit, hitCount),
    total: s.notes.length,
    cleared: prevBest.cleared || passed
  };

  const allCleared = stageCleared.every(Boolean);
  const rank = !passed
    ? 'FAILED'
    : s.score >= 30 ? 'RANK S' : s.score >= 20 ? 'RANK A' : s.score >= 10 ? 'RANK B' : 'RANK C';
  const subtitle = !passed
    ? `通關失敗！本關拿到 ${s.inspirationEarned} 個靈感，需滿 ${REQUIRED_INSPIRATION} 個才能通關。`
    : allCleared
      ? '三關全數通關！可以前往結局劇情了！'
      : `成功擊退${cfg.name}，已蓋章解鎖下一關！`;

  const headingEl = document.getElementById('rhythm-result-heading');
  if (headingEl) headingEl.innerText = passed ? '🎵 關卡結算' : '💥 通關失敗';

  const heroImg = document.getElementById('rhythm-result-hero-img');
  const heroBubble = document.getElementById('rhythm-result-hero-bubble');
  const bossBubble = document.getElementById('rhythm-result-boss-bubble');
  const bossImg = document.getElementById('rhythm-result-boss-img');

  if (heroImg) {
    heroImg.onerror = () => { heroImg.onerror = null; heroImg.src = 'assets/girl.png'; };
    heroImg.src = passed ? 'assets/girl_happy.png' : 'assets/snow.png';
  }
  if (heroBubble) heroBubble.innerText = passed ? '終於贏了！節奏超穩 ✨' : '嗚哇……被雪埋住了，再玩一次！';
  if (bossBubble) bossBubble.innerText = passed ? '💫 嗚哇……被彈飛了！' : `哈哈！還差 ${REQUIRED_INSPIRATION - s.inspirationEarned} 個靈感喔！`;
  if (bossImg) {
    bossImg.onerror = () => { bossImg.onerror = null; bossImg.src = cfg.normal; };
    bossImg.src = passed ? cfg.down : cfg.attack;
    bossImg.style.transform = passed ? 'rotate(-26deg) scaleX(-1)' : 'scaleX(1)';
    bossImg.style.filter = passed
      ? 'grayscale(0.55) brightness(0.82) drop-shadow(0 10px 16px rgba(0,0,0,0.55))'
      : 'drop-shadow(0 10px 18px rgba(255,93,115,0.45))';
  }

  const endingBtn = document.getElementById('rhythm-ending-btn');
  if (endingBtn) endingBtn.style.display = (passed && allCleared) ? 'inline-block' : 'none';

  const finishBtn = document.getElementById('rhythm-finish-btn');
  if (finishBtn) finishBtn.style.display = passed ? 'inline-block' : 'none';

  document.getElementById('rhythm-result-rank').innerText = rank;
  document.getElementById('rhythm-result-subtitle').innerText = subtitle;
  document.getElementById('rhythm-result-summary').innerHTML = `
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(255,224,138,0.45);border-radius:14px;padding:12px;">
      <div style="font-size:0.82rem;color:#bde0fe;">總得分</div>
      <div style="font-size:1.45rem;font-weight:900;color:#ffe08a;">${s.score}</div>
    </div>
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(255,143,171,0.45);border-radius:14px;padding:12px;">
      <div style="font-size:0.82rem;color:#bde0fe;">命中音符</div>
      <div style="font-size:1.45rem;font-weight:900;color:#ff8fab;">${hitCount} / ${s.notes.length}</div>
    </div>
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(189,224,254,0.45);border-radius:14px;padding:12px;">
      <div style="font-size:0.82rem;color:#bde0fe;">本次靈感（門檻 ${REQUIRED_INSPIRATION}）</div>
      <div style="font-size:1.3rem;font-weight:900;color:#72efdd;">+${s.inspirationEarned}</div>
    </div>
    <div style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(189,224,254,0.45);border-radius:14px;padding:12px;">
      <div style="font-size:0.82rem;color:#bde0fe;">通關狀態</div>
      <div style="font-size:1.3rem;font-weight:900;color:${passed ? '#72efdd' : '#ff8fab'};">${passed ? '✓ 已通關' : '未通關'}</div>
    </div>
  `;
  document.getElementById('rhythm-result-modal').style.display = 'flex';
}

function syncRhythmHud() {
  const s = rhythmSession; if (!s) return;
  const cfg = getStageMonsterCfg(s.trackIndex);
  document.getElementById('rhythm-score').innerText = `分數：${s.score}`;
  document.getElementById('rhythm-quiz-prog').innerText = `問答：${s.quizIndex} / 3`;
  document.getElementById('rhythm-inspiration').innerText = `✦ 靈感：${musicInspiration}`;

  const stage = document.getElementById('rhythm-snow-stage');
  const badge = document.getElementById('rhythm-penalty-badge');
  const banner = document.getElementById('rhythm-effect-banner');
  const isPenalty = s.effectType === 'PENALTY' && millis() < s.effectEndMs;
  const isAttacking = s.itemAttackEndMs && millis() < s.itemAttackEndMs;
  if (stage) stage.classList.toggle('penalty-mode', isPenalty);
  if (badge) badge.style.display = isPenalty ? 'flex' : 'none';
  if (banner) {
    if (isAttacking) {
      banner.innerText = `🔥 道具爆擊中（${cfg.name}受創 3 秒）`;
      banner.style.display = 'block';
    } else if (isPenalty) {
      banner.style.display = 'none';
    } else if (s.effectType !== 'NONE' && millis() >= s.effectEndMs) {
      s.effectType = 'NONE';
      banner.style.display = 'none';
    }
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
    <div style="position:fixed;left:50%;bottom:26px;transform:translateX(-50%);width:min(92vw,900px);background:rgba(20,28,54,0.96);border:3px solid #bde0fe;border-radius:22px;padding:26px 28px 20px;color:#f8fbff;">
      <div class="dialogue-avatar-frame" style="position:absolute;left:22px;bottom:calc(100% + 4px);width:188px;height:168px;pointer-events:none;">
        <img id="fairy-dlg-img" class="dialogue-bust-avatar" src="assets/piano.png" />
      </div>
      <div id="fairy-dlg-speaker" style="color:#ffe08a;font-size:1.15rem;font-weight:900;margin-bottom:8px;">鋼琴妖怪</div>
      <div id="fairy-dlg-text" style="font-size:1.12rem;line-height:1.65;min-height:52px;margin-bottom:14px;"></div>
      <div style="display:flex;justify-content:space-between;">
        <button id="fairy-dlg-close" style="cursor:pointer;padding:7px 18px;border-radius:999px;border:1.5px solid #bde0fe;background:transparent;color:#bde0fe;font-weight:800;">離開</button>
        <button id="fairy-dlg-next" style="cursor:pointer;padding:8px 20px;border-radius:999px;border:none;background:#ffe08a;color:#162238;font-weight:900;">繼續 (E / Enter)</button>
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
  if (fairyDialogueStep === 1) {
    setHumanAvatar(document.getElementById('fairy-dlg-img'), 'hero');
    document.getElementById('fairy-dlg-speaker').innerText = playerNickname;
    document.getElementById('fairy-dlg-text').innerText = '別小看我！';
  } else {
    applyBustAvatar(document.getElementById('fairy-dlg-img'), [`assets/${fairyDialogueStep === 2 ? meta.altImg : meta.baseImg}.png`, `assets/${meta.baseImg}.png`, 'assets/guitar1.png']);
    document.getElementById('fairy-dlg-speaker').innerText = meta.name;
    document.getElementById('fairy-dlg-text').innerText = meta.line;
  }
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
function createEPromptOverlay() {
  if (ePromptEl) return;
  ePromptEl = document.createElement('div');
  ePromptEl.style.cssText = `position:fixed;left:50%;bottom:60px;transform:translateX(-50%);background:rgba(24,15,42,0.94);color:#ffe08a;border:2px solid #f2b5d4;border-radius:999px;padding:7px 20px;font-weight:700;z-index:26;pointer-events:none;display:none;white-space:nowrap;`;
  document.body.appendChild(ePromptEl);
}

function createShopUI() {
  if (!shopExitBtnEl) { shopExitBtnEl = document.createElement('button'); shopExitBtnEl.innerText = '← 推門回到雪地'; shopExitBtnEl.style.cssText = `position:fixed;top:14px;left:250px;z-index:28;display:none;cursor:pointer;padding:8px 18px;border-radius:999px;border:2px solid #f2b5d4;background:rgba(34,20,56,0.92);color:#fff3e6;font-weight:700;`; shopExitBtnEl.onclick = exitMagicShop; document.body.appendChild(shopExitBtnEl); }
  if (!shopHudEl) { shopHudEl = document.createElement('div'); shopHudEl.style.cssText = `position:fixed;top:116px;right:18px;z-index:28;display:none;pointer-events:none;padding:8px 18px;border-radius:999px;border:2px solid #f2b5d4;background:rgba(24,15,42,0.92);color:#ffe08a;font-weight:800;`; document.body.appendChild(shopHudEl); }
  if (!shopToastEl) { shopToastEl = document.createElement('div'); shopToastEl.style.cssText = `position:fixed;left:50%;top:118px;transform:translateX(-50%);z-index:65;display:none;pointer-events:none;padding:8px 22px;border-radius:999px;background:linear-gradient(90deg,#ffe08a,#f2b5d4);color:#24123b;font-weight:800;`; document.body.appendChild(shopToastEl); }
  if (!shopDialogueEl) {
    shopDialogueEl = document.createElement('div'); shopDialogueEl.style.cssText = `position:fixed;inset:0;z-index:35;display:none;font-family:'Noto Sans TC',sans-serif;`;
    shopDialogueEl.innerHTML = `
      <div style="position:fixed;left:50%;bottom:26px;transform:translateX(-50%);width:min(92vw,980px);background:rgba(31,41,55,0.98);border:3px solid #f2b5d4;border-radius:18px;padding:22px 28px 18px;color:#f9fafb;">
        <div class="dialogue-avatar-frame" style="position:absolute;left:18px;bottom:calc(100% + 4px);width:188px;height:168px;pointer-events:none;">
          <img id="shop-dlg-avatar" class="dialogue-bust-avatar" src="assets/bust_keeper.png" alt="老闆對話頭像" />
        </div>
        <div id="shop-dlg-speaker" style="color:#ffe38e;font-size:1.2rem;font-weight:900;margin-bottom:10px;">魔法樂器行老闆</div>
        <div id="shop-dlg-text" style="font-size:1.12rem;line-height:1.7;min-height:56px;margin-bottom:14px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button id="shop-dlg-prev" style="cursor:pointer;padding:7px 16px;border-radius:999px;border:1.5px solid #f2b5d4;background:transparent;color:#fff;font-weight:800;">上一句</button>
          <button id="shop-dlg-next" style="cursor:pointer;padding:8px 22px;border-radius:999px;border:none;background:linear-gradient(90deg,#ffe08a,#f2b5d4);color:#1f2937;font-weight:900;">下一句（Enter）</button>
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
function enterMagicShop() { savedMapPos = { x: player.x, y: player.y }; showTrackSkipButton(false); fadeAndRun(() => { gameState = 'SHOP'; isShopDialogueOpen = false; document.getElementById('mobile-controls').classList.add('hidden'); document.getElementById('key-hints').classList.add('hidden'); shopExitBtnEl.style.display = 'block'; shopHudEl.style.display = 'block'; syncBagButtonVisibility(); syncShopHud(); }); }
function exitMagicShop() { closeShopDialogue(); fadeAndRun(() => { gameState = 'PLAY'; player.x = savedMapPos.x; player.y = savedMapPos.y + 18; document.getElementById('mobile-controls').classList.remove('hidden'); document.getElementById('key-hints').classList.remove('hidden'); shopExitBtnEl.style.display = 'none'; shopHudEl.style.display = 'none'; syncBagButtonVisibility(); startBgmLoop(); }); }
function getActiveShopDialogues() { return (shopDialogueMode === 'PURCHASE' && shopPurchaseItemId) ? (MAGIC_SHOP_CONFIG.purchaseDialogues[shopPurchaseItemId] || MAGIC_SHOP_CONFIG.dialogues) : MAGIC_SHOP_CONFIG.dialogues; }
function openShopDialogue() { isShopDialogueOpen = true; shopDialogueMode = 'WELCOME'; shopDialogueIndex = 0; shopDialogueEl.style.display = 'block'; renderShopDialogue(); }
function openShopPurchaseDialogue(id) { isShopDialogueOpen = true; shopDialogueMode = 'PURCHASE'; shopPurchaseItemId = id; shopDialogueIndex = 0; shopDialogueEl.style.display = 'block'; renderShopDialogue(); }
function closeShopDialogue() { isShopDialogueOpen = false; shopDialogueMode = 'WELCOME'; shopPurchaseItemId = null; shopDialogueEl.style.display = 'none'; }
function prevShopDialogue() { if (shopDialogueIndex > 0) { shopDialogueIndex--; renderShopDialogue(); } }
function nextShopDialogue() { const list = getActiveShopDialogues(); if (shopDialogueIndex < list.length - 1) { shopDialogueIndex++; renderShopDialogue(); } else closeShopDialogue(); }
function renderShopDialogue() {
  const list = getActiveShopDialogues(), d = list[shopDialogueIndex];
  const avatarEl = document.getElementById('shop-dlg-avatar');
  if (d.who === 'hero') setHumanAvatar(avatarEl, 'hero');
  else setHumanAvatar(avatarEl, 'keeper');
  document.getElementById('shop-dlg-speaker').innerText = d.who === 'hero' ? playerNickname : d.speaker;
  document.getElementById('shop-dlg-text').innerText = d.text;
  document.getElementById('shop-dlg-prev').style.display = shopDialogueIndex > 0 ? 'inline-block' : 'none';
  document.getElementById('shop-dlg-next').innerText = shopDialogueIndex === list.length - 1 ? '結束（Enter）' : '下一句（Enter）';
}
function buyShopItem(item) {
  if (musicInspiration < item.cost) { showShopToast(`音樂靈感不足（需要 ${item.cost} 點）`); return; }
  musicInspiration -= item.cost;
  itemInventory[item.id] = (itemInventory[item.id] || 0) + 1;
  syncShopHud();
  showShopToast(`購買「${item.name}」×1（背包現有 ${itemInventory[item.id]}）`);
  openShopPurchaseDialogue(item.id);
}

function draw() {
  if (document.body) document.body.classList.toggle('title-mode', gameState === 'TITLE');
  syncBagButtonVisibility();
  const dt = Math.min(deltaTime / 1000, 0.05), t = millis() / 1000;
  if (gameState === 'TITLE' || gameState === 'CHAR_SELECT') { drawTitleBackdrop(t); updateAndDrawSnow(dt, t); return; }
  if (gameState === 'INTRO_STORY') { drawIntroSnowScene(dt, t); return; }
  if (gameState === 'INTRO_TOUR') { drawIntroTourScene(dt, t); return; }
  if (gameState === 'ENDING_STORY' || gameState === 'FINAL_SUMMARY' || gameState === 'REALITY_RETURN') {
    background(gameState === 'REALITY_RETURN' ? '#e2e8f0' : '#0d1428');
    if (gameState !== 'REALITY_RETURN') updateAndDrawSnow(dt, t);
    return;
  }
  if (gameState === 'SHOP') {
    drawShopFirstPerson();
    if (ePromptEl) {
      if (!isShopDialogueOpen && !isTransitioning) { ePromptEl.style.display = 'block'; ePromptEl.innerText = '💬 按 E 與魔法樂器行老闆對話'; }
      else ePromptEl.style.display = 'none';
    }
    return;
  }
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
      if (isNearShopDoor()) { ePromptEl.style.display = 'block'; ePromptEl.innerText = '✨ 按 E 推門進入：魔法樂器行'; }
      else {
        const nearIdx = getNearestNoteBoxIndex();
        if (nearIdx !== -1) {
          ePromptEl.style.display = 'block';
          ePromptEl.innerText = canEnterStage(nearIdx)
            ? `🎵 按 E 播放：${staves[nearIdx].title}`
            : `🔒 ${staves[nearIdx].title}（需先破完第一關）`;
        } else ePromptEl.style.display = 'none';
      }
    } else ePromptEl.style.display = 'none';
  }
}

function drawFairyMonster(fi, t) { const fy = fi.y + Math.sin(t * 2.6 + fi.p) * 11, img = fairyImgs[FAIRY_MONSTER_META[fi.key].baseImg]; if (img && img.width > 0) { push(); translate(fi.x, fy - 12); imageMode(CENTER); image(img, 0, 0, 96, 96); pop(); } }

function drawShopFirstPerson() {
  const t = millis() / 1000, counterTopY = height * 0.56;
  if (imgShopBg && imgShopBg.width > 0) { push(); imageMode(CORNER); image(imgShopBg, 0, 0, width, height); pop(); }
  else background('#1d1233');

  const keeperImg = (imgShopKeeper && imgShopKeeper.width > 0) ? imgShopKeeper : titleGirl1Img;
  if (keeperImg && keeperImg.width > 0) {
    const kH = constrain(height * 0.34, 170, 280), kW = kH * (keeperImg.width / keeperImg.height);
    push(); imageMode(CENTER); image(keeperImg, width * 0.5, counterTopY - kH * 0.38 + Math.sin(t * 2.4) * 3, kW, kH); pop();
  }

  noStroke(); fill('#5c3824'); rect(0, counterTopY, width, height - counterTopY); fill('#7a4b30'); rect(0, counterTopY, width, 18);

  const itemS = constrain(width / 1200, 0.72, 1.15), propY = counterTopY + (height - counterTopY) * 0.36, xs = [width * 0.22, width * 0.50, width * 0.78];
  shopPropHitboxes = [];
  MAGIC_SHOP_CONFIG.items.forEach((item, idx) => {
    const px = xs[idx], img = itemImgs[item.imgKey], bob = Math.sin(t * 3 + idx) * 4;
    noStroke(); fill(255, 224, 138, 55); ellipse(px, propY + bob, 96 * itemS, 96 * itemS);
    if (img && img.width > 0) { push(); imageMode(CENTER); image(img, px, propY + bob, 92 * itemS, 92 * itemS); pop(); }
    else { fill('#ffe08a'); ellipse(px, propY + bob, 70 * itemS, 70 * itemS); }
    const ownedQty = itemInventory[item.id] || 0;
    fill(20, 12, 38, 225); stroke('#f2b5d4'); strokeWeight(2); rect(px - 84, propY + 50, 168, 30, 999);
    noStroke(); fill('#ffe08a'); textAlign(CENTER, CENTER); textSize(12);
    text(`${item.name} · ${item.cost}靈感 (持有${ownedQty})`, px, propY + 65);
    shopPropHitboxes.push({ x: px - 84 * itemS, y: propY - 56 * itemS, w: 168 * itemS, h: 145 * itemS, item });
  });
}

function drawMagicShop(sx, sy) {
  if (imgMagicShopHouse && imgMagicShopHouse.width > 0) { push(); imageMode(CORNER); image(imgMagicShopHouse, sx - 10, sy - 38, 260, 215); pop(); return; }
  fill('#1f3a5f'); rect(sx, sy + 52, 240, 122, 8); fill('#3d2c8d'); rect(sx - 18, sy, 276, 62, 12); fill('#f4c95d'); textAlign(CENTER, CENTER); textSize(19); text('✨ 魔法樂器行 ✨', sx + 120, sy + 28);
}

function drawWinterSeaAndSnowIsland() { noStroke(); fill('#2b5b84'); rect(-TILE * 4, -TILE * 4, WORLD_W + TILE * 8, WORLD_H + TILE * 8); fill('#eef7ff'); rect(116, 116, WORLD_W - 232, WORLD_H - 232, 30); }
function drawDock() { fill('#7f6a78'); rect(1620, WORLD_H - 170, 160, 260); }
function drawFountainPlaza() { fill('#dceaf5'); rect(1010, 330, 260, 140, 18); }

function drawStavesAndNotes() {
  staves.forEach((st, idx) => {
    const unlocked = canEnterStage(idx);
    fill(unlocked ? st.pathColor : '#cbd5e1'); stroke(unlocked ? '#b8d4e8' : '#94a3b8'); strokeWeight(3); rect(STAFF_LEFT - 170, st.y - 78, (UFO_X - STAFF_LEFT) + 270, 156, 14);
    stroke('#4a607a'); strokeWeight(4); for (let l = -2; l <= 2; l++) line(STAFF_LEFT, st.y + l * 22, STAFF_RIGHT, st.y + l * 22);
    noStroke(); fill('#3b2c35'); textAlign(CENTER, CENTER); textSize(16); text(unlocked ? st.title : `🔒 ${st.title}`, BOX_X, st.y - 46); fill(st.color); rect(BOX_X - 38, st.y - 30, 76, 60, 10);
    const playable = st.notes.filter(n => n.m > 0), count = Math.max(1, playable.length), spanX = STAFF_RIGHT - STAFF_LEFT - 120;
    playable.forEach((n, i) => {
      const nx = STAFF_LEFT + 60 + (count === 1 ? spanX * 0.5 : (i / (count - 1)) * spanX);
      const lineOffset = constrain(((n.m - 69) / 2), -2.5, 2.5), ny = st.y - lineOffset * 22;
      const pulse = Math.sin(millis() / 240 + i * 0.6 + idx) * 2.5;
      push(); stroke('#24344d'); strokeWeight(3); fill(idx === 0 ? '#ff8fab' : idx === 1 ? '#64b5f6' : '#b39ddb');
      ellipse(nx, ny + pulse * 0.4, 24, 18); line(nx + 11, ny + pulse * 0.4, nx + 11, ny - 34); pop();
    });
  });
}

function drawUfos(t) {
  staves.forEach((st, idx) => {
    let ux = UFO_X, uy = st.y + Math.sin(t * 3 + idx) * 8;
    if (gameState === 'RIDING' && ridingTrack === idx) {
      const prog = constrain((millis() - rideStartTime) / rideDurationMs, 0, 1);
      ux = UFO_X + prog * prog * 260; uy = st.y - prog * prog * 360;
      player.x = ux; player.y = uy - 12;
      if (prog >= 1) openLevelPage(idx);
    }
    push(); translate(ux, uy);
    if (imgUfo && imgUfo.width > 0) {
      noStroke(); fill(189, 224, 254, 42 + Math.sin(t * 5 + idx) * 14);
      triangle(-28, 12, 28, 12, 58, 72); triangle(-28, 12, 28, 12, -58, 72);
      imageMode(CENTER); image(imgUfo, 0, 0, 138, 86);
    } else {
      noStroke(); fill(189, 224, 254, 48 + Math.sin(t * 5 + idx) * 16);
      triangle(-36, 10, 36, 10, 68, 76); triangle(-36, 10, 36, 10, -68, 76);
      stroke('#354f7a'); strokeWeight(2.5); fill('#caf0f8'); arc(0, -4, 62, 50, PI, TWO_PI, CHORD);
      stroke('#2b3a55'); strokeWeight(3); fill(idx === 0 ? '#ffd6e4' : idx === 1 ? '#bde0fe' : '#e2d4f0'); ellipse(0, 6, 128, 30);
    }
    pop();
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
function skipTrackToUfo(trackIdx) {
  if (!canEnterStage(trackIdx)) { showShopToast('🔒 還沒破完第一關，不能去第二、三關喔！'); return; }
  showTrackSkipButton(false); stopCurrentTrack(); startRidingUfo(trackIdx);
}
function startRidingUfo(trackIdx) { showTrackSkipButton(false); gameState = 'RIDING'; ridingTrack = trackIdx; rideStartTime = millis(); stopBgmLoop(); playTeleportSfx(); }
function openLevelPage(trackIndex) { showTrackSkipButton(false); gameState = 'LEVEL_PAGE'; startLevelRhythmGame(trackIndex); }
function returnToMap() {
  showTrackSkipButton(false); stopRhythmBackingTrack(); clearAllRhythmSpriteTimers(); restoreRhythmSpritesAfterPenalty();
  rhythmOpeningState.active = false;
  const opLayer = document.getElementById('rhythm-opening-layer');
  if (opLayer) opLayer.style.display = 'none';
  if (endingOverlayEl) endingOverlayEl.style.display = 'none';
  if (rhythmRafId) cancelAnimationFrame(rhythmRafId);
  rhythmSession = null; if (rhythmOverlayEl) rhythmOverlayEl.style.display = 'none';
  gameState = 'PLAY'; if (ridingTrack !== -1) { player.x = 460; player.y = staves[ridingTrack].y; }
  ridingTrack = -1; syncBagButtonVisibility(); startBgmLoop();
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
  if (!canEnterStage(trackIndex)) { showShopToast('🔒 還沒破完第一關，不能去第二、三關喔！'); return; }
  ensureWebAudio(); stopBgmLoop(); stopCurrentTrack();
  const st = staves[trackIndex]; if (!st || musicVolume <= 0) { startBgmLoop(); return; }
  isPlayingTrack = trackIndex; playStartTime = millis(); showTrackSkipButton(true);
  let offsetMs = 0;
  st.notes.forEach(note => { const durMs = note.d * 1000; if (note.m > 0) activeTimers.push(setTimeout(() => { if (isPlayingTrack === trackIndex) playMidiTone(note.m, Math.max(0.08, note.d * 0.88), st.oscType, 0.34); }, offsetMs)); offsetMs += durMs; });
  playDurationMs = offsetMs;
}
function playTeleportSfx() { [330, 523, 784, 1046, 1320].forEach((f, i) => setTimeout(() => playWebTone(f, 0.18, 'triangle', 0.22 * sfxVolume), i * 95)); }
function playSfxClick() { if (sfxVolume > 0) playWebTone(880, 0.08, 'sine', 0.16 * sfxVolume); }

function openCharSelect() { document.getElementById('title-screen').classList.add('hidden'); document.getElementById('char-screen').classList.remove('hidden'); gameState = 'CHAR_SELECT'; syncBagButtonVisibility(); }
function backToTitle() { document.getElementById('char-screen').classList.add('hidden'); document.getElementById('title-screen').classList.remove('hidden'); gameState = 'TITLE'; syncBagButtonVisibility(); }
function startGame() { playerNickname = document.getElementById('nickname-input').value.trim() || '小小音樂家'; document.getElementById('char-screen').classList.add('hidden'); document.getElementById('hud-settings-btn').classList.remove('hidden'); syncBagButtonVisibility(); player.x = 460; player.y = 720; startIntroStory(); }
function openSettings() { document.getElementById('settings-modal').classList.remove('hidden'); }
function closeSettings() { document.getElementById('settings-modal').classList.add('hidden'); }
function updateVolumes() { sfxVolume = parseFloat(document.getElementById('sfx-slider').value); musicVolume = parseFloat(document.getElementById('bgm-slider').value); document.getElementById('sfx-val').innerText = Math.round(sfxVolume * 100) + '%'; document.getElementById('bgm-val').innerText = Math.round(musicVolume * 100) + '%'; if (musicVolume <= 0) stopBgmLoop(); else if (!isBgmRunning) startBgmLoop(); }
function toggleFullscreen() { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); }
document.addEventListener('fullscreenchange', () => { const btn = document.getElementById('fs-btn'); if (btn) btn.innerText = document.fullscreenElement ? '✖ 退出全螢幕' : '⛶ 全螢幕'; });
function setupMobilePadEvents() {
  document.querySelectorAll('.pad-btn').forEach(btn => {
    const dir = btn.dataset.dir, setTrue = (e) => { e.preventDefault(); touchDirs[dir] = true; }, setFalse = (e) => { e.preventDefault(); touchDirs[dir] = false; };
    btn.addEventListener('touchstart', setTrue, { passive: false }); btn.addEventListener('touchend', setFalse, { passive: false });
    btn.addEventListener('mousedown', setTrue); btn.addEventListener('mouseup', setFalse); btn.addEventListener('mouseleave', setFalse);
  });
}
