import type { HeroId } from '../types/game';
import { getHdHeroSprite } from './hdImageLoader';

export type VfxElementTheme =
  | 'SWORD_GOLD'
  | 'FIRE_LAVA'
  | 'ICE_FROST'
  | 'LIGHTNING'
  | 'WIND_FEATHER'
  | 'WATER_HEAL'
  | 'INK_VOID'
  | 'SACRED_JADE';

export interface VfxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  secondary: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  rot: number;
  vRot: number;
  kind: 'spark' | 'ember' | 'feather' | 'petal' | 'shard' | 'ring' | 'bokeh' | 'ink' | 'debris';
}

export class SkillParticleSystem {
  particles: VfxParticle[] = [];

  spawnBurst(
    cx: number,
    cy: number,
    count: number,
    theme: VfxElementTheme,
    primary: string,
    secondary: string,
    powerScale = 1
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (140 + Math.random() * 440) * powerScale;
      const kind = this.pickKind(theme, i);
      const isHeavy = kind === 'debris' || kind === 'shard';
      const isFloat = kind === 'bokeh' || kind === 'petal' || kind === 'feather';

      this.particles.push({
        x: cx + (Math.random() - 0.5) * 34 * powerScale,
        y: cy + (Math.random() - 0.5) * 34 * powerScale,
        vx: Math.cos(ang) * spd * (isFloat ? 0.65 : 1),
        vy: Math.sin(ang) * spd * (isFloat ? 0.55 : 0.9) - (isHeavy ? 160 : isFloat ? 90 : 40),
        size: (kind === 'bokeh' ? 6 + Math.random() * 14 : 3 + Math.random() * 8) * powerScale,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? primary : secondary,
        secondary,
        alpha: 0.85 + Math.random() * 0.15,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.68,
        gravity: isHeavy ? 680 : kind === 'ember' ? -130 : isFloat ? 55 : 160,
        drag: isFloat ? 0.94 : 0.965,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        kind,
      });
    }
  }

  spawnAmbientStream(
    x: number,
    y: number,
    theme: VfxElementTheme,
    primary: string,
    secondary: string,
    count = 2
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 20 + Math.random() * 110;
      const kind = this.pickKind(theme, i + 1);
      this.particles.push({
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist * 0.72,
        vx: (Math.random() - 0.5) * 60,
        vy: -55 - Math.random() * 95,
        size: 2.5 + Math.random() * 5.5,
        color: i % 2 === 0 ? primary : secondary,
        secondary,
        alpha: 0.78,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.45,
        gravity: -40,
        drag: 0.97,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        kind,
      });
    }
  }

  private pickKind(theme: VfxElementTheme, idx: number): VfxParticle['kind'] {
    switch (theme) {
      case 'FIRE_LAVA':
        return idx % 4 === 0 ? 'debris' : idx % 2 === 0 ? 'ember' : 'spark';
      case 'ICE_FROST':
        return idx % 3 === 0 ? 'bokeh' : 'shard';
      case 'LIGHTNING':
        return idx % 5 === 0 ? 'bokeh' : 'spark';
      case 'WIND_FEATHER':
        return idx % 2 === 0 ? 'feather' : 'bokeh';
      case 'WATER_HEAL':
        return idx % 3 === 0 ? 'petal' : 'bokeh';
      case 'INK_VOID':
        return idx % 2 === 0 ? 'ink' : 'spark';
      case 'SACRED_JADE':
        return idx % 3 === 0 ? 'petal' : idx % 2 === 0 ? 'bokeh' : 'spark';
      default:
        return idx % 4 === 0 ? 'bokeh' : 'spark';
    }
  }

  updateAndDraw(ctx: CanvasRenderingContext2D, dt: number) {
    if (this.particles.length === 0) return;

    const next: VfxParticle[] = [];
    for (const pt of this.particles) {
      pt.life += dt;
      if (pt.life >= pt.maxLife) continue;
      const ratio = 1 - pt.life / pt.maxLife;
      const damp = Math.pow(pt.drag, dt * 60);
      pt.vx *= damp;
      pt.vy = pt.vy * damp + pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vRot * dt;

      ctx.save();
      ctx.globalAlpha = pt.alpha * Math.pow(ratio, 0.75);
      if (pt.kind !== 'ink' && pt.kind !== 'debris') {
        ctx.globalCompositeOperation = 'lighter';
      }

      if (pt.kind === 'spark') {
        const speed = Math.hypot(pt.vx, pt.vy);
        const tailLen = Math.min(44, Math.max(8, speed * 0.065));
        const ang = Math.atan2(pt.vy, pt.vx);
        const grad = ctx.createLinearGradient(
          pt.x,
          pt.y,
          pt.x - Math.cos(ang) * tailLen,
          pt.y - Math.sin(ang) * tailLen
        );
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, pt.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.5, pt.size * 0.48 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - Math.cos(ang) * tailLen, pt.y - Math.sin(ang) * tailLen);
        ctx.stroke();
      } else if (pt.kind === 'ember') {
        const r = pt.size * (0.45 + 0.55 * ratio);
        const g = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, r * 1.9);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, pt.color);
        g.addColorStop(1, 'rgba(255, 80, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'bokeh') {
        const r = pt.size * (0.5 + 0.5 * ratio);
        const g = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, r);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        g.addColorStop(0.45, pt.color);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'feather') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size * 1.7, pt.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(pt.size * 0.7, 0, pt.size * 0.55, pt.size * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'petal') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.quadraticCurveTo(pt.size * 0.9, 0, 0, pt.size);
        ctx.quadraticCurveTo(-pt.size * 0.9, 0, 0, -pt.size);
        ctx.fill();
      } else if (pt.kind === 'shard') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size * 1.4);
        ctx.lineTo(pt.size * 0.65, 0);
        ctx.lineTo(0, pt.size * 1.4);
        ctx.lineTo(-pt.size * 0.65, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (pt.kind === 'ink') {
        ctx.fillStyle = '#09090d';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        // debris
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = '#3b2b20';
        ctx.strokeStyle = pt.secondary;
        ctx.lineWidth = 1;
        ctx.fillRect(-pt.size * 0.6, -pt.size * 0.5, pt.size * 1.2, pt.size);
        ctx.strokeRect(-pt.size * 0.6, -pt.size * 0.5, pt.size * 1.2, pt.size);
      }

      ctx.restore();
      next.push(pt);
    }
    this.particles = next;
  }
}

