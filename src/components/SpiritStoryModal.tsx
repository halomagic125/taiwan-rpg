import React, { useEffect, useRef, useState } from 'react';
import { SPIRIT_COMPANION_INFO } from '../data/story';
import {
  drawHeroBattleArt,
  drawSpiritPixelArt,
  subscribeHdAssetsReady,
} from '../graphics/pixelArt';

interface SpiritStoryModalProps {
  onComplete: () => void;
}

export const SpiritStoryModal: React.FC<SpiritStoryModalProps> = ({ onComplete }) => {
  const [lineIndex, setLineIndex] = useState(0);
  const spriteRef = useRef<HTMLCanvasElement | null>(null);
  const heroRef = useRef<HTMLCanvasElement | null>(null);

  const lines = SPIRIT_COMPANION_INFO.storyLines;
  const currentLine = lines[lineIndex] ?? lines[0];
  const isLastLine = lineIndex >= lines.length - 1;

  useEffect(() => {
    const render = () => {
      const ctx = spriteRef.current?.getContext('2d');
      if (ctx) drawSpiritPixelArt(ctx, 7, 0);
      const hctx = heroRef.current?.getContext('2d');
      if (hctx) drawHeroBattleArt(hctx, 'shenboyang', 7, 0);
    };
    render();
    return subscribeHdAssetsReady(render);
  }, []);

  const handleNext = () => {
    if (isLastLine) {
      onComplete();
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 52,
        overflow: 'hidden',
        background: '#091410',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        gap: 16,
      }}
    >
      {/* 1080p 碧潭飛瀑仙境背景 */}
      <img
        src="./assets/bg-quest.jpg"
        alt="仙靈秘境背景"
        className="hd-bg-drift"
        style={{
          position: 'absolute',
          inset: '-3%',
          width: '106%',
          height: '106%',
          objectFit: 'cover',
          opacity: 0.72,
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
            'radial-gradient(circle at 50% 42%, rgba(16, 48, 38, 0.25), rgba(8, 12, 10, 0.78) 85%)',
        }}
      />

      {/* 劇情抬頭 */}
      <div
        className="wood-panel-jade"
        style={{
          position: 'relative',
          zIndex: 4,
          padding: '8px 28px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 24, color: '#a7f3d0', letterSpacing: 2 }}>
          初期奇遇・守護精靈結緣
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color: '#fef08a', letterSpacing: 3 }}>
          ✨ {SPIRIT_COMPANION_INFO.name}・{SPIRIT_COMPANION_INFO.title} ✨
        </div>
      </div>

      {/* 主角神博羊與凰潔小靈 1080p 唯美相遇舞台 */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        <canvas
          ref={heroRef}
          width={512}
          height={512}
          className="hd-hero-breathe"
          style={{
            display: 'block',
            width: 204,
            height: 204,
            filter: 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.78))',
          }}
        />
        <div
          style={{
            padding: 14,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(103, 232, 249, 0.36), rgba(74, 222, 128, 0.1) 65%, transparent 80%)',
            boxShadow: '0 0 36px rgba(74, 222, 128, 0.32)',
          }}
        >
          <canvas
            ref={spriteRef}
            width={384}
            height={384}
            className="hd-spirit-float"
            style={{ display: 'block', width: 176, height: 176 }}
          />
        </div>
      </div>

      {/* 古風劇情對話框 */}
      <div
        className="wood-panel"
        style={{
          position: 'relative',
          zIndex: 4,
          width: 'min(1066px, 100%)',
          padding: '18px 22px',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            paddingBottom: 6,
            borderBottom: '1px solid rgba(217, 178, 82, 0.4)',
          }}
        >
          <span style={{ fontSize: 32, fontWeight: 900, color: '#a7f3d0', letterSpacing: 1 }}>
            【{currentLine.speaker}】
          </span>
          <span style={{ fontSize: 24, color: '#c4b18e' }}>
            {lineIndex + 1} / {lines.length}
          </span>
        </div>

        <p
          style={{
            fontSize: 34,
            lineHeight: 1.8,
            color: '#fff8e7',
            minHeight: 74,
            marginBottom: 16,
          }}
        >
          「{currentLine.text}」
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className={`ancient-btn ${isLastLine ? 'ancient-btn-jade' : ''}`}
            style={{ padding: '10px 24px', fontSize: 32 }}
            onClick={handleNext}
          >
            {isLastLine ? '✨ 與凰潔小靈結伴同行！' : '繼續對話 ▸'}
          </button>
        </div>
      </div>
    </div>
  );
};
