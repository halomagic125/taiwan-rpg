import type { EnemyTemplate, RegionId } from '../types/game';

export const ENEMIES: EnemyTemplate[] = [
  // 南泰灣（基礎）
  {
    id: 'aihe_water_spirit',
    name: '艾河水靈',
    region: 'SOUTH',
    level: 1,
    maxHp: 58,
    atk: 17,
    def: 7,
    spd: 18,
    expReward: 28,
    goldReward: 32,
    spriteKey: 'slime',
    flavorText: '由南境碧水凝結而成的靈怪，隱隱散發微鹹潮氣。',
  },
  {
    id: 'takao_mountain_boar',
    name: '大夠山精',
    region: 'SOUTH',
    level: 2,
    maxHp: 74,
    atk: 21,
    def: 10,
    spd: 16,
    expReward: 34,
    goldReward: 38,
    spriteKey: 'boar',
    flavorText: '盤踞獸山密林的蠻橫山豬精，獠牙閃爍寒光。',
  },
  {
    id: 'chihkan_lantern_wisp',
    name: '熾嵌燈魅',
    region: 'SOUTH',
    level: 2,
    maxHp: 64,
    atk: 19,
    def: 8,
    spd: 21,
    expReward: 32,
    goldReward: 36,
    spriteKey: 'lantern',
    flavorText: '漂浮於府城古道間的朱紅紙燈精，搖曳著幽幽妖火。',
  },

  // 中泰灣（建議第 1~2 階裝備）
  {
    id: 'zhuoshui_spirit',
    name: '琢水河妖',
    region: 'CENTRAL',
    level: 10,
    maxHp: 195,
    atk: 38,
    def: 22,
    spd: 22,
    expReward: 85,
    goldReward: 95,
    spriteKey: 'slime',
    flavorText: '潛伏琢水溪畔的兇猛水妖，若無青銅以上裝備極難抗衡。',
  },
  {
    id: 'bagua_bamboo_demon',
    name: '霸卦山竹魅',
    region: 'CENTRAL',
    level: 12,
    maxHp: 220,
    atk: 42,
    def: 25,
    spd: 25,
    expReward: 96,
    goldReward: 110,
    spriteKey: 'bamboo',
    flavorText: '藏於中泰灣竹林深處的劍葉妖靈，身法矯捷。',
  },

  // 東泰灣（建議第 2~3 階裝備）
  {
    id: 'taroko_stone_boar',
    name: '泰麓閣岩精',
    region: 'EAST',
    level: 20,
    maxHp: 390,
    atk: 64,
    def: 42,
    spd: 22,
    expReward: 185,
    goldReward: 210,
    spriteKey: 'boar',
    flavorText: '身披大理石岩殼的東岸山妖，未換玄鐵神兵難以破甲。',
  },
  {
    id: 'hualien_mist_lantern',
    name: '回嵐海燈妖',
    region: 'EAST',
    level: 22,
    maxHp: 365,
    atk: 68,
    def: 38,
    spd: 29,
    expReward: 205,
    goldReward: 230,
    spriteKey: 'lantern',
    flavorText: '在太平洋薄霧中誘惑旅人的幽光靈燈。',
  },

  // 北泰灣（建議第 3~4 階以上裝備）
  {
    id: 'danshui_ghost_lantern',
    name: '護尾幽燈煞',
    region: 'NORTH',
    level: 28,
    maxHp: 560,
    atk: 88,
    def: 56,
    spd: 32,
    expReward: 310,
    goldReward: 340,
    spriteKey: 'lantern',
    flavorText: '受太北魔尊妖氣感染的北境強橫妖靈。',
  },
  {
    id: 'yangming_bamboo_lord',
    name: '草杉劍竹魔',
    region: 'NORTH',
    level: 30,
    maxHp: 620,
    atk: 96,
    def: 62,
    spd: 30,
    expReward: 350,
    goldReward: 380,
    spriteKey: 'bamboo',
    flavorText: '盤踞北疆山道的竹林魔影，未換高階鎧甲極易重創。',
  },
];

const REGION_MIN_LEVEL: Record<RegionId, number> = {
  SOUTH: 1,
  CENTRAL: 10,
  EAST: 20,
  NORTH: 28,
  OCEAN: 1,
};

/**
 * 依目標等級動態強化怪物數值（每 10 級明顯躍升一階，確保 1~70 級全程皆需定期換裝）
 */
function scaleEnemyToLevel(base: EnemyTemplate, targetLevel: number): EnemyTemplate {
  const lv = Math.max(base.level, Math.min(70, targetLevel));
  if (lv <= base.level) return { ...base };

  const diff = lv - base.level;
  const tier = Math.min(7, Math.floor(lv / 10));
  const tierSpike = 1 + tier * 0.16;

  return {
    ...base,
    level: lv,
    maxHp: Math.round((base.maxHp + diff * 26 + Math.pow(diff, 1.32) * 4.5) * tierSpike),
    atk: Math.round(base.atk + diff * 4.2 + tier * 7),
    def: Math.round(base.def + diff * 3.1 + tier * 5),
    spd: Math.min(82, Math.round(base.spd + diff * 0.75)),
    expReward: Math.round(base.expReward + diff * 22 + Math.pow(lv, 1.38) * 1.4),
    goldReward: Math.round(base.goldReward + diff * 26 + tier * 75),
  };
}

export function generateEnemyFormation(
  region: RegionId,
  partySize: number,
  partyAvgLevel = 1
): EnemyTemplate[] {
  const pool = ENEMIES.filter((e) => e.region === region);
  const candidates = pool.length > 0 ? pool : ENEMIES.filter((e) => e.region === 'SOUTH');

  const roll = Math.random();
  let count: number;
  if (partySize <= 1) {
    count = roll < 0.55 ? 1 : 2;
  } else {
    count = roll < 0.2 ? 1 : roll < 0.65 ? 2 : 3;
  }

  const floorLv = REGION_MIN_LEVEL[region] ?? 1;
  // 若隊伍等級已遠高於地區下限，怪物也會依隊伍等級向上成長至 Lv.70（提供練等與換裝挑戰）
  const adaptiveBase = Math.max(floorLv, Math.min(70, Math.round(partyAvgLevel)));

  const formation: EnemyTemplate[] = [];
  for (let i = 0; i < count; i++) {
    const template = candidates[Math.floor(Math.random() * candidates.length)];
    const jitter = Math.floor(Math.random() * 3) - 1; // -1..+1
    const finalLv = Math.max(template.level, Math.min(70, adaptiveBase + jitter));
    formation.push(scaleEnemyToLevel(template, finalLv));
  }
  return formation;
}