/**
 * 逼真漸細新月光刃斬擊（含白熱等離子內核、光學外暈與水墨尾跡）
 */
export function drawRealisticSlashArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  sweepAngle: number,
  progress: number,
  thickness: number,
  primary: string,
  secondary: string,
  alpha = 1
) {
  if (progress <= 0 || alpha <= 0) return;
  const clamped = Math.min(1, progress);
  const head = startAngle + sweepAngle * clamped;
  const tail = startAngle + sweepAngle * Math.max(0, clamped - 0.62);
  const steps = 22;

  const buildCrescent = (thickScale: number) => {
    const outer: Array<[number, number]> = [];
    const inner: Array<[number, number]> = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const a = tail + (head - tail) * f;
      // 兩端尖銳、中段飽滿的新月弧形厚度曲線
      const taper = Math.sin(f * Math.PI);
      const halfT = thickness * thickScale * Math.pow(taper, 0.72);
      outer.push([cx + Math.cos(a) * (radius + halfT), cy + Math.sin(a) * (radius + halfT)]);
      inner.push([cx + Math.cos(a) * (radius - halfT * 0.55), cy + Math.sin(a) * (radius - halfT * 0.55)]);
    }
    ctx.beginPath();
    outer.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    for (let i = inner.length - 1; i >= 0; i--) {
      ctx.lineTo(inner[i][0], inner[i][1]);
    }
    ctx.closePath();
  };

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha * 0.55;
  ctx.fillStyle = secondary;
  ctx.shadowColor = primary;
  ctx.shadowBlur = 32;
  buildCrescent(1.55);
  ctx.fill();

  ctx.globalAlpha = alpha * 0.92;
  ctx.fillStyle = primary;
  ctx.shadowBlur = 16;
  buildCrescent(1.0);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.shadowBlur = 8;
  buildCrescent(0.42);
  ctx.fill();
  ctx.restore();
}

/**
 * 逼真碎形分岔天雷（含電弧主幹、多段分支與加色電離外暈）
 */
