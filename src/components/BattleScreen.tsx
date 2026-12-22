import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { musicEngine } from '../audio/musicEngine';
import { getRecommendedTierForLevel } from '../data/equipment';
import {
  MAX_LEVEL,
  applyExpAndLevelUps,
  getEffectiveStats,
  getNextSkillToLearn,
} from '../data/party';
import {
  drawEnemyPixelArt,
  drawHeroBattleArt,
  drawHeroPortrait,
  drawSpiritPixelArt,
  subscribeHdAssetsReady,
} from '../graphics/pixelArt';
import { BasicAttackVfxOverlay } from './BasicAttackVfxOverlay';
import {
  SkillEffectOverlay,
  getSkillAnimationConfig,
  type SkillAnimConfig,
} from './SkillEffectOverlay';
import type {
  BattleResult,
  BossId,
  EnemySpriteKey,
  EnemyTemplate,
  HeroId,
  LevelUpRecord,
  PartyMember,
  QuestProgress,
  SkillDef,
} from '../types/game';

interface BattleScreenProps {
  party: PartyMember[];
  enemies: EnemyTemplate[];
  hasSpiritCompanion: boolean;
  quests: QuestProgress;
  bossId?: BossId;
  bossTitle?: string;
  isCompact?: boolean;
  onBattleEnd: (result: BattleResult) => void;
}

interface AllyCombatant extends PartyMember {
  atb: number; // 0..100
  defending: boolean;
  shieldHits: number; // 反抹黑防謠陣（全體減傷 35%）
  ironWallHits: number; // 民主防線鐵壁（自身減傷 55%）
}

interface EnemyCombatant {
  uid: string;
  templateId: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  expReward: number;
  goldReward: number;
  spriteKey: EnemySpriteKey;
  atb: number; // 0..100
  defDownTurns: number; // 事實查核斬破防狀態
  fortifiedInCastle: boolean; // 第三關專屬：固守城池中（需施放「詐敗誘敵計」誘出城外，攻擊才有效！）
}

interface FloatingText {
  id: number;
  targetId: string; // HeroId or enemy.uid
  text: string;
  color: string;
  large?: boolean;
}

type BattlePhase =
  | 'TICKING'
  | 'PLAYER_MENU'
  | 'ANIMATING'
  | 'VICTORY'
  | 'DEFEAT'
  | 'ESCAPED';

type MenuMode = 'ROOT' | 'SKILLS' | 'TARGET_ENEMY' | 'TARGET_ALLY';

/* ==================== 小型像素圖元元件 ==================== */

const HeroPortraitCanvas: React.FC<{ heroId: HeroId; size?: number }> = ({
  heroId,
  size = 86,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const render = () => drawHeroPortrait(ctx, heroId, 3);
    render();
    return subscribeHdAssetsReady(render);
  }, [heroId]);
  return (
    <canvas
      ref={ref}
      width={256}
      height={256}
      style={{
        display: 'block',
        width: size,
        height: size,
        border: '2px solid #f5d882',
        background: '#1c100a',
        borderRadius: 5,
        boxShadow: '0 3px 12px rgba(0, 0, 0, 0.7)',
        flexShrink: 0,
      }}
    />
  );
};

const HeroBattleSprite: React.FC<{ heroId: HeroId; dead: boolean; compact?: boolean }> = ({
  heroId,
  dead,
  compact = false,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => drawHeroBattleArt(ctx, heroId, 7, 0);
    render();
    return subscribeHdAssetsReady(render);
  }, [heroId, dead]);

  const breatheClass = dead
    ? ''
    : heroId === 'shenboyang'
      ? 'hd-hero-breathe'
      : heroId === 'xiongbati'
        ? 'hd-hero-breathe-slow'
        : 'hd-hero-breathe-delay';
  const spriteSize = compact ? 150 : 174;

  return (
    <canvas
      ref={ref}
      width={512}
      height={512}
      className={breatheClass}
      style={{
        display: 'block',
        width: spriteSize,
        height: spriteSize,
        opacity: dead ? 0.35 : 1,
        filter: dead
          ? 'grayscale(0.9)'
          : 'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.62))',
      }}
    />
  );
};

const EnemyBattleSprite: React.FC<{
  spriteKey: EnemySpriteKey;
  dead: boolean;
  compact?: boolean;
}> = ({ spriteKey, dead, compact = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const isBossSprite = spriteKey.startsWith('boss_');
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const render = () => drawEnemyPixelArt(ctx, spriteKey, 7);
    render();
    return subscribeHdAssetsReady(render);
  }, [spriteKey]);

  const size = compact ? (isBossSprite ? 168 : 146) : isBossSprite ? 196 : 166;

  return (
    <canvas
      ref={ref}
      width={512}
      height={512}
      className={dead ? '' : 'hd-boss-float'}
      style={{
        display: 'block',
        width: size,
        height: size,
        opacity: dead ? 0 : 1,
        filter: isBossSprite
          ? 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 12px rgba(245, 216, 130, 0.22))'
          : 'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.62))',
        transition: 'opacity 0.35s ease',
      }}
    />
  );
};

const SpiritBattleSprite: React.FC = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => drawSpiritPixelArt(ctx, 4, 0);
    render();
    return subscribeHdAssetsReady(render);
  }, []);

  return (
    <canvas
      ref={ref}
      width={384}
      height={384}
      className="hd-spirit-float"
      style={{
        display: 'block',
        width: 90,
        height: 90,
        filter: 'drop-shadow(0 0 14px rgba(103, 232, 249, 0.72))',
      }}
    />
  );
};

/* ==================== 斜橫排站位座標（經典《仙劍／軒轅劍》↙↗ 並肩斜排） ==================== */

function getEnemySlantedRowSlots(count: number): Array<{ left: string; top: string }> {
  if (count <= 1) {
    return [{ left: '20%', top: '12%' }];
  }
  if (count === 2) {
    return [
      { left: '31%', top: '4%' },
      { left: '10%', top: '20%' },
    ];
  }
  return [
    { left: '38%', top: '1%' },
    { left: '20%', top: '14%' },
    { left: '2%', top: '26%' },
  ];
}

function getAllySlantedRowSlots(count: number): Array<{ right: string; bottom: string }> {
  if (count <= 1) {
    return [{ right: '18%', bottom: '18%' }];
  }
  if (count === 2) {
    return [
      { right: '11%', bottom: '28%' },
      { right: '26%', bottom: '10%' },
    ];
  }
  return [
    { right: '9%', bottom: '32%' }, // 神博羊（右上側，右側留空給凰潔小靈）
    { right: '21%', bottom: '17%' }, // 王翼川（中央）
    { right: '33%', bottom: '3%' }, // 舞思瑤（左下側）
  ];
}

const ATB_SPEED_FACTOR = 1.65;
const EXP_MULTIPLIER = 1; // 正式版原倍率（1 倍經驗值）
const GOLD_MULTIPLIER = 1; // 正式版原倍率（1 倍紋銀）

