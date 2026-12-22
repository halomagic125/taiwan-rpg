import type { GateInfo, RegionId, TileType, TownInfo } from '../types/game';

export const MAP_WIDTH = 30;
export const MAP_HEIGHT = 58;

export const REGION_NAMES: Record<RegionId, string> = {
  SOUTH: '南泰灣',
  CENTRAL: '中泰灣',
  EAST: '東泰灣',
  NORTH: '北泰灣',
  OCEAN: '台海烟波',
};

/**
 * 30x50 古風台灣島水墨探索地圖（由北到南 y = 0..49，由西到東 x = 0..29）
 * 關卡配置：
 *   - y = 29 (x = 6..10)   : 中嵐關隘（第一章 Boss：南部關主）
 *   - y = 35 (x = 19..20)  : 嵐回關隘（第二章擊敗中部關主後同步開啟）
 *   - y = 15 (x = 7..13)   : 北鐘關隘（第二章 Boss：中部關主）
 *   - y = 14 (x = 23..24)  : 舒華關隘（第二章擊敗中部關主後同步開啟）
 *   - y = 7  (x = 15..25)  : 首督御門關（第三章 Boss：星北守門人，取得首都通行令開啟太北）
 */
const RAW_MAP_ROWS: string[] = [
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 00
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 01
  '~~~~~~~~~~~~~~~~~~~~..~~~~~~~~', // 02 北海岸
  '~~~~~~~~~~~~~~~~~~......~~~~~~', // 03
  '~~~~~~~~~~~~~~~~~..FFR...~~~~~', // 04
  '~~~~~~~~~~~~~~~~..F.RRFF..~~~~', // 05
  '~~~~~~~~~~~~~~~..F.RTR.F..~~~~', // 06 太北 (20, 6) 最終決戰城
  '~~~~~~~~~~~~~~GGGGGGGMGGGG~~~~', // 07 首督御門關 (14..20 & 22..25, 7) 星北守門人駐守
  '~~~~~~~~~~~~~..F.RT..MRR..~~~~', // 08 星北 (18, 8)
  '~~~~~~~~~~~~..F.RR..MMRR.~~~~~', // 09
  '~~~~~~~~~~~..F.RR..MMMMR.~~~~~', // 10
  '~~~~~~~~~~..F.RT..MMMMMR.~~~~~', // 11 桃源 (15, 11)
  '~~~~~~~~~..F.RR..MMMMMMR.~~~~~', // 12
  '~~~~~~~~..F.TRR.MMMMMMMR.~~~~~', // 13 星竹 (12, 13) & 護國神山・台極殿 (14, 13)
  '~~~~~~~~.F.RR..MMMMMMMMGG~~~~~', // 14 舒華關隘 (23..24, 14)
  '~~~~~~~GGGGGGGMMMMMMMMMR.~~~~~', // 15 北鐘關隘 (7..13, 15) 第二章關主
  '~~~~~~~...RR..MMMMMMMM.R.~~~~~', // 16
  '~~~~~~...FR...MMMMMMM..R.~~~~~', // 17
  '~~~~~~..F.R...MMMMMMM.FR.~~~~~', // 18
  '~~~~~~..F.R..MMMMMMMM.FR.~~~~~', // 19
  '~~~~~~..F.R..MMMMMMM..FR.~~~~~', // 20
  '~~~~~~...RT..MMMMMMM..FR.~~~~~', // 21 台鐘 (10, 21)
  '~~~~~~...RR..MMMMMMM..FR.~~~~~', // 22
  '~~~~~~..FR...MMMMMMM..RT.~~~~~', // 23 花連 (23, 23)
  '~~~~~~..FR..FMMMMMMM..RR.~~~~~', // 24 (12, 24) 上山伐木山道凹口
  '~~~~~~.FFR..MMMMMMMM..R..~~~~~', // 25
  '~~~~~~.F.R..MMMMMMM..FR..~~~~~', // 26
  '~...~~...R..MMMMMMM..FR.~~~~~~', // 27 蓬壺秘島北岸 (1..3, 27) & 航道 (4..5, 27)
  '~.F.~~...R..MMMMMMM..R..~~~~~~', // 28 蓬壺秘島兵法古閣 (2, 28) & 航道 (4..5, 28)
  '~~.~~~GGGGGMMMMMMMMM.R..~~~~~~', // 29 中嵐關隘 (6..10, 29) 第一章關主
  '~~~~~~..FR..MMMMMMM..R..~~~~~~', // 30 進入南泰灣開放域
  '~~~~~~..FR..MMMMMMM..R..~~~~~~', // 31
  '~~~~~~~.FR..MMMMMM..FR.~~~~~~~', // 32
  '~~~~~~~..RT.MMMMMM..FR.~~~~~~~', // 33 台楠 (10, 33)
  '~~~~~~~..RR.MMMMMM..R..~~~~~~~', // 34
  '~~~~~~~~.FR.MMMMMMMGG~~~~~~~~~', // 35 嵐回關隘 (19..20, 35)
  '~~~~~~~~..R..MMMMM.RR.~~~~~~~~', // 36
  '~~~~~~~~~FR..MMMMM.R..~~..F.~~', // 37 律島北岸（昭日溫泉）
  '~~~~~~~~~.RR.MMMM..R..~~.R..~~', // 38 律島中區（白色燈塔）& 東岸渡海航道 (22..23, 38)
  '~~~~~~~~~..RT.MMM..R..~~~..~~~', // 39 高熊 (12, 39) & 律島南灣
  '~~~~~~~~~~.FRR..M.RR.~~~~~~~~~', // 40 神博羊起點 (12, 40) & 律島→藍羽島航道 (25, 40)
  '~~~~~~~~~~..FRRRRRR..~~~~~~~~~', // 41 嵐回古道 & 律島→藍羽島航道 (25, 41)
  '~~~~~~~~~~~..F....F.~~~~.FF.~~', // 42 藍羽島北林 & 嵐回→藍羽島航道 (20..23, 42)
  '~~~~~~~~~~~~..FFF...~~~~.R..~~', // 43 衡春古境 & 藍羽島拼板舟聖地
  '~~~~~~~~~~~~~..FR.~~~~~~.F..~~', // 44 肯丁北口 & 藍羽島南岸（飛魚氣象碑）
  '~~~~~~~~~~~~~.RT..~~~~~~~~~~~~', // 45 肯丁大街 (14,45) & 肯丁（南灣碧港 15,45）
  '~~~~~~~~~~~~~..RR.~~~~~~~~~~~~', // 46 南灣夕照沙灘 (13,46) & 肯丁南道
  '~~~~~~~~~~~~~~~RR~~~~~~~~~~~~~', // 47 肯丁南港渡口 (15,47) & 峨鸞鼻燈塔 (16,47)
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 48 南疆海峽（嵐沙航道 x=15, y=48）
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 49 南疆海峽（嵐沙航道 x=15, y=49）
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 50 南疆海峽（嵐沙航道 x=15, y=50）
  '~~~~~~~~~~~~~~..R..~~~~~~~~~~~', // 51 嵐沙群島・泰平島北岸（登陸口 15,51）
  '~~~~~~~~~~~~..FRRF..~~~~~~~~~~', // 52 泰平島中樞（15,52 星海八方羅盤陣）
  '~~~~~~~~~~~..F.RR.F..~~..~~~~~', // 53 泰平島主島 & 礁湖渡道 (21..22,53) → 中洲珊瑚礁
  '~~~~~~~~~~~~..R..R..~~.F..~~~~', // 54 泰平島南岸 & 中洲珊瑚礁（23,54 珊瑚潮汐數陣）
  '~~~~~~~~~~~~~~....~~~~~~~~~~~~', // 55 泰平島南灣沙洲
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 56 最南端蔚藍海疆
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 57 最南端蔚藍海疆
];

