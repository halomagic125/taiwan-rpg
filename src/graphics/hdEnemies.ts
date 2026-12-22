import type { EnemySpriteKey } from '../types/game';

/**
 * 512×512 唯美古風仙俠工筆重彩怪物與魔王立繪繪製模組
 * 搭配《仙劍奇俠傳》與《軒轅劍》審美：精緻工筆勾線、透亮漸層玉色、鎏金浮雕、仙靈飄帶與輝光粒子。
 */

function make512(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r, 0);
  ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r);
  ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r, 0);
  ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCelestialHalo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  accent: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * (r - 6);
    const y1 = cy + Math.sin(a) * (r - 6);
    const x2 = cx + Math.cos(a) * (r + 14);
    const y2 = cy + Math.sin(a) * (r + 14);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

/* ==================== 1. 艾河水靈（清透蓮玉水仙精靈） ==================== */
function drawSlime512(ctx: CanvasRenderingContext2D) {
  // 靈氣水暈背景
  const aura = ctx.createRadialGradient(256, 265, 24, 256, 265, 210);
  aura.addColorStop(0, 'rgba(125, 249, 232, 0.36)');
  aura.addColorStop(0.55, 'rgba(45, 212, 191, 0.14)');
  aura.addColorStop(1, 'rgba(45, 212, 191, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  // 環繞飛舞的晶瑩水綢緞帶
  ctx.save();
  const ribbonGrad = ctx.createLinearGradient(80, 120, 440, 380);
  ribbonGrad.addColorStop(0, 'rgba(186, 250, 255, 0.85)');
  ribbonGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.72)');
  ribbonGrad.addColorStop(1, 'rgba(153, 246, 228, 0.9)');
  ctx.strokeStyle = ribbonGrad;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(96, 326);
  ctx.bezierCurveTo(60, 180, 185, 86, 310, 128);
  ctx.bezierCurveTo(435, 170, 456, 305, 368, 378);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // 底部盛開青玉水蓮台
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(256 + i * 44, 388 - Math.abs(i) * 8);
    ctx.rotate(i * 0.28);
    const petal = ctx.createLinearGradient(0, -40, 0, 36);
    petal.addColorStop(0, '#f0fdfa');
    petal.addColorStop(0.45, '#5eead4');
    petal.addColorStop(1, '#0f766e');
    ctx.fillStyle = petal;
    ctx.strokeStyle = '#115e59';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.quadraticCurveTo(38, -6, 0, 34);
    ctx.quadraticCurveTo(-38, -6, 0, -44);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 主體：晶瑩剔透水滴精靈身
  const body = ctx.createRadialGradient(226, 224, 18, 256, 272, 146);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.24, '#cffafe');
  body.addColorStop(0.58, '#2dd4bf');
  body.addColorStop(0.86, '#0d9488');
  body.addColorStop(1, '#115e59');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#0f3d3e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 126);
  ctx.bezierCurveTo(348, 176, 386, 266, 366, 344);
  ctx.bezierCurveTo(346, 396, 166, 396, 146, 344);
  ctx.bezierCurveTo(126, 266, 164, 176, 256, 126);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 內部琉璃高光折射
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(212, 222, 24, 54, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(204, 186, 11, 0, Math.PI * 2);
  ctx.fill();

  // 頭頂鎏金碧玉髮簪＋荷葉冠
  ctx.fillStyle = '#f5d882';
  ctx.strokeStyle = '#6b4210';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(222, 138);
  ctx.lineTo(256, 86);
  ctx.lineTo(290, 138);
  ctx.quadraticCurveTo(256, 154, 222, 138);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(256, 122, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 唯美發光金瞳大眼＋紅暈
  const drawEye = (ex: number) => {
    ctx.fillStyle = '#0c2329';
    ctx.beginPath();
    ctx.ellipse(ex, 272, 18, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    const iris = ctx.createLinearGradient(ex, 254, ex, 292);
    iris.addColorStop(0, '#fef08a');
    iris.addColorStop(0.55, '#f59e0b');
    iris.addColorStop(1, '#78350f');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(ex, 274, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 5, 264, 6, 0, Math.PI * 2);
    ctx.arc(ex + 6, 281, 3, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(222);
  drawEye(292);

  // 淡粉腮紅與靈巧微笑
  ctx.fillStyle = 'rgba(251, 146, 180, 0.42)';
  ctx.beginPath();
  ctx.ellipse(194, 298, 16, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(320, 298, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#0f3d3e';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(257, 300, 12, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // 漂浮靈露珠光點
  drawSparkle(ctx, 118, 188, 14, '#fef08a');
  drawSparkle(ctx, 396, 162, 16, '#a5f3fc');
  drawSparkle(ctx, 412, 308, 11, '#fef08a');
  drawSparkle(ctx, 134, 380, 10, '#ffffff');
}

/* ==================== 2. 大夠山精（玄墨金鎧山豬妖將） ==================== */
function drawBoar512(ctx: CanvasRenderingContext2D) {
  const aura = ctx.createRadialGradient(256, 270, 30, 256, 270, 215);
  aura.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
  aura.addColorStop(0.6, 'rgba(180, 50, 28, 0.14)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  // 背後飄揚朱紅妖焰披風
  const cape = ctx.createLinearGradient(80, 160, 260, 410);
  cape.addColorStop(0, '#991b1b');
  cape.addColorStop(0.6, '#dc2626');
  cape.addColorStop(1, '#450a0a');
  ctx.fillStyle = cape;
  ctx.strokeStyle = '#290d0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(190, 178);
  ctx.quadraticCurveTo(96, 216, 64, 344);
  ctx.quadraticCurveTo(132, 336, 186, 368);
  ctx.lineTo(242, 232);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 壯碩玄墨毛皮軀幹
  const fur = ctx.createRadialGradient(250, 240, 34, 246, 272, 168);
  fur.addColorStop(0, '#5c4033');
  fur.addColorStop(0.55, '#2b1b15');
  fur.addColorStop(1, '#120b09');
  ctx.fillStyle = fur;
  ctx.strokeStyle = '#0d0705';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(244, 282, 148, 114, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 背脊如烈焰豎起的古墨鬃毛
  ctx.fillStyle = '#1c120f';
  for (let i = 0; i < 7; i++) {
    const bx = 138 + i * 32;
    const by = 178 - Math.sin((i / 6) * Math.PI) * 32;
    ctx.beginPath();
    ctx.moveTo(bx - 16, by + 34);
    ctx.lineTo(bx + 4, by - 36);
    ctx.lineTo(bx + 26, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 四肢強勁岩蹄
  const drawLeg = (lx: number, ly: number) => {
    ctx.fillStyle = '#241612';
    ctx.strokeStyle = '#0c0705';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(lx - 24, ly, 48, 86, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d9b252';
    ctx.fillRect(lx - 25, ly + 44, 50, 14);
    ctx.fillStyle = '#1a110e';
    ctx.beginPath();
    ctx.roundRect(lx - 26, ly + 66, 52, 24, 8);
    ctx.fill();
    ctx.stroke();
  };
  drawLeg(156, 356);
  drawLeg(230, 364);
  drawLeg(314, 358);

  // 鎏金青銅肩甲與護胸獸面紋
  const armor = ctx.createLinearGradient(170, 180, 330, 330);
  armor.addColorStop(0, '#fde68a');
  armor.addColorStop(0.45, '#b45309');
  armor.addColorStop(1, '#451a03');
  ctx.fillStyle = armor;
  ctx.strokeStyle = '#2a1205';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(186, 206);
  ctx.quadraticCurveTo(268, 174, 338, 224);
  ctx.lineTo(318, 314);
  ctx.quadraticCurveTo(256, 334, 182, 294);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 威猛山豬頭（朝右下方衝鋒感）
  const head = ctx.createRadialGradient(340, 232, 16, 344, 248, 96);
  head.addColorStop(0, '#4f3529');
  head.addColorStop(0.65, '#261712');
  head.addColorStop(1, '#120a08');
  ctx.fillStyle = head;
  ctx.strokeStyle = '#0d0705';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(342, 248, 86, 74, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 豬鼻與炙熱金光符紋
  ctx.fillStyle = '#8b5e4b';
  ctx.beginPath();
  ctx.ellipse(416, 266, 30, 36, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1f0e0a';
  ctx.beginPath();
  ctx.ellipse(409, 262, 6, 11, 0.1, 0, Math.PI * 2);
  ctx.ellipse(427, 266, 6, 11, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // 一對巨大彎曲象牙金紋長獠牙
  const drawTusk = (sx: number, sy: number, cx: number, cy: number, ex: number, ey: number) => {
    const tg = ctx.createLinearGradient(sx, sy, ex, ey);
    tg.addColorStop(0, '#e5d5b5');
    tg.addColorStop(0.6, '#fffdf5');
    tg.addColorStop(1, '#f5d882');
    ctx.fillStyle = tg;
    ctx.strokeStyle = '#3b2412';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.quadraticCurveTo(cx - 12, cy + 20, sx - 18, sy + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawTusk(386, 294, 444, 276, 464, 206);
  drawTusk(352, 304, 412, 300, 428, 232);

  // 額頭燃燒金焰獨角飾＋銳利琥珀金目
  ctx.save();
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(334, 226);
  ctx.lineTo(366, 218);
  ctx.lineTo(354, 238);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawSparkle(ctx, 434, 178, 13, '#fde047');
  drawSparkle(ctx, 114, 210, 11, '#fb923c');
}

/* ==================== 3. 熾嵌燈魅（絕美朱金宮燈幽靈） ==================== */
function drawLantern512(ctx: CanvasRenderingContext2D) {
  // 幽紫與暖金宮燈雙重靈暈
  const aura = ctx.createRadialGradient(256, 240, 20, 256, 240, 224);
  aura.addColorStop(0, 'rgba(254, 215, 102, 0.52)');
  aura.addColorStop(0.45, 'rgba(220, 38, 38, 0.25)');
  aura.addColorStop(0.75, 'rgba(139, 92, 246, 0.16)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  // 環繞飛舞的幽藍紫金鬼火
  const wisps = [
    { x: 108, y: 176, r: 22, c: '#c084fc' },
    { x: 404, y: 196, r: 24, c: '#fde047' },
    { x: 122, y: 344, r: 18, c: '#38bdf8' },
    { x: 392, y: 356, r: 20, c: '#c084fc' },
  ];
  wisps.forEach((w) => {
    ctx.save();
    ctx.shadowColor = w.c;
    ctx.shadowBlur = 22;
    const wg = ctx.createRadialGradient(w.x, w.y, 2, w.x, w.y, w.r * 1.4);
    wg.addColorStop(0, '#ffffff');
    wg.addColorStop(0.45, w.c);
    wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y - w.r * 1.6);
    ctx.quadraticCurveTo(w.x + w.r, w.y, w.x, w.y + w.r);
    ctx.quadraticCurveTo(w.x - w.r, w.y, w.x, w.y - w.r * 1.6);
    ctx.fill();
    ctx.restore();
  });

  // 頂部雕花金環與紅綢提繩
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(256, 72, 24, 0, Math.PI * 2);
  ctx.stroke();

  // 宮燈六角飛簷琉璃頂蓋
  const roof = ctx.createLinearGradient(148, 86, 364, 152);
  roof.addColorStop(0, '#451a03');
  roof.addColorStop(0.45, '#b45309');
  roof.addColorStop(0.75, '#f5d882');
  roof.addColorStop(1, '#451a03');
  ctx.fillStyle = roof;
  ctx.strokeStyle = '#230d04';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 86);
  ctx.quadraticCurveTo(324, 114, 386, 132);
  ctx.lineTo(354, 158);
  ctx.lineTo(158, 158);
  ctx.lineTo(126, 132);
  ctx.quadraticCurveTo(188, 114, 256, 86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 主體透光朱紅絲絹燈籠
  const body = ctx.createRadialGradient(256, 238, 22, 256, 246, 134);
  body.addColorStop(0, '#fffbeb');
  body.addColorStop(0.32, '#fde047');
  body.addColorStop(0.68, '#dc2626');
  body.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#380b0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(166, 158);
  ctx.bezierCurveTo(124, 210, 124, 286, 174, 344);
  ctx.lineTo(338, 344);
  ctx.bezierCurveTo(388, 286, 388, 210, 346, 158);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 鎏金雕花燈骨
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 4;
  [-56, 0, 56].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(256 + dx * 0.72, 158);
    ctx.quadraticCurveTo(256 + dx * 1.45, 250, 256 + dx * 0.78, 344);
    ctx.stroke();
  });

  // 底部雕花底座與飄逸朱紅金絲流蘇
  ctx.fillStyle = roof;
  ctx.strokeStyle = '#230d04';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(166, 340, 180, 28, 8);
  ctx.fill();
  ctx.stroke();

  // 中央與兩側飄逸絲綢流蘇
  const drawTassel = (tx: number, ty: number, len: number, curve: number) => {
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + curve * 0.5, ty + len * 0.5, tx + curve, ty + len);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(tx + curve - 12, ty + len - 28);
    ctx.lineTo(tx + curve + 12, ty + len - 28);
    ctx.lineTo(tx + curve + 20, ty + len + 26);
    ctx.lineTo(tx + curve - 18, ty + len + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  drawTassel(148, 146, 150, -34);
  drawTassel(364, 146, 150, 34);
  drawTassel(256, 368, 92, 14);

  // 妖冶唯美的狐目金瞳與笑靨
  ctx.save();
  ctx.shadowColor = '#fef08a';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#2a0808';
  ctx.beginPath();
  ctx.moveTo(192, 232);
  ctx.quadraticCurveTo(218, 212, 240, 236);
  ctx.quadraticCurveTo(216, 252, 192, 232);
  ctx.moveTo(320, 232);
  ctx.quadraticCurveTo(294, 212, 272, 236);
  ctx.quadraticCurveTo(296, 252, 320, 232);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(218, 234, 8, 0, Math.PI * 2);
  ctx.arc(294, 234, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#380b0b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(228, 282);
  ctx.quadraticCurveTo(256, 304, 284, 282);
  ctx.stroke();

  drawSparkle(ctx, 256, 192, 14, '#ffffff');
}

/* ==================== 4. 南境竹葉妖（絕塵斗笠竹林劍客） ==================== */
function drawBamboo512(ctx: CanvasRenderingContext2D) {
  const aura = ctx.createRadialGradient(256, 256, 24, 256, 256, 220);
  aura.addColorStop(0, 'rgba(74, 222, 128, 0.32)');
  aura.addColorStop(0.55, 'rgba(16, 185, 129, 0.14)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  // 飄逸墨綠翠竹劍袍下擺
  const robe = ctx.createLinearGradient(256, 165, 256, 466);
  robe.addColorStop(0, '#ecfdf5');
  robe.addColorStop(0.28, '#10b981');
  robe.addColorStop(0.68, '#065f46');
  robe.addColorStop(1, '#022c22');
  ctx.fillStyle = robe;
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(208, 178);
  ctx.lineTo(304, 178);
  ctx.bezierCurveTo(356, 268, 398, 368, 412, 444);
  ctx.quadraticCurveTo(256, 476, 108, 444);
  ctx.bezierCurveTo(132, 360, 168, 264, 208, 178);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 金線竹葉滾邊與深墨腰帶
  ctx.fillStyle = '#14532d';
  ctx.fillRect(196, 256, 120, 26);
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 3;
  ctx.strokeRect(196, 256, 120, 26);

  // 飛舞寬袖
  ctx.fillStyle = '#047857';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(208, 186);
  ctx.quadraticCurveTo(116, 212, 92, 294);
  ctx.quadraticCurveTo(154, 298, 206, 246);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 寒玉竹葉長劍（斜揮右前方）
  ctx.save();
  ctx.translate(328, 256);
  ctx.rotate(0.55);
  ctx.shadowColor = '#6ee7b7';
  ctx.shadowBlur = 18;
  const blade = ctx.createLinearGradient(-12, -210, 12, 20);
  blade.addColorStop(0, '#ecfdf5');
  blade.addColorStop(0.5, '#34d399');
  blade.addColorStop(1, '#065f46');
  ctx.fillStyle = blade;
  ctx.strokeStyle = '#022c22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -218);
  ctx.quadraticCurveTo(18, -140, 10, 0);
  ctx.lineTo(-10, 0);
  ctx.quadraticCurveTo(-14, -140, 0, -218);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5d882';
  ctx.fillRect(-20, -4, 40, 10);
  ctx.fillStyle = '#3b2412';
  ctx.fillRect(-6, 6, 12, 34);
  ctx.restore();

  // 寬大竹編俠客斗笠（半遮幽暗面龐與雙眸金芒）
  const hat = ctx.createLinearGradient(256, 66, 256, 186);
  hat.addColorStop(0, '#fef3c7');
  hat.addColorStop(0.5, '#d97706');
  hat.addColorStop(1, '#78350f');
  ctx.fillStyle = hat;
  ctx.strokeStyle = '#291507';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 64);
  ctx.quadraticCurveTo(366, 124, 428, 174);
  ctx.quadraticCurveTo(256, 206, 84, 174);
  ctx.quadraticCurveTo(146, 124, 256, 64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 斗笠下幽影與發光金瞳
  ctx.fillStyle = '#062019';
  ctx.beginPath();
  ctx.ellipse(256, 186, 56, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(222, 184);
  ctx.lineTo(246, 180);
  ctx.lineTo(234, 192);
  ctx.closePath();
  ctx.moveTo(290, 184);
  ctx.lineTo(266, 180);
  ctx.lineTo(278, 192);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 飄飛翡翠竹葉刀氣
  const leaves = [
    { x: 102, y: 126, r: -0.5 },
    { x: 416, y: 128, r: 0.45 },
    { x: 96, y: 368, r: -0.9 },
    { x: 422, y: 332, r: 0.8 },
  ];
  leaves.forEach((l) => {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.r);
    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(14, 0, 0, 24);
    ctx.quadraticCurveTo(-14, 0, 0, -24);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
}

/* ==================== 5. 琢水玄蛟王（盤空翡翠金角神龍 Boss） ==================== */
function drawCentralDragon512(ctx: CanvasRenderingContext2D) {
  // 仙氣青金法陣與水霧背光
  const aura = ctx.createRadialGradient(256, 250, 30, 256, 250, 232);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.38)');
  aura.addColorStop(0.55, 'rgba(20, 184, 166, 0.2)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  drawCelestialHalo(ctx, 256, 212, 138, 'rgba(245, 216, 130, 0.72)', '#38bdf8');

  // 盤旋青玉龍軀（S 形騰躍）
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const drawBodyStroke = (width: number, style: string | CanvasGradient) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(118, 412);
    ctx.bezierCurveTo(64, 336, 168, 294, 248, 338);
    ctx.bezierCurveTo(356, 396, 434, 300, 376, 210);
    ctx.bezierCurveTo(334, 146, 224, 174, 218, 228);
    ctx.stroke();
  };
  drawBodyStroke(76, '#082f49');
  const scaleGrad = ctx.createLinearGradient(80, 140, 420, 420);
  scaleGrad.addColorStop(0, '#5eead4');
  scaleGrad.addColorStop(0.45, '#0d9488');
  scaleGrad.addColorStop(0.8, '#0369a1');
  scaleGrad.addColorStop(1, '#1e3a8a');
  drawBodyStroke(64, scaleGrad);
  // 鎏金龍腹紋
  drawBodyStroke(22, 'rgba(254, 240, 138, 0.52)');
  ctx.restore();

  // 龍脊銀白流雲鬣毛與背鰭
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI * 1.4;
    const fx = 248 + Math.cos(a) * 124;
    const fy = 266 + Math.sin(a) * 86;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + 22, fy - 26, fx + 36, fy - 12);
    ctx.stroke();
  }

  // 威嚴東方神蛟龍首（位於上方偏右，俯視敵陣）
  ctx.save();
  ctx.translate(226, 178);
  // 分岔鎏金鹿形龍角
  const drawAntler = (dir: number) => {
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 26, -34);
    ctx.quadraticCurveTo(dir * 66, -78, dir * 82, -124);
    ctx.moveTo(dir * 54, -74);
    ctx.lineTo(dir * 96, -86);
    ctx.moveTo(dir * 66, -98);
    ctx.lineTo(dir * 42, -126);
    ctx.stroke();
  };
  drawAntler(-1);
  drawAntler(1);

  // 龍首臉頰與下顎
  const headG = ctx.createLinearGradient(-50, -54, 80, 56);
  headG.addColorStop(0, '#99f6e4');
  headG.addColorStop(0.5, '#0f766e');
  headG.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = headG;
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-48, -32);
  ctx.quadraticCurveTo(10, -68, 72, -18);
  ctx.lineTo(104, 14);
  ctx.quadraticCurveTo(88, 44, 34, 42);
  ctx.quadraticCurveTo(-24, 52, -56, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 飄揚銀白長龍鬚
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(84, 10);
  ctx.bezierCurveTo(148, -14, 174, 48, 214, 24);
  ctx.moveTo(74, 24);
  ctx.bezierCurveTo(132, 62, 162, 98, 206, 74);
  ctx.stroke();

  // 燃燒金炎龍眸
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.lineTo(52, -22);
  ctx.lineTo(42, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 龍爪捧起之璀璨玄水夜明珠
  ctx.save();
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 30;
  const pearl = ctx.createRadialGradient(346, 304, 4, 354, 312, 34);
  pearl.addColorStop(0, '#ffffff');
  pearl.addColorStop(0.45, '#a5f3fc');
  pearl.addColorStop(0.85, '#0284c7');
  pearl.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = pearl;
  ctx.beginPath();
  ctx.arc(354, 312, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawSparkle(ctx, 118, 128, 16, '#fef08a');
  drawSparkle(ctx, 412, 140, 18, '#a5f3fc');
  drawSparkle(ctx, 354, 312, 22, '#ffffff');
}

/* ==================== 6. 丹水鎮關大將（雙翎鎏金方天畫戟統帥 Boss） ==================== */
function drawGatekeeper512(ctx: CanvasRenderingContext2D) {
  const aura = ctx.createRadialGradient(256, 250, 30, 256, 250, 226);
  aura.addColorStop(0, 'rgba(245, 216, 130, 0.34)');
  aura.addColorStop(0.55, 'rgba(37, 99, 235, 0.16)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  // 背後翻騰緋紅金邊將軍披風
  const cape = ctx.createLinearGradient(70, 140, 440, 440);
  cape.addColorStop(0, '#b91c1c');
  cape.addColorStop(0.55, '#7f1d1d');
  cape.addColorStop(1, '#3b0707');
  ctx.fillStyle = cape;
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(192, 162);
  ctx.quadraticCurveTo(82, 212, 54, 396);
  ctx.quadraticCurveTo(160, 424, 248, 398);
  ctx.quadraticCurveTo(356, 434, 452, 386);
  ctx.quadraticCurveTo(418, 226, 322, 162);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 長柄鎏金方天畫戟（斜貫全幅）
  ctx.save();
  ctx.strokeStyle = '#5c3a1e';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(106, 452);
  ctx.lineTo(404, 114);
  ctx.stroke();
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 戟尖與雙月牙刃
  ctx.translate(404, 114);
  ctx.rotate(0.72);
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 18;
  const steel = ctx.createLinearGradient(-34, -84, 34, 40);
  steel.addColorStop(0, '#ffffff');
  steel.addColorStop(0.5, '#cbd5e1');
  steel.addColorStop(1, '#475569');
  ctx.fillStyle = steel;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.lineTo(14, -22);
  ctx.lineTo(0, 10);
  ctx.lineTo(-14, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // 左右月牙刃
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(dir * 8, -28);
    ctx.quadraticCurveTo(dir * 54, -46, dir * 48, 22);
    ctx.quadraticCurveTo(dir * 26, 4, dir * 8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  // 朱紅戟纓
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(0, 14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 雙腿玄鐵戰靴
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(172, 342, 58, 124, 14);
  ctx.roundRect(284, 342, 58, 124, 14);
  ctx.fill();
  ctx.stroke();

  // 寶藍與鎏金魚鱗重甲身軀
  const bodyG = ctx.createLinearGradient(170, 156, 344, 368);
  bodyG.addColorStop(0, '#fef08a');
  bodyG.addColorStop(0.28, '#d97706');
  bodyG.addColorStop(0.62, '#1e3a8a');
  bodyG.addColorStop(1, '#0f172a');
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = '#171717';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(176, 166);
  ctx.lineTo(336, 166);
  ctx.lineTo(364, 364);
  ctx.lineTo(148, 364);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 雙肩龍首金鎧
  [-1, 1].forEach((dir) => {
    const sx = 256 + dir * 92;
    const g = ctx.createRadialGradient(sx, 178, 8, sx, 186, 56);
    g.addColorStop(0, '#fef9c3');
    g.addColorStop(0.55, '#d97706');
    g.addColorStop(1, '#78350f');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#291507';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(sx, 188, 54, 38, dir * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 俊朗英武將軍臉龐與鎏金頭盔
  ctx.fillStyle = '#f7d7be';
  ctx.strokeStyle = '#4a2511';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(256, 134, 38, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 鳳翅金盔與修長雙雉尾翎！
  const helm = ctx.createLinearGradient(204, 62, 308, 140);
  helm.addColorStop(0, '#fef08a');
  helm.addColorStop(0.5, '#d97706');
  helm.addColorStop(1, '#78350f');
  ctx.fillStyle = helm;
  ctx.strokeStyle = '#291507';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 114, 46, Math.PI, 0);
  ctx.lineTo(304, 134);
  ctx.quadraticCurveTo(256, 112, 208, 134);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 雙雉尾翎羽（極具戲曲古風霸氣！）
  [-1, 1].forEach((dir) => {
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 + dir * 14, 72);
    ctx.bezierCurveTo(256 + dir * 82, 16, 256 + dir * 158, 42, 256 + dir * 194, 128);
    ctx.stroke();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // 炯炯英眸
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(240, 134, 6, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(272, 134, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(238, 132, 3, 3);
  ctx.fillRect(270, 132, 3, 3);

  drawSparkle(ctx, 404, 102, 18, '#fef08a');
  drawSparkle(ctx, 118, 146, 12, '#93c5fd');
}

/* ==================== 7. 九幽幻象魔尊（最終大魔王：俊美魔皇浮空神環） ==================== */
function drawDemonLord512(ctx: CanvasRenderingContext2D) {
  // 九幽暗紫金輝結界背光
  const aura = ctx.createRadialGradient(256, 232, 24, 256, 232, 242);
  aura.addColorStop(0, 'rgba(192, 132, 252, 0.46)');
  aura.addColorStop(0.45, 'rgba(126, 34, 206, 0.26)');
  aura.addColorStop(0.8, 'rgba(234, 179, 8, 0.12)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 512);

  // 背後懸浮鎏金九幽神環
  drawCelestialHalo(ctx, 256, 182, 146, 'rgba(245, 216, 130, 0.88)', '#c084fc');

  // 飛舞九幽幻紫絲綢仙帶
  ctx.save();
  const silk = ctx.createLinearGradient(40, 120, 472, 420);
  silk.addColorStop(0, 'rgba(168, 85, 247, 0.92)');
  silk.addColorStop(0.5, 'rgba(245, 216, 130, 0.85)');
  silk.addColorStop(1, 'rgba(88, 28, 135, 0.92)');
  ctx.strokeStyle = silk;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#a855f7';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(64, 326);
  ctx.bezierCurveTo(38, 198, 152, 132, 256, 196);
  ctx.bezierCurveTo(368, 260, 466, 184, 444, 336);
  ctx.stroke();
  ctx.restore();

  // 飄逸銀紫長髮（如瀑傾瀉）
  const hairG = ctx.createLinearGradient(256, 74, 256, 368);
  hairG.addColorStop(0, '#f5f3ff');
  hairG.addColorStop(0.45, '#c4b5fd');
  hairG.addColorStop(1, '#4c1d95');
  ctx.fillStyle = hairG;
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(214, 114);
  ctx.bezierCurveTo(148, 162, 126, 266, 146, 356);
  ctx.lineTo(366, 356);
  ctx.bezierCurveTo(386, 266, 364, 162, 298, 114);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 帝王玄紫金繡廣袖天魔長袍（浮空下擺）
  const robe = ctx.createLinearGradient(256, 164, 256, 478);
  robe.addColorStop(0, '#3b0764');
  robe.addColorStop(0.35, '#1e1b4b');
  robe.addColorStop(0.75, '#090714');
  robe.addColorStop(1, '#581c87');
  ctx.fillStyle = robe;
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(198, 168);
  ctx.lineTo(314, 168);
  ctx.bezierCurveTo(378, 254, 422, 362, 434, 456);
  ctx.quadraticCurveTo(340, 488, 256, 446);
  ctx.quadraticCurveTo(172, 488, 78, 456);
  ctx.bezierCurveTo(90, 362, 134, 254, 198, 168);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 胸前交領鎏金帝紋與血玉腰帶
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(212, 174);
  ctx.lineTo(256, 248);
  ctx.lineTo(300, 174);
  ctx.stroke();
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(200, 262, 112, 22);
  ctx.strokeRect(200, 262, 112, 22);

  // 俊美冷峻蒼白魔皇面容
  ctx.fillStyle = '#f3e8ff';
  ctx.strokeStyle = '#3b0764';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(256, 132, 36, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 黑曜石鎏金雙角魔皇冠
  ctx.fillStyle = '#1e1b4b';
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(218, 102);
  ctx.quadraticCurveTo(180, 56, 194, 22);
  ctx.quadraticCurveTo(218, 58, 236, 86);
  ctx.lineTo(256, 54);
  ctx.lineTo(276, 86);
  ctx.quadraticCurveTo(294, 58, 318, 22);
  ctx.quadraticCurveTo(332, 56, 294, 102);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 懾人心魄之紫金妖瞳與眉間魔印
  ctx.save();
  ctx.shadowColor = '#f5d882';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(240, 134, 8, 4.5, 0.12, 0, Math.PI * 2);
  ctx.ellipse(272, 134, 8, 4.5, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.moveTo(256, 108);
  ctx.lineTo(262, 120);
  ctx.lineTo(256, 128);
  ctx.lineTo(250, 120);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 掌心凝聚九幽幻象魔炎球（右前方）
  ctx.save();
  ctx.shadowColor = '#c084fc';
  ctx.shadowBlur = 32;
  const orb = ctx.createRadialGradient(382, 244, 6, 382, 244, 42);
  orb.addColorStop(0, '#ffffff');
  orb.addColorStop(0.35, '#fef08a');
  orb.addColorStop(0.7, '#a855f7');
  orb.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(382, 244, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawSparkle(ctx, 382, 244, 24, '#ffffff');
  drawSparkle(ctx, 122, 132, 16, '#fde047');
  drawSparkle(ctx, 408, 152, 14, '#e9d5ff');
  drawSparkle(ctx, 142, 412, 14, '#c084fc');
}

/* ==================== 備援：熾嵌鐵甲魁（僅在原畫尚未載入前短暫使用） ==================== */
function drawSouthBossFallback512(ctx: CanvasRenderingContext2D) {
  drawGatekeeper512(ctx);
}

const enemyCache: Partial<Record<EnemySpriteKey, HTMLCanvasElement>> = {};

export function getPainterlyEnemy512(spriteKey: EnemySpriteKey): HTMLCanvasElement {
  const cached = enemyCache[spriteKey];
  if (cached) return cached;

  const [c, ctx] = make512();
  switch (spriteKey) {
    case 'slime':
      drawSlime512(ctx);
      break;
    case 'boar':
      drawBoar512(ctx);
      break;
    case 'lantern':
      drawLantern512(ctx);
      break;
    case 'bamboo':
      drawBamboo512(ctx);
      break;
    case 'boss_south':
      drawSouthBossFallback512(ctx);
      break;
    case 'boss_central':
      drawCentralDragon512(ctx);
      break;
    case 'boss_gatekeeper':
      drawGatekeeper512(ctx);
      break;
    case 'boss_demon_lord':
      drawDemonLord512(ctx);
      break;
  }

  enemyCache[spriteKey] = c;
  return c;
}
