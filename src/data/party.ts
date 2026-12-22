import {
  getEquipmentById,
  getStarterEquipmentForHero,
  normalizeEquipmentId,
} from './equipment';
import { QUEST_SECRET_SKILLS } from './quests';
import type {
  HeroId,
  LevelUpRecord,
  PartyMember,
  QuestProgress,
  SkillDef,
} from '../types/game';

export const MAX_LEVEL = 70;

export function getExpForNextLevel(level: number): number {
  if (level >= MAX_LEVEL) return 0;
  return Math.round(35 + level * 26 + Math.pow(level - 1, 1.5) * 9);
}

/**
 * 三位主角完整武學樹（Lv.1 初始 3 招＋每 6~8 級習得 1 招新絕技，直至 Lv.70 滿級奧義）
 */
export const HERO_SKILL_TREES: Record<HeroId, SkillDef[]> = {
  shenboyang: [
    // Lv.1 初始絕技
    {
      id: 'logic_slash',
      name: '事實查核斬',
      unlockLevel: 1,
      mpCost: 12,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_BREAK_DEF',
      power: 1.9,
      description: '亮出確鑿證據與邏輯劍氣，單體高傷並擊破造謠防線（降防 40%）',
    },
    {
      id: 'cognition_ward',
      name: '反抹黑防謠陣',
      unlockLevel: 1,
      mpCost: 14,
      target: 'ALL_ALLIES',
      effectKind: 'TEAM_SHIELD',
      power: 0.35,
      description: '築起認知防禦與查證護盾，我方全體減傷 35%（持續 3 次受擊）',
    },
    {
      id: 'sky_debunk',
      name: '天羅闢謠網',
      unlockLevel: 1,
      mpCost: 20,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_MAGIC_DMG',
      power: 1.75,
      description: '灑開全網即時闢謠真相光網，敵方全體承受強大法術高傷',
    },
    // 每 6~8 級領悟新絕技（7, 14, 21, 28, 35, 42, 49, 56, 63, 70）
    {
      id: 'qingfeng_combo',
      name: '直球對決連擊',
      unlockLevel: 7,
      mpCost: 16,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_HEAVY_PHYS',
      power: 2.25,
      description: '不閃不躲正面回應質疑，五連快劍斬出凌厲單體高傷',
    },
    {
      id: 'mirror_drain_slash',
      name: '謠言照妖鏡',
      unlockLevel: 14,
      mpCost: 18,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_DRAIN_HP',
      power: 2.05,
      description: '映照抹黑源頭反制回敬，高傷並轉化 45% 民意回復自身生命',
    },
    {
      id: 'bagua_seal',
      name: '公開透明印',
      unlockLevel: 21,
      mpCost: 24,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_MAGIC_DMG',
      power: 2.6,
      description: '祭出陽光法案與帳目公開巨印，正面鎮壓重創單體強敵',
    },
    {
      id: 'wind_cloud_sword_array',
      name: '萬人連署劍陣',
      unlockLevel: 28,
      mpCost: 28,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_PHYS_DMG',
      power: 2.0,
      description: '匯聚萬份公民連署書化作飛劍齊射，掃蕩敵方全體',
    },
    {
      id: 'qingfeng_heaven_shield',
      name: '民主憲政護盾',
      unlockLevel: 35,
      mpCost: 26,
      target: 'ALL_ALLIES',
      effectKind: 'TEAM_SHIELD',
      power: 0.45,
      description: '展開堅不可摧的民主法治光穹（全體持續 5 次受擊大幅減傷）',
    },
    {
      id: 'star_break_sword',
      name: '政策白皮書・破妄斬',
      unlockLevel: 42,
      mpCost: 32,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_BREAK_DEF',
      power: 2.8,
      description: '【全畫面大招】星圖化作詳實政策藍圖斜劈蒼穹，極致重傷＋破防',
    },
    {
      id: 'purple_east_spell',
      name: '真相大白・澄清洪流',
      unlockLevel: 49,
      mpCost: 38,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_MAGIC_DMG',
      power: 2.5,
      description: '【全畫面大招】金色探照朝陽驅散滿天假訊息迷霧，轟擊敵方全體',
    },
    {
      id: 'taixu_drain_blade',
      name: '斬斷抹黑鏈・斷',
      unlockLevel: 56,
      mpCost: 42,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_DRAIN_HP',
      power: 3.15,
      description: '【全畫面大招】一劍斬斷跨境造謠暗鏈，絕世高傷並大量回血',
    },
    {
      id: 'penglai_heaven_wrath',
      name: '公民論壇・正義天罰',
      unlockLevel: 63,
      mpCost: 48,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_MAGIC_BREAK_DEF',
      power: 2.9,
      description: '【全畫面大招】開啟全台公開辯論法陣降下九道真相雷柱，全體超高法傷＋破防',
    },
    {
      id: 'god_sheep_ultimate',
      name: '民主覺醒・萬民真相',
      unlockLevel: 70,
      mpCost: 60,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_MAGIC_BREAK_DEF',
      power: 3.65,
      description: '【70級奧義】漫天金色選票與「真相大白」聖光貫穿全場並破除敵防',
    },
  ],

  xiongbati: [
    // Lv.1 初始絕技
    {
      id: 'yushan_smash',
      name: '掃街聲浪破',
      unlockLevel: 1,
      mpCost: 14,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_HEAVY_PHYS',
      power: 2.35,
      description: '宣傳戰車開麥震天巨斧下劈，單體超高物理傷害',
    },
    {
      id: 'civil_iron_wall',
      name: '民主防線鐵壁',
      unlockLevel: 1,
      mpCost: 10,
      target: 'SELF',
      effectKind: 'SELF_IRON_WALL',
      power: 0.55,
      description: '挺身擋在抹黑與暗箭之前，自身大幅減傷 55%',
    },
    {
      id: 'peaks_wrath',
      name: '全台造勢震怒',
      unlockLevel: 1,
      mpCost: 18,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_PHYS_DMG',
      power: 1.6,
      description: '號召山海萬民齊聲造勢吶喊，對敵方全體造成物理重創',
    },
    // 每 6~8 級領悟新絕技（7, 13, 20, 28, 35, 43, 50, 57, 64, 70）
    {
      id: 'black_bear_palm',
      name: '打假鐵拳印',
      unlockLevel: 7,
      mpCost: 14,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_BREAK_DEF',
      power: 2.1,
      description: '剛猛鐵拳正面拍碎假新聞護盾，高傷並附加破防',
    },
    {
      id: 'bear_devour_mountain',
      name: '基層搏暖勢',
      unlockLevel: 13,
      mpCost: 18,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_DRAIN_HP',
      power: 2.15,
      description: '握遍巷弄市場雙手汲取鄉親熱情，重擊敵人並回復自身生命',
    },
    {
      id: 'central_range_crush',
      name: '陸戰車隊壓陣',
      unlockLevel: 20,
      mpCost: 24,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_PHYS_DMG',
      power: 2.0,
      description: '陸戰車隊轟隆壓境，強勢碾壓敵方全體造謠勢力',
    },
    {
      id: 'immovable_king_body',
      name: '不畏抹黑金剛身',
      unlockLevel: 28,
      mpCost: 20,
      target: 'SELF',
      effectKind: 'SELF_IRON_WALL',
      power: 0.65,
      description: '面對口水抹黑與跟監不動如山（持續 5 次受擊超強減傷）',
    },
    {
      id: 'xueshan_cliff_axe',
      name: '破冰冷戰斧',
      unlockLevel: 35,
      mpCost: 28,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_HEAVY_PHYS',
      power: 2.95,
      description: '一斧劈開冷漠高牆與同溫層堅冰，毀滅級單體重擊',
    },
    {
      id: 'mountain_guard_array',
      name: '守護民主・百岳長城',
      unlockLevel: 43,
      mpCost: 28,
      target: 'ALL_ALLIES',
      effectKind: 'TEAM_SHIELD',
      power: 0.4,
      description: '【全畫面大招】全台群峰化作萬眾一心民防長城，全體撐起堅實護盾',
    },
    {
      id: 'dabajian_quake',
      name: '選戰壓軸・巨浪轟頂',
      unlockLevel: 50,
      mpCost: 36,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_PHYS_DMG',
      power: 2.6,
      description: '【全畫面大招】大霸劍山與十萬選前民意巨浪轟擊敵方全體',
    },
    {
      id: 'war_god_cleave',
      name: '不屈選將・十字破局',
      unlockLevel: 57,
      mpCost: 40,
      target: 'SINGLE_ENEMY',
      effectKind: 'PHYS_DRAIN_HP',
      power: 3.3,
      description: '【全畫面大招】無懼風雨抹黑的雙斧十字破局斬，巨額物傷並大量回血',
    },
    {
      id: 'taiwan_spine_breaker',
      name: '草根脊樑・挺身開票',
      unlockLevel: 64,
      mpCost: 48,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_HEAVY_PHYS',
      power: 3.85,
      description: '【全畫面大招】匯聚全島基層志工熱血化作彗星一擊，單體極限核爆',
    },
    {
      id: 'black_bear_ultimate',
      name: '萬人造勢・選戰翻盤',
      unlockLevel: 70,
      mpCost: 58,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_PHYS_DMG',
      power: 3.55,
      description: '【70級奧義】百岳齊鳴與金色「翻盤」巨篆震撼天地，碾壓全場敵軍',
    },
  ],

  qingyuling: [
    // Lv.1 初始絕技
    {
      id: 'spring_rain',
      name: '即時澄清甘霖',
      unlockLevel: 1,
      mpCost: 14,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_HEAL_HP',
      power: 1.5,
      description: '迅速發布澄清圖卡安撫民心，為我方全體回復大量生命',
    },
    {
      id: 'clear_mind',
      name: '理性思辨淨化',
      unlockLevel: 1,
      mpCost: 8,
      target: 'SINGLE_ALLY',
      effectKind: 'SINGLE_RESTORE_MP',
      power: 0.9,
      description: '撥開造謠焦慮重振論述真氣，為指定隊友大幅回復 MP',
    },
    {
      id: 'gale_inspire',
      name: '空戰動員鼓舞',
      unlockLevel: 1,
      mpCost: 16,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_BOOST_ATB',
      power: 35,
      description: '社群串聯掀起討論熱潮，我方全體集氣條立即 +35%',
    },
    // 每 6~8 級領悟新絕技（7, 14, 22, 29, 36, 44, 51, 58, 64, 70）
    {
      id: 'emerald_feather_blade',
      name: '社群圖卡雙刃',
      unlockLevel: 7,
      mpCost: 14,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_MAGIC_DMG',
      power: 2.15,
      description: '精準數據懶人包化作雙刃齊飛，對單體造成高仙法傷害',
    },
    {
      id: 'spirit_spring_mp',
      name: '公民募款靈泉',
      unlockLevel: 14,
      mpCost: 12,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_RESTORE_MP',
      power: 0.8,
      description: '小額募款與志工能量湧入，為我方全體回復大量真氣',
    },
    {
      id: 'azure_revive_song',
      name: '應援戰歌復甦',
      unlockLevel: 22,
      mpCost: 26,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_HEAL_REVIVE',
      power: 1.85,
      description: '響起熱血競選應援旋律，全體大幅補血並喚醒倒地夥伴',
    },
    {
      id: 'sky_feather_storm',
      name: '網路闢謠颶風',
      unlockLevel: 29,
      mpCost: 28,
      target: 'ALL_ENEMIES',
      effectKind: 'ALL_MAGIC_DMG',
      power: 2.1,
      description: '數十萬轉發澄清聲浪捲起風暴，席捲全體造謠敵軍',
    },
    {
      id: 'gale_haste_array',
      name: '黃金衝刺催票訣',
      unlockLevel: 36,
      mpCost: 24,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_BOOST_ATB',
      power: 55,
      description: '選前黃金週全速催票動員，我方全體集氣條立即 +55%',
    },
    {
      id: 'jade_nectar_rain',
      name: '萬民應援・暖心甘露',
      unlockLevel: 44,
      mpCost: 34,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_HEAL_REVIVE',
      power: 2.55,
      description: '【全畫面大招】滿城溫馨應援燈雨傾瀉，全隊海量補血並全數復甦',
    },
    {
      id: 'azure_thunder_plume',
      name: '直播打假・九天雷訊',
      unlockLevel: 51,
      mpCost: 36,
      target: 'SINGLE_ENEMY',
      effectKind: 'SINGLE_MAGIC_DMG',
      power: 3.2,
      description: '【全畫面大招】萬人同時在線直播直擊真相，降下九天青雷重創單體',
    },
    {
      id: 'taiyi_endless_mp',
      name: '草根洋流・生生不息',
      unlockLevel: 58,
      mpCost: 18,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_RESTORE_MP',
      power: 1.45,
      description: '【全畫面大招】青年與市民支持如星河漩渦匯流，全隊大幅回復真氣',
    },
    {
      id: 'phoenix_gale_blessing',
      name: '青年返鄉・投票疾風',
      unlockLevel: 64,
      mpCost: 44,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_HEAL_AND_ATB',
      power: 2.25,
      description: '【全畫面大招】號召全台青年返鄉投票展翅齊飛，全體大補血＋集氣 +50%',
    },
    {
      id: 'blue_magpie_ultimate',
      name: '民主曙光・開票慶典',
      unlockLevel: 70,
      mpCost: 54,
      target: 'ALL_ALLIES',
      effectKind: 'ALL_HEAL_AND_ATB',
      power: 3.3,
      description: '【70級奧義】漫天金色選票與曙光綻放，全隊復甦大補血＋集氣 +75%',
    },
  ],
};