export const TOWNS: TownInfo[] = [
  {
    id: 'kenting',
    name: '肯丁',
    ancientTitle: '南灣碧港',
    x: 15,
    y: 45,
    region: 'SOUTH',
    subtitle: '椰影金沙・國境之南',
    description: '陽光燦爛的南國渡假海城！周邊有肯丁夜市、南灣衝浪與峨鸞鼻燈塔可遊歷，往南更可搭船直航「嵐沙群島」！',
    innCost: 15,
    shopTier: 2,
  },
  {
    id: 'kaohsiung',
    name: '高熊',
    ancientTitle: '大夠港城',
    x: 12,
    y: 39,
    region: 'SOUTH',
    subtitle: '碧海帆影・南疆大港',
    description: '獸山蒼翠、艾河映月。客棧茶香四溢、鐵匠爐火正旺，是南泰灣冒險者的堅實後盾。',
    innCost: 20,
    shopTier: 1,
  },
  {
    id: 'tainan',
    name: '台楠',
    ancientTitle: '熾嵌古府',
    x: 10,
    y: 33,
    region: 'SOUTH',
    subtitle: '朱瓦書香・百代古都',
    description: '古廟香火綿延、百工雲集。整備兵甲後，向北即可挑戰「中嵐關隘」的南部關主。',
    innCost: 20,
    shopTier: 1,
  },
  {
    id: 'taichung',
    name: '台鐘',
    ancientTitle: '大敦鐘州',
    x: 10,
    y: 21,
    region: 'CENTRAL',
    subtitle: '山環水抱・中州重鎮',
    description: '位居寶島腹地之繁華大城，此處鐵匠鋪開始販售中階玄鐵神兵與雲靴！',
    innCost: 35,
    shopTier: 2,
  },
  {
    id: 'hualien',
    name: '花連',
    ancientTitle: '回嵐山海',
    x: 23,
    y: 23,
    region: 'EAST',
    subtitle: '峭壁驚濤・東岸仙境',
    description: '背倚忠央山脈峻嶺、面臨浩瀚東海，盛產珍稀青鱗寶甲與玉石兵器。',
    innCost: 35,
    shopTier: 2,
  },
  {
    id: 'hsinchu',
    name: '星竹',
    ancientTitle: '風劍古都',
    x: 12,
    y: 13,
    region: 'NORTH',
    subtitle: '九降清風・仙晶科學名城',
    description: '九降風起、科技劍意匯聚的北疆名城！城東即矗立著舉世聞名的「🏔️ 護國神山・台極殿」，鐵匠鋪專售高階仙晶神兵。',
    innCost: 42,
    shopTier: 3,
  },
  {
    id: 'taoyuan',
    name: '桃源',
    ancientTitle: '陶源仙鎮',
    x: 15,
    y: 11,
    region: 'NORTH',
    subtitle: '千塘映雲・北疆門戶',
    description: '北泰灣首站重鎮，匯聚高階天師神兵，是挑戰首都前的重要補給站。',
    innCost: 50,
    shopTier: 3,
  },
  {
    id: 'new_taipei',
    name: '星北',
    ancientTitle: '丹水山海',
    x: 18,
    y: 8,
    region: 'NORTH',
    subtitle: '雲嵐翠嶺・環抱京畿',
    description: '緊鄰首督御門關！請務必於客棧調息並鍛造神兵，再向北挑戰星北守門人與太北市魔尊！',
    innCost: 50,
    shopTier: 3,
  },
  {
    id: 'taipei',
    name: '太北',
    ancientTitle: '大道城',
    x: 20,
    y: 6,
    region: 'NORTH',
    subtitle: '煙火萬家・北國首府',
    description: '寶島首善之都，經歷最終決戰後重歸繁華昇平，全島名匠齊聚於此。',
    innCost: 50,
    shopTier: 3,
  },
];

