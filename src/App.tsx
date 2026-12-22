import React, { useCallback, useEffect, useRef, useState } from 'react';
import { musicEngine, type BgmTrackId } from './audio/musicEngine';
import { BattleScreen } from './components/BattleScreen';
import { EndingCutscene } from './components/EndingCutscene';
import { HeroJoinEventModal } from './components/HeroJoinEventModal';
import { HudOverlay } from './components/HudOverlay';
import { InventoryCraftModal } from './components/InventoryCraftModal';
import { IslandPuzzleModal } from './components/IslandPuzzleModal';
import { MusicControlWidget } from './components/MusicControlWidget';
import { OpeningIntroAnimation } from './components/OpeningIntroAnimation';
import { PreBattleDialog } from './components/PreBattleDialog';
import { QuestStoryModal } from './components/QuestStoryModal';
import { SkillTreeModal } from './components/SkillTreeModal';
import { SpiritStoryModal } from './components/SpiritStoryModal';
import { TitleScreen } from './components/TitleScreen';
import { TownMenuModal } from './components/TownMenuModal';
import { VictoryEndingScreen } from './components/VictoryEndingScreen';
import { WorldMapCanvas } from './components/WorldMapCanvas';
import { generateEnemyFormation } from './data/enemies';
import { normalizeEquipmentId } from './data/equipment';
import { getIslandPuzzleAt, type IslandPuzzleMarker } from './data/islandPuzzles';
import {
  MAX_LEVEL,
  createHeroTemplate,
  createInitialParty,
  getEffectiveStats,
  getUnlockedSkillsForHero,
} from './data/party';
import {
  INITIAL_QUEST_PROGRESS,
  MAP_QUEST_MARKERS,
  QUEST_CUTSCENES,
  type QuestEventId,
} from './data/quests';
import {
  BOSS_ENCOUNTERS,
  HERO_RECRUITMENT_EVENTS,
  SPIRIT_EVENT_POS,
} from './data/story';
import {
  INITIAL_PLAYER_POS,
  MAP_HEIGHT,
  MAP_WIDTH,
  getGateAt,
  getRegionAt,
  getTileAt,
  getTownAt,
  isEncounterTile,
  isWalkable,
} from './data/taiwanMap';
import type {
  BattleResult,
  BossEncounterDef,
  ChapterNumber,
  DialogMessage,
  Direction,
  EnemyTemplate,
  EquipmentItem,
  GameScene,
  HeroId,
  KeyItemId,
  PartyMember,
  QuestProgress,
  RecruitableCompanionId,
  SavedGameState,
  TownInfo,
} from './types/game';

const SAVE_STORAGE_KEY = 'taiwan_rpg_save_v3';
const MOVE_DURATION_MS = 155;
const SAFE_STEPS_AFTER_START_OR_BATTLE = 3;

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  KeyW: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  d: 'right',
  D: 'right',
};

const DIR_DELTA: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

/**
 * 滑鼠／觸控點擊尋路（BFS 最短路徑，支援點擊城鎮、離島、奇遇點，點擊封鎖關卡則自動走到門前觸發挑戰！）
 */
function findAutoWalkPath(
  start: { x: number; y: number },
  target: { x: number; y: number },
  unlockedGates: string[],
  hasShip: boolean
): Array<{ x: number; y: number }> {
  if (start.x === target.x && start.y === target.y) return [];

  const targetTile = getTileAt(target.x, target.y, unlockedGates);
  const targetIsLockedGate = targetTile === 'GATE_LOCKED';
  const targetWalkable = isWalkable(targetTile, target.x, target.y, hasShip);

  // 若點擊相鄰不可走格（如關卡或山脈），直接回傳該格觸發碰撞／關主對話
  if (!targetWalkable && Math.abs(start.x - target.x) + Math.abs(start.y - target.y) === 1) {
    return [{ x: target.x, y: target.y }];
  }

  const keyOf = (x: number, y: number) => `${x},${y}`;
  const queue: Array<{ x: number; y: number }> = [start];
  const parent = new Map<string, { x: number; y: number } | null>();
  parent.set(keyOf(start.x, start.y), null);

  let bestNode = start;
  let bestDist = Math.abs(start.x - target.x) + Math.abs(start.y - target.y);
  let reachedExact = false;

  const dirs = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === target.x && cur.y === target.y) {
      reachedExact = true;
      bestNode = cur;
      break;
    }

    const d = Math.abs(cur.x - target.x) + Math.abs(cur.y - target.y);
    if (d < bestDist) {
      bestDist = d;
      bestNode = cur;
    }

    for (const { dx, dy } of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= MAP_WIDTH || ny < 0 || ny >= MAP_HEIGHT) continue;
      const nk = keyOf(nx, ny);
      if (parent.has(nk)) continue;
      const tile = getTileAt(nx, ny, unlockedGates);
      if (!isWalkable(tile, nx, ny, hasShip)) continue;
      parent.set(nk, cur);
      queue.push({ x: nx, y: ny });
    }
  }

  const endNode = reachedExact ? target : bestNode;
  const path: Array<{ x: number; y: number }> = [];
  let cur: { x: number; y: number } | null = endNode;
  while (cur && !(cur.x === start.x && cur.y === start.y)) {
    path.push(cur);
    cur = parent.get(keyOf(cur.x, cur.y)) ?? null;
  }
  path.reverse();

  // 若點擊的是封鎖關卡且已走到門前相鄰格，補上最後一步撞門以自動觸發關主／爆破對話！
  if (
    targetIsLockedGate &&
    Math.abs(endNode.x - target.x) + Math.abs(endNode.y - target.y) === 1
  ) {
    path.push({ x: target.x, y: target.y });
  }

  return path;
}

function createFreshSave(): SavedGameState {
  return {
    version: 3,
    chapter: 1,
    unlockedGates: [],
    hasCapitalPass: false,
    hasSpiritCompanion: false,
    hasClearedGame: false,
    totalWins: 0,
    gold: 120,
    keyItems: [],
    quests: { ...INITIAL_QUEST_PROGRESS },
    party: createInitialParty(),
    playerPos: { ...INITIAL_PLAYER_POS },
    direction: 'up',
  };
}

function loadSavedGame(): { state: SavedGameState; restored: boolean } {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return { state: createFreshSave(), restored: false };
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;
    if (
      parsed.version !== 3 ||
      !Array.isArray(parsed.party) ||
      parsed.party.length === 0 ||
      !parsed.playerPos
    ) {
      return { state: createFreshSave(), restored: false };
    }
    const restoredQuests: QuestProgress = {
      ...INITIAL_QUEST_PROGRESS,
      ...(parsed.quests ?? {}),
    };
    // 確保每個隊員都有完整的 8 階裝備（自動升級舊 ID 或補齊第 0 階初始裝），並依等級與劇情同步武學樹
    const normalizedParty = parsed.party.map((m) => {
      const clampedLv = Math.max(1, Math.min(MAX_LEVEL, m.level ?? 1));
      const normalizedEquip = {
        weaponId: normalizeEquipmentId(m.equipment?.weaponId, 'weapon', m.id),
        armorId: normalizeEquipmentId(m.equipment?.armorId, 'armor', m.id),
        bootsId: normalizeEquipmentId(m.equipment?.bootsId, 'boots', m.id),
      };
      const template = createHeroTemplate(m.id, 1);
      const rebuilt: PartyMember = {
        ...m,
        name: template.name,
        title: template.title,
        level: clampedLv,
        exp: clampedLv >= MAX_LEVEL ? 0 : m.exp ?? 0,
        equipment: normalizedEquip,
        skills: getUnlockedSkillsForHero(m.id, clampedLv, restoredQuests),
      };
      const effMaxHp = getEffectiveStats(rebuilt).maxHp;
      return {
        ...rebuilt,
        hp: Math.min(effMaxHp, Math.max(1, rebuilt.hp ?? effMaxHp)),
      };
    });
    return {
      state: {
        version: 3,
        chapter: (parsed.chapter ?? 1) as ChapterNumber,
        unlockedGates: Array.isArray(parsed.unlockedGates) ? parsed.unlockedGates : [],
        hasCapitalPass: Boolean(parsed.hasCapitalPass),
        hasSpiritCompanion: Boolean(parsed.hasSpiritCompanion),
        hasClearedGame: Boolean(parsed.hasClearedGame),
        totalWins: typeof parsed.totalWins === 'number' ? parsed.totalWins : 0,
        gold: typeof parsed.gold === 'number' ? parsed.gold : 120,
        keyItems: Array.isArray(parsed.keyItems) ? parsed.keyItems : [],
        quests: restoredQuests,
        party: normalizedParty,
        playerPos: parsed.playerPos,
        direction: parsed.direction ?? 'up',
      },
      restored: true,
    };
  } catch {
    return { state: createFreshSave(), restored: false };
  }
}