export function getUnlockedSkillsForHero(
  heroId: HeroId,
  level: number,
  quests?: QuestProgress
): SkillDef[] {
  const base = HERO_SKILL_TREES[heroId].filter((skill) => skill.unlockLevel <= level);
  const extra: SkillDef[] = [];
  if (quests) {
    if (quests.ch1SageMet && heroId === 'shenboyang') {
      extra.push(QUEST_SECRET_SKILLS.sage);
    }
    if (quests.ch2ChestOpened && (heroId === 'shenboyang' || heroId === 'xiongbati')) {
      extra.push(QUEST_SECRET_SKILLS.chest);
    }
    if (quests.ch3ManualObtained && heroId === 'shenboyang') {
      extra.push(QUEST_SECRET_SKILLS.manual);
    }
    if (quests.ch4AltarAwakened && heroId === 'shenboyang') {
      extra.push(QUEST_SECRET_SKILLS.altar);
    }
  }
  return [...base, ...extra];
}

export function getNextSkillToLearn(heroId: HeroId, level: number): SkillDef | undefined {
  return HERO_SKILL_TREES[heroId].find((skill) => skill.unlockLevel > level);
}

export function createHeroTemplate(heroId: HeroId, startLevel = 1): PartyMember {
  const clampedStart = Math.max(1, Math.min(MAX_LEVEL, startLevel));
  const baseMap: Record<HeroId, Omit<PartyMember, 'skills'>> = {
    shenboyang: {
      id: 'shenboyang',
      name: '神博羊',
      title: '清風劍俠',
      level: 1,
      exp: 0,
      hp: 120,
      maxHp: 120,
      mp: 60,
      maxMp: 60,
      atk: 20,
      mag: 22,
      def: 11,
      spd: 21,
      growth: { maxHp: 14, maxMp: 8, atk: 3, mag: 3, def: 2, spd: 1 },
      equipment: getStarterEquipmentForHero('shenboyang'),
    },
    xiongbati: {
      id: 'xiongbati',
      name: '王翼川',
      title: '黑熊金剛',
      level: 1,
      exp: 0,
      hp: 155,
      maxHp: 155,
      mp: 42,
      maxMp: 42,
      atk: 25,
      mag: 10,
      def: 15,
      spd: 15,
      growth: { maxHp: 18, maxMp: 5, atk: 4, mag: 2, def: 2, spd: 1 },
      equipment: getStarterEquipmentForHero('xiongbati'),
    },
    qingyuling: {
      id: 'qingyuling',
      name: '舞思瑤',
      title: '藍鵲靈使',
      level: 1,
      exp: 0,
      hp: 100,
      maxHp: 100,
      mp: 80,
      maxMp: 80,
      atk: 13,
      mag: 24,
      def: 10,
      spd: 25,
      growth: { maxHp: 11, maxMp: 10, atk: 2, mag: 4, def: 2, spd: 2 },
      equipment: getStarterEquipmentForHero('qingyuling'),
    },
  };

  const hero: PartyMember = {
    ...baseMap[heroId],
    equipment: { ...baseMap[heroId].equipment },
    skills: getUnlockedSkillsForHero(heroId, clampedStart),
  };

  const extraLevels = clampedStart - 1;
  if (extraLevels > 0) {
    hero.level = clampedStart;
    hero.maxHp += hero.growth.maxHp * extraLevels;
    hero.maxMp += hero.growth.maxMp * extraLevels;
    hero.mp = hero.maxMp;
    hero.atk += hero.growth.atk * extraLevels;
    hero.mag += hero.growth.mag * extraLevels;
    hero.def += hero.growth.def * extraLevels;
    hero.spd += hero.growth.spd * extraLevels;
  }
  hero.hp = getEffectiveStats(hero).maxHp;

  return hero;
}