export const GATES: GateInfo[] = [
  {
    id: 'south_to_central',
    name: '中嵐關隘',
    tiles: [
      { x: 6, y: 29 },
      { x: 7, y: 29 },
      { x: 8, y: 29 },
      { x: 9, y: 29 },
      { x: 10, y: 29 },
    ],
    fromRegion: 'SOUTH',
    toRegion: 'CENTRAL',
    bossId: 'south_boss',
    requiredChapter: 1,
    blockedMessage: '【中嵐關隘】南部關主鎮守於此！',
  },
  {
    id: 'south_to_east',
    name: '嵐回關隘',
    tiles: [
      { x: 19, y: 35 },
      { x: 20, y: 35 },
    ],
    fromRegion: 'SOUTH',
    toRegion: 'EAST',
    blockedMessage:
      '【嵐回關隘・封鎖】通往花冬的古道須待擊敗「中部關主（北鐘關隘）」平定妖氣後方可通行！',
  },
  {
    id: 'central_to_north',
    name: '北鐘關隘',
    tiles: [
      { x: 7, y: 15 },
      { x: 8, y: 15 },
      { x: 9, y: 15 },
      { x: 10, y: 15 },
      { x: 11, y: 15 },
      { x: 12, y: 15 },
      { x: 13, y: 15 },
    ],
    fromRegion: 'CENTRAL',
    toRegion: 'NORTH',
    bossId: 'central_boss',
    requiredChapter: 2,
    blockedMessage: '【北鐘關隘】中部關主「琢水玄蛟王」盤踞於此！',
  },
  {
    id: 'east_to_north',
    name: '舒華關隘',
    tiles: [
      { x: 23, y: 14 },
      { x: 24, y: 14 },
    ],
    fromRegion: 'EAST',
    toRegion: 'NORTH',
    blockedMessage: '【舒華關隘】須先突破北鐘關隘方可全線通暢。',
  },
  {
    id: 'new_taipei_to_taipei',
    name: '首督御門關',
    tiles: [
      { x: 14, y: 7 },
      { x: 15, y: 7 },
      { x: 16, y: 7 },
      { x: 17, y: 7 },
      { x: 18, y: 7 },
      { x: 19, y: 7 },
      { x: 20, y: 7 },
      { x: 22, y: 7 },
      { x: 23, y: 7 },
      { x: 24, y: 7 },
      { x: 25, y: 7 },
    ],
    fromRegion: 'NORTH',
    toRegion: 'NORTH',
    bossId: 'new_taipei_boss',
    requiredChapter: 3,
    blockedMessage: '【首督御門關】星北守門人鎮守於此，須擊敗他取得「首都通行令」方可進入太北市！',
  },
];