export function drawFractalLightning(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  color: string,
  width: number,
  withBranches = true
) {
  const pts: Array<[number, number]> = [[x1, y1]];
  const segments = 12;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    const jitter =
      (Math.sin(seed * 23.7 + i * 9.1) * 0.65 + Math.cos(seed * 41.3 + i * 17.7) * 0.35) *
      Math.min(46, len * 0.12) *
      Math.sin(f * Math.PI);
    pts.push([x1 + dx * f + nx * jitter, y1 + dy * f + ny * jitter]);
  }
  pts.push([x2, y2]);

  const strokePts = (arr: Array<[number, number]>, col: string, lw: number, blur: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.beginPath();
    arr.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();
  };

  strokePts(pts, color, width * 2.2, 26);
  strokePts(pts, '#ffffff', Math.max(1.8, width * 0.72), 10);

  if (withBranches) {
    for (let b = 2; b < segments - 2; b += 3) {
      const [bx, by] = pts[b];
      const dir = b % 2 === 0 ? 1 : -1;
      const bLen = len * (0.14 + ((b * 13) % 10) * 0.012);
      const bPts: Array<[number, number]> = [[bx, by]];
      for (let k = 1; k <= 4; k++) {
        const kf = k / 4;
        bPts.push([
          bx + (dx * 0.25 + nx * dir * bLen) * kf + Math.sin(seed * 11 + k * 7) * 10,
          by + (dy * 0.25 + ny * dir * bLen) * kf + Math.cos(seed * 13 + k * 5) * 10,
        ]);
      }
      strokePts(bPts, color, Math.max(1.5, width * 0.9), 14);
      strokePts(bPts, '#ffffff', Math.max(1, width * 0.35), 6);
    }
  }
}

/**
 * 逼真透視震地衝擊波環＋鏡頭耀斑（Lens Flare）
 */
export function drawImpactShockwaveAndFlare(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number, // 0..1 after impact
  primary: string,
  secondary: string,
  scale = 1
) {
  if (progress <= 0 || progress >= 1) return;
  const inv = 1 - progress;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 1. 雙重透視地面震波環
  for (let i = 0; i < 2; i++) {
    const rp = Math.max(0, progress - i * 0.12);
    if (rp <= 0) continue;
    const r = (24 + rp * 210) * scale;
    ctx.globalAlpha = Math.max(0, 1 - rp * 1.15) * (i === 0 ? 0.92 : 0.6);
    ctx.strokeStyle = i === 0 ? primary : secondary;
    ctx.shadowColor = primary;
    ctx.shadowBlur = 18;
    ctx.lineWidth = (7 - i * 2.5) * Math.max(0.2, 1 - rp);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 28 * scale, r, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 2. 電影級橫向變形鏡頭耀斑（Anamorphic Lens Flare）
  if (progress < 0.55) {
    const fp = 1 - progress / 0.55;
    const flareW = (180 + fp * 220) * scale;
    const flareG = ctx.createLinearGradient(cx - flareW, cy, cx + flareW, cy);
    flareG.addColorStop(0, 'rgba(255,255,255,0)');
    flareG.addColorStop(0.35, primary);
    flareG.addColorStop(0.5, '#ffffff');
    flareG.addColorStop(0.65, primary);
    flareG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = fp * 0.9;
    ctx.fillStyle = flareG;
    ctx.fillRect(cx - flareW, cy - 3 * scale * fp, flareW * 2, 6 * scale * fp);

    // 放射星芒（8 束銳利光線）
    ctx.translate(cx, cy);
    for (let r = 0; r < 8; r++) {
      ctx.rotate(Math.PI / 4);
      const rayLen = (r % 2 === 0 ? 115 : 68) * scale * fp;
      const rg = ctx.createLinearGradient(0, 0, rayLen, 0);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.5, primary);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = (r % 2 === 0 ? 3.5 : 2) * scale;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rayLen, 0);
      ctx.stroke();
    }
  }

  // 3. 中心爆裂高光核
  const coreR = (38 + progress * 95) * scale;
  const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR);
  cg.addColorStop(0, `rgba(255, 255, 255, ${inv * 0.92})`);
  cg.addColorStop(0.45, `${primary}99`);
  cg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.setTransform(ctx.getTransform());
  ctx.globalAlpha = inv;
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 施法瞬間腳下聚氣陣紋與向內匯聚靈流（讓每招起手式更具儀式與真實感）
 */