export function createInitialParty(): PartyMember[] {
  return [createHeroTemplate('shenboyang', 1)];
}

export function getEffectiveStats(member: PartyMember): {
  maxHp: number;
  atk: number;
  mag: number;
  def: number;
  spd: number;
  weaponTier: number;
  armorTier: number;
  bootsTier: number;
} {
  const weapon = getEquipmentById(
    normalizeEquipmentId(member.equipment?.weaponId, 'weapon', member.id)
  );
  const armor = getEquipmentById(
    normalizeEquipmentId(member.equipment?.armorId, 'armor', member.id)
  );
  const boots = getEquipmentById(
    normalizeEquipmentId(member.equipment?.bootsId, 'boots', member.id)
  );

  const items = [weapon, armor, boots];
  let maxHp = member.maxHp;
  let atk = member.atk;
  let mag = member.mag;
  let def = member.def;
  let spd = member.spd;

  for (const item of items) {
    if (!item) continue;
    maxHp += item.hpBonus;
    atk += item.atkBonus;
    mag += item.magBonus;
    def += item.defBonus;
    spd += item.spdBonus;
  }

  return {
    maxHp,
    atk,
    mag,
    def,
    spd,
    weaponTier: weapon?.tier ?? 0,
    armorTier: armor?.tier ?? 0,
    bootsTier: boots?.tier ?? 0,
  };
}

