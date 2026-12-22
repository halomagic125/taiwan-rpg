/**
 * 《台灣奇譚：神博羊劍俠傳》璃月風中式民樂交響配樂與音效引擎（Web Audio API）
 * - 風格：中式五聲音階民樂 × 西方管弦交響（宛如璃月港、絕雲間與《疾如猛火》戰鬥名曲）
 * - 樂器音色：
 *   1. 古箏（Guzheng）：清脆撥弦泛音＋流水琶音＋五聲滑音掃弦（Glissando）
 *   2. 竹笛（Dizi）：空靈氣息＋倚音滑音＋柔美抖音（Vibrato）
 *   3. 二胡（Erhu）：深情木腔共振＋圓滑拉弦＋情感抖音
 *   4. 琵琶（Pipa）：俐落輪指顆粒節奏（戰鬥與市集專屬！）
 *   5. 西洋管弦（Warm Strings & Cello）：宏大寬廣交響和聲鋪底＋山谷殘響（Convolver Reverb）
 *   6. 中國堂鼓／戰鼓／梆子／古鐘（Tanggu / Woodblock / Chime）
 */

export type BgmTrackId =
  | 'TITLE'
  | 'WORLD'
  | 'TOWN'
  | 'BATTLE'
  | 'BOSS'
  | 'STORY'
  | 'VICTORY';

export type SfxId =
  | 'click'
  | 'encounter'
  | 'attack'
  | 'skill'
  | 'ultimate'
  | 'heal'
  | 'victory'
  | 'levelup'
  | 'heroJoin'
  | 'coin';

export const BGM_TRACK_NAMES: Record<BgmTrackId, string> = {
  TITLE: '雲海御山・璃月風華',
  WORLD: '輕舟碧水・山巒行',
  TOWN: '千燈港市・萬家煙火',
  BATTLE: '疾如猛火・御劍破陣',
  BOSS: '群嶽震怒・萬法歸一',
  STORY: '絕雲仙蹤・古韻長存',
  VICTORY: '海燈盛景・寶島昇平',
};

const STORAGE_KEY_AUDIO = 'taiwan_rpg_audio_pref_v1';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface LiyueTrackScore {
  bpm: number;
  stepsPerBeat: number; // 2 = 八分音符
  length: number;
  leadTone: 'dizi' | 'erhu' | 'duet';
  pluckTone: 'guzheng' | 'pipa';
  lead: Array<number | null>; // 竹笛／二胡抒情主旋律
  pluck: Array<number | null>; // 古箏流水琶音／琵琶急奏
  pad: Array<number[] | null>; // 西洋交響暖弦樂和聲（每小節或半小節鋪底）
  bass: Array<number | null>; // 大提琴低音線
  perc: Array<string | null>; // T=堂鼓重擊, t=輕鼓, W=梆子木魚, B=古鐘泛音, F=急鼓連擊
  glissSteps?: Array<{ step: number; notes: number[] }>; // 古箏華彩刮奏點
}

// 優雅交響弦樂五聲／掛留和弦（璃月標誌性的空靈大九、掛二、五聲和聲！）
const D_SUS2 = [50, 57, 64, 66];
const D_MAJ9 = [50, 57, 62, 66, 69];
const G_MAJ9 = [43, 50, 59, 62, 66];
const G_SUS2 = [43, 50, 57, 59];
const A_SUS4 = [45, 52, 57, 62];
const B_MIN7 = [47, 54, 59, 62];
const E_MIN7 = [40, 47, 55, 59];
const E_MIN9 = [40, 47, 55, 59, 66];
const C_MAJ9 = [48, 55, 62, 64];
const F_MAJ7 = [41, 48, 57, 60];
const A_MIN7 = [45, 52, 60, 64];
const D_MIN9 = [50, 57, 64, 65];
const Bb_MAJ7 = [46, 53, 62, 65];
const C_SUS2 = [48, 55, 62, 67];

