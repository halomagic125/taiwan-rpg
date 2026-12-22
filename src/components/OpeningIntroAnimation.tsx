import React, { useEffect, useRef, useState } from 'react';
import {
  drawHeroBattleArt,
  drawSpiritPixelArt,
  subscribeHdAssetsReady,
} from '../graphics/pixelArt';

interface OpeningIntroAnimationProps {
  onComplete: () => void;
}

interface IntroSceneDef {
  chapterTag: string;
  title: string;
  narration: string;
  durationMs: number;
}

const INTRO_SCENES: IntroSceneDef[] = [
  {
    chapterTag: '序章・2024 變局',
    title: '議堂風雲・資訊迷霧蔽天',
    narration:
      '2024 至 2026 年間，寶島台灣歷經國會職權攻防、朝野對立、罷免潮與鋪天蓋地的認知謠霧。一股名為「九幽幻象魔尊」的邪氣盤踞太北上空，南北關隘層層封鎖……',
    durationMs: 6500,
  },
  {
    chapterTag: '序章・書生入世',
    title: '從學者講壇到選戰前線・神博羊',
    narration:
      '原為法學學者與民防倡議者的「神博羊」，2024 年辭別平靜書齋踏入政壇江湖。從議事攻防到街頭宣講，即便面對 2025 年的暗處跟監、跨境恐嚇與排山倒海的質疑，他依然手執「邏輯破邪劍」不曾退縮。',
    durationMs: 6800,
  },
  {
    chapterTag: '序章・草根集結',
    title: '民防黑熊、青年藍鵲與草根靈光',
    narration:
      '選戰征途孤獨而漫長，唯有靠雙腳走遍全台傾聽民意——結識街頭善意化形的「凰潔小靈」，並與守護民防的「王翼川」、連結青年社群聲量的「舞思瑤」並肩同行，方能匯聚成改寫版圖的「洋流」！',
    durationMs: 6800,
  },
  {
    chapterTag: '序章・北伐誓言',
    title: '歷盡三年艱辛・挺進太北選戰',
    narration:
      '「再艱困的選區，只要一步一腳印把理念說清楚，就有機會破冰！」神博羊背負三年風雨與期許，自南泰灣一步步克服四重關隘、跨越山海與封鎖，朝著 2026 太北市大選的最終舞台邁進！',
    durationMs: 6800,
  },
];

