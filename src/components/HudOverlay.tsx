import React, { useState } from 'react';
import { getRecommendedTierForLevel } from '../data/equipment';
import { getEffectiveStats, getNextSkillToLearn } from '../data/party';
import { getDynamicChapterObjective } from '../data/quests';
import { CHAPTER_OBJECTIVES } from '../data/story';
import { REGION_NAMES, getRegionAt, getTileAt, getTownAt } from '../data/taiwanMap';
import { MusicControlWidget } from './MusicControlWidget';
import type {
  ChapterNumber,
  DialogMessage,
  Direction,
  KeyItemId,
  PartyMember,
  QuestProgress,
  TileType,
} from '../types/game';

interface HudOverlayProps {
  chapter: ChapterNumber;
  hasCapitalPass: boolean;
  hasSpiritCompanion: boolean;
  quests: QuestProgress;
  keyItems: KeyItemId[];
  totalWins: number;
  party: PartyMember[];
  gold: number;
  playerPos: { x: number; y: number };
  unlockedGates: string[];
  dialog: DialogMessage | null;
  hasAutoPath: boolean;
  isCompact?: boolean;
  isMobile?: boolean;
  onDismissDialog: () => void;
  onResetSave: () => void;
  onOpenSkills: () => void;
  onOpenBag: () => void;
  onVirtualDirDown: (dir: Direction) => void;
  onVirtualDirUp: (dir: Direction) => void;
  onStopAutoWalk: () => void;
  onOpenEnding?: () => void;
}

