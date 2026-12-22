import React, { useEffect, useRef } from 'react';
import { getEffectiveStats } from '../data/party';
import { drawHeroBattleArt, subscribeHdAssetsReady } from '../graphics/pixelArt';
import type { HeroId, PartyMember } from '../types/game';

interface VictoryEndingScreenProps {
  party: PartyMember[];
  totalWins: number;
  gold: number;
  onContinueExplore: () => void;
  onRestartGame: () => void;
  onReplayEndingCutscene: () => void;
}

const EndingHeroSprite: React.FC<{ heroId: HeroId }> = ({ heroId }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const render = () => drawHeroBattleArt(ctx, heroId, 6, 0);
    render();
    return subscribeHdAssetsReady(render);
  }, [heroId]);
  return (
    <canvas
      ref={ref}
      width={512}
      height={512}
      className="hd-hero-breathe"
      style={{
        display: 'block',
        width: 152,
        height: 152,
        filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.65))',
      }}
    />
  );
};

export const VictoryEndingScreen: React.FC<VictoryEndingScreenProps> = ({
  party,
  totalWins,
  gold,
  onContinueExplore,
  onRestartGame,
  onReplayEndingCutscene,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 65,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background:
          'linear-gradient(180deg, #1b2a30 0%, #3d5659 26%, #9cb0a6 52%, #d8d2bc 75%, #2b1d12 100%)',
        overflow: 'auto',
      }}
    >
      {/* 1080p 唯美仙俠山水通關背景 */}
      <img
        src="./assets/bg-title.jpg"
        alt="全島制霸背景"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.55,
          pointerEvents: 'none',
        }}
      />

      <div
        className="wood-panel"
        style={{
          position: 'relative',
          zIndex: 5,
          width: 'min(1154px, 100%)',
          maxHeight: '94%',
          overflowY: 'auto',
          padding: '22px 24px',
          textAlign: 'center',
        }}
      >
        {/* 朱印與通關大標題 */}
        <div
          style={{
            display: 'inline-block',
            border: '2px solid #e63946',
            background: '#8f1d24',
            color: '#fff4d6',
            padding: '3px 14px',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 4,
            marginBottom: 10,
          }}
        >
          台灣奇譚・通關大捷
        </div>

        <h1
          style={{
            fontSize: 53,
            fontWeight: 900,
            color: '#f5d882',
            letterSpacing: 8,
            marginBottom: 10,
            textShadow: '0 3px 10px rgba(0, 0, 0, 0.7)',
          }}
        >
          ✦ 全 島 制 霸 ✦
        </h1>

        <p
          style={{
            fontSize: 31,
            lineHeight: 1.85,
            color: '#f3ead6',
            maxWidth: 620,
            margin: '0 auto 20px',
          }}
        >
          神博羊、王翼川、舞思瑤三人自南疆大夠港出發，跨越琢水溪、踏遍中東山海，最終於太北大道城擊潰「九幽幻象魔尊」！迷霧盡散、山河重光，三位俠客之名從此傳頌寶島！
        </p>

        {/* 總戰績統計欄 */}
        <div
          className="wood-panel-jade"
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 20,
            padding: '12px 18px',
            marginBottom: 20,
            fontSize: 28,
          }}
        >
          <div>
            總勝場數：<strong style={{ color: '#fef08a', fontSize: 40 }}>{totalWins}</strong> 勝
          </div>
          <div>
            行囊紋銀：<strong style={{ color: '#f5d882', fontSize: 40 }}>{gold}</strong> 兩
          </div>
          <div>
            制霸狀態：<strong style={{ color: '#86efac', fontSize: 36 }}>七大縣市全開通</strong>
          </div>
        </div>

        {/* 最終 3 人戰隊等級與戰力展板 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 14,
            marginBottom: 24,
          }}
        >
          {party.map((hero) => {
            const eff = getEffectiveStats(hero);
            return (
              <div
                key={hero.id}
                style={{
                  background: 'rgba(15, 9, 6, 0.75)',
                  border: '1.5px solid #d9b252',
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <EndingHeroSprite heroId={hero.id} />
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    color: '#f5d882',
                    marginTop: 4,
                  }}
                >
                  {hero.name}
                </div>
                <div style={{ fontSize: 24, color: '#cbb99b', marginBottom: 6 }}>
                  {hero.title}・最終等級{' '}
                  <strong style={{ color: '#fef08a', fontSize: 30 }}>Lv.{hero.level}</strong>
                </div>
                <div style={{ fontSize: 24, color: '#e5dac3', lineHeight: 1.6 }}>
                  生命 {eff.maxHp} ｜ 真氣 {hero.maxMp}
                  <br />
                  攻 {eff.atk} ｜ 靈 {eff.mag} ｜ 防 {eff.def} ｜ 速 {eff.spd}
                  <br />
                  武器第 {eff.weaponTier} 階 ｜ 防具第 {eff.armorTier} 階
                </div>
              </div>
            );
          })}
        </div>

        {/* 操作按鈕：重溫結局伏筆動畫 / 繼續自由探索 / 重新開始 */}
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14 }}>
          <button
            type="button"
            className="ancient-btn"
            style={{ padding: '12px 22px', fontSize: 30 }}
            onClick={onReplayEndingCutscene}
          >
            🎬 重溫結局與伏筆動畫
          </button>
          <button
            type="button"
            className="ancient-btn ancient-btn-jade"
            style={{ padding: '12px 26px', fontSize: 32 }}
            onClick={onContinueExplore}
          >
            🗺️ 繼續自由探索
          </button>
          <button
            type="button"
            className="ancient-btn ancient-btn-crimson"
            style={{ padding: '12px 26px', fontSize: 32 }}
            onClick={onRestartGame}
          >
            🔄 重新開始
          </button>
        </div>
      </div>
    </div>
  );
};