export function drawCasterChargeAura(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number, // 0..0.34
  primary: string,
  secondary: string
) {
  if (progress <= 0 || progress >= 0.36) return;
  const local = progress / 0.36;
  const alpha = Math.sin(local * Math.PI);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha * 0.85;

  // 腳下旋轉聚氣法陣橢圓
  ctx.strokeStyle = primary;
  ctx.shadowColor = primary;
  ctx.shadowBlur = 16;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 46, 58 + local * 30, 18 + local * 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 向內收束的靈氣光絲
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + local * 2.2;
    const dist = (1 - local) * 115 + 14;
    const sx = cx + Math.cos(ang) * dist;
    const sy = cy + Math.sin(ang) * dist * 0.68;
    const ex = cx + Math.cos(ang) * (dist * 0.65);
    const ey = cy + Math.sin(ang) * (dist * 0.65) * 0.68;
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : secondary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 40 級以上全畫面大招專屬「1080p 主角立繪斜切奧義 Cut-In」
 * 在大招前段（0.03 ~ 0.42）滑入主角 1080p 高精細原畫＋極速速度線＋神輝背光！
 */
export function drawHeroUltimateCutIn(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  casterHeroId: HeroId | null,
  primary: string,
  secondary: string
) {
  if (!casterHeroId || p < 0.02 || p > 0.44) return;
  const heroImg = getHdHeroSprite(casterHeroId);
  if (!heroImg) return;

  const local = (p - 0.02) / 0.42; // 0..1
  const slideIn = local < 0.22 ? local / 0.22 : 1;
  const slideOut = local > 0.78 ? (1 - local) / 0.22 : 1;
  const easeIn = 1 - Math.pow(1 - slideIn, 3);
  const alpha = Math.min(1, slideIn * 1.4) * slideOut;

  const bandY = h * 0.42;
  const bandH = Math.min(230, h * 0.34);

  ctx.save();
  ctx.globalAlpha = alpha;

  // 斜切高速奧義飾帶剪裁區
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, bandY - bandH * 0.45);
  ctx.lineTo(w, bandY - bandH * 0.68);
  ctx.lineTo(w, bandY + bandH * 0.45);
  ctx.lineTo(0, bandY + bandH * 0.68);
  ctx.closePath();
  ctx.clip();

  // 飾帶內深邃漸層底色
  const bg = ctx.createLinearGradient(0, bandY, w, bandY);
  bg.addColorStop(0, 'rgba(10, 6, 12, 0.92)');
  bg.addColorStop(0.45, `${primary}44`);
  bg.addColorStop(0.75, `${secondary}55`);
  bg.addColorStop(1, 'rgba(10, 6, 12, 0.94)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, bandY - bandH, w, bandH * 2);

  // 極速橫貫速度線（動漫奧義魄力感！）
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 28; i++) {
    const ly = bandY - bandH * 0.65 + (i / 28) * bandH * 1.3;
    const lx = ((i * 211 + local * 1800) % (w + 400)) - 200;
    const lw = 120 + (i % 4) * 95;
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? primary : secondary;
    ctx.globalAlpha = alpha * (0.28 + (i % 3) * 0.16);
    ctx.fillRect(lx, ly, lw, i % 4 === 0 ? 3 : 1.5);
  }

  // 主角 1080p 帥氣／唯美放大特寫滑入！
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = alpha;
  const spriteDrawSize = Math.min(w * 0.48, h * 0.66, 460);
  const startX = w * 0.88;
  const targetX = w * 0.62 - spriteDrawSize * 0.5;
  const drawX = startX + (targetX - startX) * easeIn - local * 28;
  const drawY = bandY - spriteDrawSize * 0.34;

  ctx.shadowColor = primary;
  ctx.shadowBlur = 28;
  ctx.drawImage(heroImg, drawX, drawY, spriteDrawSize, spriteDrawSize);
  ctx.restore();

  // 斜切鎏金亮光上下邊框線
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = primary;
  ctx.shadowColor = primary;
  ctx.shadowBlur = 18;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, bandY - bandH * 0.45);
  ctx.lineTo(w, bandY - bandH * 0.68);
  ctx.moveTo(0, bandY + bandH * 0.68);
  ctx.lineTo(w, bandY + bandH * 0.45);
  ctx.stroke();

  ctx.restore();
}

export function inferHeroIdFromCasterName(casterName: string): HeroId | null {
  if (casterName.includes('神博羊')) return 'shenboyang';
  if (casterName.includes('王翼川')) return 'xiongbati';
  if (casterName.includes('舞思瑤')) return 'qingyuling';
  return null;
}

/* ============================================================================
 * 電影級逼真巨型山嶽、熔岩地裂、動漫衝擊速度線與體積爆炸演算法
 * ========================================================================== */

export interface RealisticMountainOptions {
  /** 山體風格：岩漿火山、御山積雪、青翠五嶽、大霸劍山平頂岩壁 */
  style: 'YUSHAN_SNOW' | 'VOLCANIC_CRAG' | 'JADE_FORTRESS' | 'DABAJIAN_FLAT';
  /** 隨機種子（確保每幀山稜輪廓穩定不閃爍） */
  seed?: number;
  /** 0..1 熔岩／金脈裂縫發光強度 */
  crackGlow?: number;
  /** 0..1 整體透明度 */
  alpha?: number;
  /** 0..1 山腳雲海／揚塵濃度 */
  mistDensity?: number;
  /** 0..1 峰頂受光邊緣高光 */
  rimLight?: number;
}