export const INITIAL_PLAYER_POS = { x: 12, y: 40 };

function charToBaseTile(ch: string): TileType {
  switch (ch) {
    case '.':
      return 'PLAINS';
    case 'F':
      return 'FOREST';
    case 'R':
      return 'ROAD';
    case 'M':
      return 'MOUNTAIN';
    case 'T':
      return 'TOWN';
    case 'G':
      return 'GATE_LOCKED';
    case '~':
    default:
      return 'OCEAN';
  }
}

function buildTaiwanMap(): TileType[][] {
  if (RAW_MAP_ROWS.length !== MAP_HEIGHT) {
    throw new Error(`Expected ${MAP_HEIGHT} map rows, got ${RAW_MAP_ROWS.length}`);
  }

  const grid: TileType[][] = RAW_MAP_ROWS.map((row, y) => {
    if (row.length !== MAP_WIDTH) {
      throw new Error(`Row ${y} expected length ${MAP_WIDTH}, got ${row.length}`);
    }
    return row.split('').map(charToBaseTile);
  });

  const withCoast: TileType[][] = grid.map((row) => [...row]);
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];

  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      if (grid[y][x] !== 'OCEAN') continue;
      const touchesLand = dirs.some(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= MAP_WIDTH || ny < 0 || ny >= MAP_HEIGHT) return false;
        return grid[ny][nx] !== 'OCEAN';
      });
      if (touchesLand) {
        withCoast[y][x] = 'COAST';
      }
    }
  }

  return withCoast;
}

export const TAIWAN_MAP: TileType[][] = buildTaiwanMap();

export function getGateAt(x: number, y: number): GateInfo | undefined {
  return GATES.find((gate) => gate.tiles.some((t) => t.x === x && t.y === y));
}

export function getTileAt(
  x: number,
  y: number,
  unlockedGates: string[] = []
): TileType {
  if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) {
    return 'OCEAN';
  }
  const base = TAIWAN_MAP[y][x];
  if (base === 'GATE_LOCKED') {
    const gate = getGateAt(x, y);
    if (gate && unlockedGates.includes(gate.id)) {
      return 'GATE_OPEN';
    }
  }
  return base;
}

/**
 * 蓬壺渡海航道座標（打造「⛵ 寶島帆船」後可乘船橫渡此航道登陸蓬壺秘島）
 */
