import React, { useMemo, useState } from 'react';
import { musicEngine } from '../audio/musicEngine';
import type { IslandPuzzleMarker } from '../data/islandPuzzles';

interface IslandPuzzleModalProps {
  puzzle: IslandPuzzleMarker;
  alreadySolved: boolean;
  onSolved: () => void;
  onClose: () => void;
}

/* ==================== 謎題一：律島昭日溫泉順序點燈 ==================== */
const SPRING_STONES = [
  { id: 'sunrise', icon: '🌅', name: '昭日初昇', hint: '最後破曉映海面' },
  { id: 'magma', icon: '🔥', name: '火山地熱', hint: '湧入地底經火熬' },
  { id: 'tide', icon: '🌊', name: '太平洋潮水', hint: '始於滄海引潮來' },
  { id: 'spring', icon: '♨️', name: '海底湧泉', hint: '化作甘泉冒煙霞' },
] as const;
const SPRING_ANSWER = ['tide', 'magma', 'spring', 'sunrise'];

/* ==================== 謎題二：律島燈塔三環羅盤密碼 ==================== */
const LIGHTHOUSE_RINGS = [
  {
    label: '第一環・方位（台灣本島望向律島）',
    options: ['西北方（台灣海峽）', '東南方（太平洋）', '正北方（東海）'],
    correctIndex: 1,
  },
  {
    label: '第二環・歷史舊稱（律島古名）',
    options: ['火霄島', '紅濤嶼', '鯤鯓島'],
    correctIndex: 0,
  },
  {
    label: '第三環・燈塔銘刻信念',
    options: ['退縮沉默', '自由與勇氣', '隨波逐流'],
    correctIndex: 1,
  },
];

/* ==================== 謎題三：藍羽島拼板舟 3x3 船眼翻轉陣 ==================== */
// 透過從「全亮」狀態點擊中心(4)、左上(0)、右下(8) 反向生成，保證只需 3 步就能解開！
function toggleCross(grid: boolean[], idx: number): boolean[] {
  const next = [...grid];
  const r = Math.floor(idx / 3);
  const c = idx % 3;
  const coords = [
    [r, c],
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ];
  for (const [nr, nc] of coords) {
    if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
      next[nr * 3 + nc] = !next[nr * 3 + nc];
    }
  }
  return next;
}

function createInitialBoatGrid(): boolean[] {
  let g = Array<boolean>(9).fill(true);
  g = toggleCross(g, 4);
  g = toggleCross(g, 0);
  g = toggleCross(g, 8);
  return g;
}

/* ==================== 謎題四：藍羽島飛魚季三連環文化考驗 ==================== */
const LANYU_RIDDLES = [
  {
    question: '第一問：每年春季順著黑潮游經藍羽島、達悟族最神聖的傳統海洋祭典是？',
    options: ['飛魚季', '媽祖繞境', '櫻花祭'],
    correct: 0,
  },
  {
    question: '第二問：達悟族拼板舟船首繪製的同心圓太陽圖騰稱為「船眼」，其寓意為何？',
    options: ['單純裝飾美觀', '驅邪避險、指引平安航向', '標記漁獲價格'],
    correct: 1,
  },
  {
    question: '第三問：藍羽島古稱紅濤嶼，後來因島上盛產哪種珍稀名花而改名為「藍羽島」？',
    options: ['白蝴蝶蘭', '金針花', '桂花'],
    correct: 0,
  },
];

/* ==================== 謎題五：嵐沙群島・泰平島星海八方羅盤陣 ==================== */
const COMPASS_DIRS = ['北 ⬆️', '東 ➡️', '南 ⬇️', '西 ⬅️'] as const;
const SPRATLY_STONES = [
  { name: '⭐ 北極導航星', clue: '「星掛正北指歸鄉」', correctDir: 0 },
  { name: '🌅 太平洋旭日', clue: '「日出東海照碧波」', correctDir: 1 },
  { name: '✨ 南十字星芒', clue: '「十字懸南鎮泰平」', correctDir: 2 },
  { name: '🌬️ 西南季風碑', clue: '「暮霞映西伴帆影」', correctDir: 3 },
] as const;

