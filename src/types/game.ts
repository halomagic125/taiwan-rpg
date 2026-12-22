export type GameScene =
  | 'TITLE'
  | 'INTRO'
  | 'EXPLORING'
  | 'TOWN_MENU'
  | 'SPIRIT_EVENT'
  | 'HERO_JOIN_EVENT'
  | 'ISLAND_PUZZLE'
  | 'QUEST_EVENT'
  | 'BOSS_DIALOG'
  | 'FLASH_TRANSITION'
  | 'BATTLE'
  | 'ENDING_CUTSCENE'
  | 'ENDING';

export type RecruitableCompanionId = 'xiongbati' | 'qingyuling' | 'yulu';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type RegionId = 'SOUTH' | 'CENTRAL' | 'EAST' | 'NORTH' | 'OCEAN';

export type TileType =
  | 'OCEAN'
  | 'COAST'
  | 'PLAINS'
  | 'FOREST'
  | 'ROAD'
  | 'MOUNTAIN'
  | 'TOWN'
  | 'GATE_LOCKED'
  | 'GATE_OPEN';

export type ChapterNumber = 1 | 2 | 3 | 4 | 5; // 5 = 全島制霸自由探索

export type BossId =
  | 'south_boss'
  | 'central_boss'
  | 'new_taipei_boss'
  | 'taipei_final_boss';

export interface TownInfo {
  id: string;
  name: string;
  ancientTitle: string;
  x: number;
  y: number;
  region: RegionId;
  subtitle: string;
  description: string;
  innCost: number;
  shopTier: 1 | 2 | 3;
}

export interface GateInfo {
  id: string;
  name: string;
  tiles: Array<{ x: number; y: number }>;
  fromRegion: RegionId;
  toRegion: RegionId;
  bossId?: BossId;
  requiredChapter?: ChapterNumber;
  blockedMessage: string;
}

export type HeroId = 'shenboyang' | 'xiongbati' | 'qingyuling';

export type SkillTargetType =
  | 'SINGLE_ENEMY'
  | 'ALL_ENEMIES'
  | 'SINGLE_ALLY'
  | 'ALL_ALLIES'
  | 'SELF';

export type SkillEffectKind =
  | 'PHYS_BREAK_DEF'
  | 'TEAM_SHIELD'
  | 'ALL_MAGIC_DMG'
  | 'SINGLE_HEAVY_PHYS'
  | 'SELF_IRON_WALL'
  | 'ALL_PHYS_DMG'
  | 'ALL_HEAL_HP'
  | 'SINGLE_RESTORE_MP'
  | 'ALL_BOOST_ATB'
  | 'SINGLE_MAGIC_DMG'
  | 'PHYS_DRAIN_HP'
  | 'ALL_MAGIC_BREAK_DEF'
  | 'ALL_HEAL_REVIVE'
  | 'ALL_RESTORE_MP'
  | 'ALL_HEAL_AND_ATB'
  | 'FEIGN_RETREAT_LURE';

export interface SkillDef {
  id: string;
  name: string;
  unlockLevel: number;
  mpCost: number;
  target: SkillTargetType;
  effectKind: SkillEffectKind;
  power: number;
  description: string;
}

export interface HeroGrowth {
  maxHp: number;
  maxMp: number;
  atk: number;
  mag: number;
  def: number;
  spd: number;
}

export type EquipmentSlot = 'weapon' | 'armor' | 'boots';

export interface EquipmentItem {
  id: string;
  name: string;
  slot: EquipmentSlot;
  ownerHeroId?: HeroId; // 專屬武器角色限定（未指定代表全隊通用防具／雲履）
  weaponTypeLabel?: string; // 如「劍」「巨斧」「靈扇」
  tier: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  recommendedLevel: number;
  price: number;
  hpBonus: number;
  atkBonus: number;
  magBonus: number;
  defBonus: number;
  spdBonus: number;
  rarityLabel: string;
  rarityColor: string;
  description: string;
}

export interface HeroEquipment {
  weaponId: string | null;
  armorId: string | null;
  bootsId: string | null;
}

export interface PartyMember {
  id: HeroId;
  name: string;
  title: string;
  level: number;
  exp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  mag: number;
  def: number;
  spd: number;
  growth: HeroGrowth;
  skills: SkillDef[];
  equipment: HeroEquipment;
}

