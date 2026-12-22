import React, { useEffect, useRef } from 'react';
import {
  SkillParticleSystem,
  drawCinematicSpeedLines,
  drawImpactShockwaveAndFlare,
  drawRealisticSlashArc,
  drawSeismicGroundCracks,
  type VfxElementTheme,
} from '../graphics/skillVfxEngine';
import type { HeroId } from '../types/game';

interface BasicAttackVfxOverlayProps {
  heroId: HeroId;
  /** 目標在畫面中的相對位置 (0..1) */
  targetXRatio: number;
  targetYRatio: number;
}

const HERO_ATTACK_STYLE: Record<
  HeroId,
  {
    primary: string;
    secondary: string;
    theme: VfxElementTheme;
    durationMs: number;
  }
> = {
  shenboyang: {
    primary: '#fde047',
    secondary: '#38bdf8',
    theme: 'SWORD_GOLD',
    durationMs: 560,
  },
  xiongbati: {
    primary: '#fb923c',
    secondary: '#ef4444',
    theme: 'FIRE_LAVA',
    durationMs: 600,
  },
  qingyuling: {
    primary: '#38bdf8',
    secondary: '#34d399',
    theme: 'WIND_FEATHER',
    durationMs: 560,
  },
};

export const BasicAttackVfxOverlay: React.FC<BasicAttackVfxOverlayProps> = ({
  heroId,
  targetXRatio,
  targetYRatio,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const style = HERO_ATTACK_STYLE[heroId];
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
    let burstDone = false;
    const particles = new SkillParticleSystem();

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const elapsed = now - startTime;
      const p = Math.min(1, Math.max(0, elapsed / style.durationMs));
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const tx = w * targetXRatio;
      const ty = h * targetYRatio;
      const fade = p > 0.65 ? Math.max(0, (1 - p) / 0.35) : 1;

      if (!burstDone && p >= 0.24) {
        burstDone = true;
        particles.spawnBurst(tx, ty, 38, style.theme, style.primary, style.secondary, 0.92);
      }

      if (heroId === 'shenboyang') {
        // 鎏金青鋒雙重交叉極速新月劍斬！
        const s1 = Math.min(1, p / 0.42);
        const s2 = Math.max(0, Math.min(1, (p - 0.14) / 0.4));
        drawRealisticSlashArc(
          ctx,
          tx + 18,
          ty + 46,
          132,
          -Math.PI * 0.88,
          Math.PI * 0.78,
          s1,
          24,
          '#fde047',
          '#38bdf8',
          fade
        );
        if (s2 > 0) {
          drawRealisticSlashArc(
            ctx,
            tx - 18,
            ty + 34,
            116,
            -Math.PI * 0.14,
            -Math.PI * 0.74,
            s2,
            18,
            '#ffffff',
            '#fde047',
            fade * 0.92
          );
        }
      } else if (heroId === 'xiongbati') {
        // 熾焰戰斧力劈華山＋地面震裂小坑！
        const s1 = Math.min(1, p / 0.45);
        drawRealisticSlashArc(
          ctx,
          tx - 46,
          ty + 4,
          150,
          -Math.PI * 0.62,
          Math.PI * 0.94,
          s1,
          34,
          '#fb923c',
          '#dc2626',
          fade
        );
        if (p > 0.28) {
          drawSeismicGroundCracks(ctx, tx, ty + 62, (p - 0.28) / 0.72, 165, '#f97316', 7);
        }
      } else {
        // 舞思瑤羽扇：青金雙旋風月牙刃貫穿！
        const s1 = Math.min(1, p / 0.46);
        drawRealisticSlashArc(
          ctx,
          tx,
          ty + 18,
          126,
          -Math.PI * 0.92,
          Math.PI * 1.15,
          s1,
          22,
          '#38bdf8',
          '#34d399',
          fade
        );
        drawRealisticSlashArc(
          ctx,
          tx,
          ty + 18,
          96,
          Math.PI * 0.08,
          Math.PI * 1.05,
          Math.max(0, (p - 0.12) / 0.44),
          15,
          '#fef08a',
          '#67e8f9',
          fade * 0.88
        );
      }

      if (p >= 0.22) {
        const ip = (p - 0.22) / 0.78;
        if (ip < 0.38) {
          drawCinematicSpeedLines(ctx, tx, ty, w, h, (1 - ip / 0.38) * 0.48, style.primary);
        }
        drawImpactShockwaveAndFlare(ctx, tx, ty, ip, style.primary, style.secondary, 0.86);
      }

      particles.updateAndDraw(ctx, dt);

      if (elapsed < style.durationMs) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [heroId, targetXRatio, targetYRatio]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 47,
        pointerEvents: 'none',
      }}
    />
  );
};
