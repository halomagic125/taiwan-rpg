import type {
  ChapterNumber,
  KeyItemId,
  QuestProgress,
  SkillDef,
} from '../types/game';

export const INITIAL_QUEST_PROGRESS: QuestProgress = {
  ch1SageMet: false,
  ch2ElderSaved: false,
  ch2ChestOpened: false,
  ch3TimberGathered: false,
  ch3ShipBuilt: false,
  ch3ManualObtained: false,
  ch3TunnelBlasted: false,
  ch4AltarAwakened: false,
  greenSpringSolved: false,
  greenLighthouseSolved: false,
  lanyuBoatSolved: false,
  lanyuFishSolved: false,
  kentingStreetVisited: false,
  kentingBeachVisited: false,
  kentingLighthouseVisited: false,
  spratlyCompassSolved: false,
  spratlyCoralSolved: false,
  hsinchuTsmcVisited: false,
};

export interface KeyItemMeta {
  id: KeyItemId;
  name: string;
  icon: string;
  description: string;
}

export const KEY_ITEMS_META: Record<KeyItemId, KeyItemMeta> = {
  chest_key: {
    id: 'chest_key',
    name: '古寶箱鑰匙',
    icon: '🗝️',
    description: '受傷的大敦老藥師所贈之金龍鑰匙，可開啟台鐘北林的古封寶箱。',
  },
  tinder: {
    id: 'tinder',
    name: '聖山火種',
    icon: '🔥',
    description: '採自東泰灣花連山麓古火壇的炙熱火種，為合成開山炸藥必備材料。',
  },
  branch: {
    id: 'branch',
    name: '乾燥樹枝',
    icon: '🪵',
    description: '採自桃源古林的千年枯木引信樹枝，可與火種、硝石合成炸藥。',
  },
  saltpeter: {
    id: 'saltpeter',
    name: '天然硝石',
    icon: '🪨',
    description: '採自星北山麓洞窟旁的雪白硝石結晶，具強烈爆裂威能。',
  },
  dynamite: {
    id: 'dynamite',
    name: '開山炸藥',
    icon: '🧨',
    description: '由「火種＋樹枝＋硝石」合成的強力炸藥，可炸開星北崩塌山洞開通隧道！',
  },
  timber: {
    id: 'timber',
    name: '神山巨檜木',
    icon: '🌲',
    description: '上山伐採自忠央山脈西麓的千年神檜木材，可於行囊或西岸渡口打造渡海帆船！',
  },
  ship: {
    id: 'ship',
    name: '寶島渡海帆船',
    icon: '⛵',
    description: '以神山巨檜木打造而成的堅固木帆船，可自西岸 (6,27) 出海航向蓬壺秘島！',
  },
  secret_manual: {
    id: 'secret_manual',
    name: '蓬壺兵法秘書',
    icon: '📜',
    description: '記載「詐敗誘敵計」的失傳兵法秘笈！攻打第三關守門人時假裝退敗即可誘敵出城！',
  },
  green_spring_jade: {
    id: 'green_spring_jade',
    name: '昭日靈泉玉',
    icon: '♨️',
    description: '解開律島昭日溫泉潮汐機關所得之溫潤靈玉，散發海底溫泉生機之力。',
  },
  green_lighthouse_star: {
    id: 'green_lighthouse_star',
    name: '律島燈塔星輝',
    icon: '🗼',
    description: '解開律島白色燈塔密碼碑後凝聚之自由星光，指引遠航破霧之志。',
  },
  lanyu_boat_charm: {
    id: 'lanyu_boat_charm',
    name: '拼板舟船眼護符',
    icon: '🛶',
    description: '點亮藍羽島達悟拼板舟「船眼」九宮陣後獲得的辟邪航海聖物。',
  },
  lanyu_fish_pearl: {
    id: 'lanyu_fish_pearl',
    name: '飛魚神珠',
    icon: '🐟',
    description: '通過藍羽島「人之島」部落智慧試煉獲得的太平洋碧海神珠。',
  },
  kenting_sachet: {
    id: 'kenting_sachet',
    name: '肯丁海風香囊',
    icon: '🏮',
    description: '遊歷肯丁夜市大街時，南國攤商贈予神博羊一行的海風草本香囊。',
  },
  kenting_coral: {
    id: 'kenting_coral',
    name: '南灣珊瑚貝',
    icon: '🐚',
    description: '於肯丁南灣體驗逐浪與淨灘後，浪潮送上金沙岸邊的七彩珊瑚貝。',
  },
  kenting_chart: {
    id: 'kenting_chart',
    name: '南疆航海圖',
    icon: '🗺️',
    description: '峨鸞鼻燈塔老守望人親手繪製的南疆古海圖，詳載航向「嵐沙群島」的航路！',
  },
  spratly_compass_relic: {
    id: 'spratly_compass_relic',
    name: '泰平星海羅盤',
    icon: '🧭',
    description: '解開嵐沙群島・泰平島星海八方羅盤陣獲得的古航海神器，凝聚南疆星力！',
  },
  spratly_coral_orb: {
    id: 'spratly_coral_orb',
    name: '嵐沙海神珊瑚珠',
    icon: '🪸',
    description: '平衡中洲珊瑚礁七彩潮汐數陣後綻放的傳說珊瑚寶珠，蘊含無窮生機！',
  },
  tsmc_wafer_jade: {
    id: 'tsmc_wafer_jade',
    name: '台極仙晶圓',
    icon: '💎',
    description: '護國神山「台極殿」章中謀大長老賜予的三奈米靈玉晶圓，凝聚全台科技與護島神脈！',
  },
};

