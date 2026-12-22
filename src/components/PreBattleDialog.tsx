import React, { useEffect, useRef, useState } from 'react';
import { drawEnemyPixelArt, subscribeHdAssetsReady } from '../graphics/pixelArt';
import type { BossEncounterDef } from '../types/game';

interface PreBattleDialogProps {
  boss: BossEncounterDef;
  onStartBattle: () => void;
  onCancel: () => void;
}

export const PreBattleDialog: React.FC<PreBattleDialogProps> = ({
  boss,
  onStartBattle,
  onCancel,
}) => {
  const [lineIndex, setLineIndex] = useState(0);
  const spriteRef = useRef<HTMLCanvasElement | null>(null);

  const mainBoss = boss.enemies.find((e) => e.isBoss) ?? boss.enemies[0];
  const currentLine = boss.preBattleLines[lineIndex] ?? boss.preBattleLines[0];
  const isLastLine = lineIndex >= boss.preBattleLines.length - 1;

  useEffect(() => {
    const canvas = spriteRef.current;
    if (!canvas || !mainBoss) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const render = () => drawEnemyPixelArt(ctx, mainBoss.spriteKey, 8);
    render();
    return subscribeHdAssetsReady(render);
  }, [mainBoss]);

  const handleAdvance = () => {
    if (isLastLine) {
      onStartBattle();
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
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
        zIndex: 50,
        overflow: 'hidden',
        background: '#120a09',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        gap: 16,
      }}
    >
      {/* 1080p 古風仙俠戰場原畫（緋紅暮靄對決氛圍） */}
      <img
        src="./assets/bg-battle.jpg"
        alt="決戰對峙背景"
        className="hd-bg-drift"
        style={{
          position: 'absolute',
          inset: '-3%',
          width: '106%',
          height: '106%',
          objectFit: 'cover',
          opacity: 0.62,
          filter: 'saturate(0.85) contrast(1.08)',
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
            'radial-gradient(circle at 50% 42%, rgba(72, 18, 18, 0.34), rgba(10, 6, 5, 0.84) 85%)',
        }}
      />

      {/* 地點與關主名號 */}
      <div
        className="wood-panel-crimson"
        style={{
          position: 'relative',
          zIndex: 4,
          padding: '8px 28px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 24, color: '#fde68a', letterSpacing: 2 }}>
          {boss.locationName}
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color: '#fff5d6', letterSpacing: 3 }}>
          ⚔️ {boss.title} ⚔️
        </div>
      </div>

      {/* Boss 1080p 高精細立繪 */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          padding: 14,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(217, 178, 82, 0.28), rgba(20, 10, 8, 0.12) 70%)',
        }}
      >
        <canvas
          ref={spriteRef}
          width={512}
          height={512}
          className="hd-boss-float"
          style={{
            display: 'block',
            width: 232,
            height: 232,
            filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.8))',
          }}
        />
      </div>

      {/* 開戰前復古對話框 */}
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
          <span style={{ fontSize: 32, fontWeight: 900, color: '#f5d882', letterSpacing: 1 }}>
            【{currentLine.speaker}】
          </span>
          <span style={{ fontSize: 24, color: '#c4b18e' }}>
            {lineIndex + 1} / {boss.preBattleLines.length}
          </span>
        </div>

        <p
          style={{
            fontSize: 34,
            lineHeight: 1.8,
            color: '#fff8e7',
            minHeight: 68,
            marginBottom: 16,
          }}
        >
          「{currentLine.text}」
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button type="button" className="ancient-btn" onClick={onCancel}>
            暫退整裝
          </button>

          <button
            type="button"
            className={`ancient-btn ${isLastLine ? 'ancient-btn-crimson' : 'ancient-btn-jade'}`}
            style={{ padding: '10px 24px', fontSize: 32 }}
            onClick={handleAdvance}
          >
            {isLastLine ? '⚔️ 拔劍迎戰！' : '繼續對話 ▸'}
          </button>
        </div>
      </div>
    </div>
  );
};