const TRACKS: Record<BgmTrackId, LiyueTrackScore> = {
  // 1. 封面與序章《雲海御山・璃月風華》84 BPM（D 宮五聲交響，氣勢遼闊唯美！）
  TITLE: {
    bpm: 84,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'duet',
    pluckTone: 'guzheng',
    lead: [
      74, null, 76, 78, 81, null, null, 78,
      76, null, 74, null, 71, null, null, null,
      69, null, 71, 74, 76, null, 78, null,
      81, null, null, 78, 76, null, null, null,
      86, null, 83, 81, 78, null, 81, null,
      76, null, 74, 71, 74, null, null, null,
      71, null, 74, 76, 81, null, 78, 76,
      74, null, null, null, null, null, null, null,
    ],
    pluck: [
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 62, 66, 71, 66, 62, 59, 62,
      55, 59, 62, 67, 69, 67, 62, 59,
      57, 62, 64, 69, 64, 62, 57, 64,
      62, 66, 69, 74, 78, 74, 69, 66,
      59, 62, 66, 71, 66, 62, 59, 66,
      55, 59, 62, 69, 57, 61, 64, 69,
      62, 66, 69, 74, 78, 81, 74, null,
    ],
    pad: [
      D_MAJ9, null, null, null, null, null, null, null,
      B_MIN7, null, null, null, null, null, null, null,
      G_MAJ9, null, null, null, null, null, null, null,
      A_SUS4, null, null, null, null, null, null, null,
      D_SUS2, null, null, null, null, null, null, null,
      B_MIN7, null, null, null, null, null, null, null,
      G_MAJ9, null, null, null, A_SUS4, null, null, null,
      D_MAJ9, null, null, null, null, null, null, null,
    ],
    bass: [
      38, null, null, null, 45, null, null, null,
      47, null, null, null, 42, null, null, null,
      43, null, null, null, 50, null, null, null,
      45, null, null, null, 45, null, 43, null,
      38, null, null, null, 45, null, null, null,
      47, null, null, null, 42, null, null, null,
      43, null, null, null, 45, null, null, null,
      38, null, null, null, null, null, null, null,
    ],
    perc: [
      'B', null, null, null, null, null, null, null,
      null, null, null, null, 't', null, null, null,
      'T', null, null, null, null, null, null, null,
      null, null, null, null, 't', null, 'W', null,
      'B', null, null, null, 't', null, null, null,
      null, null, null, null, 't', null, null, null,
      'T', null, null, null, 'T', null, 't', null,
      'B', null, null, null, null, null, null, null,
    ],
    glissSteps: [
      { step: 0, notes: [62, 64, 66, 69, 71, 74] },
      { step: 32, notes: [69, 71, 74, 76, 78, 81] },
    ],
  },

  // 2. 台灣大地圖《輕舟碧水・山巒行》92 BPM（G 宮五聲：古箏流水＋清幽竹笛，猶如漫步璃月碧水原！）
  WORLD: {
    bpm: 92,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'dizi',
    pluckTone: 'guzheng',
    lead: [
      79, null, 81, 83, 86, null, 83, null,
      81, null, 79, 76, 79, null, null, null,
      74, null, 76, 79, 81, null, 79, 76,
      74, null, null, null, null, null, null, null,
      83, null, 86, 88, 86, null, 83, 81,
      79, null, 76, 74, 76, null, 79, null,
      81, null, 79, 76, 74, null, 76, 79,
      79, null, null, null, null, null, null, null,
    ],
    pluck: [
      55, 59, 62, 67, 71, 67, 62, 59,
      52, 55, 59, 64, 67, 64, 59, 55,
      48, 52, 55, 60, 62, 60, 55, 52,
      50, 55, 57, 62, 66, 62, 57, 50,
      55, 59, 62, 67, 71, 74, 71, 67,
      52, 55, 59, 64, 67, 64, 59, 55,
      48, 52, 55, 62, 50, 54, 57, 62,
      55, 59, 62, 67, 71, 67, 62, null,
    ],
    pad: [
      G_MAJ9, null, null, null, null, null, null, null,
      E_MIN7, null, null, null, null, null, null, null,
      C_MAJ9, null, null, null, null, null, null, null,
      D_SUS2, null, null, null, null, null, null, null,
      G_SUS2, null, null, null, null, null, null, null,
      E_MIN9, null, null, null, null, null, null, null,
      C_MAJ9, null, null, null, D_SUS2, null, null, null,
      G_MAJ9, null, null, null, null, null, null, null,
    ],
    bass: [
      43, null, null, null, 50, null, null, null,
      40, null, null, null, 47, null, null, null,
      48, null, null, null, 43, null, null, null,
      38, null, null, null, 45, null, null, null,
      43, null, null, null, 50, null, null, null,
      40, null, null, null, 47, null, null, null,
      48, null, null, null, 50, null, null, null,
      43, null, null, null, null, null, null, null,
    ],
    perc: [
      'B', null, null, null, null, null, 'W', null,
      null, null, null, null, 't', null, null, null,
      null, null, null, null, null, null, 'W', null,
      null, null, null, null, 't', null, null, null,
      'B', null, null, null, null, null, 'W', null,
      null, null, null, null, 't', null, null, null,
      null, null, 'W', null, 't', null, null, null,
      'B', null, null, null, null, null, null, null,
    ],
    glissSteps: [
      { step: 16, notes: [60, 62, 64, 67, 69, 72] },
      { step: 48, notes: [67, 69, 71, 74, 76, 79] },
    ],
  },

  // 3. 城鎮市集《千燈港市・萬家煙火》98 BPM（C 宮五聲：琵琶清脆節奏＋溫潤二胡，猶如璃月港緋雲坡！）
  TOWN: {
    bpm: 98,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'erhu',
    pluckTone: 'pipa',
    lead: [
      72, null, 74, 76, 79, null, 76, 74,
      72, null, 69, null, 67, null, null, null,
      76, null, 79, 81, 79, null, 76, null,
      74, null, null, 72, 74, null, null, null,
      84, null, 81, 79, 76, null, 79, null,
      74, null, 72, 69, 72, null, null, null,
      69, null, 72, 74, 76, null, 79, 74,
      72, null, null, null, null, null, null, null,
    ],
    pluck: [
      60, null, 64, 67, 60, 67, 64, null,
      57, null, 60, 64, 57, 64, 60, null,
      53, null, 57, 60, 64, 60, 57, null,
      55, null, 59, 62, 67, 62, 59, 62,
      60, null, 64, 67, 72, 67, 64, null,
      57, null, 60, 64, 69, 64, 60, null,
      53, 57, 60, null, 55, 59, 62, 67,
      60, 64, 67, 72, 67, null, null, null,
    ],
    pad: [
      C_MAJ9, null, null, null, null, null, null, null,
      A_MIN7, null, null, null, null, null, null, null,
      F_MAJ7, null, null, null, null, null, null, null,
      G_SUS2, null, null, null, null, null, null, null,
      C_SUS2, null, null, null, null, null, null, null,
      A_MIN7, null, null, null, null, null, null, null,
      F_MAJ7, null, null, null, G_SUS2, null, null, null,
      C_MAJ9, null, null, null, null, null, null, null,
    ],
    bass: [
      48, null, null, null, 43, null, null, null,
      45, null, null, null, 40, null, null, null,
      41, null, null, null, 48, null, null, null,
      43, null, null, null, 43, null, 47, null,
      48, null, null, null, 43, null, null, null,
      45, null, null, null, 40, null, null, null,
      41, null, null, null, 43, null, null, null,
      48, null, null, null, null, null, null, null,
    ],
    perc: [
      't', null, 'W', null, 't', null, 'W', null,
      't', null, 'W', null, 't', null, 'W', 'W',
      't', null, 'W', null, 't', null, 'W', null,
      't', null, 'W', null, 't', 'W', 't', null,
      't', null, 'W', null, 't', null, 'W', null,
      't', null, 'W', null, 't', null, 'W', 'W',
      't', null, 'W', null, 'T', null, 'W', null,
      'B', null, null, null, null, null, null, null,
    ],
    glissSteps: [{ step: 32, notes: [60, 62, 64, 67, 69, 72] }],
  },

  // 4. 野外激戰《疾如猛火・御劍破陣》138 BPM（E 羽五聲：琵琶疾風急奏＋二胡竹笛對飆＋堂鼓戰鼓！）
  BATTLE: {
    bpm: 138,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'duet',
    pluckTone: 'pipa',
    lead: [
      76, null, 79, 81, 83, null, 81, 79,
      76, 79, 76, 74, 71, null, null, null,
      74, null, 76, 79, 81, null, 79, 76,
      74, 76, 74, 71, 76, null, null, null,
      88, null, 86, 83, 81, null, 83, 86,
      83, 81, 79, 76, 79, null, null, null,
      81, null, 83, 86, 88, null, 86, 83,
      81, null, 79, 76, 76, null, null, null,
    ],
    pluck: [
      64, 64, 67, 64, 71, 64, 67, 71,
      64, 64, 67, 64, 62, 64, 67, 62,
      60, 60, 64, 60, 67, 60, 64, 67,
      62, 62, 66, 62, 69, 66, 62, 66,
      64, 67, 71, 76, 71, 67, 64, 67,
      60, 64, 67, 72, 67, 64, 60, 64,
      57, 60, 64, 69, 59, 62, 66, 71,
      64, 67, 71, 76, 71, 67, 64, 71,
    ],
    pad: [
      E_MIN9, null, null, null, null, null, null, null,
      E_MIN7, null, null, null, null, null, null, null,
      C_MAJ9, null, null, null, null, null, null, null,
      D_SUS2, null, null, null, null, null, null, null,
      E_MIN9, null, null, null, null, null, null, null,
      C_MAJ9, null, null, null, null, null, null, null,
      A_MIN7, null, null, null, B_MIN7, null, null, null,
      E_MIN9, null, null, null, null, null, null, null,
    ],
    bass: [
      40, null, 40, 47, 40, null, 43, 47,
      40, null, 40, 47, 38, null, 40, 43,
      48, null, 48, 55, 48, null, 52, 55,
      50, null, 50, 57, 50, null, 47, 45,
      40, null, 40, 47, 40, null, 43, 47,
      48, null, 48, 55, 48, null, 45, 43,
      45, null, 45, 52, 47, null, 47, 54,
      40, null, 40, 47, 40, 43, 47, 52,
    ],
    perc: [
      'T', null, 'W', 't', 'T', 't', 'W', null,
      'T', null, 'W', 't', 'T', 'W', 'F', null,
      'T', null, 'W', 't', 'T', 't', 'W', null,
      'T', null, 'W', 't', 'T', 't', 'F', 'W',
      'T', 't', 'W', 't', 'T', 't', 'W', 't',
      'T', null, 'W', 't', 'T', 'W', 'F', null,
      'T', null, 'T', 'W', 'T', 't', 'F', 'F',
      'T', 'B', 'W', 't', 'T', 't', 'F', null,
    ],
    glissSteps: [{ step: 32, notes: [64, 67, 69, 71, 74, 76] }],
  },

  // 5. 關主＆魔王決戰《群嶽震怒・萬法歸一》148 BPM（D 商／小調史詩交響＋狂暴戰鼓＋悲壯二胡！）
  BOSS: {
    bpm: 148,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'erhu',
    pluckTone: 'pipa',
    lead: [
      74, null, 74, 76, 77, null, 81, null,
      79, 77, 76, 74, 76, null, null, null,
      81, null, 81, 84, 86, null, 84, 81,
      79, null, 77, 76, 74, null, null, null,
      86, null, 84, 81, 82, null, 81, 79,
      77, null, 79, 81, 76, null, null, null,
      74, 76, 77, 79, 81, null, 84, 86,
      86, null, 84, 81, 86, null, null, null,
    ],
    pluck: [
      62, 62, 65, 62, 69, 62, 65, 69,
      60, 60, 64, 60, 67, 60, 64, 67,
      58, 58, 62, 58, 65, 58, 62, 65,
      57, 61, 64, 69, 64, 61, 57, 64,
      62, 65, 69, 74, 69, 65, 62, 65,
      58, 62, 65, 70, 60, 64, 67, 72,
      58, 62, 65, 70, 57, 61, 64, 69,
      62, 65, 69, 74, 69, 65, 62, 69,
    ],
    pad: [
      D_MIN9, null, null, null, null, null, null, null,
      C_SUS2, null, null, null, null, null, null, null,
      Bb_MAJ7, null, null, null, null, null, null, null,
      A_SUS4, null, null, null, null, null, null, null,
      D_MIN9, null, null, null, null, null, null, null,
      Bb_MAJ7, null, null, null, C_SUS2, null, null, null,
      Bb_MAJ7, null, null, null, A_SUS4, null, null, null,
      D_MIN9, null, null, null, null, null, null, null,
    ],
    bass: [
      38, 38, 45, 38, 38, 38, 50, 45,
      36, 36, 43, 36, 36, 36, 48, 43,
      34, 34, 41, 34, 34, 34, 46, 41,
      33, 33, 40, 33, 33, 37, 40, 45,
      38, 38, 45, 38, 38, 38, 50, 45,
      34, 34, 41, 34, 36, 36, 43, 36,
      34, 34, 46, 41, 33, 33, 45, 40,
      38, 38, 45, 50, 38, 41, 45, 50,
    ],
    perc: [
      'T', 't', 'T', 'W', 'T', 't', 'F', 'W',
      'T', 't', 'T', 'W', 'T', 'F', 'T', 'W',
      'T', 't', 'T', 'W', 'T', 't', 'F', 'W',
      'T', 'T', 'F', 'F', 'T', 'B', 'F', 'F',
      'T', 't', 'T', 'W', 'T', 't', 'F', 'W',
      'T', 't', 'T', 'W', 'T', 't', 'F', 'W',
      'T', 'T', 'W', 'T', 'T', 'F', 'F', 'F',
      'T', 'B', 'T', 't', 'T', 'F', 'F', 'B',
    ],
    glissSteps: [
      { step: 0, notes: [62, 64, 65, 69, 72, 74] },
      { step: 32, notes: [69, 72, 74, 76, 77, 81] },
    ],
  },

  // 6. 奇遇解謎與仙境《絕雲仙蹤・古韻長存》74 BPM（空靈仙境古箏泛音＋清越竹笛＋古鐘回響！）
  STORY: {
    bpm: 74,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'dizi',
    pluckTone: 'guzheng',
    lead: [
      76, null, null, 79, 81, null, null, null,
      79, null, 76, 72, 74, null, null, null,
      72, null, 74, 76, 79, null, 76, null,
      72, null, null, null, null, null, null, null,
      81, null, null, 84, 86, null, 84, 81,
      79, null, 76, null, 74, null, null, null,
      76, null, 74, 72, 69, null, 72, 74,
      76, null, null, null, null, null, null, null,
    ],
    pluck: [
      57, null, 64, null, 69, null, 72, null,
      55, null, 62, null, 67, null, 71, null,
      53, null, 60, null, 64, null, 69, null,
      52, null, 59, null, 64, null, 67, null,
      57, null, 64, 69, 72, null, 76, null,
      55, null, 62, 67, 71, null, 74, null,
      53, null, 60, 64, 55, null, 62, 67,
      57, null, 64, 69, 76, null, null, null,
    ],
    pad: [
      A_MIN7, null, null, null, null, null, null, null,
      G_SUS2, null, null, null, null, null, null, null,
      F_MAJ7, null, null, null, null, null, null, null,
      E_MIN7, null, null, null, null, null, null, null,
      A_MIN7, null, null, null, null, null, null, null,
      G_MAJ9, null, null, null, null, null, null, null,
      F_MAJ7, null, null, null, G_SUS2, null, null, null,
      A_MIN7, null, null, null, null, null, null, null,
    ],
    bass: [
      45, null, null, null, null, null, null, null,
      43, null, null, null, null, null, null, null,
      41, null, null, null, null, null, null, null,
      40, null, null, null, null, null, null, null,
      45, null, null, null, null, null, null, null,
      43, null, null, null, null, null, null, null,
      41, null, null, null, 43, null, null, null,
      45, null, null, null, null, null, null, null,
    ],
    perc: [
      'B', null, null, null, null, null, null, null,
      null, null, null, null, null, null, null, null,
      'B', null, null, null, null, null, null, null,
      null, null, null, null, null, null, null, null,
      'B', null, null, null, null, null, null, null,
      null, null, null, null, null, null, null, null,
      'B', null, null, null, null, null, null, null,
      'B', null, null, null, null, null, null, null,
    ],
    glissSteps: [
      { step: 0, notes: [64, 67, 69, 72, 74, 76] },
      { step: 32, notes: [69, 72, 74, 76, 79, 81] },
    ],
  },

  // 7. 通關海燈慶典《海燈盛景・寶島昇平》108 BPM（D 宮五聲大合奏：輝煌歡騰海燈節盛典！）
  VICTORY: {
    bpm: 108,
    stepsPerBeat: 2,
    length: 64,
    leadTone: 'duet',
    pluckTone: 'guzheng',
    lead: [
      74, null, 78, 81, 86, null, 83, 81,
      78, null, 81, null, 76, null, null, null,
      74, null, 76, 78, 81, null, 83, 86,
      88, null, 86, 83, 81, null, null, null,
      86, null, 88, 90, 86, null, 83, 81,
      78, null, 81, 83, 81, null, null, null,
      78, null, 81, 83, 86, null, 88, 86,
      86, null, null, null, null, null, null, null,
    ],
    pluck: [
      62, 66, 69, 74, 78, 74, 69, 66,
      59, 62, 66, 71, 74, 71, 66, 62,
      55, 59, 62, 67, 71, 67, 62, 59,
      57, 61, 64, 69, 73, 69, 64, 61,
      62, 66, 69, 74, 78, 81, 78, 74,
      55, 59, 62, 67, 71, 74, 71, 67,
      57, 61, 64, 69, 57, 64, 69, 76,
      62, 66, 69, 74, 78, 81, 86, null,
    ],
    pad: [
      D_MAJ9, null, null, null, null, null, null, null,
      B_MIN7, null, null, null, null, null, null, null,
      G_MAJ9, null, null, null, null, null, null, null,
      A_SUS4, null, null, null, null, null, null, null,
      D_MAJ9, null, null, null, null, null, null, null,
      G_MAJ9, null, null, null, null, null, null, null,
      A_SUS4, null, null, null, A_SUS4, null, null, null,
      D_MAJ9, null, null, null, null, null, null, null,
    ],
    bass: [
      38, null, 45, null, 38, null, 45, null,
      47, null, 42, null, 47, null, 42, null,
      43, null, 50, null, 43, null, 50, null,
      45, null, 52, null, 45, null, 49, null,
      38, null, 45, null, 38, null, 45, null,
      43, null, 50, null, 43, null, 50, null,
      45, null, 52, null, 45, null, 49, null,
      38, null, 45, 50, 38, null, null, null,
    ],
    perc: [
      'B', null, 'W', null, 'T', null, 'W', null,
      't', null, 'W', null, 'T', null, 'W', 't',
      'T', null, 'W', null, 'T', null, 'W', null,
      't', null, 'W', null, 'T', 't', 'F', null,
      'B', null, 'W', null, 'T', null, 'W', null,
      'T', null, 'W', null, 'T', null, 'W', 't',
      'T', null, 'T', null, 'T', 't', 'F', null,
      'B', 'T', null, null, null, null, null, null,
    ],
    glissSteps: [
      { step: 0, notes: [62, 64, 66, 69, 71, 74, 76, 78] },
      { step: 32, notes: [69, 71, 74, 76, 78, 81, 83, 86] },
    ],
  },
};

