import React from 'react';
import { KEY_ITEMS_META } from '../data/quests';
import type { KeyItemId, QuestProgress } from '../types/game';

interface InventoryCraftModalProps {
  keyItems: KeyItemId[];
  hasCapitalPass: boolean;
  quests: QuestProgress;
  onCraftDynamite: () => void;
  onCraftShip: () => void;
  onClose: () => void;
}

export const InventoryCraftModal: React.FC<InventoryCraftModalProps> = ({
  keyItems,
  hasCapitalPass,
  quests,
  onCraftDynamite,
  onCraftShip,
  onClose,
}) => {
  const hasTinder = keyItems.includes('tinder');
  const hasBranch = keyItems.includes('branch');
  const hasSaltpeter = keyItems.includes('saltpeter');
  const hasDynamite = keyItems.includes('dynamite');
  const hasTimber = keyItems.includes('timber');
  const canCraftShip = hasTimber && !quests.ch3ShipBuilt;
  const canCraftDynamite =
    hasTinder && hasBranch && hasSaltpeter && !hasDynamite && !quests.ch3TunnelBlasted;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 53,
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
          width: 'min(1006px, 100%)',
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
              🎒 俠客行囊・機關合成
            </div>
            <div style={{ fontSize: 24, color: '#d4c3a3', marginTop: 2 }}>
              檢視各章節關鍵道具，並可於此合成「開山炸藥」炸開崩塌山洞隧道
            </div>
          </div>
          <button type="button" className="ancient-btn" onClick={onClose}>
            關閉
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* 第三章造船台：神山巨檜木 ＝ 寶島渡海帆船 */}
          <div className="wood-panel-jade" style={{ padding: '12px 16px' }}>
            <div
              style={{
                fontSize: 31,
                fontWeight: 900,
                color: '#7dd3fc',
                marginBottom: 8,
                letterSpacing: 1,
              }}
            >
              ⛵ 渡海帆船造船配方（出海前往蓬壺秘島取得兵法秘書）
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <span style={{ fontSize: 25, color: '#f7eed9', lineHeight: 1.6 }}>
                {quests.ch3ShipBuilt
                  ? '✓ 寶島渡海帆船已下水！請自西岸渡口 (6,27) 往左開船渡海前往蓬壺秘島 (2,28)！'
                  : hasTimber
                    ? '✓ 已備妥「🌲 神山巨檜木」！可立即打造「⛵ 寶島渡海帆船」！'
                    : '尚未取得木材：請至中泰灣山坡 (12,24)「🌲 上山伐木」取得神山巨檜木。'}
              </span>
              <button
                type="button"
                disabled={!canCraftShip}
                className={`ancient-btn ${canCraftShip ? 'ancient-btn-jade' : ''}`}
                style={{ whiteSpace: 'nowrap', padding: '8px 16px' }}
                onClick={onCraftShip}
              >
                {quests.ch3ShipBuilt ? '船隻已完工' : '⛵ 打造船隻'}
              </button>
            </div>
          </div>

          {/* 第三章核心合成台：火種 ＋ 樹枝 ＋ 硝石 ＝ 開山炸藥 */}
          <div
            className="wood-panel-crimson"
            style={{
              padding: '14px 16px',
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: '#fef08a',
                marginBottom: 8,
                letterSpacing: 1,
              }}
            >
              🧨 開山炸藥合成配方（炸開星北崩塌山洞開通隧道）
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                marginBottom: 12,
              }}
            >
              {[
                { id: 'tinder' as const, loc: '花連 (21, 20)', owned: hasTinder || hasDynamite || quests.ch3TunnelBlasted },
                { id: 'branch' as const, loc: '桃源 (12, 12)', owned: hasBranch || hasDynamite || quests.ch3TunnelBlasted },
                { id: 'saltpeter' as const, loc: '星北 (15, 9)', owned: hasSaltpeter || hasDynamite || quests.ch3TunnelBlasted },
              ].map((mat) => {
                const meta = KEY_ITEMS_META[mat.id];
                return (
                  <div
                    key={mat.id}
                    style={{
                      padding: '8px 10px',
                      background: mat.owned
                        ? 'rgba(22, 68, 52, 0.78)'
                        : 'rgba(20, 10, 8, 0.72)',
                      border: mat.owned
                        ? '1.5px solid #4ade80'
                        : '1px dashed rgba(217, 178, 82, 0.4)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 44 }}>{meta.icon}</div>
                    <div style={{ fontSize: 27, fontWeight: 900, color: '#fff8db' }}>
                      {meta.name}
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        marginTop: 2,
                        color: mat.owned ? '#86efac' : '#fca5a5',
                      }}
                    >
                      {mat.owned ? '✓ 已蒐集' : `未取得・${mat.loc}`}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <span style={{ fontSize: 25, color: '#f7eed9' }}>
                {quests.ch3TunnelBlasted
                  ? '✓ 已成功炸開星北山洞隧道，通往首督御門關暢通無阻！'
                  : hasDynamite
                    ? '✓ 已合成「🧨 開山炸藥」！請前往星北北方首督御門關點火炸開隧道！'
                    : canCraftDynamite
                      ? '三樣材料已全數備齊，點擊右側按鈕立即合成開山炸藥！'
                      : '請先於花冬與北泰灣集齊「火種、樹枝、硝石」三樣材料。'}
              </span>

              <button
                type="button"
                disabled={!canCraftDynamite}
                className={`ancient-btn ${canCraftDynamite ? 'ancient-btn-jade' : ''}`}
                style={{ whiteSpace: 'nowrap', padding: '8px 18px' }}
                onClick={onCraftDynamite}
              >
                {quests.ch3TunnelBlasted
                  ? '隧道已開通'
                  : hasDynamite
                    ? '已合成炸藥'
                    : '🔥 合成開山炸藥'}
              </button>
            </div>
          </div>

          {/* 持有關鍵物品列表 */}
          <div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: '#f5d882',
                marginBottom: 8,
                letterSpacing: 1,
              }}
            >
              持有重要物品
            </div>

            {keyItems.length === 0 && !hasCapitalPass ? (
              <div
                style={{
                  padding: '14px',
                  background: 'rgba(14, 8, 5, 0.55)',
                  border: '1px solid rgba(217, 178, 82, 0.25)',
                  color: '#b5a387',
                  fontSize: 26,
                  textAlign: 'center',
                }}
              >
                目前行囊內尚無任務關鍵物品，請依主線提示探索各章節奇遇！
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {hasCapitalPass && (
                  <div
                    style={{
                      padding: '9px 12px',
                      background: 'rgba(20, 52, 44, 0.72)',
                      border: '1px solid #f5d882',
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 900, color: '#fef08a' }}>
                      🏅 首都通行令
                    </div>
                    <div style={{ fontSize: 24, color: '#dfd3bc', marginTop: 2 }}>
                      星北守門人丹水鎮關大將所賜令牌，可自由出入太北市境。
                    </div>
                  </div>
                )}
                {keyItems.map((id) => {
                  const meta = KEY_ITEMS_META[id];
                  return (
                    <div
                      key={id}
                      style={{
                        padding: '9px 12px',
                        background: 'rgba(15, 9, 6, 0.72)',
                        border: '1px solid rgba(217, 178, 82, 0.35)',
                      }}
                    >
                      <div style={{ fontSize: 28, fontWeight: 900, color: '#f5d882' }}>
                        {meta.icon} {meta.name}
                      </div>
                      <div style={{ fontSize: 24, color: '#dfd3bc', marginTop: 2 }}>
                        {meta.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 各章節奇遇進度總覽 */}
          <div
            style={{
              padding: '10px 12px',
              background: 'rgba(14, 8, 5, 0.6)',
              border: '1px solid rgba(217, 178, 82, 0.3)',
              fontSize: 25,
              lineHeight: 1.8,
              color: '#e8dcc3',
            }}
          >
            <div style={{ color: '#f5d882', fontWeight: 900, marginBottom: 3 }}>
              各章節奇遇進度
            </div>
            <div>
              第一章・仙人秘洞 (14,43)：
              <strong style={{ color: quests.ch1SageMet ? '#86efac' : '#fca5a5' }}>
                {quests.ch1SageMet ? '✓ 已獲「事實破謠劍」' : '未完成'}
              </strong>
            </div>
            <div>
              第二章・搭救老人 (8,25) 與古寶箱 (12,18)：
              <strong style={{ color: quests.ch2ChestOpened ? '#86efac' : '#fca5a5' }}>
                {quests.ch2ChestOpened
                  ? '✓ 已開啟寶箱獲「公道真相印」'
                  : quests.ch2ElderSaved
                    ? '已得鑰匙，待開啟寶箱'
                    : '未完成'}
              </strong>
            </div>
            <div>
              第三章・伐木造船赴離島取秘書：
              <strong style={{ color: quests.ch3ManualObtained ? '#86efac' : '#fca5a5' }}>
                {quests.ch3ManualObtained
                  ? '✓ 已取得秘書並習得「詐敗誘敵計」'
                  : quests.ch3ShipBuilt
                    ? '已造船，待渡海至蓬壺秘島 (2,28)'
                    : quests.ch3TimberGathered
                      ? '已伐木，待打造船隻'
                      : '待上山伐木 (12,24)'}
              </strong>
            </div>
            <div>
              第三章・合成炸藥炸開山洞隧道：
              <strong style={{ color: quests.ch3TunnelBlasted ? '#86efac' : '#fca5a5' }}>
                {quests.ch3TunnelBlasted ? '✓ 隧道已炸開暢通' : '山洞崩塌封阻中'}
              </strong>
            </div>
            <div>
              第四章・太北寶島靈壇 (17,6)：
              <strong style={{ color: quests.ch4AltarAwakened ? '#86efac' : '#fca5a5' }}>
                {quests.ch4AltarAwakened ? '✓ 已覺醒全畫面大招「守護民主訣」' : '未覺醒'}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
