import type { Direction, EnemySpriteKey, HeroId, TileType } from '../types/game';
import { getPainterlyEnemy512 } from './hdEnemies';
import {
  getHdEnemySprite,
  getHdHeroPortrait,
  getHdHeroSprite,
  getHdSpiritSprite,
  subscribeHdAssetsReady,
} from './hdImageLoader';
import {
  buildHdAncientTownTile,
  buildHdBambooForestTile,
  buildHdCoastTile,
  buildHdGateLockedTile,
  buildHdHeroMapSprite,
  buildHdInkMountainTile,
  buildHdOceanTile,
  buildHdPlainsTile,
  buildHdSailboatSprite,
  buildHdStoneRoadTile,
} from './hdTiles';

export { subscribeHdAssetsReady };

export const PIXEL_GRID = 256;
export const TILE_SIZE = 144; // 世界地圖放大 3 倍（單格 144px，由 256x256 超高精細青綠山水畫布超取樣呈現）

function makeHdCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

/* ============================================================================
 * 1080p 古風唯美三位主角 256x256 精緻工筆立繪
 * ========================================================================== */

function drawShenBoYangHd(ctx: CanvasRenderingContext2D, frame: number) {
  const bob = frame % 2 === 1 ? -4 : 0;
  const ribbonShift = frame % 2 === 1 ? 6 : -3;

  // 背後柔和青玉仙氣暈光
  const aura = ctx.createRadialGradient(132, 128 + bob, 16, 132, 128 + bob, 112);
  aura.addColorStop(0, 'rgba(130, 224, 210, 0.24)');
  aura.addColorStop(1, 'rgba(130, 224, 210, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 256, 256);

  // 飄逸束髮墨青緞帶（隨風翻飛）
  ctx.save();
  ctx.strokeStyle = '#3b7378';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(156, 62 + bob);
  ctx.bezierCurveTo(196, 56 + bob, 216, 84 + bob + ribbonShift, 232, 110 + bob + ribbonShift);
  ctx.stroke();
  ctx.strokeStyle = '#e8c45a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 手持寒光「青鋒古劍」（斜指左上方迎敵）
  ctx.save();
  ctx.translate(102, 146 + bob);
  ctx.rotate(-0.78);
  // 劍氣光暈
  const swordGlow = ctx.createLinearGradient(0, -110, 0, 20);
  swordGlow.addColorStop(0, 'rgba(125, 245, 225, 0.7)');
  swordGlow.addColorStop(1, 'rgba(125, 245, 225, 0)');
  ctx.strokeStyle = swordGlow;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -108);
  ctx.stroke();

  // 劍身（雙面寒光漸層）
  const blade = ctx.createLinearGradient(-7, 0, 7, 0);
  blade.addColorStop(0, '#9fc5d1');
  blade.addColorStop(0.5, '#f4fcfc');
  blade.addColorStop(1, '#6893a3');
  ctx.fillStyle = blade;
  ctx.strokeStyle = '#1e353d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -114);
  ctx.lineTo(7, -92);
  ctx.lineTo(5, 0);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-7, -92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 鎏金雲紋劍格與朱紅劍穗
  ctx.fillStyle = '#e5be53';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a2b18';
  ctx.fillRect(-3.5, 6, 7, 22);
  ctx.fillStyle = '#c4272b';
  ctx.beginPath();
  ctx.arc(0, 31, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 下擺飄逸墨青漢服長袍
  const lowerRobe = ctx.createLinearGradient(132, 140 + bob, 132, 242);
  lowerRobe.addColorStop(0, '#eef4ee');
  lowerRobe.addColorStop(0.32, '#3a6f75');
  lowerRobe.addColorStop(1, '#183438');
  ctx.fillStyle = lowerRobe;
  ctx.strokeStyle = '#162426';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(100, 140 + bob);
  ctx.lineTo(164, 140 + bob);
  ctx.bezierCurveTo(176, 178 + bob, 188, 212, 194, 236);
  ctx.quadraticCurveTo(132, 246, 74, 236);
  ctx.bezierCurveTo(84, 208, 92, 178 + bob, 100, 140 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 漢服金邊雲紋滾邊
  ctx.strokeStyle = '#e5c15d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(82, 228);
  ctx.quadraticCurveTo(132, 237, 186, 228);
  ctx.stroke();

  // 飄逸月白寬袖與交領上衣
  const upperRobe = ctx.createLinearGradient(96, 108 + bob, 174, 166 + bob);
  upperRobe.addColorStop(0, '#fcfaf2');
  upperRobe.addColorStop(0.65, '#e1eae5');
  upperRobe.addColorStop(1, '#3b6d73');
  ctx.fillStyle = upperRobe;
  ctx.beginPath();
  ctx.moveTo(110, 108 + bob);
  ctx.lineTo(158, 108 + bob);
  ctx.bezierCurveTo(182, 120 + bob, 192, 148 + bob, 182, 174 + bob + ribbonShift * 0.4);
  ctx.quadraticCurveTo(166, 170 + bob, 158, 156 + bob);
  ctx.lineTo(104, 156 + bob);
  ctx.quadraticCurveTo(86, 166 + bob, 72, 156 + bob);
  ctx.bezierCurveTo(78, 134 + bob, 92, 118 + bob, 110, 108 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d3033';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 交領墨青領緣
  ctx.strokeStyle = '#244d52';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(114, 108 + bob);
  ctx.lineTo(138, 142 + bob);
  ctx.moveTo(152, 108 + bob);
  ctx.lineTo(126, 144 + bob);
  ctx.stroke();

  // 朱紅織金腰帶與長流蘇
  ctx.fillStyle = '#b52429';
  ctx.fillRect(102, 144 + bob, 60, 13);
  ctx.strokeStyle = '#f0cc69';
  ctx.lineWidth = 2;
  ctx.strokeRect(102, 144 + bob, 60, 13);
  ctx.fillStyle = '#f0cc69';
  ctx.beginPath();
  ctx.arc(132, 150 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c4272b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(132, 156 + bob);
  ctx.quadraticCurveTo(128 + ribbonShift * 0.5, 186 + bob, 124 + ribbonShift, 212);
  ctx.stroke();

  // 唯美古風白髮與捲曲金羊角
  // 後腦長白髮
  const hairGrad = ctx.createLinearGradient(132, 34 + bob, 132, 120 + bob);
  hairGrad.addColorStop(0, '#ffffff');
  hairGrad.addColorStop(0.7, '#ece6d8');
  hairGrad.addColorStop(1, '#cfc6b6');
  ctx.fillStyle = hairGrad;
  ctx.strokeStyle = '#332820';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(134, 72 + bob, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 精緻彎曲琥珀金羊角
  const drawHorn = (side: -1 | 1) => {
    const hg = ctx.createLinearGradient(134, 24 + bob, 134 + side * 52, 66 + bob);
    hg.addColorStop(0, '#fae091');
    hg.addColorStop(0.5, '#d49a3a');
    hg.addColorStop(1, '#8c5b19');
    ctx.strokeStyle = '#3d250c';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(134 + side * 24, 44 + bob);
    ctx.bezierCurveTo(
      134 + side * 54,
      20 + bob,
      134 + side * 66,
      54 + bob,
      134 + side * 44,
      68 + bob
    );
    ctx.stroke();

    ctx.strokeStyle = hg;
    ctx.lineWidth = 9.5;
    ctx.stroke();
  };
  drawHorn(-1);
  drawHorn(1);

  // 玉冠束髮
  ctx.fillStyle = '#34696e';
  ctx.strokeStyle = '#e8c45a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(121, 22 + bob, 26, 16, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(108, 30 + bob);
  ctx.lineTo(160, 30 + bob);
  ctx.stroke();

  // 俊雅臉龐（微側向左上方迎敵）
  const face = ctx.createRadialGradient(124, 76 + bob, 6, 128, 80 + bob, 32);
  face.addColorStop(0, '#fff2e2');
  face.addColorStop(1, '#f5d2b3');
  ctx.fillStyle = face;
  ctx.strokeStyle = '#4f3525';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, 66 + bob);
  ctx.quadraticCurveTo(100, 98 + bob, 124, 108 + bob);
  ctx.quadraticCurveTo(154, 102 + bob, 158, 72 + bob);
  ctx.quadraticCurveTo(156, 48 + bob, 128, 48 + bob);
  ctx.quadraticCurveTo(104, 50 + bob, 102, 66 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 飄逸白色前髮瀏海
  ctx.fillStyle = '#faf6ed';
  ctx.beginPath();
  ctx.moveTo(96, 68 + bob);
  ctx.quadraticCurveTo(114, 42 + bob, 146, 44 + bob);
  ctx.quadraticCurveTo(168, 56 + bob, 166, 82 + bob);
  ctx.quadraticCurveTo(154, 62 + bob, 144, 74 + bob);
  ctx.quadraticCurveTo(136, 56 + bob, 124, 72 + bob);
  ctx.quadraticCurveTo(114, 56 + bob, 96, 68 + bob);
  ctx.closePath();
  ctx.fill();

  // 唯美古風劍俠雙眸（清澈墨玉瞳＋高光）
  const drawEye = (ex: number, ey: number, r: number) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, r * 1.35, r * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a42';
    ctx.beginPath();
    ctx.arc(ex - 1, ey, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ad6c0';
    ctx.beginPath();
    ctx.arc(ex - 1, ey + 1.5, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.5, ey - 2, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    // 細長古風上眼線與劍眉
    ctx.strokeStyle = '#241a16';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ex - r * 1.5, ey - r * 0.4);
    ctx.quadraticCurveTo(ex, ey - r * 1.2, ex + r * 1.5, ey - r * 0.3);
    ctx.stroke();
  };
  drawEye(113, 80 + bob, 5.2);
  drawEye(138, 80 + bob, 5.4);

  // 淡淡桃暈與從容微笑
  ctx.fillStyle = 'rgba(240, 134, 134, 0.28)';
  ctx.beginPath();
  ctx.ellipse(108, 89 + bob, 6, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(142, 89 + bob, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#995c48';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 96 + bob);
  ctx.quadraticCurveTo(125, 100 + bob, 130, 95 + bob);
  ctx.stroke();
}

function drawXiongBaTianHd(ctx: CanvasRenderingContext2D, frame: number) {
  const bob = frame % 2 === 1 ? -3 : 0;
  const cloakWave = frame % 2 === 1 ? 8 : 0;

  // 霸氣朱紅戰袍大披風
  const cloak = ctx.createLinearGradient(130, 86 + bob, 230, 232);
  cloak.addColorStop(0, '#a61c21');
  cloak.addColorStop(1, '#4a0d11');
  ctx.fillStyle = cloak;
  ctx.strokeStyle = '#1f0809';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(116, 94 + bob);
  ctx.bezierCurveTo(192, 96 + bob, 224 + cloakWave, 152, 234 + cloakWave, 226);
  ctx.quadraticCurveTo(174, 240, 128, 224);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 手持「盤古開山巨斧」（斜舉於左側）
  ctx.save();
  ctx.translate(78, 146 + bob);
  ctx.rotate(-0.42);
  ctx.fillStyle = '#5c361b';
  ctx.strokeStyle = '#1f1108';
  ctx.lineWidth = 2.5;
  ctx.fillRect(-5, -108, 10, 178);
  ctx.strokeRect(-5, -108, 10, 178);

  // 巨型玄鐵月牙斧刃
  const axeGrad = ctx.createLinearGradient(-52, -96, 20, -48);
  axeGrad.addColorStop(0, '#eef4f7');
  axeGrad.addColorStop(0.35, '#8e9ea8');
  axeGrad.addColorStop(1, '#313c45');
  ctx.fillStyle = axeGrad;
  ctx.beginPath();
  ctx.moveTo(-4, -96);
  ctx.bezierCurveTo(-48, -112, -56, -42, -4, -50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // 金鑲斧背
  ctx.fillStyle = '#e5be53';
  ctx.beginPath();
  ctx.roundRect(-8, -86, 22, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 魁梧黑熊武聖軀幹與胸前「雪白 V 形月紋」
  const body = ctx.createLinearGradient(132, 92 + bob, 132, 236);
  body.addColorStop(0, '#3d3438');
  body.addColorStop(0.5, '#241e21');
  body.addColorStop(1, '#141113');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#120d0e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(86, 114 + bob);
  ctx.quadraticCurveTo(136, 94 + bob, 186, 114 + bob);
  ctx.lineTo(192, 228);
  ctx.quadraticCurveTo(136, 244, 80, 228);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 台灣黑熊招牌雪白 V 字月紋
  ctx.strokeStyle = '#f8f2e4';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(106, 126 + bob);
  ctx.lineTo(134, 154 + bob);
  ctx.lineTo(162, 126 + bob);
  ctx.stroke();

  // 鎏金獸面護肩與古銅戰甲腰帶
  for (const sx of [92, 178]) {
    const pg = ctx.createLinearGradient(sx - 20, 96 + bob, sx + 20, 132 + bob);
    pg.addColorStop(0, '#fae08c');
    pg.addColorStop(0.55, '#b8832c');
    pg.addColorStop(1, '#634112');
    ctx.fillStyle = pg;
    ctx.strokeStyle = '#291808';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(sx, 114 + bob, 26, 18, sx < 130 ? -0.3 : 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#a82226';
  ctx.fillRect(84, 168 + bob, 104, 18);
  ctx.strokeStyle = '#f0cc69';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(84, 168 + bob, 104, 18);
  ctx.fillStyle = '#f0cc69';
  ctx.beginPath();
  ctx.arc(136, 177 + bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 威武黑熊頭顱＋圓耳＋武人朱紅抹額頭巾
  ctx.fillStyle = '#2b2427';
  ctx.strokeStyle = '#120e10';
  ctx.lineWidth = 3;
  // 雙耳
  ctx.beginPath();
  ctx.arc(100, 46 + bob, 15, 0, Math.PI * 2);
  ctx.arc(166, 46 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // 頭部
  ctx.beginPath();
  ctx.ellipse(133, 74 + bob, 38, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 朱紅頭巾與飄帶
  ctx.fillStyle = '#c4262b';
  ctx.fillRect(96, 54 + bob, 74, 11);
  ctx.fillStyle = '#f5d882';
  ctx.beginPath();
  ctx.arc(132, 59 + bob, 5, 0, Math.PI * 2);
  ctx.fill();

  // 吻部與豪邁微笑
  ctx.fillStyle = '#63534d';
  ctx.beginPath();
  ctx.ellipse(128, 86 + bob, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141010';
  ctx.beginPath();
  ctx.ellipse(126, 80 + bob, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 炯炯金眸與英氣濃眉
  for (const ex of [115, 144]) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(ex, 72 + bob, 5.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1208';
    ctx.beginPath();
    ctx.arc(ex - 1, 72 + bob, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2, 70.5 + bob, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawQingYuLingHd(ctx: CanvasRenderingContext2D, frame: number) {
  const bob = frame % 2 === 1 ? -4 : 0;
  const silkShift = frame % 2 === 1 ? 9 : -4;

  // 仙氣藍白柔光
  const aura = ctx.createRadialGradient(132, 126 + bob, 18, 132, 126 + bob, 116);
  aura.addColorStop(0, 'rgba(110, 210, 255, 0.28)');
  aura.addColorStop(1, 'rgba(110, 210, 255, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 256, 256);

  // 飛舞雪白仙女披帛（象徵台灣藍鵲修長白尾羽！）
  ctx.save();
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.9)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(106, 114 + bob);
  ctx.bezierCurveTo(64, 72 + bob - silkShift, 198, 56 + bob + silkShift, 226, 138 + bob);
  ctx.bezierCurveTo(238, 176, 198, 212 + silkShift, 178, 232);
  ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // 飄逸寶藍漸層天青長裙
  const dress = ctx.createLinearGradient(132, 114 + bob, 132, 242);
  dress.addColorStop(0, '#eef7fc');
  dress.addColorStop(0.28, '#3f95d6');
  dress.addColorStop(0.68, '#1e5791');
  dress.addColorStop(1, '#12315c');
  ctx.fillStyle = dress;
  ctx.strokeStyle = '#122238';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(108, 116 + bob);
  ctx.lineTo(156, 116 + bob);
  ctx.bezierCurveTo(174, 166 + bob, 188, 206, 198, 238);
  ctx.quadraticCurveTo(132, 248, 68, 238);
  ctx.bezierCurveTo(84, 204, 96, 166 + bob, 108, 116 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 仙裙金絲白羽內擺
  ctx.fillStyle = 'rgba(240, 250, 255, 0.85)';
  ctx.beginPath();
  ctx.moveTo(120, 146 + bob);
  ctx.lineTo(144, 146 + bob);
  ctx.lineTo(154, 238);
  ctx.quadraticCurveTo(132, 244, 110, 238);
  ctx.closePath();
  ctx.fill();

  // 丹紅細腰帶＋碧玉環佩
  ctx.fillStyle = '#c83e4d';
  ctx.fillRect(108, 138 + bob, 48, 10);
  ctx.fillStyle = '#4ad6b8';
  ctx.beginPath();
  ctx.arc(132, 143 + bob, 5, 0, Math.PI * 2);
  ctx.fill();

  // 手持綻放靈光的「九天藍鵲碧玉羽扇」
  ctx.save();
  ctx.translate(82, 136 + bob);
  ctx.rotate(-0.45);
  const fanGlow = ctx.createRadialGradient(0, -18, 4, 0, -18, 46);
  fanGlow.addColorStop(0, 'rgba(94, 234, 212, 0.72)');
  fanGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = fanGlow;
  ctx.beginPath();
  ctx.arc(0, -18, 46, 0, Math.PI * 2);
  ctx.fill();

  const fanGrad = ctx.createLinearGradient(0, -42, 0, 8);
  fanGrad.addColorStop(0, '#eef9ff');
  fanGrad.addColorStop(0.5, '#38bdf8');
  fanGrad.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = fanGrad;
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.arc(0, 6, 44, -Math.PI * 0.88, -Math.PI * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 烏藍飛仙長髮＋雙雲髻＋金步搖鳳釵
  ctx.fillStyle = '#18213a';
  ctx.strokeStyle = '#0d1324';
  ctx.lineWidth = 2.4;
  // 披肩青絲
  ctx.beginPath();
  ctx.moveTo(96, 68 + bob);
  ctx.bezierCurveTo(84, 114 + bob, 92, 152 + bob, 104, 178 + bob);
  ctx.lineTo(164, 178 + bob);
  ctx.bezierCurveTo(176, 148 + bob, 178, 108 + bob, 168, 66 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 飛仙雙雲髻
  ctx.beginPath();
  ctx.arc(110, 38 + bob, 14, 0, Math.PI * 2);
  ctx.arc(154, 38 + bob, 14, 0, Math.PI * 2);
  ctx.arc(132, 62 + bob, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 鎏金鳳釵步搖
  ctx.strokeStyle = '#f5d882';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(104, 28 + bob);
  ctx.lineTo(162, 42 + bob);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(132, 33 + bob, 6, 0, Math.PI * 2);
  ctx.fill();

  // 玉顏瓜子臉
  const face = ctx.createRadialGradient(128, 72 + bob, 6, 130, 76 + bob, 30);
  face.addColorStop(0, '#fff5ea');
  face.addColorStop(1, '#f8d7be');
  ctx.fillStyle = face;
  ctx.strokeStyle = '#5c3c2e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(106, 66 + bob);
  ctx.quadraticCurveTo(106, 98 + bob, 130, 106 + bob);
  ctx.quadraticCurveTo(156, 98 + bob, 156, 66 + bob);
  ctx.quadraticCurveTo(154, 48 + bob, 131, 48 + bob);
  ctx.quadraticCurveTo(108, 48 + bob, 106, 66 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 唯美古風瀏海
  ctx.fillStyle = '#1b2645';
  ctx.beginPath();
  ctx.moveTo(102, 66 + bob);
  ctx.quadraticCurveTo(118, 42 + bob, 146, 44 + bob);
  ctx.quadraticCurveTo(162, 54 + bob, 160, 72 + bob);
  ctx.quadraticCurveTo(146, 56 + bob, 132, 68 + bob);
  ctx.quadraticCurveTo(120, 54 + bob, 102, 66 + bob);
  ctx.closePath();
  ctx.fill();

  // 澄澈星藍明眸與櫻唇
  for (const ex of [118, 142]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 78 + bob, 6.2, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e40af';
    ctx.beginPath();
    ctx.arc(ex - 0.8, 78 + bob, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(ex - 0.8, 79.5 + bob, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.2, 76.2 + bob, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#181826';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ex - 7, 75 + bob);
    ctx.quadraticCurveTo(ex, 71 + bob, ex + 7, 75 + bob);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(244, 140, 152, 0.35)';
  ctx.beginPath();
  ctx.ellipse(112, 86 + bob, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(148, 86 + bob, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d96674';
  ctx.beginPath();
  ctx.ellipse(130, 94 + bob, 3.8, 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function buildHeroBattleCanvas(heroId: HeroId, frame: number): HTMLCanvasElement {
  const [c, ctx] = makeHdCanvas(256);
  if (heroId === 'shenboyang') drawShenBoYangHd(ctx, frame);
  else if (heroId === 'xiongbati') drawXiongBaTianHd(ctx, frame);
  else drawQingYuLingHd(ctx, frame);
  return c;
}

/**
 * 160x160 唯美古風特寫頭像（直接取樣 256x256 精緻立繪上半身＋鎏金古畫圓框底色）
 */
function buildHeroPortraitCanvas(heroId: HeroId): HTMLCanvasElement {
  const [c, ctx] = makeHdCanvas(160);
  const bg = ctx.createRadialGradient(80, 74, 14, 80, 80, 86);
  if (heroId === 'shenboyang') {
    bg.addColorStop(0, '#2e595e');
    bg.addColorStop(1, '#121f24');
  } else if (heroId === 'xiongbati') {
    bg.addColorStop(0, '#5e2820');
    bg.addColorStop(1, '#1c0d0a');
  } else {
    bg.addColorStop(0, '#224c78');
    bg.addColorStop(1, '#0e192b');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 160, 160);

  const full = buildHeroBattleCanvas(heroId, 0);
  // 精準裁切頭像特寫區域
  ctx.drawImage(full, 62, 16, 138, 138, 4, 4, 152, 152);
  return c;
}

/* ============================================================================
 * 160x160 晶瑩守護精靈「凰潔小靈」HD 繪製
 * ========================================================================== */

function buildSpiritHdSprite(frame: number): HTMLCanvasElement {
  const [c, ctx] = makeHdCanvas(160);
  const flap = frame % 2 === 0 ? 0 : 12;

  // 碧玉仙靈光暈
  const glow = ctx.createRadialGradient(80, 80, 10, 80, 80, 74);
  glow.addColorStop(0, 'rgba(167, 243, 208, 0.72)');
  glow.addColorStop(0.5, 'rgba(103, 232, 249, 0.3)');
  glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 160, 160);

  // 半透明炫彩雙蝶翼
  for (const side of [-1, 1]) {
    const wg = ctx.createLinearGradient(80, 44, 80 + side * 66, 96);
    wg.addColorStop(0, 'rgba(240, 253, 250, 0.92)');
    wg.addColorStop(0.5, 'rgba(103, 232, 249, 0.72)');
    wg.addColorStop(1, 'rgba(74, 222, 128, 0.48)');
    ctx.fillStyle = wg;
    ctx.strokeStyle = '#cffafe';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(80, 74);
    ctx.bezierCurveTo(
      80 + side * 42,
      26 + flap,
      80 + side * 74,
      54 + flap,
      80 + side * 48,
      86
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(80, 82);
    ctx.bezierCurveTo(
      80 + side * 48,
      86,
      80 + side * 44,
      118 - flap * 0.5,
      80 + side * 14,
      104
    );
    ctx.closePath();
    ctx.fill();
  }

  // 翠綠荷葉仙裙
  const dress = ctx.createLinearGradient(80, 76, 80, 126);
  dress.addColorStop(0, '#bbf7d0');
  dress.addColorStop(1, '#16a34a');
  ctx.fillStyle = dress;
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(68, 82);
  ctx.lineTo(92, 82);
  ctx.quadraticCurveTo(104, 114, 96, 124);
  ctx.quadraticCurveTo(80, 130, 64, 124);
  ctx.quadraticCurveTo(56, 114, 68, 82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 玉白小臉＋碧玉髮絲＋金冠光環
  ctx.fillStyle = '#fff5e4';
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(80, 62, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 靈動翡翠雙眼
  for (const ex of [72, 88]) {
    ctx.fillStyle = '#0f2922';
    ctx.beginPath();
    ctx.arc(ex, 63, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.2, 61.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 頭頂金光靈環與星粉
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(80, 34, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  for (const [sx, sy] of [
    [44, 42],
    [118, 46],
    [54, 128],
    [110, 122],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

/* ============================================================================
 * 1080p 古風山海經／台灣志怪全怪物與四大關主 256x256 全面重繪
 * ========================================================================== */

function buildEnemyHdCanvas(spriteKey: EnemySpriteKey): HTMLCanvasElement {
  const [c, ctx] = makeHdCanvas(256);

  if (spriteKey === 'slime') {
    // 艾河水靈：澄澈青碧水墨精靈＋金蓮波紋
    const halo = ctx.createRadialGradient(128, 146, 20, 128, 146, 108);
    halo.addColorStop(0, 'rgba(103, 232, 249, 0.45)');
    halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 256, 256);

    const body = ctx.createRadialGradient(108, 114, 14, 128, 148, 96);
    body.addColorStop(0, '#e0fcf8');
    body.addColorStop(0.35, '#4ecdc4');
    body.addColorStop(0.8, '#1b6b7a');
    body.addColorStop(1, '#0e3642');
    ctx.fillStyle = body;
    ctx.strokeStyle = '#0c2730';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(128, 38);
    ctx.bezierCurveTo(182, 86, 214, 152, 200, 198);
    ctx.quadraticCurveTo(128, 224, 56, 198);
    ctx.bezierCurveTo(42, 152, 74, 86, 128, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 水光透亮高光與金色水靈眸
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(98, 116, 18, 34, 0.35, 0, Math.PI * 2);
    ctx.fill();

    for (const ex of [104, 152]) {
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(ex, 146, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#132a33';
      ctx.beginPath();
      ctx.arc(ex + 2, 146, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spriteKey === 'boar') {
    // 大夠山精：水墨狂鬃山豬妖＋象牙巨獠牙＋赤紅妖眼
    const smoke = ctx.createRadialGradient(128, 134, 24, 128, 134, 112);
    smoke.addColorStop(0, 'rgba(180, 83, 9, 0.3)');
    smoke.addColorStop(1, 'rgba(28, 14, 8, 0)');
    ctx.fillStyle = smoke;
    ctx.fillRect(0, 0, 256, 256);

    const body = ctx.createLinearGradient(60, 68, 200, 208);
    body.addColorStop(0, '#8f5932');
    body.addColorStop(0.55, '#593319');
    body.addColorStop(1, '#2b160a');
    ctx.fillStyle = body;
    ctx.strokeStyle = '#170b05';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(124, 142, 78, 56, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 火焰狀黑墨鬃毛
    ctx.fillStyle = '#26140c';
    ctx.beginPath();
    ctx.moveTo(76, 98);
    ctx.lineTo(94, 58);
    ctx.lineTo(118, 86);
    ctx.lineTo(140, 52);
    ctx.lineTo(160, 86);
    ctx.lineTo(182, 66);
    ctx.lineTo(186, 112);
    ctx.closePath();
    ctx.fill();

    // 吻部與彎曲雪白獠牙
    ctx.fillStyle = '#d4907e';
    ctx.beginPath();
    ctx.ellipse(192, 154, 26, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff9eb';
    ctx.beginPath();
    ctx.moveTo(176, 166);
    ctx.quadraticCurveTo(214, 152, 224, 112);
    ctx.quadraticCurveTo(204, 144, 166, 154);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 猩紅妖目
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(162, 128, 10, 6.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 強壯四蹄
    ctx.fillStyle = '#26140a';
    for (const lx of [76, 108, 152, 178]) {
      ctx.fillRect(lx, 186, 18, 36);
    }
  } else if (spriteKey === 'lantern') {
    // 熾嵌燈魅：華麗朱紅鎏金古宮燈精＋幽綠鬼火＋長紅流蘇
    const glow = ctx.createRadialGradient(128, 118, 18, 128, 118, 118);
    glow.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
    glow.addColorStop(0.6, 'rgba(94, 234, 212, 0.18)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);

    // 兩團漂浮幽綠妖火
    for (const fx of [48, 208]) {
      const fg = ctx.createRadialGradient(fx, 154, 4, fx, 154, 28);
      fg.addColorStop(0, '#ecfeff');
      fg.addColorStop(0.5, '#2dd4bf');
      fg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, 154, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // 紅絲長流蘇
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 5, 184);
      ctx.quadraticCurveTo(128 + i * 9, 212, 128 + i * 7, 240);
      ctx.stroke();
    }

    // 燈籠主體
    const lg = ctx.createRadialGradient(116, 108, 12, 128, 122, 74);
    lg.addColorStop(0, '#ff857a');
    lg.addColorStop(0.45, '#c81e24');
    lg.addColorStop(1, '#5e0c10');
    ctx.fillStyle = lg;
    ctx.strokeStyle = '#2b090a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(128, 120, 62, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 鎏金燈骨與頂底花冠
    ctx.strokeStyle = '#e8c15a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(128, 120, 32, 65, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d9b252';
    ctx.fillRect(98, 46, 60, 14);
    ctx.fillRect(102, 178, 52, 12);

    // 神秘發光金眸與詭笑
    for (const ex of [106, 150]) {
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(ex - 14, 114);
      ctx.quadraticCurveTo(ex, 102, ex + 14, 114);
      ctx.quadraticCurveTo(ex, 126, ex - 14, 114);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  } else if (spriteKey === 'bamboo') {
    // 南境竹葉妖：戴細編斗笠的翠竹劍靈
    // 竹葉斗篷
    const cloak = ctx.createLinearGradient(128, 92, 128, 236);
    cloak.addColorStop(0, '#4f9156');
    cloak.addColorStop(0.55, '#255432');
    cloak.addColorStop(1, '#112918');
    ctx.fillStyle = cloak;
    ctx.strokeStyle = '#0d1f12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(88, 114);
    ctx.lineTo(168, 114);
    ctx.lineTo(194, 228);
    ctx.quadraticCurveTo(128, 242, 62, 228);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 斗笠下幽暗面龐＋雙金眸
    ctx.fillStyle = '#0c1710';
    ctx.beginPath();
    ctx.ellipse(128, 114, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const ex of [114, 142]) {
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(ex, 114, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 寬大古風竹編斗笠
    const hat = ctx.createLinearGradient(128, 42, 128, 104);
    hat.addColorStop(0, '#e3cb94');
    hat.addColorStop(1, '#8c6d3b');
    ctx.fillStyle = hat;
    ctx.strokeStyle = '#332410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 40);
    ctx.quadraticCurveTo(182, 74, 222, 98);
    ctx.quadraticCurveTo(128, 114, 34, 98);
    ctx.quadraticCurveTo(74, 74, 128, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spriteKey === 'boss_south') {
    // 第一章關主：熾嵌鐵甲魁（玄鐵鎏金雙角重將＋龍槍）
    const aura = ctx.createRadialGradient(128, 128, 24, 128, 128, 122);
    aura.addColorStop(0, 'rgba(220, 38, 38, 0.32)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 256, 256);

    // 戰紅披風
    ctx.fillStyle = '#8c181b';
    ctx.beginPath();
    ctx.moveTo(76, 98);
    ctx.lineTo(184, 98);
    ctx.lineTo(212, 236);
    ctx.lineTo(44, 236);
    ctx.closePath();
    ctx.fill();

    // 玄鐵重鎧身軀
    const armor = ctx.createLinearGradient(128, 92, 128, 232);
    armor.addColorStop(0, '#788494');
    armor.addColorStop(0.5, '#3b434f');
    armor.addColorStop(1, '#1a1e24');
    ctx.fillStyle = armor;
    ctx.strokeStyle = '#d9b252';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(78, 98, 100, 122, 16);
    ctx.fill();
    ctx.stroke();

    // 雙角重鐵頭盔與金目
    ctx.fillStyle = '#2d343e';
    ctx.beginPath();
    ctx.arc(128, 68, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 雙彎金角
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(100, 50);
    ctx.quadraticCurveTo(64, 24, 72, 12);
    ctx.moveTo(156, 50);
    ctx.quadraticCurveTo(192, 24, 184, 12);
    ctx.stroke();

    for (const ex of [114, 142]) {
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.fillRect(ex - 6, 66, 12, 5);
      ctx.shadowBlur = 0;
    }

    // 寒鐵長槍
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(208, 22);
    ctx.lineTo(184, 238);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(212, 8);
    ctx.lineTo(222, 46);
    ctx.lineTo(196, 44);
    ctx.closePath();
    ctx.fill();
  } else if (spriteKey === 'boss_central') {
    // 第二章關主：琢水玄蛟王（盤雲青玉東方妖龍！）
    const mist = ctx.createRadialGradient(128, 128, 20, 128, 128, 122);
    mist.addColorStop(0, 'rgba(78, 205, 196, 0.35)');
    mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, 256, 256);

    // 盤旋蛟龍身軀（S 形青鱗長身）
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f2b2e';
    ctx.lineWidth = 44;
    ctx.beginPath();
    ctx.moveTo(76, 224);
    ctx.bezierCurveTo(218, 210, 44, 138, 194, 118);
    ctx.bezierCurveTo(228, 112, 174, 58, 126, 76);
    ctx.stroke();

    const scaleGrad = ctx.createLinearGradient(60, 50, 200, 220);
    scaleGrad.addColorStop(0, '#5eead4');
    scaleGrad.addColorStop(0.5, '#1d7373');
    scaleGrad.addColorStop(1, '#123e45');
    ctx.strokeStyle = scaleGrad;
    ctx.lineWidth = 34;
    ctx.stroke();

    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 6;
    ctx.setLineDash([8, 10]);
    ctx.stroke();
    ctx.restore();

    // 威嚴蛟龍頭與金鹿角、長鬚
    ctx.fillStyle = '#1b6b6e';
    ctx.strokeStyle = '#0f2b2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(124, 78, 42, 28, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(106, 54);
    ctx.lineTo(84, 18);
    ctx.moveTo(142, 54);
    ctx.lineTo(164, 18);
    ctx.stroke();

    // 紅妖龍目
    for (const ex of [112, 140]) {
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(ex, 74, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  } else if (spriteKey === 'boss_gatekeeper') {
    // 第三章關主：丹水鎮關大將（鳳翅金盔＋玄藍金甲＋方天畫戟）
    const aura = ctx.createRadialGradient(128, 128, 20, 128, 128, 122);
    aura.addColorStop(0, 'rgba(245, 216, 130, 0.32)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 256, 256);

    // 雙長紅翎
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 36);
    ctx.quadraticCurveTo(64, 10, 32, 62);
    ctx.moveTo(128, 36);
    ctx.quadraticCurveTo(192, 10, 224, 62);
    ctx.stroke();

    // 玄藍金甲戰袍
    const armor = ctx.createLinearGradient(128, 92, 128, 236);
    armor.addColorStop(0, '#2c5282');
    armor.addColorStop(0.55, '#1a365d');
    armor.addColorStop(1, '#0f1f38');
    ctx.fillStyle = armor;
    ctx.strokeStyle = '#f0cc69';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(78, 104);
    ctx.lineTo(178, 104);
    ctx.lineTo(196, 236);
    ctx.lineTo(60, 236);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 鎏金胸甲護心鏡
    ctx.fillStyle = '#f5d882';
    ctx.beginPath();
    ctx.arc(128, 146, 20, 0, Math.PI * 2);
    ctx.fill();

    // 鳳翅金盔與威嚴武將面容
    ctx.fillStyle = '#f5d3b3';
    ctx.beginPath();
    ctx.arc(128, 76, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e5be53';
    ctx.strokeStyle = '#5c3c0e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(128, 62, 32, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 方天畫戟
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(208, 22);
    ctx.lineTo(192, 240);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(204, 52, 22, -Math.PI * 0.6, Math.PI * 0.5);
    ctx.lineTo(206, 52);
    ctx.closePath();
    ctx.fill();
  } else {
    // 第四章最終大魔王：九幽幻象魔尊（紫金魔焰＋九幽冠冕＋懸浮黑金魔環）
    const voidGlow = ctx.createRadialGradient(128, 124, 18, 128, 124, 126);
    voidGlow.addColorStop(0, 'rgba(168, 85, 247, 0.55)');
    voidGlow.addColorStop(0.55, 'rgba(127, 29, 29, 0.35)');
    voidGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = voidGlow;
    ctx.fillRect(0, 0, 256, 256);

    // 背後旋轉黑金魔環
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(128, 114, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 紫黑魔尊長袍
    const robe = ctx.createLinearGradient(128, 84, 128, 244);
    robe.addColorStop(0, '#581c87');
    robe.addColorStop(0.5, '#2e1065');
    robe.addColorStop(1, '#0f051f');
    ctx.fillStyle = robe;
    ctx.strokeStyle = '#f5d882';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(74, 102);
    ctx.lineTo(182, 102);
    ctx.lineTo(212, 242);
    ctx.quadraticCurveTo(128, 252, 44, 242);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 魔尊俊邪黑影面龐與九幽金冠
    ctx.fillStyle = '#1b0b2e';
    ctx.beginPath();
    ctx.ellipse(128, 78, 32, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 威壓五尖魔冠
    ctx.fillStyle = '#f5d882';
    ctx.beginPath();
    ctx.moveTo(86, 56);
    ctx.lineTo(74, 16);
    ctx.lineTo(106, 42);
    ctx.lineTo(128, 8);
    ctx.lineTo(150, 42);
    ctx.lineTo(182, 16);
    ctx.lineTo(170, 56);
    ctx.closePath();
    ctx.fill();

    // 燃燒猩紅魔眸
    for (const ex of [113, 143]) {
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(ex, 78, 9, 4.5, ex < 128 ? 0.2 : -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  return c;
}

export interface SpriteBank {
  tiles: {
    OCEAN: [HTMLCanvasElement, HTMLCanvasElement];
    COAST: [HTMLCanvasElement, HTMLCanvasElement];
    PLAINS: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
    FOREST: HTMLCanvasElement;
    ROAD: HTMLCanvasElement;
    MOUNTAIN: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
    TOWN: [HTMLCanvasElement, HTMLCanvasElement];
    GATE_LOCKED: [HTMLCanvasElement, HTMLCanvasElement];
    GATE_OPEN: HTMLCanvasElement;
  };
  hero: Record<Direction, [HTMLCanvasElement, HTMLCanvasElement]>;
  battleHeroes: Record<HeroId, [HTMLCanvasElement, HTMLCanvasElement]>;
  portraits: Record<HeroId, HTMLCanvasElement>;
  enemies: Record<EnemySpriteKey, HTMLCanvasElement>;
  spirit: [HTMLCanvasElement, HTMLCanvasElement];
  sailboat: [HTMLCanvasElement, HTMLCanvasElement];
}

let cachedBank: SpriteBank | null = null;

export function getSpriteBank(): SpriteBank {
  if (cachedBank) return cachedBank;

  cachedBank = {
    tiles: {
      OCEAN: [buildHdOceanTile(0), buildHdOceanTile(1)],
      COAST: [buildHdCoastTile(0), buildHdCoastTile(1)],
      PLAINS: [buildHdPlainsTile(0), buildHdPlainsTile(1), buildHdPlainsTile(2)],
      FOREST: buildHdBambooForestTile(),
      ROAD: buildHdStoneRoadTile(),
      MOUNTAIN: [
        buildHdInkMountainTile(0),
        buildHdInkMountainTile(1),
        buildHdInkMountainTile(2),
      ],
      TOWN: [buildHdAncientTownTile(0), buildHdAncientTownTile(1)],
      GATE_LOCKED: [buildHdGateLockedTile(0), buildHdGateLockedTile(1)],
      GATE_OPEN: buildHdStoneRoadTile(),
    },
    hero: {
      down: [buildHdHeroMapSprite('down', 0), buildHdHeroMapSprite('down', 1)],
      up: [buildHdHeroMapSprite('up', 0), buildHdHeroMapSprite('up', 1)],
      left: [buildHdHeroMapSprite('left', 0), buildHdHeroMapSprite('left', 1)],
      right: [buildHdHeroMapSprite('right', 0), buildHdHeroMapSprite('right', 1)],
    },
    battleHeroes: {
      shenboyang: [
        buildHeroBattleCanvas('shenboyang', 0),
        buildHeroBattleCanvas('shenboyang', 1),
      ],
      xiongbati: [
        buildHeroBattleCanvas('xiongbati', 0),
        buildHeroBattleCanvas('xiongbati', 1),
      ],
      qingyuling: [
        buildHeroBattleCanvas('qingyuling', 0),
        buildHeroBattleCanvas('qingyuling', 1),
      ],
    },
    portraits: {
      shenboyang: buildHeroPortraitCanvas('shenboyang'),
      xiongbati: buildHeroPortraitCanvas('xiongbati'),
      qingyuling: buildHeroPortraitCanvas('qingyuling'),
    },
    enemies: {
      slime: buildEnemyHdCanvas('slime'),
      boar: buildEnemyHdCanvas('boar'),
      lantern: buildEnemyHdCanvas('lantern'),
      bamboo: buildEnemyHdCanvas('bamboo'),
      boss_south: buildEnemyHdCanvas('boss_south'),
      boss_central: buildEnemyHdCanvas('boss_central'),
      boss_gatekeeper: buildEnemyHdCanvas('boss_gatekeeper'),
      boss_demon_lord: buildEnemyHdCanvas('boss_demon_lord'),
    },
    spirit: [buildSpiritHdSprite(0), buildSpiritHdSprite(1)],
    sailboat: [buildHdSailboatSprite(0), buildHdSailboatSprite(1)],
  };

  return cachedBank;
}

export function getTileSprite(
  bank: SpriteBank,
  tile: TileType,
  x: number,
  y: number,
  animFrame: number
): HTMLCanvasElement {
  const f = animFrame % 2;
  switch (tile) {
    case 'OCEAN':
      return bank.tiles.OCEAN[f];
    case 'COAST':
      return bank.tiles.COAST[f];
    case 'PLAINS': {
      const hash = Math.abs((x * 13 + y * 31) % 7);
      const variant = hash === 0 ? 1 : hash === 3 ? 2 : 0;
      return bank.tiles.PLAINS[variant];
    }
    case 'FOREST':
      return bank.tiles.FOREST;
    case 'ROAD':
      return bank.tiles.ROAD;
    case 'MOUNTAIN': {
      const mIdx = Math.abs((x * 17 + y * 29) % 3);
      return bank.tiles.MOUNTAIN[mIdx];
    }
    case 'TOWN':
      return bank.tiles.TOWN[f];
    case 'GATE_LOCKED':
      return bank.tiles.GATE_LOCKED[f];
    case 'GATE_OPEN':
      return bank.tiles.GATE_OPEN;
  }
}

export function drawEnemyPixelArt(
  ctx: CanvasRenderingContext2D,
  spriteKey: EnemySpriteKey,
  _scale?: number
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const hdPhoto = getHdEnemySprite(spriteKey);
  if (hdPhoto) {
    ctx.drawImage(hdPhoto, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return;
  }
  const painterly = getPainterlyEnemy512(spriteKey);
  ctx.drawImage(painterly, 0, 0, ctx.canvas.width, ctx.canvas.height);
}

export function drawHeroBattleArt(
  ctx: CanvasRenderingContext2D,
  heroId: HeroId,
  _scale: number,
  frame: number
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const hdPhoto = getHdHeroSprite(heroId);
  if (hdPhoto) {
    ctx.drawImage(hdPhoto, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return;
  }
  const bank = getSpriteBank();
  ctx.drawImage(
    bank.battleHeroes[heroId][frame % 2],
    0,
    0,
    ctx.canvas.width,
    ctx.canvas.height
  );
}

export function drawHeroPortrait(
  ctx: CanvasRenderingContext2D,
  heroId: HeroId,
  _scale?: number
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const hdPortrait = getHdHeroPortrait(heroId);
  if (hdPortrait) {
    ctx.drawImage(hdPortrait, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return;
  }
  const bank = getSpriteBank();
  ctx.drawImage(bank.portraits[heroId], 0, 0, ctx.canvas.width, ctx.canvas.height);
}

export function drawSpiritPixelArt(
  ctx: CanvasRenderingContext2D,
  _scale: number,
  frame: number
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const hdSpirit = getHdSpiritSprite();
  if (hdSpirit) {
    ctx.drawImage(hdSpirit, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return;
  }
  const bank = getSpriteBank();
  ctx.drawImage(bank.spirit[frame % 2], 0, 0, ctx.canvas.width, ctx.canvas.height);
}