interface ViewportStage {
  scale: number;
  virtualW: number;
  virtualH: number;
  isCompact: boolean;
  isMobile: boolean;
}

function computeViewportStage(): ViewportStage {
  if (typeof window === 'undefined') {
    return { scale: 1, virtualW: 1280, virtualH: 720, isCompact: false, isMobile: false };
  }
  const realW = Math.max(280, Math.round(window.visualViewport?.width ?? window.innerWidth));
  const realH = Math.max(280, Math.round(window.visualViewport?.height ?? window.innerHeight));
  const isPortrait = realH > realW;
  const isMobile = realW < 1080 || realH < 640;

  if (realW >= 1120 && realH >= 660) {
    return { scale: 1, virtualW: realW, virtualH: realH, isCompact: false, isMobile: false };
  }

  const targetW = isPortrait && realW < 760 ? 740 : 1120;
  const targetH = 660;
  const scale = Math.min(1, realW / targetW, realH / targetH);
  const virtualW = Math.ceil(realW / scale);
  const virtualH = Math.ceil(realH / scale);
  return {
    scale,
    virtualW,
    virtualH,
    isCompact: virtualW < 960,
    isMobile,
  };
}

export const App: React.FC = () => {
  const initialLoad = useRef(loadSavedGame());
  const init = initialLoad.current.state;
  const [stage, setStage] = useState<ViewportStage>(() => computeViewportStage());

  useEffect(() => {
    const updateStage = () => setStage(computeViewportStage());
    updateStage();
    window.addEventListener('resize', updateStage);
    window.addEventListener('orientationchange', updateStage);
    window.visualViewport?.addEventListener('resize', updateStage);
    return () => {
      window.removeEventListener('resize', updateStage);
      window.removeEventListener('orientationchange', updateStage);
      window.visualViewport?.removeEventListener('resize', updateStage);
    };
  }, []);

  const [scene, setScene] = useState<GameScene>('TITLE');
  const [hasSavedRecord, setHasSavedRecord] = useState<boolean>(
    initialLoad.current.restored
  );
  const [chapter, setChapter] = useState<ChapterNumber>(init.chapter);
  const [unlockedGates, setUnlockedGates] = useState<string[]>(init.unlockedGates);
  const [hasCapitalPass, setHasCapitalPass] = useState<boolean>(init.hasCapitalPass);
  const [hasSpiritCompanion, setHasSpiritCompanion] = useState<boolean>(
    init.hasSpiritCompanion
  );
  const [hasClearedGame, setHasClearedGame] = useState<boolean>(init.hasClearedGame);
  const [totalWins, setTotalWins] = useState<number>(init.totalWins);
  const [party, setParty] = useState<PartyMember[]>(init.party);
  const [gold, setGold] = useState<number>(init.gold);
  const [keyItems, setKeyItems] = useState<KeyItemId[]>(init.keyItems);
  const [quests, setQuests] = useState<QuestProgress>(init.quests);

  const [playerPos, setPlayerPos] = useState(init.playerPos);
  const [prevPos, setPrevPos] = useState(init.playerPos);
  const [moveStartTime, setMoveStartTime] = useState(0);
  const [direction, setDirection] = useState<Direction>(init.direction);
  const [stepCount, setStepCount] = useState(0);
  const [bumpOffset, setBumpOffset] = useState({ x: 0, y: 0 });
  const [autoPath, setAutoPath] = useState<Array<{ x: number; y: number }>>([]);
  const autoPathRef = useRef<Array<{ x: number; y: number }>>([]);

  const clearAutoPath = useCallback(() => {
    if (autoPathRef.current.length > 0) {
      autoPathRef.current = [];
      setAutoPath([]);
    }
  }, []);

  const [activeTown, setActiveTown] = useState<TownInfo | null>(null);
  const [showSkillTree, setShowSkillTree] = useState<boolean>(false);
  const [showBagModal, setShowBagModal] = useState<boolean>(false);
  const [activeQuestEventId, setActiveQuestEventId] = useState<QuestEventId | null>(null);
  const [activeIslandPuzzle, setActiveIslandPuzzle] = useState<IslandPuzzleMarker | null>(null);
  const [pendingJoinEvent, setPendingJoinEvent] = useState<{
    companionId: RecruitableCompanionId;
    isReplay: boolean;
  } | null>(null);
  const [pendingBoss, setPendingBoss] = useState<BossEncounterDef | null>(null);
  const [activeBoss, setActiveBoss] = useState<BossEncounterDef | null>(null);
  const [battleEnemies, setBattleEnemies] = useState<EnemyTemplate[]>([]);

  const [dialog, setDialog] = useState<DialogMessage | null>(() =>
    initialLoad.current.restored
      ? {
          title: '📜 已讀取上次冒險存檔',
          body: `歡迎歸來！目前進度為第 ${init.chapter === 5 ? '終' : init.chapter} 章，隊伍成員 ${init.party.length} 人、累積 ${init.totalWins} 勝。`,
          tone: 'town',
        }
      : {
          title: '✦ 第一章・南泰灣啟程 ✦',
          body: '清風劍俠「神博羊」已抵達高熊（大夠港城）外！高熊北郊官道上閃爍著奇異靈光，不妨前去一探究竟；隨後北上挑戰「中嵐關隘」的南部關主！',
          tone: 'town',
        }
  );

  // 依目前場景自動切換古風五聲音階配樂（封面／大地圖／城鎮／激戰／魔王／奇遇／凱旋）
  useEffect(() => {
    let track: BgmTrackId = 'WORLD';
    if (scene === 'TITLE' || scene === 'INTRO') {
      track = 'TITLE';
    } else if (scene === 'EXPLORING') {
      track = 'WORLD';
    } else if (scene === 'TOWN_MENU') {
      track = 'TOWN';
    } else if (scene === 'BOSS_DIALOG') {
      track = 'BOSS';
    } else if (scene === 'BATTLE' || scene === 'FLASH_TRANSITION') {
      track = activeBoss ? 'BOSS' : 'BATTLE';
    } else if (
      scene === 'QUEST_EVENT' ||
      scene === 'SPIRIT_EVENT' ||
      scene === 'HERO_JOIN_EVENT' ||
      scene === 'ISLAND_PUZZLE'
    ) {
      track = 'STORY';
    } else if (scene === 'ENDING_CUTSCENE' || scene === 'ENDING') {
      track = 'VICTORY';
    }
    musicEngine.setTrack(track);
    if (scene !== 'EXPLORING') {
      heldDirsRef.current = [];
      clearAutoPath();
    }
  }, [scene, activeBoss, clearAutoPath]);

  // 自動寫入 localStorage 存檔（於實際開始遊玩或已有存檔後持續同步）
  useEffect(() => {
    if (scene === 'TITLE' && !hasSavedRecord) return;
    const payload: SavedGameState = {
      version: 3,
      chapter,
      unlockedGates,
      hasCapitalPass,
      hasSpiritCompanion,
      hasClearedGame,
      totalWins,
      gold,
      keyItems,
      quests,
      party,
      playerPos,
      direction,
    };
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      if (!hasSavedRecord) setHasSavedRecord(true);
    } catch {
      // 忽略瀏覽器無痕模式配額錯誤
    }
  }, [
    scene,
    hasSavedRecord,
    chapter,
    unlockedGates,
    hasCapitalPass,
    hasSpiritCompanion,
    hasClearedGame,
    totalWins,
    gold,
    keyItems,
    quests,
    party,
    playerPos,
    direction,
  ]);

  // Refs 確保鍵盤連續行走與狀態判定無過期閉包
  const sceneRef = useRef<GameScene>(scene);
  sceneRef.current = scene;

  const posRef = useRef(playerPos);
  posRef.current = playerPos;

  const chapterRef = useRef(chapter);
  chapterRef.current = chapter;

  const unlockedGatesRef = useRef(unlockedGates);
  unlockedGatesRef.current = unlockedGates;

  const hasSpiritRef = useRef(hasSpiritCompanion);
  hasSpiritRef.current = hasSpiritCompanion;

  const questsRef = useRef(quests);
  questsRef.current = quests;

  const keyItemsRef = useRef(keyItems);
  keyItemsRef.current = keyItems;

  const partySizeRef = useRef(party.length);
  partySizeRef.current = party.length;

  const partyAvgLevelRef = useRef(
    party.reduce((sum, m) => sum + m.level, 0) / Math.max(1, party.length)
  );
  partyAvgLevelRef.current =
    party.reduce((sum, m) => sum + m.level, 0) / Math.max(1, party.length);

  const isSteppingRef = useRef(false);
  const safeStepsRef = useRef(SAFE_STEPS_AFTER_START_OR_BATTLE);
  const heldDirsRef = useRef<Direction[]>([]);
  const bumpTimerRef = useRef<number | null>(null);

  const triggerBump = useCallback((dx: number, dy: number) => {
    setBumpOffset({ x: dx, y: dy });
    if (bumpTimerRef.current !== null) {
      window.clearTimeout(bumpTimerRef.current);
    }
    bumpTimerRef.current = window.setTimeout(() => {
      setBumpOffset({ x: 0, y: 0 });
      bumpTimerRef.current = null;
    }, 110);
  }, []);

  const launchBattleWithFlash = useCallback(
    (enemies: EnemyTemplate[], bossDef: BossEncounterDef | null) => {
      musicEngine.playSfx('encounter');
      setActiveBoss(bossDef);
      setBattleEnemies(enemies);
      setScene('FLASH_TRANSITION');
      sceneRef.current = 'FLASH_TRANSITION';
      heldDirsRef.current = [];

      window.setTimeout(() => {
        setScene('BATTLE');
        sceneRef.current = 'BATTLE';
      }, 600);
    },
    []
  );

  const attemptStep = useCallback(
    (dir: Direction) => {
      if (sceneRef.current !== 'EXPLORING' || isSteppingRef.current) return;

      const current = posRef.current;
      const { dx, dy } = DIR_DELTA[dir];
      const nextX = current.x + dx;
      const nextY = current.y + dy;

      setDirection(dir);

      const targetTile = getTileAt(nextX, nextY, unlockedGatesRef.current);

      if (!isWalkable(targetTile, nextX, nextY, questsRef.current.ch3ShipBuilt)) {
        clearAutoPath();
        triggerBump(dx, dy);

        if (targetTile === 'GATE_LOCKED') {
          const gate = getGateAt(nextX, nextY);
          // 檢查各章節攻關前置劇情條件！
          if (
            gate &&
            gate.bossId &&
            gate.requiredChapter === chapterRef.current
          ) {
            if (gate.id === 'south_to_central' && !questsRef.current.ch1SageMet) {
              setDialog({
                title: '【妖障阻道・無法攻關】',
                body: '中嵐關隘外籠罩奇異妖霧，目前無法強攻！請先往高熊南方 (14, 43) 尋訪「⛰️ 仙人秘洞」，拜見仙人習得新能力並淨化妖障！',
                tone: 'warning',
              });
              return;
            }

            if (gate.id === 'central_to_north' && !questsRef.current.ch2ChestOpened) {
              setDialog({
                title: '【玄蛟水陣・無法攻關】',
                body: !questsRef.current.ch2ElderSaved
                  ? '北鐘關隘被玄蛟水陣封死！請先至中泰灣山道 (8, 25) 搭救「🩹 受傷老人」取得古寶箱鑰匙！'
                  : '您已獲得「🗝️ 古寶箱鑰匙」！請先到台鐘北林 (12, 18) 開啟「🧰 古封寶箱」習得破陣新能力，再來攻打北鐘關隘！',
                tone: 'warning',
              });
              return;
            }

            if (
              gate.id === 'new_taipei_to_taipei' &&
              !questsRef.current.ch3TunnelBlasted
            ) {
              if (keyItemsRef.current.includes('dynamite')) {
                // 持有開山炸藥 -> 觸發炸開山洞開通隧道的爆破劇情！
                heldDirsRef.current = [];
                setActiveQuestEventId('ch3_blast_tunnel');
                setScene('QUEST_EVENT');
                sceneRef.current = 'QUEST_EVENT';
                return;
              }
              setDialog({
                title: '【山洞崩塌・無法前進！】',
                body: '通往首督御門關的古山洞已崩塌封死！必須蒐集「🔥 聖山火種 (花連21,20)」、「🪵 乾燥樹枝 (桃源12,12)」、「🪨 天然硝石 (星北15,9)」，於上方「🎒 行囊」合成「🧨 開山炸藥」，才能炸開山洞開通隧道進攻！',
                tone: 'warning',
              });
              return;
            }

            heldDirsRef.current = [];
            setPendingBoss(BOSS_ENCOUNTERS[gate.bossId]);
            setScene('BOSS_DIALOG');
            sceneRef.current = 'BOSS_DIALOG';
            return;
          }

          setDialog({
            title: `【${gate?.name ?? '封鎖關隘'}】`,
            body:
              gate?.blockedMessage ??
              '前方木柵關卡深鎖，請先完成當前章節的主線目標！',
            tone: 'warning',
          });
        } else if (targetTile === 'MOUNTAIN') {
          setDialog({
            title: '【忠央山脈・雲嵐天塹】',
            body: '群峰入雲、峭壁千仞，無法直接翻越忠央山脈，請沿山麓官道前行。',
            tone: 'info',
          });
        } else {
          setDialog({
            title: '【台海烟波】',
            body: '前方碧波萬頃，無舟不可渡海。',
            tone: 'info',
          });
        }
        return;
      }

      isSteppingRef.current = true;
      setPrevPos(current);
      setPlayerPos({ x: nextX, y: nextY });
      posRef.current = { x: nextX, y: nextY };
      setMoveStartTime(performance.now());
      setStepCount((c) => c + 1);
      if (
        autoPathRef.current.length > 0 &&
        autoPathRef.current[0].x === nextX &&
        autoPathRef.current[0].y === nextY
      ) {
        const rest = autoPathRef.current.slice(1);
        autoPathRef.current = rest;
        setAutoPath(rest);
      }

      window.setTimeout(() => {
        isSteppingRef.current = false;

        // 初期奇遇劇情：於高熊北郊 (11, 38) 遇見守護精靈「凰潔小靈」
        if (
          !hasSpiritRef.current &&
          nextX === SPIRIT_EVENT_POS.x &&
          nextY === SPIRIT_EVENT_POS.y
        ) {
          heldDirsRef.current = [];
          setScene('SPIRIT_EVENT');
          sceneRef.current = 'SPIRIT_EVENT';
          return;
        }

        // 各章節地圖互動劇情點（仙人秘洞、受傷老人、古封寶箱、上山伐木、西岸造船渡口、離島秘書、火種／樹枝／硝石、寶島靈壇）
        const hitMarker = MAP_QUEST_MARKERS.find(
          (m) =>
            m.x === nextX &&
            m.y === nextY &&
            m.isVisible(chapterRef.current, questsRef.current, keyItemsRef.current)
        );
        if (hitMarker) {
          heldDirsRef.current = [];
          if (
            hitMarker.id === 'ch2_locked_chest' &&
            !keyItemsRef.current.includes('chest_key')
          ) {
            setDialog({
              title: '【古封寶箱・上鎖中】',
              body: '這座古老寶箱被金龍玄鐵鎖緊緊封住！請先前往台鐘南方山道 (8, 25) 搭救「🩹 受傷老人」以獲得「🗝️ 古寶箱鑰匙」！',
              tone: 'warning',
            });
            return;
          }
          if (
            hitMarker.id === 'ch3_build_ship_dock' &&
            !keyItemsRef.current.includes('timber')
          ) {
            setDialog({
              title: '【西岸造船渡口・缺少木材】',
              body: '老船匠說道：「要造船渡海去蓬壺秘島找兵法秘書，必須先上中泰灣山坡 (12, 24) 砍下『🌲 神山巨檜木』才行！」',
              tone: 'warning',
            });
            return;
          }
          setActiveQuestEventId(hitMarker.id);
          setScene('QUEST_EVENT');
          sceneRef.current = 'QUEST_EVENT';
          return;
        }

        // 律島＆藍羽島離島謎題地標（可互動解謎領獎，已解開也可重溫）
        const hitPuzzle = getIslandPuzzleAt(nextX, nextY);
        if (hitPuzzle) {
          heldDirsRef.current = [];
          setActiveIslandPuzzle(hitPuzzle);
          setScene('ISLAND_PUZZLE');
          sceneRef.current = 'ISLAND_PUZZLE';
          return;
        }

        // 踏入城鎮地標
        const town = getTownAt(nextX, nextY);
        if (town) {
          heldDirsRef.current = [];

          // 第四章進入太北市 -> 觸發開戰前復古對話框，決戰最終大魔王！
          if (town.id === 'taipei' && chapterRef.current === 4) {
            setPendingBoss(BOSS_ENCOUNTERS.taipei_final_boss);
            setScene('BOSS_DIALOG');
            sceneRef.current = 'BOSS_DIALOG';
            return;
          }

          // 其他已開放城鎮（含通關後的太北市）-> 開啟古風城鎮選單（客棧＋鐵匠鋪）
          setActiveTown(town);
          setScene('TOWN_MENU');
          sceneRef.current = 'TOWN_MENU';
          return;
        }

        // 野外隨機遇敵
        if (isEncounterTile(targetTile)) {
          if (safeStepsRef.current > 0) {
            safeStepsRef.current -= 1;
            return;
          }

          const encounterRate = targetTile === 'FOREST' ? 0.2 : 0.14;
          if (Math.random() < encounterRate) {
            const region = getRegionAt(nextX, nextY);
            const formation = generateEnemyFormation(
              region,
              partySizeRef.current,
              partyAvgLevelRef.current
            );
            launchBattleWithFlash(formation, null);
          }
        }
      }, MOVE_DURATION_MS);
    },
    [clearAutoPath, launchBattleWithFlash, triggerBump]
  );

  // 滑鼠點擊／螢幕觸碰地圖或小地圖時自動尋路前往
  const handleSelectMapTile = useCallback(
    (tx: number, ty: number) => {
      if (sceneRef.current !== 'EXPLORING' || showSkillTree || showBagModal) return;
      heldDirsRef.current = [];
      const path = findAutoWalkPath(
        posRef.current,
        { x: tx, y: ty },
        unlockedGatesRef.current,
        questsRef.current.ch3ShipBuilt
      );
      autoPathRef.current = path;
      setAutoPath(path);
      if (!isSteppingRef.current && path.length > 0) {
        const next = path[0];
        const dx = next.x - posRef.current.x;
        const dy = next.y - posRef.current.y;
        const dir: Direction | null =
          dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : dy < 0 ? 'up' : null;
        if (dir) attemptStep(dir);
      }
    },
    [attemptStep, showBagModal, showSkillTree]
  );

  // 螢幕古風方向盤（滑鼠／觸控長按或單點）
  const handleVirtualDirDown = useCallback(
    (dir: Direction) => {
      if (sceneRef.current !== 'EXPLORING' || showSkillTree || showBagModal) return;
      clearAutoPath();
      const held = heldDirsRef.current;
      if (!held.includes(dir)) {
        held.unshift(dir);
      }
      attemptStep(dir);
    },
    [attemptStep, clearAutoPath, showBagModal, showSkillTree]
  );

  const handleVirtualDirUp = useCallback((dir: Direction) => {
    heldDirsRef.current = heldDirsRef.current.filter((d) => d !== dir);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const dir = KEY_TO_DIRECTION[e.code] ?? KEY_TO_DIRECTION[e.key];
      if (!dir) return;
      if (sceneRef.current !== 'EXPLORING' || showSkillTree || showBagModal) return;

      e.preventDefault();
      clearAutoPath();
      const held = heldDirsRef.current;
      if (!held.includes(dir)) {
        held.unshift(dir);
      }
      attemptStep(dir);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const dir = KEY_TO_DIRECTION[e.code] ?? KEY_TO_DIRECTION[e.key];
      if (!dir) return;
      heldDirsRef.current = heldDirsRef.current.filter((d) => d !== dir);
    };

    const onBlur = () => {
      heldDirsRef.current = [];
      clearAutoPath();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const holdInterval = window.setInterval(() => {
      if (sceneRef.current !== 'EXPLORING' || isSteppingRef.current || showSkillTree || showBagModal) {
        return;
      }
      const topDir = heldDirsRef.current[0];
      if (topDir) {
        attemptStep(topDir);
        return;
      }
      const nextStep = autoPathRef.current[0];
      if (nextStep) {
        const dx = nextStep.x - posRef.current.x;
        const dy = nextStep.y - posRef.current.y;
        const dir: Direction | null =
          dx === 1 && dy === 0
            ? 'right'
            : dx === -1 && dy === 0
              ? 'left'
              : dx === 0 && dy === 1
                ? 'down'
                : dx === 0 && dy === -1
                  ? 'up'
                  : null;
        if (dir) {
          attemptStep(dir);
        } else {
          clearAutoPath();
        }
      }
    }, 30);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.clearInterval(holdInterval);
    };
  }, [attemptStep, clearAutoPath, showSkillTree, showBagModal]);

  /* ==================== 各章節劇情完成、造船與炸藥合成處理 ==================== */

  const handleCraftShip = useCallback(() => {
    if (!keyItemsRef.current.includes('timber') || questsRef.current.ch3ShipBuilt) return;
    musicEngine.playSfx('levelup');
    const nextQuests: QuestProgress = { ...questsRef.current, ch3ShipBuilt: true };
    setQuests(nextQuests);
    questsRef.current = nextQuests;
    setKeyItems((prev) => {
      const withoutTimber = prev.filter((id) => id !== 'timber');
      return withoutTimber.includes('ship') ? withoutTimber : [...withoutTimber, 'ship'];
    });
    setDialog({
      title: '⛵ 打造完成！「寶島渡海帆船」下水！',
      body: '西岸渡口 (6, 27) 正西方的「蓬壺航道」已開放通行！請直接往左乘船渡海登陸「🏝️ 蓬壺秘島 (2, 28)」取得兵法秘書！',
      tone: 'town',
    });
  }, []);

  const handleCraftDynamite = useCallback(() => {
    musicEngine.playSfx('levelup');
    setKeyItems((prev) => {
      if (
        !prev.includes('tinder') ||
        !prev.includes('branch') ||
        !prev.includes('saltpeter')
      ) {
        return prev;
      }
      const remaining = prev.filter(
        (id) => id !== 'tinder' && id !== 'branch' && id !== 'saltpeter'
      );
      return remaining.includes('dynamite') ? remaining : [...remaining, 'dynamite'];
    });
    setDialog({
      title: '🧨 成功合成「開山炸藥」！',
      body: '已將「聖山火種、乾燥樹枝、天然硝石」完美調配為「開山炸藥」！快前往星北北方「首督御門關」炸開崩塌山洞開通隧道吧！',
      tone: 'town',
    });
  }, []);

  const handleQuestEventComplete = useCallback(
    (eventId: QuestEventId) => {
      setActiveQuestEventId(null);

      if (eventId === 'ch1_sage_cave') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch1SageMet: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setParty((prev) =>
          prev.map((m) => ({
            ...m,
            atk: m.atk + 8,
            mag: m.mag + 10,
            skills: getUnlockedSkillsForHero(m.id, m.level, nextQuests),
          }))
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '✨ 仙人點化・習得「事實破謠劍」！',
          body: '神博羊已領悟仙人秘傳新能力「事實破謠劍」，全隊永久 攻+8、靈+10！中嵐關隘妖障已散，可北上挑戰南部關主！',
          tone: 'town',
        });
      } else if (eventId === 'ch2_injured_elder') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch2ElderSaved: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) => (prev.includes('chest_key') ? prev : [...prev, 'chest_key']));
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '🗝️ 獲得「古寶箱鑰匙」！',
          body: '老藥師已平安脫險！請持鑰匙前往台鐘北林 (12, 18) 開啟「🧰 古封寶箱」獲得破陣新能力！',
          tone: 'town',
        });
      } else if (eventId === 'ch2_locked_chest') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch2ChestOpened: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) => prev.filter((id) => id !== 'chest_key'));
        setParty((prev) =>
          prev.map((m) => {
            const boosted = {
              ...m,
              maxHp: m.maxHp + 60,
              hp: m.hp + 60,
              def: m.def + 10,
              skills: getUnlockedSkillsForHero(m.id, m.level, nextQuests),
            };
            return boosted;
          })
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '✨ 古箱啟封・習得「公道真相印」！',
          body: '神博羊與王翼川領悟破陣新能力「公道真相印」，全隊永久 生命+60、防禦+10！現在可以攻打「北鐘關隘」的琢水玄蛟王了！',
          tone: 'town',
        });
      } else if (eventId === 'ch3_mountain_timber') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch3TimberGathered: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) => (prev.includes('timber') ? prev : [...prev, 'timber']));
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '🌲 獲得「神山巨檜木」！',
          body: '上山伐木大功告成！請前往西岸造船渡口 (6, 27) 或點擊上方「🎒 行囊」打造「⛵ 寶島渡海帆船」出海前往蓬壺秘島！',
          tone: 'town',
        });
      } else if (eventId === 'ch3_build_ship_dock') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch3ShipBuilt: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) => {
          const rest = prev.filter((id) => id !== 'timber');
          return rest.includes('ship') ? rest : [...rest, 'ship'];
        });
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '⛵ 寶島渡海帆船啟航！',
          body: '往左走即可駕船橫渡「蓬壺航道」登陸蓬壺秘島 (2, 28) 尋找失傳的「📜 兵法秘書」！',
          tone: 'town',
        });
      } else if (eventId === 'ch3_island_manual') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch3ManualObtained: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) =>
          prev.includes('secret_manual') ? prev : [...prev, 'secret_manual']
        );
        setParty((prev) =>
          prev.map((m) => ({
            ...m,
            skills: getUnlockedSkillsForHero(m.id, m.level, nextQuests),
          }))
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '📜 習得破城秘技「選戰奇謀・詐敗誘敵計」！',
          body: '神博羊已領悟「詐敗誘敵計」！攻打第三關星北守門人（丹水鎮關大將）時，務必先施放此秘技假裝退敗，將其誘出堅城後，攻擊才會生效！',
          tone: 'town',
        });
      } else if (eventId === 'ch3_tinder' || eventId === 'ch3_branch' || eventId === 'ch3_saltpeter') {
        const itemId: KeyItemId =
          eventId === 'ch3_tinder'
            ? 'tinder'
            : eventId === 'ch3_branch'
              ? 'branch'
              : 'saltpeter';
        const nextItems = keyItemsRef.current.includes(itemId)
          ? keyItemsRef.current
          : [...keyItemsRef.current, itemId];
        setKeyItems(nextItems);
        keyItemsRef.current = nextItems;
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';

        const allThreeReady =
          nextItems.includes('tinder') &&
          nextItems.includes('branch') &&
          nextItems.includes('saltpeter');
        setDialog({
          title: allThreeReady ? '🧨 三樣炸藥材料全數集齊！' : '🎒 取得炸藥材料',
          body: allThreeReady
            ? '「聖山火種、乾燥樹枝、天然硝石」皆已入手！請立即點擊上方「🎒 行囊」合成「開山炸藥」，再前往星北北方炸開崩塌山洞隧道！'
            : '材料已妥善收入行囊，請繼續蒐集其餘炸藥材料（可隨時點擊「🎒 行囊」查看位置提示）！',
          tone: 'town',
        });
      } else if (eventId === 'ch3_blast_tunnel') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch3TunnelBlasted: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) => prev.filter((id) => id !== 'dynamite'));
        // 炸開隧道後直接迎戰星北守門人！
        setPendingBoss(BOSS_ENCOUNTERS.new_taipei_boss);
        setScene('BOSS_DIALOG');
        sceneRef.current = 'BOSS_DIALOG';
      } else if (eventId === 'ch4_taipei_altar') {
        const nextQuests: QuestProgress = { ...questsRef.current, ch4AltarAwakened: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setParty((prev) =>
          prev.map((m) => ({
            ...m,
            atk: m.atk + 10,
            mag: m.mag + 10,
            def: m.def + 10,
            spd: m.spd + 6,
            skills: getUnlockedSkillsForHero(m.id, m.level, nextQuests),
          }))
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '🔥 靈壇覺醒・習得全畫面大招「守護民主訣」！',
          body: '神博羊領悟終極秘技「選民同心・守護民主訣」（🔥全畫面大招），全隊永久獲得全屬性大幅提升！即刻踏入太北城討伐九幽幻象魔尊吧！',
          tone: 'town',
        });
      } else if (eventId === 'kenting_street') {
        const nextQuests: QuestProgress = { ...questsRef.current, kentingStreetVisited: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) =>
          prev.includes('kenting_sachet') ? prev : [...prev, 'kenting_sachet']
        );
        setGold((g) => g + 1500);
        setParty((prev) =>
          prev.map((m) => {
            const boosted = { ...m, maxHp: m.maxHp + 80, spd: m.spd + 6 };
            return { ...boosted, hp: getEffectiveStats(boosted).maxHp, mp: boosted.maxMp };
          })
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '🏮 肯丁夜市遊歷完成！',
          body: '獲得「🏮 肯丁海風香囊」與 1,500 兩紋銀！全隊精氣全滿並永久 生命 +80、速度 +6！',
          tone: 'town',
        });
      } else if (eventId === 'kenting_beach') {
        const nextQuests: QuestProgress = { ...questsRef.current, kentingBeachVisited: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) =>
          prev.includes('kenting_coral') ? prev : [...prev, 'kenting_coral']
        );
        setGold((g) => g + 2000);
        setParty((prev) =>
          prev.map((m) => ({ ...m, def: m.def + 12, spd: m.spd + 10 }))
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '🏄 南灣夕照衝浪奇遇完成！',
          body: '獲得「🐚 南灣珊瑚貝」與 2,000 兩紋銀！全隊永久 防禦 +12、速度 +10！',
          tone: 'town',
        });
      } else if (eventId === 'kenting_lighthouse') {
        const nextQuests: QuestProgress = { ...questsRef.current, kentingLighthouseVisited: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) =>
          prev.includes('kenting_chart') ? prev : [...prev, 'kenting_chart']
        );
        setGold((g) => g + 2500);
        setParty((prev) =>
          prev.map((m) => ({ ...m, atk: m.atk + 12, mag: m.mag + 12 }))
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '🌅 獲得「🗺️ 南疆航海圖」！',
          body: '全隊永久 攻擊 +12、靈力 +12 並得 2,500 兩紋銀！從一旁的「⛵ 肯丁南港 (15,47)」往南航行即可登陸「🏝️ 嵐沙群島」解謎！',
          tone: 'town',
        });
      } else if (eventId === 'hsinchu_tsmc') {
        const nextQuests: QuestProgress = { ...questsRef.current, hsinchuTsmcVisited: true };
        setQuests(nextQuests);
        questsRef.current = nextQuests;
        setKeyItems((prev) =>
          prev.includes('tsmc_wafer_jade') ? prev : [...prev, 'tsmc_wafer_jade']
        );
        setGold((g) => g + 6888);
        setParty((prev) =>
          prev.map((m) => {
            const boosted = {
              ...m,
              atk: m.atk + 20,
              mag: m.mag + 25,
              def: m.def + 20,
              spd: m.spd + 12,
            };
            return { ...boosted, hp: getEffectiveStats(boosted).maxHp, mp: boosted.maxMp };
          })
        );
        setScene('EXPLORING');
        sceneRef.current = 'EXPLORING';
        setDialog({
          title: '💎 護國神山・台極殿開光完成！',
          body: '章中謀大長老賜予「💎 台極仙晶圓」與 6,888 兩紋銀！全隊精氣全滿，並永久 攻擊 +20、靈力 +25、防禦 +20、速度 +12！',
          tone: 'town',
        });
      }
    },
    []
  );

  const handleIslandPuzzleSolved = useCallback((puzzle: IslandPuzzleMarker) => {
    const alreadySolved = puzzle.isSolved(questsRef.current);
    if (!alreadySolved) {
      const nextQuests: QuestProgress = { ...questsRef.current };
      if (puzzle.id === 'green_spring') nextQuests.greenSpringSolved = true;
      if (puzzle.id === 'green_lighthouse') nextQuests.greenLighthouseSolved = true;
      if (puzzle.id === 'lanyu_boat') nextQuests.lanyuBoatSolved = true;
      if (puzzle.id === 'lanyu_flyingfish') nextQuests.lanyuFishSolved = true;
      if (puzzle.id === 'spratly_compass') nextQuests.spratlyCompassSolved = true;
      if (puzzle.id === 'spratly_coral') nextQuests.spratlyCoralSolved = true;
      setQuests(nextQuests);
      questsRef.current = nextQuests;

      setKeyItems((prev) =>
        prev.includes(puzzle.rewardKeyItem) ? prev : [...prev, puzzle.rewardKeyItem]
      );
      setGold((g) => g + puzzle.rewardGold);

      setParty((prev) =>
        prev.map((m) => {
          if (puzzle.id === 'green_spring') {
            const boosted = {
              ...m,
              maxHp: m.maxHp + 120,
              maxMp: m.maxMp + 50,
            };
            return {
              ...boosted,
              hp: getEffectiveStats(boosted).maxHp,
              mp: boosted.maxMp,
            };
          }
          if (puzzle.id === 'green_lighthouse') {
            return { ...m, atk: m.atk + 18, mag: m.mag + 18, spd: m.spd + 8 };
          }
          if (puzzle.id === 'lanyu_boat') {
            return { ...m, def: m.def + 22, spd: m.spd + 12 };
          }
          if (puzzle.id === 'spratly_compass') {
            return { ...m, atk: m.atk + 24, mag: m.mag + 24, spd: m.spd + 12 };
          }
          if (puzzle.id === 'spratly_coral') {
            const boosted = {
              ...m,
              maxHp: m.maxHp + 200,
              maxMp: m.maxMp + 80,
              def: m.def + 28,
            };
            return {
              ...boosted,
              hp: getEffectiveStats(boosted).maxHp,
              mp: boosted.maxMp,
            };
          }
          return {
            ...m,
            atk: m.atk + 15,
            mag: m.mag + 15,
            def: m.def + 15,
            spd: m.spd + 15,
          };
        })
      );
    }

    setActiveIslandPuzzle(null);
    setScene('EXPLORING');
    sceneRef.current = 'EXPLORING';
    setDialog({
      title: `✦ ${puzzle.islandName}謎題破解・${puzzle.label} ✦`,
      body: alreadySolved
        ? `你再度重溫了「${puzzle.title}」，海風拂面，秘寶之力仍在隊伍中閃耀！`
        : puzzle.rewardSummary,
      tone: 'town',
    });
  }, []);

  /* ==================== 城鎮客棧與鐵匠鋪事件 ==================== */

  const handleRestAtInn = useCallback((cost: number) => {
    musicEngine.playSfx('heal');
    setGold((g) => Math.max(0, g - cost));
    setParty((prev) =>
      prev.map((m) => ({
        ...m,
        hp: getEffectiveStats(m).maxHp,
        mp: m.maxMp,
      }))
    );
  }, []);

  const handleBuyEquipment = useCallback((heroId: HeroId, item: EquipmentItem) => {
    musicEngine.playSfx('coin');
    setGold((g) => Math.max(0, g - item.price));
    setParty((prev) =>
      prev.map((m) => {
        if (m.id !== heroId) return m;
        const oldMaxHp = getEffectiveStats(m).maxHp;
        const nextEquip = { ...m.equipment };
        if (item.slot === 'weapon') nextEquip.weaponId = item.id;
        if (item.slot === 'armor') nextEquip.armorId = item.id;
        if (item.slot === 'boots') nextEquip.bootsId = item.id;
        const updated = { ...m, equipment: nextEquip };
        const newMaxHp = getEffectiveStats(updated).maxHp;
        const hpDiff = Math.max(0, newMaxHp - oldMaxHp);
        return {
          ...updated,
          hp: Math.min(newMaxHp, m.hp + hpDiff),
        };
      })
    );
  }, []);

  /* ==================== 戰鬥結算與 4 章節主線推進 ==================== */

  const handleBattleEnd = useCallback((result: BattleResult) => {
    safeStepsRef.current = SAFE_STEPS_AFTER_START_OR_BATTLE;
    let nextParty = result.updatedParty;

    if (result.outcome === 'VICTORY') {
      setTotalWins((w) => w + 1);
      setGold((g) => g + result.goldGained);

      const leadLevel = nextParty[0]?.level ?? 1;

      if (result.bossId === 'south_boss') {
        // 第一章通關：解鎖中嵐關隘，觸發「王翼川」專屬登場動畫與入隊劇情事件！
        setUnlockedGates((prev) =>
          prev.includes('south_to_central') ? prev : [...prev, 'south_to_central']
        );
        const alreadyJoined = nextParty.some((m) => m.id === 'xiongbati');
        if (!alreadyJoined) {
          nextParty = [...nextParty, createHeroTemplate('xiongbati', leadLevel)];
        }
        setParty(nextParty);
        setChapter(2);
        setActiveBoss(null);
        setBattleEnemies([]);
        setPendingJoinEvent({ companionId: 'xiongbati', isReplay: alreadyJoined });
        musicEngine.playSfx('heroJoin');
        setScene('HERO_JOIN_EVENT');
        sceneRef.current = 'HERO_JOIN_EVENT';
        return;
      } else if (result.bossId === 'central_boss') {
        // 第二章通關：解鎖北部與東部道路，觸發「舞思瑤」專屬登場動畫與入隊劇情事件！
        setUnlockedGates((prev) => {
          const set = new Set(prev);
          set.add('south_to_central');
          set.add('central_to_north');
          set.add('south_to_east');
          set.add('east_to_north');
          return [...set];
        });
        const alreadyJoined = nextParty.some((m) => m.id === 'qingyuling');
        if (!alreadyJoined) {
          nextParty = [...nextParty, createHeroTemplate('qingyuling', leadLevel)];
        }
        setParty(nextParty);
        setChapter(3);
        setActiveBoss(null);
        setBattleEnemies([]);
        setPendingJoinEvent({ companionId: 'qingyuling', isReplay: alreadyJoined });
        musicEngine.playSfx('heroJoin');
        setScene('HERO_JOIN_EVENT');
        sceneRef.current = 'HERO_JOIN_EVENT';
        return;
      } else if (result.bossId === 'new_taipei_boss') {
        // 第三章通關：取得首都通行令，開啟太北市地圖！
        setUnlockedGates((prev) =>
          prev.includes('new_taipei_to_taipei')
            ? prev
            : [...prev, 'new_taipei_to_taipei']
        );
        setHasCapitalPass(true);
        setParty(nextParty);
        setChapter(4);
        setDialog({
          title: '✦ 第三章通關・獲得「首都通行令」！✦',
          body: '丹水鎮關大將佩服三人武藝，親手奉上「首都通行令」並開啟首督御門關！向北踏入「太北（大道城）」，即可迎戰最終大魔王「九幽幻象魔尊」！',
          tone: 'town',
        });
      } else if (result.bossId === 'taipei_final_boss') {
        // 第四章通關：先播放結局與海外大陸魔王伏筆動畫，再進入全島制霸結算頁！
        setParty(nextParty);
        setHasClearedGame(true);
        setChapter(5);
        setActiveBoss(null);
        setBattleEnemies([]);
        setScene('ENDING_CUTSCENE');
        sceneRef.current = 'ENDING_CUTSCENE';
        return;
      } else {
        setParty(nextParty);
        const levelText =
          result.levelUps.length > 0
            ? ` ${result.levelUps
                .map((l) =>
                  l.learnedSkills.length > 0
                    ? `${l.name}晉升 Lv.${l.newLevel}並領悟「${l.learnedSkills.join('、')}」`
                    : `${l.name}晉升 Lv.${l.newLevel}`
                )
                .join('；')}！`
            : '';
        setDialog({
          title: '✦ 激戰凱旋 ✦',
          body: `此役獲勝，共得 ${result.expGained} 點經驗值與 ${result.goldGained} 兩紋銀！${levelText}`,
          tone: 'town',
        });
      }
    } else if (result.outcome === 'ESCAPED') {
      setParty(nextParty);
      setDialog({
        title: '【順利撤退】',
        body: '眾人靈巧脫離戰陣，回到地圖原處，可前往鄰近城鎮客棧休整或鍛造神兵再戰！',
        tone: 'info',
      });
    } else {
      setParty(nextParty);
      setPlayerPos(INITIAL_PLAYER_POS);
      setPrevPos(INITIAL_PLAYER_POS);
      posRef.current = INITIAL_PLAYER_POS;
      setDialog({
        title: '【高熊城療傷完畢】',
        body: '眾人暫避鋒芒並由鄉民護送回高熊城調息，生命與真氣已全數恢復！',
        tone: 'warning',
      });
    }

    setActiveBoss(null);
    setBattleEnemies([]);
    setScene('EXPLORING');
    sceneRef.current = 'EXPLORING';
  }, []);

  const resetStateToNewGame = useCallback((playIntro: boolean) => {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    const fresh = createFreshSave();
    setHasSavedRecord(true);
    setChapter(fresh.chapter);
    setUnlockedGates(fresh.unlockedGates);
    setHasCapitalPass(fresh.hasCapitalPass);
    setHasSpiritCompanion(fresh.hasSpiritCompanion);
    setHasClearedGame(fresh.hasClearedGame);
    setTotalWins(fresh.totalWins);
    setGold(fresh.gold);
    setKeyItems(fresh.keyItems);
    setQuests(fresh.quests);
    setParty(fresh.party);
    setActiveQuestEventId(null);
    setActiveIslandPuzzle(null);
    setPendingJoinEvent(null);
    setShowBagModal(false);
    setShowSkillTree(false);
    setPlayerPos(fresh.playerPos);
    setPrevPos(fresh.playerPos);
    posRef.current = fresh.playerPos;
    setDirection(fresh.direction);
    setActiveTown(null);
    setPendingBoss(null);
    setActiveBoss(null);
    setBattleEnemies([]);
    const nextScene: GameScene = playIntro ? 'INTRO' : 'EXPLORING';
    setScene(nextScene);
    sceneRef.current = nextScene;
    setDialog({
      title: '✦ 第一章・南泰灣啟程 ✦',
      body: '清風劍俠「神博羊」已抵達高熊（大夠港城）外！高熊北郊官道上閃爍著奇異靈光，不妨前去一探究竟；隨後北上挑戰「中嵐關隘」的南部關主！',
      tone: 'town',
    });
  }, []);

  const handleRestartGame = useCallback(() => {
    resetStateToNewGame(true);
  }, [resetStateToNewGame]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#11181c',
      }}
    >
      <main
        className={stage.isCompact ? 'stage-compact' : ''}
        style={{
          position: 'relative',
          width: stage.scale < 1 ? `${stage.virtualW}px` : '100%',
          height: stage.scale < 1 ? `${stage.virtualH}px` : '100%',
          transform: stage.scale < 1 ? `scale(${stage.scale})` : undefined,
          transformOrigin: 'top left',
          overflow: 'hidden',
          background: '#11181c',
        }}
      >
      <WorldMapCanvas
        playerPos={playerPos}
        prevPos={prevPos}
        moveStartTime={moveStartTime}
        moveDurationMs={MOVE_DURATION_MS}
        direction={direction}
        stepCount={stepCount}
        bumpOffset={bumpOffset}
        unlockedGates={unlockedGates}
        chapter={chapter}
        hasSpiritCompanion={hasSpiritCompanion}
        quests={quests}
        keyItems={keyItems}
        autoPath={autoPath}
        canInteract={scene === 'EXPLORING' && !showSkillTree && !showBagModal}
        onSelectTile={handleSelectMapTile}
      />

      {scene === 'TITLE' && (
        <TitleScreen
          hasSave={hasSavedRecord}
          savedChapter={chapter}
          savedLeadLevel={party[0]?.level ?? 1}
          savedTotalWins={totalWins}
          onStartNewGame={() => {
            musicEngine.unlock();
            musicEngine.playSfx('click');
            resetStateToNewGame(true);
          }}
          onContinueGame={() => {
            musicEngine.unlock();
            musicEngine.playSfx('click');
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
          }}
          onWatchIntroOnly={() => {
            musicEngine.unlock();
            musicEngine.playSfx('click');
            setScene('INTRO');
            sceneRef.current = 'INTRO';
          }}
        />
      )}

      {scene === 'INTRO' && (
        <OpeningIntroAnimation
          onComplete={() => {
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
          }}
        />
      )}

      {scene === 'EXPLORING' && (
        <HudOverlay
          chapter={chapter}
          hasCapitalPass={hasCapitalPass}
          hasSpiritCompanion={hasSpiritCompanion}
          quests={quests}
          keyItems={keyItems}
          totalWins={totalWins}
          party={party}
          gold={gold}
          playerPos={playerPos}
          unlockedGates={unlockedGates}
          dialog={dialog}
          onDismissDialog={() => setDialog(null)}
          onResetSave={handleRestartGame}
          onOpenSkills={() => setShowSkillTree(true)}
          onOpenBag={() => setShowBagModal(true)}
          hasAutoPath={autoPath.length > 0}
          isCompact={stage.isCompact}
          isMobile={stage.isMobile}
          onVirtualDirDown={handleVirtualDirDown}
          onVirtualDirUp={handleVirtualDirUp}
          onStopAutoWalk={clearAutoPath}
          onOpenEnding={
            hasClearedGame
              ? () => {
                  setScene('ENDING');
                  sceneRef.current = 'ENDING';
                }
              : undefined
          }
        />
      )}

      {showSkillTree && (
        <SkillTreeModal
          party={party}
          hasSpiritCompanion={hasSpiritCompanion}
          onReplayJoinEvent={(companionId) => {
            setShowSkillTree(false);
            setPendingJoinEvent({ companionId, isReplay: true });
            setScene('HERO_JOIN_EVENT');
            sceneRef.current = 'HERO_JOIN_EVENT';
          }}
          onClose={() => setShowSkillTree(false)}
        />
      )}

      {showBagModal && (
        <InventoryCraftModal
          keyItems={keyItems}
          hasCapitalPass={hasCapitalPass}
          quests={quests}
          onCraftDynamite={handleCraftDynamite}
          onCraftShip={handleCraftShip}
          onClose={() => setShowBagModal(false)}
        />
      )}

      {scene === 'QUEST_EVENT' && activeQuestEventId && (
        <QuestStoryModal
          cutscene={QUEST_CUTSCENES[activeQuestEventId]}
          onComplete={() => handleQuestEventComplete(activeQuestEventId)}
        />
      )}

      {scene === 'ISLAND_PUZZLE' && activeIslandPuzzle && (
        <IslandPuzzleModal
          puzzle={activeIslandPuzzle}
          alreadySolved={activeIslandPuzzle.isSolved(quests)}
          onSolved={() => handleIslandPuzzleSolved(activeIslandPuzzle)}
          onClose={() => {
            setActiveIslandPuzzle(null);
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
          }}
        />
      )}

      {scene === 'TOWN_MENU' && activeTown && (
        <TownMenuModal
          town={activeTown}
          party={party}
          gold={gold}
          hasClearedGame={hasClearedGame}
          onRestAtInn={handleRestAtInn}
          onBuyEquipment={handleBuyEquipment}
          onClose={() => {
            setActiveTown(null);
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
          }}
        />
      )}

      {scene === 'SPIRIT_EVENT' && (
        <SpiritStoryModal
          onComplete={() => {
            setHasSpiritCompanion(true);
            hasSpiritRef.current = true;
            setPendingJoinEvent({ companionId: 'yulu', isReplay: false });
            musicEngine.playSfx('heroJoin');
            setScene('HERO_JOIN_EVENT');
            sceneRef.current = 'HERO_JOIN_EVENT';
          }}
        />
      )}

      {scene === 'HERO_JOIN_EVENT' && pendingJoinEvent && (
        <HeroJoinEventModal
          companionId={pendingJoinEvent.companionId}
          joinedMember={
            pendingJoinEvent.companionId === 'yulu'
              ? undefined
              : party.find((m) => m.id === pendingJoinEvent.companionId)
          }
          isReplay={pendingJoinEvent.isReplay}
          onComplete={() => {
            const evt = HERO_RECRUITMENT_EVENTS[pendingJoinEvent.companionId];
            const wasReplay = pendingJoinEvent.isReplay;
            setPendingJoinEvent(null);
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
            if (!wasReplay) {
              setDialog({
                title: evt.joinToastTitle,
                body: evt.joinToastBody,
                tone: 'town',
              });
            }
          }}
        />
      )}

      {scene === 'BOSS_DIALOG' && pendingBoss && (
        <PreBattleDialog
          boss={pendingBoss}
          onStartBattle={() => {
            const boss = pendingBoss;
            setPendingBoss(null);
            launchBattleWithFlash(boss.enemies, boss);
          }}
          onCancel={() => {
            setPendingBoss(null);
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
          }}
        />
      )}

      {scene === 'FLASH_TRANSITION' && <div className="encounter-white-flash" />}

      {scene === 'BATTLE' && battleEnemies.length > 0 && (
        <BattleScreen
          party={party}
          enemies={battleEnemies}
          hasSpiritCompanion={hasSpiritCompanion}
          quests={quests}
          bossId={activeBoss?.id}
          bossTitle={activeBoss?.title}
          isCompact={stage.isCompact}
          onBattleEnd={handleBattleEnd}
        />
      )}

      {scene === 'ENDING_CUTSCENE' && (
        <EndingCutscene
          onComplete={() => {
            setScene('ENDING');
            sceneRef.current = 'ENDING';
          }}
        />
      )}

      {scene === 'ENDING' && (
        <VictoryEndingScreen
          party={party}
          totalWins={totalWins}
          gold={gold}
          onReplayEndingCutscene={() => {
            setScene('ENDING_CUTSCENE');
            sceneRef.current = 'ENDING_CUTSCENE';
          }}
          onContinueExplore={() => {
            setScene('EXPLORING');
            sceneRef.current = 'EXPLORING';
            setDialog({
              title: '✦ 自由探索模式 ✦',
              body: '全島七大縣市與所有關隘皆已暢行無阻！隨時可點擊上方「通關榜」重溫全島制霸結算頁與結局伏筆動畫。',
              tone: 'town',
            });
          }}
          onRestartGame={handleRestartGame}
        />
      )}
      {/* 非大地圖場景顯示精巧懸浮古風配樂控制列（大地圖已內嵌於上方主線欄） */}
      {scene !== 'EXPLORING' && <MusicControlWidget variant="floating" />}
      </main>
    </div>
  );
};

export default App;
