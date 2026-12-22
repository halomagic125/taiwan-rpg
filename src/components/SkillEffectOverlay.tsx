import React, { useEffect, useRef } from 'react';
import {
  SkillParticleSystem,
  drawCasterChargeAura,
  drawCinematicSpeedLines,
  drawFractalLightning,
  drawHeroUltimateCutIn,
  drawImpactShockwaveAndFlare,
  drawRealisticMountainPeak,
  drawRealisticSlashArc,
  drawSeismicGroundCracks,
  drawVolumetricExplosion,
  inferHeroIdFromCasterName,
  type VfxElementTheme,
} from '../graphics/skillVfxEngine';
import type { SkillDef } from '../types/game';

export type SkillVisualMode =
  // ===== 神博羊常規絕技（各自獨立畫面） =====
  | 'LOGIC_BREAK_SLASH' // 邏輯破邪斬：單道極速橫貫金裂斬＋紅色「破」碎甲紋
  | 'HEX_WARD_WALL' // 認知護體陣：蜂巢六角琉璃光壁
  | 'SKY_GOLDEN_NET' // 天羅闢謠訣：金色天羅地網收束＋真言符紙
  | 'PENTAGRAM_COMBO' // 青鋒連環劍：五芒星五連亂舞快劍
  | 'WATER_MIRROR_DRAIN' // 明鏡止水斬：圓月水鏡斬破＋生命光珠回流
  | 'TAIJI_BAGUA_PRESS' // 八卦鎮魔印：黑白陰陽旋轉太極八卦鎮壓
  | 'SWORD_FORMATION_RAIN' // 風雲劍陣：20把實體古劍懸空列陣齊射
  | 'LOTUS_DOME_SHIELD' // 清風禦天盾：旋轉青玉蓮瓣結界穹頂
  | 'CRANE_SWORD_SAGE' // 仙翁點化・太乙御劍訣：仙鶴雙翼＋巨型翡翠御劍
  | 'IMPERIAL_SEAL_STAMP' // 古箱秘傳・乾坤破陣印：黃金「乾坤」玉璽自天蓋壓
  | 'FEIGN_RETREAT_SMOKE' // 兵法秘書・詐敗誘敵計：古風煙幕退旗＋奇兵金箭反殺破城
  // ===== 王翼川常規絕技（各自獨立畫面） =====
  | 'LAVA_FISSURE_SMASH' // 御山崩裂擊：垂直巨斧炎光＋地裂三道岩漿火縫
  | 'BRONZE_TEMPLE_BELL' // 民防鐵壁：古銅巨鐘罩體＋擴散金波環
  | 'RISING_INK_PEAKS' // 百岳震怒：五座尖銳水墨山峰由地底衝刺突出
  | 'GOLDEN_BEAR_PAW' // 黑熊碎甲掌：巨型金光熊掌正面印擊拍碎護甲
  | 'CRIMSON_VORTEX_DRAIN' // 狂熊吞山勢：赤紅狂風氣漩＋血氣狂龍倒灌
  | 'FALLING_BOULDERS' // 忠央山脈壓：三塊花崗巨岩自高空滾壓全敵
  | 'FLAMING_HALO_KING' // 不動明王體：身後升起燃燒赤金明王法輪
  | 'FROST_CLIFF_AXE' // 薛山斷崖斧：冰藍寒霜弧形雪斧＋稜形冰晶爆裂
  // ===== 舞思瑤常規絕技（各自獨立畫面） =====
  | 'EMERALD_RAIN_RIPPLE' // 甘霖回春術：斜落翡翠細雨＋腳下水面漣漪
  | 'AZURE_MANA_PILLAR' // 清心淨化訣：單體天藍聚靈光柱＋螺旋星塵
  | 'SPEED_WIND_ARROWS' // 疾風鼓舞：青金流線風帶＋疾行加速光箭
  | 'TWIN_MOON_BLADES' // 翠羽風刃：高速迴旋雙月青藍風刃＋藍羽飄散
  | 'SPIRIT_FOUNTAIN_MP' // 靈泉聚氣陣：藍色湧泉噴流＋閃亮氣泡上升
  | 'GOLDEN_MUSIC_REVIVE' // 青鸞還魂曲：飄揚金色五音符文＋暖白復甦聖光
  | 'FEATHER_TORNADO' // 天風萬羽舞：青藍龍捲風暴捲起數十藍鵲羽
  | 'WIND_GEAR_HASTE' // 御風極速訣：高速旋轉雙重翡翠風紋加速光輪
  // ===== Lv.40+ 全畫面震撼大招（每招皆有獨立全螢幕演出！） =====
  | 'ULT_BIG_DIPPER_SWORD' // 星斗破妄劍：深夜星空北斗七星連線＋銀河天劍斜劈
  | 'ULT_PURPLE_EAST_CLOUDS' // 紫氣東來訣：東方日輪紫金瑞雲洪流橫掃全螢幕
  | 'ULT_TAIXU_VOID_SPLIT' // 太虛劍意・斷：黑白水墨靜止空間＋血翠空間裂縫一刀兩斷
  | 'ULT_PENGLAI_NINE_PILLARS' // 蓬萊仙陣・天罰：天青巨型仙陣＋九道雷光神柱連轟
  | 'ULT_ECLIPSE_GOD_SHEEP' // 神羊開天・萬法歸真：金色日環蝕＋「萬法歸真」巨篆＋百道聖光
  | 'ULT_FIVE_PEAKS_FORTRESS' // 群峰護民陣：台灣五岳鎏金巨峰環繞全屏築成鋼鐵穹頂
  | 'ULT_DABAJIAN_METEOR' // 大霸劍山轟：燃燒平頂大霸巨岳自焚天墜落＋放射岩漿裂痕
  | 'ULT_WARGOD_X_CLEAVE' // 戰神不屈斬：全屏暗紅＋巨型烈焰 X 字十字雙斧撕裂
  | 'ULT_TAIWAN_SPINE_COMET' // 台灣脊樑・碎星擊：發光台灣龍脊化作金色彗星鐵拳碎星
  | 'ULT_BLACK_BEAR_CATACLYSM' // 黑熊鎮島・百岳崩天：黑熊金 V 戰印＋「崩天」巨字＋百岳隕滅
  | 'ULT_LOTUS_NECTAR_HEAVEN' // 瓊漿玉露雨：金霞晨雨傾瀉＋數十朵發光翡翠青蓮盛開
  | 'ULT_AZURE_SKY_THUNDER' // 碧霄神雷羽：烏藍雷雲密布＋七道鋸齒青金天雷狂劈
  | 'ULT_TAIYI_GALAXY_SWIRL' // 太乙生生訣：浩瀚藍金星河太極漩渦奔騰匯流
  | 'ULT_PHOENIX_WINGS_GALE' // 鳳鳴九天・疾風陣：華麗青金鳳凰巨翼橫跨全屏展翅翱翔
  | 'ULT_BLUE_MAGPIE_DAWN' // 藍鵲仙臨・萬象回春：金霞破曉修長藍鵲俯衝＋百花齊放＋「萬象回春」
  | 'ULT_TAIWAN_ALTAR_UNITY'; // 寶島靈壇・同心守護訣：發光金翠台灣寶島輪廓＋御山靈脈昇華

export interface SkillAnimConfig {
  durationMs: number;
  impactMs: number;
  isUltimate: boolean;
  mode: SkillVisualMode;
  primaryColor: string;
  secondaryColor: string;
  sealText: string;
}

