import type { Direction } from '../types/game';

const S = 256; // 256×256 超高精細工筆青綠山水畫布（對應放大 3 倍之 144px 單格超取樣渲染）

function makeCanvas(w = S, h = S): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

/* ==================== 1. 深海碧波（256×256 海水江崖古畫質感） ==================== */
export function buildHdOceanTile(frame: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#0d263b');
  g.addColorStop(0.5, '#153d59');
  g.addColorStop(1, '#0b2033');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // 深海暗流暈染
  const swirl = ctx.createRadialGradient(128, 128, 16, 128, 128, 148);
  swirl.addColorStop(0, 'rgba(42, 134, 164, 0.24)');
  swirl.addColorStop(1, 'rgba(11, 32, 51, 0)');
  ctx.fillStyle = swirl;
  ctx.fillRect(0, 0, S, S);

  // 細膩多層古畫波紋與白浪細絲
  const shift = frame % 2 === 0 ? 0 : 22;
  ctx.lineCap = 'round';
  for (let row = 0; row < 5; row++) {
    const y = 28 + row * 50;
    const x = (18 + row * 46 + shift) % (S - 84);
    ctx.strokeStyle = 'rgba(110, 192, 218, 0.36)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 24, y - 11, x + 48, y);
    ctx.quadraticCurveTo(x + 72, y + 11, x + 96, y - 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(224, 248, 255, 0.35)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 5);
    ctx.quadraticCurveTo(x + 32, y - 12, x + 52, y - 4);
    ctx.stroke();
  }

  // 海面細碎金銀粼光
  const glints = [
    [68 + shift, 84, 10, 2.8],
    [176 - shift * 0.6, 166, 9, 2.4],
    [118 + shift * 0.5, 214, 7, 2.0],
    [206 - shift * 0.4, 52, 8, 2.2],
  ];
  ctx.fillStyle =
    frame % 2 === 0 ? 'rgba(254, 240, 138, 0.36)' : 'rgba(224, 247, 250, 0.42)';
  for (const [gx, gy, rx, ry] of glints) {
    ctx.beginPath();
    ctx.ellipse(gx, gy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

/* ==================== 2. 琉璃淺海（256×256 珊瑚礁影與浪花） ==================== */
export function buildHdCoastTile(frame: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#1b5a73');
  g.addColorStop(0.5, '#2c8299');
  g.addColorStop(1, '#1a536c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // 水下淺沙與琉璃反光
  const glow = ctx.createRadialGradient(128, 128, 12, 128, 128, 138);
  glow.addColorStop(0, 'rgba(125, 238, 252, 0.28)');
  glow.addColorStop(0.6, 'rgba(56, 189, 248, 0.12)');
  glow.addColorStop(1, 'rgba(26, 83, 108, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, S, S);

  const shift = frame % 2 === 0 ? 0 : 14;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const y = 34 + i * 62;
    ctx.strokeStyle = 'rgba(220, 250, 255, 0.58)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(16 + shift, y);
    ctx.bezierCurveTo(72 + shift, y - 14, 140 + shift, y + 14, 218 + shift, y - 4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(42 + shift, y - 6);
    ctx.quadraticCurveTo(96 + shift, y - 13, 148 + shift, y - 2);
    ctx.stroke();
  }
  return c;
}

/* ==================== 3. 青綠草甸（256×256 三款細緻花草／太湖石／石燈籠） ==================== */
export function buildHdPlainsTile(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#6c9158');
  g.addColorStop(0.5, '#597f4a');
  g.addColorStop(1, '#486a3f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // 柔和宣紙石綠日光斑
  const patch1 = ctx.createRadialGradient(84, 78, 12, 92, 92, 128);
  patch1.addColorStop(0, 'rgba(186, 218, 132, 0.42)');
  patch1.addColorStop(0.65, 'rgba(122, 166, 98, 0.16)');
  patch1.addColorStop(1, 'rgba(72, 106, 63, 0)');
  ctx.fillStyle = patch1;
  ctx.fillRect(0, 0, S, S);

  const patch2 = ctx.createRadialGradient(196, 196, 8, 196, 196, 88);
  patch2.addColorStop(0, 'rgba(42, 72, 42, 0.25)');
  patch2.addColorStop(1, 'rgba(42, 72, 42, 0)');
  ctx.fillStyle = patch2;
  ctx.fillRect(0, 0, S, S);

  // 工筆多葉青草叢
  const drawTuft = (x: number, y: number, scale: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#30502c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-10, -16, -18, -22);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-2, -20, -4, -30);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -18, 10, -28);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(14, -14, 22, -19);
    ctx.stroke();

    ctx.strokeStyle = '#9ac679';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(1, -3);
    ctx.quadraticCurveTo(5, -17, 9, -26);
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(-8, -14, -15, -20);
    ctx.stroke();
    ctx.restore();
  };

  drawTuft(48, 86, 1.0);
  drawTuft(194, 72, 0.9);
  drawTuft(178, 198, 1.1);
  drawTuft(66, 212, 0.85);
  drawTuft(128, 132, 0.78);

  if (variant === 1) {
    // 盛開台灣山櫻粉瓣與金黃油菜花簇
    const flowers: Array<[number, number, string, string, number]> = [
      [68, 168, '#ffd6e2', '#fef08a', 1.15],
      [88, 184, '#fff0f5', '#f59e0b', 0.95],
      [164, 108, '#fde68a', '#f97316', 1.1],
      [144, 122, '#fef3c7', '#eab308', 0.9],
      [126, 56, '#fbcfe8', '#fef9c3', 1.0],
      [204, 148, '#ffd6e2', '#fbbf24', 0.9],
      [44, 128, '#fef9c3', '#f59e0b', 0.85],
    ];
    for (const [fx, fy, petal, core, sc] of flowers) {
      ctx.fillStyle = petal;
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(ang) * 5.2 * sc, fy + Math.sin(ang) * 5.2 * sc, 4.2 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.8 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 2) {
    // 園林青苔太湖石＋小石燈籠
    ctx.fillStyle = 'rgba(18, 34, 20, 0.36)';
    ctx.beginPath();
    ctx.ellipse(128, 158, 42, 16, -0.05, 0, Math.PI * 2);
    ctx.fill();

    const rock = ctx.createLinearGradient(96, 114, 166, 162);
    rock.addColorStop(0, '#aec4bc');
    rock.addColorStop(0.52, '#637a75');
    rock.addColorStop(1, '#314543');
    ctx.fillStyle = rock;
    ctx.strokeStyle = '#1f2e2d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(88, 152);
    ctx.quadraticCurveTo(96, 110, 134, 116);
    ctx.quadraticCurveTo(170, 122, 164, 154);
    ctx.quadraticCurveTo(126, 166, 88, 152);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 石上青苔與反光
    ctx.fillStyle = 'rgba(126, 184, 108, 0.55)';
    ctx.beginPath();
    ctx.ellipse(112, 134, 14, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 250, 246, 0.38)';
    ctx.beginPath();
    ctx.ellipse(134, 126, 14, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

/* ==================== 4. 幽邃翡翠竹林（256×256 日光斜射＋螢火） ==================== */
export function buildHdBambooForestTile(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#2d5c3f');
  g.addColorStop(0.55, '#1f422d');
  g.addColorStop(1, '#142d1f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // 斜射林間金光神柱
  const shaft = ctx.createLinearGradient(28, 0, 188, 240);
  shaft.addColorStop(0, 'rgba(254, 249, 195, 0.24)');
  shaft.addColorStop(0.55, 'rgba(134, 239, 172, 0.09)');
  shaft.addColorStop(1, 'rgba(20, 45, 31, 0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(36, 0);
  ctx.lineTo(132, 0);
  ctx.lineTo(222, S);
  ctx.lineTo(96, S);
  ctx.closePath();
  ctx.fill();

  // 林底濃密投影
  ctx.fillStyle = 'rgba(7, 18, 12, 0.48)';
  ctx.beginPath();
  ctx.ellipse(128, 214, 106, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // 8 根遠近錯落青翠竹竿
  const stalks = [
    { x: 32, lean: -7, w: 8, col: '#3d704a' },
    { x: 64, lean: 4, w: 10.5, col: '#5b9c64' },
    { x: 96, lean: -5, w: 9, col: '#4a8556' },
    { x: 126, lean: 6, w: 11.5, col: '#69ad6d' },
    { x: 158, lean: -4, w: 9.5, col: '#508f5c' },
    { x: 188, lean: 5, w: 11, col: '#6db372' },
    { x: 218, lean: -6, w: 8.5, col: '#3e734c' },
  ];
  for (const st of stalks) {
    ctx.strokeStyle = st.col;
    ctx.lineWidth = st.w;
    ctx.beginPath();
    ctx.moveTo(st.x, 228);
    ctx.lineTo(st.x + st.lean, 22);
    ctx.stroke();

    // 竹竿側面高光與玉白竹節
    ctx.strokeStyle = 'rgba(212, 245, 200, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(st.x - st.w * 0.22, 228);
    ctx.lineTo(st.x + st.lean - st.w * 0.22, 22);
    ctx.stroke();

    ctx.strokeStyle = '#cfeec4';
    ctx.lineWidth = 2.6;
    for (let ny = 48; ny <= 202; ny += 38) {
      const nx = st.x + (st.lean * (228 - ny)) / 206;
      ctx.beginPath();
      ctx.moveTo(nx - st.w * 0.65, ny);
      ctx.lineTo(nx + st.w * 0.65, ny);
      ctx.stroke();
    }
  }

  // 濃淡雙層工筆竹葉冠
  const leaves: Array<[number, number, number, number]> = [
    [42, 46, -0.55, 38],
    [76, 34, 0.42, 44],
    [118, 50, -0.28, 46],
    [164, 38, 0.48, 44],
    [206, 56, -0.45, 38],
    [58, 92, 0.58, 36],
    [136, 98, -0.48, 42],
    [192, 108, 0.36, 36],
    [98, 138, -0.35, 34],
    [166, 146, 0.45, 34],
    [44, 152, -0.42, 30],
    [214, 154, 0.5, 30],
  ];
  for (const [lx, ly, rot, len] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = '#265c3b';
    ctx.beginPath();
    ctx.ellipse(0, 0, len, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#84c97d';
    ctx.beginPath();
    ctx.ellipse(-4, -2.5, len * 0.68, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 林間點點溫暖螢火
  ctx.save();
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
  for (const [fx, fy, fr] of [
    [68, 134, 3.6],
    [168, 86, 3.2],
    [118, 182, 3.0],
    [206, 174, 3.4],
  ]) {
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return c;
}

/* ==================== 5. 古青石官道（256×256 立體倒角石磚＋苔痕碎石） ==================== */
export function buildHdStoneRoadTile(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const grass = ctx.createLinearGradient(0, 0, S, S);
  grass.addColorStop(0, '#628852');
  grass.addColorStop(1, '#4a6d41');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 0, S, S);

  // 古道基底（外緣略帶暖土過渡）
  const roadG = ctx.createLinearGradient(0, 0, S, S);
  roadG.addColorStop(0, '#dec9a1');
  roadG.addColorStop(0.5, '#cbb286');
  roadG.addColorStop(1, '#b39668');
  ctx.fillStyle = roadG;
  ctx.beginPath();
  ctx.roundRect(14, 14, S - 28, S - 28, 28);
  ctx.fill();

  // 手工切砌青砂石板（12 塊錯落大石磚）
  const stones: Array<[number, number, number, number]> = [
    [24, 24, 68, 48],
    [100, 24, 62, 48],
    [170, 24, 62, 48],
    [24, 80, 48, 46],
    [80, 80, 86, 46],
    [174, 80, 58, 46],
    [24, 134, 78, 46],
    [110, 134, 54, 46],
    [172, 134, 60, 46],
    [24, 188, 60, 44],
    [92, 188, 78, 44],
    [178, 188, 54, 44],
  ];
  for (const [sx, sy, sw, sh] of stones) {
    const sg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    sg.addColorStop(0, '#ede0c0');
    sg.addColorStop(0.6, '#d2bb8f');
    sg.addColorStop(1, '#b69c6f');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(94, 72, 44, 0.45)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 石磚上緣高光
    ctx.fillStyle = 'rgba(255, 252, 238, 0.36)';
    ctx.fillRect(sx + 6, sy + 4, sw - 14, 6);
  }

  // 路緣點點青苔細草
  ctx.fillStyle = 'rgba(84, 128, 66, 0.5)';
  ctx.beginPath();
  ctx.ellipse(22, 76, 8, 4, 0.2, 0, Math.PI * 2);
  ctx.ellipse(234, 182, 8, 4, -0.3, 0, Math.PI * 2);
  ctx.ellipse(96, 130, 6, 3, 0.1, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

/* ==================== 6. 忠央山脈三款金碧青綠山峰（256×256） ==================== */
export function buildHdInkMountainTile(variant = 0): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#3a685e');
  bg.addColorStop(1, '#1e3c36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  if (variant === 1) {
    // 變體二：雙峰翠巒松嶺雲海
    const lp = ctx.createLinearGradient(74, 34, 74, 248);
    lp.addColorStop(0, '#f4faf8');
    lp.addColorStop(0.24, '#88bfa9');
    lp.addColorStop(0.66, '#27595e');
    lp.addColorStop(1, '#142e33');
    ctx.fillStyle = lp;
    ctx.beginPath();
    ctx.moveTo(0, 248);
    ctx.quadraticCurveTo(46, 56, 88, 42);
    ctx.quadraticCurveTo(132, 66, 174, 248);
    ctx.closePath();
    ctx.fill();

    const rp = ctx.createLinearGradient(178, 56, 178, 248);
    rp.addColorStop(0, '#fbf3d6');
    rp.addColorStop(0.3, '#5da68a');
    rp.addColorStop(0.75, '#204a52');
    rp.addColorStop(1, '#11262c');
    ctx.fillStyle = rp;
    ctx.beginPath();
    ctx.moveTo(92, 248);
    ctx.quadraticCurveTo(154, 72, 190, 58);
    ctx.quadraticCurveTo(228, 90, 256, 248);
    ctx.closePath();
    ctx.fill();

    // 蒼翠山脊古松群
    ctx.fillStyle = '#16382b';
    for (const [px, py, rx] of [
      [88, 122, 24],
      [66, 148, 20],
      [190, 140, 22],
      [214, 166, 18],
    ]) {
      ctx.beginPath();
      ctx.ellipse(px, py, rx, 9, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 2) {
    // 變體三：陡峭金碧崖嶺＋山頂仙亭剪影
    const cliff = ctx.createLinearGradient(44, 18, 228, 248);
    cliff.addColorStop(0, '#fffdf5');
    cliff.addColorStop(0.2, '#e6daae');
    cliff.addColorStop(0.48, '#4e967e');
    cliff.addColorStop(0.8, '#214d55');
    cliff.addColorStop(1, '#12282e');
    ctx.fillStyle = cliff;
    ctx.beginPath();
    ctx.moveTo(8, 248);
    ctx.lineTo(62, 108);
    ctx.lineTo(142, 24);
    ctx.lineTo(208, 72);
    ctx.lineTo(248, 248);
    ctx.closePath();
    ctx.fill();

    // 東側濃墨皴法陰影
    ctx.fillStyle = 'rgba(13, 27, 40, 0.46)';
    ctx.beginPath();
    ctx.moveTo(142, 24);
    ctx.lineTo(208, 72);
    ctx.lineTo(248, 248);
    ctx.lineTo(152, 248);
    ctx.closePath();
    ctx.fill();

    // 遠眺崖頂迷你古風涼亭
    ctx.fillStyle = '#9e2626';
    ctx.fillRect(132, 16, 20, 10);
    ctx.fillStyle = '#254f63';
    ctx.beginPath();
    ctx.moveTo(122, 18);
    ctx.lineTo(142, 6);
    ctx.lineTo(162, 18);
    ctx.closePath();
    ctx.fill();
  } else {
    // 變體一：御山雪頂主峰＋雙層銀白飛瀑
    const p2 = ctx.createLinearGradient(196, 36, 196, 246);
    p2.addColorStop(0, '#f2faf8');
    p2.addColorStop(0.24, '#80b5ab');
    p2.addColorStop(0.62, '#316063');
    p2.addColorStop(1, '#1a363c');
    ctx.fillStyle = p2;
    ctx.beginPath();
    ctx.moveTo(96, 248);
    ctx.lineTo(196, 46);
    ctx.lineTo(256, 224);
    ctx.lineTo(256, 256);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2c5754';
    ctx.beginPath();
    ctx.moveTo(0, 248);
    ctx.lineTo(48, 94);
    ctx.lineTo(116, 248);
    ctx.closePath();
    ctx.fill();

    const p1 = ctx.createLinearGradient(42, 14, 224, 248);
    p1.addColorStop(0, '#ffffff');
    p1.addColorStop(0.16, '#ebe2bc');
    p1.addColorStop(0.42, '#5da68a');
    p1.addColorStop(0.74, '#275960');
    p1.addColorStop(1, '#132c32');
    ctx.fillStyle = p1;
    ctx.beginPath();
    ctx.moveTo(4, 248);
    ctx.lineTo(74, 84);
    ctx.lineTo(122, 12);
    ctx.lineTo(176, 88);
    ctx.lineTo(244, 248);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(15, 30, 44, 0.5)';
    ctx.beginPath();
    ctx.moveTo(122, 12);
    ctx.lineTo(176, 88);
    ctx.lineTo(244, 248);
    ctx.lineTo(132, 248);
    ctx.lineTo(124, 106);
    ctx.closePath();
    ctx.fill();

    // 銀白飛瀑＋水潭霧氣
    const wf = ctx.createLinearGradient(138, 114, 138, 226);
    wf.addColorStop(0, 'rgba(245, 254, 255, 0.9)');
    wf.addColorStop(1, 'rgba(186, 230, 253, 0.18)');
    ctx.strokeStyle = wf;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(138, 118);
    ctx.quadraticCurveTo(146, 168, 134, 222);
    ctx.stroke();

    ctx.fillStyle = '#17382b';
    ctx.beginPath();
    ctx.ellipse(72, 112, 20, 8.5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(178, 132, 18, 7.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 繚繞山腳的溫潤白雲帶
  const mist = ctx.createRadialGradient(128, 218, 16, 128, 218, 124);
  mist.addColorStop(0, 'rgba(246, 252, 248, 0.62)');
  mist.addColorStop(0.6, 'rgba(225, 242, 238, 0.24)');
  mist.addColorStop(1, 'rgba(235, 242, 238, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 148, S, 108);

  return c;
}

/* ==================== 7. 古風台灣飛簷城鎮（256×256 燕尾脊＋紅磚＋暖金燈火） ==================== */
export function buildHdAncientTownTile(frame: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  ctx.fillStyle = '#5c804e';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#cfb78b';
  ctx.beginPath();
  ctx.roundRect(14, 28, S - 28, S - 46, 28);
  ctx.fill();

  // 城郭柔和底影
  ctx.fillStyle = 'rgba(20, 12, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(128, 224, 112, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // 下層紅磚與白灰牆面
  const wall = ctx.createLinearGradient(40, 128, 216, 222);
  wall.addColorStop(0, '#f9f2e3');
  wall.addColorStop(1, '#dfd0b4');
  ctx.fillStyle = wall;
  ctx.strokeStyle = '#3b2112';
  ctx.lineWidth = 4.5;
  ctx.fillRect(38, 126, 180, 94);
  ctx.strokeRect(38, 126, 180, 94);

  // 台灣古厝紅磚基座裙牆
  ctx.fillStyle = '#9e3b2e';
  ctx.fillRect(40, 186, 176, 32);

  // 四根朱紅雕花廊柱
  ctx.fillStyle = '#a82222';
  for (const px of [48, 86, 158, 196]) {
    ctx.fillRect(px, 126, 12, 94);
  }

  // 拱形紅磚城門與溫暖室內燈火
  const doorGlow = ctx.createRadialGradient(128, 192, 6, 128, 192, 36);
  doorGlow.addColorStop(0, '#fef9c3');
  doorGlow.addColorStop(0.55, '#d97706');
  doorGlow.addColorStop(1, '#3b1c0e');
  ctx.fillStyle = doorGlow;
  ctx.beginPath();
  ctx.arc(128, 180, 26, Math.PI, 0);
  ctx.lineTo(154, 220);
  ctx.lineTo(102, 220);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c2814';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // 雙重燕尾飛簷琉璃青瓦大屋頂＋鎏金脊飾
  const drawRoof = (y: number, halfW: number, height: number) => {
    const rg = ctx.createLinearGradient(128, y - height, 128, y);
    rg.addColorStop(0, '#448299');
    rg.addColorStop(0.55, '#255266');
    rg.addColorStop(1, '#142f3d');
    ctx.fillStyle = rg;
    ctx.strokeStyle = '#101d26';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(128 - halfW - 18, y - 10);
    ctx.quadraticCurveTo(128 - halfW * 0.5, y - height * 0.34, 128 - halfW * 0.3, y - height);
    ctx.lineTo(128 + halfW * 0.3, y - height);
    ctx.quadraticCurveTo(128 + halfW * 0.5, y - height * 0.34, 128 + halfW + 18, y - 10);
    ctx.quadraticCurveTo(128, y + 10, 128 - halfW - 18, y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 鎏金燕尾脊線
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128 - halfW * 0.36, y - height - 2);
    ctx.quadraticCurveTo(128, y - height + 4, 128 + halfW * 0.36, y - height - 2);
    ctx.stroke();
  };

  drawRoof(136, 104, 44);
  // 上層閣樓＋燙金匾額＋雕花窗格
  ctx.fillStyle = '#f9f1de';
  ctx.fillRect(72, 72, 112, 38);
  ctx.strokeStyle = '#3b2112';
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 72, 112, 38);
  ctx.fillStyle = '#a82222';
  ctx.fillRect(78, 72, 10, 38);
  ctx.fillRect(168, 72, 10, 38);
  ctx.fillStyle = '#f5d882';
  ctx.fillRect(104, 80, 48, 20);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.strokeRect(104, 80, 48, 20);
  drawRoof(76, 78, 42);

  // 廊下暖金紅燈籠（帶柔和光暈）
  const glowR = frame % 2 === 0 ? 24 : 30;
  for (const lx of [58, 198]) {
    const lg = ctx.createRadialGradient(lx, 150, 2, lx, 150, glowR);
    lg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    lg.addColorStop(0.55, 'rgba(239, 68, 68, 0.45)');
    lg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, 150, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(lx, 150, 7.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5d882';
    ctx.fillRect(lx - 5, 140, 10, 2.5);
    ctx.fillRect(lx - 5, 159, 10, 2.5);
  }

  // 城角盛開粉櫻梅枝
  ctx.fillStyle = '#fbcfe8';
  for (const [bx, by, br] of [
    [32, 174, 9],
    [22, 190, 8],
    [40, 196, 8],
    [224, 182, 8],
    [234, 196, 7],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // 飄揚鎏金朱紅旌旗
  const wave = frame % 2 === 0 ? 0 : 10;
  ctx.strokeStyle = '#5c3416';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(212, 16);
  ctx.lineTo(212, 96);
  ctx.stroke();
  ctx.fillStyle = '#c82424';
  ctx.beginPath();
  ctx.moveTo(215, 18);
  ctx.quadraticCurveTo(234, 24 + wave * 0.5, 248, 32 + wave);
  ctx.lineTo(244, 58 + wave);
  ctx.quadraticCurveTo(228, 50, 215, 50);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  return c;
}

/* ==================== 8. 雄關拒馬封鎖線（256×256） ==================== */
export function buildHdGateLockedTile(frame: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  ctx.fillStyle = '#a8906a';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#c4ab82';
  ctx.fillRect(14, 14, S - 28, S - 28);

  for (let x = 36; x <= 220; x += 46) {
    const wood = ctx.createLinearGradient(x - 13, 28, x + 13, 210);
    wood.addColorStop(0, '#854f28');
    wood.addColorStop(1, '#3d2010');
    ctx.fillStyle = wood;
    ctx.strokeStyle = '#1f0e06';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 13, 210);
    ctx.lineTo(x - 13, 62);
    ctx.lineTo(x, 26);
    ctx.lineTo(x + 13, 62);
    ctx.lineTo(x + 13, 210);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(x - 10, 58);
    ctx.lineTo(x, 26);
    ctx.lineTo(x + 10, 58);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#472512';
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 3.6;
  ctx.fillRect(14, 78, S - 28, 28);
  ctx.strokeRect(14, 78, S - 28, 28);
  ctx.fillRect(14, 148, S - 28, 28);
  ctx.strokeRect(14, 148, S - 28, 28);

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(98, 52, 60, 150);
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4;
  ctx.strokeRect(98, 52, 60, 150);
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 42px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('禁', 128, 118);
  ctx.fillText('行', 128, 174);

  const glowR = frame % 2 === 0 ? 44 : 58;
  for (const lx of [36, 220]) {
    const lg = ctx.createRadialGradient(lx, 54, 4, lx, 54, glowR);
    lg.addColorStop(0, 'rgba(255, 240, 156, 0.96)');
    lg.addColorStop(0.5, 'rgba(220, 45, 45, 0.62)');
    lg.addColorStop(1, 'rgba(220, 45, 45, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, 54, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(lx, 54, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(lx - 11, 32, 22, 5);
    ctx.fillRect(lx - 11, 74, 22, 5);
  }

  return c;
}

/* ==================== 9. 寶島渡海古風帆船（256×256） ==================== */
export function buildHdSailboatSprite(frame: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const bob = frame % 2 === 0 ? 0 : 7;

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.ellipse(128, 206 + bob, 92, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  const hull = ctx.createLinearGradient(128, 138 + bob, 128, 210 + bob);
  hull.addColorStop(0, '#9e6234');
  hull.addColorStop(1, '#472814');
  ctx.fillStyle = hull;
  ctx.strokeStyle = '#1f1108';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(34, 154 + bob);
  ctx.lineTo(222, 154 + bob);
  ctx.quadraticCurveTo(198, 210 + bob, 128, 210 + bob);
  ctx.quadraticCurveTo(58, 210 + bob, 34, 154 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(46, 168 + bob);
  ctx.lineTo(210, 168 + bob);
  ctx.stroke();

  ctx.strokeStyle = '#472814';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(128, 30 + bob);
  ctx.lineTo(128, 158 + bob);
  ctx.stroke();

  const sail = ctx.createLinearGradient(74, 48 + bob, 178, 144 + bob);
  sail.addColorStop(0, '#fffdf6');
  sail.addColorStop(1, '#dfd0b4');
  ctx.fillStyle = sail;
  ctx.strokeStyle = '#5c462e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 42 + bob);
  ctx.quadraticCurveTo(196, 90 + bob, 134, 140 + bob);
  ctx.lineTo(78, 134 + bob);
  ctx.quadraticCurveTo(106, 90 + bob, 128, 42 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#c42727';
  ctx.beginPath();
  ctx.moveTo(128, 26 + bob);
  ctx.lineTo(176, 38 + bob);
  ctx.lineTo(128, 48 + bob);
  ctx.closePath();
  ctx.fill();

  return c;
}

/* ==================== 10. 地圖備援主角圖（原畫載入完成前極短暫備援） ==================== */
export function buildHdHeroMapSprite(direction: Direction, stepFrame: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas();
  const bob = stepFrame % 2 === 1 ? -6 : 0;
  ctx.fillStyle = 'rgba(12, 10, 8, 0.34)';
  ctx.beginPath();
  ctx.ellipse(128, 224, 54, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  const robe = ctx.createLinearGradient(128, 114 + bob, 128, 214 + bob);
  robe.addColorStop(0, '#eef3ed');
  robe.addColorStop(0.45, '#3b6d73');
  robe.addColorStop(1, '#204247');
  ctx.fillStyle = robe;
  ctx.strokeStyle = '#182426';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(92, 122 + bob);
  ctx.lineTo(164, 122 + bob);
  ctx.quadraticCurveTo(182, 174 + bob, 174, 210 + bob);
  ctx.lineTo(82, 210 + bob);
  ctx.quadraticCurveTo(74, 174 + bob, 92, 122 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#18181f';
  ctx.beginPath();
  ctx.arc(128, 80 + bob, 46, 0, Math.PI * 2);
  ctx.fill();
  if (direction !== 'up') {
    const faceShift = direction === 'left' ? -12 : direction === 'right' ? 12 : 0;
    ctx.fillStyle = '#f8d8bc';
    ctx.beginPath();
    ctx.ellipse(128 + faceShift, 90 + bob, 30, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}
