import React, { useEffect, useRef } from 'react';
import {
  drawHeroBattleArt,
  drawSpiritPixelArt,
  subscribeHdAssetsReady,
} from '../graphics/pixelArt';
import type { ChapterNumber } from '../types/game';

interface TitleScreenProps {
  hasSave: boolean;
  savedChapter: ChapterNumber;
  savedLeadLevel: number;
  savedTotalWins: number;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onWatchIntroOnly: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  savedLeadLevel,
  onStartNewGame,
  onContinueGame,
  onWatchIntroOnly,
}) => {
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hero1Ref = useRef<HTMLCanvasElement | null>(null);
  const hero2Ref = useRef<HTMLCanvasElement | null>(null);
  const hero3Ref = useRef<HTMLCanvasElement | null>(null);
  const spiritRef = useRef<HTMLCanvasElement | null>(null);

  // 疊加於 1080p 仙俠山水畫作之上的柔和落梅花瓣、金螢與仙嵐粒子層
  useEffect(() => {
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // 輕薄流雲霧靄
      for (let c = 0; c < 3; c++) {
        const cx = ((w * (0.33 * c) + t * (12 + c * 4)) % (w + 460)) - 230;
        const cy = h * (0.64 + c * 0.08);
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
        grad.addColorStop(0, 'rgba(255, 248, 224, 0.14)');
        grad.addColorStop(1, 'rgba(255, 248, 224, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - 240, cy - 80, 480, 160);
      }

      // 飄落淡粉梅花花瓣
      for (let i = 0; i < 22; i++) {
        const px = ((i * 139 + t * (28 + (i % 4) * 7)) % (w + 60)) - 30;
        const py = ((i * 89 + t * (22 + (i % 3) * 6)) % (h + 60)) - 30;
        const rot = t * 1.4 + i * 0.9;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 214, 224, 0.72)' : 'rgba(255, 238, 242, 0.6)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 閃爍金色仙螢靈塵
      for (let i = 0; i < 32; i++) {
        const fx = ((i * 173 + Math.sin(t * 0.7 + i) * 35) % w + w) % w;
        const fy = ((i * 97 - t * (10 + (i % 3) * 4)) % h + h) % h;
        const alpha = 0.22 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 1.3));
        const r = 2 + (i % 3) * 1.1;
        ctx.save();
        ctx.fillStyle = `rgba(255, 234, 152, ${alpha})`;
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // 封面三位主角＋守護精靈 1080p 唯美立繪渲染（支援原畫載入後即時更新）
  useEffect(() => {
    const renderSprites = () => {
      const c1 = hero1Ref.current?.getContext('2d');
      const c2 = hero2Ref.current?.getContext('2d');
      const c3 = hero3Ref.current?.getContext('2d');
      const cs = spiritRef.current?.getContext('2d');
      if (c1) drawHeroBattleArt(c1, 'xiongbati', 6, 0);
      if (c2) drawHeroBattleArt(c2, 'shenboyang', 7, 0);
      if (c3) drawHeroBattleArt(c3, 'qingyuling', 6, 0);
      if (cs) drawSpiritPixelArt(cs, 3, 0);
    };
    renderSprites();
    const unsub = subscribeHdAssetsReady(renderSprites);
    return () => unsub();
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 70,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '38px 20px 36px',
        background: '#11181c',
      }}
    >
      {/* 1080p 手繪古風御山暮色閣樓封面原畫 */}
      <img
        src="./assets/bg-title.jpg"
        alt="台灣奇譚水墨封面"
        className="hd-bg-drift"
        style={{
          position: 'absolute',
          inset: '-3%',
          width: '106%',
          height: '106%',
          objectFit: 'cover',
          objectPosition: 'center 35%',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {/* 柔暗邊緣暈影，襯托金色題匾與角色光彩 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(18, 12, 8, 0.12) 0%, rgba(14, 10, 7, 0.56) 72%, rgba(10, 7, 5, 0.84) 100%)',
        }}
      />

      {/* 動態落梅與金螢畫布 */}
      <canvas
        ref={particleCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* 上方古風主標題 */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          textAlign: 'center',
          marginTop: 10,
        }}
      >
        <h1
          style={{
            fontSize: 88,
            fontWeight: 900,
            color: '#fef08a',
            letterSpacing: 16,
            paddingLeft: 16,
            textShadow:
              '0 5px 0 #3b200d, 0 12px 32px rgba(0, 0, 0, 0.92), 0 0 42px rgba(245, 216, 130, 0.55)',
            marginBottom: 8,
            lineHeight: 1.05,
          }}
        >
          台灣奇譚
        </h1>
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            color: '#fff8e7',
            letterSpacing: 12,
            paddingLeft: 12,
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.96), 0 0 18px rgba(217, 178, 82, 0.5)',
          }}
        >
          神博羊劍俠傳
        </div>
      </div>

      {/* 中央三位主角＋守護精靈純淨原畫展示（無多餘牌匾遮擋） */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 18,
          margin: '4px 0',
          maxWidth: '100%',
        }}
      >
        <div className="hd-hero-breathe-slow">
          <canvas
            ref={hero1Ref}
            width={512}
            height={512}
            style={{
              display: 'block',
              width: 196,
              height: 196,
              filter: 'drop-shadow(0 14px 24px rgba(0,0,0,0.78))',
            }}
          />
        </div>

        <div style={{ position: 'relative' }} className="hd-hero-breathe">
          <canvas
            ref={spiritRef}
            width={384}
            height={384}
            className="hd-spirit-float"
            style={{
              position: 'absolute',
              left: -46,
              top: -12,
              width: 96,
              height: 96,
              filter: 'drop-shadow(0 0 18px rgba(103, 232, 249, 0.85))',
              zIndex: 3,
            }}
          />
          <canvas
            ref={hero2Ref}
            width={512}
            height={512}
            style={{
              display: 'block',
              width: 236,
              height: 236,
              filter:
                'drop-shadow(0 16px 28px rgba(0,0,0,0.85)) drop-shadow(0 0 22px rgba(245, 216, 130, 0.28))',
            }}
          />
        </div>

        <div className="hd-hero-breathe-delay">
          <canvas
            ref={hero3Ref}
            width={512}
            height={512}
            style={{
              display: 'block',
              width: 196,
              height: 196,
              filter: 'drop-shadow(0 14px 24px rgba(0,0,0,0.78))',
            }}
          />
        </div>
      </div>

      {/* 下方俐落商業遊戲風開始選單（單行簡潔、無多餘文字） */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          width: 'min(380px, 88%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 11,
          textAlign: 'center',
        }}
      >
        {hasSave ? (
          <>
            <button
              type="button"
              className="ancient-btn ancient-btn-jade"
              style={{
                padding: '12px 24px',
                fontSize: 30,
                letterSpacing: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.65)',
              }}
              onClick={onContinueGame}
            >
              <span>繼續遊戲</span>
              <span
                style={{
                  fontSize: 17,
                  letterSpacing: 1,
                  color: '#fef08a',
                  background: 'rgba(12, 26, 22, 0.72)',
                  border: '1px solid rgba(245, 216, 130, 0.55)',
                  padding: '2px 8px',
                  borderRadius: 3,
                }}
              >
                Lv.{savedLeadLevel}
              </span>
            </button>
            <button
              type="button"
              className="ancient-btn ancient-btn-crimson"
              style={{
                padding: '11px 24px',
                fontSize: 28,
                letterSpacing: 6,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.65)',
              }}
              onClick={onStartNewGame}
            >
              新的開始
            </button>
            <button
              type="button"
              className="ancient-btn"
              style={{
                padding: '8px 20px',
                fontSize: 22,
                letterSpacing: 5,
                background: 'rgba(24, 14, 9, 0.76)',
                backdropFilter: 'blur(4px)',
              }}
              onClick={onWatchIntroOnly}
            >
              序章回顧
            </button>
          </>
        ) : (
          <button
            type="button"
            className="ancient-btn ancient-btn-crimson"
            style={{
              padding: '14px 28px',
              fontSize: 34,
              letterSpacing: 8,
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.72)',
            }}
            onClick={onStartNewGame}
          >
            開始遊戲
          </button>
        )}
      </div>
    </div>
  );
};