export const BattleScreen: React.FC<BattleScreenProps> = ({
  party,
  enemies: enemyTemplates,
  hasSpiritCompanion,
  quests,
  bossId,
  bossTitle,
  isCompact = false,
  onBattleEnd,
}) => {
  const [allies, setAllies] = useState<AllyCombatant[]>(() =>
    party.map((m, idx) => {
      const eff = getEffectiveStats(m);
      return {
        ...m,
        atb: m.hp > 0 ? Math.min(72, Math.round(18 + eff.spd * 1.3 + (2 - idx) * 6)) : 0,
        defending: false,
        shieldHits: 0,
        ironWallHits: 0,
      };
    })
  );

  const [enemies, setEnemies] = useState<EnemyCombatant[]>(() =>
    enemyTemplates.map((tpl, idx) => ({
      uid: `enemy_${idx}_${tpl.id}`,
      templateId: tpl.id,
      name: tpl.name,
      level: tpl.level,
      hp: tpl.maxHp,
      maxHp: tpl.maxHp,
      atk: tpl.atk,
      def: tpl.def,
      spd: tpl.spd,
      expReward: tpl.expReward,
      goldReward: tpl.goldReward,
      spriteKey: tpl.spriteKey,
      atb: Math.min(58, Math.round(10 + tpl.spd * 1.1 + idx * 5)),
      defDownTurns: 0,
      fortifiedInCastle: bossId === 'new_taipei_boss',
    }))
  );

  const [phase, setPhase] = useState<BattlePhase>('TICKING');
  const [activeAllyId, setActiveAllyId] = useState<HeroId | null>(null);
  const [menuMode, setMenuMode] = useState<MenuMode>('ROOT');
  const [pendingSkill, setPendingSkill] = useState<SkillDef | null>(null);
  const [battleLog, setBattleLog] = useState<string>(
    bossId === 'new_taipei_boss'
      ? `【第三關決戰】丹水鎮關大將「固守城池」拒不出戰，正面攻擊完全無效！須施放離島兵法秘技「詐敗誘敵計」假裝退敗，將其誘出城外！`
      : bossTitle
        ? `【關主決戰】${bossTitle}現身阻道！眾人凝神戒備，全力迎戰！`
        : `前方妖氣乍現！${enemyTemplates.map((e) => e.name).join('、')}攔住去路，眾人拔劍迎敵！`
  );

  // 動畫與飄字狀態
  const [lungingId, setLungingId] = useState<string | null>(null);
  const [castingId, setCastingId] = useState<string | null>(null);
  const [hitIds, setHitIds] = useState<string[]>([]);
  const [floats, setFloats] = useState<FloatingText[]>([]);

  // 守護精靈「凰潔小靈」自動行動狀態（不吃指令，自動集氣幫打幫補）
  const [spiritAtb, setSpiritAtb] = useState<number>(() => (hasSpiritCompanion ? 35 : 0));
  const [spiritAction, setSpiritAction] = useState<'IDLE' | 'ATTACK' | 'HEAL'>('IDLE');
  const spiritAtbRef = useRef(spiritAtb);
  spiritAtbRef.current = spiritAtb;

  // 絕技演武＆40級以上全畫面大招動畫狀態
  const [activeSkillVfx, setActiveSkillVfx] = useState<{
    skill: SkillDef;
    casterName: string;
    config: SkillAnimConfig;
  } | null>(null);
  const [basicAttackVfx, setBasicAttackVfx] = useState<{
    id: number;
    heroId: HeroId;
    targetXRatio: number;
    targetYRatio: number;
  } | null>(null);
  const [screenShake, setScreenShake] = useState<'NONE' | 'LIGHT' | 'ULTIMATE'>('NONE');

  // 勝利結算資料
  const [victorySummary, setVictorySummary] = useState<{
    expGained: number;
    goldGained: number;
    levelUps: LevelUpRecord[];
    updatedParty: PartyMember[];
  } | null>(null);

  const floatIdRef = useRef(1);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const alliesRef = useRef(allies);
  alliesRef.current = allies;

  const enemiesRef = useRef(enemies);
  enemiesRef.current = enemies;

  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const spawnFloat = useCallback(
    (targetId: string, text: string, color: string, large = false) => {
      const id = floatIdRef.current++;
      setFloats((prev) => [...prev, { id, targetId, text, color, large }]);
      scheduleTimeout(() => {
        setFloats((prev) => prev.filter((f) => f.id !== id));
      }, large ? 1860 : 1360);
    },
    [scheduleTimeout]
  );

  const stripToPartyMembers = useCallback((list: AllyCombatant[]): PartyMember[] => {
    return list.map(
      ({ atb: _a, defending: _d, shieldHits: _s, ironWallHits: _i, ...member }) =>
        member
    );
  }, []);

  const triggerVictory = useCallback(
    (currentAllies: AllyCombatant[], currentEnemies: EnemyCombatant[]) => {
      const totalExp =
        currentEnemies.reduce((sum, e) => sum + e.expReward, 0) * EXP_MULTIPLIER;
      const totalGold =
        currentEnemies.reduce((sum, e) => sum + e.goldReward, 0) * GOLD_MULTIPLIER;
      const baseParty = stripToPartyMembers(currentAllies);
      const { updatedParty, levelUps } = applyExpAndLevelUps(
        baseParty,
        totalExp,
        quests
      );

      setVictorySummary({
        expGained: totalExp,
        goldGained: totalGold,
        levelUps,
        updatedParty,
      });
      setBattleLog(
        `大獲全勝！眾人共獲得 ${totalExp} 點經驗值與 ${totalGold} 兩紋銀！`
      );
      musicEngine.playSfx(levelUps.length > 0 ? 'levelup' : 'victory');
      setPhase('VICTORY');
      phaseRef.current = 'VICTORY';
    },
    [quests, stripToPartyMembers]
  );

  const triggerDefeat = useCallback(() => {
    setBattleLog('神博羊一行力戰負傷，眾人暫且撤回高熊城調息養傷……');
    setPhase('DEFEAT');
    phaseRef.current = 'DEFEAT';
  }, []);

  /* ==================== 敵人自動攻擊流程 ==================== */

  const executeEnemyAttack = useCallback(
    (attacker: EnemyCombatant) => {
      const livingAllies = alliesRef.current.filter((a) => a.hp > 0);
      if (livingAllies.length === 0) {
        triggerDefeat();
        return;
      }

      const target = livingAllies[Math.floor(Math.random() * livingAllies.length)];
      setPhase('ANIMATING');
      phaseRef.current = 'ANIMATING';
      setLungingId(attacker.uid);

      const targetEff = getEffectiveStats(target);
      // 裝備防具檢核：若防具階級落後於敵人所屬階級，承受額外壓制重擊！
      const enemyReqTier = getRecommendedTierForLevel(attacker.level);
      const armorDeficit = Math.max(0, enemyReqTier - targetEff.armorTier);
      const undergearedPenalty = 1 + armorDeficit * 0.3;

      // 計算傷害（納入裝備防禦、防具階級壓制、防禦姿態、反抹黑防謠陣、民主防線鐵壁）
      const rawBase = Math.max(8, attacker.atk * 1.4 - targetEff.def * 0.65);
      const variance = 0.9 + Math.random() * 0.2;
      let multiplier = undergearedPenalty;
      if (target.defending) multiplier *= 0.5;
      if (target.ironWallHits > 0) {
        multiplier *= 0.45;
      } else if (target.shieldHits > 0) {
        multiplier *= 0.65;
      }
      const dmg = Math.max(1, Math.round(rawBase * variance * multiplier));

      setBattleLog(
        armorDeficit > 0
          ? `${attacker.name}（Lv.${attacker.level}）重擊防具不足的「${target.name}」，造成 ${dmg} 點重創！（建議更換第 ${enemyReqTier} 階防具）`
          : `${attacker.name} 蓄勢突襲「${target.name}」，造成 ${dmg} 點傷害！`
      );

      // 重置該敵人集氣並倒數破防回合
      setEnemies((prev) =>
        prev.map((e) =>
          e.uid === attacker.uid
            ? { ...e, atb: 0, defDownTurns: Math.max(0, e.defDownTurns - 1) }
            : e
        )
      );

      scheduleTimeout(() => {
        setHitIds([target.id]);
        spawnFloat(
          target.id,
          armorDeficit > 0 ? `-${dmg} 防具不足!` : `-${dmg}`,
          '#ff6b6b',
          true
        );

        const nextAllies = alliesRef.current.map((a) => {
          if (a.id !== target.id) return a;
          const nextHp = Math.max(0, a.hp - dmg);
          return {
            ...a,
            hp: nextHp,
            atb: nextHp === 0 ? 0 : a.atb,
            shieldHits: Math.max(0, a.shieldHits - 1),
            ironWallHits: Math.max(0, a.ironWallHits - 1),
          };
        });
        setAllies(nextAllies);
        alliesRef.current = nextAllies;

        scheduleTimeout(() => {
          setLungingId(null);
          setHitIds([]);

          const anyAllyAlive = nextAllies.some((a) => a.hp > 0);
          if (!anyAllyAlive) {
            triggerDefeat();
            return;
          }
          setPhase('TICKING');
          phaseRef.current = 'TICKING';
        }, 420);
      }, 220);
    },
    [scheduleTimeout, spawnFloat, triggerDefeat]
  );

  /* ==================== 守護精靈「凰潔小靈」自動攻擊／自動補血 ==================== */

  const executeSpiritAutoAction = useCallback(() => {
    const shenboyang = alliesRef.current.find((a) => a.id === 'shenboyang');
    const livingAllies = alliesRef.current.filter((a) => a.hp > 0);
    const livingEnemies = enemiesRef.current.filter((e) => e.hp > 0);

    if (!shenboyang || shenboyang.hp <= 0 || livingEnemies.length === 0) {
      setSpiritAtb(0);
      spiritAtbRef.current = 0;
      return;
    }

    setPhase('ANIMATING');
    phaseRef.current = 'ANIMATING';
    setSpiritAtb(0);
    spiritAtbRef.current = 0;

    const heroEff = getEffectiveStats(shenboyang);
    const someoneInjured = livingAllies.some(
      (a) => a.hp / getEffectiveStats(a).maxHp <= 0.72
    );

    if (someoneInjured) {
      // 自動補血：灑下玉露為全體存活同伴回復生命！
      setSpiritAction('HEAL');
      musicEngine.playSfx('heal');
      const healAmount = Math.round(24 + shenboyang.level * 6 + heroEff.mag * 0.45);
      setBattleLog(
        `✨ 凰潔小靈揮動靈翼自動補血！翠色玉露灑落，為我方全體回復 ${healAmount} 點生命！`
      );

      scheduleTimeout(() => {
        const nextAllies = alliesRef.current.map((a) => {
          if (a.hp <= 0) return a;
          const allyMaxHp = getEffectiveStats(a).maxHp;
          spawnFloat(a.id, `+${healAmount} 靈露`, '#4ade80', true);
          return { ...a, hp: Math.min(allyMaxHp, a.hp + healAmount) };
        });
        setAllies(nextAllies);
        alliesRef.current = nextAllies;

        scheduleTimeout(() => {
          setSpiritAction('IDLE');
          setPhase('TICKING');
          phaseRef.current = 'TICKING';
        }, 420);
      }, 200);
    } else {
      // 自動攻擊：發射碧玉靈彈攻擊敵人！
      setSpiritAction('ATTACK');
      musicEngine.playSfx('attack');
      const target = [...livingEnemies].sort((a, b) => a.hp - b.hp)[0];

      if (target.fortifiedInCastle) {
        setBattleLog(
          `✨ 凰潔小靈的碧玉靈彈撞上城牆彈開！「${target.name}」正固守城池，請神博羊施放「詐敗誘敵計」假裝退敗引他出城！`
        );
        scheduleTimeout(() => {
          spawnFloat(target.uid, '🏯 守城無效！', '#fde047', true);
          scheduleTimeout(() => {
            setSpiritAction('IDLE');
            setPhase('TICKING');
            phaseRef.current = 'TICKING';
          }, 420);
        }, 200);
        return;
      }

      const effectiveDef = target.defDownTurns > 0 ? target.def * 0.6 : target.def;
      const raw = Math.max(
        10,
        heroEff.mag * 0.88 + shenboyang.level * 3.5 - effectiveDef * 0.3
      );
      const dmg = Math.max(8, Math.round(raw * (0.92 + Math.random() * 0.16)));

      setBattleLog(
        `✨ 凰潔小靈自動飛上前線，發射碧玉靈彈擊中「${target.name}」造成 ${dmg} 點傷害！`
      );

      const spiritTargetIdx = enemiesRef.current.findIndex((e) => e.uid === target.uid);
      const spiritSlots = getEnemySlantedRowSlots(enemiesRef.current.length);
      const spiritSlot = spiritSlots[Math.max(0, spiritTargetIdx)] ?? { left: '22%', top: '18%' };
      const spiritVfxId = floatIdRef.current++;
      setBasicAttackVfx({
        id: spiritVfxId,
        heroId: 'qingyuling',
        targetXRatio: Math.min(0.85, (parseFloat(spiritSlot.left) + 8) / 100),
        targetYRatio: Math.min(0.65, (parseFloat(spiritSlot.top) + 22) / 100),
      });
      scheduleTimeout(() => {
        setBasicAttackVfx((cur) => (cur?.id === spiritVfxId ? null : cur));
      }, 610);

      scheduleTimeout(() => {
        setHitIds([target.uid]);
        spawnFloat(target.uid, `靈彈 -${dmg}`, '#67e8f9', true);

        const nextEnemies = enemiesRef.current.map((e) =>
          e.uid === target.uid
            ? { ...e, hp: Math.max(0, e.hp - dmg), atb: e.hp - dmg <= 0 ? 0 : e.atb }
            : e
        );
        setEnemies(nextEnemies);
        enemiesRef.current = nextEnemies;

        scheduleTimeout(() => {
          setSpiritAction('IDLE');
          setHitIds([]);

          if (nextEnemies.every((e) => e.hp <= 0)) {
            triggerVictory(alliesRef.current, nextEnemies);
            return;
          }
          setPhase('TICKING');
          phaseRef.current = 'TICKING';
        }, 420);
      }, 200);
    }
  }, [scheduleTimeout, spawnFloat, triggerVictory]);

  /* ==================== 等待模式（Wait Mode）ATB 即時集氣迴圈 ==================== */

  useEffect(() => {
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      if (phaseRef.current === 'TICKING') {
        // 先檢查是否已有人 100%（例如空戰動員鼓舞後直接滿氣）
        const alreadyReadyAlly = alliesRef.current
          .filter((a) => a.hp > 0 && a.atb >= 100)
          .sort((a, b) => b.atb - a.atb || b.spd - a.spd)[0];

        if (alreadyReadyAlly) {
          // 進入等待模式：暫停所有集氣條並清除該角舊防禦姿態
          setAllies((prev) =>
            prev.map((a) =>
              a.id === alreadyReadyAlly.id ? { ...a, defending: false } : a
            )
          );
          setActiveAllyId(alreadyReadyAlly.id);
          setMenuMode('ROOT');
          setPendingSkill(null);
          setPhase('PLAYER_MENU');
          phaseRef.current = 'PLAYER_MENU';
          setBattleLog(`「${alreadyReadyAlly.name}」真氣蓄滿，請下達作戰指令！`);
          rafId = requestAnimationFrame(tick);
          return;
        }

        // 敵我雙方依速度屬性（含裝備速度加成）同時推進集氣條
        let newlyReadyAlly: AllyCombatant | null = null;
        const nextAllies = alliesRef.current.map((a) => {
          if (a.hp <= 0) return a;
          const effSpd = getEffectiveStats(a).spd;
          const nextAtb = Math.min(100, a.atb + effSpd * ATB_SPEED_FACTOR * dt);
          const updated = { ...a, atb: nextAtb };
          if (
            nextAtb >= 100 &&
            (!newlyReadyAlly || effSpd > getEffectiveStats(newlyReadyAlly).spd)
          ) {
            newlyReadyAlly = updated;
          }
          return updated;
        });

        let newlyReadyEnemy: EnemyCombatant | null = null;
        const nextEnemies = enemiesRef.current.map((e) => {
          if (e.hp <= 0) return e;
          const nextAtb = Math.min(100, e.atb + e.spd * ATB_SPEED_FACTOR * dt);
          const updated = { ...e, atb: nextAtb };
          if (
            nextAtb >= 100 &&
            (!newlyReadyEnemy || updated.spd > newlyReadyEnemy.spd)
          ) {
            newlyReadyEnemy = updated;
          }
          return updated;
        });

        setAllies(nextAllies);
        alliesRef.current = nextAllies;
        setEnemies(nextEnemies);
        enemiesRef.current = nextEnemies;

        // 守護精靈「凰潔小靈」同步自動集氣（僅於神博羊存活時運作，等待模式也會隨全場暫停）
        let spiritReady = false;
        const shenboyangAlive = nextAllies.some(
          (a) => a.id === 'shenboyang' && a.hp > 0
        );
        if (hasSpiritCompanion && shenboyangAlive) {
          const nextSpiritAtb = Math.min(
            100,
            spiritAtbRef.current + 26 * ATB_SPEED_FACTOR * dt
          );
          spiritAtbRef.current = nextSpiritAtb;
          setSpiritAtb(nextSpiritAtb);
          if (nextSpiritAtb >= 100) {
            spiritReady = true;
          }
        }

        // 等待模式優先讓滿氣的我方角色進入指令選單並立即暫停全場集氣
        if (newlyReadyAlly) {
          const ready = newlyReadyAlly as AllyCombatant;
          const clearedAllies = nextAllies.map((a) =>
            a.id === ready.id ? { ...a, defending: false } : a
          );
          setAllies(clearedAllies);
          alliesRef.current = clearedAllies;
          setActiveAllyId(ready.id);
          setMenuMode('ROOT');
          setPendingSkill(null);
          setPhase('PLAYER_MENU');
          phaseRef.current = 'PLAYER_MENU';
          setBattleLog(`「${ready.name}」真氣蓄滿，請下達作戰指令！`);
        } else if (spiritReady) {
          executeSpiritAutoAction();
        } else if (newlyReadyEnemy) {
          executeEnemyAttack(newlyReadyEnemy as EnemyCombatant);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [executeEnemyAttack, executeSpiritAutoAction, hasSpiritCompanion]);

  /* ==================== 玩家行動執行邏輯 ==================== */

  const activeAlly = useMemo(
    () => allies.find((a) => a.id === activeAllyId) ?? null,
    [allies, activeAllyId]
  );

  const finishPlayerTurn = useCallback(
    (nextAllies: AllyCombatant[], nextEnemies: EnemyCombatant[]) => {
      setLungingId(null);
      setCastingId(null);
      setHitIds([]);
      setActiveAllyId(null);
      setMenuMode('ROOT');
      setPendingSkill(null);

      const allEnemiesDown = nextEnemies.every((e) => e.hp <= 0);
      if (allEnemiesDown) {
        triggerVictory(nextAllies, nextEnemies);
        return;
      }

      setPhase('TICKING');
      phaseRef.current = 'TICKING';
    },
    [triggerVictory]
  );

  const calcDamageToEnemy = (
    baseStat: number,
    multiplier: number,
    enemy: EnemyCombatant,
    isMagic: boolean,
    attackerWeaponTier: number
  ) => {
    // 第三關特殊機制：敵人固守城池中，未施放「詐敗誘敵計」誘出城外前，所有攻擊皆無效！
    if (enemy.fortifiedInCastle) {
      return {
        dmg: 0,
        weaponDeficit: 0,
        enemyReqTier: 0,
        blockedByCastle: true,
      };
    }

    const effectiveDef = enemy.defDownTurns > 0 ? enemy.def * 0.6 : enemy.def;
    const defMitigation = isMagic ? effectiveDef * 0.35 : effectiveDef * 0.6;
    const raw = Math.max(6, baseStat * multiplier - defMitigation);
    const variance = 0.92 + Math.random() * 0.16;

    // 武器階級壓制：若武器落後敵人建議階級，輸出大幅衰減，逼迫玩家每 10 級更新神兵
    const enemyReqTier = getRecommendedTierForLevel(enemy.level);
    const weaponDeficit = Math.max(0, enemyReqTier - attackerWeaponTier);
    const gearScale = weaponDeficit > 0 ? Math.max(0.28, 1 - weaponDeficit * 0.24) : 1;

    return {
      dmg: Math.max(1, Math.round(raw * variance * gearScale)),
      weaponDeficit,
      enemyReqTier,
      blockedByCastle: false,
    };
  };

  // 普通攻擊
  const performBasicAttack = useCallback(
    (targetUid: string) => {
      if (!activeAlly) return;
      const target = enemiesRef.current.find((e) => e.uid === targetUid && e.hp > 0);
      if (!target) return;

      setPhase('ANIMATING');
      phaseRef.current = 'ANIMATING';
      setLungingId(activeAlly.id);
      musicEngine.playSfx('attack');

      const eff = getEffectiveStats(activeAlly);
      const { dmg, weaponDeficit, enemyReqTier, blockedByCastle } = calcDamageToEnemy(
        eff.atk,
        1.35,
        target,
        false,
        eff.weaponTier
      );
      setBattleLog(
        blockedByCastle
          ? `🏯 攻擊無效！「${target.name}」固守城池堅不可摧！必須由神博羊施放「詐敗誘敵計」假裝退敗，誘敵出城後攻擊才有效！`
          : weaponDeficit > 0
            ? `${activeAlly.name} 揮招斬向「${target.name}」僅造成 ${dmg} 點傷害！（武器過舊，建議換第 ${enemyReqTier} 階武器）`
            : `${activeAlly.name} 揮招直取「${target.name}」，造成 ${dmg} 點傷害！`
      );

      const nextAllies = alliesRef.current.map((a) =>
        a.id === activeAlly.id ? { ...a, atb: 0 } : a
      );
      setAllies(nextAllies);
      alliesRef.current = nextAllies;

      const targetIdx = enemiesRef.current.findIndex((e) => e.uid === targetUid);
      const slots = getEnemySlantedRowSlots(enemiesRef.current.length);
      const slot = slots[Math.max(0, targetIdx)] ?? { left: '22%', top: '18%' };
      const targetXRatio = Math.min(0.85, (parseFloat(slot.left) + 8) / 100);
      const targetYRatio = Math.min(0.65, (parseFloat(slot.top) + 22) / 100);
      const vfxId = floatIdRef.current++;
      setBasicAttackVfx({
        id: vfxId,
        heroId: activeAlly.id,
        targetXRatio,
        targetYRatio,
      });
      scheduleTimeout(() => {
        setBasicAttackVfx((cur) => (cur?.id === vfxId ? null : cur));
      }, 610);

      scheduleTimeout(() => {
        setHitIds([target.uid]);
        if (!blockedByCastle) {
          setScreenShake('LIGHT');
          scheduleTimeout(() => setScreenShake('NONE'), 240);
        }
        spawnFloat(
          target.uid,
          blockedByCastle
            ? '🏯 固守城池・無效！'
            : weaponDeficit > 0
              ? `-${dmg} 武器過舊`
              : `-${dmg}`,
          blockedByCastle ? '#fde047' : weaponDeficit > 0 ? '#cbd5e1' : '#ffe066',
          true
        );

        const nextEnemies = enemiesRef.current.map((e) =>
          e.uid === target.uid
            ? { ...e, hp: Math.max(0, e.hp - dmg), atb: e.hp - dmg <= 0 ? 0 : e.atb }
            : e
        );
        setEnemies(nextEnemies);
        enemiesRef.current = nextEnemies;

        scheduleTimeout(() => finishPlayerTurn(nextAllies, nextEnemies), 430);
      }, 220);
    },
    [activeAlly, finishPlayerTurn, scheduleTimeout, spawnFloat]
  );

  // 防禦
  const performDefend = useCallback(() => {
    if (!activeAlly) return;
    setPhase('ANIMATING');
    phaseRef.current = 'ANIMATING';
    setCastingId(activeAlly.id);
    setBattleLog(`${activeAlly.name} 運起護身架勢進入「防禦」，下次受擊傷害減半！`);

    const nextAllies = alliesRef.current.map((a) =>
      a.id === activeAlly.id ? { ...a, atb: 0, defending: true } : a
    );
    setAllies(nextAllies);
    alliesRef.current = nextAllies;
    spawnFloat(activeAlly.id, '防禦姿態', '#93c5fd');

    scheduleTimeout(() => finishPlayerTurn(nextAllies, enemiesRef.current), 480);
  }, [activeAlly, finishPlayerTurn, scheduleTimeout, spawnFloat]);

  // 撤退（測試撤退）
  const performRetreat = useCallback(() => {
    setPhase('ESCAPED');
    phaseRef.current = 'ESCAPED';
    setBattleLog('神博羊輕揮劍訣掩護眾人成功撤退，正返回古風台灣大地圖……');

    scheduleTimeout(() => {
      onBattleEnd({
        outcome: 'ESCAPED',
        updatedParty: stripToPartyMembers(alliesRef.current),
        expGained: 0,
        goldGained: 0,
        levelUps: [],
        bossId,
      });
    }, 450);
  }, [onBattleEnd, scheduleTimeout, stripToPartyMembers]);

  // 施放 9 大專屬絕技
  const performSkill = useCallback(
    (skill: SkillDef, targetId?: string) => {
      if (!activeAlly || activeAlly.mp < skill.mpCost) return;

      setPhase('ANIMATING');
      phaseRef.current = 'ANIMATING';

      const isPhysicalLunge =
        skill.effectKind === 'PHYS_BREAK_DEF' ||
        skill.effectKind === 'SINGLE_HEAVY_PHYS' ||
        skill.effectKind === 'ALL_PHYS_DMG' ||
        skill.effectKind === 'PHYS_DRAIN_HP';

      if (isPhysicalLunge) {
        setLungingId(activeAlly.id);
      } else {
        setCastingId(activeAlly.id);
      }

      const animCfg = getSkillAnimationConfig(skill);
      const isHealOrSupport =
        skill.target === 'SELF' ||
        skill.target === 'SINGLE_ALLY' ||
        skill.target === 'ALL_ALLIES';
      musicEngine.playSfx(
        animCfg.isUltimate ? 'ultimate' : isHealOrSupport ? 'heal' : 'skill'
      );
      setActiveSkillVfx({
        skill,
        casterName: activeAlly.name,
        config: animCfg,
      });
      setBattleLog(
        animCfg.isUltimate
          ? `🔥【全畫面奧義】${activeAlly.name} 催動絕世大招「${skill.name}」！！`
          : `✨ ${activeAlly.name} 運轉真氣施展絕技「${skill.name}」！`
      );

      // 先扣除真氣與歸零施放者集氣條
      let nextAllies = alliesRef.current.map((a) =>
        a.id === activeAlly.id ? { ...a, mp: a.mp - skill.mpCost, atb: 0 } : a
      );
      setAllies(nextAllies);
      alliesRef.current = nextAllies;
      let nextEnemies = [...enemiesRef.current];

      const casterEff = getEffectiveStats(activeAlly);
      const isOffensiveSkill =
        skill.target === 'SINGLE_ENEMY' || skill.target === 'ALL_ENEMIES';

      // 在演武高潮瞬間（impactMs）引爆傷害／補血與震撼全畫面震動！
      scheduleTimeout(() => {
        if (animCfg.isUltimate) {
          setScreenShake('ULTIMATE');
          scheduleTimeout(() => setScreenShake('NONE'), 680);
        } else if (isOffensiveSkill) {
          setScreenShake('LIGHT');
          scheduleTimeout(() => setScreenShake('NONE'), 380);
        }

        const isBlockedOffensive =
          (skill.target === 'SINGLE_ENEMY' || skill.target === 'ALL_ENEMIES') &&
          skill.effectKind !== 'FEIGN_RETREAT_LURE' &&
          (skill.target === 'SINGLE_ENEMY'
            ? Boolean(nextEnemies.find((e) => e.uid === targetId)?.fortifiedInCastle)
            : nextEnemies.filter((e) => e.hp > 0).every((e) => e.fortifiedInCastle));

        if (isBlockedOffensive) {
          const shownTargets =
            skill.target === 'SINGLE_ENEMY'
              ? nextEnemies.filter((e) => e.uid === targetId)
              : nextEnemies.filter((e) => e.hp > 0);
          for (const te of shownTargets) {
            spawnFloat(te.uid, '🏯 固守城池・無效！', '#fde047', true);
          }
          setBattleLog(
            `🏯「${skill.name}」全數被堅固城牆擋下！敵軍正固守城池，必須施放「選戰奇謀・詐敗誘敵計」假裝退敗，將其誘出城外攻擊才有效！`
          );
        } else switch (skill.effectKind) {
          case 'PHYS_BREAK_DEF': {
            // 神博羊：事實查核斬（單體高傷 + 降防）
            const enemy = nextEnemies.find((e) => e.uid === targetId && e.hp > 0);
            if (enemy) {
              const { dmg } = calcDamageToEnemy(
                casterEff.atk + casterEff.mag * 0.25,
                skill.power,
                enemy,
                false,
                casterEff.weaponTier
              );
              setHitIds([enemy.uid]);
              spawnFloat(enemy.uid, `-${dmg} 破防！`, '#f5d882', true);
              setBattleLog(
                `神博羊使出「${skill.name}」！劍氣貫穿「${enemy.name}」，造成 ${dmg} 點傷害並大幅降防！`
              );
              nextEnemies = nextEnemies.map((e) =>
                e.uid === enemy.uid
                  ? {
                      ...e,
                      hp: Math.max(0, e.hp - dmg),
                      atb: e.hp - dmg <= 0 ? 0 : e.atb,
                      defDownTurns: 2,
                    }
                  : e
              );
            }
            break;
          }

          case 'TEAM_SHIELD': {
            // 全體減傷護體陣
            const shieldTurns = skill.power >= 0.4 ? 5 : 3;
            setBattleLog(
              `${activeAlly.name}展開「${skill.name}」！金色八卦護陣籠罩我方全體，大幅減免傷害（${shieldTurns}次）！`
            );
            nextAllies = nextAllies.map((a) => {
              if (a.hp <= 0) return a;
              spawnFloat(a.id, '護體減傷！', '#f5d882');
              return { ...a, shieldHits: Math.max(a.shieldHits, shieldTurns) };
            });
            break;
          }

          case 'ALL_MAGIC_DMG': {
            // 神博羊：天羅闢謠網（全體法術高傷）
            const living = nextEnemies.filter((e) => e.hp > 0);
            setHitIds(living.map((e) => e.uid));
            let totalHit = 0;
            nextEnemies = nextEnemies.map((e) => {
              if (e.hp <= 0) return e;
              const { dmg } = calcDamageToEnemy(
                casterEff.mag,
                skill.power,
                e,
                true,
                casterEff.weaponTier
              );
              totalHit += dmg;
              spawnFloat(e.uid, `-${dmg}`, '#38bdf8', true);
              return {
                ...e,
                hp: Math.max(0, e.hp - dmg),
                atb: e.hp - dmg <= 0 ? 0 : e.atb,
              };
            });
            setBattleLog(
              `神博羊詠唱「${skill.name}」！萬道真言金光傾瀉而下，對敵方全體共造成 ${totalHit} 點法術傷害！`
            );
            break;
          }

          case 'SINGLE_HEAVY_PHYS': {
            // 王翼川：掃街聲浪破（單體超高物傷）
            const enemy = nextEnemies.find((e) => e.uid === targetId && e.hp > 0);
            if (enemy) {
              const { dmg } = calcDamageToEnemy(
                casterEff.atk,
                skill.power,
                enemy,
                false,
                casterEff.weaponTier
              );
              setHitIds([enemy.uid]);
              spawnFloat(enemy.uid, `暴擊 -${dmg}！`, '#fb923c', true);
              setBattleLog(
                `王翼川怒吼施展「${skill.name}」！勢若御山壓頂，重創「${enemy.name}」 ${dmg} 點傷害！`
              );
              nextEnemies = nextEnemies.map((e) =>
                e.uid === enemy.uid
                  ? {
                      ...e,
                      hp: Math.max(0, e.hp - dmg),
                      atb: e.hp - dmg <= 0 ? 0 : e.atb,
                    }
                  : e
              );
            }
            break;
          }

          case 'SELF_IRON_WALL': {
            // 王翼川：民主防線鐵壁 / 不動明王體（自身大幅防禦）
            const wallTurns = skill.power >= 0.6 ? 5 : 3;
            setBattleLog(
              `${activeAlly.name}沉聲喝出「${skill.name}」！周身湧現金剛銅光，防禦力大幅飆升（${wallTurns}次）！`
            );
            nextAllies = nextAllies.map((a) =>
              a.id === activeAlly.id
                ? { ...a, ironWallHits: Math.max(a.ironWallHits, wallTurns) }
                : a
            );
            spawnFloat(activeAlly.id, '鐵壁護身！', '#fbbf24', true);
            break;
          }

          case 'ALL_PHYS_DMG': {
            // 王翼川：全台造勢震怒（全體物傷）
            const living = nextEnemies.filter((e) => e.hp > 0);
            setHitIds(living.map((e) => e.uid));
            let totalHit = 0;
            nextEnemies = nextEnemies.map((e) => {
              if (e.hp <= 0) return e;
              const { dmg } = calcDamageToEnemy(
                casterEff.atk,
                skill.power,
                e,
                false,
                casterEff.weaponTier
              );
              totalHit += dmg;
              spawnFloat(e.uid, `-${dmg}`, '#f97316', true);
              return {
                ...e,
                hp: Math.max(0, e.hp - dmg),
                atb: e.hp - dmg <= 0 ? 0 : e.atb,
              };
            });
            setBattleLog(
              `王翼川猛踏大地發動「${skill.name}」！群山震盪，對敵方全體共造成 ${totalHit} 點物理傷害！`
            );
            break;
          }

          case 'ALL_HEAL_HP': {
            // 舞思瑤：即時澄清甘霖（全體補血）
            const healAmount = Math.round(38 + casterEff.mag * skill.power);
            setBattleLog(
              `舞思瑤輕搖玉扇施展「${skill.name}」！翠色仙露灑落，我方全體回復 ${healAmount} 點生命！`
            );
            nextAllies = nextAllies.map((a) => {
              if (a.hp <= 0) return a;
              const allyMaxHp = getEffectiveStats(a).maxHp;
              spawnFloat(a.id, `+${healAmount} 生命`, '#4ade80', true);
              return { ...a, hp: Math.min(allyMaxHp, a.hp + healAmount) };
            });
            break;
          }

          case 'SINGLE_RESTORE_MP': {
            // 舞思瑤：理性思辨淨化（單體回 MP）
            const allyTarget = nextAllies.find((a) => a.id === targetId && a.hp > 0);
            if (allyTarget) {
              const mpGain = Math.round(24 + casterEff.mag * skill.power);
              setBattleLog(
                `舞思瑤運起「${skill.name}」！清靈之氣注入「${allyTarget.name}」，回復 ${mpGain} 點真氣！`
              );
              spawnFloat(allyTarget.id, `+${mpGain} 真氣`, '#60a5fa', true);
              nextAllies = nextAllies.map((a) =>
                a.id === allyTarget.id
                  ? { ...a, mp: Math.min(a.maxMp, a.mp + mpGain) }
                  : a
              );
            }
            break;
          }

          case 'ALL_BOOST_ATB': {
            // 舞思瑤：空戰動員鼓舞 / 御風極速訣（我方全體集氣條 +X%）
            setBattleLog(
              `${activeAlly.name}振羽喚起「${skill.name}」！清風拂過眾人，我方全體集氣條立即提升 +${skill.power}%！`
            );
            nextAllies = nextAllies.map((a) => {
              if (a.hp <= 0) return a;
              spawnFloat(a.id, `+${skill.power}% 集氣！`, '#facc15', true);
              return { ...a, atb: Math.min(100, a.atb + skill.power) };
            });
            break;
          }

          case 'SINGLE_MAGIC_DMG': {
            // 單體仙法爆發
            const enemy = nextEnemies.find((e) => e.uid === targetId && e.hp > 0);
            if (enemy) {
              const { dmg } = calcDamageToEnemy(
                casterEff.mag,
                skill.power,
                enemy,
                true,
                casterEff.weaponTier
              );
              setHitIds([enemy.uid]);
              spawnFloat(enemy.uid, `-${dmg}`, '#38bdf8', true);
              setBattleLog(
                `${activeAlly.name}催動「${skill.name}」！靈光貫穿「${enemy.name}」，造成 ${dmg} 點仙法傷害！`
              );
              nextEnemies = nextEnemies.map((e) =>
                e.uid === enemy.uid
                  ? {
                      ...e,
                      hp: Math.max(0, e.hp - dmg),
                      atb: e.hp - dmg <= 0 ? 0 : e.atb,
                    }
                  : e
              );
            }
            break;
          }

          case 'PHYS_DRAIN_HP': {
            // 單體物傷＋吸血回復自身生命
            const enemy = nextEnemies.find((e) => e.uid === targetId && e.hp > 0);
            if (enemy) {
              const { dmg } = calcDamageToEnemy(
                casterEff.atk,
                skill.power,
                enemy,
                false,
                casterEff.weaponTier
              );
              const drain = Math.max(12, Math.round(dmg * 0.45));
              setHitIds([enemy.uid]);
              spawnFloat(enemy.uid, `-${dmg}`, '#fb923c', true);
              spawnFloat(activeAlly.id, `+${drain} 生命`, '#4ade80', true);
              setBattleLog(
                `${activeAlly.name}使出「${skill.name}」！重創「${enemy.name}」 ${dmg} 點並吸回 ${drain} 點生命！`
              );
              nextEnemies = nextEnemies.map((e) =>
                e.uid === enemy.uid
                  ? {
                      ...e,
                      hp: Math.max(0, e.hp - dmg),
                      atb: e.hp - dmg <= 0 ? 0 : e.atb,
                    }
                  : e
              );
              nextAllies = nextAllies.map((a) =>
                a.id === activeAlly.id
                  ? { ...a, hp: Math.min(getEffectiveStats(a).maxHp, a.hp + drain) }
                  : a
              );
            }
            break;
          }

          case 'ALL_MAGIC_BREAK_DEF': {
            // 全體超高仙法＋全體破防（神博羊高階與 70 級奧義）
            const living = nextEnemies.filter((e) => e.hp > 0);
            setHitIds(living.map((e) => e.uid));
            let totalHit = 0;
            nextEnemies = nextEnemies.map((e) => {
              if (e.hp <= 0) return e;
              const { dmg } = calcDamageToEnemy(
                casterEff.mag,
                skill.power,
                e,
                true,
                casterEff.weaponTier
              );
              totalHit += dmg;
              spawnFloat(e.uid, `-${dmg} 破防！`, '#f5d882', true);
              return {
                ...e,
                hp: Math.max(0, e.hp - dmg),
                atb: e.hp - dmg <= 0 ? 0 : e.atb,
                defDownTurns: 3,
              };
            });
            setBattleLog(
              `${activeAlly.name}施放絕世奧義「${skill.name}」！神光掃蕩全場共造成 ${totalHit} 點法傷並瓦解敵防！`
            );
            break;
          }

          case 'ALL_HEAL_REVIVE': {
            // 全體大補血＋復活重傷倒地隊友
            const healAmount = Math.round(52 + casterEff.mag * skill.power);
            setBattleLog(
              `${activeAlly.name}奏起「${skill.name}」！青光普照，全隊回復 ${healAmount} 點生命並喚醒重傷同伴！`
            );
            nextAllies = nextAllies.map((a) => {
              const revived = a.hp <= 0;
              const allyMaxHp = getEffectiveStats(a).maxHp;
              spawnFloat(
                a.id,
                revived ? `復甦 +${healAmount}` : `+${healAmount} 生命`,
                '#4ade80',
                true
              );
              return { ...a, hp: Math.min(allyMaxHp, a.hp + healAmount) };
            });
            break;
          }

          case 'ALL_RESTORE_MP': {
            // 全體回復真氣
            const mpGain = Math.round(22 + casterEff.mag * skill.power);
            setBattleLog(
              `${activeAlly.name}展開「${skill.name}」！天地靈氣匯聚，我方全體回復 ${mpGain} 點真氣！`
            );
            nextAllies = nextAllies.map((a) => {
              if (a.hp <= 0) return a;
              spawnFloat(a.id, `+${mpGain} 真氣`, '#60a5fa', true);
              return { ...a, mp: Math.min(a.maxMp, a.mp + mpGain) };
            });
            break;
          }

          case 'ALL_HEAL_AND_ATB': {
            // 舞思瑤高階／70 級奧義：全體復甦回血＋大幅加速集氣
            const healAmount = Math.round(60 + casterEff.mag * skill.power);
            const atbBoost = skill.unlockLevel >= 70 ? 75 : 50;
            setBattleLog(
              `${activeAlly.name}降下仙術「${skill.name}」！全隊復甦回復 ${healAmount} 生命且集氣 +${atbBoost}%！`
            );
            nextAllies = nextAllies.map((a) => {
              const allyMaxHp = getEffectiveStats(a).maxHp;
              spawnFloat(a.id, `+${healAmount}血 +${atbBoost}%氣`, '#fef08a', true);
              return {
                ...a,
                hp: Math.min(allyMaxHp, a.hp + healAmount),
                atb: Math.min(100, a.atb + atbBoost),
              };
            });
            break;
          }

          case 'FEIGN_RETREAT_LURE': {
            // 第三關破城秘技：假裝退敗，誘敵出城！破除「固守城池」無敵狀態！
            const hadFortified = nextEnemies.some((e) => e.hp > 0 && e.fortifiedInCastle);
            if (hadFortified) {
              setBattleLog(
                `🎭【詐敗成功！誘敵出城！】神博羊高喊「快撤」假裝退敗，丹水鎮關大將果然中計率軍殺出堅城追擊！城防徹底瓦解，現在所有攻擊完全有效且全體破防！`
              );
              nextEnemies = nextEnemies.map((e) => {
                if (e.hp <= 0) return e;
                spawnFloat(e.uid, '誘敵出城！攻擊生效！', '#fde047', true);
                return {
                  ...e,
                  fortifiedInCastle: false,
                  defDownTurns: 3,
                };
              });
            } else {
              setBattleLog(
                `🎭 神博羊施展「${skill.name}」擾亂敵軍陣腳，敵方全體陷入破防狀態！`
              );
              nextEnemies = nextEnemies.map((e) => {
                if (e.hp <= 0) return e;
                spawnFloat(e.uid, '中計破防！', '#fde047', true);
                return { ...e, defDownTurns: Math.max(e.defDownTurns, 2) };
              });
            }
            break;
          }
        }

        setAllies(nextAllies);
        alliesRef.current = nextAllies;
        setEnemies(nextEnemies);
        enemiesRef.current = nextEnemies;

        const tailMs = Math.max(420, animCfg.durationMs - animCfg.impactMs + 80);
        scheduleTimeout(() => {
          setActiveSkillVfx(null);
          setScreenShake('NONE');
          finishPlayerTurn(nextAllies, nextEnemies);
        }, tailMs);
      }, animCfg.impactMs);
    },
    [activeAlly, finishPlayerTurn, scheduleTimeout, spawnFloat]
  );

  // 點擊絕技按鈕
  const handleSelectSkill = (skill: SkillDef) => {
    if (!activeAlly || activeAlly.mp < skill.mpCost) return;

    if (skill.target === 'SINGLE_ENEMY') {
      setPendingSkill(skill);
      setMenuMode('TARGET_ENEMY');
      setBattleLog(`請選擇「${skill.name}」的目標敵人！`);
    } else if (skill.target === 'SINGLE_ALLY') {
      setPendingSkill(skill);
      setMenuMode('TARGET_ALLY');
      setBattleLog(`請選擇「${skill.name}」要回復真氣的同伴！`);
    } else {
      performSkill(skill);
    }
  };

  // 點擊敵人目標
  const handleEnemyClick = (enemyUid: string) => {
    if (phase !== 'PLAYER_MENU' || menuMode !== 'TARGET_ENEMY') return;
    if (pendingSkill) {
      performSkill(pendingSkill, enemyUid);
    } else {
      performBasicAttack(enemyUid);
    }
  };

  // 點擊我方目標（理性思辨淨化）
  const handleAllyTargetClick = (heroId: HeroId) => {
    if (phase !== 'PLAYER_MENU' || menuMode !== 'TARGET_ALLY' || !pendingSkill) return;
    performSkill(pendingSkill, heroId);
  };

  const livingEnemies = enemies.filter((e) => e.hp > 0);
  // 勝利／敗北結算時支援直接按 Enter 或空白鍵返回大地圖
  useEffect(() => {
    if (phase !== 'VICTORY' && phase !== 'DEFEAT') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (phase === 'VICTORY' && victorySummary) {
        onBattleEnd({
          outcome: 'VICTORY',
          updatedParty: victorySummary.updatedParty,
          expGained: victorySummary.expGained,
          goldGained: victorySummary.goldGained,
          levelUps: victorySummary.levelUps,
          bossId,
        });
      } else if (phase === 'DEFEAT') {
        onBattleEnd({
          outcome: 'DEFEAT',
          updatedParty: allies.map(
            ({ atb: _a, defending: _d, shieldHits: _s, ironWallHits: _i, ...m }) => ({
              ...m,
              hp: getEffectiveStats(m).maxHp,
              mp: m.maxMp,
            })
          ),
          expGained: 0,
          goldGained: 0,
          levelUps: [],
          bossId,
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, victorySummary, allies, bossId, onBattleEnd]);

  return (
    <div
      className={
        screenShake === 'ULTIMATE'
          ? 'battle-ultimate-shake'
          : screenShake === 'LIGHT'
            ? 'battle-light-shake'
            : ''
      }
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 35,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        background:
          'linear-gradient(180deg, #27373d 0%, #4e6569 24%, #9bb0a8 44%, #c9c7b2 53%, #5a6d52 54%, #364a38 80%, #1d2b22 100%)',
      }}
    >
      {/* 1~3 秒絕技演武與 40 級以上全畫面震撼大招特效層 */}
      {activeSkillVfx && (
        <SkillEffectOverlay
          skill={activeSkillVfx.skill}
          casterName={activeSkillVfx.casterName}
          config={activeSkillVfx.config}
        />
      )}
      {/* 武器專屬普攻斬擊特效層（劍氣／烈斧地裂／羽扇旋風刃） */}
      {basicAttackVfx && (
        <BasicAttackVfxOverlay
          key={basicAttackVfx.id}
          heroId={basicAttackVfx.heroId}
          targetXRatio={basicAttackVfx.targetXRatio}
          targetYRatio={basicAttackVfx.targetYRatio}
        />
      )}
      {/* 1080p 唯美古風仙俠竹林石台戰場原畫 */}
      <img
        src="./assets/bg-battle.jpg"
        alt="古風仙俠戰場"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 58%',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      {/* 柔和四邊水墨暗角，讓敵我立繪與 UI 更加立體清晰 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(12, 16, 14, 0.04) 28%, rgba(10, 14, 12, 0.42) 82%, rgba(10, 12, 10, 0.72) 100%)',
        }}
      />

      {/* 最頂層傷害／補血飄字層（zIndex: 62，永遠浮現於全畫面大招特效之上，絕不被大招遮擋數字！） */}
      {floats.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 72,
            bottom: 148,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            maxWidth: 1120,
            pointerEvents: 'none',
            zIndex: 62,
          }}
        >
          {(() => {
            const enemySlots = getEnemySlantedRowSlots(enemies.length);
            const allySlots = getAllySlantedRowSlots(allies.length);
            return floats.map((f, fIdx) => {
              const eIdx = enemies.findIndex((e) => e.uid === f.targetId);
              if (eIdx >= 0) {
                const slot = enemySlots[eIdx] ?? enemySlots[0];
                return (
                  <div
                    key={f.id}
                    style={{
                      position: 'absolute',
                      left: slot.left,
                      top: slot.top,
                      width: 170,
                      height: 170,
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      className={f.large ? 'float-pop-heavy' : 'float-pop'}
                      style={{
                        color: f.color,
                        fontSize: f.large ? 52 : 34,
                        top: 26 + (fIdx % 3) * 14,
                        padding: f.large ? '2px 10px' : 0,
                        background: f.large ? 'rgba(18, 8, 5, 0.56)' : 'transparent',
                        borderRadius: 8,
                        border: f.large ? '1px solid rgba(254, 240, 138, 0.45)' : 'none',
                      }}
                    >
                      {f.text}
                    </div>
                  </div>
                );
              }
              const aIdx = allies.findIndex((a) => a.id === f.targetId);
              if (aIdx >= 0) {
                const slot = allySlots[aIdx] ?? allySlots[0];
                return (
                  <div
                    key={f.id}
                    style={{
                      position: 'absolute',
                      right: slot.right,
                      bottom: slot.bottom,
                      width: 174,
                      height: 174,
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      className={f.large ? 'float-pop-heavy' : 'float-pop'}
                      style={{
                        color: f.color,
                        fontSize: f.large ? 46 : 32,
                        top: 10 + (fIdx % 3) * 14,
                      }}
                    >
                      {f.text}
                    </div>
                  </div>
                );
              }
              return null;
            });
          })()}
        </div>
      )}

      {/* 上方古風戰報橫幅（zIndex: 52，放大招時依然清晰可見精確傷害數值！） */}
      <div
        style={{
          position: 'relative',
          zIndex: 52,
          display: 'flex',
          justifyContent: 'center',
          padding: isCompact ? '10px 10px 0' : '12px 18px 0',
        }}
      >
        <div
          className="wood-panel"
          style={{
            width: 'min(1302px, 100%)',
            padding: isCompact ? '7px 12px' : '9px 18px',
            display: 'flex',
            flexWrap: isCompact ? 'wrap' : 'nowrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: isCompact ? 6 : 12,
          }}
        >
          <span
            style={{
              fontSize: isCompact ? 20 : 26,
              fontWeight: 900,
              color: '#f5d882',
              letterSpacing: isCompact ? 1 : 2,
              whiteSpace: 'nowrap',
            }}
          >
            【{phase === 'PLAYER_MENU' ? '等待指令・集氣暫停' : '仙俠遭遇戰・即時集氣'}】
          </span>
          <span
            style={{
              fontSize: isCompact ? 22 : 30,
              color: '#f7eed9',
              flex: isCompact ? '1 1 100%' : 1,
              textAlign: isCompact ? 'left' : 'center',
              fontWeight: 700,
            }}
          >
            {battleLog}
          </span>
        </div>
      </div>

      {/* 中央主戰場：經典《軒轅劍》左上敵群 vs 右下我方三人斜向站位 */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          width: '100%',
          maxWidth: 1120,
          maxHeight: isCompact ? 860 : undefined,
          margin: 'auto',
          zIndex: 10,
        }}
      >
        {/* 左上方：敵方 1~3 隻斜橫排（↙↗ 並肩面向我方，非前後排） */}
        {(() => {
          const enemySlots = getEnemySlantedRowSlots(enemies.length);
          return enemies.map((enemy, idx) => {
            const slot = enemySlots[idx] ?? enemySlots[0];
            const isDead = enemy.hp <= 0;
            const isSelectable =
              phase === 'PLAYER_MENU' && menuMode === 'TARGET_ENEMY' && !isDead;
            const isLunging = lungingId === enemy.uid;
            const isHit = hitIds.includes(enemy.uid);
            const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));

            return (
              <div
                key={enemy.uid}
                onClick={() => isSelectable && handleEnemyClick(enemy.uid)}
                style={{
                  position: 'absolute',
                  left: slot.left,
                  top: slot.top,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: isSelectable ? 'pointer' : 'default',
                  pointerEvents: isDead ? 'none' : 'auto',
                  zIndex: 12 + idx,
                }}
              >
                {/* 選擇目標提示 */}
                {isSelectable && (
                  <div
                    className="atb-ready-glow"
                    style={{
                      marginBottom: 4,
                      padding: '3px 12px',
                      background: 'linear-gradient(180deg, #b91c1c, #7f1d1d)',
                      border: '2px solid #fef08a',
                      color: '#fff8db',
                      fontSize: 22,
                      fontWeight: 900,
                      borderRadius: 4,
                      boxShadow: '0 0 16px rgba(250, 204, 21, 0.85)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ▼ {pendingSkill ? `點擊施放` : `點擊攻擊`}
                  </div>
                )}

                {/* 敵人精靈＋地板陰影 */}
                <div
                  className={`${isLunging ? 'anim-enemy-lunge' : ''} ${isHit ? 'anim-hit-shake' : ''}`}
                  style={{
                    position: 'relative',
                    padding: 4,
                    borderRadius: 8,
                    outline: isSelectable ? '2.5px solid #fef08a' : 'none',
                    background: isSelectable ? 'rgba(250, 204, 21, 0.16)' : 'transparent',
                    boxShadow: isSelectable ? '0 0 22px rgba(250, 204, 21, 0.4)' : 'none',
                    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
                  }}
                >
                  {!isDead && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 88,
                        height: 18,
                        borderRadius: '50%',
                        background: 'rgba(10, 14, 12, 0.48)',
                      }}
                    />
                  )}
                  <EnemyBattleSprite spriteKey={enemy.spriteKey} dead={isDead} compact={isCompact} />
                </div>

                {/* 敵人名牌＋血條＋敵方集氣細條 */}
                {!isDead && (
                  <div
                    className="wood-panel-crimson"
                    style={{
                      marginTop: -4,
                      padding: '4px 10px',
                      minWidth: 162,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 20,
                        fontWeight: 700,
                        color: '#fff4d6',
                        marginBottom: 3,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>{enemy.name}</span>
                      {enemy.fortifiedInCastle && (
                        <span
                          style={{
                            fontSize: 20,
                            background: '#7f1d1d',
                            border: '1px solid #fde047',
                            color: '#fef08a',
                            padding: '0 4px',
                            borderRadius: 2,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          🏯守城無效
                        </span>
                      )}
                      {!enemy.fortifiedInCastle && enemy.defDownTurns > 0 && (
                        <span
                          style={{
                            fontSize: 20,
                            background: '#b45309',
                            color: '#fef08a',
                            padding: '0 4px',
                            borderRadius: 2,
                          }}
                        >
                          破防
                        </span>
                      )}
                    </div>
                    {/* HP 紅條與數值 */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 15,
                        color: '#fecaca',
                        marginBottom: 2,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>HP</span>
                      <span>
                        {enemy.hp}/{enemy.maxHp}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        background: '#210a0a',
                        border: '1px solid #7f1d1d',
                        marginBottom: 3,
                      }}
                    >
                      <div
                        style={{
                          width: `${hpPct}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #b91c1c, #f87171)',
                          transition: 'width 0.25s ease',
                        }}
                      />
                    </div>
                    {/* 敵人集氣金條 */}
                    <div
                      style={{
                        height: 4,
                        background: '#1f1608',
                        border: '1px solid #6b4e18',
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.round(enemy.atb)}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #d97706, #fde047)',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          });
        })()}

        {/* 右下方：我方 1~3 人斜橫排（↙↗ 並肩面向敵群，非前後排） */}
        {(() => {
          const allySlots = getAllySlantedRowSlots(allies.length);
          return allies.map((ally, idx) => {
            const slot = allySlots[idx] ?? allySlots[0];
            const isDead = ally.hp <= 0;
            const isActive = phase === 'PLAYER_MENU' && activeAllyId === ally.id;
            const isSelectableAlly =
              phase === 'PLAYER_MENU' && menuMode === 'TARGET_ALLY' && !isDead;
            const isLunging = lungingId === ally.id;
            const isCasting = castingId === ally.id;
            const isHit = hitIds.includes(ally.id);

            return (
              <div
                key={ally.id}
                onClick={() => isSelectableAlly && handleAllyTargetClick(ally.id)}
                style={{
                  position: 'absolute',
                  right: slot.right,
                  bottom: slot.bottom,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: isSelectableAlly ? 'pointer' : 'default',
                  zIndex: 15 + idx,
                }}
              >
                {/* 狀態徽章（行動中 / 防禦 / 護體 / 鐵壁） */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 2, minHeight: 20 }}>
                  {isActive && (
                    <span
                      style={{
                        padding: '1px 7px',
                        background: '#962626',
                        border: '1px solid #f5d882',
                        color: '#fff8db',
                        fontSize: 22,
                        fontWeight: 900,
                        borderRadius: 2,
                      }}
                    >
                      ★ 行動中
                    </span>
                  )}
                  {isSelectableAlly && (
                    <span
                      style={{
                        padding: '1px 7px',
                        background: '#1e5e52',
                        border: '1px solid #f5d882',
                        color: '#ecfdf5',
                        fontSize: 22,
                        fontWeight: 900,
                        borderRadius: 2,
                      }}
                    >
                      ▼ 選擇對象
                    </span>
                  )}
                  {ally.defending && (
                    <span
                      style={{
                        padding: '1px 5px',
                        background: '#1e3a8a',
                        border: '1px solid #93c5fd',
                        color: '#dbeafe',
                        fontSize: 20,
                      }}
                    >
                      防禦
                    </span>
                  )}
                  {ally.shieldHits > 0 && (
                    <span
                      style={{
                        padding: '1px 5px',
                        background: '#854d0e',
                        border: '1px solid #facc15',
                        color: '#fef9c3',
                        fontSize: 20,
                      }}
                    >
                      護體({ally.shieldHits})
                    </span>
                  )}
                  {ally.ironWallHits > 0 && (
                    <span
                      style={{
                        padding: '1px 5px',
                        background: '#7c2d12',
                        border: '1px solid #fdba74',
                        color: '#ffedd5',
                        fontSize: 20,
                      }}
                    >
                      鐵壁({ally.ironWallHits})
                    </span>
                  )}
                </div>

                {/* 守護精靈「凰潔小靈」漂浮在神博羊身旁，自動攻擊與補血 */}
                {ally.id === 'shenboyang' && hasSpiritCompanion && !isDead && (
                  <div
                    className={
                      spiritAction === 'ATTACK'
                        ? 'anim-ally-lunge'
                        : spiritAction === 'HEAL'
                          ? 'anim-cast-glow'
                          : ''
                    }
                    style={{
                      position: 'absolute',
                      right: isCompact ? -18 : -82,
                      top: isCompact ? -68 : -16,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      pointerEvents: 'none',
                      zIndex: 24,
                    }}
                  >
                    <div
                      style={{
                        borderRadius: '50%',
                        background:
                          'radial-gradient(circle, rgba(103, 232, 249, 0.34), transparent 72%)',
                        padding: 2,
                      }}
                    >
                      <SpiritBattleSprite />
                    </div>
                    <div
                      style={{
                        marginTop: -4,
                        padding: '1px 6px',
                        background: 'rgba(14, 42, 36, 0.92)',
                        border: '1px solid #67e8f9',
                        color: '#a7f3d0',
                        fontSize: 20,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      ✨ 凰潔小靈
                    </div>
                    <div
                      style={{
                        width: 50,
                        height: 4,
                        marginTop: 2,
                        background: '#0d2622',
                        border: '1px solid #2dd4bf',
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.round(spiritAtb)}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #22d3ee, #4ade80)',
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* 角色像素精靈 */}
                <div
                  className={`${isLunging ? 'anim-ally-lunge' : ''} ${
                    isCasting ? 'anim-cast-glow' : ''
                  } ${isHit ? 'anim-hit-shake' : ''}`}
                  style={{
                    position: 'relative',
                    padding: 4,
                    borderRadius: 6,
                    outline: isSelectableAlly ? '2px dashed #4ade80' : 'none',
                  }}
                >
                  {/* 腳底陰影或蓄滿金光環 */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 6,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: isActive ? 102 : 84,
                      height: isActive ? 22 : 16,
                      borderRadius: '50%',
                      background: isActive
                        ? 'radial-gradient(ellipse, rgba(250, 204, 21, 0.72), rgba(217, 178, 82, 0.08))'
                        : 'rgba(10, 14, 12, 0.45)',
                      transition: 'all 0.2s ease',
                    }}
                  />
                  <HeroBattleSprite heroId={ally.id} dead={isDead} compact={isCompact} />
                </div>

                <div
                  style={{
                    marginTop: -2,
                    padding: '1px 8px',
                    background: 'rgba(28, 16, 10, 0.88)',
                    border: '1px solid #d9b252',
                    color: isDead ? '#9ca3af' : '#f5d882',
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  {ally.name}
                  {isDead ? '（重傷）' : ''}
                </div>
              </div>
            );
          });
        })()}

        {/* 直接點擊目標模式：不彈出冗長名單框，改於底部中央顯示精簡提示條＋取消按鈕 */}
        {phase === 'PLAYER_MENU' &&
          activeAlly &&
          (menuMode === 'TARGET_ENEMY' || menuMode === 'TARGET_ALLY') && (
            <div
              className="wood-panel"
              style={{
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                bottom: 10,
                maxWidth: 'calc(100% - 20px)',
                padding: isCompact ? '7px 12px' : '8px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: isCompact ? 'wrap' : 'nowrap',
                gap: isCompact ? 8 : 14,
                zIndex: 35,
                whiteSpace: isCompact ? 'normal' : 'nowrap',
              }}
            >
              <span style={{ fontSize: isCompact ? 19 : 22, fontWeight: 900, color: '#fef08a' }}>
                {menuMode === 'TARGET_ENEMY'
                  ? `🎯 請直接點擊場上敵人（${activeAlly.name}・${pendingSkill ? pendingSkill.name : '攻擊'}）`
                  : `✨ 請直接點擊我方隊友（${activeAlly.name}・${pendingSkill?.name ?? '絕技'}）`}
              </span>
              <button
                type="button"
                className="ancient-btn"
                style={{ fontSize: 19, padding: '3px 14px', whiteSpace: 'nowrap' }}
                onClick={() => {
                  setMenuMode(pendingSkill ? 'SKILLS' : 'ROOT');
                  if (!pendingSkill) setPendingSkill(null);
                }}
              >
                取消
              </button>
            </div>
          )}

        {/* 浮動古風指令選單（僅在主選單與絕技選單時顯示，選目標時完全隱藏不遮怪！） */}
        {phase === 'PLAYER_MENU' &&
          activeAlly &&
          (menuMode === 'ROOT' || menuMode === 'SKILLS') && (
          <div
            className="wood-panel"
            style={{
              position: 'absolute',
              left: menuMode === 'SKILLS' ? '50%' : 14,
              transform: menuMode === 'SKILLS' ? 'translateX(-50%)' : 'none',
              bottom: 6,
              width:
                menuMode === 'SKILLS'
                  ? 'min(1040px, calc(100% - 20px))'
                  : 'min(360px, calc(100% - 24px))',
              maxHeight: 'calc(100% - 36px)',
              overflowY: 'auto',
              padding: '10px 14px',
              zIndex: 35,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
                paddingBottom: 6,
                borderBottom: '1px solid rgba(217, 178, 82, 0.4)',
                gap: 10,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 900, color: '#f5d882', whiteSpace: 'nowrap' }}>
                ✦ {activeAlly.name}・{menuMode === 'ROOT' ? '行動指令' : '專屬絕技'}
              </span>
              {menuMode === 'SKILLS' && (
                <button
                  type="button"
                  className="ancient-btn"
                  style={{ fontSize: 20, padding: '3px 12px', whiteSpace: 'nowrap' }}
                  onClick={() => {
                    setMenuMode('ROOT');
                    setPendingSkill(null);
                  }}
                >
                  返回
                </button>
              )}
            </div>

            {menuMode === 'ROOT' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className="ancient-btn ancient-btn-crimson"
                  style={{ fontSize: 24, padding: '8px 12px', whiteSpace: 'nowrap' }}
                  onClick={() => {
                    setPendingSkill(null);
                    if (livingEnemies.length === 1) {
                      performBasicAttack(livingEnemies[0].uid);
                    } else {
                      setMenuMode('TARGET_ENEMY');
                      setBattleLog(`請選擇 ${activeAlly.name} 要攻擊的目標敵人！`);
                    }
                  }}
                >
                  ⚔️ 攻擊
                </button>
                <button
                  type="button"
                  className="ancient-btn ancient-btn-jade"
                  style={{ fontSize: 24, padding: '8px 12px', whiteSpace: 'nowrap' }}
                  onClick={() => setMenuMode('SKILLS')}
                >
                  ✨ 絕技
                </button>
                <button
                  type="button"
                  className="ancient-btn"
                  style={{ fontSize: 24, padding: '8px 12px', whiteSpace: 'nowrap' }}
                  onClick={performDefend}
                >
                  🛡️ 防禦
                </button>
                <button
                  type="button"
                  className="ancient-btn"
                  style={{ fontSize: 24, padding: '8px 12px', whiteSpace: 'nowrap' }}
                  onClick={performRetreat}
                >
                  🏃 撤退
                </button>
              </div>
            )}

            {menuMode === 'SKILLS' && (
              <div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(330px, 100%), 1fr))',
                    gap: 8,
                    maxHeight: isCompact ? 420 : 330,
                    overflowY: 'auto',
                    paddingRight: 4,
                  }}
                >
                  {activeAlly.skills.map((skill) => {
                    const canAfford = activeAlly.mp >= skill.mpCost;
                    const cleanDesc =
                      skill.unlockLevel >= 40
                        ? skill.description.replace(/^【全畫面大招】/, '')
                        : skill.description;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        disabled={!canAfford}
                        className="ancient-btn"
                        style={{
                          textAlign: 'left',
                          padding: '8px 12px',
                          letterSpacing: 0.4,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                        onClick={() => handleSelectSkill(skill)}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              minWidth: 0,
                              overflow: 'hidden',
                            }}
                          >
                            <span
                              style={{
                                color: '#f5d882',
                                fontSize: 22,
                                fontWeight: 900,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {skill.name}
                            </span>
                            {skill.unlockLevel >= 40 && (
                              <span
                                style={{
                                  fontSize: 14,
                                  padding: '1px 6px',
                                  background: '#7f1d1d',
                                  border: '1px solid #fde047',
                                  color: '#fef08a',
                                  borderRadius: 3,
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                }}
                              >
                                🔥 大招
                              </span>
                            )}
                            {skill.unlockLevel > 1 && skill.unlockLevel < 40 && (
                              <span
                                style={{
                                  fontSize: 15,
                                  color: '#c4b18e',
                                  fontWeight: 600,
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                }}
                              >
                                Lv.{skill.unlockLevel}
                              </span>
                            )}
                          </div>
                          <span
                            style={{
                              fontSize: 18,
                              fontWeight: 700,
                              color: canAfford ? '#7dd3fc' : '#f87171',
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}
                          >
                            真氣 {skill.mpCost}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: 17,
                            lineHeight: 1.4,
                            color: '#dfd3bc',
                            fontWeight: 500,
                          }}
                        >
                          {cleanDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  const nextSkill = getNextSkillToLearn(activeAlly.id, activeAlly.level);
                  return (
                    <div
                      style={{
                        marginTop: 7,
                        paddingTop: 5,
                        borderTop: '1px solid rgba(217, 178, 82, 0.25)',
                        fontSize: 17,
                        color: '#d4c3a3',
                        textAlign: 'right',
                      }}
                    >
                      {nextSkill
                        ? `下一新絕技：Lv.${nextSkill.unlockLevel} 領悟「${nextSkill.name}」`
                        : `已習得全部絕技（上限 Lv.${MAX_LEVEL}）`}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 下方深色木質＋金邊三人狀態欄（頭像、名稱、HP 紅條、MP 藍條、ATB 金條 0%~100%） */}
      <div
        className="wood-panel"
        style={{
          position: 'relative',
          zIndex: 25,
          margin: isCompact ? '0 8px 10px' : '0 16px 14px',
          padding: isCompact ? '7px 8px' : '10px 14px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: isCompact ? 6 : 12,
          }}
        >
          {allies.map((ally) => {
            const eff = getEffectiveStats(ally);
            const hpPct = Math.max(0, Math.round((ally.hp / eff.maxHp) * 100));
            const mpPct = Math.max(0, Math.round((ally.mp / ally.maxMp) * 100));
            const atbPct = Math.min(100, Math.round(ally.atb));
            const isReady = atbPct >= 100 && ally.hp > 0;
            const isActive = phase === 'PLAYER_MENU' && activeAllyId === ally.id;
            const maxEnemyTier = Math.max(
              0,
              ...enemies
                .filter((e) => e.hp > 0)
                .map((e) => getRecommendedTierForLevel(e.level))
            );
            const isUnderGeared =
              maxEnemyTier > 0 &&
              (eff.weaponTier < maxEnemyTier || eff.armorTier < maxEnemyTier);

            const isAllyTargetable =
              phase === 'PLAYER_MENU' && menuMode === 'TARGET_ALLY' && ally.hp > 0;
            return (
              <div
                key={ally.id}
                onClick={() => isAllyTargetable && handleAllyTargetClick(ally.id)}
                className={isActive || isAllyTargetable ? 'atb-ready-glow' : ''}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: isCompact ? 6 : 11,
                  padding: isCompact ? '6px 6px' : '8px 10px',
                  cursor: isAllyTargetable ? 'pointer' : 'default',
                  background: isAllyTargetable
                    ? 'linear-gradient(180deg, rgba(22, 82, 70, 0.92), rgba(14, 46, 40, 0.96))'
                    : isActive
                      ? 'linear-gradient(180deg, rgba(84, 46, 22, 0.92), rgba(46, 24, 12, 0.95))'
                      : 'rgba(15, 9, 6, 0.62)',
                  border: isAllyTargetable
                    ? '2px solid #67e8f9'
                    : isActive
                      ? '2px solid #f5d882'
                      : '1px solid rgba(217, 178, 82, 0.35)',
                  borderRadius: 3,
                  opacity: ally.hp <= 0 ? 0.52 : 1,
                }}
              >
                <HeroPortraitCanvas heroId={ally.id} size={isCompact ? 50 : 86} />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      flexWrap: 'wrap',
                      gap: 2,
                      marginBottom: isCompact ? 2 : 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: isCompact ? 20 : 30,
                        fontWeight: 900,
                        color: isActive ? '#fff7d6' : '#f5d882',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {ally.name}
                    </span>
                    <span style={{ fontSize: isCompact ? 14 : 22, color: isUnderGeared ? '#fca5a5' : '#d6c3a5', whiteSpace: 'nowrap' }}>
                      Lv.{ally.level}・速{eff.spd}
                      {isUnderGeared ? ' ⚠' : ''}
                    </span>
                  </div>

                  {/* HP 生命紅條 */}
                  <div style={{ marginBottom: isCompact ? 2 : 4 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: isCompact ? 14 : 22,
                        color: '#fecaca',
                        marginBottom: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>{isCompact ? '命' : '生命'}</span>
                      <span>
                        {ally.hp}/{eff.maxHp}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        background: '#260b0b',
                        border: '1px solid #7f1d1d',
                      }}
                    >
                      <div
                        style={{
                          width: `${hpPct}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #b91c1c, #ef4444)',
                          transition: 'width 0.2s ease',
                        }}
                      />
                    </div>
                  </div>

                  {/* MP 真氣藍條 */}
                  <div style={{ marginBottom: isCompact ? 2 : 4 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: isCompact ? 14 : 22,
                        color: '#bae6fd',
                        marginBottom: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>{isCompact ? '氣' : '真氣'}</span>
                      <span>
                        {ally.mp}/{ally.maxMp}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        background: '#0d1b33',
                        border: '1px solid #1e40af',
                      }}
                    >
                      <div
                        style={{
                          width: `${mpPct}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #1d4ed8, #38bdf8)',
                          transition: 'width 0.2s ease',
                        }}
                      />
                    </div>
                  </div>

                  {/* ATB 集氣金條 (0%~100%) */}
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: isCompact ? 14 : 22,
                        color: isReady ? '#fef08a' : '#e8cb7f',
                        fontWeight: isReady ? 900 : 500,
                        marginBottom: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>集氣</span>
                      <span>{atbPct}%</span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        background: '#241806',
                        border: '1px solid #92661a',
                      }}
                    >
                      <div
                        style={{
                          width: `${atbPct}%`,
                          height: '100%',
                          background: isReady
                            ? 'linear-gradient(90deg, #f59e0b, #fef08a)'
                            : 'linear-gradient(90deg, #b45309, #eab308)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {Array.from({ length: Math.max(0, 3 - allies.length) }).map((_, emptyIdx) => (
            <div
              key={`empty_slot_${emptyIdx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px 10px',
                background: 'rgba(15, 9, 6, 0.35)',
                border: '1px dashed rgba(217, 178, 82, 0.25)',
                borderRadius: 3,
                color: '#8f7d63',
                fontSize: 26,
                letterSpacing: 1,
              }}
            >
              〔尚待主線招募夥伴〕
            </div>
          ))}
        </div>
      </div>

      {/* 勝利結算與「古風升級提示框」（寬版並排＋固定底部按鈕永不超框） */}
      {phase === 'VICTORY' && victorySummary && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(10, 7, 5, 0.76)',
            zIndex: 55,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="wood-panel"
            style={{
              width: 'min(1160px, 95%)',
              maxHeight: '90%',
              display: 'flex',
              flexDirection: 'column',
              padding: '16px 22px',
              textAlign: 'center',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                flexShrink: 0,
                fontSize: 36,
                fontWeight: 900,
                color: '#f5d882',
                letterSpacing: 4,
                marginBottom: 6,
                paddingBottom: 6,
                borderBottom: '1px solid rgba(217, 178, 82, 0.45)',
              }}
            >
              ✦ 戰 勝 歸 來 ✦
            </div>

            <div
              style={{
                flexShrink: 0,
                display: 'flex',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: 28,
                fontSize: 28,
                margin: '8px 0 12px',
                color: '#f7eed9',
              }}
            >
              <span>
                獲得經驗：
                <strong style={{ color: '#4ade80' }}>+{victorySummary.expGained}</strong>
              </span>
              <span>
                獲得紋銀：
                <strong style={{ color: '#f5d882' }}>+{victorySummary.goldGained} 兩</strong>
              </span>
            </div>

            {victorySummary.levelUps.length > 0 && (
              <div
                className="wood-panel-jade"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  padding: '10px 14px',
                  marginBottom: 12,
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 900,
                    color: '#fef08a',
                    textAlign: 'center',
                    marginBottom: 8,
                    letterSpacing: 2,
                  }}
                >
                  ★ 修為精進・境界突破！ ★
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: 10,
                  }}
                >
                  {victorySummary.levelUps.map((lu) => (
                    <div
                      key={lu.heroId}
                      style={{
                        background: 'rgba(8, 20, 16, 0.65)',
                        border: '1px solid rgba(217, 178, 82, 0.4)',
                        padding: '8px 12px',
                        borderRadius: 3,
                        fontSize: 20,
                        lineHeight: 1.5,
                      }}
                    >
                      <div style={{ fontWeight: 900, color: '#f5d882', fontSize: 22, marginBottom: 4 }}>
                        {lu.name}：Lv.{lu.oldLevel} → Lv.{lu.newLevel}
                        {lu.newLevel >= MAX_LEVEL ? '（滿級！）' : '（精氣全滿！）'}
                      </div>
                      <div style={{ color: '#d9f2e6' }}>
                        生命 +{lu.hpGain}・真氣 +{lu.mpGain}・攻擊 +{lu.atkGain}・靈力 +
                        {lu.magGain}・防禦 +{lu.defGain}・速度 +{lu.spdGain}
                      </div>
                      {lu.learnedSkills.length > 0 && (
                        <div
                          style={{
                            marginTop: 5,
                            color: '#fef08a',
                            fontWeight: 900,
                            fontSize: 21,
                          }}
                        >
                          ✨ 領悟新絕技：{lu.learnedSkills.join('、')}！
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ flexShrink: 0, paddingTop: 4 }}>
              <button
                type="button"
                className="ancient-btn ancient-btn-crimson"
                style={{ padding: '10px 34px', fontSize: 28 }}
                onClick={() =>
                  onBattleEnd({
                    outcome: 'VICTORY',
                    updatedParty: victorySummary.updatedParty,
                    expGained: victorySummary.expGained,
                    goldGained: victorySummary.goldGained,
                    levelUps: victorySummary.levelUps,
                    bossId,
                  })
                }
              >
                {bossId === 'taipei_final_boss'
                  ? '開啟「全島制霸」結局'
                  : '返回大地圖'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 敗北回城提示框 */}
      {phase === 'DEFEAT' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(10, 7, 5, 0.78)',
            zIndex: 55,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className="wood-panel-crimson"
            style={{ width: 'min(651px, 100%)', padding: '22px 26px', textAlign: 'center' }}
          >
            <div style={{ fontSize: 44, fontWeight: 900, color: '#f5d882', marginBottom: 10 }}>
              暫避鋒芒・回城療傷
            </div>
            <p style={{ fontSize: 28, lineHeight: 1.7, marginBottom: 18, color: '#f7eed9' }}>
              神博羊一行力戰負傷，已由南疆鄉民護送回高熊城客棧休養，生命與真氣將全數恢復。
            </p>
            <button
              type="button"
              className="ancient-btn"
              onClick={() =>
                onBattleEnd({
                  outcome: 'DEFEAT',
                  updatedParty: allies.map(
                    ({ atb: _a, defending: _d, shieldHits: _s, ironWallHits: _i, ...m }) => ({
                      ...m,
                      hp: getEffectiveStats(m).maxHp,
                      mp: m.maxMp,
                    })
                  ),
                  expGained: 0,
                  goldGained: 0,
                  levelUps: [],
                  bossId,
                })
              }
            >
              返回高熊城
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