/* ==================== 謎題六：嵐沙群島・中洲礁珊瑚潮汐數陣 ==================== */
// 4 顆海珠（北、東、南、西）各為 1..4：
// 北 + 東 = 5，南 + 西 = 5，北 + 西 = 6，東 + 南 = 4 -> 唯一解：北=4, 東=1, 南=3, 西=2
const CORAL_NODES = [
  { key: 'N', label: '北礁海珠', icon: '🔵' },
  { key: 'E', label: '東礁海珠', icon: '🟢' },
  { key: 'S', label: '南礁海珠', icon: '🟠' },
  { key: 'W', label: '西礁海珠', icon: '🟣' },
] as const;

export const IslandPuzzleModal: React.FC<IslandPuzzleModalProps> = ({
  puzzle,
  alreadySolved,
  onSolved,
  onClose,
}) => {
  const [feedback, setFeedback] = useState<string>(puzzle.subtitle);
  const [solvedNow, setSolvedNow] = useState<boolean>(alreadySolved);

  // 謎題一狀態
  const [springOrder, setSpringOrder] = useState<string[]>([]);
  // 謎題二狀態
  const [ringIdx, setRingIdx] = useState<number[]>([0, 2, 0]);
  // 謎題三狀態
  const [boatGrid, setBoatGrid] = useState<boolean[]>(() => createInitialBoatGrid());
  const [boatMoves, setBoatMoves] = useState<number>(0);
  // 謎題四狀態
  const [riddleStep, setRiddleStep] = useState<number>(0);
  // 謎題五狀態（嵐沙星海羅盤）
  const [compassDirs, setCompassDirs] = useState<number[]>([2, 3, 0, 1]);
  // 謎題六狀態（中洲珊瑚潮汐數陣：[北, 東, 南, 西]）
  const [coralVals, setCoralVals] = useState<number[]>([1, 2, 1, 2]);

  const boatLitCount = useMemo(() => boatGrid.filter(Boolean).length, [boatGrid]);

  const markSuccess = (msg: string) => {
    musicEngine.playSfx('levelup');
    setSolvedNow(true);
    setFeedback(msg);
  };

  // 律島一：點選潮汐石
  const handleSpringClick = (stoneId: string) => {
    if (solvedNow) return;
    if (springOrder.includes(stoneId)) return;
    musicEngine.playSfx('click');
    const next = [...springOrder, stoneId];
    const expected = SPRING_ANSWER[next.length - 1];
    if (stoneId !== expected) {
      setSpringOrder([]);
      setFeedback('❌ 靈石順序不對！再讀一次古詩：「滄海引潮入地火，化作湧泉迎朝日」——請重新依序點亮！');
      return;
    }
    setSpringOrder(next);
    if (next.length === SPRING_ANSWER.length) {
      markSuccess('✨ 轟隆一聲！四座潮汐靈石共鳴，昭日海底溫泉湧起萬道碧金蒸氣！');
    } else {
      setFeedback(`✅ 正確！已依序喚醒 ${next.length} / 4 座潮汐靈石，請繼續！`);
    }
  };

  // 律島二：轉動燈塔羅盤
  const handleCycleRing = (i: number) => {
    if (solvedNow) return;
    musicEngine.playSfx('click');
    setRingIdx((prev) =>
      prev.map((val, idx) =>
        idx === i ? (val + 1) % LIGHTHOUSE_RINGS[i].options.length : val
      )
    );
  };

  const handleCheckLighthouse = () => {
    if (solvedNow) return;
    const allMatch = LIGHTHOUSE_RINGS.every((r, i) => ringIdx[i] === r.correctIndex);
    if (allMatch) {
      markSuccess('✨ 燈塔三環完美咬合！耀眼的白色光束劃破太平洋夜空，照亮自由航路！');
    } else {
      musicEngine.playSfx('attack');
      setFeedback('❌ 羅盤尚未對齊！提示：律島在台灣「東南方」，古稱「火霄島」，銘刻「自由與勇氣」！');
    }
  };

  // 藍羽島一：點擊船眼九宮格
  const handleBoatCellClick = (idx: number) => {
    if (solvedNow) return;
    musicEngine.playSfx('click');
    const next = toggleCross(boatGrid, idx);
    setBoatGrid(next);
    setBoatMoves((m) => m + 1);
    if (next.every(Boolean)) {
      markSuccess(`✨ 九宮「船眼」全數綻放金光！達悟祖先的航海守護之力灌注全隊！`);
    } else {
      setFeedback(`已點亮 ${next.filter(Boolean).length} / 9 顆船眼星格（點擊一格會同時翻轉上下左右四格）。`);
    }
  };

  const handleBoatHint = () => {
    if (solvedNow) return;
    setBoatGrid(createInitialBoatGrid());
    setBoatMoves(0);
    setFeedback('💡 攻略提示：已重置星陣！只要依序點擊「正中央(第5格) → 左上角(第1格) → 右下角(第9格)」三格就能完美全亮！');
  };

  // 藍羽島二：回答三連環謎題
  const handleRiddleAnswer = (optIdx: number) => {
    if (solvedNow) return;
    const current = LANYU_RIDDLES[riddleStep];
    if (optIdx === current.correct) {
      musicEngine.playSfx('coin');
      if (riddleStep + 1 >= LANYU_RIDDLES.length) {
        markSuccess('✨ 三問全數對答如流！藍羽島長老含笑點頭，將失傳的「🐟 飛魚神珠」託付於你們！');
      } else {
        setRiddleStep((s) => s + 1);
        setFeedback(`✅ 答對了！接著挑戰第 ${riddleStep + 2} 問！`);
      }
    } else {
      musicEngine.playSfx('attack');
      setFeedback('❌ 答案不太對喔，別氣餒，再想想看藍羽島達悟文化吧！');
    }
  };

  // 嵐沙群島一：旋轉星海四方石碑
  const handleRotateCompass = (idx: number) => {
    if (solvedNow) return;
    musicEngine.playSfx('click');
    setCompassDirs((prev) => prev.map((v, i) => (i === idx ? (v + 1) % 4 : v)));
  };

  const handleCheckCompass = () => {
    if (solvedNow) return;
    const ok = SPRATLY_STONES.every((st, i) => compassDirs[i] === st.correctDir);
    if (ok) {
      markSuccess('✨ 四大星碑同時綻放璀璨星輝！泰平島古星門緩緩開啟，南疆航海秘寶現世！');
    } else {
      musicEngine.playSfx('attack');
      setFeedback('❌ 星象尚未對齊！請依詩訣對齊：北極星→北、旭日→東、南十字→南、暮霞→西！');
    }
  };

  // 嵐沙群島二：切換中洲礁珊瑚海珠能量（1..4）
  const handleCycleCoral = (idx: number) => {
    if (solvedNow) return;
    musicEngine.playSfx('click');
    const next = coralVals.map((v, i) => (i === idx ? (v % 4) + 1 : v));
    setCoralVals(next);
    const [n, e, s, w] = next;
    const eq1 = n + e === 5;
    const eq2 = s + w === 5;
    const eq3 = n + w === 6;
    const eq4 = e + s === 4;
    if (eq1 && eq2 && eq3 && eq4) {
      markSuccess('✨ 七彩珊瑚同時共鳴！四道潮汐能量完美平衡，「🪸 嵐沙海神珊瑚珠」自礁心升起！');
    } else {
      const done = [eq1, eq2, eq3, eq4].filter(Boolean).length;
      setFeedback(`潮汐能量調整中：已達成 ${done} / 4 道海流平衡條件！`);
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 62,
        overflow: 'hidden',
        background: '#081318',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      {/* 1080p 秘境山水原畫背景 */}
      <img
        src="./assets/bg-quest.jpg"
        alt="離島秘境"
        className="hd-bg-drift"
        style={{
          position: 'absolute',
          inset: '-3%',
          width: '106%',
          height: '106%',
          objectFit: 'cover',
          opacity: 0.65,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          background:
            'radial-gradient(circle at 50% 45%, rgba(12, 34, 42, 0.45), rgba(6, 12, 16, 0.88) 88%)',
        }}
      />

      <div
        className="wood-panel"
        style={{
          position: 'relative',
          zIndex: 4,
          width: 'min(980px, 95%)',
          maxHeight: '90%',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 24px',
          overflow: 'hidden',
          backdropFilter: 'blur(6px)',
        }}
      >
        {/* 頂部抬頭 */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            paddingBottom: 10,
            marginBottom: 12,
            borderBottom: `1.5px solid ${puzzle.accentColor}`,
          }}
        >
          <div>
            <div style={{ fontSize: 18, color: puzzle.accentColor, fontWeight: 700, letterSpacing: 2 }}>
              🏝️ 太平洋離島探索・{puzzle.islandName}機關解謎
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#fff8db', letterSpacing: 2 }}>
              {puzzle.icon} {puzzle.title}
            </div>
          </div>
          <button
            type="button"
            className="ancient-btn"
            style={{ fontSize: 20, padding: '6px 14px', whiteSpace: 'nowrap' }}
            onClick={onClose}
          >
            暫時離開
          </button>
        </div>

        {/* 提示與回饋欄 */}
        <div
          className="wood-panel-jade"
          style={{
            flexShrink: 0,
            padding: '10px 14px',
            marginBottom: 14,
            fontSize: 20,
            color: '#fef9c3',
            lineHeight: 1.5,
          }}
        >
          {feedback}
        </div>

        {/* 中央互動解謎區（可捲動防溢位） */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4 }}>
          {solvedNow ? (
            <div
              className="wood-panel-crimson"
              style={{
                padding: '20px 22px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 900, color: '#fef08a', marginBottom: 10 }}>
                ✦ 機 關 破 解 成 功 ！ ✦
              </div>
              <div style={{ fontSize: 22, color: '#fff8e7', lineHeight: 1.65 }}>
                {puzzle.rewardSummary}
              </div>
            </div>
          ) : (
            <>
              {/* ===== 1. 律島：昭日溫泉順序機關 ===== */}
              {puzzle.id === 'green_spring' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      padding: '12px 16px',
                      background: 'rgba(12, 26, 24, 0.78)',
                      border: '1px solid rgba(52, 211, 153, 0.45)',
                      fontSize: 22,
                      color: '#a7f3d0',
                      textAlign: 'center',
                      letterSpacing: 2,
                    }}
                  >
                    📜 岩壁古詩謎題：「滄海引潮入地火，化作湧泉迎朝日」
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: 12,
                    }}
                  >
                    {SPRING_STONES.map((st) => {
                      const orderPos = springOrder.indexOf(st.id);
                      const isLit = orderPos >= 0;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          className={`ancient-btn ${isLit ? 'ancient-btn-jade' : ''}`}
                          style={{
                            padding: '16px 12px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 6,
                            borderColor: isLit ? '#fef08a' : undefined,
                          }}
                          onClick={() => handleSpringClick(st.id)}
                        >
                          <span style={{ fontSize: 36 }}>{st.icon}</span>
                          <span style={{ fontSize: 22, fontWeight: 900, color: '#fef08a' }}>
                            {isLit ? `第 ${orderPos + 1} 印・` : ''}
                            {st.name}
                          </span>
                          <span style={{ fontSize: 16, color: '#d6c3a5', fontWeight: 500 }}>
                            （{st.hint}）
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ===== 2. 律島：白色燈塔三環羅盤 ===== */}
              {puzzle.id === 'green_lighthouse' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {LIGHTHOUSE_RINGS.map((ring, i) => (
                    <div
                      key={ring.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '12px 16px',
                        background: 'rgba(18, 12, 8, 0.78)',
                        border: '1px solid rgba(250, 204, 21, 0.4)',
                      }}
                    >
                      <span style={{ fontSize: 20, color: '#f5d882', fontWeight: 700 }}>
                        {ring.label}
                      </span>
                      <button
                        type="button"
                        className="ancient-btn ancient-btn-jade"
                        style={{ fontSize: 21, padding: '8px 18px', minWidth: 260 }}
                        onClick={() => handleCycleRing(i)}
                      >
                        🔄 {ring.options[ringIdx[i]]}
                      </button>
                    </div>
                  ))}
                  <div style={{ textAlign: 'center', marginTop: 6 }}>
                    <button
                      type="button"
                      className="ancient-btn ancient-btn-crimson"
                      style={{ fontSize: 24, padding: '10px 30px' }}
                      onClick={handleCheckLighthouse}
                    >
                      ✨ 啟動白色燈塔光束！
                    </button>
                  </div>
                </div>
              )}

              {/* ===== 3. 藍羽島：達悟拼板舟 3x3 船眼翻轉陣 ===== */}
              {puzzle.id === 'lanyu_boat' && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <div style={{ fontSize: 19, color: '#bae6fd' }}>
                    已點亮：<strong style={{ color: '#fef08a' }}>{boatLitCount} / 9</strong> 格｜目前步數：{boatMoves} 步
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 108px)',
                      gap: 10,
                    }}
                  >
                    {boatGrid.map((lit, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`ancient-btn ${lit ? 'ancient-btn-crimson' : ''}`}
                        style={{
                          width: 108,
                          height: 86,
                          padding: 4,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: lit
                            ? 'radial-gradient(circle, #f59e0b 0%, #991b1b 85%)'
                            : 'rgba(12, 22, 32, 0.9)',
                          borderColor: lit ? '#fef08a' : '#38bdf8',
                          boxShadow: lit ? '0 0 18px rgba(250, 204, 21, 0.6)' : 'none',
                        }}
                        onClick={() => handleBoatCellClick(idx)}
                      >
                        <span style={{ fontSize: 30 }}>{lit ? '☀️' : '🌑'}</span>
                        <span style={{ fontSize: 15, color: lit ? '#fff8db' : '#94a3b8' }}>
                          {lit ? '船眼亮' : `第${idx + 1}格`}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                    <button
                      type="button"
                      className="ancient-btn"
                      style={{ fontSize: 18, padding: '6px 16px' }}
                      onClick={() => {
                        setBoatGrid(createInitialBoatGrid());
                        setBoatMoves(0);
                        setFeedback('已重置船眼九宮星陣！');
                      }}
                    >
                      ↺ 重置星陣
                    </button>
                    <button
                      type="button"
                      className="ancient-btn ancient-btn-jade"
                      style={{ fontSize: 18, padding: '6px 16px' }}
                      onClick={handleBoatHint}
                    >
                      💡 查看解謎提示
                    </button>
                  </div>
                </div>
              )}

              {/* ===== 4. 藍羽島：飛魚季三連環文化考驗 ===== */}
              {puzzle.id === 'lanyu_flyingfish' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      padding: '14px 18px',
                      background: 'rgba(20, 14, 28, 0.82)',
                      border: '1.5px solid #f472b6',
                      fontSize: 22,
                      color: '#fff8db',
                      lineHeight: 1.6,
                    }}
                  >
                    <div style={{ fontSize: 16, color: '#f9a8d4', marginBottom: 4 }}>
                      智慧試煉進度：{riddleStep + 1} / {LANYU_RIDDLES.length}
                    </div>
                    {LANYU_RIDDLES[riddleStep].question}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {LANYU_RIDDLES[riddleStep].options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        className="ancient-btn ancient-btn-jade"
                        style={{
                          fontSize: 21,
                          padding: '12px 18px',
                          textAlign: 'left',
                        }}
                        onClick={() => handleRiddleAnswer(idx)}
                      >
                        {['甲', '乙', '丙'][idx]}、{opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ===== 5. 嵐沙群島：泰平島星海八方羅盤陣 ===== */}
              {puzzle.id === 'spratly_compass' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 12,
                    }}
                  >
                    {SPRATLY_STONES.map((stone, idx) => (
                      <button
                        key={stone.name}
                        type="button"
                        className="ancient-btn ancient-btn-jade"
                        style={{
                          padding: '12px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 6,
                        }}
                        onClick={() => handleRotateCompass(idx)}
                      >
                        <div style={{ fontSize: 20, fontWeight: 900, color: '#fef08a' }}>
                          {stone.name}
                        </div>
                        <div style={{ fontSize: 16, color: '#cbd5e1' }}>{stone.clue}</div>
                        <div
                          style={{
                            marginTop: 4,
                            padding: '4px 14px',
                            background: 'rgba(14, 10, 6, 0.78)',
                            border: '1.5px solid #fde047',
                            color: '#fff8db',
                            fontSize: 22,
                            fontWeight: 900,
                            borderRadius: 4,
                          }}
                        >
                          目前朝向：{COMPASS_DIRS[compassDirs[idx]]}
                        </div>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="ancient-btn ancient-btn-crimson"
                    style={{ fontSize: 22, padding: '10px 24px', marginTop: 4 }}
                    onClick={handleCheckCompass}
                  >
                    🧭 啟動泰平星海羅盤陣！
                  </button>
                </div>
              )}

              {/* ===== 6. 嵐沙群島：中洲礁珊瑚潮汐數陣 ===== */}
              {puzzle.id === 'spratly_coral' && (() => {
                const [n, e, s, w] = coralVals;
                const rules = [
                  { label: '北礁 ＋ 東礁 ＝ 5', cur: n + e, ok: n + e === 5 },
                  { label: '南礁 ＋ 西礁 ＝ 5', cur: s + w, ok: s + w === 5 },
                  { label: '北礁 ＋ 西礁 ＝ 6', cur: n + w, ok: n + w === 6 },
                  { label: '東礁 ＋ 南礁 ＝ 4', cur: e + s, ok: e + s === 4 },
                ];
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 8,
                        padding: '10px 14px',
                        background: 'rgba(20, 12, 18, 0.85)',
                        border: '1.5px solid #fb7185',
                        borderRadius: 4,
                      }}
                    >
                      {rules.map((r) => (
                        <div
                          key={r.label}
                          style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: r.ok ? '#86efac' : '#fecdd3',
                          }}
                        >
                          {r.ok ? '✅' : '⭕'} {r.label}（目前：{r.cur}）
                        </div>
                      ))}
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 10,
                      }}
                    >
                      {CORAL_NODES.map((node, idx) => (
                        <button
                          key={node.key}
                          type="button"
                          className="ancient-btn"
                          style={{
                            padding: '12px 6px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 4,
                            borderColor: '#fb7185',
                          }}
                          onClick={() => handleCycleCoral(idx)}
                        >
                          <span style={{ fontSize: 28 }}>{node.icon}</span>
                          <span style={{ fontSize: 16, color: '#e2e8f0' }}>{node.label}</span>
                          <span
                            style={{
                              fontSize: 32,
                              fontWeight: 900,
                              color: '#fef08a',
                            }}
                          >
                            {coralVals[idx]}
                          </span>
                          <span style={{ fontSize: 14, color: '#94a3b8' }}>點擊切換 1~4</span>
                        </button>
                      ))}
                    </div>

                    <div style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="ancient-btn ancient-btn-jade"
                        style={{ fontSize: 18, padding: '6px 18px' }}
                        onClick={() =>
                          setFeedback(
                            '💡 潮汐口訣提示：北礁最強為「4」、東礁最柔為「1」、南礁為「3」、西礁為「2」！'
                          )
                        }
                      >
                        💡 查看珊瑚數陣提示
                      </button>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </div>

        {/* 底部固定操作區 */}
        {solvedNow && (
          <div style={{ flexShrink: 0, textAlign: 'center', paddingTop: 14 }}>
            <button
              type="button"
              className="ancient-btn ancient-btn-crimson"
              style={{ fontSize: 24, padding: '10px 32px' }}
              onClick={alreadySolved ? onClose : onSolved}
            >
              {alreadySolved ? '返回離島探索' : '✨ 收下秘寶與全隊強化！'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