/**
 * 劇情獲得之隱藏秘傳新能力（不受升級等級限制，完成各章奇遇立即永久解鎖！）
 */
export const QUEST_SECRET_SKILLS: Record<'sage' | 'chest' | 'manual' | 'altar', SkillDef> = {
  sage: {
    id: 'quest_sage_sword',
    name: '仙翁點化・事實破謠劍',
    unlockLevel: 1,
    mpCost: 15,
    target: 'SINGLE_ENEMY',
    effectKind: 'PHYS_DRAIN_HP',
    power: 2.3,
    description: '【第一章仙人傳授】以邏輯實證御劍斬謠，造成高傷並凝聚民意大量回血！',
  },
  chest: {
    id: 'quest_chest_seal',
    name: '古箱秘傳・公道真相印',
    unlockLevel: 1,
    mpCost: 22,
    target: 'ALL_ENEMIES',
    effectKind: 'ALL_MAGIC_BREAK_DEF',
    power: 2.15,
    description: '【第二章寶箱秘技】喚出「公道真相」巨印轟擊全體造謠者並附加全體破防！',
  },
  manual: {
    id: 'quest_feign_retreat',
    name: '選戰奇謀・詐敗誘敵計',
    unlockLevel: 1,
    mpCost: 10,
    target: 'ALL_ENEMIES',
    effectKind: 'FEIGN_RETREAT_LURE',
    power: 1.0,
    description:
      '【第三關破城秘技】故意示弱誘使冷戰守城關主出城交鋒！破除「固守城池（攻擊無效）」並全體破防！',
  },
  altar: {
    id: 'quest_altar_unity',
    name: '選民同心・守護民主訣',
    unlockLevel: 40, // 40+ 級規格，觸發全畫面震撼大招動畫！
    mpCost: 34,
    target: 'ALL_ALLIES',
    effectKind: 'ALL_HEAL_AND_ATB',
    power: 2.6,
    description: '【第四章靈壇覺醒・🔥全畫面大招】匯聚萬民選票與守護力量，全隊復甦大補血＋全體集氣 +50%！',
  },
};

export type QuestEventId =
  | 'ch1_sage_cave'
  | 'ch2_injured_elder'
  | 'ch2_locked_chest'
  | 'ch3_mountain_timber'
  | 'ch3_build_ship_dock'
  | 'ch3_island_manual'
  | 'ch3_tinder'
  | 'ch3_branch'
  | 'ch3_saltpeter'
  | 'ch3_blast_tunnel'
  | 'ch4_taipei_altar'
  | 'kenting_street'
  | 'kenting_beach'
  | 'kenting_lighthouse'
  | 'hsinchu_tsmc';