export interface LevelUpRecord {
  heroId: HeroId;
  name: string;
  oldLevel: number;
  newLevel: number;
  hpGain: number;
  mpGain: number;
  atkGain: number;
  magGain: number;
  defGain: number;
  spdGain: number;
  learnedSkills: string[];
}

export type EnemySpriteKey =
  | 'slime'
  | 'boar'
  | 'lantern'
  | 'bamboo'
  | 'boss_south'
  | 'boss_central'
  | 'boss_gatekeeper'
  | 'boss_demon_lord';

export interface EnemyTemplate {
  id: string;
  name: string;
  region: RegionId;
  level: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  expReward: number;
  goldReward: number;
  spriteKey: EnemySpriteKey;
  flavorText: string;
  isBoss?: boolean;
}

export interface BossEncounterDef {
  id: BossId;
  title: string;
  locationName: string;
  preBattleLines: Array<{ speaker: string; text: string }>;
  enemies: EnemyTemplate[];
}

export interface BattleResult {
  outcome: 'VICTORY' | 'ESCAPED' | 'DEFEAT';
  updatedParty: PartyMember[];
  expGained: number;
  goldGained: number;
  levelUps: LevelUpRecord[];
  bossId?: BossId;
}

export interface DialogMessage {
  title: string;
  body: string;
  tone?: 'info' | 'warning' | 'town';
}

export type IslandPuzzleId =
  | 'green_spring'
  | 'green_lighthouse'
  | 'lanyu_boat'
  | 'lanyu_flyingfish'
  | 'spratly_compass'
  | 'spratly_coral';

export type KeyItemId =
  | 'chest_key'
  | 'tinder'
  | 'branch'
  | 'saltpeter'
  | 'dynamite'
  | 'timber'
  | 'ship'
  | 'secret_manual'
  | 'green_spring_jade'
  | 'green_lighthouse_star'
  | 'lanyu_boat_charm'
  | 'lanyu_fish_pearl'
  | 'kenting_sachet'
  | 'kenting_chart'
  | 'kenting_coral'
  | 'spratly_compass_relic'
  | 'spratly_coral_orb'
  | 'tsmc_wafer_jade';

export interface QuestProgress {
  ch1SageMet: boolean; // 第一章：山洞遇見仙人並獲得秘技
  ch2ElderSaved: boolean; // 第二章：搭救受傷老人獲得寶箱鑰匙
  ch2ChestOpened: boolean; // 第二章：用鑰匙開啟古寶箱獲得新能力
  ch3TimberGathered: boolean; // 第三章：上山伐木取得神山巨檜木
  ch3ShipBuilt: boolean; // 第三章：打造渡海帆船，開放出海前往離島
  ch3ManualObtained: boolean; // 第三章：登陸蓬壺秘島取得兵法秘書（習得「詐敗誘敵計」）
  ch3TunnelBlasted: boolean; // 第三章：合成炸藥並炸開山洞開通隧道
  ch4AltarAwakened: boolean; // 第四章：太北靈壇覺醒終極同心秘技
  greenSpringSolved?: boolean; // 律島解謎一：昭日溫泉潮汐陣
  greenLighthouseSolved?: boolean; // 律島解謎二：白色燈塔自由密碼碑
  lanyuBoatSolved?: boolean; // 藍羽島解謎一：達悟拼板舟船眼九宮格
  lanyuFishSolved?: boolean; // 藍羽島解謎二：飛魚季部落智慧考驗
  kentingStreetVisited?: boolean; // 肯丁遊歷一：肯丁大街夜市
  kentingBeachVisited?: boolean; // 肯丁遊歷二：南灣夕照衝浪
  kentingLighthouseVisited?: boolean; // 肯丁遊歷三：峨鸞鼻燈塔觀海
  spratlyCompassSolved?: boolean; // 嵐沙群島解謎一：泰平島星海羅盤陣
  spratlyCoralSolved?: boolean; // 嵐沙群島解謎二：中洲礁珊瑚潮汐數陣
  hsinchuTsmcVisited?: boolean; // 星竹奇遇：護國神山・台極殿參訪開光
}

export interface SavedGameState {
  version: number;
  chapter: ChapterNumber;
  unlockedGates: string[];
  hasCapitalPass: boolean;
  hasSpiritCompanion: boolean;
  hasClearedGame: boolean;
  totalWins: number;
  gold: number;
  keyItems: KeyItemId[];
  quests: QuestProgress;
  party: PartyMember[];
  playerPos: { x: number; y: number };
  direction: Direction;
}
