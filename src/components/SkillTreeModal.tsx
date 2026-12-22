import React, { useState } from 'react';
import { HERO_SKILL_TREES, MAX_LEVEL } from '../data/party';
import type { HeroId, PartyMember, RecruitableCompanionId } from '../types/game';

interface SkillTreeModalProps {
  party: PartyMember[];
  hasSpiritCompanion?: boolean;
  onReplayJoinEvent?: (companionId: RecruitableCompanionId) => void;
  onClose: () => void;
}

const ALL_HERO_TABS: Array<{ id: HeroId; name: string; title: string }> = [
  { id: 'shenboyang', name: '神博羊', title: '清風劍俠' },
  { id: 'xiongbati', name: '王翼川', title: '黑熊金剛' },
  { id: 'qingyuling', name: '舞思瑤', title: '藍鵲靈使' },
];

export const SkillTreeModal: React.FC<SkillTreeModalProps> = ({
  party,
  hasSpiritCompanion = false,
  onReplayJoinEvent,
  onClose,
}) => {
  const [activeHeroId, setActiveHeroId] = useState<HeroId>(party[0]?.id ?? 'shenboyang');

  const partyMember = party.find((m) => m.id === activeHeroId);
  const currentLevel = partyMember?.level ?? 0;
  const skills = HERO_SKILL_TREES[activeHeroId];
  const learnedCount = partyMember
    ? skills.filter((s) => s.unlockLevel <= currentLevel).length
    : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 52,
        background: 'rgba(10, 7, 5, 0.76)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
      }}
    >
      <div
        className="wood-panel"
        style={{
          width: 'min(1095px, 100%)',
          maxHeight: '90%',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 22px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            paddingBottom: 10,
            marginBottom: 12,
            borderBottom: '1px solid rgba(217, 178, 82, 0.45)',
          }}
        >
          <div>
            <div style={{ fontSize: 42, fontWeight: 900, color: '#f5d882', letterSpacing: 2 }}>
              📜 武學秘笈・絕技譜（最高 Lv.{MAX_LEVEL}）
            </div>
            <div style={{ fontSize: 24, color: '#d4c3a3', marginTop: 2 }}>
              每位角色每提升 6～8 級自動領悟 1 招全新絕技，Lv.70 解鎖終極滿級奧義
            </div>
          </div>
          <button type="button" className="ancient-btn" onClick={onClose}>
            關閉
          </button>
        </div>

        {/* 三位主角頁籤 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {ALL_HERO_TABS.map((hero) => {
              const joined = party.some((m) => m.id === hero.id);
              return (
                <button
                  key={hero.id}
                  type="button"
                  className={`ancient-btn ${
                    activeHeroId === hero.id ? 'ancient-btn-crimson' : ''
                  }`}
                  style={{ padding: '6px 14px', fontSize: 26 }}
                  onClick={() => setActiveHeroId(hero.id)}
                >
                  {hero.name}
                  {!joined ? '（未入隊）' : ''}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 26, color: '#f3d078' }}>
              {partyMember
                ? `目前等級 Lv.${partyMember.level} / ${MAX_LEVEL}｜已領悟 ${learnedCount} / ${skills.length} 招`
                : '尚未加入隊伍（可預覽未來武學）'}
            </div>
            {onReplayJoinEvent &&
              (activeHeroId === 'xiongbati' || activeHeroId === 'qingyuling') &&
              partyMember && (
                <button
                  type="button"
                  className="ancient-btn ancient-btn-jade"
                  style={{ padding: '4px 10px', fontSize: 24 }}
                  onClick={() => onReplayJoinEvent(activeHeroId)}
                >
                  🎬 重播入隊動畫
                </button>
              )}
            {onReplayJoinEvent && activeHeroId === 'shenboyang' && hasSpiritCompanion && (
              <button
                type="button"
                className="ancient-btn ancient-btn-jade"
                style={{ padding: '4px 10px', fontSize: 24 }}
                onClick={() => onReplayJoinEvent('yulu')}
              >
                ✨ 重播凰潔小靈結緣
              </button>
            )}
          </div>
        </div>

        {/* 絕技列表 */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: 9,
            paddingRight: 4,
          }}
        >
          {skills.map((skill) => {
            const isUnlocked = Boolean(partyMember && currentLevel >= skill.unlockLevel);
            const isUltimate = skill.unlockLevel >= MAX_LEVEL;
            return (
              <div
                key={skill.id}
                style={{
                  padding: '9px 12px',
                  background: isUnlocked
                    ? 'rgba(34, 24, 14, 0.85)'
                    : 'rgba(14, 10, 8, 0.65)',
                  border: isUltimate
                    ? '1.5px solid #facc15'
                    : isUnlocked
                      ? '1px solid #d9b252'
                      : '1px dashed rgba(168, 150, 120, 0.35)',
                  opacity: isUnlocked ? 1 : 0.72,
                  borderRadius: 2,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 29,
                      fontWeight: 900,
                      color: isUltimate
                        ? '#fef08a'
                        : isUnlocked
                          ? '#f5d882'
                          : '#c4b59b',
                    }}
                  >
                    {skill.name}
                    {skill.unlockLevel >= 40 && (
                      <span
                        style={{
                          marginLeft: 6,
                          fontSize: 20,
                          padding: '1px 5px',
                          background: '#7f1d1d',
                          border: '1px solid #fde047',
                          color: '#fef08a',
                          fontWeight: 700,
                        }}
                      >
                        🔥 全畫面大招
                      </span>
                    )}
                  </span>
                  <span
                    style={{
                      fontSize: 22,
                      padding: '1px 6px',
                      background: isUnlocked ? '#1e5c4a' : '#33241a',
                      border: '1px solid rgba(217, 178, 82, 0.5)',
                      color: isUnlocked ? '#a7f3d0' : '#d6c3a5',
                    }}
                  >
                    {isUnlocked ? `已習得 (Lv.${skill.unlockLevel})` : `Lv.${skill.unlockLevel} 領悟`}
                  </span>
                </div>
                <div style={{ fontSize: 24, color: '#dfd3bc', lineHeight: 1.5 }}>
                  {skill.description}
                </div>
                <div style={{ fontSize: 22, color: '#7dd3fc', marginTop: 4 }}>
                  消耗真氣：{skill.mpCost} MP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