export const PENGHU_SEA_LANE_TILES: Array<{ x: number; y: number }> = [
  { x: 4, y: 27 },
  { x: 5, y: 27 },
  { x: 4, y: 28 },
  { x: 5, y: 28 },
];

/**
 * 太平洋東岸離島航道座標（隨時可乘古風木帆船自東岸渡海前往「律島」與「藍羽島」！）
 */
export const EAST_ISLAND_SEA_LANE_TILES: Array<{ x: number; y: number }> = [
  // 台冬福港東岸 (21, 38) → 律島 (24, 38)
  { x: 22, y: 38 },
  { x: 23, y: 38 },
  // 律島南灣 (25, 39) → 藍羽島北岸 (25, 42)
  { x: 25, y: 40 },
  { x: 25, y: 41 },
  // 嵐回東岸 (19, 42) → 藍羽島西岸 (24, 42)
  { x: 20, y: 42 },
  { x: 21, y: 42 },
  { x: 22, y: 42 },
  { x: 23, y: 42 },
];

/**
 * 南疆海峽・嵐沙群島渡海航道座標（自肯丁南港 15,47 隨時乘船南下登陸泰平島＆中洲珊瑚礁！）
 */
export const SPRATLY_SEA_LANE_TILES: Array<{ x: number; y: number }> = [
  // 肯丁南港渡口 (15, 47) → 嵐沙群島・泰平島 (15, 51)
  { x: 15, y: 48 },
  { x: 15, y: 49 },
  { x: 15, y: 50 },
  // 泰平島東岸 (20, 53) → 中洲珊瑚礁 (23, 53)
  { x: 21, y: 53 },
  { x: 22, y: 53 },
];

export function isPenghuSeaLane(x: number, y: number): boolean {
  return PENGHU_SEA_LANE_TILES.some((t) => t.x === x && t.y === y);
}

export function isEastIslandSeaLane(x: number, y: number): boolean {
  return EAST_ISLAND_SEA_LANE_TILES.some((t) => t.x === x && t.y === y);
}

export function isSpratlySeaLane(x: number, y: number): boolean {
  return SPRATLY_SEA_LANE_TILES.some((t) => t.x === x && t.y === y);
}

export function isAnySeaLane(x: number, y: number, hasShip: boolean): boolean {
  return (
    isEastIslandSeaLane(x, y) ||
    isSpratlySeaLane(x, y) ||
    (hasShip && isPenghuSeaLane(x, y))
  );
}

export function isWalkable(
  tile: TileType,
  x?: number,
  y?: number,
  hasShip = false
): boolean {
  if (
    tile === 'PLAINS' ||
    tile === 'FOREST' ||
    tile === 'ROAD' ||
    tile === 'TOWN' ||
    tile === 'GATE_OPEN'
  ) {
    return true;
  }
  if (
    (tile === 'OCEAN' || tile === 'COAST') &&
    x !== undefined &&
    y !== undefined &&
    isAnySeaLane(x, y, hasShip)
  ) {
    return true;
  }
  return false;
}

export function isEncounterTile(tile: TileType): boolean {
  return tile === 'PLAINS' || tile === 'FOREST';
}

export function getTownAt(x: number, y: number): TownInfo | undefined {
  return TOWNS.find((town) => town.x === x && town.y === y);
}

export function getRegionAt(x: number, y: number): RegionId {
  const tile = getTileAt(x, y);
  if (tile === 'OCEAN' || tile === 'COAST') return 'OCEAN';
  if (y <= 14) return 'NORTH';
  if (y <= 28) {
    return x >= 19 ? 'EAST' : 'CENTRAL';
  }
  if (y <= 34 && x >= 19) return 'EAST';
  return 'SOUTH';
}

export function isTownUnlocked(town: TownInfo, unlockedGates: string[]): boolean {
  if (town.region === 'SOUTH') return true;
  if (town.region === 'CENTRAL') return unlockedGates.includes('south_to_central');
  if (town.region === 'EAST') {
    return (
      unlockedGates.includes('south_to_east') ||
      unlockedGates.includes('central_to_north')
    );
  }
  if (town.id === 'taipei') return unlockedGates.includes('new_taipei_to_taipei');
  return unlockedGates.includes('central_to_north');
}