/**
 * 繪製氣勢磅礴、多層次明暗岩壁、積雪稜線、裂紋金脈與山腳雲海的逼真巨山！
 */
export function drawRealisticMountainPeak(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  width: number,
  height: number,
  opts: RealisticMountainOptions
) {
  if (height <= 6 || width <= 10) return;
  const seed = opts.seed ?? 1.7;
  const alpha = opts.alpha ?? 1;
  const crackGlow = opts.crackGlow ?? 0;
  const mistDensity = opts.mistDensity ?? 0.7;
  const rimLight = opts.rimLight ?? 0.85;
  const halfW = width * 0.5;
  const peakY = baseY - height;

  const noise = (k: number) =>
    Math.sin(seed * 19.3 + k * 7.13) * 0.62 + Math.cos(seed * 31.7 + k * 13.7) * 0.38;

  // 1. 建立逼真鋸齒狀主稜輪廓（左側斜坡、峰頂／平頂、右側峭壁）
  const leftSlope: Array<[number, number]> = [];
  const rightSlope: Array<[number, number]> = [];
  const ridgeSpine: Array<[number, number]> = [];

  const isFlat = opts.style === 'DABAJIAN_FLAT';
  const topHalfW = isFlat ? width * 0.27 : width * 0.025;
  const steps = 10;

  for (let i = 0; i <= steps; i++) {
    const f = i / steps; // 0 = base, 1 = summit
    const shoulder = Math.sin(f * Math.PI) * 0.14 * (noise(i + 2) > 0 ? 1 : -0.45);
    const crag = noise(i * 1.7 + 1) * width * 0.042 * Math.sin(f * Math.PI);
    const lx = cx - halfW * (1 - f) - topHalfW * f + crag - width * shoulder * 0.25;
    const ly = baseY - height * Math.pow(f, isFlat ? 0.82 : 0.96) + noise(i * 2.3) * height * 0.022 * Math.sin(f * Math.PI);
    leftSlope.push([lx, ly]);

    const rCrag = noise(i * 1.9 + 11) * width * 0.044 * Math.sin(f * Math.PI);
    const rx = cx + halfW * (1 - f) + topHalfW * f + rCrag + width * shoulder * 0.22;
    const ry = baseY - height * Math.pow(f, isFlat ? 0.82 : 0.94) + noise(i * 2.7 + 5) * height * 0.024 * Math.sin(f * Math.PI);
    rightSlope.push([rx, ry]);

    // 中央山脊分水嶺（區分向陽受光面與背陰峭壁面，立體寫實關鍵！）
    const spineX =
      cx +
      noise(i * 1.4 + 21) * width * 0.055 * Math.sin(f * Math.PI) +
      (isFlat ? -width * 0.04 * f : width * 0.03 * (1 - f));
    const spineY = baseY - height * f;
    ridgeSpine.push([spineX, spineY]);
  }

  // 主體外框多邊形
  const outline: Array<[number, number]> = [...leftSlope];
  if (isFlat) {
    // 大霸劍山經典平頂巨岩頂部凹凸岩棚
    for (let k = 1; k <= 4; k++) {
      const kf = k / 5;
      const tx = cx - topHalfW + topHalfW * 2 * kf;
      const ty = peakY + noise(k * 3.1 + 40) * height * 0.025;
      outline.push([tx, ty]);
    }
  }
  for (let i = rightSlope.length - 1; i >= 0; i--) {
    outline.push(rightSlope[i]);
  }

  // 配色方案（真實岩層陰影與陽光色溫）
  const palette =
    opts.style === 'VOLCANIC_CRAG'
      ? {
          litTop: '#9a5b3c',
          litMid: '#5c3422',
          litBot: '#29150d',
          darkTop: '#3a1d14',
          darkBot: '#140907',
          rim: '#fed7aa',
          snow: '#fde68a',
          crack: '#fb923c',
          mist: 'rgba(251, 146, 60, 0.28)',
        }
      : opts.style === 'JADE_FORTRESS'
        ? {
            litTop: '#86c5a3',
            litMid: '#376e57',
            litBot: '#18362a',
            darkTop: '#1f4438',
            darkBot: '#0c1f1a',
            rim: '#fef08a',
            snow: '#ecfdf5',
            crack: '#fde047',
            mist: 'rgba(167, 243, 208, 0.34)',
          }
        : opts.style === 'DABAJIAN_FLAT'
          ? {
              litTop: '#b47448',
              litMid: '#6e3d24',
              litBot: '#2f1910',
              darkTop: '#3e2015',
              darkBot: '#160b07',
              rim: '#fde047',
              snow: '#ffedd5',
              crack: '#f97316',
              mist: 'rgba(249, 115, 22, 0.34)',
            }
          : {
              // YUSHAN_SNOW（御山雄峰：冷峻青灰花崗岩＋日照金雪頂）
              litTop: '#94a8b8',
              litMid: '#546978',
              litBot: '#24313b',
              darkTop: '#2c3d4b',
              darkBot: '#111921',
              rim: '#fef3c7',
              snow: '#f8fafc',
              crack: '#facc15',
              mist: 'rgba(226, 238, 248, 0.38)',
            };

  ctx.save();
  ctx.globalAlpha = alpha;

  // 2. 背後大氣神輝背光（讓巨山從背景畫面中震撼凸顯）
  const halo = ctx.createRadialGradient(cx, peakY + height * 0.28, width * 0.08, cx, peakY + height * 0.45, width * 0.72);
  halo.addColorStop(0, `${palette.rim}55`);
  halo.addColorStop(0.5, `${palette.crack}22`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, peakY + height * 0.4, width * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // 3. 繪製山體底層受光面（先鋪滿整個山體）
  ctx.beginPath();
  outline.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();

  const litGrad = ctx.createLinearGradient(cx - halfW * 0.6, peakY, cx + halfW * 0.2, baseY);
  litGrad.addColorStop(0, palette.litTop);
  litGrad.addColorStop(0.48, palette.litMid);
  litGrad.addColorStop(1, palette.litBot);
  ctx.fillStyle = litGrad;
  ctx.fill();

  // 裁切至山體內部以繪製超精細陰影峭壁、岩層紋理、積雪與熔岩裂隙
  ctx.save();
  ctx.clip();

  // 4. 右側背陰峭壁面（由中央山脊向右下切出深邃立體明暗！）
  ctx.beginPath();
  for (let i = ridgeSpine.length - 1; i >= 0; i--) {
    const [sx, sy] = ridgeSpine[i];
    if (i === ridgeSpine.length - 1) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.lineTo(cx + halfW * 1.15, baseY + 12);
  ctx.lineTo(cx + halfW * 1.15, peakY - 12);
  ctx.closePath();

  const shadowGrad = ctx.createLinearGradient(cx, peakY, cx + halfW * 0.75, baseY);
  shadowGrad.addColorStop(0, palette.darkTop);
  shadowGrad.addColorStop(1, palette.darkBot);
  ctx.fillStyle = shadowGrad;
  ctx.fill();

  // 5. 二次支脈側翼立體陰影面（增加豐富雕塑層次，絕非單調三角形）
  for (let sub = 0; sub < 3; sub++) {
    const side = sub % 2 === 0 ? -1 : 1;
    const sx = cx + side * halfW * (0.14 + sub * 0.08);
    const sy = baseY - height * (0.85 - sub * 0.16);
    ctx.fillStyle = side < 0 ? 'rgba(255, 245, 220, 0.12)' : 'rgba(6, 10, 18, 0.34)';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + side * halfW * 0.45, baseY + 10);
    ctx.lineTo(sx - side * halfW * 0.15, baseY + 10);
    ctx.closePath();
    ctx.fill();
  }

  // 6. 逼真岩壁節理與水平沉積岩紋（大霸劍山格外明顯）
  ctx.strokeStyle = isFlat ? 'rgba(254, 215, 170, 0.24)' : 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = isFlat ? 2.4 : 1.6;
  const strataCount = isFlat ? 14 : 9;
  for (let s = 1; s <= strataCount; s++) {
    const sf = s / (strataCount + 1);
    const y = peakY + height * sf;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, y + noise(s * 2.1) * 14);
    ctx.quadraticCurveTo(
      cx + noise(s * 3.3) * width * 0.12,
      y + (isFlat ? 6 : -18) + noise(s * 1.7) * 12,
      cx + halfW,
      y + noise(s * 4.5) * 16
    );
    ctx.stroke();
  }

  // 7. 御山／五嶽高海拔白雪金頂覆雪層（不規則流雪齒狀邊緣）
  if (opts.style === 'YUSHAN_SNOW' || opts.style === 'JADE_FORTRESS') {
    const snowBottom = peakY + height * (opts.style === 'YUSHAN_SNOW' ? 0.38 : 0.24);
    const snowGrad = ctx.createLinearGradient(cx, peakY, cx, snowBottom);
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(0.65, palette.snow);
    snowGrad.addColorStop(1, 'rgba(226, 238, 252, 0.15)');
    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.moveTo(cx - halfW * 0.55, peakY - 10);
    ctx.lineTo(cx + halfW * 0.55, peakY - 10);
    ctx.lineTo(cx + halfW * 0.45, snowBottom);
    for (let k = 8; k >= 0; k--) {
      const kf = k / 8;
      const sx = cx - halfW * 0.45 + halfW * 0.9 * kf;
      const drip = (k % 2 === 0 ? 1 : -0.65) * height * 0.08 + noise(k * 5.2) * height * 0.04;
      ctx.lineTo(sx, snowBottom + drip);
    }
    ctx.closePath();
    ctx.fill();
  }

  // 8. 岩壁深處崩裂發光金脈／熔岩裂縫（展現「御山崩裂」震撼力！）
  if (crackGlow > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * Math.min(1, crackGlow);
    for (let c = 0; c < 4; c++) {
      const startX = cx + (c - 1.5) * width * 0.14;
      const startY = baseY - height * (0.04 + (c % 2) * 0.08);
      const endX = cx + (c - 1.5) * width * 0.06 + noise(c * 9) * width * 0.08;
      const endY = peakY + height * (0.18 + (c % 3) * 0.16);
      drawFractalLightning(ctx, startX, startY, endX, endY, seed * 7 + c * 3.1, palette.crack, 4.5, true);
    }
    ctx.restore();
  }

  // 山腳深邃陰影與大氣霧化融合
  const baseFog = ctx.createLinearGradient(cx, baseY - height * 0.25, cx, baseY + 6);
  baseFog.addColorStop(0, 'rgba(0,0,0,0)');
  baseFog.addColorStop(1, 'rgba(12, 10, 14, 0.58)');
  ctx.fillStyle = baseFog;
  ctx.fillRect(cx - halfW - 20, baseY - height * 0.25, width + 40, height * 0.28 + 10);

  ctx.restore(); // 結束山體裁切

  // 9. 向陽山稜金色逆光邊緣線（Rim Light，讓山巒輪廓銳利霸氣！）
  if (rimLight > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * rimLight;
    ctx.strokeStyle = palette.rim;
    ctx.shadowColor = palette.crack;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    leftSlope.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    if (isFlat) {
      ctx.lineTo(cx + topHalfW, peakY);
    }
    ctx.stroke();

    // 中央山脊高光稜線
    ctx.globalAlpha = alpha * rimLight * 0.52;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ridgeSpine.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();
  }

  // 10. 山腳翻騰雲海／衝擊塵浪（多團漸層體積煙雲）
  if (mistDensity > 0.05) {
    ctx.save();
    ctx.globalAlpha = alpha * mistDensity;
    const puffCount = 7;
    for (let m = 0; m < puffCount; m++) {
      const mf = m / (puffCount - 1);
      const mx = cx - halfW * 0.92 + width * 0.92 * mf;
      const my = baseY - height * (0.04 + Math.abs(noise(m * 4.3)) * 0.08);
      const mr = width * (0.14 + (m % 3) * 0.045);
      const mg = ctx.createRadialGradient(mx, my, mr * 0.1, mx, my, mr);
      mg.addColorStop(0, palette.mist);
      mg.addColorStop(0.55, 'rgba(240, 232, 220, 0.16)');
      mg.addColorStop(1, 'rgba(240, 232, 220, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, mr * 1.35, mr * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 繪製震撼大地龜裂與熔岩地脈噴發（透視扁平橢圓放射裂縫＋高熱光核）
 */
export function drawSeismicGroundCracks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number, // 0..1
  radiusX: number,
  glowColor: string,
  count = 10
) {
  if (progress <= 0) return;
  const spread = Math.min(1, progress * 1.45);
  const fade = progress > 0.7 ? Math.max(0, (1 - progress) / 0.3) : 1;

  ctx.save();
  // 中心焦黑震擊坑洞
  const craterG = ctx.createRadialGradient(cx, cy, 6, cx, cy, radiusX * 0.72 * spread);
  craterG.addColorStop(0, `rgba(255, 240, 180, ${0.88 * fade})`);
  craterG.addColorStop(0.32, `${glowColor}bb`);
  craterG.addColorStop(0.68, `rgba(28, 14, 10, ${0.72 * fade})`);
  craterG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = craterG;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX * 0.76 * spread, radiusX * 0.28 * spread, 0, 0, Math.PI * 2);
  ctx.fill();

  // 放射狀鋸齒大地裂縫（先畫黑岩縫，再疊加白熱岩漿光脈）
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2 + Math.sin(i * 3.7) * 0.18;
    const len = radiusX * (0.68 + ((i * 17) % 10) * 0.045) * spread;
    const pts: Array<[number, number]> = [[cx, cy]];
    const segs = 6;
    for (let s = 1; s <= segs; s++) {
      const sf = s / segs;
      const jitter = Math.sin(i * 11.3 + s * 7.9) * 18 * Math.sin(sf * Math.PI);
      const px = cx + Math.cos(baseAngle) * len * sf + Math.cos(baseAngle + 1.57) * jitter;
      const py = cy + Math.sin(baseAngle) * len * 0.36 * sf + Math.sin(baseAngle + 1.57) * jitter * 0.38;
      pts.push([px, py]);
    }

    ctx.save();
    ctx.globalAlpha = fade * 0.92;
    ctx.strokeStyle = '#140b08';
    ctx.lineWidth = 10 * (1 - progress * 0.25);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = glowColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4.6 * fade;
    ctx.stroke();

    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 1.8 * fade;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 動漫／電影級放射衝擊速度線（在重擊命中瞬間強化視覺爆發魄力！）
 */
export function drawCinematicSpeedLines(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  intensity: number, // 0..1
  color: string
) {
  if (intensity <= 0.02) return;
  const maxR = Math.hypot(w, h) * 0.85;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const count = 42;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(i * 5.7) * 0.03;
    const innerR = (115 + (i % 5) * 44) * (1.2 - intensity * 0.35);
    const thick = (i % 3 === 0 ? 4.2 : 2) * intensity;
    ctx.globalAlpha = intensity * (i % 3 === 0 ? 0.55 : 0.32);
    ctx.fillStyle = i % 4 === 0 ? '#ffffff' : color;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(
      cx + Math.cos(a - 0.012 * thick * 0.35) * maxR,
      cy + Math.sin(a - 0.012 * thick * 0.35) * maxR
    );
    ctx.lineTo(
      cx + Math.cos(a + 0.012 * thick * 0.35) * maxR,
      cy + Math.sin(a + 0.012 * thick * 0.35) * maxR
    );
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 逼真體積爆炎與衝擊塵浪穹頂（用於巨山墜落、崩裂重擊與隕石轟炸）
 */
export function drawVolumetricExplosion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number, // 0..1
  radius: number,
  primary: string,
  secondary: string
) {
  if (progress <= 0 || progress >= 1) return;
  const ease = 1 - Math.pow(1 - progress, 3);
  const fade = progress > 0.55 ? Math.max(0, (1 - progress) / 0.45) : 1;

  ctx.save();

  // 1. 外層翻滾炙熱濃煙團
  const smokeCount = 9;
  for (let i = 0; i < smokeCount; i++) {
    const a = (i / smokeCount) * Math.PI * 2 + progress * 0.6;
    const dist = radius * 0.58 * ease;
    const sx = cx + Math.cos(a) * dist;
    const sy = cy + Math.sin(a) * dist * 0.62 - ease * radius * 0.18;
    const sr = radius * (0.28 + (i % 3) * 0.09) * (0.55 + ease * 0.7);
    const sg = ctx.createRadialGradient(sx, sy, sr * 0.15, sx, sy, sr);
    sg.addColorStop(0, `rgba(255, 220, 150, ${0.42 * fade})`);
    sg.addColorStop(0.45, `rgba(120, 48, 22, ${0.48 * fade})`);
    sg.addColorStop(1, 'rgba(18, 12, 10, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 中心加色高能核爆火球
  ctx.globalCompositeOperation = 'lighter';
  const fireR = radius * (0.45 + ease * 0.72);
  const fg = ctx.createRadialGradient(cx, cy, 4, cx, cy, fireR);
  fg.addColorStop(0, `rgba(255, 255, 255, ${0.96 * fade})`);
  fg.addColorStop(0.28, `${secondary}${Math.round(fade * 230).toString(16).padStart(2, '0')}`);
  fg.addColorStop(0.62, `${primary}${Math.round(fade * 175).toString(16).padStart(2, '0')}`);
  fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, cy, fireR, 0, Math.PI * 2);
  ctx.fill();

  // 3. 向上衝天的光爆火柱
  if (progress < 0.68) {
    const pillarFade = 1 - progress / 0.68;
    const pw = radius * (0.35 + ease * 0.25);
    const ph = radius * 2.15 * ease;
    const pg = ctx.createLinearGradient(cx - pw, cy, cx + pw, cy);
    pg.addColorStop(0, 'rgba(255,255,255,0)');
    pg.addColorStop(0.35, primary);
    pg.addColorStop(0.5, '#ffffff');
    pg.addColorStop(0.65, primary);
    pg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = pillarFade * 0.8;
    ctx.fillStyle = pg;
    ctx.fillRect(cx - pw, cy - ph, pw * 2, ph + radius * 0.2);
  }

  ctx.restore();
}