export interface MapQuestMarker {
  id: QuestEventId;
  chapterMin: ChapterNumber;
  x: number;
  y: number;
  icon: string;
  label: string;
  accentColor: string;
  isVisible: (
    chapter: ChapterNumber,
    quests: QuestProgress,
    keyItems: KeyItemId[]
  ) => boolean;
}

export const MAP_QUEST_MARKERS: MapQuestMarker[] = [
  {
    id: 'ch1_sage_cave',
    chapterMin: 1,
    x: 14,
    y: 43,
    icon: '⛰️',
    label: '仙人秘洞',
    accentColor: '#fde047',
    isVisible: (_ch, q) => !q.ch1SageMet,
  },
  {
    id: 'ch2_injured_elder',
    chapterMin: 2,
    x: 8,
    y: 25,
    icon: '🩹',
    label: '受傷老人',
    accentColor: '#fca5a5',
    isVisible: (ch, q) => ch >= 2 && !q.ch2ElderSaved,
  },
  {
    id: 'ch2_locked_chest',
    chapterMin: 2,
    x: 12,
    y: 18,
    icon: '🧰',
    label: '古封寶箱',
    accentColor: '#f5d882',
    isVisible: (ch, q) => ch >= 2 && !q.ch2ChestOpened,
  },
  {
    id: 'ch3_mountain_timber',
    chapterMin: 3,
    x: 12,
    y: 24,
    icon: '🌲',
    label: '上山伐木',
    accentColor: '#86efac',
    isVisible: (ch, q) => ch >= 3 && !q.ch3TimberGathered,
  },
  {
    id: 'ch3_build_ship_dock',
    chapterMin: 3,
    x: 6,
    y: 27,
    icon: '⚓',
    label: '西岸造船渡口',
    accentColor: '#7dd3fc',
    isVisible: (ch, q) => ch >= 3 && !q.ch3ShipBuilt,
  },
  {
    id: 'ch3_island_manual',
    chapterMin: 3,
    x: 2,
    y: 28,
    icon: '📜',
    label: '離島兵法秘書',
    accentColor: '#fef08a',
    isVisible: (ch, q) => ch >= 3 && !q.ch3ManualObtained,
  },
  {
    id: 'ch3_tinder',
    chapterMin: 3,
    x: 21,
    y: 20,
    icon: '🔥',
    label: '聖山火種',
    accentColor: '#fb923c',
    isVisible: (ch, q, items) =>
      ch >= 3 && !q.ch3TunnelBlasted && !items.includes('tinder') && !items.includes('dynamite'),
  },
  {
    id: 'ch3_branch',
    chapterMin: 3,
    x: 12,
    y: 12,
    icon: '🪵',
    label: '乾燥樹枝',
    accentColor: '#a3e635',
    isVisible: (ch, q, items) =>
      ch >= 3 && !q.ch3TunnelBlasted && !items.includes('branch') && !items.includes('dynamite'),
  },
  {
    id: 'ch3_saltpeter',
    chapterMin: 3,
    x: 15,
    y: 9,
    icon: '🪨',
    label: '天然硝石',
    accentColor: '#67e8f9',
    isVisible: (ch, q, items) =>
      ch >= 3 &&
      !q.ch3TunnelBlasted &&
      !items.includes('saltpeter') &&
      !items.includes('dynamite'),
  },
  {
    id: 'ch4_taipei_altar',
    chapterMin: 4,
    x: 17,
    y: 6,
    icon: '🔮',
    label: '寶島靈壇',
    accentColor: '#c084fc',
    isVisible: (ch, q) => ch >= 4 && !q.ch4AltarAwakened,
  },
  // ===== 肯丁半島三大南國遊歷奇遇事件（隨時可南下探訪！） =====
  {
    id: 'kenting_street',
    chapterMin: 1,
    x: 14,
    y: 45,
    icon: '🏮',
    label: '肯丁夜市遊歷',
    accentColor: '#fb923c',
    isVisible: (_ch, q) => !q.kentingStreetVisited,
  },
  {
    id: 'kenting_beach',
    chapterMin: 1,
    x: 13,
    y: 46,
    icon: '🏄',
    label: '南灣夕照衝浪',
    accentColor: '#38bdf8',
    isVisible: (_ch, q) => !q.kentingBeachVisited,
  },
  {
    id: 'kenting_lighthouse',
    chapterMin: 1,
    x: 16,
    y: 47,
    icon: '🌅',
    label: '峨鸞鼻觀海',
    accentColor: '#fde047',
    isVisible: (_ch, q) => !q.kentingLighthouseVisited,
  },
  // ===== 星竹奇遇：護國神山・台極殿（台積電諧音） =====
  {
    id: 'hsinchu_tsmc',
    chapterMin: 3,
    x: 14,
    y: 13,
    icon: '🏔️',
    label: '護國神山・台極殿',
    accentColor: '#38bdf8',
    isVisible: (ch, q) => ch >= 3 && !q.hsinchuTsmcVisited,
  },
];

