import React, { useEffect, useRef, useState } from 'react';
import { getEffectiveStats } from '../data/party';
import { HERO_RECRUITMENT_EVENTS } from '../data/story';
import {
  drawHeroBattleArt,
  drawSpiritPixelArt,
  subscribeHdAssetsReady,
} from '../graphics/pixelArt';
import type { PartyMember, RecruitableCompanionId } from '../types/game';

interface HeroJoinEventModalProps {
  companionId: RecruitableCompanionId;
  joinedMember?: PartyMember;
  isReplay?: boolean;
  onComplete: () => void;
}

const ENTRANCE_DURATION_MS = 3000;

export const HeroJoinEventModal: React.FC<HeroJoinEventModalProps> = ({
  companionId,
  joinedMember,
  isReplay = false,
  onComplete,
}) => {
  const eventDef = HERO_RECRUITMENT_EVENTS[companionId];
  const [phase, setPhase] = useState<'ANIMATION' | 'STORY'>('ANIMATION');
  const [lineIndex, setLineIndex] = useState(0);

  const animCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroPortraitRef = useRef<HTMLCanvasElement | null>(null);
  const leadMiniRef = useRef<HTMLCanvasElement | null>(null);

  const currentLine = eventDef.storyLines[lineIndex] ?? eventDef.storyLines[0];
  const isLastLine = lineIndex >= eventDef.storyLines.length - 1;

  // 階段一：3 秒全螢幕仙俠破空登場演武動畫（Canvas 高幀率特效）
  useEffect(() => {
    if (phase !== 'ANIMATION') return;

    const canvas = animCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // 離屏角色高精細立繪（支援 1080p 原畫非同步載入後即時刷新）
    const spriteOff = document.createElement('canvas');
    spriteOff.width = 512;
    spriteOff.height = 512;
    const drawTargetSprite = () => {
      const sctx = spriteOff.getContext('2d')!;
      if (companionId === 'yulu') {
        drawSpiritPixelArt(sctx, 7, 0);
      } else {
        drawHeroBattleArt(sctx, companionId, 8, 0);
      }
    };
    drawTargetSprite();
    const unsubHd = subscribeHdAssetsReady(drawTargetSprite);

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / ENTRANCE_DURATION_MS);
      const t = elapsed / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.48;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 依角色主題繪製史詩級古風水墨漸層底幕
      const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, Math.max(w, h) * 0.72);
      if (companionId === 'xiongbati') {
        bg.addColorStop(0, '#4c1d0d');
        bg.addColorStop(0.48, '#240c08');
        bg.addColorStop(1, '#0c0504');
      } else if (companionId === 'qingyuling') {
        bg.addColorStop(0, '#10375c');
        bg.addColorStop(0.5, '#0b1c36');
        bg.addColorStop(1, '#050b18');
      } else {
        bg.addColorStop(0, '#0f4c3a');
        bg.addColorStop(0.5, '#092420');
        bg.addColorStop(1, '#040f0d');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 旋轉仙俠八卦法陣光輪
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * (companionId === 'xiongbati' ? 0.55 : -0.7));
      const ringR = Math.min(w, h) * (0.28 + Math.sin(p * Math.PI) * 0.08);
      ctx.strokeStyle = eventDef.accentColor;
      ctx.globalAlpha = Math.min(0.75, p * 1.4);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([14, 10]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * ringR * 0.82, Math.sin(a) * ringR * 0.82);
        ctx.lineTo(Math.cos(a) * ringR * 1.12, Math.sin(a) * ringR * 1.12);
        ctx.stroke();
      }
      ctx.restore();

      // 專屬前奏破空特效（0.0 ~ 0.48）
      if (companionId === 'xiongbati') {
        // 王翼川：斜劈金紅巨斧裂空＋震地衝擊環＋飛石火星
        if (p < 0.55) {
          const sp = Math.min(1, p / 0.36);
          ctx.save();
          ctx.strokeStyle = '#fef08a';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 32;
          ctx.lineWidth = 24 * (1 - sp * 0.35);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(w * 0.82, h * 0.12);
          ctx.quadraticCurveTo(
            cx + 40,
            cy - 40,
            w * 0.82 - (w * 0.64) * sp,
            h * 0.12 + (h * 0.72) * sp
          );
          ctx.stroke();
          ctx.restore();
        }
        // 落地金紅震波環
        if (p > 0.34) {
          const rp = Math.min(1, (p - 0.34) / 0.55);
          for (let k = 0; k < 3; k++) {
            const r = Math.max(10, (rp - k * 0.12) * Math.max(w, h) * 0.52);
            if (rp > k * 0.12) {
              ctx.save();
              ctx.strokeStyle = k === 0 ? '#fef08a' : '#ef4444';
              ctx.globalAlpha = Math.max(0, 1 - rp) * 0.85;
              ctx.lineWidth = 6 - k * 1.5;
              ctx.beginPath();
              ctx.ellipse(cx, cy + 120, r, r * 0.28, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
        // 燃燒金紅火星粒子
        for (let i = 0; i < 42; i++) {
          const a = i * 2.39 + t * 1.6;
          const dist = ((i * 53 + t * 240) % (Math.min(w, h) * 0.58));
          const px = cx + Math.cos(a) * dist;
          const py = cy + Math.sin(a) * dist * 0.72;
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
          ctx.globalAlpha = 0.75;
          ctx.fillRect(px, py, 5, 5);
        }
        ctx.globalAlpha = 1;
      } else if (companionId === 'qingyuling') {
        // 舞思瑤：螺旋星辰藍風綢帶＋漫天飄逸台灣藍鵲飛羽
        ctx.save();
        for (let s = 0; s < 3; s++) {
          ctx.strokeStyle = s === 0 ? '#38bdf8' : s === 1 ? '#a5f3fc' : '#f5d882';
          ctx.lineWidth = 5 - s;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          for (let step = 0; step <= 48; step++) {
            const ang = step * 0.28 + t * 3.2 + s * 2.1;
            const rad = step * 7.5 * Math.min(1, p * 1.6);
            const sx = cx + Math.cos(ang) * rad;
            const sy = cy + Math.sin(ang) * rad * 0.62;
            if (step === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }
        ctx.restore();

        // 飄落藍鵲仙羽
        for (let i = 0; i < 34; i++) {
          const fx = ((i * 137 + t * 140) % (w + 120)) - 60;
          const fy = ((i * 83 + t * 75 + Math.sin(t * 3 + i) * 24) % (h + 80)) - 40;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(Math.sin(t * 2.2 + i) * 0.6 + 0.4);
          ctx.fillStyle = i % 3 === 0 ? '#e0f2fe' : '#2563eb';
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(8, 0, 4, 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // 凰潔小靈：碧玉晨露光球＋金翠彩蝶飛舞
        for (let i = 0; i < 36; i++) {
          const ang = (i / 36) * Math.PI * 2 + t * 1.2;
          const rad = 70 + ((i * 37 + t * 120) % (Math.min(w, h) * 0.45));
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad * 0.72;
          ctx.save();
          ctx.fillStyle = i % 2 === 0 ? '#6ee7b7' : '#fef08a';
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(px, py, 3.5 + (i % 3) * 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 0.32 起：角色 1080p 唯美立繪伴隨神光現身！
      if (p > 0.28) {
        const ep = Math.min(1, (p - 0.28) / 0.34);
        // 彈性緩動（easeOutBack）
        const c1 = 1.70158;
        const c3 = c1 + 1;
        const ease = 1 + c3 * Math.pow(ep - 1, 3) + c1 * Math.pow(ep - 1, 2);
        const spriteSize = Math.min(w * 0.52, h * 0.56, 360) * (0.45 + 0.55 * ease);
        const yOffset =
          companionId === 'xiongbati'
            ? (1 - ep) * -140
            : (1 - ep) * 70 + Math.sin(t * 4) * 5;

        // 角色背後神光光柱
        ctx.save();
        const beam = ctx.createRadialGradient(cx, cy, 16, cx, cy, spriteSize * 0.78);
        beam.addColorStop(0, 'rgba(255, 250, 224, 0.65)');
        beam.addColorStop(0.45, `${eventDef.accentColor}44`);
        beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.arc(cx, cy, spriteSize * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 繪製主角 1080p 立繪
        ctx.save();
        ctx.globalAlpha = Math.min(1, ep * 1.5);
        ctx.shadowColor = eventDef.accentColor;
        ctx.shadowBlur = 26;
        ctx.drawImage(
          spriteOff,
          cx - spriteSize * 0.5,
          cy - spriteSize * 0.52 + yOffset,
          spriteSize,
          spriteSize
        );
        ctx.restore();
      }

      // 登場瞬間震撼閃白（0.28 ~ 0.44）
      if (p >= 0.27 && p <= 0.46) {
        const flashAlpha = Math.sin(((p - 0.27) / 0.19) * Math.PI) * 0.85;
        ctx.fillStyle = `rgba(255, 250, 232, ${flashAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (p < 1) {
        rafId = requestAnimationFrame(render);
      } else {
        setPhase('STORY');
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      unsubHd();
      window.removeEventListener('resize', resize);
    };
  }, [companionId, eventDef.accentColor, phase]);

  // 階段二：繪製劇情互動雙角色立繪（新夥伴＋主角神博羊）
  useEffect(() => {
    if (phase !== 'STORY') return;

    const renderSprites = () => {
      const hctx = heroPortraitRef.current?.getContext('2d');
      if (hctx) {
        if (companionId === 'yulu') {
          drawSpiritPixelArt(hctx, 7, 0);
        } else {
          drawHeroBattleArt(hctx, companionId, 8, 0);
        }
      }
      const lctx = leadMiniRef.current?.getContext('2d');
      if (lctx) {
        drawHeroBattleArt(lctx, 'shenboyang', 7, 0);
      }
    };
    renderSprites();
    return subscribeHdAssetsReady(renderSprites);
  }, [companionId, phase]);

  const handleAdvanceStory = () => {
    if (phase === 'ANIMATION') {
      setPhase('STORY');
      return;
    }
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
        handleAdvanceStory();
      } else if (e.key === 'Escape' && phase === 'ANIMATION') {
        e.preventDefault();
        setPhase('STORY');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const effStats = joinedMember ? getEffectiveStats(joinedMember) : null;

  /* ==================== 階段一畫面：全螢幕演武登場動畫 ==================== */
  if (phase === 'ANIMATION') {
    return (
      <div
        onClick={() => setPhase('STORY')}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 76,
          overflow: 'hidden',
          cursor: 'pointer',
          background: '#090605',
        }}
      >
        <canvas
          ref={animCanvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
          }}
        />

        {/* 上方燙金書法登場捲軸 */}
        <div
          style={{
            position: 'relative',
            zIndex: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 28,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '4px 20px',
              background: 'rgba(130, 22, 22, 0.92)',
              border: '1.5px solid #f5d882',
              color: '#fef08a',
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 5,
              boxShadow: '0 4px 18px rgba(0, 0, 0, 0.7)',
              marginBottom: 8,
            }}
          >
            ✦ 新 夥 伴 登 場 演 出 ✦
          </div>
          <div
            className="ultimate-cutin-anim"
            style={
              {
                '--skill-dur': '3s',
                fontSize: 56,
                fontWeight: 900,
                color: '#fef08a',
                letterSpacing: 10,
                textShadow: `0 4px 0 #3b1c08, 0 0 28px ${eventDef.accentColor}`,
              } as React.CSSProperties
            }
          >
            {eventDef.calligraphyLine}
          </div>
        </div>

        {/* 下方名號橫幅與略過提示 */}
        <div
          style={{
            position: 'absolute',
            bottom: 34,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 6,
            textAlign: 'center',
            width: 'min(1006px, 92%)',
          }}
        >
          <div
            className="wood-panel-crimson"
            style={{
              padding: '10px 26px',
              display: 'inline-block',
              marginBottom: 8,
            }}
          >
            <div
              style={{
                fontSize: 40,
                fontWeight: 900,
                color: '#fff6d6',
                letterSpacing: 4,
              }}
            >
              ✨ {eventDef.entranceBanner} ✨
            </div>
          </div>
          <div style={{ fontSize: 24, color: '#e5d4b0', opacity: 0.85 }}>
            （點擊畫面或按 Enter 進入入隊劇情事件）
          </div>
        </div>
      </div>
    );
  }

  /* ==================== 階段二畫面：入隊專屬劇情事件＋夥伴檔案展板 ==================== */
  const isLeadSpeaking = currentLine.speaker.includes('神博羊');

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 76,
        overflow: 'auto',
        background:
          companionId === 'xiongbati'
            ? 'radial-gradient(circle at 50% 34%, rgba(92, 34, 16, 0.92), rgba(14, 8, 6, 0.96))'
            : companionId === 'qingyuling'
              ? 'radial-gradient(circle at 50% 34%, rgba(20, 56, 94, 0.92), rgba(8, 12, 22, 0.96))'
              : 'radial-gradient(circle at 50% 34%, rgba(18, 72, 56, 0.92), rgba(8, 14, 12, 0.96))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px 20px',
        gap: 14,
      }}
    >
      {/* 上方古風入隊事件標題匾 */}
      <div
        className="wood-panel-crimson"
        style={{
          padding: '8px 30px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 24, color: '#fde68a', letterSpacing: 3 }}>
          {isReplay ? '夥伴入隊回憶錄・重溫登場事件' : '新夥伴結緣事件・正式加入戰隊'}
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, color: '#fff8db', letterSpacing: 4 }}>
          ✦ {eventDef.name}・{eventDef.epithet} ✦
        </div>
      </div>

      {/* 中央雙欄：左側 1080p 立繪對望舞台 + 右側新夥伴能力檔案卡 */}
      <div
        style={{
          width: 'min(1362px, 100%)',
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 1.15fr) minmax(280px, 1fr)',
          gap: 18,
          alignItems: 'center',
        }}
      >
        {/* 雙人立繪舞台 */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 6,
            padding: '10px 8px 4px',
            borderRadius: 12,
            background: `radial-gradient(circle at 60% 52%, ${eventDef.accentColor}30, rgba(12, 8, 6, 0.15) 70%)`,
          }}
        >
          {/* 主角神博羊側影（對話時高亮） */}
          <div
            style={{
              textAlign: 'center',
              opacity: isLeadSpeaking ? 1 : 0.72,
              transform: isLeadSpeaking ? 'scale(1.04)' : 'scale(0.95)',
              transition: 'all 0.25s ease',
            }}
          >
            <canvas
              ref={leadMiniRef}
              width={512}
              height={512}
              className="hd-hero-breathe-slow"
              style={{
                display: 'block',
                width: 158,
                height: 158,
                filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.7))',
              }}
            />
            <span
              style={{
                fontSize: 23,
                color: '#f3ead6',
                background: 'rgba(20, 12, 8, 0.84)',
                padding: '1px 8px',
                border: '1px solid #d9b252',
              }}
            >
              神博羊
            </span>
          </div>

          {/* 新加入夥伴 1080p 大立繪（視覺主角） */}
          <div
            style={{
              textAlign: 'center',
              opacity: isLeadSpeaking ? 0.88 : 1,
              transform: isLeadSpeaking ? 'scale(0.98)' : 'scale(1.04)',
              transition: 'all 0.25s ease',
            }}
          >
            <canvas
              ref={heroPortraitRef}
              width={512}
              height={512}
              className={companionId === 'yulu' ? 'hd-spirit-float' : 'hd-hero-breathe'}
              style={{
                display: 'block',
                width: 224,
                height: 224,
                filter: `drop-shadow(0 12px 22px rgba(0, 0, 0, 0.78)) drop-shadow(0 0 18px ${eventDef.accentColor}66)`,
              }}
            />
            <span
              style={{
                fontSize: 26,
                fontWeight: 900,
                color: '#fef08a',
                background: 'rgba(112, 20, 20, 0.92)',
                padding: '2px 12px',
                border: '1.5px solid #f5d882',
              }}
            >
              ★ 新夥伴・{eventDef.name}
            </span>
          </div>
        </div>

        {/* 右側：夥伴入隊檔案與絕技一覽 */}
        <div
          className="wood-panel-jade"
          style={{
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(217, 178, 82, 0.4)',
              paddingBottom: 6,
            }}
          >
            <span style={{ fontSize: 30, fontWeight: 900, color: '#fef08a', letterSpacing: 1 }}>
              📜 夥伴能力檔案
            </span>
            {joinedMember && (
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  color: '#fff8db',
                  background: '#8f1d24',
                  border: '1px solid #f5d882',
                  padding: '1px 8px',
                }}
              >
                Lv.{joinedMember.level} 加入
              </span>
            )}
          </div>

          <div style={{ fontSize: 26, color: '#e2f7f0', lineHeight: 1.65 }}>
            <div>🗡️ {eventDef.weaponLabel}</div>
            <div>🧭 {eventDef.roleLabel}</div>
          </div>

          {effStats && joinedMember && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 6,
                background: 'rgba(12, 20, 18, 0.72)',
                border: '1px solid rgba(217, 178, 82, 0.35)',
                padding: '8px 10px',
                fontSize: 24,
                color: '#f3ead6',
              }}
            >
              <div>
                生命 <strong style={{ color: '#fca5a5' }}>{effStats.maxHp}</strong>
              </div>
              <div>
                真氣 <strong style={{ color: '#93c5fd' }}>{joinedMember.maxMp}</strong>
              </div>
              <div>
                速度 <strong style={{ color: '#fde047' }}>{effStats.spd}</strong>
              </div>
              <div>
                攻擊 <strong style={{ color: '#fdba74' }}>{effStats.atk}</strong>
              </div>
              <div>
                靈力 <strong style={{ color: '#c4b5fd' }}>{effStats.mag}</strong>
              </div>
              <div>
                防禦 <strong style={{ color: '#86efac' }}>{effStats.def}</strong>
              </div>
            </div>
          )}

          <div>
            <div
              style={{
                fontSize: 25,
                fontWeight: 900,
                color: '#f5d882',
                marginBottom: 5,
                letterSpacing: 1,
              }}
            >
              ✨ 招牌絕技
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {eventDef.signatureSkills.map((sk) => (
                <div
                  key={sk.name}
                  style={{
                    fontSize: 24,
                    background: 'rgba(18, 34, 30, 0.75)',
                    borderLeft: `3px solid ${eventDef.accentColor}`,
                    padding: '4px 8px',
                    color: '#f3ead6',
                  }}
                >
                  <strong style={{ color: '#fef08a' }}>【{sk.name}】</strong>
                  {sk.desc}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 下方古風入隊劇情對話框 */}
      <div
        className="wood-panel"
        style={{
          width: 'min(1362px, 100%)',
          padding: '16px 22px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            paddingBottom: 6,
            borderBottom: '1px solid rgba(217, 178, 82, 0.42)',
          }}
        >
          <span
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: isLeadSpeaking ? '#93c5fd' : '#fef08a',
              letterSpacing: 1,
            }}
          >
            【{currentLine.speaker}】
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="ancient-btn"
              style={{ padding: '3px 10px', fontSize: 23 }}
              onClick={() => setPhase('ANIMATION')}
            >
              🎬 重看登場動畫
            </button>
            <span style={{ fontSize: 24, color: '#c4b18e' }}>
              {lineIndex + 1} / {eventDef.storyLines.length}
            </span>
          </div>
        </div>

        <p
          style={{
            fontSize: 33,
            lineHeight: 1.82,
            color: '#fff8e7',
            minHeight: 62,
            marginBottom: 14,
          }}
        >
          「{currentLine.text}」
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className={`ancient-btn ${isLastLine ? 'ancient-btn-crimson' : 'ancient-btn-jade'}`}
            style={{ padding: '10px 26px', fontSize: 32 }}
            onClick={handleAdvanceStory}
          >
            {isLastLine
              ? isReplay
                ? '✓ 結束回憶'
                : `🤝 與「${eventDef.name}」並肩同行！`
              : '繼續對話 ▸'}
          </button>
        </div>
      </div>
    </div>
  );
};
