import type { IslandPuzzleId, KeyItemId, QuestProgress } from '../types/game';

export interface IslandPuzzleMarker {
  id: IslandPuzzleId;
  islandName: '律島' | '藍羽島' | '嵐沙群島';
  x: number;
  y: number;
  icon: string;
  label: string;
  title: string;
  subtitle: string;
  accentColor: string;
  rewardKeyItem: KeyItemId;
  rewardGold: number;
  rewardSummary: string;
  isSolved: (quests: QuestProgress) => boolean;
}

export const ISLAND_PUZZLE_MARKERS: IslandPuzzleMarker[] = [
  {
    id: 'green_spring',
    islandName: '律島',
    x: 26,
    y: 37,
    icon: '♨️',
    label: '昭日溫泉謎陣',
    title: '律島・昭日海底溫泉潮汐謎陣',
    subtitle: '世界罕見的海底溫泉岩壁刻著古詩線索，依序喚醒四座靈石！',
    accentColor: '#34d399',
    rewardKeyItem: 'green_spring_jade',
    rewardGold: 2000,
    rewardSummary: '全隊永久 生命 +120、真氣 +50（精氣全滿）＋獲得「♨️ 昭日靈泉玉」與 2,000 兩紋銀！',
    isSolved: (q) => Boolean(q.greenSpringSolved),
  },
  {
    id: 'green_lighthouse',
    islandName: '律島',
    x: 25,
    y: 38,
    icon: '🗼',
    label: '燈塔密碼碑',
    title: '律島・白色燈塔三環羅盤密碼碑',
    subtitle: '轉動燈塔底座的三重星象羅盤，重現指引台灣東海的自由光芒！',
    accentColor: '#facc15',
    rewardKeyItem: 'green_lighthouse_star',
    rewardGold: 5000,
    rewardSummary: '全隊永久 攻擊 +18、靈力 +18、速度 +8＋獲得「🗼 律島燈塔星輝」與 5,000 兩紋銀！',
    isSolved: (q) => Boolean(q.greenLighthouseSolved),
  },
  {
    id: 'lanyu_boat',
    islandName: '藍羽島',
    x: 25,
    y: 43,
    icon: '🛶',
    label: '拼板舟船眼陣',
    title: '藍羽島・達悟拼板舟「船眼」星陣解謎',
    subtitle: '點擊符文將翻轉自身與十字相鄰星格，點亮全部 9 格「船眼」喚醒航海神力！',
    accentColor: '#38bdf8',
    rewardKeyItem: 'lanyu_boat_charm',
    rewardGold: 4000,
    rewardSummary: '全隊永久 防禦 +22、速度 +12＋獲得「🛶 拼板舟船眼護符」與 4,000 兩紋銀！',
    isSolved: (q) => Boolean(q.lanyuBoatSolved),
  },
  {
    id: 'lanyu_flyingfish',
    islandName: '藍羽島',
    x: 26,
    y: 44,
    icon: '🐟',
    label: '飛魚智慧碑',
    title: '藍羽島・人之島（Pongso no Tao）部落智慧考驗',
    subtitle: '連續答對長老設下的三道藍羽島自然與文化謎題，開啟太平洋海神密藏！',
    accentColor: '#f472b6',
    rewardKeyItem: 'lanyu_fish_pearl',
    rewardGold: 8000,
    rewardSummary: '全隊永久 攻／靈／防／速 各 +15＋獲得「🐟 飛魚神珠」與 8,000 兩紋銀！',
    isSolved: (q) => Boolean(q.lanyuFishSolved),
  },
  {
    id: 'spratly_compass',
    islandName: '嵐沙群島',
    x: 15,
    y: 52,
    icon: '🧭',
    label: '星海八方羅盤陣',
    title: '嵐沙群島・泰平島星海八方羅盤陣',
    subtitle: '依南疆古航海詩訣，將四座星象石碑指針旋轉至正確方位，喚醒南疆守護星力！',
    accentColor: '#fde047',
    rewardKeyItem: 'spratly_compass_relic',
    rewardGold: 10000,
    rewardSummary: '全隊永久 攻擊 +24、靈力 +24、速度 +12＋獲得「🧭 泰平星海羅盤」與 10,000 兩紋銀！',
    isSolved: (q) => Boolean(q.spratlyCompassSolved),
  },
  {
    id: 'spratly_coral',
    islandName: '嵐沙群島',
    x: 23,
    y: 54,
    icon: '🪸',
    label: '珊瑚潮汐數陣',
    title: '嵐沙群島・中洲礁七彩珊瑚潮汐數陣',
    subtitle: '調整東南西北四顆珊瑚海珠的潮汐能量（1~4），讓四條海流能量同時達標平衡！',
    accentColor: '#fb7185',
    rewardKeyItem: 'spratly_coral_orb',
    rewardGold: 12000,
    rewardSummary: '全隊永久 生命 +200、真氣 +80（精氣全滿）、防禦 +28＋獲得「🪸 嵐沙海神珊瑚珠」與 12,000 兩紋銀！',
    isSolved: (q) => Boolean(q.spratlyCoralSolved),
  },
];

export function getIslandPuzzleAt(x: number, y: number): IslandPuzzleMarker | undefined {
  return ISLAND_PUZZLE_MARKERS.find((p) => p.x === x && p.y === y);
}