export function applyExpAndLevelUps(
  party: PartyMember[],
  expGained: number,
  quests?: QuestProgress
): { updatedParty: PartyMember[]; levelUps: LevelUpRecord[] } {
  const levelUps: LevelUpRecord[] = [];

  const updatedParty = party.map((member) => {
    const isAlive = member.hp > 0;
    const clampedLevel = Math.min(MAX_LEVEL, member.level);
    const nextMember: PartyMember = {
      ...member,
      level: clampedLevel,
      hp: isAlive ? member.hp : 1,
      exp:
        clampedLevel >= MAX_LEVEL
          ? 0
          : member.exp + (isAlive ? expGained : Math.floor(expGained * 0.5)),
    };

    const oldLevel = nextMember.level;
    let hpGain = 0;
    let mpGain = 0;
    let atkGain = 0;
    let magGain = 0;
    let defGain = 0;
    let spdGain = 0;

    while (
      nextMember.level < MAX_LEVEL &&
      nextMember.exp >= getExpForNextLevel(nextMember.level)
    ) {
      nextMember.exp -= getExpForNextLevel(nextMember.level);
      nextMember.level += 1;

      nextMember.maxHp += nextMember.growth.maxHp;
      nextMember.maxMp += nextMember.growth.maxMp;
      nextMember.atk += nextMember.growth.atk;
      nextMember.mag += nextMember.growth.mag;
      nextMember.def += nextMember.growth.def;
      nextMember.spd += nextMember.growth.spd;

      hpGain += nextMember.growth.maxHp;
      mpGain += nextMember.growth.maxMp;
      atkGain += nextMember.growth.atk;
      magGain += nextMember.growth.mag;
      defGain += nextMember.growth.def;
      spdGain += nextMember.growth.spd;
    }

    if (nextMember.level >= MAX_LEVEL) {
      nextMember.level = MAX_LEVEL;
      nextMember.exp = 0;
    }

    // 同步該等級已解鎖的所有絕技，並找出本次升級新領悟的招式
    const learnedSkills = HERO_SKILL_TREES[nextMember.id]
      .filter((s) => s.unlockLevel > oldLevel && s.unlockLevel <= nextMember.level)
      .map((s) => s.name);

    nextMember.skills = getUnlockedSkillsForHero(
      nextMember.id,
      nextMember.level,
      quests
    );

    if (nextMember.level > oldLevel) {
      const eff = getEffectiveStats(nextMember);
      nextMember.hp = eff.maxHp;
      nextMember.mp = nextMember.maxMp;

      levelUps.push({
        heroId: nextMember.id,
        name: nextMember.name,
        oldLevel,
        newLevel: nextMember.level,
        hpGain,
        mpGain,
        atkGain,
        magGain,
        defGain,
        spdGain,
        learnedSkills,
      });
    }

    return nextMember;
  });

  return { updatedParty, levelUps };
}