export interface QuestCutsceneDef {
  id: QuestEventId;
  badge: string;
  title: string;
  icon: string;
  accentColor: string;
  isBlastEffect?: boolean;
  confirmLabel: string;
  lines: Array<{ speaker: string; text: string }>;
}

export const QUEST_CUTSCENES: Record<QuestEventId, QuestCutsceneDef> = {
  ch1_sage_cave: {
    id: 'ch1_sage_cave',
    badge: '第一章奇遇・2024 初入江湖',
    title: '山洞遇仙翁・點化破邪邏輯',
    icon: '⛰️',
    accentColor: '#fde047',
    confirmLabel: '✨ 拜謝仙人，習得新能力！',
    lines: [
      {
        speaker: '南嶽玄機仙翁',
        text: '呵呵，許久無人踏入這座南境秘洞了。年輕的書生劍客，老夫聽聞你 2024 年才剛離開書院講壇、踏入議堂與選戰江湖，一路上沒少挨冷嘲熱諷吧？',
      },
      {
        speaker: '神博羊',
        text: '晚輩神博羊拜見仙人！從學者跨入政壇，天天面對議事推擠與鋪天蓋地的扭曲謠言，有時真覺得筋疲力盡……但為了守護這片土地，我絕不能退讓！',
      },
      {
        speaker: '南嶽玄機仙翁',
        text: '難得你初心未改！老夫這便傳你秘傳新能力「仙翁點化・事實破謠劍」——以條理分明的邏輯劍氣邊戰邊療傷，並替你散去中嵐關隘的妖障！',
      },
    ],
  },

  ch2_injured_elder: {
    id: 'ch2_injured_elder',
    badge: '第二章劇情・2025 基層闢謠',
    title: '搭救受騙受傷長輩・獲贈民心鑰匙',
    icon: '🗝️',
    accentColor: '#fca5a5',
    confirmLabel: '🗝️ 收下「古寶箱鑰匙」！',
    lines: [
      {
        speaker: '受傷的大敦老藥師',
        text: '哎喲……老朽聽信路邊妖言說山裡有免費仙丹，走進迷霧反倒被琢水河妖推下山坡摔傷了腿……2025 年這世道，假消息真是害慘人啊！',
      },
      {
        speaker: '王翼川',
        text: '老丈別慌！這年頭不只假訊息滿天飛，俺們這陣子還天天遭暗影偷拍跟監呢！神博羊兄弟，快幫老丈包紮傷口、好好說明真相！',
      },
      {
        speaker: '受傷的大敦老藥師',
        text: '看你們滿頭大汗還如此耐心照顧百姓，老朽打從心底佩服！這把祖傳「古寶箱鑰匙」送給你們，去台鐘北林 (12, 18) 開啟古封寶箱，裡頭的破陣秘笈定能幫你們挺過這場大風暴！',
      },
    ],
  },

  ch2_locked_chest: {
    id: 'ch2_locked_chest',
    badge: '第二章秘寶・民心韌性',
    title: '開啟古封寶箱・獲得「公道真相印」！',
    icon: '🧰',
    accentColor: '#f5d882',
    confirmLabel: '✨ 研習秘笈，習得「公道真相印」！',
    lines: [
      {
        speaker: '神博羊',
        text: '咔嚓——老藥師贈予的鑰匙打開了古箱！裡頭除了上古《乾坤破陣秘錄》，還夾著一封寫滿基層民眾鼓勵字句的平安箋！',
      },
      {
        speaker: '王翼川',
        text: '就算外面恐嚇信不斷、輿論風浪再大，只要有這份民間託付撐腰，咱們就絕不低頭！走，去破了北鐘關隘的玄蛟暗影陣！',
      },
      {
        speaker: '系統提示',
        text: '神博羊與王翼川領悟「古箱秘傳・公道真相印」（全體高法傷＋全體破防），全隊永久獲得 生命+60、防禦+10！北鐘關隘已可進攻！',
      },
    ],
  },

  ch3_mountain_timber: {
    id: 'ch3_mountain_timber',
    badge: '第三章 2026 奔走・上山伐木',
    title: '深入山林傾聽民瘼・獲得「🌲 神山巨檜木」',
    icon: '🌲',
    accentColor: '#86efac',
    confirmLabel: '🌲 扛起神山巨檜木！',
    lines: [
      {
        speaker: '舞思瑤',
        text: '2026 首都選戰將近，可北部傳統版圖如鐵桶般固守城池！若想打破同溫層僵局，我們必須連山區與離島的聲音都不放過——渡海去蓬壺秘島找尋破城兵法！',
      },
      {
        speaker: '王翼川',
        text: '選戰哪有輕鬆的？翻山越嶺、風吹日曬都要走過去！這山坡上的千年巨檜木交給俺來伐——喀嚓！造船的上等木材到手了！',
      },
      {
        speaker: '神博羊',
        text: '辛苦了王翼川！快帶著「🌲 神山巨檜木」前往西岸造船渡口 (6, 27) 或打開「🎒 行囊」打造「⛵ 寶島渡海帆船」，出發航向離島！',
      },
    ],
  },

  ch3_build_ship_dock: {
    id: 'ch3_build_ship_dock',
    badge: '第三章 2026 籌備・渡口造船',
    title: '同心造船啟航・獲得「⛵ 寶島渡海帆船」！',
    icon: '⛵',
    accentColor: '#7dd3fc',
    confirmLabel: '⛵ 揚帆啟航，航向蓬壺秘島！',
    lines: [
      {
        speaker: '王翼川',
        text: '咚咚咚！磨破雙手終於把這艘「寶島渡海帆船」打造完工啦！這趟跨海跑行程可真夠硬核的！',
      },
      {
        speaker: '神博羊',
        text: '只要能學到打破選戰僵局的智慧，再遠的海浪也要親自渡過！各位，往左駕船橫渡蓬壺航道，登陸「蓬壺秘島 (2, 28)」取得兵法秘書！',
      },
    ],
  },

  ch3_island_manual: {
    id: 'ch3_island_manual',
    badge: '第三章離島奇遇・非典型戰法',
    title: '登陸蓬壺秘島・取得「📜 兵法秘書」！',
    icon: '📜',
    accentColor: '#fef08a',
    confirmLabel: '✨ 習得破城秘技「詐敗誘敵計」！',
    lines: [
      {
        speaker: '神博羊',
        text: '頂著海風終於抵達離島古閣！這卷《蓬壺兵法秘書》點出了面對優勢守軍的關鍵——不能硬碰硬消耗，必須以非典型戰術破冰！',
      },
      {
        speaker: '舞思瑤',
        text: '書中記載的「詐敗誘敵計」太妙了！對付第三關固守城池、只打冷戰的守門人，故意示弱退讓引發對手輕敵出擊，就能把話題與戰場拉回正面對決！',
      },
      {
        speaker: '神博羊',
        text: '沒錯！記住攻打第三關星北守門人時，先施放「選戰奇謀・詐敗誘敵計」將他誘出堅城，我們就能堂堂正正爭取前進太北市的入場券！',
      },
    ],
  },

  ch3_tinder: {
    id: 'ch3_tinder',
    badge: '第三章蒐集・破冰之火 (1/3)',
    title: '取得「🔥 聖山火種」（基層熱情之火）',
    icon: '🔥',
    accentColor: '#fb923c',
    confirmLabel: '🔥 收入行囊！',
    lines: [
      {
        speaker: '舞思瑤',
        text: '花連東岸一場又一場的深夜座談與直播互動，點燃了這枚不滅的「聖山火種」！集齊火種、樹枝與硝石就能合成「開山炸藥」，炸開冷漠塌方的北上隧道！',
      },
    ],
  },

  ch3_branch: {
    id: 'ch3_branch',
    badge: '第三章蒐集・串聯枝幹 (2/3)',
    title: '取得「🪵 乾燥樹枝」（青年組織枝幹）',
    icon: '🪵',
    accentColor: '#a3e635',
    confirmLabel: '🪵 收入行囊！',
    lines: [
      {
        speaker: '王翼川',
        text: '跑遍桃源巷弄與社群串聯，終於收集到這把最堅實的「乾燥樹枝」引信！距離合成開山炸藥、衝進北部又近了一大步！',
      },
    ],
  },

  ch3_saltpeter: {
    id: 'ch3_saltpeter',
    badge: '第三章蒐集・破局結晶 (3/3)',
    title: '取得「🪨 天然硝石」（議題爆發能量）',
    icon: '🪨',
    accentColor: '#67e8f9',
    confirmLabel: '🪨 收入行囊！',
    lines: [
      {
        speaker: '神博羊',
        text: '在星北山道熬夜整理民意與政策論述，終於淬鍊出這塊「天然硝石」！快打開「🎒 行囊」將火種、樹枝、硝石合成「🧨 開山炸藥」，轟開通往太北的最後壁壘！',
      },
    ],
  },

  ch3_blast_tunnel: {
    id: 'ch3_blast_tunnel',
    badge: '第三章突破・轟開選戰僵局',
    title: '💥 轟隆巨響！炸開山洞開通北伐隧道！',
    icon: '🧨',
    accentColor: '#f97316',
    isBlastEffect: true,
    confirmLabel: '⚔️ 穿越隧道，迎戰首都守門人！',
    lines: [
      {
        speaker: '王翼川',
        text: '把集結全台熱情的「開山炸藥」埋進崩塌壁壘裡了！大夥退後，點燃這場非典型選戰的破冰火種——',
      },
      {
        speaker: '神博羊',
        text: '轟隆隆隆——！！厚重的冷漠巨岩應聲碎裂，通往大太北的深邃隧道終於被我們親手炸開了！',
      },
      {
        speaker: '舞思瑤',
        text: '穿過隧道便是「首督御門關」！準備好施放「詐敗誘敵計」，拿下踏入 2026 太北選戰的最後門票吧！',
      },
    ],
  },

  ch4_taipei_altar: {
    id: 'ch4_taipei_altar',
    badge: '第四章 2026 太北選戰・洋流覺醒',
    title: '太北研究院願景共鳴・領悟終極秘技！',
    icon: '🔮',
    accentColor: '#c084fc',
    confirmLabel: '🔥 領悟全畫面大招「守護民主訣」！',
    lines: [
      {
        speaker: '凰潔小靈',
        text: '神博羊快看！從街頭宣講到萬人線上直播，數十萬支持市民的期盼在太北城外匯聚成壯闊的「洋流」靈光！',
      },
      {
        speaker: '神博羊',
        text: '民防韌性、AI 創新、居住正義與「太北研究院」的長期扎根……這些不是口號，是我們走遍每一條街巷聽見的真實心聲！',
      },
      {
        speaker: '系統提示',
        text: '神博羊領悟第四章終極秘技「選民同心・守護民主訣」（🔥全畫面大招：全隊復甦大補血＋全體集氣 +50%），全隊永久全屬性大幅提升！即刻踏入太北城展開最終決戰！',
      },
    ],
  },

  kenting_street: {
    id: 'kenting_street',
    badge: '肯丁遊歷奇遇・國境之南不夜城',
    title: '🏮 肯丁夜市大街・南國海風人情味',
    icon: '🏮',
    accentColor: '#fb923c',
    confirmLabel: '🏮 收下香囊與美食補給（生命+80、速度+6）！',
    lines: [
      {
        speaker: '夜市炭烤大叔',
        text: '唷！這不是奔走全島宣講的神博羊少俠嗎？來肯丁大街怎麼能不嚐嚐現烤飛魚香腸跟冰涼椰子青茶！這攤大叔請客！',
      },
      {
        speaker: '神博羊',
        text: '太感謝大叔了！一路南下風塵僕僕，聞著南國海風與夜市煙火氣，跟在場年輕人聊聊海洋保育與地方觀光，整個人都重新充滿電了！',
      },
      {
        speaker: '凰潔小靈',
        text: '大家還送了我們一枚「🏮 肯丁海風香囊」呢！全隊精氣瞬間補滿，永久獲得 生命 +80、速度 +6 與 1,500 兩紋銀！',
      },
    ],
  },

  kenting_beach: {
    id: 'kenting_beach',
    badge: '肯丁遊歷奇遇・金沙碧海逐浪行',
    title: '🏄 南灣夕照沙灘・衝浪淨灘奇遇',
    icon: '🏄',
    accentColor: '#38bdf8',
    confirmLabel: '🐚 拾起南灣珊瑚貝（防禦+12、速度+10）！',
    lines: [
      {
        speaker: '南灣衝浪教練',
        text: '夕陽把南灣染成一片鎏金啦！神博羊少俠，要不要先跟我們一起下海踏浪、順手幫這片珊瑚沙灘淨灘？練好下盤平衡，出劍會更穩喔！',
      },
      {
        speaker: '神博羊',
        text: '好主意！乘著太平洋浪頭順勢御風，原來跟劍法裡的「借力打力」竟有異曲同工之妙——清理完海漂廢棄物後，這片金沙海灣更美了！',
      },
      {
        speaker: '系統提示',
        text: '在南灣碧海練就極佳身法與下盤！獲得「🐚 南灣珊瑚貝」，全隊永久 防禦 +12、速度 +10，並獲得 2,000 兩紋銀！',
      },
    ],
  },

  kenting_lighthouse: {
    id: 'kenting_lighthouse',
    badge: '肯丁遊歷奇遇・極南燈塔遠眺',
    title: '🌅 峨鸞鼻燈塔・南疆海圖傳承',
    icon: '🌅',
    accentColor: '#fde047',
    confirmLabel: '🗺️ 接下南疆航海圖，準備航向嵐沙群島！',
    lines: [
      {
        speaker: '峨鸞鼻老守望人',
        text: '站在這座極南白色燈塔上，腳下就是台灣海峽與太平洋交匯處！少俠你看正南方那片碧藍海域——順著「嵐沙航道」一直往南航行，就能抵達最南端的「🏝️ 嵐沙群島・泰平島」！',
      },
      {
        speaker: '神博羊',
        text: '傳說中守護最南端海疆的「嵐沙群島」就在前方！聽聞泰平島與中洲珊瑚礁上留有古航海家設下的星海與潮汐謎陣！',
      },
      {
        speaker: '峨鸞鼻老守望人',
        text: '這卷「🗺️ 南疆航海圖」送給你！從燈塔旁的「⛵ 肯丁南港 (15,47)」直接往南走就能揚帆出航。全隊永久 攻擊 +12、靈力 +12，再贈 2,500 兩盤纏！',
      },
    ],
  },

  hsinchu_tsmc: {
    id: 'hsinchu_tsmc',
    badge: '星竹傳奇奇遇・護國神山',
    title: '🏔️ 護國神山・台極殿（三奈米仙晶大爐開光）',
    icon: '💎',
    accentColor: '#38bdf8',
    confirmLabel: '💎 接下「台極仙晶圓」護島神力（全屬性大提升＋6,888 兩）！',
    lines: [
      {
        speaker: '章中謀大長老（台極殿開山宗師）',
        text: '九降風起，貴客遠來！神博羊少俠，歡迎踏入星竹「護國神山・台極殿」！眼前這座晝夜不熄的「三奈米仙晶大爐」，正是讓寶島連結世界、震懾海外魔尊的科技命脈！',
      },
      {
        speaker: '神博羊',
        text: '大長老的遠見令人敬佩！然而海外魔尊與暗影細作無時無刻不想滲透竊取仙晶機密、動搖島內信心——守護這座護國神山與民防韌性，正是我們北上奮戰的重要使命！',
      },
      {
        speaker: '舞思瑤',
        text: '哇！晶圓靈爐的流光竟然和 AI 算力法陣產生共鳴了！有這股神脈加持，我們的戰力與速度簡直如虎添翼！',
      },
      {
        speaker: '章中謀大長老（台極殿開山宗師）',
        text: '好一句守護寶島命脈！老夫便將這枚剛出爐的極品「💎 台極仙晶圓」賜予三位俠士！願仙晶神光護體，助你們攻克太北、鎮守全島！',
      },
      {
        speaker: '系統提示',
        text: '獲得護國秘寶「💎 台極仙晶圓」與 6,888 兩紋銀！全隊精氣全滿，並永久獲得 攻擊 +20、靈力 +25、防禦 +20、速度 +12！',
      },
    ],
  },
};

