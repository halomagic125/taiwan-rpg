import type {
  BossEncounterDef,
  BossId,
  ChapterNumber,
  RecruitableCompanionId,
} from '../types/game';

export interface ChapterMeta {
  chapter: ChapterNumber;
  label: string;
  title: string;
  objective: string;
}

export const SPIRIT_EVENT_POS = { x: 11, y: 38 };

export const SPIRIT_COMPANION_INFO = {
  name: '凰潔小靈',
  title: '草根民意靈光',
  storyLines: [
    {
      speaker: '神博羊',
      text: '剛從書院與民防講堂轉入江湖奔走，連日宣講早已嗓音沙啞……咦？高熊北郊官道上怎麼有一團溫暖的碧綠靈光？',
    },
    {
      speaker: '凰潔小靈',
      text: '少俠別怕！我是凝聚街頭巷尾市民善意的「凰潔小靈」。方才被鋪天蓋地的謠言水靈追得差點消散，多虧你的正氣替我解圍！',
    },
    {
      speaker: '神博羊',
      text: '一路走來質疑與抹黑從沒停過，但只要還有人願意傾聽真相，這段路就值得走下去。你不介意的話，就與我同行吧！',
    },
    {
      speaker: '凰潔小靈',
      text: '太好了！今後我就漂浮在神博羊身旁——戰鬥時自動發射碧玉靈彈幫忙闢謠破敵，看到你奔波受傷時也會自動灑下玉露為你補血打氣！',
    },
  ],
};

export const CHAPTER_OBJECTIVES: Record<ChapterNumber, ChapterMeta> = {
  1: {
    chapter: 1,
    label: '第一章（2024 議堂風雲）',
    title: '書生入世・南疆啟程',
    objective: '拜訪仙人秘洞領悟破邪邏輯，突破中嵐關隘並招募民防夥伴「王翼川」！',
  },
  2: {
    chapter: 2,
    label: '第二章（2025 暗影試煉）',
    title: '直面恐嚇・跨越琢水溪',
    objective: '搭救受謠言所困的長輩取得寶箱秘笈，頂住跟監與風暴突破北鐘關隘招募「舞思瑤」！',
  },
  3: {
    chapter: 3,
    label: '第三章（2026 蓄勢破局）',
    title: '走遍山海・破城誘敵',
    objective: '上山伐木造船赴離島取兵法秘書，並合成炸藥開通隧道，以「詐敗誘敵計」突破首都關卡！',
  },
  4: {
    chapter: 4,
    label: '第四章（2026 太北選戰）',
    title: '洋流匯聚・決戰太北市',
    objective: '於太北靈壇凝聚市民願景，正式踏入太北市選戰決戰舞台，迎戰九幽幻象魔尊！',
  },
  5: {
    chapter: 5,
    label: '終章・全島制霸',
    title: '太北深耕・寶島昇平',
    objective: '太北選戰大捷並扎根「太北研究院」，全台灣七大縣市暢通，準備迎戰未來跨海考驗！',
  },
};