export function getSkillAnimationConfig(skill: SkillDef): SkillAnimConfig {
  const isUltimate = skill.unlockLevel >= 40;

  const map: Record<string, SkillAnimConfig> = {
    // ===== 神博羊（邏輯查核・防抹黑・民主真相） =====
    logic_slash: {
      durationMs: 1300,
      impactMs: 720,
      isUltimate: false,
      mode: 'LOGIC_BREAK_SLASH',
      primaryColor: '#fde047',
      secondaryColor: '#ef4444',
      sealText: '查核',
    },
    cognition_ward: {
      durationMs: 1400,
      impactMs: 800,
      isUltimate: false,
      mode: 'HEX_WARD_WALL',
      primaryColor: '#67e8f9',
      secondaryColor: '#f5d882',
      sealText: '防謠',
    },
    sky_debunk: {
      durationMs: 1650,
      impactMs: 950,
      isUltimate: false,
      mode: 'SKY_GOLDEN_NET',
      primaryColor: '#f5d882',
      secondaryColor: '#38bdf8',
      sealText: '闢謠',
    },
    qingfeng_combo: {
      durationMs: 1550,
      impactMs: 900,
      isUltimate: false,
      mode: 'PENTAGRAM_COMBO',
      primaryColor: '#67e8f9',
      secondaryColor: '#ffffff',
      sealText: '直球',
    },
    mirror_drain_slash: {
      durationMs: 1550,
      impactMs: 880,
      isUltimate: false,
      mode: 'WATER_MIRROR_DRAIN',
      primaryColor: '#a7f3d0',
      secondaryColor: '#4ade80',
      sealText: '照妖',
    },
    bagua_seal: {
      durationMs: 1600,
      impactMs: 920,
      isUltimate: false,
      mode: 'TAIJI_BAGUA_PRESS',
      primaryColor: '#f5d882',
      secondaryColor: '#e2e8f0',
      sealText: '透明',
    },
    wind_cloud_sword_array: {
      durationMs: 1750,
      impactMs: 1020,
      isUltimate: false,
      mode: 'SWORD_FORMATION_RAIN',
      primaryColor: '#38bdf8',
      secondaryColor: '#fef08a',
      sealText: '連署',
    },
    qingfeng_heaven_shield: {
      durationMs: 1500,
      impactMs: 860,
      isUltimate: false,
      mode: 'LOTUS_DOME_SHIELD',
      primaryColor: '#4ade80',
      secondaryColor: '#f5d882',
      sealText: '憲政',
    },
    quest_sage_sword: {
      durationMs: 1650,
      impactMs: 940,
      isUltimate: false,
      mode: 'CRANE_SWORD_SAGE',
      primaryColor: '#5eead4',
      secondaryColor: '#fef08a',
      sealText: '破謠',
    },
    quest_chest_seal: {
      durationMs: 1700,
      impactMs: 980,
      isUltimate: false,
      mode: 'IMPERIAL_SEAL_STAMP',
      primaryColor: '#f5d882',
      secondaryColor: '#dc2626',
      sealText: '公道',
    },
    quest_feign_retreat: {
      durationMs: 1850,
      impactMs: 1060,
      isUltimate: false,
      mode: 'FEIGN_RETREAT_SMOKE',
      primaryColor: '#fde047',
      secondaryColor: '#f97316',
      sealText: '誘敵',
    },

    // 神博羊 Lv.40+ 全畫面大招
    star_break_sword: {
      durationMs: 2550,
      impactMs: 1520,
      isUltimate: true,
      mode: 'ULT_BIG_DIPPER_SWORD',
      primaryColor: '#fde047',
      secondaryColor: '#38bdf8',
      sealText: '政策藍圖',
    },
    purple_east_spell: {
      durationMs: 2650,
      impactMs: 1600,
      isUltimate: true,
      mode: 'ULT_PURPLE_EAST_CLOUDS',
      primaryColor: '#c084fc',
      secondaryColor: '#fde047',
      sealText: '真相大白',
    },
    taixu_drain_blade: {
      durationMs: 2650,
      impactMs: 1600,
      isUltimate: true,
      mode: 'ULT_TAIXU_VOID_SPLIT',
      primaryColor: '#f43f5e',
      secondaryColor: '#4ade80',
      sealText: '斷抹黑鏈',
    },
    penglai_heaven_wrath: {
      durationMs: 2800,
      impactMs: 1700,
      isUltimate: true,
      mode: 'ULT_PENGLAI_NINE_PILLARS',
      primaryColor: '#38bdf8',
      secondaryColor: '#fef08a',
      sealText: '公開辯論',
    },
    god_sheep_ultimate: {
      durationMs: 3000,
      impactMs: 1860,
      isUltimate: true,
      mode: 'ULT_ECLIPSE_GOD_SHEEP',
      primaryColor: '#fef08a',
      secondaryColor: '#38bdf8',
      sealText: '萬民真相',
    },
    quest_altar_unity: {
      durationMs: 2800,
      impactMs: 1700,
      isUltimate: true,
      mode: 'ULT_TAIWAN_ALTAR_UNITY',
      primaryColor: '#4ade80',
      secondaryColor: '#fef08a',
      sealText: '守護民主',
    },

    // ===== 王翼川（掃街陸戰・草根造勢・民主防線） =====
    yushan_smash: {
      durationMs: 1450,
      impactMs: 820,
      isUltimate: false,
      mode: 'LAVA_FISSURE_SMASH',
      primaryColor: '#f97316',
      secondaryColor: '#fde047',
      sealText: '掃街',
    },
    civil_iron_wall: {
      durationMs: 1450,
      impactMs: 820,
      isUltimate: false,
      mode: 'BRONZE_TEMPLE_BELL',
      primaryColor: '#eab308',
      secondaryColor: '#fb923c',
      sealText: '防線',
    },
    peaks_wrath: {
      durationMs: 1700,
      impactMs: 980,
      isUltimate: false,
      mode: 'RISING_INK_PEAKS',
      primaryColor: '#d97706',
      secondaryColor: '#f5d882',
      sealText: '造勢',
    },
    black_bear_palm: {
      durationMs: 1400,
      impactMs: 780,
      isUltimate: false,
      mode: 'GOLDEN_BEAR_PAW',
      primaryColor: '#facc15',
      secondaryColor: '#ef4444',
      sealText: '打假',
    },
    bear_devour_mountain: {
      durationMs: 1550,
      impactMs: 880,
      isUltimate: false,
      mode: 'CRIMSON_VORTEX_DRAIN',
      primaryColor: '#ef4444',
      secondaryColor: '#fbbf24',
      sealText: '搏暖',
    },
    central_range_crush: {
      durationMs: 1700,
      impactMs: 980,
      isUltimate: false,
      mode: 'FALLING_BOULDERS',
      primaryColor: '#a8a29e',
      secondaryColor: '#fb923c',
      sealText: '陸戰',
    },
    immovable_king_body: {
      durationMs: 1500,
      impactMs: 850,
      isUltimate: false,
      mode: 'FLAMING_HALO_KING',
      primaryColor: '#f97316',
      secondaryColor: '#fef08a',
      sealText: '無畏',
    },
    xueshan_cliff_axe: {
      durationMs: 1550,
      impactMs: 880,
      isUltimate: false,
      mode: 'FROST_CLIFF_AXE',
      primaryColor: '#7dd3fc',
      secondaryColor: '#f0f9ff',
      sealText: '破冰',
    },

    // 王翼川 Lv.40+ 全畫面大招
    mountain_guard_array: {
      durationMs: 2450,
      impactMs: 1480,
      isUltimate: true,
      mode: 'ULT_FIVE_PEAKS_FORTRESS',
      primaryColor: '#f5d882',
      secondaryColor: '#4ade80',
      sealText: '民主長城',
    },
    dabajian_quake: {
      durationMs: 2700,
      impactMs: 1650,
      isUltimate: true,
      mode: 'ULT_DABAJIAN_METEOR',
      primaryColor: '#fb923c',
      secondaryColor: '#fde047',
      sealText: '民意壓軸',
    },
    war_god_cleave: {
      durationMs: 2650,
      impactMs: 1600,
      isUltimate: true,
      mode: 'ULT_WARGOD_X_CLEAVE',
      primaryColor: '#ef4444',
      secondaryColor: '#fbbf24',
      sealText: '不屈破局',
    },
    taiwan_spine_breaker: {
      durationMs: 2800,
      impactMs: 1720,
      isUltimate: true,
      mode: 'ULT_TAIWAN_SPINE_COMET',
      primaryColor: '#facc15',
      secondaryColor: '#ef4444',
      sealText: '草根脊樑',
    },
    black_bear_ultimate: {
      durationMs: 3000,
      impactMs: 1860,
      isUltimate: true,
      mode: 'ULT_BLACK_BEAR_CATACLYSM',
      primaryColor: '#f97316',
      secondaryColor: '#fef08a',
      sealText: '選戰翻盤',
    },

    // ===== 舞思瑤（空戰社群・即時澄清・青年應援） =====
    spring_rain: {
      durationMs: 1500,
      impactMs: 850,
      isUltimate: false,
      mode: 'EMERALD_RAIN_RIPPLE',
      primaryColor: '#4ade80',
      secondaryColor: '#a7f3d0',
      sealText: '澄清',
    },
    clear_mind: {
      durationMs: 1350,
      impactMs: 760,
      isUltimate: false,
      mode: 'AZURE_MANA_PILLAR',
      primaryColor: '#60a5fa',
      secondaryColor: '#e0f2fe',
      sealText: '思辨',
    },
    gale_inspire: {
      durationMs: 1450,
      impactMs: 820,
      isUltimate: false,
      mode: 'SPEED_WIND_ARROWS',
      primaryColor: '#38bdf8',
      secondaryColor: '#fef08a',
      sealText: '動員',
    },
    emerald_feather_blade: {
      durationMs: 1450,
      impactMs: 820,
      isUltimate: false,
      mode: 'TWIN_MOON_BLADES',
      primaryColor: '#2dd4bf',
      secondaryColor: '#7dd3fc',
      sealText: '圖卡',
    },
    spirit_spring_mp: {
      durationMs: 1500,
      impactMs: 860,
      isUltimate: false,
      mode: 'SPIRIT_FOUNTAIN_MP',
      primaryColor: '#38bdf8',
      secondaryColor: '#93c5fd',
      sealText: '小額募款',
    },
    azure_revive_song: {
      durationMs: 1650,
      impactMs: 950,
      isUltimate: false,
      mode: 'GOLDEN_MUSIC_REVIVE',
      primaryColor: '#fef08a',
      secondaryColor: '#4ade80',
      sealText: '應援歌',
    },
    sky_feather_storm: {
      durationMs: 1700,
      impactMs: 980,
      isUltimate: false,
      mode: 'FEATHER_TORNADO',
      primaryColor: '#38bdf8',
      secondaryColor: '#e0f2fe',
      sealText: '聲浪風暴',
    },
    gale_haste_array: {
      durationMs: 1500,
      impactMs: 860,
      isUltimate: false,
      mode: 'WIND_GEAR_HASTE',
      primaryColor: '#34d399',
      secondaryColor: '#fde047',
      sealText: '催票',
    },

    // 舞思瑤 Lv.40+ 全畫面大招
    jade_nectar_rain: {
      durationMs: 2550,
      impactMs: 1520,
      isUltimate: true,
      mode: 'ULT_LOTUS_NECTAR_HEAVEN',
      primaryColor: '#4ade80',
      secondaryColor: '#fef08a',
      sealText: '萬民應援',
    },
    azure_thunder_plume: {
      durationMs: 2650,
      impactMs: 1620,
      isUltimate: true,
      mode: 'ULT_AZURE_SKY_THUNDER',
      primaryColor: '#38bdf8',
      secondaryColor: '#fef08a',
      sealText: '直播打假',
    },
    taiyi_endless_mp: {
      durationMs: 2550,
      impactMs: 1520,
      isUltimate: true,
      mode: 'ULT_TAIYI_GALAXY_SWIRL',
      primaryColor: '#60a5fa',
      secondaryColor: '#67e8f9',
      sealText: '洋流生息',
    },
    phoenix_gale_blessing: {
      durationMs: 2750,
      impactMs: 1680,
      isUltimate: true,
      mode: 'ULT_PHOENIX_WINGS_GALE',
      primaryColor: '#34d399',
      secondaryColor: '#fde047',
      sealText: '返鄉投票',
    },
    blue_magpie_ultimate: {
      durationMs: 3000,
      impactMs: 1860,
      isUltimate: true,
      mode: 'ULT_BLUE_MAGPIE_DAWN',
      primaryColor: '#67e8f9',
      secondaryColor: '#fef08a',
      sealText: '民主曙光',
    },
  };

  if (map[skill.id]) return map[skill.id];

  return {
    durationMs: isUltimate ? 2600 : 1450,
    impactMs: isUltimate ? 1560 : 820,
    isUltimate,
    mode: isUltimate ? 'ULT_ECLIPSE_GOD_SHEEP' : 'LOGIC_BREAK_SLASH',
    primaryColor: '#f5d882',
    secondaryColor: '#38bdf8',
    sealText: skill.name.slice(0, 4),
  };
}

interface SkillEffectOverlayProps {
  skill: SkillDef;
  casterName: string;
  config: SkillAnimConfig;
}

function getSkillThemeAndTarget(
  mode: SkillVisualMode,
  skillTarget: SkillDef['target']
): { theme: VfxElementTheme; onAlly: boolean } {
  const onAlly =
    skillTarget === 'SELF' ||
    skillTarget === 'SINGLE_ALLY' ||
    skillTarget === 'ALL_ALLIES';

  if (
    mode === 'LAVA_FISSURE_SMASH' ||
    mode === 'CRIMSON_VORTEX_DRAIN' ||
    mode === 'FLAMING_HALO_KING' ||
    mode === 'FALLING_BOULDERS' ||
    mode === 'RISING_INK_PEAKS' ||
    mode === 'ULT_DABAJIAN_METEOR' ||
    mode === 'ULT_WARGOD_X_CLEAVE' ||
    mode === 'ULT_TAIWAN_SPINE_COMET' ||
    mode === 'ULT_BLACK_BEAR_CATACLYSM'
  ) {
    return { theme: 'FIRE_LAVA', onAlly };
  }
  if (mode === 'FROST_CLIFF_AXE') {
    return { theme: 'ICE_FROST', onAlly };
  }
  if (
    mode === 'ULT_AZURE_SKY_THUNDER' ||
    mode === 'ULT_PENGLAI_NINE_PILLARS'
  ) {
    return { theme: 'LIGHTNING', onAlly };
  }
  if (
    mode === 'TWIN_MOON_BLADES' ||
    mode === 'FEATHER_TORNADO' ||
    mode === 'SPEED_WIND_ARROWS' ||
    mode === 'WIND_GEAR_HASTE' ||
    mode === 'ULT_PHOENIX_WINGS_GALE' ||
    mode === 'ULT_BLUE_MAGPIE_DAWN'
  ) {
    return { theme: 'WIND_FEATHER', onAlly };
  }
  if (
    mode === 'EMERALD_RAIN_RIPPLE' ||
    mode === 'AZURE_MANA_PILLAR' ||
    mode === 'SPIRIT_FOUNTAIN_MP' ||
    mode === 'GOLDEN_MUSIC_REVIVE' ||
    mode === 'WATER_MIRROR_DRAIN' ||
    mode === 'ULT_LOTUS_NECTAR_HEAVEN' ||
    mode === 'ULT_TAIYI_GALAXY_SWIRL'
  ) {
    return { theme: 'WATER_HEAL', onAlly };
  }
  if (mode === 'ULT_TAIXU_VOID_SPLIT' || mode === 'FEIGN_RETREAT_SMOKE') {
    return { theme: 'INK_VOID', onAlly };
  }
  if (
    mode === 'LOTUS_DOME_SHIELD' ||
    mode === 'CRANE_SWORD_SAGE' ||
    mode === 'ULT_TAIWAN_ALTAR_UNITY' ||
    mode === 'ULT_FIVE_PEAKS_FORTRESS'
  ) {
    return { theme: 'SACRED_JADE', onAlly };
  }
  return { theme: 'SWORD_GOLD', onAlly };
}