export function getDynamicChapterObjective(
  chapter: ChapterNumber,
  quests: QuestProgress,
  keyItems: KeyItemId[]
): string {
  if (chapter === 1) {
    if (!quests.ch1SageMet) {
      return '前往高熊南方「⛰️ 仙人秘洞」(14,43) 拜見仙人習得新能力，再攻打中嵐關隘！';
    }
    return '已獲仙人點化！北上前往台楠北方「中嵐關隘」擊敗南部關主，招募王翼川！';
  }
  if (chapter === 2) {
    if (!quests.ch2ElderSaved) {
      return '在中泰灣山道 (8,25) 搭救「🩹 受傷老人」取得古寶箱鑰匙！';
    }
    if (!quests.ch2ChestOpened) {
      return '持「🗝️ 古寶箱鑰匙」前往台鐘北林 (12,18) 開啟「🧰 古封寶箱」習得新能力！';
    }
    return '已獲公道真相印！北上「北鐘關隘」擊敗中部關主，招募舞思瑤並解鎖花冬與北台！';
  }
  if (chapter === 3) {
    if (!quests.ch3ManualObtained) {
      if (!quests.ch3TimberGathered) {
        return '先至中泰灣山坡 (12,24)「🌲 上山伐木」取得木材，以造船出海尋訪離島兵法秘書！';
      }
      if (!quests.ch3ShipBuilt) {
        return '已得神山檜木！至西岸造船渡口 (6,27) 或點「🎒 行囊」打造「⛵ 寶島渡海帆船」！';
      }
      return '⛵ 帆船已成！自西岸 (6,27) 往左乘船渡海登陸「🏝️ 蓬壺秘島」(2,28) 取得兵法秘書！';
    }
    if (!quests.ch3TunnelBlasted) {
      if (keyItems.includes('dynamite')) {
        return '已合成「🧨 開山炸藥」！前往星北北方「首督御門關」炸開山洞隧道並進攻守門人！';
      }
      const missing: string[] = [];
      if (!keyItems.includes('tinder')) missing.push('🔥火種(花連21,20)');
      if (!keyItems.includes('branch')) missing.push('🪵樹枝(桃源12,12)');
      if (!keyItems.includes('saltpeter')) missing.push('🪨硝石(星北15,9)');
      if (missing.length === 0) {
        return '三樣材料已齊！請點擊上方「🎒 行囊」合成「🧨 開山炸藥」炸開山洞隧道！';
      }
      return `已得秘書！山洞塌方無法前進，需蒐集 ${missing.join('、')} 合成炸藥！`;
    }
    return '隧道已開且習得「詐敗誘敵計」！進攻首督御門關，開戰務必先施放「詐敗誘敵計」假裝退敗誘敵出城！';
  }
  if (chapter === 4) {
    if (!quests.ch4AltarAwakened) {
      return '可先造訪太北西林「🔮 寶島靈壇」(17,6) 覺醒終極秘技，再踏入「太北」決戰最終魔尊！';
    }
    return '靈壇秘技已覺醒！踏入「太北（大道城）」討伐最終大魔王「九幽幻象魔尊」！';
  }
  return '太北市魔尊已伏誅，全台灣七大縣市全面暢通，可自由環島鍛造最終神兵與練至 Lv.70！';
}
