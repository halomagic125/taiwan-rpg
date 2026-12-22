import React, { useEffect, useRef, useState } from 'react';
import {
  drawHeroBattleArt,
  drawSpiritPixelArt,
  subscribeHdAssetsReady,
} from '../graphics/pixelArt';

interface EndingCutsceneProps {
  onComplete: () => void;
}

interface EndingAct {
  tag: string;
  title: string;
  speaker?: string;
  narration: string;
  durationMs: number;
  ominous?: boolean;
}

const ENDING_ACTS: EndingAct[] = [
  {
    tag: '結局・一（太北選戰凱旋）',
    title: '洋流破霧・太北研究院啟航',
    narration:
      '歷經 2024 議堂風雨、2025 跟監恐嚇與罷免風暴，一路苦戰挺進 2026 太北市選戰——神博羊一行終以信念驅散了「九幽幻象魔尊」的迷霧！選後眾人於太北扎根「太北研究院」，持續與市民並肩深耕公共議題……',
    durationMs: 6500,
    ominous: false,
  },
  {
    tag: '結局・二（異變）',
    title: '風雲驟變・海外黑潮逼近',
    narration:
      '然而，就在太北城萬家燈火慶賀和平之夜——跨越台灣海峽與浩瀚大洋的遙遠「海外大陸」深處，滔天黑霧撕裂蒼穹！無數漆黑魔艦正自異域大陸海岸集結啟航，直指寶島台灣……',
    durationMs: 6500,
    ominous: true,
  },
  {
    tag: '伏筆・三',
    title: '彼岸魔皇・大陸諸王甦醒',
    speaker: '海外大陸魔皇（黑影）',
    narration:
      '「桀桀……派去干擾台灣選戰與散播迷霧的九幽魔尊，竟敗在神博羊這群小輩手裡？傳令海外諸大陸魔王即刻渡海集結——下一戰，本座將親率百萬魔軍跨海攻打台灣！」',
    durationMs: 6800,
    ominous: true,
  },
  {
    tag: '未完待續',
    title: '第一部完・跨海大戰將臨',
    speaker: '神博羊',
    narration:
      '海風驟急，神博羊與王翼川、舞思瑤、凰潔小靈並肩立於北海岸眺望黑雲彼端：「三年來的每次考驗都讓我們更加堅強——不管有多少海外大陸的魔王來犯，我們都會守住台灣！」——【未完待續・敬請期待第二部】',
    durationMs: 7000,
    ominous: true,
  },
];