export const BOSS_ENCOUNTERS: Record<BossId, BossEncounterDef> = {
  south_boss: {
    id: 'south_boss',
    title: '第一關關主・議堂鐵甲魁',
    locationName: '中嵐關隘（2024 議事風雲）',
    preBattleLines: [
      {
        speaker: '熾嵌鐵甲魁（第一關關主）',
        text: '來者止步！2024 議事風波正熾，你一介書生初出講壇就敢跨入政壇江湖，可知前路推擠衝突、口水四飛有多艱險？',
      },
      {
        speaker: '神博羊',
        text: '正因見過議堂程序紛爭與滿天資訊迷霧，我才更不能退縮！哪怕孤身奔走、滿身疲憊，我也要用「事實查核斬」講清每一個道理！',
      },
      {
        speaker: '熾嵌鐵甲魁（第一關關主）',
        text: '好個不知天高地厚的書生！先過得了我這關重甲考驗，再談北上之路吧！',
      },
    ],
    enemies: [
      {
        id: 'boss_south_main',
        name: '熾嵌鐵甲魁',
        region: 'SOUTH',
        level: 15,
        maxHp: 580,
        atk: 56,
        def: 30,
        spd: 24,
        expReward: 260,
        goldReward: 380,
        spriteKey: 'boss_south',
        flavorText: '鎮守中嵐關隘的威武鐵甲關主（建議 Lv.15 以上並換第 1~2 階裝備）。',
        isBoss: true,
      },
      {
        id: 'boss_south_guard',
        name: '南關水靈衛',
        region: 'SOUTH',
        level: 13,
        maxHp: 240,
        atk: 40,
        def: 20,
        spd: 21,
        expReward: 110,
        goldReward: 140,
        spriteKey: 'slime',
        flavorText: '聽從關主號令的護關水靈。',
      },
    ],
  },

  central_boss: {
    id: 'central_boss',
    title: '第二關關主・暗影琢水玄蛟王',
    locationName: '北鐘關隘（2025 暗影與輿論風暴）',
    preBattleLines: [
      {
        speaker: '琢水玄蛟王（第二關關主）',
        text: '桀桀……2025 年這一路不好受吧？暗處微型偷拍跟監、跨境恐嚇信威脅家人，加上全台罷免與輿論風暴——你竟還沒被打垮？',
      },
      {
        speaker: '王翼川',
        text: '卑鄙妖物！使這種跟監恐嚇的陰險手段，最讓俺王翼川看不起！神博羊兄弟別怕，民主防線鐵壁永遠替你擋住暗箭！',
      },
      {
        speaker: '神博羊',
        text: '最煎熬的夜我都挺過來了！恐懼嚇不倒守護家園的決心——今日就斬破這場 2025 暗影風暴，向北挺進！',
      },
    ],
    enemies: [
      {
        id: 'boss_central_main',
        name: '琢水玄蛟王',
        region: 'CENTRAL',
        level: 32,
        maxHp: 2400,
        atk: 132,
        def: 78,
        spd: 34,
        expReward: 780,
        goldReward: 1100,
        spriteKey: 'boss_central',
        flavorText: '盤踞中泰灣北關的玄鱗妖王（建議 Lv.30 以上並換第 3 階琢水寒鋼裝備）。',
        isBoss: true,
      },
      {
        id: 'boss_central_add',
        name: '中州竹妖衛',
        region: 'CENTRAL',
        level: 28,
        maxHp: 980,
        atk: 98,
        def: 56,
        spd: 30,
        expReward: 320,
        goldReward: 420,
        spriteKey: 'bamboo',
        flavorText: '玄蛟王麾下的竹林銳士。',
      },
    ],
  },

  new_taipei_boss: {
    id: 'new_taipei_boss',
    title: '第三關關主・丹水鎮關大將',
    locationName: '首督御門關（2026 選前板塊高牆）',
    preBattleLines: [
      {
        speaker: '丹水鎮關大將（第三關守門人）',
        text: '竟真被你們炸開山洞闖到首都門前！但太北市向來壁壘森嚴、基本盤堅如鐵城，本將「固守城池」不與你正面交鋒，看你這政治素人如何攻入！',
      },
      {
        speaker: '舞思瑤',
        text: '傳統打法確實敲不開這座高牆！還好我們不辭辛勞上山伐木、造船渡海到蓬壺離島取得了《兵法秘書》！',
      },
      {
        speaker: '神博羊',
        text: '兩年多來跑遍街頭、開直播闢謠、忍辱負重走到今天，絕不在此止步！準備施放非典型奇計「詐敗誘敵計」，把守軍引出城外正面對決，奪下首都選戰門票！',
      },
    ],
    enemies: [
      {
        id: 'boss_new_taipei_main',
        name: '丹水鎮關大將',
        region: 'NORTH',
        level: 48,
        maxHp: 5600,
        atk: 228,
        def: 138,
        spd: 44,
        expReward: 1650,
        goldReward: 2200,
        spriteKey: 'boss_gatekeeper',
        flavorText: '手握首都通行令的北疆名將（建議 Lv.45 以上並換第 4~5 階仙裝）。',
        isBoss: true,
      },
      {
        id: 'boss_new_taipei_add1',
        name: '護尾紅燈護法',
        region: 'NORTH',
        level: 45,
        maxHp: 2200,
        atk: 178,
        def: 108,
        spd: 40,
        expReward: 680,
        goldReward: 850,
        spriteKey: 'lantern',
        flavorText: '協助守門的幽焰護法。',
      },
    ],
  },

  taipei_final_boss: {
    id: 'taipei_final_boss',
    title: '最終大魔王・九幽幻象魔尊',
    locationName: '太北市・2026 首都選戰最終殿',
    preBattleLines: [
      {
        speaker: '九幽幻象魔尊',
        text: '桀桀桀……沒想到歷經 2024 議堂風雲、2025 暗影跟監與恐嚇風波，你竟真的闖過重重關隘，站上了 2026 太北市選戰的最終舞台！',
      },
      {
        speaker: '九幽幻象魔尊',
        text: '整個首都上空的認知迷霧、冷漠高牆與撕裂流言皆由本尊織就！你這一路嗓啞腿痠、屢遭質疑，憑什麼挑戰這場最艱難的太北選戰？',
      },
      {
        speaker: '王翼川',
        text: '少在那邊唱衰！神博羊兄弟每一步都是靠雙腳走出來、用民防與真心拼出來的！看俺用開天巨斧劈散你的黑霧！',
      },
      {
        speaker: '舞思瑤',
        text: '看那漫天匯聚的「洋流」星光！數十萬關注公共議題、AI 願景與城市韌性的市民都在看著我們，絕不會讓你蒙蔽太北！',
      },
      {
        speaker: '神博羊',
        text: '三年風雨歷練，從學者講壇、議事攻防、暗夜考驗，一路拼到今日的太北市選戰！無論前路多艱辛，為了讓真相與希望在太北扎根——出劍吧，九幽幻象魔尊！',
      },
    ],
    enemies: [
      {
        id: 'boss_final_left',
        name: '迷霧妖燈侍',
        region: 'NORTH',
        level: 62,
        maxHp: 5600,
        atk: 310,
        def: 195,
        spd: 48,
        expReward: 1600,
        goldReward: 2000,
        spriteKey: 'lantern',
        flavorText: '魔尊左側的極階幻焰妖侍（Lv.62）。',
      },
      {
        id: 'boss_final_lord',
        name: '九幽幻象魔尊',
        region: 'NORTH',
        level: 65,
        maxHp: 15800,
        atk: 395,
        def: 250,
        spd: 58,
        expReward: 4200,
        goldReward: 6800,
        spriteKey: 'boss_demon_lord',
        flavorText: '籠罩太北上空的終極魔尊（需 Lv.60 以上並備齊第 6~7 階神兵神鎧方能一戰！）。',
        isBoss: true,
      },
      {
        id: 'boss_final_right',
        name: '黑竹魔劍衛',
        region: 'NORTH',
        level: 62,
        maxHp: 6000,
        atk: 320,
        def: 205,
        spd: 46,
        expReward: 1600,
        goldReward: 2000,
        spriteKey: 'bamboo',
        flavorText: '魔尊右側的極階魔劍護衛（Lv.62）。',
      },
    ],
  },
};

