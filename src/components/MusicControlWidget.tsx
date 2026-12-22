import React, { useEffect, useState } from 'react';
import {
  BGM_TRACK_NAMES,
  musicEngine,
  type AudioStateSnapshot,
} from '../audio/musicEngine';

interface MusicControlWidgetProps {
  variant?: 'inline' | 'floating';
}

export const MusicControlWidget: React.FC<MusicControlWidgetProps> = ({
  variant = 'floating',
}) => {
  const [snap, setSnap] = useState<AudioStateSnapshot>(() => musicEngine.getSnapshot());

  useEffect(() => {
    return musicEngine.subscribe(setSnap);
  }, []);

  const volLabel = snap.muted
    ? '靜音'
    : snap.volume >= 0.75
      ? '高'
      : snap.volume >= 0.45
        ? '中'
        : '低';

  const trackLabel = BGM_TRACK_NAMES[snap.currentTrack];
  const needsUnlock = !snap.muted && !snap.unlocked;

  const handlePrimaryClick = () => {
    if (needsUnlock) {
      musicEngine.enableAudio();
      musicEngine.playSfx('click');
      return;
    }
    musicEngine.toggleMute();
    if (snap.muted) {
      musicEngine.playSfx('click');
    }
  };

  if (variant === 'inline') {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <button
          type="button"
          className={`ancient-btn ${snap.muted ? '' : needsUnlock ? 'ancient-btn-crimson' : 'ancient-btn-jade'}`}
          style={{ fontSize: 17, padding: '3px 8px', letterSpacing: 0, whiteSpace: 'nowrap' }}
          onClick={handlePrimaryClick}
          title={needsUnlock ? '點擊開啟遊戲配樂與音效' : `配樂：${trackLabel}`}
        >
          {snap.muted ? '🔇' : needsUnlock ? '🔇 開聲' : '🔊'}
        </button>
        {!snap.muted && !needsUnlock && (
          <button
            type="button"
            className="ancient-btn"
            style={{ fontSize: 16, padding: '3px 7px', letterSpacing: 0, whiteSpace: 'nowrap' }}
            onClick={() => {
              musicEngine.cycleVolume();
              musicEngine.playSfx('click');
            }}
            title={`音量：${volLabel}｜${trackLabel}`}
          >
            {volLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 14,
        right: 14,
        zIndex: 82,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <button
        type="button"
        className={`ancient-btn ${snap.muted ? '' : needsUnlock ? 'ancient-btn-crimson' : 'ancient-btn-jade'}`}
        style={{
          fontSize: 18,
          padding: '5px 11px',
          letterSpacing: 0,
          borderRadius: 4,
          opacity: 0.94,
          whiteSpace: 'nowrap',
        }}
        onClick={handlePrimaryClick}
        title={
          snap.muted
            ? '開啟音樂'
            : needsUnlock
              ? '點擊開啟遊戲音樂與音效'
              : `現正演奏：${trackLabel}`
        }
      >
        {snap.muted ? '🔇' : needsUnlock ? '🔇 點擊開聲' : '🔊'}
      </button>
      {!snap.muted && !needsUnlock && (
        <button
          type="button"
          className="ancient-btn"
          style={{
            fontSize: 16,
            padding: '5px 10px',
            letterSpacing: 0,
            borderRadius: 4,
            opacity: 0.9,
          }}
          onClick={() => {
            musicEngine.cycleVolume();
            musicEngine.playSfx('click');
          }}
          title={`切換音量（目前：${volLabel}）`}
        >
          ♪{volLabel}
        </button>
      )}
    </div>
  );
};
