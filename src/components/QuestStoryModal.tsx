import React, { useEffect, useRef, useState } from 'react';
import type { QuestCutsceneDef } from '../data/quests';
import { drawHeroBattleArt, subscribeHdAssetsReady } from '../graphics/pixelArt';

interface QuestStoryModalProps {
  cutscene: QuestCutsceneDef;
  onComplete: () => void;
}

export const QuestStoryModal: React.FC<QuestStoryModalProps> = ({
  cutscene,
  onComplete,
}) => {
  const [lineIndex, setLineIndex] = useState(0);
  const [blastFlash, setBlastFlash] = useState(false);
  const heroSpriteRef = useRef<HTMLCanvasElement | null>(null);

  const currentLine = cutscene.lines[lineIndex] ?? cutscene.lines[0];
  const isLastLine = lineIndex >= cutscene.lines.length - 1;

  useEffect(() => {
    const canvas = heroSpriteRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const render = () => drawHeroBattleArt(ctx, 'shenboyang', 7, 0);
    render();
    return subscribeHdAssetsReady(render);
  }, []);

  // 若為炸開山洞隧道劇情，於第 2 句（爆破瞬間）觸發全畫面震撼閃光與震動！
  useEffect(() => {
    if (cutscene.isBlastEffect && lineIndex === 1) {
      setBlastFlash(true);
      const timer = window.setTimeout(() => setBlastFlash(false), 750);
      return () => window.clearTimeout(timer);
    }
  }, [cutscene.isBlastEffect, lineIndex]);

  const handleAdvance = () => {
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
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className={blastFlash ? 'battle-ultimate-shake' : ''}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 54,
        overflow: 'hidden',
        background: '#0c1210',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        gap: 16,
      }}
    >
      {/* 1080p 仙俠山洞瀑布秘境背景 */}
      <img
        src="./assets/bg-quest.jpg"
        alt="秘境場景"
        className="hd-bg-drift"
        style={{
          position: 'absolute',
          inset: '-3%',
          width: '106%',
          height: '106%',
          objectFit: 'cover',
          opacity: blastFlash ? 0.2 : 0.72,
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
          background: blastFlash
            ? 'radial-gradient(circle, rgba(255, 240, 180, 0.96), rgba(234, 88, 12, 0.92))'
            : 'radial-gradient(circle at 50% 42%, rgba(16, 22, 18, 0.25), rgba(8, 10, 8, 0.78) 85%)',
          transition: 'background 0.2s ease',
        }}
      />

      {/* 劇情抬頭 */}
      <div
        className={cutscene.isBlastEffect ? 'wood-panel-crimson' : 'wood-panel-jade'}
        style={{
          position: 'relative',
          zIndex: 4,
          padding: '8px 28px',
          textAlign: 'center',
          borderColor: cutscene.accentColor,
        }}
      >
        <div style={{ fontSize: 24, color: cutscene.accentColor, letterSpacing: 2 }}>
          {cutscene.badge}
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color: '#fff8db', letterSpacing: 3 }}>
          {cutscene.icon} {cutscene.title}
        </div>
      </div>

      {/* 主角帥氣立繪＋奇遇靈境徽章並肩呈現 */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        <canvas
          ref={heroSpriteRef}
          width={512}
          height={512}
          className="hd-hero-breathe"
          style={{
            display: 'block',
            width: 190,
            height: 190,
            filter: 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.78))',
          }}
        />
        <div
          className="hd-spirit-float"
          style={{
            width: 124,
            height: 124,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 78,
            background: `radial-gradient(circle, ${cutscene.accentColor}55, rgba(16, 12, 8, 0.88) 72%)`,
            border: `2.5px solid ${cutscene.accentColor}`,
            boxShadow: `0 0 36px ${cutscene.accentColor}77, inset 0 0 18px rgba(255,255,255,0.22)`,
          }}
        >
          {cutscene.icon}
        </div>
      </div>

      {/* 古風對話框 */}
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
          <span
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: cutscene.accentColor,
              letterSpacing: 1,
            }}
          >
            【{currentLine.speaker}】
          </span>
          <span style={{ fontSize: 24, color: '#c4b18e' }}>
            {lineIndex + 1} / {cutscene.lines.length}
          </span>
        </div>

        <p
          style={{
            fontSize: 34,
            lineHeight: 1.82,
            color: '#fff8e7',
            minHeight: 74,
            marginBottom: 16,
          }}
        >
          {currentLine.text}
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className={`ancient-btn ${
              isLastLine
                ? cutscene.isBlastEffect
                  ? 'ancient-btn-crimson'
                  : 'ancient-btn-jade'
                : ''
            }`}
            style={{ padding: '10px 24px', fontSize: 32 }}
            onClick={handleAdvance}
          >
            {isLastLine ? cutscene.confirmLabel : '繼續對話 ▸'}
          </button>
        </div>
      </div>
    </div>
  );
};