export interface HeroRecruitmentEventDef {
  id: RecruitableCompanionId;
  name: string;
  epithet: string;
  calligraphyLine: string;
  entranceBanner: string;
  weaponLabel: string;
  roleLabel: string;
  accentColor: string;
  secondaryColor: string;
  signatureSkills: Array<{ name: string; desc: string }>;
  storyLines: Array<{ speaker: string; text: string }>;
  joinToastTitle: string;
  joinToastBody: string;
}

export const HERO_RECRUITMENT_EVENTS: Record<
  RecruitableCompanionId,
  HeroRecruitmentEventDef
> = {
  xiongbati: {
    id: 'xiongbati',
    name: '王翼川',
    epithet: '御山民防戰將・黑熊金剛',
    calligraphyLine: '破 山 裂 地 ・ 民 防 鐵 壁',
    entranceBanner: '御山黑熊戰將・王翼川 霸氣參上！',
    weaponLabel: '專屬武器：開山重斧（雙手巨斧）',
    roleLabel: '定位：超高物傷破陣・全隊堅盾護衛',
    accentColor: '#f59e0b',
    secondaryColor: '#dc2626',
    signatureSkills: [
      { name: '掃街聲浪破', desc: '單體超高倍物理重劈，專破高防強敵' },
      { name: '民主防線鐵壁', desc: '自身大幅減傷 55%，挺身護住夥伴' },
      { name: '全台造勢震怒', desc: '巨斧震裂大地，橫掃敵方全體物傷' },
    ],
    storyLines: [
      {
        speaker: '王翼川',
        text: '哈哈哈！痛快！俺在御山腳下練斧多日，遠遠就看見中嵐關隘劍氣沖霄——方才你孤身一人擋住熾嵌鐵甲魁與議堂紛亂，當真好膽識！',
      },
      {
        speaker: '神博羊',
        text: '閣下雙肩金龍鎧甲、胸前一道雪白 V 字月紋……難道您就是守護台灣山林與民防義勇的「王翼川」前輩？',
      },
      {
        speaker: '王翼川',
        text: '別叫什麼前輩！俺最敬重不畏流言與強權、說到做到的真漢子！前頭琢水溪以北妖霧更重、暗箭難防，豈能讓你這書生獨自硬扛？',
      },
      {
        speaker: '王翼川',
        text: '從今日起，俺王翼川的開山巨斧與「民主防線鐵壁」就交給你調遣！兄弟並肩同行，一路劈開迷霧殺向太北！',
      },
    ],
    joinToastTitle: '✦ 第一章通關・王翼川正式加入戰隊！✦',
    joinToastBody:
      '中嵐關隘已敞開，豪邁戰將「王翼川」攜開山巨斧正式入隊！快跨越琢水溪前往中泰灣（台鐘）與北鐘關隘展開第二章征途！',
  },

  qingyuling: {
    id: 'qingyuling',
    name: '舞思瑤',
    epithet: '台灣藍鵲靈使・青年風訊',
    calligraphyLine: '蒼 穹 藍 羽 ・ 疾 風 甘 霖',
    entranceBanner: '台灣藍鵲靈使・舞思瑤 翩然降臨！',
    weaponLabel: '專屬武器：靈羽古扇（藍鵲仙扇）',
    roleLabel: '定位：全隊治療補血・回魔加速核心',
    accentColor: '#38bdf8',
    secondaryColor: '#2dd4bf',
    signatureSkills: [
      { name: '即時澄清甘霖', desc: '降下仙露甘霖，大幅回復我方全體生命' },
      { name: '理性思辨淨化', desc: '澄澈靈氣注體，快速回復單體大量真氣' },
      { name: '空戰動員鼓舞', desc: '藍鵲乘風鼓舞全隊，集氣條瞬間 +35%' },
    ],
    storyLines: [
      {
        speaker: '舞思瑤',
        text: '漫天藍鵲羽落，琢水溪的暗影風暴終於散去……神博羊少俠、翼川兄，你們在 2025 這場暗夜考驗裡真的挺過來了呢！',
      },
      {
        speaker: '王翼川',
        text: '喔喔！這位仙氣飄飄、手持藍鵲羽扇的姑娘是……？方才激戰時，俺彷彿就感到一陣清風替俺們拂去疲憊！',
      },
      {
        speaker: '舞思瑤',
        text: '小女子名為「舞思瑤」，長期穿梭全台青年社群與網路雲端，傳遞真實訊息與希望之風。這一路看你們頂住跟監與抹黑卻從未低頭，早已打動無數年輕夥伴！',
      },
      {
        speaker: '舞思瑤',
        text: '北泰灣與東泰灣道路已然開啟，接下來攻入首都絕非易事——請讓我以「即時澄清甘霖」與「空戰動員鼓舞」加入隊伍，三人戰隊正式集結，掀起席捲太北的洋流吧！',
      },
    ],
    joinToastTitle: '✦ 第二章通關・舞思瑤加入，三人戰隊集結！✦',
    joinToastBody:
      '東泰灣（花連）與北泰灣（桃源、星北）道路全線解鎖！「舞思瑤」翩然入隊，三人戰隊正式湊齊！往第三章「環島造船與炸藥開山」邁進！',
  },

  yulu: {
    id: 'yulu',
    name: '凰潔小靈',
    epithet: '草根民意靈光・守護仙靈',
    calligraphyLine: '碧 玉 晨 露 ・ 如 影 隨 形',
    entranceBanner: '草根守護精靈・凰潔小靈 結伴同行！',
    weaponLabel: '專屬能力：無需消耗回合・全程自動協戰',
    roleLabel: '定位：戰鬥自動靈彈攻擊＋危急自動補血',
    accentColor: '#34d399',
    secondaryColor: '#fef08a',
    signatureSkills: [
      { name: '碧玉靈彈', desc: '戰鬥中自動朝敵方發射靈彈追加傷害' },
      { name: '晨露療癒', desc: '夥伴生命受損時自動灑下玉露回復 HP' },
      { name: '靈光護主', desc: '全程漂浮於神博羊身旁，不佔據行動回合' },
    ],
    storyLines: [
      {
        speaker: '凰潔小靈',
        text: '叮鈴鈴～謝謝神博羊少俠答應帶我一起同行！我會把全台灣街頭巷尾最溫暖的善意，化作點點碧玉晨露永遠守護在你身邊！',
      },
      {
        speaker: '神博羊',
        text: '有你在身旁鼓舞，縱使前路漫漫、流言四起，我也更有勇氣邁出下一步！我們出發吧，凰潔小靈！',
      },
    ],
    joinToastTitle: '✨ 守護精靈「凰潔小靈」正式結伴同行！',
    joinToastBody:
      '凰潔小靈已飛至神博羊身旁！此後每場戰鬥都會自動施放「碧玉靈彈」助陣攻擊，並在我方受傷時自動灑下「晨露療癒」補血！',
  },
};