export const OpeningIntroAnimation: React.FC<OpeningIntroAnimationProps> = ({
  onComplete,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneIdxRef = useRef(sceneIdx);
  sceneIdxRef.current = sceneIdx;

  // 自動逐幕播映
  useEffect(() => {
    const dur = INTRO_SCENES[sceneIdx]?.durationMs ?? 6000;
    const timer = window.setTimeout(() => {
      if (sceneIdx < INTRO_SCENES.length - 1) {
        setSceneIdx((i) => i + 1);
      } else {
        onComplete();
      }
    }, dur);
    return () => window.clearTimeout(timer);
  }, [sceneIdx, onComplete]);

  // 支援 Enter / Space 推進下一幕，Esc 跳過
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (sceneIdxRef.current < INTRO_SCENES.length - 1) {
          setSceneIdx((i) => i + 1);
        } else {
          onComplete();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onComplete]);

  // Canvas 動態水墨劇情演出
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // 準備離屏角色高精細立繪（並於 1080p 原畫載入完成時自動重繪）
    const makeSprite = (drawFn: (c: CanvasRenderingContext2D) => void, size: number) => {
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      drawFn(off.getContext('2d')!);
      return off;
    };

    const sheepSprite = makeSprite((c) => drawHeroBattleArt(c, 'shenboyang', 9, 0), 256);
    const bearSprite = makeSprite((c) => drawHeroBattleArt(c, 'xiongbati', 8, 0), 220);
    const magpieSprite = makeSprite((c) => drawHeroBattleArt(c, 'qingyuling', 8, 0), 220);
    const spiritSprite0 = makeSprite((c) => drawSpiritPixelArt(c, 5, 0), 120);
    const spiritSprite1 = makeSprite((c) => drawSpiritPixelArt(c, 5, 1), 120);

    const refreshSprites = () => {
      drawHeroBattleArt(sheepSprite.getContext('2d')!, 'shenboyang', 9, 0);
      drawHeroBattleArt(bearSprite.getContext('2d')!, 'xiongbati', 8, 0);
      drawHeroBattleArt(magpieSprite.getContext('2d')!, 'qingyuling', 8, 0);
      drawSpiritPixelArt(spiritSprite0.getContext('2d')!, 5, 0);
      drawSpiritPixelArt(spiritSprite1.getContext('2d')!, 5, 1);
    };
    const unsubHd = subscribeHdAssetsReady(refreshSprites);

    const sceneStart = performance.now();
    let rafId = 0;

    const drawTaiwanSilhouette = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      scale: number
    ) => {
      c.save();
      c.translate(cx, cy);
      c.scale(scale, scale);
      c.beginPath();
      c.moveTo(26, -155);
      c.bezierCurveTo(68, -120, 74, -20, 50, 78);
      c.bezierCurveTo(36, 130, 12, 162, -6, 152);
      c.bezierCurveTo(-32, 124, -68, 42, -64, -38);
      c.bezierCurveTo(-58, -98, -14, -146, 26, -155);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    };

    const render = (now: number) => {
      const t = (now - sceneStart) / 1000;
      const idx = sceneIdxRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.42;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 背景隨幕次變換水墨色調
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (idx === 0) {
        bg.addColorStop(0, '#120a1f');
        bg.addColorStop(0.55, '#251a36');
        bg.addColorStop(1, '#0d161c');
      } else if (idx === 1) {
        bg.addColorStop(0, '#102430');
        bg.addColorStop(0.55, '#274d59');
        bg.addColorStop(1, '#1a1612');
      } else if (idx === 2) {
        bg.addColorStop(0, '#132a28');
        bg.addColorStop(0.55, '#2f5c52');
        bg.addColorStop(1, '#16140f');
      } else {
        bg.addColorStop(0, '#2c1712');
        bg.addColorStop(0.45, '#593320');
        bg.addColorStop(0.75, '#b8945a');
        bg.addColorStop(1, '#17110b');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (idx === 0) {
        // 第 1 幕：台灣島輪廓＋太北紫黑妖霧蔓延
        ctx.fillStyle = '#3d634d';
        ctx.strokeStyle = '#d9b252';
        ctx.lineWidth = 3;
        drawTaiwanSilhouette(ctx, cx, cy, 1.08);

        // 北部擴散的紫黑魔霧
        const mistR = 40 + Math.min(180, t * 38);
        const mGrad = ctx.createRadialGradient(cx + 22, cy - 110, 10, cx + 22, cy - 110, mistR);
        mGrad.addColorStop(0, 'rgba(139, 32, 168, 0.85)');
        mGrad.addColorStop(0.55, 'rgba(58, 12, 82, 0.55)');
        mGrad.addColorStop(1, 'rgba(20, 8, 30, 0)');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.arc(cx + 22, cy - 110, mistR, 0, Math.PI * 2);
        ctx.fill();

        // 紅光閃爍的封鎖關隘標記
        const blink = 0.5 + 0.5 * Math.sin(t * 7);
        ctx.fillStyle = `rgba(239, 68, 68, ${blink})`;
        for (const [gx, gy] of [
          [cx - 18, cy + 40],
          [cx - 12, cy - 22],
          [cx + 14, cy - 84],
        ]) {
          ctx.beginPath();
          ctx.arc(gx, gy, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (idx === 1) {
        // 第 2 幕：高熊港月夜＋主角神博羊拔劍特寫
        ctx.fillStyle = 'rgba(255, 244, 206, 0.16)';
        ctx.beginPath();
        ctx.arc(cx, cy - 20, 115, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(cx, cy - 20, 74, 0, Math.PI * 2);
        ctx.fill();

        const bob = Math.sin(t * 3.5) * 4;
        ctx.drawImage(sheepSprite, cx - 98, cy - 86 + bob, 196, 196);

        // 旋轉金青劍氣環
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 216, 130, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 78, 95, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (idx === 2) {
        // 第 3 幕：未來夥伴王翼川、舞思瑤與凰潔小靈齊現身
        const sp = Math.floor(t * 4) % 2 === 0 ? spiritSprite0 : spiritSprite1;
        const bob = Math.sin(t * 4) * 6;

        ctx.drawImage(bearSprite, cx - 252, cy - 76, 172, 172);
        ctx.drawImage(sheepSprite, cx - 94, cy - 92, 188, 188);
        ctx.drawImage(magpieSprite, cx + 80, cy - 76, 172, 172);
        ctx.drawImage(sp, cx - 134, cy - 132 + bob, 92, 92);

        // 夥伴名牌
        ctx.font = 'bold 28px "Noto Serif TC", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f5d882';
        ctx.fillText('黑熊金剛・王翼川', cx - 166, cy + 114);
        ctx.fillText('清風劍俠・神博羊', cx, cy + 118);
        ctx.fillText('藍鵲靈使・舞思瑤', cx + 166, cy + 114);
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText('✨ 凰潔小靈', cx - 88, cy - 136 + bob);
      } else {
        // 第 4 幕：北伐路線自高熊一路點亮至太北！
        ctx.fillStyle = '#486b4d';
        ctx.strokeStyle = '#f5d882';
        ctx.lineWidth = 3;
        drawTaiwanSilhouette(ctx, cx, cy, 1.05);

        const route = [
          { name: '高熊', x: cx - 20, y: cy + 92 },
          { name: '台楠', x: cx - 32, y: cy + 52 },
          { name: '台鐘', x: cx - 30, y: cy - 10 },
          { name: '花連', x: cx + 36, y: cy + 4 },
          { name: '桃源', x: cx - 6, y: cy - 72 },
          { name: '星北', x: cx + 10, y: cy - 96 },
          { name: '太北', x: cx + 22, y: cy - 116 },
        ];
        const progress = Math.min(1, t / 4.2);
        const visibleCount = Math.max(1, Math.ceil(progress * route.length));

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let i = 0; i < visibleCount; i++) {
          const pt = route[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.font = 'bold 26px "Noto Serif TC", serif';
        ctx.textAlign = 'left';
        for (let i = 0; i < visibleCount; i++) {
          const pt = route[i];
          ctx.fillStyle = i === route.length - 1 ? '#ef4444' : '#fef08a';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff8db';
          ctx.fillText(pt.name, pt.x + 12, pt.y + 4);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      unsubHd();
      window.removeEventListener('resize', resize);
    };
  }, [sceneIdx]);

  const current = INTRO_SCENES[sceneIdx] ?? INTRO_SCENES[0];
  const isLast = sceneIdx >= INTRO_SCENES.length - 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 72,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 24px 26px',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
        }}
      />
      {/* 1080p 水墨原畫柔光質感紋理層，讓開場動畫更具電影畫卷層次 */}
      <img
        src={sceneIdx === 1 ? './assets/bg-town.jpg' : sceneIdx === 2 ? './assets/bg-quest.jpg' : './assets/bg-title.jpg'}
        alt="序章山水紋理"
        className="hd-bg-drift"
        style={{
          position: 'absolute',
          inset: '-3%',
          width: '106%',
          height: '106%',
          objectFit: 'cover',
          opacity: 0.24,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* 上方幕次題匾與跳過按鈕 */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          className="wood-panel"
          style={{
            padding: '7px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ color: '#f5d882', fontWeight: 900, fontSize: 26 }}>
            {current.chapterTag}
          </span>
          <span style={{ color: '#fff8db', fontWeight: 900, fontSize: 34, letterSpacing: 2 }}>
            {current.title}
          </span>
        </div>

        <button
          type="button"
          className="ancient-btn"
          style={{ fontSize: 26 }}
          onClick={onComplete}
        >
          跳過序章 ⏭
        </button>
      </div>

      {/* 下方水墨字幕對話卷軸 */}
      <div
        className="wood-panel"
        style={{
          position: 'relative',
          zIndex: 5,
          width: 'min(1154px, 100%)',
          margin: '0 auto',
          padding: '18px 24px',
        }}
      >
        <p
          style={{
            fontSize: 35,
            lineHeight: 1.9,
            color: '#fff8e7',
            minHeight: 74,
            marginBottom: 14,
            letterSpacing: 1,
          }}
        >
          {current.narration}
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* 進度點 */}
          <div style={{ display: 'flex', gap: 8 }}>
            {INTRO_SCENES.map((s, i) => (
              <span
                key={s.chapterTag}
                style={{
                  width: i === sceneIdx ? 26 : 10,
                  height: 8,
                  borderRadius: 4,
                  background: i <= sceneIdx ? '#f5d882' : 'rgba(217, 178, 82, 0.28)',
                  transition: 'all 0.25s ease',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className={`ancient-btn ${isLast ? 'ancient-btn-crimson' : 'ancient-btn-jade'}`}
            style={{ padding: '8px 22px', fontSize: 30 }}
            onClick={() => {
              if (isLast) onComplete();
              else setSceneIdx((i) => i + 1);
            }}
          >
            {isLast ? '⚔️ 啟程進入南泰灣！' : '下一幕 ▸'}
          </button>
        </div>
      </div>
    </div>
  );
};