function getTerrainLabel(tile: TileType): { text: string; danger: boolean } {
  switch (tile) {
    case 'TOWN':
      return { text: '城鎮（客棧・鐵匠鋪）', danger: false };
    case 'ROAD':
    case 'GATE_OPEN':
      return { text: '青石官道（安全）', danger: false };
    case 'PLAINS':
      return { text: '青原荒野（妖靈出沒）', danger: true };
    case 'FOREST':
      return { text: '幽邃竹林（妖氣濃厚）', danger: true };
    case 'OCEAN':
    case 'COAST':
      return { text: '乘船渡海（安全航道）', danger: false };
    default:
      return { text: '寶島山水', danger: false };
  }
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  chapter,
  hasCapitalPass,
  hasSpiritCompanion: _hasSpiritCompanion,
  quests,
  keyItems,
  totalWins,
  party,
  gold,
  playerPos,
  unlockedGates,
  dialog,
  hasAutoPath,
  isCompact = false,
  isMobile = false,
  onDismissDialog,
  onResetSave,
  onOpenSkills,
  onOpenBag,
  onVirtualDirDown,
  onVirtualDirUp,
  onStopAutoWalk,
  onOpenEnding,
}) => {
  const [partyCollapsed, setPartyCollapsed] = useState(() => Boolean(isCompact || isMobile));
  const [legendCollapsed, setLegendCollapsed] = useState(true);
  const [dpadCollapsed, setDpadCollapsed] = useState(false);
  const dpadCell = isCompact ? 64 : isMobile ? 58 : 52;

  const region = getRegionAt(playerPos.x, playerPos.y);
  const town = getTownAt(playerPos.x, playerPos.y);
  const tile = getTileAt(playerPos.x, playerPos.y, unlockedGates);
  const terrain = getTerrainLabel(tile);
  const chapterMeta = CHAPTER_OBJECTIVES[chapter];
  const dynamicObjective = getDynamicChapterObjective(chapter, quests, keyItems);
  const canCraftNow =
    (keyItems.includes('tinder') &&
      keyItems.includes('branch') &&
      keyItems.includes('saltpeter') &&
      !keyItems.includes('dynamite') &&
      !quests.ch3TunnelBlasted) ||
    (keyItems.includes('timber') && !quests.ch3ShipBuilt);

  const dialogClass =
    dialog?.tone === 'warning'
      ? 'wood-panel-crimson'
      : dialog?.tone === 'town'
        ? 'wood-panel-jade'
        : 'wood-panel';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 20,
      }}
    >
      {/* 畫面上方：精簡單行古風「主線目標提示欄」 */}
      <div
        className="wood-panel"
        style={{
          position: 'absolute',
          top: 8,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 20px)',
          maxWidth: 1880,
          padding: isCompact ? '6px 10px' : '5px 12px',
          display: 'flex',
          flexWrap: isCompact ? 'wrap' : 'nowrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: isCompact ? 6 : 10,
          pointerEvents: 'auto',
          zIndex: 26,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minWidth: 0,
            flex: isCompact ? '1 1 100%' : '1 1 auto',
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              background: '#8f2222',
              border: '1px solid #f5d882',
              color: '#fff6d6',
              padding: '2px 9px',
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: 1,
              whiteSpace: 'nowrap',
              borderRadius: 2,
              flexShrink: 0,
            }}
          >
            {chapterMeta.label}・{chapterMeta.title}
          </span>
          <span
            style={{
              fontSize: 18,
              color: '#f7eed9',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={`主線目標：${dynamicObjective}`}
          >
            目標：{dynamicObjective}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCompact ? 'flex-end' : 'flex-start',
            flexWrap: isCompact ? 'wrap' : 'nowrap',
            gap: 6,
            flexShrink: 0,
            width: isCompact ? '100%' : 'auto',
          }}
        >
          {hasCapitalPass && (
            <span
              style={{
                background: '#1e5c4a',
                border: '1px solid #f5d882',
                color: '#fef08a',
                padding: '2px 7px',
                fontSize: 16,
                fontWeight: 700,
                borderRadius: 2,
                whiteSpace: 'nowrap',
              }}
            >
              🏅 通行令
            </span>
          )}
          <button
            type="button"
            className={`ancient-btn ${canCraftNow ? 'ancient-btn-crimson atb-ready-glow' : ''}`}
            style={{ fontSize: 17, padding: '3px 9px', letterSpacing: 1, whiteSpace: 'nowrap' }}
            onClick={onOpenBag}
            title="檢視行囊道具與合成"
          >
            🎒 行囊{canCraftNow ? '!' : keyItems.length > 0 ? `(${keyItems.length})` : ''}
          </button>
          <button
            type="button"
            className="ancient-btn ancient-btn-jade"
            style={{ fontSize: 17, padding: '3px 9px', letterSpacing: 1, whiteSpace: 'nowrap' }}
            onClick={onOpenSkills}
            title="檢視全隊 Lv.1～Lv.70 武學絕技表"
          >
            📜 武學
          </button>
          {chapter === 5 && onOpenEnding && (
            <button
              type="button"
              className="ancient-btn ancient-btn-jade"
              style={{ fontSize: 17, padding: '3px 9px', letterSpacing: 1, whiteSpace: 'nowrap' }}
              onClick={onOpenEnding}
            >
              通關榜
            </button>
          )}
          <MusicControlWidget variant="inline" />
          <button
            type="button"
            className="ancient-btn"
            style={{ fontSize: 17, padding: '3px 9px', letterSpacing: 1, whiteSpace: 'nowrap' }}
            onClick={onResetSave}
            title="清除本機存檔並從第一章重新開始"
          >
            重開
          </button>
        </div>
      </div>

      {/* 左上角：纖細可收合「行腳隊伍狀態欄」（手機預設收合，點展開即可檢視全隊！） */}
      <div
        className="wood-panel"
        style={{
          position: 'absolute',
          top: isCompact ? 112 : 66,
          left: 10,
          width: partyCollapsed ? 'auto' : 'min(300px, calc(100% - 150px))',
          maxHeight: isCompact ? 'calc(100% - 200px)' : 'calc(100% - 150px)',
          overflowY: 'auto',
          padding: partyCollapsed ? '5px 10px' : '7px 10px',
          pointerEvents: 'auto',
          opacity: 0.94,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: partyCollapsed ? 0 : 4,
            paddingBottom: partyCollapsed ? 0 : 4,
            borderBottom: partyCollapsed ? 'none' : '1px solid rgba(217, 178, 82, 0.35)',
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 900,
              color: '#f5d882',
              letterSpacing: 1,
              whiteSpace: 'nowrap',
            }}
          >
            👥 隊伍 ({party.length}/3)
          </span>
          <button
            type="button"
            className="ancient-btn"
            style={{
              fontSize: 14,
              padding: '2px 9px',
              letterSpacing: 0,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
            onClick={() => setPartyCollapsed((v) => !v)}
            title={partyCollapsed ? '展開隊伍資訊' : '收合隊伍欄以擴大視野'}
          >
            {partyCollapsed ? '展開 ▼' : '收合 ▲'}
          </button>
        </div>

        {!partyCollapsed && (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 15,
                color: '#f3d078',
                fontWeight: 700,
                marginBottom: 5,
                padding: '0 2px',
                whiteSpace: 'nowrap',
              }}
            >
              <span>💰 {gold.toLocaleString()} 兩</span>
              <span>🏆 {totalWins} 勝</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 6 }}>
          {party.map((hero) => {
            const eff = getEffectiveStats(hero);
            const hpPct = Math.max(0, Math.round((hero.hp / eff.maxHp) * 100));
            const mpPct = Math.max(0, Math.round((hero.mp / hero.maxMp) * 100));
            const recTier = getRecommendedTierForLevel(hero.level);
            const gearLagging =
              recTier > 0 && (eff.weaponTier < recTier || eff.armorTier < recTier);
            return (
              <div
                key={hero.id}
                style={{
                  background: 'rgba(14, 8, 5, 0.55)',
                  border: gearLagging
                    ? '1px solid rgba(248, 113, 113, 0.65)'
                    : '1px solid rgba(217, 178, 82, 0.25)',
                  padding: '4px 8px',
                  borderRadius: 2,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    fontSize: 20,
                    marginBottom: 2,
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#fff4d6', whiteSpace: 'nowrap' }}>
                    {hero.name}
                    <span style={{ fontSize: 14, color: '#c4b18e', marginLeft: 6 }}>
                      武{eff.weaponTier}・甲{eff.armorTier}
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: 17,
                      color: '#f5d882',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Lv.{hero.level}
                  </span>
                </div>
                {(() => {
                  const nextSkill = getNextSkillToLearn(hero.id, hero.level);
                  if (!nextSkill && !gearLagging) return null;
                  return (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 14,
                        color: '#d4c3a3',
                        marginBottom: 2,
                      }}
                    >
                      {nextSkill && (
                        <span>
                          下招：Lv.{nextSkill.unlockLevel} {nextSkill.name}
                        </span>
                      )}
                      {gearLagging && (
                        <span style={{ color: '#fca5a5', fontWeight: 700 }}>
                          ⚠ 建議換第{recTier}階裝
                        </span>
                      )}
                    </div>
                  );
                })()}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 16,
                        color: '#fca5a5',
                        marginBottom: 1,
                      }}
                    >
                      <span>生命</span>
                      <span>
                        {hero.hp}/{eff.maxHp}
                      </span>
                    </div>
                    <div style={{ height: 5, background: '#260d0d', border: '1px solid #6b2b2b' }}>
                      <div
                        style={{
                          width: `${hpPct}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #b91c1c, #ef4444)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 16,
                        color: '#93c5fd',
                        marginBottom: 1,
                      }}
                    >
                      <span>真氣</span>
                      <span>
                        {hero.mp}/{hero.maxMp}
                      </span>
                    </div>
                    <div style={{ height: 5, background: '#0e1b33', border: '1px solid #2b4a78' }}>
                      <div
                        style={{
                          width: `${mpPct}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #1d4ed8, #38bdf8)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: 'rgba(14, 8, 5, 0.6)',
            padding: '4px 8px',
            borderRadius: 2,
            border: '1px solid rgba(217, 178, 82, 0.3)',
            fontSize: 17,
            lineHeight: 1.45,
          }}
        >
          <div>
            所在：
            <strong style={{ color: '#f5d882' }}>
              {playerPos.x === 14 && playerPos.y === 13
                ? '星竹・護國神山・台極殿'
                : playerPos.y >= 51
                ? playerPos.x >= 22
                  ? '嵐沙群島・中洲珊瑚礁'
                  : '嵐沙群島・泰平島'
                : playerPos.x >= 24 && playerPos.y >= 37 && playerPos.y <= 39
                  ? '太平洋・律島（火霄島）'
                  : playerPos.x >= 24 && playerPos.y >= 42 && playerPos.y <= 44
                    ? '太平洋・藍羽島（人之島）'
                    : tile === 'OCEAN' || tile === 'COAST'
                      ? '離島渡海航道（乘船中）'
                      : playerPos.y >= 44 && playerPos.y <= 47 && playerPos.x >= 12 && playerPos.x <= 18
                        ? `肯丁半島${town ? `・${town.name}（${town.ancientTitle}）` : '・國境之南'}`
                        : `${REGION_NAMES[region]}${town ? `・${town.name}（${town.ancientTitle}）` : '・古道原野'}`}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 1 }}>
            <span style={{ color: terrain.danger ? '#fca5a5' : '#86efac' }}>
              {terrain.text}
            </span>
            <span style={{ color: '#b5a387' }}>
              ({playerPos.x}, {playerPos.y})
            </span>
          </div>
        </div>
          </>
        )}
      </div>

      {/* 左下角：精巧可收合「行腳要訣」（手機直向且開啟對話時先自動讓位） */}
      {!(isCompact && dialog) && (
      <div
        className="wood-panel"
        style={{
          position: 'absolute',
          bottom: 10,
          left: 10,
          padding: legendCollapsed ? '4px 10px' : '6px 10px',
          fontSize: 15,
          color: '#e8dcc3',
          lineHeight: 1.4,
          maxWidth: 300,
          pointerEvents: 'auto',
          opacity: 0.92,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ color: '#f5d882', fontWeight: 700 }}>❔ 行腳要訣</span>
          <button
            type="button"
            className="ancient-btn"
            style={{ fontSize: 13, padding: '1px 6px', letterSpacing: 0 }}
            onClick={() => setLegendCollapsed((v) => !v)}
          >
            {legendCollapsed ? '展開' : '收合'}
          </button>
        </div>
        {!legendCollapsed && (
          <div style={{ marginTop: 3 }}>
            <div>移動：方向鍵／WASD・點地圖或小地圖自動尋路</div>
            <div>城鎮：踏入開啟客棧與鐵匠鋪</div>
          </div>
        )}
      </div>
      )}

      {/* 下方中央：古風對話卷軸（手機直向自動橫跨上方避開方向盤，絕不被擠出畫面） */}
      {dialog && (
        <div
          className={dialogClass}
          style={
            isCompact
              ? {
                  position: 'absolute',
                  left: 10,
                  right: 10,
                  bottom: dpadCollapsed ? 68 : dpadCell * 3 + 56,
                  maxHeight: '28%',
                  overflowY: 'auto',
                  padding: '10px 14px',
                  pointerEvents: 'auto',
                }
              : {
                  position: 'absolute',
                  bottom: 12,
                  right: dpadCollapsed ? 140 : dpadCell * 3 + 48,
                  width: dpadCollapsed
                    ? 'min(680px, calc(100% - 460px))'
                    : 'min(660px, calc(100% - 530px))',
                  minWidth: 280,
                  maxHeight: '34%',
                  overflowY: 'auto',
                  padding: '10px 16px',
                  pointerEvents: 'auto',
                }
          }
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 4,
              paddingBottom: 4,
              borderBottom: '1px solid rgba(217, 178, 82, 0.3)',
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 900, color: '#f5d882' }}>
              {dialog.title}
            </span>
            <button
              type="button"
              onClick={onDismissDialog}
              className="ancient-btn"
              style={{ fontSize: 18, padding: '2px 10px', letterSpacing: 1 }}
            >
              收起
            </button>
          </div>
          <p style={{ fontSize: 22, lineHeight: 1.6, color: '#f7eed9' }}>{dialog.body}</p>
        </div>
      )}

      {/* 右下角：可收合古風滑鼠／螢幕觸控方向盤（長按連續移動，單點邁步） */}
      {dpadCollapsed ? (
        <button
          type="button"
          className="ancient-btn"
          style={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            fontSize: 17,
            padding: '6px 12px',
            pointerEvents: 'auto',
          }}
          onClick={() => setDpadCollapsed(false)}
        >
          🎮 方向盤
        </button>
      ) : (
        <div
          className="wood-panel"
          style={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            padding: 6,
            pointerEvents: 'auto',
            touchAction: 'none',
            opacity: 0.92,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 13,
              color: '#f5d882',
              padding: '0 2px',
            }}
          >
            <span>🎮 觸控方向盤</span>
            <button
              type="button"
              className="ancient-btn"
              style={{ fontSize: 12, padding: '0 5px', letterSpacing: 0 }}
              onClick={() => setDpadCollapsed(true)}
            >
              收合
            </button>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(3, ${dpadCell}px)`,
              gridTemplateRows: `repeat(3, ${dpadCell}px)`,
              gap: 4,
            }}
          >
            <div />
            <button
              type="button"
              aria-label="往北移動"
              className="ancient-btn dpad-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualDirDown('up');
              }}
              onPointerUp={() => onVirtualDirUp('up')}
              onPointerLeave={() => onVirtualDirUp('up')}
              onPointerCancel={() => onVirtualDirUp('up')}
            >
              ▲
            </button>
            <div />

            <button
              type="button"
              aria-label="往西移動"
              className="ancient-btn dpad-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualDirDown('left');
              }}
              onPointerUp={() => onVirtualDirUp('left')}
              onPointerLeave={() => onVirtualDirUp('left')}
              onPointerCancel={() => onVirtualDirUp('left')}
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="停止自動尋路"
              className="ancient-btn dpad-btn"
              onClick={onStopAutoWalk}
              title={hasAutoPath ? '點擊停止自動尋路' : '點擊地圖任意處即可自動前往'}
              style={{
                fontSize: hasAutoPath ? 18 : 20,
                background: hasAutoPath
                  ? 'linear-gradient(180deg, #991b1b, #450a0a)'
                  : 'linear-gradient(180deg, #2d1b10, #160c06)',
                color: hasAutoPath ? '#fef08a' : '#d9b252',
              }}
            >
              {hasAutoPath ? '停' : '🧭'}
            </button>
            <button
              type="button"
              aria-label="往東移動"
              className="ancient-btn dpad-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualDirDown('right');
              }}
              onPointerUp={() => onVirtualDirUp('right')}
              onPointerLeave={() => onVirtualDirUp('right')}
              onPointerCancel={() => onVirtualDirUp('right')}
            >
              ▶
            </button>

            <div />
            <button
              type="button"
              aria-label="往南移動"
              className="ancient-btn dpad-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualDirDown('down');
              }}
              onPointerUp={() => onVirtualDirUp('down')}
              onPointerLeave={() => onVirtualDirUp('down')}
              onPointerCancel={() => onVirtualDirUp('down')}
            >
              ▼
            </button>
            <div />
          </div>
        </div>
      )}
    </div>
  );
};