function drawTaijiBagua(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rot: number,
  primary: string,
  secondary: string,
  alpha: number,
  withYinYang = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';

  // 外環神光八卦
  ctx.strokeStyle = primary;
  ctx.shadowColor = primary;
  ctx.shadowBlur = 22;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // 八卦爻符刻痕
  const trigrams = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];
  ctx.font = `bold ${Math.max(14, Math.round(r * 0.16))}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(trigrams[i], 0, -r * 0.84);
    ctx.restore();
  }

  ctx.strokeStyle = secondary;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  if (withYinYang) {
    ctx.globalCompositeOperation = 'source-over';
    const yr = r * 0.44;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, 0, yr, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, yr, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -yr / 2, yr / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, yr / 2, yr / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -yr / 2, yr * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, yr / 2, yr * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawLightning(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  color: string,
  width: number
) {
  drawFractalLightning(ctx, x1, y1, x2, y2, seed, color, width, true);
}

function drawLotusFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  alpha: number
) {
  if (size <= 2) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  for (let layer = 0; layer < 2; layer++) {
    const count = layer === 0 ? 8 : 6;
    const scale = layer === 0 ? 1 : 0.65;
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / count + layer * 0.35);
      const pg = ctx.createLinearGradient(0, -size * scale, 0, 0);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.4, color);
      pg.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
      ctx.fillStyle = pg;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.3 * scale, -size * 0.55 * scale, 0, -size * scale);
      ctx.quadraticCurveTo(-size * 0.3 * scale, -size * 0.55 * scale, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  const core = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 0.28);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.5, '#fef08a');
  core.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTaiwanOutline(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(26, -155);
  ctx.bezierCurveTo(68, -120, 74, -20, 50, 78);
  ctx.bezierCurveTo(36, 130, 12, 162, -6, 152);
  ctx.bezierCurveTo(-32, 124, -68, 42, -64, -38);
  ctx.bezierCurveTo(-58, -98, -14, -146, 26, -155);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * 選舉民主專屬動畫：漫天飛舞的金色「民主選票 ✓」與連署書頁！
 */
function drawGoldenBallots(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  count: number,
  fadeOut: number,
  mark = '✓'
) {
  ctx.save();
  ctx.globalAlpha = fadeOut * 0.92;
  for (let i = 0; i < count; i++) {
    const bx = (((i * 157.3) % 1) * w + Math.sin(p * 4 + i * 1.9) * 65 + w) % w;
    const by = h - ((((i * 93.7) % 1) * h + p * h * (0.85 + (i % 3) * 0.22)) % (h + 90)) + 45;
    const rot = Math.sin(p * 6 + i * 2.3) * 0.42;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.fillStyle = i % 3 === 0 ? '#fef9c3' : '#fffbeb';
    ctx.strokeStyle = '#d97706';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;
    ctx.fillRect(-15, -20, 30, 40);
    ctx.strokeRect(-15, -20, 30, 40);
    // 紅色圈選印記 ✓
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -4, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 15px "Noto Serif TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark, 0, -3);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 闢謠查核巨印（朱紅鎏金方印砸落，展現事實查核與打假魄力！）
 */
function drawCivicTruthStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  accent: string,
  scale: number,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  const boxW = Math.max(118, text.length * 46 + 26);
  const boxH = 88;
  ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
  ctx.strokeStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 24;
  ctx.lineWidth = 4.5;
  ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);
  ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-boxW / 2 + 6, -boxH / 2 + 6, boxW - 12, boxH - 12);

  ctx.font = '900 48px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

/**
 * 選舉掃街聲浪／造勢擴音衝擊弧波
 */
function drawRallySoundWaves(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  p: number,
  primary: string,
  secondary: string,
  fadeOut: number
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const wt = (p * 1.6 + i * 0.24) % 1;
    const r = 45 + wt * 220;
    ctx.strokeStyle = i % 2 === 0 ? primary : secondary;
    ctx.globalAlpha = (1 - wt) * fadeOut * 0.85;
    ctx.lineWidth = (7 - i) * (1 - wt) + 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.85, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

export const SkillEffectOverlay: React.FC<SkillEffectOverlayProps> = ({
  skill,
  casterName,
  config,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();
    let prevTime = startTime;
    let rafId = 0;
    const particles = new SkillParticleSystem();
    const { theme, onAlly } = getSkillThemeAndTarget(config.mode, skill.target);
    const casterHeroId = inferHeroIdFromCasterName(casterName);
    let burstFired = false;
    let secondBurstFired = false;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const elapsed = now - startTime;
      const p = Math.min(1, Math.max(0, elapsed / config.durationMs));
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, w, h);

      const enemyCx = w * 0.24;
      const enemyCy = h * 0.34;
      const allyCx = w * 0.76;
      const allyCy = h * 0.56;
      const centerX = w * 0.5;
      const centerY = h * 0.45;
      const impactRatio = config.impactMs / config.durationMs;
      const fadeOut = p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
      const impactX = config.isUltimate ? centerX : onAlly ? allyCx : enemyCx;
      const impactY = config.isUltimate ? centerY : onAlly ? allyCy : enemyCy;

      // 電影級動態鏡頭震動（山嶽重擊、地裂與全畫面奧義命中瞬間劇烈晃動！）
      const isHeavyImpactMode =
        config.isUltimate ||
        config.mode === 'RISING_INK_PEAKS' ||
        config.mode === 'LAVA_FISSURE_SMASH' ||
        config.mode === 'FALLING_BOULDERS' ||
        config.mode === 'FROST_CLIFF_AXE' ||
        config.mode === 'GOLDEN_BEAR_PAW' ||
        config.mode === 'IMPERIAL_SEAL_STAMP' ||
        config.mode === 'LOGIC_BREAK_SLASH';
      if (isHeavyImpactMode && p >= impactRatio - 0.06 && p <= impactRatio + 0.36) {
        const shakeDecay = 1 - Math.abs(p - impactRatio) / 0.36;
        const amp = (config.isUltimate ? 22 : 13) * Math.max(0, shakeDecay);
        const sx = Math.sin(now * 0.085) * amp;
        const sy = Math.cos(now * 0.115) * amp * 0.78;
        ctx.translate(sx, sy);
      }

      // 階段 A：施法起手聚氣靈陣（所有常規絕技起手皆具儀式光影！）
      if (!config.isUltimate && p < 0.36) {
        drawCasterChargeAura(ctx, allyCx, allyCy, p, config.primaryColor, config.secondaryColor);
      }

      // 持續發射元素環境微粒（火花、餘燼、羽瓣、水光）
      if (p < 0.78) {
        particles.spawnAmbientStream(
          p < impactRatio ? allyCx : impactX,
          p < impactRatio ? allyCy : impactY,
          theme,
          config.primaryColor,
          config.secondaryColor,
          config.isUltimate ? 6 : 3
        );
      }

      // 命中瞬間觸發高密度物理粒子爆散！
      if (!burstFired && p >= impactRatio - 0.05) {
        burstFired = true;
        particles.spawnBurst(
          impactX,
          impactY,
          config.isUltimate ? 128 : 74,
          theme,
          config.primaryColor,
          config.secondaryColor,
          config.isUltimate ? 1.68 : 1.22
        );
      }
      if (config.isUltimate && !secondBurstFired && p >= impactRatio + 0.08) {
        secondBurstFired = true;
        particles.spawnBurst(
          enemyCx,
          enemyCy,
          78,
          theme,
          config.secondaryColor,
          config.primaryColor,
          1.35
        );
      }

      /* ======================================================================
       * 全畫面震撼大招共通暗幕＋各招獨門全螢幕演出
       * ==================================================================== */
      if (config.isUltimate) {
        const dim = p < 0.14 ? (p / 0.14) * 0.8 : p > 0.86 ? ((1 - p) / 0.14) * 0.8 : 0.8;

        // 依每招性格配置不同全螢幕氛圍底色
        if (config.mode === 'ULT_TAIXU_VOID_SPLIT') {
          // 黑白宣紙水墨靜止領域
          ctx.fillStyle = `rgba(14, 14, 18, ${dim + 0.1})`;
          ctx.fillRect(0, 0, w, h);
        } else if (config.mode === 'ULT_PURPLE_EAST_CLOUDS') {
          const g = ctx.createLinearGradient(w, 0, 0, h);
          g.addColorStop(0, `rgba(126, 34, 206, ${dim})`);
          g.addColorStop(0.5, `rgba(74, 20, 110, ${dim})`);
          g.addColorStop(1, `rgba(18, 10, 32, ${dim + 0.1})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        } else if (
          config.mode === 'ULT_DABAJIAN_METEOR' ||
          config.mode === 'ULT_WARGOD_X_CLEAVE' ||
          config.mode === 'ULT_TAIWAN_SPINE_COMET' ||
          config.mode === 'ULT_BLACK_BEAR_CATACLYSM'
        ) {
          const g = ctx.createRadialGradient(centerX, centerY, 30, centerX, centerY, Math.max(w, h) * 0.75);
          g.addColorStop(0, `rgba(124, 24, 16, ${dim})`);
          g.addColorStop(1, `rgba(14, 6, 4, ${dim + 0.12})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        } else if (
          config.mode === 'ULT_LOTUS_NECTAR_HEAVEN' ||
          config.mode === 'ULT_PHOENIX_WINGS_GALE' ||
          config.mode === 'ULT_BLUE_MAGPIE_DAWN' ||
          config.mode === 'ULT_TAIWAN_ALTAR_UNITY'
        ) {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, `rgba(12, 54, 64, ${dim})`);
          g.addColorStop(0.55, `rgba(22, 84, 72, ${dim * 0.92})`);
          g.addColorStop(1, `rgba(8, 22, 24, ${dim + 0.08})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        } else {
          const g = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, Math.max(w, h) * 0.75);
          g.addColorStop(0, `rgba(22, 34, 78, ${dim})`);
          g.addColorStop(1, `rgba(5, 8, 20, ${dim + 0.14})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }

        // 各大招獨立全畫面主體動畫
        switch (config.mode) {
          case 'ULT_BIG_DIPPER_SWORD': {
            for (let i = 0; i < 65; i++) {
              ctx.fillStyle = `rgba(255,248,215,${(0.3 + 0.7 * Math.abs(Math.sin(p * 10 + i))) * fadeOut})`;
              ctx.fillRect(((i * 197.3) % 1) * w, ((i * 311.7) % 1) * h * 0.85, 2.5, 2.5);
            }
            const dipper = [
              [0.16, 0.22],
              [0.28, 0.18],
              [0.41, 0.25],
              [0.53, 0.3],
              [0.57, 0.46],
              [0.72, 0.44],
              [0.77, 0.28],
            ];
            const prog = Math.min(1, p / 0.5);
            ctx.save();
            ctx.strokeStyle = '#fde047';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 18;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            dipper.forEach(([dx, dy], i) => {
              if (i / dipper.length <= prog) {
                if (i === 0) ctx.moveTo(dx * w, dy * h);
                else ctx.lineTo(dx * w, dy * h);
              }
            });
            ctx.stroke();
            dipper.forEach(([dx, dy], i) => {
              if (i / dipper.length <= prog) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(dx * w, dy * h, 6, 0, Math.PI * 2);
                ctx.fill();
              }
            });
            ctx.restore();

            if (p >= impactRatio - 0.14) {
              const s = Math.min(1, (p - (impactRatio - 0.14)) / 0.22);
              drawRealisticSlashArc(
                ctx,
                centerX + 40,
                centerY + 120,
                Math.min(w, h) * 0.62,
                -Math.PI * 0.88,
                Math.PI * 0.72,
                s,
                38,
                '#fde047',
                '#38bdf8',
                fadeOut
              );
              drawRealisticSlashArc(
                ctx,
                centerX - 30,
                centerY + 80,
                Math.min(w, h) * 0.48,
                -Math.PI * 0.15,
                -Math.PI * 0.72,
                s,
                22,
                '#ffffff',
                '#38bdf8',
                fadeOut * 0.85
              );
            }
            break;
          }

          case 'ULT_PURPLE_EAST_CLOUDS': {
            // 東方巨型金日＋滾滾紫雲海從右席捲至左！
            const sunX = w * 0.82;
            const sunY = h * 0.36;
            const sunR = Math.min(w, h) * (0.12 + p * 0.16);
            const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunR * 1.8);
            sg.addColorStop(0, 'rgba(255, 248, 200, 0.95)');
            sg.addColorStop(0.5, 'rgba(192, 132, 252, 0.65)');
            sg.addColorStop(1, 'rgba(126, 34, 206, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(sunX, sunY, sunR * 1.8, 0, Math.PI * 2);
            ctx.fill();

            for (let row = 0; row < 7; row++) {
              const waveX = w * (1.2 - p * 1.55) + (row % 2) * 140;
              const waveY = h * (0.14 + row * 0.12);
              ctx.save();
              ctx.globalAlpha = fadeOut * 0.72;
              ctx.fillStyle = row % 2 === 0 ? '#a855f7' : '#d8b4fe';
              ctx.beginPath();
              ctx.ellipse(waveX, waveY, 260, 44, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.5;
              ctx.stroke();
              ctx.restore();
            }
            break;
          }

          case 'ULT_TAIXU_VOID_SPLIT': {
            // 黑白水墨空間裂縫：先浮現數十道黑墨線，接著一刀斜裂全螢幕！
            ctx.save();
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < 24; i++) {
              const y = (i / 24) * h;
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(w, y + Math.sin(p * 8 + i) * 18);
              ctx.stroke();
            }
            if (p >= impactRatio - 0.16) {
              const cut = Math.min(1, (p - (impactRatio - 0.16)) / 0.18);
              // 空間裂痕（血紅＋翡翠雙色）
              ctx.strokeStyle = '#f43f5e';
              ctx.shadowColor = '#f43f5e';
              ctx.shadowBlur = 32;
              ctx.lineWidth = 38 * fadeOut;
              ctx.beginPath();
              ctx.moveTo(0, h * 0.78);
              ctx.lineTo(w * cut, h * (0.78 - 0.62 * cut));
              ctx.stroke();

              ctx.strokeStyle = '#4ade80';
              ctx.lineWidth = 14 * fadeOut;
              ctx.stroke();

              // 飛回我方的生命光粒子
              for (let k = 0; k < 18; k++) {
                const kt = Math.max(0, (p - impactRatio) / 0.38);
                const px = enemyCx + (allyCx - enemyCx) * Math.min(1, kt * 1.4) + Math.sin(k * 2) * 35;
                const py = enemyCy + (allyCy - enemyCy) * Math.min(1, kt * 1.4) + Math.cos(k * 3) * 30;
                ctx.fillStyle = '#4ade80';
                ctx.beginPath();
                ctx.arc(px, py, 5 * fadeOut, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
            break;
          }

          case 'ULT_PENGLAI_NINE_PILLARS': {
            drawTaijiBagua(
              ctx,
              centerX,
              centerY,
              Math.min(w, h) * 0.42 * Math.min(1, p * 2.2),
              p * Math.PI * 2.6,
              '#38bdf8',
              '#fef08a',
              fadeOut * 0.9,
              true
            );
            if (p >= impactRatio - 0.2) {
              const bt = Math.min(1, (p - (impactRatio - 0.2)) / 0.25);
              for (let i = 0; i < 9; i++) {
                const bx = w * (0.08 + i * 0.105);
                const bw = (18 + (i % 3) * 10) * fadeOut;
                const g = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0);
                g.addColorStop(0, 'rgba(56,189,248,0)');
                g.addColorStop(0.5, i % 2 === 0 ? '#67e8f9' : '#fef08a');
                g.addColorStop(1, 'rgba(56,189,248,0)');
                ctx.fillStyle = g;
                ctx.fillRect(bx - bw, 0, bw * 2, h * bt);
              }
            }
            break;
          }

          case 'ULT_ECLIPSE_GOD_SHEEP': {
            // 金色日環蝕＋百道聖光＋中央「萬法歸真」巨篆！
            const r = Math.min(w, h) * 0.16;
            // 放射聖光束
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(p * 1.4);
            for (let i = 0; i < 24; i++) {
              ctx.rotate((Math.PI * 2) / 24);
              ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.22)' : 'rgba(56, 189, 248, 0.18)';
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(-18, -Math.max(w, h) * 0.8);
              ctx.lineTo(18, -Math.max(w, h) * 0.8);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();

            // 日環蝕
            ctx.save();
            ctx.fillStyle = '#0c0a14';
            ctx.strokeStyle = '#fef08a';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 40;
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 中央巨型毛筆篆字「真相大白」＋漫天飛舞金色選票！
            ctx.font = '900 72px "Noto Serif TC", serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = `rgba(254, 240, 138, ${fadeOut})`;
            ctx.fillText('真相大白', centerX, centerY);
            ctx.restore();
            drawGoldenBallots(ctx, w, h, p, 26, fadeOut, '✓');
            break;
          }

          case 'ULT_FIVE_PEAKS_FORTRESS': {
            // 台灣五嶽鎮國巨峰：五座參天翡翠金雪雄峰自地底拔起，橫跨整個畫面高達 76% 視窗！
            const rise = 1 - Math.pow(1 - Math.min(1, p / 0.45), 3);
            const peaks = [
              { x: w * 0.14, width: w * 0.34, height: h * 0.56, seed: 1.3, style: 'JADE_FORTRESS' as const },
              { x: w * 0.86, width: w * 0.34, height: h * 0.54, seed: 2.9, style: 'JADE_FORTRESS' as const },
              { x: w * 0.31, width: w * 0.38, height: h * 0.67, seed: 4.1, style: 'YUSHAN_SNOW' as const },
              { x: w * 0.69, width: w * 0.38, height: h * 0.65, seed: 5.7, style: 'YUSHAN_SNOW' as const },
              { x: w * 0.5, width: w * 0.48, height: h * 0.78, seed: 7.4, style: 'JADE_FORTRESS' as const },
            ];
            for (const pk of peaks) {
              drawRealisticMountainPeak(ctx, pk.x, h * 0.96, pk.width, pk.height * rise, {
                style: pk.style,
                seed: pk.seed,
                crackGlow: p > 0.35 ? 0.55 * fadeOut : 0.2,
                alpha: fadeOut * 0.96,
                mistDensity: 0.92,
                rimLight: 0.95,
              });
            }
            // 金翠護盾穹頂與旋轉符文環
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const domeR = Math.min(w * 0.52, h * 0.82);
            const domeG = ctx.createRadialGradient(centerX, h * 0.92, domeR * 0.45, centerX, h * 0.92, domeR);
            domeG.addColorStop(0, 'rgba(74, 222, 128, 0)');
            domeG.addColorStop(0.75, `rgba(74, 222, 128, ${0.22 * fadeOut})`);
            domeG.addColorStop(1, `rgba(254, 240, 138, ${0.72 * fadeOut})`);
            ctx.fillStyle = domeG;
            ctx.beginPath();
            ctx.arc(centerX, h * 0.92, domeR, Math.PI, 0);
            ctx.fill();

            ctx.strokeStyle = `rgba(254, 240, 138, ${fadeOut * 0.95})`;
            ctx.shadowColor = '#4ade80';
            ctx.shadowBlur = 24;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(centerX, h * 0.92, domeR, Math.PI, 0);
            ctx.stroke();
            ctx.restore();
            break;
          }

          case 'ULT_DABAJIAN_METEOR': {
            // 逼真巨無霸「大霸劍山」酒桶平頂巨岳燃燒穿破大氣層墜落，撞地引爆岩漿天劫！
            const drop = Math.min(1, p / impactRatio);
            const easeDrop = Math.pow(drop, 2.15);
            const mWidth = Math.min(w * 0.64, 720);
            const mHeight = Math.min(h * 0.62, 520);
            const baseY = -h * 0.12 + h * 0.98 * easeDrop;

            // 高空大氣摩擦白熱烈焰尾跡與衝擊氣錐
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const fireWake = ctx.createLinearGradient(centerX, baseY - mHeight * 1.65, centerX, baseY + 60);
            fireWake.addColorStop(0, 'rgba(239, 68, 68, 0)');
            fireWake.addColorStop(0.45, `rgba(249, 115, 22, ${0.58 * fadeOut})`);
            fireWake.addColorStop(0.85, `rgba(254, 240, 138, ${0.82 * fadeOut})`);
            fireWake.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = fireWake;
            ctx.beginPath();
            ctx.moveTo(centerX - mWidth * 0.56, baseY + 30);
            ctx.lineTo(centerX - mWidth * 0.24, baseY - mHeight * 1.75);
            ctx.lineTo(centerX + mWidth * 0.24, baseY - mHeight * 1.75);
            ctx.lineTo(centerX + mWidth * 0.56, baseY + 30);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // 巨型平頂層理岩壁「大霸劍山」本體！
            drawRealisticMountainPeak(ctx, centerX, baseY, mWidth, mHeight, {
              style: 'DABAJIAN_FLAT',
              seed: 8.8,
              crackGlow: 0.92,
              alpha: fadeOut,
              mistDensity: p >= impactRatio - 0.08 ? 1 : 0.45,
              rimLight: 1,
            });

            // 墜落前下緣白熱衝擊氣盾弧線
            if (p < impactRatio + 0.08) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.strokeStyle = '#fffbeb';
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = 30;
              ctx.lineWidth = 10;
              ctx.beginPath();
              ctx.arc(centerX, baseY - 26, mWidth * 0.46, 0.14 * Math.PI, 0.86 * Math.PI);
              ctx.stroke();
              ctx.restore();
            }

            // 撞擊瞬間：20 道大地熔岩裂縫＋核爆級體積爆炎＋放射速度線！
            if (p >= impactRatio - 0.05) {
              const bt = (p - (impactRatio - 0.05)) / (1 - (impactRatio - 0.05));
              drawSeismicGroundCracks(ctx, centerX, h * 0.8, bt, w * 0.62, '#fb923c', 16);
              drawVolumetricExplosion(
                ctx,
                centerX,
                h * 0.72,
                bt,
                Math.min(w, h) * 0.46,
                '#f97316',
                '#fef08a'
              );
              drawCinematicSpeedLines(ctx, centerX, h * 0.68, w, h, Math.max(0, 1 - bt * 1.5), '#fde047');
            }
            break;
          }

          case 'ULT_WARGOD_X_CLEAVE': {
            // 雙重巨型熔金烈焰漸細新月十字巨斧撕裂全螢幕＋中心爆炎＋衝擊速度線！
            const s1 = Math.min(1, Math.max(0, (p - 0.14) / 0.24));
            const s2 = Math.min(1, Math.max(0, (p - 0.36) / 0.24));
            const r = Math.max(w, h) * 0.56;
            if (s1 > 0) {
              drawRealisticSlashArc(
                ctx,
                centerX - w * 0.16,
                centerY + h * 0.22,
                r,
                -Math.PI * 0.78,
                Math.PI * 0.62,
                s1,
                56,
                '#ef4444',
                '#fb923c',
                fadeOut
              );
            }
            if (s2 > 0) {
              drawRealisticSlashArc(
                ctx,
                centerX + w * 0.16,
                centerY + h * 0.22,
                r,
                -Math.PI * 0.22,
                -Math.PI * 0.62,
                s2,
                56,
                '#fde047',
                '#f97316',
                fadeOut
              );
            }
            if (p >= impactRatio - 0.06) {
              const bt = (p - (impactRatio - 0.06)) / (1 - (impactRatio - 0.06));
              drawVolumetricExplosion(ctx, centerX, centerY, bt, Math.min(w, h) * 0.42, '#ef4444', '#fde047');
              drawCinematicSpeedLines(ctx, centerX, centerY, w, h, Math.max(0, 1 - bt * 1.6), '#fbbf24');
            }
            break;
          }

          case 'ULT_TAIWAN_SPINE_COMET': {
            // 宏偉忠央山脈龍脊自大地升騰＋發光台灣聖影＋熾金太陽彗星貫穿轟擊！
            const rise = Math.min(1, p / 0.42);
            drawRealisticMountainPeak(ctx, w * 0.28, h * 0.96, w * 0.48, h * 0.58 * rise, {
              style: 'YUSHAN_SNOW',
              seed: 3.3,
              crackGlow: 0.75,
              alpha: fadeOut * 0.82,
              mistDensity: 0.85,
            });
            drawRealisticMountainPeak(ctx, w * 0.72, h * 0.96, w * 0.48, h * 0.56 * rise, {
              style: 'VOLCANIC_CRAG',
              seed: 6.1,
              crackGlow: 0.85,
              alpha: fadeOut * 0.82,
              mistDensity: 0.85,
            });

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
            ctx.strokeStyle = '#facc15';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 28;
            ctx.lineWidth = 5;
            drawTaiwanOutline(ctx, centerX, centerY, 1.48);

            const cometT = Math.min(1, p / impactRatio);
            const cx = w * 0.92 - (w * 0.92 - centerX) * Math.pow(cometT, 1.4);
            const cy = h * 0.08 + (centerY - h * 0.08) * Math.pow(cometT, 1.4);
            // 彗星炙熱拖尾
            const tailG = ctx.createLinearGradient(cx, cy, w * 0.98, h * 0.02);
            tailG.addColorStop(0, '#ffffff');
            tailG.addColorStop(0.25, '#fde047');
            tailG.addColorStop(0.65, 'rgba(249, 115, 22, 0.65)');
            tailG.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.strokeStyle = tailG;
            ctx.lineWidth = 44 * fadeOut;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + (w * 0.95 - cx) * 0.65 + 90, cy - (cy - h * 0.05) * 0.65 - 60);
            ctx.stroke();

            const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130);
            cg.addColorStop(0, '#ffffff');
            cg.addColorStop(0.35, '#fde047');
            cg.addColorStop(0.7, 'rgba(249, 115, 22, 0.72)');
            cg.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(cx, cy, 130, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            if (p >= impactRatio - 0.05) {
              const bt = (p - (impactRatio - 0.05)) / (1 - (impactRatio - 0.05));
              drawSeismicGroundCracks(ctx, centerX, centerY + 60, bt, w * 0.56, '#facc15', 14);
              drawVolumetricExplosion(ctx, centerX, centerY, bt, Math.min(w, h) * 0.44, '#f97316', '#fef08a');
            }
            break;
          }

          case 'ULT_BLACK_BEAR_CATACLYSM': {
            // 參天御山三連主峰拔地而起（高達 82% 畫面！）＋熔岩裂山＋巨型黑熊金 V 戰印＋「崩天」震世！
            const rise = 1 - Math.pow(1 - Math.min(1, p / 0.42), 3);
            const shatter = p >= impactRatio - 0.08 ? Math.min(1, (p - (impactRatio - 0.08)) / 0.25) : 0;
            const splitX = shatter * 34;

            drawRealisticMountainPeak(ctx, w * 0.22 - splitX, h * 0.98, w * 0.46, h * 0.66 * rise, {
              style: 'YUSHAN_SNOW',
              seed: 2.2,
              crackGlow: 0.45 + shatter * 0.55,
              alpha: fadeOut * 0.95,
              mistDensity: 0.95,
            });
            drawRealisticMountainPeak(ctx, w * 0.78 + splitX, h * 0.98, w * 0.46, h * 0.64 * rise, {
              style: 'VOLCANIC_CRAG',
              seed: 4.9,
              crackGlow: 0.5 + shatter * 0.5,
              alpha: fadeOut * 0.95,
              mistDensity: 0.95,
            });
            // 正中央鎮島御山主峰（超大、高聳入雲！）
            drawRealisticMountainPeak(ctx, centerX, h * 0.98, w * 0.62, h * 0.84 * rise, {
              style: 'YUSHAN_SNOW',
              seed: 7.7,
              crackGlow: 0.55 + shatter * 0.45,
              alpha: fadeOut,
              mistDensity: 1,
              rimLight: 1,
            });

            if (p >= impactRatio - 0.06) {
              const bt = (p - (impactRatio - 0.06)) / (1 - (impactRatio - 0.06));
              drawSeismicGroundCracks(ctx, centerX, h * 0.82, bt, w * 0.64, '#f97316', 16);
              drawVolumetricExplosion(ctx, centerX, centerY + 35, bt, Math.min(w, h) * 0.48, '#f97316', '#fef08a');
              drawCinematicSpeedLines(ctx, centerX, centerY, w, h, Math.max(0, 1 - bt * 1.4), '#fde047');
            }

            // 巨型燃燒台灣黑熊「金色 V 勝利手勢」＋巨字「翻 盤」＋漫天造勢選票！
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#fef08a';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 42;
            ctx.lineWidth = 28 * fadeOut + 5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            const vScale = Math.min(1, p * 2.2);
            ctx.beginPath();
            ctx.moveTo(centerX - 220 * vScale, centerY - 140 * vScale);
            ctx.lineTo(centerX, centerY + 110 * vScale);
            ctx.lineTo(centerX + 220 * vScale, centerY - 140 * vScale);
            ctx.stroke();

            ctx.font = '900 96px "Noto Serif TC", serif';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#7c2d12';
            ctx.lineWidth = 8;
            ctx.strokeText('翻 盤', centerX, centerY - 14);
            ctx.fillStyle = `rgba(254, 240, 138, ${fadeOut})`;
            ctx.fillText('翻 盤', centerX, centerY - 14);
            ctx.restore();
            drawGoldenBallots(ctx, w, h, p, 18, fadeOut, '✓');
            break;
          }

          case 'ULT_LOTUS_NECTAR_HEAVEN': {
            // 金雨傾瀉＋數十朵翡翠青蓮在全畫面盛開！
            for (let i = 0; i < 65; i++) {
              const rx = ((i * 113.7) % 1) * w;
              const ry = (((i * 67.3) % 1) * h + p * h * 1.1) % h;
              ctx.strokeStyle = i % 2 === 0 ? '#4ade80' : '#fef08a';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(rx, ry);
              ctx.lineTo(rx - 6, ry + 20);
              ctx.stroke();
            }
            for (let f = 0; f < 9; f++) {
              const fx = w * (0.12 + (f % 5) * 0.19);
              const fy = h * (0.32 + Math.floor(f / 5) * 0.32);
              const sz = (22 + (f % 3) * 10) * Math.min(1, p * 2.2);
              drawLotusFlower(ctx, fx, fy, sz, '#4ade80', fadeOut * 0.85);
            }
            break;
          }

          case 'ULT_AZURE_SKY_THUNDER': {
            for (let i = 0; i < 7; i++) {
              const bx = w * (0.1 + i * 0.13);
              if (Math.abs(Math.sin(p * 24 + i * 1.9)) > 0.25) {
                drawLightning(
                  ctx,
                  bx + Math.sin(i * 3) * 45,
                  0,
                  bx,
                  h * 0.86,
                  Math.floor(p * 18) + i,
                  i % 2 === 0 ? '#67e8f9' : '#fef08a',
                  5.5
                );
              }
            }
            for (let i = 0; i < 36; i++) {
              const fx = ((i * 97 + p * 680) % (w + 60)) - 30;
              const fy = ((i * 53 + p * 380) % (h + 60)) - 30;
              ctx.save();
              ctx.translate(fx, fy);
              ctx.rotate(p * 8 + i);
              ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#38bdf8';
              ctx.beginPath();
              ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            break;
          }

          case 'ULT_TAIYI_GALAXY_SWIRL': {
            // 浩瀚星河太極靈力漩渦
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(p * Math.PI * 3);
            for (let arm = 0; arm < 4; arm++) {
              ctx.rotate(Math.PI / 2);
              ctx.strokeStyle = arm % 2 === 0 ? '#60a5fa' : '#67e8f9';
              ctx.lineWidth = 4;
              ctx.beginPath();
              for (let step = 0; step < 36; step++) {
                const a = step * 0.18;
                const r = step * 11;
                const x = Math.cos(a) * r;
                const y = Math.sin(a) * r;
                if (step === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            }
            ctx.restore();
            drawTaijiBagua(ctx, centerX, centerY, 96, -p * Math.PI * 4, '#67e8f9', '#fef08a', fadeOut, true);
            break;
          }

          case 'ULT_PHOENIX_WINGS_GALE': {
            const spread = Math.min(1, p / 0.5);
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.globalAlpha = fadeOut * 0.88;
            ctx.shadowBlur = 28;
            ctx.shadowColor = '#34d399';
            for (const side of [-1, 1]) {
              for (let f = 0; f < 8; f++) {
                const angle = (-0.75 + f * 0.2) * spread * side;
                const len = Math.min(w, h) * (0.36 + (7 - f) * 0.045) * spread;
                ctx.save();
                ctx.rotate(angle);
                ctx.fillStyle = f % 2 === 0 ? '#34d399' : '#fde047';
                ctx.beginPath();
                ctx.ellipse(side * len * 0.55, 0, len * 0.55, 16 - f, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }
            ctx.restore();
            break;
          }

          case 'ULT_BLUE_MAGPIE_DAWN': {
            // 金霞破曉：藍鵲仙影長尾弧線劃過全螢幕＋萬象回春巨篆＋百花綻放！
            const arcT = Math.min(1, p * 1.3);
            ctx.save();
            ctx.strokeStyle = '#67e8f9';
            ctx.shadowColor = '#67e8f9';
            ctx.shadowBlur = 24;
            ctx.lineWidth = 14 * fadeOut;
            ctx.beginPath();
            ctx.moveTo(w * 0.05, h * 0.72);
            ctx.quadraticCurveTo(centerX, h * 0.04, w * (0.05 + 0.9 * arcT), h * (0.72 - 0.52 * arcT));
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5 * fadeOut;
            ctx.stroke();

            for (let i = 0; i < 12; i++) {
              drawLotusFlower(
                ctx,
                w * (0.08 + i * 0.078),
                h * (0.28 + Math.sin(i * 1.7) * 0.22),
                24 * Math.min(1, p * 2),
                i % 2 === 0 ? '#67e8f9' : '#fef08a',
                fadeOut * 0.8
              );
            }
            ctx.font = '900 74px "Noto Serif TC", serif';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#0f293a';
            ctx.lineWidth = 6;
            ctx.strokeText('民 主 曙 光', centerX, centerY + 12);
            ctx.fillStyle = `rgba(254, 240, 138, ${fadeOut})`;
            ctx.fillText('民 主 曙 光', centerX, centerY + 12);
            ctx.restore();
            drawGoldenBallots(ctx, w, h, p, 24, fadeOut, '✓');
            break;
          }

          case 'ULT_TAIWAN_ALTAR_UNITY': {
            // 發光台灣寶島聖影＋漫天萬民選票＋「守護民主」巨篆昇華全畫面！
            ctx.save();
            ctx.fillStyle = `rgba(74, 222, 128, ${0.32 * fadeOut})`;
            ctx.strokeStyle = '#fef08a';
            ctx.shadowColor = '#4ade80';
            ctx.shadowBlur = 32;
            ctx.lineWidth = 5;
            drawTaiwanOutline(ctx, centerX, centerY, 1.45 * Math.min(1, 0.65 + p * 0.55));
            ctx.font = '900 72px "Noto Serif TC", serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = `rgba(254, 240, 138, ${fadeOut})`;
            ctx.fillText('守 護 民 主', centerX, centerY + 10);
            ctx.restore();
            drawGoldenBallots(ctx, w, h, p, 28, fadeOut, '✓');
            for (let i = 0; i < 45; i++) {
              const px = ((i * 139.5) % 1) * w;
              const py = h - (((i * 83.1) % 1) * h + p * h * 1.1) % h;
              ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#4ade80';
              ctx.beginPath();
              ctx.arc(px, py, 4, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
        }

        // 全畫面高潮白金爆閃＋三重擴散衝擊波！
        const dist = Math.abs(p - impactRatio);
        if (dist < 0.09) {
          ctx.fillStyle = `rgba(255, 252, 232, ${(1 - dist / 0.09) * 0.8})`;
          ctx.fillRect(0, 0, w, h);
        }
        if (p >= impactRatio - 0.04) {
          const wt = (p - (impactRatio - 0.04)) / (1 - (impactRatio - 0.04));
          for (let ring = 0; ring < 3; ring++) {
            const rt = Math.max(0, wt - ring * 0.1);
            if (rt <= 0 || rt >= 1) continue;
            ctx.save();
            ctx.strokeStyle = ring === 0 ? '#ffffff' : config.primaryColor;
            ctx.globalAlpha = (1 - rt) * 0.85;
            ctx.lineWidth = (10 - ring * 2) * (1 - rt) + 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, rt * Math.max(w, h) * 0.72, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      } else {
        /* ====================================================================
         * 常規 1.3~1.85 秒絕技：每招專屬獨立視覺演出！
         * ================================================================== */
        switch (config.mode) {
          case 'LOGIC_BREAK_SLASH': {
            const t = Math.min(1, p / 0.46);
            // 逼真雙重漸細新月劍氣弧斬＋朱紅「破」字碎甲印！
            drawRealisticSlashArc(
              ctx,
              enemyCx + 24,
              enemyCy + 78,
              152,
              -Math.PI * 0.88,
              Math.PI * 0.76,
              t,
              28,
              '#fde047',
              '#f97316',
              fadeOut
            );
            drawRealisticSlashArc(
              ctx,
              enemyCx - 16,
              enemyCy + 64,
              124,
              -Math.PI * 0.18,
              -Math.PI * 0.65,
              Math.max(0, (p - 0.12) / 0.36),
              16,
              '#ffffff',
              '#ef4444',
              fadeOut * 0.85
            );
            if (p > 0.4) {
              const sp = Math.min(1, (p - 0.4) / 0.18);
              drawCivicTruthStamp(
                ctx,
                enemyCx,
                enemyCy + 6,
                '查核',
                '#fde047',
                1.55 - 0.55 * sp,
                fadeOut
              );
            }
            break;
          }

          case 'HEX_WARD_WALL': {
            ctx.save();
            ctx.strokeStyle = '#67e8f9';
            ctx.fillStyle = 'rgba(103, 232, 249, 0.16)';
            ctx.globalAlpha = Math.sin(p * Math.PI);
            ctx.lineWidth = 3;
            for (let row = -1; row <= 1; row++) {
              for (let col = -1; col <= 1; col++) {
                const hx = allyCx + col * 68 + (row % 2) * 34;
                const hy = allyCy + row * 56;
                ctx.beginPath();
                for (let k = 0; k < 6; k++) {
                  const a = (k * Math.PI) / 3;
                  const x = hx + Math.cos(a) * 34;
                  const y = hy + Math.sin(a) * 34;
                  if (k === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }
            }
            ctx.restore();
            break;
          }

          case 'SKY_GOLDEN_NET': {
            const tighten = 1 - Math.min(0.45, p * 0.7);
            ctx.save();
            ctx.strokeStyle = '#f5d882';
            ctx.globalAlpha = fadeOut * 0.92;
            ctx.lineWidth = 3;
            for (let i = -3; i <= 3; i++) {
              ctx.beginPath();
              ctx.moveTo(enemyCx + i * 52 * tighten, enemyCy - 140 * tighten);
              ctx.lineTo(enemyCx + i * 52 * tighten, enemyCy + 140 * tighten);
              ctx.moveTo(enemyCx - 170 * tighten, enemyCy + i * 42 * tighten);
              ctx.lineTo(enemyCx + 170 * tighten, enemyCy + i * 42 * tighten);
              ctx.stroke();
            }
            ctx.restore();
            if (p > 0.35) {
              drawCivicTruthStamp(ctx, enemyCx, enemyCy, '闢謠', '#38bdf8', 0.92, fadeOut * 0.92);
            }
            drawGoldenBallots(ctx, w, h, p, 12, fadeOut * 0.8, '✓');
            break;
          }

          case 'PENTAGRAM_COMBO': {
            const pts = [0, 1, 2, 3, 4].map((i) => {
              const a = -Math.PI / 2 + (i * Math.PI * 4) / 5;
              return [enemyCx + Math.cos(a) * 155, enemyCy + Math.sin(a) * 140];
            });
            const segs = Math.min(5, p * 8.5);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < Math.floor(segs); i++) {
              const a = pts[i];
              const b = pts[(i + 1) % 5];
              const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
              g.addColorStop(0, 'rgba(103, 232, 249, 0.15)');
              g.addColorStop(0.5, '#67e8f9');
              g.addColorStop(1, '#ffffff');
              ctx.strokeStyle = g;
              ctx.shadowColor = '#38bdf8';
              ctx.shadowBlur = 22;
              ctx.lineWidth = 11 * fadeOut + 2;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(a[0], a[1]);
              ctx.lineTo(b[0], b[1]);
              ctx.stroke();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3.5 * fadeOut;
              ctx.stroke();
            }
            ctx.restore();
            break;
          }

          case 'WATER_MIRROR_DRAIN': {
            ctx.save();
            ctx.strokeStyle = '#a7f3d0';
            ctx.fillStyle = 'rgba(167, 243, 208, 0.22)';
            ctx.lineWidth = 4;
            ctx.globalAlpha = fadeOut;
            ctx.beginPath();
            ctx.arc(enemyCx, enemyCy, 95 * Math.min(1, p * 2.5), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (p > 0.35) {
              const t = (p - 0.35) / 0.65;
              for (let i = 0; i < 10; i++) {
                const bx = enemyCx + (allyCx - enemyCx) * t + Math.sin(i * 2 + p * 8) * 28;
                const by = enemyCy + (allyCy - enemyCy) * t + Math.cos(i * 3) * 26;
                ctx.fillStyle = '#4ade80';
                ctx.beginPath();
                ctx.arc(bx, by, 7, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
            break;
          }

          case 'TAIJI_BAGUA_PRESS': {
            drawTaijiBagua(
              ctx,
              enemyCx,
              enemyCy,
              46 + Math.min(120, p * 210),
              p * Math.PI * 3.2,
              '#f5d882',
              '#38bdf8',
              fadeOut * 0.95,
              true
            );
            break;
          }

          case 'SWORD_FORMATION_RAIN': {
            // 22 把發光實體青鋒飛劍拖曳星光尾跡俯衝萬劍歸宗！
            for (let i = 0; i < 22; i++) {
              const delay = (i % 7) * 0.055;
              if (p < delay) continue;
              const t = Math.min(1, (p - delay) / 0.46);
              const sx = enemyCx - 185 + ((i * 41) % 370) - t * 48;
              const sy = enemyCy - 260 + t * 340;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(0.28);
              ctx.globalAlpha = fadeOut;
              ctx.globalCompositeOperation = 'lighter';
              // 劍光殘影長尾
              const trail = ctx.createLinearGradient(0, -110, 0, 26);
              trail.addColorStop(0, 'rgba(56, 189, 248, 0)');
              trail.addColorStop(0.65, 'rgba(56, 189, 248, 0.72)');
              trail.addColorStop(1, '#ffffff');
              ctx.strokeStyle = trail;
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(0, -110);
              ctx.lineTo(0, 24);
              ctx.stroke();
              // 實體劍鋒與金格
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.moveTo(0, 34);
              ctx.lineTo(4.5, -24);
              ctx.lineTo(-4.5, -24);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(-10, -24, 20, 4);
              ctx.restore();
            }
            break;
          }

          case 'LOTUS_DOME_SHIELD': {
            drawLotusFlower(
              ctx,
              allyCx,
              allyCy,
              115 * Math.sin(p * Math.PI),
              'rgba(74, 222, 128, 0.5)',
              0.92
            );
            break;
          }

          case 'CRANE_SWORD_SAGE': {
            const t = Math.min(1, p / 0.65);
            const sx = allyCx + (enemyCx - allyCx) * t;
            const sy = allyCy + (enemyCy - allyCy) * t - Math.sin(t * Math.PI) * 90;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(-2.5);
            ctx.fillStyle = '#5eead4';
            ctx.shadowColor = '#5eead4';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.moveTo(0, -64);
            ctx.lineTo(14, 30);
            ctx.lineTo(-14, 30);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            break;
          }

          case 'IMPERIAL_SEAL_STAMP': {
            const drop = Math.min(1, p / 0.52);
            const sy = enemyCy - 240 + 240 * Math.pow(drop, 2);
            drawCivicTruthStamp(ctx, enemyCx, sy, '公道', '#fef08a', 1.32, fadeOut);
            if (p > 0.48) {
              drawSeismicGroundCracks(ctx, enemyCx, enemyCy + 64, (p - 0.48) / 0.52, 260, '#f5d882', 10);
            }
            break;
          }

          case 'FEIGN_RETREAT_SMOKE': {
            // 滾滾水墨煙幕＋金色誘敵反殺大箭頭！
            for (let i = 0; i < 14; i++) {
              const mx = allyCx - 80 + Math.cos(i * 1.4) * (40 + p * 120);
              const my = allyCy + Math.sin(i * 1.9) * (30 + p * 70);
              ctx.fillStyle = `rgba(226, 232, 240, ${0.42 * fadeOut})`;
              ctx.beginPath();
              ctx.arc(mx, my, 34 + (i % 3) * 14, 0, Math.PI * 2);
              ctx.fill();
            }
            if (p > 0.35) {
              ctx.save();
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 10 * fadeOut;
              ctx.beginPath();
              ctx.moveTo(enemyCx, enemyCy);
              ctx.lineTo(centerX + 40, centerY + 30);
              ctx.stroke();
              ctx.font = '900 59px "Noto Serif TC", serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = `rgba(254, 240, 138, ${fadeOut})`;
              ctx.fillText('誘 敵 出 城 ！', centerX, centerY - 24);
              ctx.restore();
            }
            break;
          }

          case 'LAVA_FISSURE_SMASH': {
            // 御山崩裂擊：背後巍峨巨型御山主峰矗立，熾焰巨斧自蒼穹劈下將山體與大地撕裂爆炎！
            const t = Math.min(1, p / 0.46);
            const rise = 1 - Math.pow(1 - Math.min(1, p / 0.34), 3);
            const cracked = p > 0.42 ? Math.min(1, (p - 0.42) / 0.25) : 0;

            // 巨型逼真御山雪峰（高達畫面 64%！）
            drawRealisticMountainPeak(
              ctx,
              enemyCx + 18,
              enemyCy + h * 0.32,
              Math.min(w * 0.56, 620),
              h * 0.64 * rise,
              {
                style: 'YUSHAN_SNOW',
                seed: 5.5,
                crackGlow: 0.28 + cracked * 0.72,
                alpha: fadeOut * 0.92,
                mistDensity: 0.92,
                rimLight: 0.95,
              }
            );

            // 雙重烈焰新月巨斧縱劈！
            drawRealisticSlashArc(
              ctx,
              enemyCx - 70,
              enemyCy + 6,
              215,
              -Math.PI * 0.6,
              Math.PI * 0.95,
              t,
              44,
              '#fb923c',
              '#dc2626',
              fadeOut
            );
            drawRealisticSlashArc(
              ctx,
              enemyCx - 50,
              enemyCy + 12,
              180,
              -Math.PI * 0.52,
              Math.PI * 0.85,
              Math.max(0, (p - 0.08) / 0.38),
              22,
              '#fef08a',
              '#f97316',
              fadeOut * 0.92
            );

            if (p > 0.42) {
              const bt = (p - 0.42) / 0.58;
              drawSeismicGroundCracks(ctx, enemyCx, enemyCy + 85, bt, 310, '#f97316', 12);
              drawVolumetricExplosion(ctx, enemyCx, enemyCy + 28, bt, 220, '#f97316', '#fef08a');
              drawCinematicSpeedLines(ctx, enemyCx, enemyCy + 20, w, h, Math.max(0, 1 - bt * 1.7), '#fb923c');
            }
            break;
          }

          case 'BRONZE_TEMPLE_BELL': {
            ctx.save();
            ctx.globalAlpha = Math.sin(p * Math.PI) * 0.92;
            ctx.fillStyle = 'rgba(217, 158, 38, 0.35)';
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(allyCx, allyCy - 35, 62, Math.PI, 0);
            ctx.lineTo(allyCx + 76, allyCy + 68);
            ctx.lineTo(allyCx - 76, allyCy + 68);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // 鐘聲擴散金環
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(allyCx, allyCy + 10, 70 + p * 110, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            break;
          }

          case 'RISING_INK_PEAKS': {
            // 百岳震怒：超大、超逼真台灣忠央山脈連峰自地底震撼拔起，雪頂峭壁＋岩漿地脈＋雲海塵浪！
            const rise = 1 - Math.pow(1 - Math.min(1, p / 0.46), 3);
            const peakSpecs = [
              { ox: -w * 0.28, width: w * 0.36, height: h * 0.48, seed: 1.4, style: 'VOLCANIC_CRAG' as const, delay: 0.08 },
              { ox: w * 0.28, width: w * 0.36, height: h * 0.46, seed: 3.1, style: 'VOLCANIC_CRAG' as const, delay: 0.1 },
              { ox: -w * 0.14, width: w * 0.4, height: h * 0.58, seed: 4.7, style: 'YUSHAN_SNOW' as const, delay: 0.04 },
              { ox: w * 0.14, width: w * 0.4, height: h * 0.56, seed: 6.2, style: 'YUSHAN_SNOW' as const, delay: 0.05 },
              { ox: 0, width: w * 0.48, height: h * 0.72, seed: 8.5, style: 'YUSHAN_SNOW' as const, delay: 0 },
            ];
            const rangeCenterX = Math.max(w * 0.34, enemyCx + w * 0.08);
            const groundY = Math.min(h * 0.88, enemyCy + h * 0.42);

            for (const pk of peakSpecs) {
              const localRise = Math.max(0, Math.min(1, (rise - pk.delay) / (1 - pk.delay)));
              drawRealisticMountainPeak(
                ctx,
                rangeCenterX + pk.ox,
                groundY,
                pk.width,
                pk.height * localRise,
                {
                  style: pk.style,
                  seed: pk.seed,
                  crackGlow: p > 0.34 ? 0.85 * fadeOut : 0.35,
                  alpha: fadeOut * 0.96,
                  mistDensity: 0.98,
                  rimLight: 0.95,
                }
              );
            }

            if (p > 0.3) {
              const bt = (p - 0.3) / 0.7;
              drawSeismicGroundCracks(ctx, rangeCenterX, groundY - 12, bt, w * 0.48, '#facc15', 14);
              drawVolumetricExplosion(ctx, enemyCx + 30, enemyCy + 45, bt, 230, '#f97316', '#fef08a');
              drawCinematicSpeedLines(ctx, enemyCx + 20, enemyCy, w, h, Math.max(0, 1 - bt * 1.6), '#fde047');
            }
            break;
          }

          case 'GOLDEN_BEAR_PAW': {
            const sc = 0.72 + Math.min(0.85, p * 1.55);
            ctx.save();
            ctx.translate(enemyCx, enemyCy);
            ctx.scale(sc, sc);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = fadeOut;
            ctx.fillStyle = 'rgba(250, 204, 21, 0.9)';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 32;
            // 主掌墊
            ctx.beginPath();
            ctx.ellipse(0, 24, 58, 44, 0, 0, Math.PI * 2);
            ctx.fill();
            // 五根熊趾爪印＋金光利爪
            for (const [tx, ty] of [
              [-52, -26],
              [-26, -46],
              [0, -54],
              [26, -46],
              [52, -26],
            ]) {
              ctx.beginPath();
              ctx.arc(tx, ty, 17, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            if (p > 0.38) {
              const bt = (p - 0.38) / 0.62;
              drawSeismicGroundCracks(ctx, enemyCx, enemyCy + 56, bt, 240, '#facc15', 10);
              drawCinematicSpeedLines(ctx, enemyCx, enemyCy, w, h, Math.max(0, 1 - bt * 1.8), '#fde047');
            }
            break;
          }

          case 'CRIMSON_VORTEX_DRAIN': {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#ef4444';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 22;
            ctx.lineWidth = 8 * fadeOut;
            for (let i = 0; i < 6; i++) {
              ctx.beginPath();
              ctx.arc(enemyCx, enemyCy, 35 + ((p * 210 + i * 32) % 160), i * 1.3 + p * 6, i * 1.3 + p * 6 + 3.2);
              ctx.stroke();
            }
            if (p > 0.35) {
              const t = (p - 0.35) / 0.65;
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 10 * fadeOut;
              ctx.beginPath();
              ctx.moveTo(enemyCx, enemyCy);
              ctx.quadraticCurveTo(centerX, centerY - 110, enemyCx + (allyCx - enemyCx) * t, enemyCy + (allyCy - enemyCy) * t);
              ctx.stroke();
            }
            ctx.restore();
            break;
          }

          case 'FALLING_BOULDERS': {
            // 忠央山脈壓：5 顆超巨大稜角花崗岩隕石裹挾烈焰氣錐轟然砸地，引爆地裂與爆炎！
            const drop = Math.min(1, p / 0.58);
            const boulders = [
              { ox: -165, oy: 18, delay: 0, r: 58, seed: 1.2 },
              { ox: -60, oy: -22, delay: 0.06, r: 68, seed: 2.8 },
              { ox: 48, oy: 26, delay: 0.11, r: 74, seed: 4.5 },
              { ox: 152, oy: -12, delay: 0.16, r: 62, seed: 6.1 },
              { ox: -4, oy: 42, delay: 0.2, r: 84, seed: 7.9 },
            ];
            for (const b of boulders) {
              const bProg = Math.max(0, Math.min(1, (drop - b.delay) / 0.72));
              if (bProg <= 0) continue;
              const bx = enemyCx + b.ox + (1 - bProg) * 65;
              const by = enemyCy + b.oy - 360 + Math.pow(bProg, 1.85) * 395;

              ctx.save();
              ctx.globalAlpha = fadeOut;
              // 炙熱高空墜落火尾與白熱氣錐
              ctx.globalCompositeOperation = 'lighter';
              const tail = ctx.createLinearGradient(bx + 36, by - b.r * 3.2, bx, by + b.r * 0.4);
              tail.addColorStop(0, 'rgba(239, 68, 68, 0)');
              tail.addColorStop(0.55, 'rgba(249, 115, 22, 0.82)');
              tail.addColorStop(1, '#fef08a');
              ctx.fillStyle = tail;
              ctx.beginPath();
              ctx.moveTo(bx - b.r * 0.92, by);
              ctx.lineTo(bx + 36, by - b.r * 3.3);
              ctx.lineTo(bx + b.r * 0.92, by);
              ctx.closePath();
              ctx.fill();

              // 逼真多邊形稜角花崗巨岩（非單調圓球！）
              ctx.globalCompositeOperation = 'source-over';
              ctx.translate(bx, by);
              ctx.rotate(bProg * 2.2 + b.seed);
              const pts: Array<[number, number]> = [];
              const verts = 9;
              for (let v = 0; v < verts; v++) {
                const va = (v / verts) * Math.PI * 2;
                const vr = b.r * (0.8 + Math.abs(Math.sin(b.seed * 7 + v * 3.1)) * 0.28);
                pts.push([Math.cos(va) * vr, Math.sin(va) * vr]);
              }
              const rg = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.1, 0, 0, b.r * 1.1);
              rg.addColorStop(0, '#d6cfc7');
              rg.addColorStop(0.45, '#6b625a');
              rg.addColorStop(0.85, '#29221e');
              rg.addColorStop(1, '#140f0d');
              ctx.fillStyle = rg;
              ctx.strokeStyle = '#fb923c';
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // 岩球表面熾熱裂縫
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(-b.r * 0.45, -b.r * 0.2);
              ctx.lineTo(0, b.r * 0.05);
              ctx.lineTo(b.r * 0.4, -b.r * 0.3);
              ctx.moveTo(0, b.r * 0.05);
              ctx.lineTo(b.r * 0.25, b.r * 0.5);
              ctx.stroke();
              ctx.restore();
            }

            if (p > 0.48) {
              const bt = (p - 0.48) / 0.52;
              drawSeismicGroundCracks(ctx, enemyCx, enemyCy + 75, bt, 330, '#fb923c', 12);
              drawVolumetricExplosion(ctx, enemyCx, enemyCy + 20, bt, 240, '#f97316', '#fef08a');
              drawCinematicSpeedLines(ctx, enemyCx, enemyCy + 20, w, h, Math.max(0, 1 - bt * 1.7), '#fb923c');
            }
            break;
          }

          case 'FLAMING_HALO_KING': {
            ctx.save();
            ctx.translate(allyCx, allyCy);
            ctx.rotate(p * Math.PI * 2.5);
            ctx.globalAlpha = Math.sin(p * Math.PI);
            ctx.strokeStyle = '#f97316';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 22;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(0, 0, 88, 0, Math.PI * 2);
            ctx.stroke();
            for (let i = 0; i < 12; i++) {
              const a = (i * Math.PI) / 6;
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.arc(Math.cos(a) * 98, Math.sin(a) * 98, 9, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            break;
          }

          case 'FROST_CLIFF_AXE': {
            // 薛山斷崖斧：巍峨冰封薛山絕壁矗立背景＋雙重寒霜新月巨斧撕裂＋漫天稜形冰晶爆裂！
            const t = Math.min(1, p / 0.48);
            const rise = 1 - Math.pow(1 - Math.min(1, p / 0.36), 3);
            drawRealisticMountainPeak(
              ctx,
              enemyCx + 14,
              enemyCy + h * 0.3,
              Math.min(w * 0.52, 560),
              h * 0.58 * rise,
              {
                style: 'YUSHAN_SNOW',
                seed: 9.4,
                crackGlow: p > 0.4 ? 0.7 * fadeOut : 0.15,
                alpha: fadeOut * 0.88,
                mistDensity: 0.9,
                rimLight: 1,
              }
            );
            drawRealisticSlashArc(
              ctx,
              enemyCx,
              enemyCy,
              195,
              -Math.PI * 0.94,
              Math.PI * 1.22,
              t,
              40,
              '#7dd3fc',
              '#38bdf8',
              fadeOut
            );
            drawRealisticSlashArc(
              ctx,
              enemyCx + 18,
              enemyCy + 10,
              155,
              -Math.PI * 0.12,
              -Math.PI * 0.95,
              Math.max(0, (p - 0.1) / 0.38),
              22,
              '#ffffff',
              '#bae6fd',
              fadeOut * 0.9
            );
            // 稜形寒霜冰晶爆裂＋寒冰地裂
            if (p > 0.44) {
              const bt = (p - 0.44) / 0.56;
              drawSeismicGroundCracks(ctx, enemyCx, enemyCy + 76, bt, 270, '#7dd3fc', 10);
              drawCinematicSpeedLines(ctx, enemyCx, enemyCy, w, h, Math.max(0, 1 - bt * 1.8), '#bae6fd');
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = fadeOut;
              ctx.shadowColor = '#7dd3fc';
              ctx.shadowBlur = 22;
              for (let i = 0; i < 18; i++) {
                const a = (i / 18) * Math.PI * 2;
                const dist = bt * 340;
                const ix = enemyCx + Math.cos(a) * dist;
                const iy = enemyCy + Math.sin(a) * dist;
                ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#bae6fd';
                ctx.beginPath();
                ctx.moveTo(ix, iy - 22);
                ctx.lineTo(ix + 11, iy);
                ctx.lineTo(ix, iy + 22);
                ctx.lineTo(ix - 11, iy);
                ctx.closePath();
                ctx.fill();
              }
              ctx.restore();
            }
            break;
          }

          case 'EMERALD_RAIN_RIPPLE': {
            ctx.save();
            ctx.globalAlpha = fadeOut;
            for (let i = 0; i < 36; i++) {
              const rx = allyCx - 190 + ((i * 53) % 380);
              const ry = allyCy - 210 + ((p * 360 + i * 25) % 310);
              ctx.strokeStyle = i % 2 === 0 ? '#4ade80' : '#a7f3d0';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(rx, ry);
              ctx.lineTo(rx - 5, ry + 16);
              ctx.stroke();
            }
            for (let r = 0; r < 3; r++) {
              const rt = (p * 1.5 + r * 0.3) % 1;
              ctx.strokeStyle = '#86efac';
              ctx.lineWidth = 3 * (1 - rt);
              ctx.beginPath();
              ctx.ellipse(allyCx, allyCy + 42, 40 + rt * 170, 14 + rt * 45, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
            break;
          }

          case 'AZURE_MANA_PILLAR': {
            ctx.save();
            const g = ctx.createLinearGradient(allyCx - 70, 0, allyCx + 70, 0);
            g.addColorStop(0, 'rgba(96,165,250,0)');
            g.addColorStop(0.5, `rgba(96,165,250,${0.65 * Math.sin(p * Math.PI)})`);
            g.addColorStop(1, 'rgba(96,165,250,0)');
            ctx.fillStyle = g;
            ctx.fillRect(allyCx - 70, 0, 140, h);
            for (let i = 0; i < 16; i++) {
              const sy = allyCy + 90 - ((p * 280 + i * 24) % 240);
              const sx = allyCx + Math.sin(p * 12 + i) * 52;
              ctx.fillStyle = '#e0f2fe';
              ctx.beginPath();
              ctx.arc(sx, sy, 4, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            break;
          }

          case 'SPEED_WIND_ARROWS': {
            // 掃街／空戰動員聲浪＋金色催票光箭！
            drawRallySoundWaves(ctx, allyCx, allyCy, p, '#38bdf8', '#fef08a', fadeOut);
            ctx.save();
            ctx.globalAlpha = fadeOut;
            for (let i = 0; i < 6; i++) {
              const ax = allyCx + 170 - ((p * 420 + i * 75) % 390);
              const ay = allyCy - 75 + i * 28;
              ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#fef08a';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(ax + 70, ay);
              ctx.lineTo(ax, ay);
              ctx.lineTo(ax + 18, ay - 10);
              ctx.moveTo(ax, ay);
              ctx.lineTo(ax + 18, ay + 10);
              ctx.stroke();
            }
            ctx.restore();
            drawGoldenBallots(ctx, w, h, p, 10, fadeOut * 0.78, '✓');
            break;
          }

          case 'TWIN_MOON_BLADES': {
            const t = Math.min(1, p / 0.65);
            for (const dir of [-1, 1]) {
              const bx = allyCx + (enemyCx - allyCx) * t;
              const by = allyCy + (enemyCy - allyCy) * t + Math.sin(t * Math.PI) * 95 * dir;
              ctx.save();
              ctx.translate(bx, by);
              ctx.rotate(p * 18 * dir);
              ctx.strokeStyle = dir < 0 ? '#2dd4bf' : '#7dd3fc';
              ctx.lineWidth = 8;
              ctx.beginPath();
              ctx.arc(0, 0, 32, 0, Math.PI * 1.1);
              ctx.stroke();
              ctx.restore();
            }
            break;
          }

          case 'SPIRIT_FOUNTAIN_MP': {
            ctx.save();
            ctx.globalAlpha = fadeOut;
            for (let i = 0; i < 24; i++) {
              const bx = allyCx - 130 + ((i * 47) % 260);
              const by = allyCy + 75 - ((p * 260 + i * 22) % 230);
              ctx.strokeStyle = '#93c5fd';
              ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(bx, by, 6 + (i % 5) * 2.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
            break;
          }

          case 'GOLDEN_MUSIC_REVIVE': {
            ctx.save();
            ctx.globalAlpha = fadeOut;
            const notes = ['♪', '♫', '♩', '♬'];
            ctx.font = 'bold 47px serif';
            for (let i = 0; i < 12; i++) {
              const nx = allyCx - 160 + ((i * 57) % 320);
              const ny = allyCy + 60 - p * 180 + Math.sin(i * 2) * 35;
              ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#86efac';
              ctx.fillText(notes[i % notes.length], nx, ny);
            }
            ctx.restore();
            break;
          }

          case 'FEATHER_TORNADO': {
            ctx.save();
            ctx.globalAlpha = fadeOut;
            for (let layer = 0; layer < 8; layer++) {
              const ly = enemyCy + 90 - layer * 28;
              const rx = 38 + layer * 18;
              ctx.strokeStyle = layer % 2 === 0 ? '#38bdf8' : '#e0f2fe';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.ellipse(
                enemyCx + Math.sin(p * 16 + layer) * 14,
                ly,
                rx,
                14,
                0,
                0,
                Math.PI * 2
              );
              ctx.stroke();
            }
            ctx.restore();
            break;
          }

          case 'WIND_GEAR_HASTE': {
            ctx.save();
            ctx.translate(allyCx, allyCy);
            ctx.globalAlpha = Math.sin(p * Math.PI);
            for (const [r, speed, col] of [
              [110, 4, '#34d399'],
              [72, -6, '#fde047'],
            ] as const) {
              ctx.save();
              ctx.rotate(p * Math.PI * speed);
              ctx.strokeStyle = col;
              ctx.lineWidth = 5;
              ctx.setLineDash([18, 12]);
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            ctx.restore();
            break;
          }
        }
      }

      // 階段 C：全絕技共用電影級命中衝擊波＋變形鏡頭耀斑＋放射速度線＋物理粒子演算法渲染！
      if (p >= impactRatio - 0.05) {
        const impProg = Math.min(1, (p - (impactRatio - 0.05)) / Math.max(0.25, 1 - (impactRatio - 0.05)));
        if (!onAlly && impProg < 0.45) {
          drawCinematicSpeedLines(
            ctx,
            impactX,
            impactY,
            w,
            h,
            (1 - impProg / 0.45) * (config.isUltimate ? 0.92 : 0.56),
            config.primaryColor
          );
        }
        drawImpactShockwaveAndFlare(
          ctx,
          impactX,
          impactY,
          impProg,
          config.primaryColor,
          config.secondaryColor,
          config.isUltimate ? 1.85 : 1.18
        );
      }

      // 物理粒子系統更新與繪製（含加色火花、飛羽、花瓣、餘燼與冰晶）
      particles.updateAndDraw(ctx, dt);

      // 40 級以上全畫面大招：前段滑入 1080p 主角立繪斜切奧義 Cut-In！
      if (config.isUltimate) {
        drawHeroUltimateCutIn(
          ctx,
          w,
          h,
          p,
          casterHeroId,
          config.primaryColor,
          config.secondaryColor
        );
      }

      if (elapsed < config.durationMs) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [config, casterName, skill.target]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 48,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />

      {config.isUltimate ? (
        <div
          className="ultimate-cutin-anim"
          style={
            {
              '--skill-dur': `${config.durationMs}ms`,
              position: 'absolute',
              top: '12%',
              left: 0,
              right: 0,
              padding: '14px 20px',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(92, 18, 16, 0.92) 18%, rgba(28, 14, 8, 0.96) 50%, rgba(92, 18, 16, 0.92) 82%, transparent 100%)',
              borderTop: `2.5px solid ${config.primaryColor}`,
              borderBottom: `2.5px solid ${config.primaryColor}`,
              boxShadow: `0 0 36px ${config.primaryColor}`,
              textAlign: 'center',
            } as React.CSSProperties
          }
        >
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: config.secondaryColor,
              letterSpacing: 5,
              marginBottom: 4,
            }}
          >
            ✦ 絕 世 奧 義・{casterName}（{config.sealText}） ✦
          </div>
          <div
            style={{
              fontSize: 53,
              fontWeight: 900,
              color: '#fff8db',
              textShadow: `0 0 18px ${config.primaryColor}, 0 4px 10px #000`,
            }}
          >
            {skill.name}
          </div>
        </div>
      ) : (
        <div
          className="wood-panel skill-banner-anim"
          style={
            {
              '--skill-dur': `${config.durationMs}ms`,
              position: 'absolute',
              top: '15%',
              left: '50%',
              padding: '7px 26px',
              textAlign: 'center',
              borderColor: config.primaryColor,
            } as React.CSSProperties
          }
        >
          <span
            style={{
              fontSize: 26,
              color: '#d6c3a5',
              marginRight: 10,
              fontWeight: 700,
            }}
          >
            {casterName}・{config.sealText}
          </span>
          <span
            style={{
              fontSize: 40,
              fontWeight: 900,
              color: config.primaryColor,
              letterSpacing: 3,
              textShadow: '0 2px 6px rgba(0,0,0,0.8)',
            }}
          >
            「{skill.name}」
          </span>
        </div>
      )}
    </div>
  );
};