export const EndingCutscene: React.FC<EndingCutsceneProps> = ({ onComplete }) => {
  const [actIdx, setActIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actIdxRef = useRef(actIdx);
  actIdxRef.current = actIdx;

  useEffect(() => {
    const dur = ENDING_ACTS[actIdx]?.durationMs ?? 6500;
    const timer = window.setTimeout(() => {
      if (actIdx < ENDING_ACTS.length - 1) {
        setActIdx((i) => i + 1);
      } else {
        onComplete();
      }
    }, dur);
    return () => window.clearTimeout(timer);
  }, [actIdx, onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (actIdxRef.current < ENDING_ACTS.length - 1) {
          setActIdx((i) => i + 1);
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

    const makeSprite = (drawFn: (c: CanvasRenderingContext2D) => void, size: number) => {
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      drawFn(off.getContext('2d')!);
      return off;
    };

    const sheep = makeSprite((c) => drawHeroBattleArt(c, 'shenboyang', 8, 0), 220);
    const bear = makeSprite((c) => drawHeroBattleArt(c, 'xiongbati', 8, 0), 200);
    const magpie = makeSprite((c) => drawHeroBattleArt(c, 'qingyuling', 8, 0), 200);
    const spirit = makeSprite((c) => drawSpiritPixelArt(c, 4, 0), 110);

    const refreshSprites = () => {
      drawHeroBattleArt(sheep.getContext('2d')!, 'shenboyang', 8, 0);
      drawHeroBattleArt(bear.getContext('2d')!, 'xiongbati', 8, 0);
      drawHeroBattleArt(magpie.getContext('2d')!, 'qingyuling', 8, 0);
      drawSpiritPixelArt(spirit.getContext('2d')!, 4, 0);
    };
    const unsubHd = subscribeHdAssetsReady(refreshSprites);

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const t = (now - start) / 1000;
      const idx = actIdxRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.44;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (idx === 0) {
        // 第 1 幕：璀璨朝陽照亮台灣＋四人凱旋
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#1f496e');
        bg.addColorStop(0.45, '#d9a45b');
        bg.addColorStop(0.72, '#f5d882');
        bg.addColorStop(1, '#263829');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // 朝陽光芒
        const sunGrad = ctx.createRadialGradient(cx, cy - 50, 20, cx, cy - 50, 280);
        sunGrad.addColorStop(0, 'rgba(255, 252, 224, 0.92)');
        sunGrad.addColorStop(1, 'rgba(245, 216, 130, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, w, h);

        const bob = Math.sin(t * 4) * 5;
        ctx.drawImage(bear, cx - 238, cy - 52, 166, 166);
        ctx.drawImage(sheep, cx - 90, cy - 66, 180, 180);
        ctx.drawImage(magpie, cx + 74, cy - 52, 166, 166);
        ctx.drawImage(spirit, cx - 130, cy - 110 + bob, 86, 86);

        // 飄飛金色花瓣
        for (let i = 0; i < 36; i++) {
          const px = ((i * 117 + t * 55) % (w + 40)) - 20;
          const py = ((i * 73 + t * 32) % (h + 40)) - 20;
          ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fff7ed';
          ctx.fillRect(px, py, 4, 4);
        }
      } else if (idx === 1) {
        // 第 2 幕：鏡頭拉遠跨越黑海——左側海外大陸集結魔艦指向右側台灣島！
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#09060d');
        bg.addColorStop(0.48, '#2b0f1b');
        bg.addColorStop(0.62, '#131d29');
        bg.addColorStop(1, '#080e17');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // 左側：陰暗龐大的「海外大陸」山脈陸塊
        ctx.fillStyle = '#140b14';
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.2);
        ctx.lineTo(w * 0.28, h * 0.26);
        ctx.lineTo(w * 0.34, h * 0.52);
        ctx.lineTo(w * 0.25, h * 0.72);
        ctx.lineTo(0, h * 0.78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 右側：孤懸海上的台灣寶島
        ctx.save();
        ctx.translate(w * 0.76, cy + 20);
        ctx.fillStyle = '#385e46';
        ctx.strokeStyle = '#f5d882';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(14, -78);
        ctx.bezierCurveTo(36, -55, 38, -5, 24, 42);
        ctx.bezierCurveTo(16, 70, 5, 84, -4, 76);
        ctx.bezierCurveTo(-18, 60, -34, 18, -32, -20);
        ctx.bezierCurveTo(-28, -50, -8, -72, 14, -78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 暗紅進軍箭頭與渡海魔艦群
        const shipShift = Math.min(w * 0.28, t * 44);
        for (let s = 0; s < 7; s++) {
          const sx = w * 0.31 + shipShift + (s % 3) * 34;
          const sy = h * 0.34 + s * 36 + Math.sin(t * 4 + s) * 4;
          // 魔艦剪影
          ctx.fillStyle = '#1f0b12';
          ctx.fillRect(sx - 16, sy, 32, 9);
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.moveTo(sx - 6, sy);
          ctx.lineTo(sx + 2, sy - 20);
          ctx.lineTo(sx + 10, sy);
          ctx.closePath();
          ctx.fill();
          // 船頭紅火
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(sx + 14, sy + 2, 4, 4);
        }

        ctx.font = 'bold 32px "Noto Serif TC", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('海外諸大陸・魔軍集結', w * 0.17, h * 0.48);
        ctx.fillStyle = '#fef08a';
        ctx.fillText('寶島台灣', w * 0.76, cy + 122);
      } else if (idx === 2) {
        // 第 3 幕：三尊巨型海外大陸魔王黑影在血紅雷電中睜開雙眼！
        const lightning = Math.sin(t * 14) > 0.88 ? 0.45 : 0;
        ctx.fillStyle = '#09040b';
        ctx.fillRect(0, 0, w, h);

        const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.55);
        glow.addColorStop(0, `rgba(153, 27, 27, ${0.42 + lightning})`);
        glow.addColorStop(1, 'rgba(8, 4, 12, 0.95)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // 繪製三尊巍峨魔王黑影（中：大陸魔皇；左／右：海外雙魔王）
        const lords = [
          { x: cx - 220, y: cy + 20, s: 0.82, eyeColor: '#a855f7' },
          { x: cx, y: cy - 18, s: 1.15, eyeColor: '#ef4444' },
          { x: cx + 220, y: cy + 20, s: 0.82, eyeColor: '#f59e0b' },
        ];

        for (const lord of lords) {
          ctx.save();
          ctx.translate(lord.x, lord.y);
          ctx.scale(lord.s, lord.s);
          // 巨角黑袍剪影
          ctx.fillStyle = '#110714';
          ctx.strokeStyle = lord.eyeColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-95, 130);
          ctx.lineTo(-70, -20);
          ctx.lineTo(-42, -55);
          ctx.lineTo(-75, -110); // 左魔角
          ctx.lineTo(-28, -75);
          ctx.lineTo(0, -100); // 王冠尖
          ctx.lineTo(28, -75);
          ctx.lineTo(75, -110); // 右魔角
          ctx.lineTo(42, -55);
          ctx.lineTo(70, -20);
          ctx.lineTo(95, 130);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // 緩緩睜開的發光猩紅魔眼！
          const eyeOpen = Math.min(1, t / 1.4);
          ctx.fillStyle = lord.eyeColor;
          ctx.shadowColor = lord.eyeColor;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.ellipse(-20, -35, 12, 5 * eyeOpen, 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(20, -35, 12, 5 * eyeOpen, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 閃電裂空
        if (lightning > 0) {
          ctx.strokeStyle = '#fecaca';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx + 120, 0);
          ctx.lineTo(cx + 75, h * 0.25);
          ctx.lineTo(cx + 110, h * 0.45);
          ctx.lineTo(cx + 50, h * 0.72);
          ctx.stroke();
        }
      } else {
        // 第 4 幕：四俠面朝黑海拔劍凝望，浮現「第一部・完 / 未完待續」
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0f1320');
        bg.addColorStop(0.5, '#3b242c');
        bg.addColorStop(0.72, '#1c3040');
        bg.addColorStop(1, '#120c08');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.drawImage(bear, cx - 238, cy - 22, 166, 166);
        ctx.drawImage(sheep, cx - 90, cy - 36, 180, 180);
        ctx.drawImage(magpie, cx + 74, cy - 22, 166, 166);
        ctx.drawImage(spirit, cx - 128, cy - 84 + Math.sin(t * 4) * 4, 86, 86);

        ctx.font = 'bold 53px "Noto Serif TC", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f5d882';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 14;
        ctx.fillText('— 第 一 部 ・ 完 —', cx, h * 0.22);
        ctx.font = 'bold 34px "Noto Serif TC", serif';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('海外諸大陸魔王渡海來襲・敬請期待《台灣奇譚・跨海決戰篇》', cx, h * 0.29);
        ctx.shadowBlur = 0;
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      unsubHd();
      window.removeEventListener('resize', resize);
    };
  }, [actIdx]);

  const current = ENDING_ACTS[actIdx] ?? ENDING_ACTS[0];
  const isLast = actIdx >= ENDING_ACTS.length - 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 74,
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
      {/* 第 1 幕與第 4 幕疊加 1080p 唯美山水原畫光韻 */}
      {(actIdx === 0 || actIdx === 3) && (
        <img
          src={actIdx === 0 ? './assets/bg-title.jpg' : './assets/bg-battle.jpg'}
          alt="結局山水紋理"
          className="hd-bg-drift"
          style={{
            position: 'absolute',
            inset: '-3%',
            width: '106%',
            height: '106%',
            objectFit: 'cover',
            opacity: actIdx === 0 ? 0.34 : 0.22,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      )}

      {/* 上方幕次與跳過 */}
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
          className={current.ominous ? 'wood-panel-crimson' : 'wood-panel'}
          style={{
            padding: '7px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ color: '#f5d882', fontWeight: 900, fontSize: 26 }}>
            {current.tag}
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
          前往通關結算 ⏭
        </button>
      </div>

      {/* 下方結局旁白與伏筆對話框 */}
      <div
        className={current.ominous ? 'wood-panel-crimson' : 'wood-panel'}
        style={{
          position: 'relative',
          zIndex: 5,
          width: 'min(1154px, 100%)',
          margin: '0 auto',
          padding: '18px 24px',
        }}
      >
        {current.speaker && (
          <div
            style={{
              fontSize: 30,
              fontWeight: 900,
              color: current.ominous ? '#fca5a5' : '#f5d882',
              marginBottom: 6,
            }}
          >
            【{current.speaker}】
          </div>
        )}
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
          <div style={{ display: 'flex', gap: 8 }}>
            {ENDING_ACTS.map((a, i) => (
              <span
                key={a.tag}
                style={{
                  width: i === actIdx ? 26 : 10,
                  height: 8,
                  borderRadius: 4,
                  background: i <= actIdx ? '#f5d882' : 'rgba(217, 178, 82, 0.28)',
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
              else setActIdx((i) => i + 1);
            }}
          >
            {isLast ? '✦ 查看全島制霸結算頁' : '下一幕 ▸'}
          </button>
        </div>
      </div>
    </div>
  );
};