export interface AudioStateSnapshot {
  muted: boolean;
  volume: number;
  currentTrack: BgmTrackId;
  unlocked: boolean;
}

class LiyueMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private volume = 0.72;
  private currentTrack: BgmTrackId = 'TITLE';
  private unlocked = false;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private listeners = new Set<(snap: AudioStateSnapshot) => void>();

  constructor() {
    this.loadPreference();
    if (typeof window !== 'undefined') {
      const unlockHandler = () => {
        this.unlock();
      };
      // 在 iframe（如 itch.io）與各瀏覽器中，必須監聽完整使用者手勢並開啟 capture: true，
      // 避免 stopPropagation() 或 pointerdown 尚未取得 user activation 導致音訊無法啟動
      const events: Array<keyof WindowEventMap> = [
        'pointerdown',
        'pointerup',
        'mousedown',
        'mouseup',
        'click',
        'touchstart',
        'touchend',
        'keydown',
      ];
      for (const evt of events) {
        window.addEventListener(evt, unlockHandler, { capture: true, passive: true });
      }
      window.addEventListener(
        'focus',
        () => {
          if (this.ctx && !this.muted && this.ctx.state !== 'running') {
            this.unlock();
          }
        },
        { passive: true }
      );
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && this.ctx && !this.muted) {
            this.unlock();
          }
        });
      }
    }
  }

  private loadPreference() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_AUDIO);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { muted?: boolean; volume?: number };
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1) {
        this.volume = parsed.volume;
      }
    } catch {
      // ignore storage errors
    }
  }

  private savePreference() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_AUDIO,
        JSON.stringify({ muted: this.muted, volume: this.volume })
      );
    } catch {
      // ignore
    }
  }

  public getSnapshot(): AudioStateSnapshot {
    return {
      muted: this.muted,
      volume: this.volume,
      currentTrack: this.currentTrack,
      unlocked: this.unlocked,
    };
  }

  public subscribe(fn: (snap: AudioStateSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private createImpulseResponse(ctx: AudioContext, durationSec = 2.1, decay = 2.4): AudioBuffer {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * durationSec);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // 模擬璃月山谷音樂廳的自然溫暖殘響（微濾高頻衰減）
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        channel[i] = white * env * (ch === 0 ? 0.85 : 0.88);
      }
    }
    return buf;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.22;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.volume;

    const bgm = ctx.createGain();
    bgm.gain.value = 0.92;

    // 璃月山谷音樂廳立體殘響匯流排（Convolver Reverb，加安全保護避免部分環境失敗）
    let reverbSend: GainNode | null = null;
    try {
      const convolver = ctx.createConvolver();
      convolver.buffer = this.createImpulseResponse(ctx, 2.2, 2.5);
      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 3400;
      const send = ctx.createGain();
      send.gain.value = 0.36;

      send.connect(convolver);
      convolver.connect(reverbFilter);
      reverbFilter.connect(bgm);
      reverbSend = send;
    } catch {
      reverbSend = null;
    }

    const sfx = ctx.createGain();
    sfx.gain.value = 0.96;

    bgm.connect(compressor);
    sfx.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);

    // 預建白噪音緩衝（供竹笛氣音、古箏指觸、鼓聲與音效共用）
    const bufLen = Math.floor(ctx.sampleRate * 0.5);
    const noise = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = noise.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = Math.random() * 2 - 1;
    }

    this.ctx = ctx;
    this.masterGain = master;
    this.bgmGain = bgm;
    this.reverbSend = reverbSend;
    this.sfxGain = sfx;
    this.noiseBuffer = noise;

    // 監聽 AudioContext 狀態切換（iframe 獲得焦點／解鎖成功時立即同步並啟動排程）
    ctx.addEventListener('statechange', () => {
      const running = ctx.state === 'running';
      if (running) {
        this.unlocked = true;
        this.applyMasterVolume();
        this.startSchedulerIfNeeded();
        if (this.nextStepTime < ctx.currentTime - 0.1 || this.nextStepTime > ctx.currentTime + 2) {
          this.nextStepTime = ctx.currentTime + 0.04;
        }
        this.scheduleLookahead();
      } else {
        this.unlocked = false;
      }
      this.emit();
    });

    return ctx;
  }

  /** 播放 1 sample 無聲緩衝以強制喚醒 iOS / Safari / iframe 的 Web Audio 管線 */
  private primeSilentBuffer(ctx: AudioContext) {
    try {
      const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.primeSilentBuffer(ctx);

    if (ctx.state === 'running') {
      const changed = !this.unlocked;
      this.unlocked = true;
      this.applyMasterVolume();
      this.startSchedulerIfNeeded();
      this.scheduleLookahead();
      if (changed) this.emit();
      return;
    }

    // suspended 或 interrupted（Safari/iOS）時持續嘗試 resume
    try {
      void ctx
        .resume()
        .then(() => {
          const isRunning = ctx.state === 'running';
          this.unlocked = isRunning;
          if (isRunning) {
            this.applyMasterVolume();
            this.nextStepTime = ctx.currentTime + 0.04;
            this.startSchedulerIfNeeded();
            this.scheduleLookahead();
          }
          this.emit();
        })
        .catch(() => {
          // 下一次使用者點擊會再自動重試
        });
    } catch {
      // ignore
    }
  }

  /** 明確開啟聲音並解鎖（不會把剛解鎖的聲音誤按成靜音） */
  public enableAudio() {
    this.muted = false;
    this.savePreference();
    this.unlock();
    this.applyMasterVolume();
    this.emit();
  }

  public setTrack(track: BgmTrackId) {
    if (this.currentTrack === track) return;
    this.currentTrack = track;
    this.stepIndex = 0;
    if (this.ctx && this.ctx.state === 'running') {
      this.nextStepTime = this.ctx.currentTime + 0.06;
      this.startSchedulerIfNeeded();
      this.scheduleLookahead();
    }
    this.emit();
  }

  public toggleMute() {
    // 若音訊尚未解鎖且原本未靜音，玩家點擊喇叭按鈕的意圖是「開啟聲音」，先解鎖而非誤切成靜音！
    if (!this.unlocked && !this.muted) {
      this.enableAudio();
      return;
    }
    this.muted = !this.muted;
    this.savePreference();
    this.unlock();
    this.applyMasterVolume();
    this.emit();
  }

  public cycleVolume() {
    if (this.muted) {
      this.muted = false;
      this.volume = 0.72;
    } else if (this.volume >= 0.85) {
      this.volume = 0.42;
    } else if (this.volume >= 0.55) {
      this.volume = 0.95;
    } else {
      this.volume = 0.72;
    }
    this.savePreference();
    this.unlock();
    this.applyMasterVolume();
    this.emit();
  }

  private applyMasterVolume() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.muted ? 0 : this.volume;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    if (this.ctx.state === 'running') {
      this.masterGain.gain.setTargetAtTime(target, now, 0.03);
    } else {
      this.masterGain.gain.setValueAtTime(target, now);
    }
  }

  private startSchedulerIfNeeded() {
    if (this.schedulerTimer !== null || !this.ctx) return;
    this.nextStepTime = this.ctx.currentTime + 0.04;
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleLookahead();
    }, 38);
  }

  private scheduleLookahead() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    // 防止分頁切換或延遲解鎖後 nextStepTime 嚴重落後，避免一次補播過多音符或卡死
    if (this.nextStepTime < now - 0.12 || this.nextStepTime > now + 2.0) {
      this.nextStepTime = now + 0.04;
    }
    const lookaheadSec = 0.19;
    let guard = 0;
    while (this.nextStepTime < now + lookaheadSec && guard < 8) {
      try {
        this.scheduleStep(this.stepIndex, this.nextStepTime);
      } catch {
        // 單一步驟保護，絕不中斷整體配樂排程
      }
      const track = TRACKS[this.currentTrack];
      const stepDur = 60 / track.bpm / track.stepsPerBeat;
      this.nextStepTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % track.length;
      guard++;
    }
  }

  private scheduleStep(step: number, time: number) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    const track = TRACKS[this.currentTrack];
    const stepDur = 60 / track.bpm / track.stepsPerBeat;

    // 1. 主旋律（竹笛 Dizi / 二胡 Erhu / 雙樂器交替對唱）
    const leadMidi = track.lead[step];
    if (leadMidi !== null && leadMidi !== undefined) {
      let holdSteps = 1;
      for (let k = 1; k <= 6; k++) {
        if (track.lead[(step + k) % track.length] === null) holdSteps++;
        else break;
      }
      const noteDur = stepDur * Math.min(holdSteps, 5.2) * 0.96;
      const freq = midiToFreq(leadMidi);
      const isSecondHalf = step >= 32;
      if (track.leadTone === 'dizi' || (track.leadTone === 'duet' && !isSecondHalf)) {
        this.playDizi(freq, time, noteDur, 0.22);
      } else {
        this.playErhu(freq, time, noteDur, 0.2);
      }
      // 凱旋或封面後半段加上輕盈八度竹笛重奏，宛如交響樂團齊鳴！
      if (track.leadTone === 'duet' && isSecondHalf && (this.currentTrack === 'VICTORY' || this.currentTrack === 'TITLE')) {
        this.playDizi(freq, time, noteDur, 0.12);
      }
    }

    // 2. 古箏流水琶音／琵琶急奏
    const pluckMidi = track.pluck[step];
    if (pluckMidi !== null && pluckMidi !== undefined) {
      if (track.pluckTone === 'guzheng') {
        this.playGuzheng(midiToFreq(pluckMidi), time, Math.max(0.85, stepDur * 2.8), 0.16);
      } else {
        this.playPipa(midiToFreq(pluckMidi), time, stepDur * 1.15, 0.17);
      }
    }

    // 3. 古箏五聲華彩刮奏（Glissando）
    if (track.glissSteps) {
      for (const gliss of track.glissSteps) {
        if (gliss.step === step) {
          gliss.notes.forEach((m, idx) => {
            this.playGuzheng(midiToFreq(m), time + idx * 0.042, 1.35, 0.095);
          });
        }
      }
    }

    // 4. 西洋管弦暖弦樂和聲鋪底（Warm Orchestral Strings）
    const padNotes = track.pad[step];
    if (padNotes && padNotes.length > 0) {
      const padDur = stepDur * 7.8;
      this.playWarmStrings(padNotes, time, padDur, 0.078);
    }

    // 5. 大提琴低音線（Cello）
    const bassMidi = track.bass[step];
    if (bassMidi !== null && bassMidi !== undefined) {
      this.playCelloBass(midiToFreq(bassMidi), time, stepDur * 3.2, 0.18);
    }

    // 6. 中國傳統打擊樂（堂鼓、戰鼓、梆子木魚、古鐘）
    const p = track.perc[step];
    if (p === 'T') {
      this.playTanggu(time, 0.34, 118, 46);
    } else if (p === 't') {
      this.playTanggu(time, 0.17, 155, 72);
    } else if (p === 'W') {
      this.playWoodblock(time, 0.11);
    } else if (p === 'B') {
      this.playTempleBell(time, 0.12);
    } else if (p === 'F') {
      this.playTanggu(time, 0.22, 150, 62);
      this.playTanggu(time + stepDur * 0.5, 0.26, 132, 52);
    }
  }

  /* ==================== 璃月風民樂＋交響樂器物理合成 ==================== */

  /** 古箏（Guzheng）：清脆撥弦指觸＋泛音絲弦共鳴＋綿長山谷殘響 */
  private playGuzheng(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(7200, freq * 8.5), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.8), time + dur * 0.72);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(vol * 0.28, time + dur * 0.28);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    // 雙絲弦微失諧（營造天然古箏絲弦閃耀泛音）
    for (const [type, detune, mul] of [
      ['triangle', -3, 1],
      ['sawtooth', 4, 2],
    ] as const) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * mul, time);
      osc.detune.setValueAtTime(detune, time);
      g.gain.value = mul === 1 ? 0.78 : 0.22;
      osc.connect(g);
      g.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.04);
    }

    filter.connect(gain);
    gain.connect(this.bgmGain);
    if (this.reverbSend) gain.connect(this.reverbSend);
  }

  /** 琵琶（Pipa）：俐落木腔撥弦顆粒感（戰鬥疾奏與港市律動靈魂！） */
  private playPipa(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const body = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    body.type = 'bandpass';
    body.frequency.setValueAtTime(Math.min(4200, freq * 3.4), time);
    body.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 1.4), time + dur * 0.5);
    body.Q.value = 1.6;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(body);
    osc2.connect(body);
    body.connect(gain);
    gain.connect(this.bgmGain);
    if (this.reverbSend) gain.connect(this.reverbSend);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.03);
    osc2.stop(time + dur + 0.03);
  }

  /** 竹笛（Dizi）：空靈清越笛聲＋自然上滑倚音＋氣息聲＋柔美抖音 */
  private playDizi(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    harmonic.type = 'triangle';
    // 中式竹笛標誌性起音輕微上滑（Grace slide）
    osc.frequency.setValueAtTime(freq * 0.985, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.045);
    harmonic.frequency.setValueAtTime(freq * 2 * 0.985, time);
    harmonic.frequency.exponentialRampToValueAtTime(freq * 2, time + 0.045);

    // 延遲漸入的自然竹笛抖音（5.6 Hz）
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.6, time);
    lfoGain.gain.setValueAtTime(0, time);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.009, time + Math.min(0.24, dur * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(harmonic.frequency);

    const hGain = this.ctx.createGain();
    hGain.gain.value = 0.16;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3800, time);

    const attack = Math.min(0.08, dur * 0.2);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + attack);
    gain.gain.setValueAtTime(vol * 0.9, time + Math.max(attack, dur * 0.7));
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    if (this.reverbSend) gain.connect(this.reverbSend);

    // 細微竹笛吹孔氣息聲
    if (this.noiseBuffer) {
      const breath = this.ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      const bf = this.ctx.createBiquadFilter();
      bf.type = 'bandpass';
      bf.frequency.setValueAtTime(Math.min(4800, freq * 2.4), time);
      bf.Q.value = 3.2;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.0001, time);
      bg.gain.linearRampToValueAtTime(vol * 0.11, time + attack);
      bg.gain.exponentialRampToValueAtTime(0.0005, time + Math.min(0.26, dur));
      breath.connect(bf);
      bf.connect(bg);
      bg.connect(this.bgmGain);
      breath.start(time);
      breath.stop(time + Math.min(0.28, dur) + 0.02);
    }

    osc.start(time);
    harmonic.start(time);
    lfo.start(time);
    osc.stop(time + dur + 0.04);
    harmonic.stop(time + dur + 0.04);
    lfo.stop(time + dur + 0.04);
  }

  /** 二胡（Erhu）：深情拉弦木質共鳴腔＋飽滿情感抖音 */
  private playErhu(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const formant = this.ctx.createBiquadFilter();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.982, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.065);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.9, time);
    lfoGain.gain.setValueAtTime(0, time);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.013, time + Math.min(0.26, dur * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // 二胡蟒皮琴筒中頻共鳴峰（950 Hz 溫暖鼻音共鳴）
    formant.type = 'peaking';
    formant.frequency.setValueAtTime(980, time);
    formant.Q.value = 2.4;
    formant.gain.value = 7;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2450, time);

    const attack = Math.min(0.12, dur * 0.28);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + attack);
    gain.gain.setValueAtTime(vol * 0.88, time + Math.max(attack, dur * 0.72));
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(formant);
    formant.connect(lp);
    lp.connect(gain);
    gain.connect(this.bgmGain);
    if (this.reverbSend) gain.connect(this.reverbSend);

    osc.start(time);
    lfo.start(time);
    osc.stop(time + dur + 0.05);
    lfo.stop(time + dur + 0.05);
  }

  /** 西洋交響暖弦樂鋪底（Lush Orchestral Strings Pad） */
  private playWarmStrings(midis: number[], time: number, dur: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, time);

    const gain = this.ctx.createGain();
    const attack = Math.min(0.45, dur * 0.25);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + attack);
    gain.gain.setValueAtTime(vol * 0.85, time + Math.max(attack, dur * 0.72));
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    for (const midi of midis) {
      const freq = midiToFreq(midi);
      for (const detune of [-6, 6]) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(detune, time);
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 0.06);
      }
    }

    filter.connect(gain);
    gain.connect(this.bgmGain);
    if (this.reverbSend) gain.connect(this.reverbSend);
  }

  /** 渾厚交響大提琴低音（Cello） */
  private playCelloBass(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  /** 中國堂鼓／戰鼓（Tanggu Drum） */
  private playTanggu(time: number, vol: number, startFreq: number, endFreq: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.16);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

    osc.connect(gain);
    gain.connect(this.bgmGain);
    if (this.reverbSend) gain.connect(this.reverbSend);
    osc.start(time);
    osc.stop(time + 0.3);

    // 鼓皮擊打短瞬噪音
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(620, time);
      f.Q.value = 1.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.35, time);
      ng.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.bgmGain);
      src.start(time);
      src.stop(time + 0.08);
    }
  }

  /** 清脆梆子／木魚節拍（Woodblock） */
  private playWoodblock(time: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, time);
    osc.frequency.exponentialRampToValueAtTime(860, time + 0.045);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + 0.07);
  }

  /** 絕雲間古鐘／編鐘泛音（Temple Chime） */
  private playTempleBell(time: number, vol: number) {
    if (!this.ctx || !this.bgmGain) return;
    for (const [freq, ratio, dur] of [
      [587.33, 1, 2.2],
      [1174.66, 0.38, 1.4],
      [1760, 0.16, 0.9],
    ] as const) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol * ratio, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0006, time + dur);
      osc.connect(gain);
      gain.connect(this.bgmGain);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    }
  }

  /* ==================== 璃月仙俠古風遊戲音效（SFX） ==================== */

  public playSfx(id: SfxId) {
    if (this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out) return;
    if (ctx.state !== 'running') {
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running' && !this.muted) {
            this.playSfxInternal(id, ctx, out);
          }
        })
        .catch(() => {});
      return;
    }
    this.playSfxInternal(id, ctx, out);
  }

  private playSfxInternal(id: SfxId, ctx: AudioContext, out: GainNode) {

    const now = ctx.currentTime;

    const pluck = (freq: number, t: number, dur: number, vol: number, type: OscillatorType = 'triangle') => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(4200, t);
      filter.frequency.exponentialRampToValueAtTime(900, t + dur);
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(filter);
      filter.connect(g);
      g.connect(out);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    };

    const noiseSweep = (t: number, dur: number, startF: number, endF: number, vol: number) => {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(startF, t);
      f.frequency.exponentialRampToValueAtTime(endF, t + dur);
      f.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(out);
      src.start(t);
      src.stop(t + dur + 0.02);
    };

    switch (id) {
      case 'click':
        pluck(880, now, 0.14, 0.14, 'triangle');
        break;
      case 'coin':
        pluck(1174.66, now, 0.22, 0.16, 'triangle');
        pluck(1479.98, now + 0.065, 0.34, 0.18, 'sine');
        break;
      case 'encounter':
        // 急促戰鼓＋五聲古箏刮奏開戰！
        this.playTanggu(now, 0.36, 140, 48);
        [587, 659, 740, 880, 1175].forEach((f, i) => pluck(f, now + i * 0.048, 0.38, 0.15, 'triangle'));
        break;
      case 'attack':
        noiseSweep(now, 0.14, 3400, 620, 0.25);
        this.playTanggu(now + 0.03, 0.24, 190, 65);
        break;
      case 'skill':
        noiseSweep(now, 0.3, 1400, 4200, 0.2);
        [587, 740, 880, 1175, 1318].forEach((f, i) => pluck(f, now + i * 0.045, 0.45, 0.15, 'triangle'));
        break;
      case 'ultimate':
        // 40 級全畫面大招：古鐘宏鳴＋撼地巨鼓＋古箏萬弦齊鳴！
        this.playTempleBell(now, 0.22);
        this.playTanggu(now, 0.42, 110, 36);
        noiseSweep(now, 0.72, 480, 4200, 0.26);
        [440, 587, 659, 740, 880, 1175, 1480].forEach((f, i) =>
          pluck(f, now + 0.05 + i * 0.055, 0.85, 0.16, 'triangle')
        );
        break;
      case 'heal':
        [587, 659, 740, 880, 1175, 1480].forEach((f, i) =>
          pluck(f, now + i * 0.055, 0.55, 0.14, 'sine')
        );
        break;
      case 'victory':
        [587, 740, 880, 1175].forEach((f, i) =>
          pluck(f, now + i * 0.095, i === 3 ? 1.1 : 0.42, 0.18, 'triangle')
        );
        this.playTempleBell(now + 0.3, 0.16);
        break;
      case 'levelup':
        [587, 659, 740, 880, 1175, 1318, 1480].forEach((f, i) =>
          pluck(f, now + i * 0.06, 0.65, 0.15, 'triangle')
        );
        break;
      case 'heroJoin':
        this.playTempleBell(now, 0.2);
        this.playTanggu(now, 0.3, 130, 52);
        [587, 740, 880, 1175, 1480].forEach((f, i) =>
          pluck(f, now + 0.06 + i * 0.085, 0.85, 0.18, 'triangle')
        );
        break;
    }
  }
}

export const musicEngine = new LiyueMusicEngine();
