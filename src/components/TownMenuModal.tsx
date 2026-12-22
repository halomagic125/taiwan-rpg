import React, { useEffect, useRef, useState } from 'react';
import {
  EQUIPMENT_CATALOG,
  HERO_WEAPON_TYPE_LABELS,
  getEquipmentById,
  getMaxAvailableShopTier,
  getRecommendedTierForLevel,
  normalizeEquipmentId,
} from '../data/equipment';
import { getEffectiveStats } from '../data/party';
import { drawHeroPortrait, subscribeHdAssetsReady } from '../graphics/pixelArt';
import type { EquipmentItem, HeroId, PartyMember, TownInfo } from '../types/game';

const TownHeroAvatar: React.FC<{ heroId: HeroId; size?: number }> = ({
  heroId,
  size = 48,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const render = () => drawHeroPortrait(ctx, heroId, 3);
    render();
    return subscribeHdAssetsReady(render);
  }, [heroId]);
  return (
    <canvas
      ref={ref}
      width={256}
      height={256}
      style={{
        display: 'block',
        width: size,
        height: size,
        border: '1.5px solid #f5d882',
        borderRadius: 4,
        background: '#1a100a',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.55)',
        flexShrink: 0,
      }}
    />
  );
};

interface TownMenuModalProps {
  town: TownInfo;
  party: PartyMember[];
  gold: number;
  hasClearedGame: boolean;
  onRestAtInn: (cost: number) => void;
  onBuyEquipment: (heroId: HeroId, item: EquipmentItem) => void;
  onClose: () => void;
}

const SLOT_LABELS = {
  weapon: '武器',
  armor: '防具',
  boots: '雲履',
} as const;

export const TownMenuModal: React.FC<TownMenuModalProps> = ({
  town,
  party,
  gold,
  hasClearedGame,
  onRestAtInn,
  onBuyEquipment,
  onClose,
}) => {
  const [tab, setTab] = useState<'INN' | 'SHOP'>('INN');
  const [selectedHeroId, setSelectedHeroId] = useState<HeroId>(party[0].id);
  const [slotFilter, setSlotFilter] = useState<'ALL' | 'weapon' | 'armor' | 'boots'>('ALL');
  const [feedback, setFeedback] = useState<string>(town.description);

  const selectedHero = party.find((m) => m.id === selectedHeroId) ?? party[0];
  const eff = getEffectiveStats(selectedHero);
  const partyMaxLevel = Math.max(...party.map((m) => m.level));
  const maxAvailableTier = getMaxAvailableShopTier(
    town.shopTier,
    partyMaxLevel,
    hasClearedGame
  );
  const heroRecommendedTier = getRecommendedTierForLevel(selectedHero.level);

  const currentWeapon = getEquipmentById(
    normalizeEquipmentId(selectedHero.equipment.weaponId, 'weapon', selectedHero.id)
  );
  const currentArmor = getEquipmentById(
    normalizeEquipmentId(selectedHero.equipment.armorId, 'armor', selectedHero.id)
  );
  const currentBoots = getEquipmentById(
    normalizeEquipmentId(selectedHero.equipment.bootsId, 'boots', selectedHero.id)
  );

  const allFull = party.every(
    (m) => m.hp >= getEffectiveStats(m).maxHp && m.mp >= m.maxMp
  );

  const handleInnClick = () => {
    if (allFull) {
      setFeedback('掌櫃笑道：「諸位俠客精氣神皆已圓滿，不需破費投宿啦！」');
      return;
    }
    if (gold < town.innCost) {
      setFeedback(`紋銀不足！投宿需要 ${town.innCost} 兩，請先出城歷練賺取盤纏。`);
      return;
    }
    onRestAtInn(town.innCost);
    setFeedback(
      `花費 ${town.innCost} 兩紋銀於${town.ancientTitle}客棧好眠一夜，全隊生命與真氣已全數補滿！`
    );
  };

  const handleBuy = (item: EquipmentItem) => {
    if (item.tier > maxAvailableTier) {
      setFeedback(
        item.tier === 7
          ? '「最終神兵」須待隊伍達 Lv.60 或擊敗太北最終大魔王後方可開爐鍛造！'
          : `此套「${item.rarityLabel}」須隊伍達 Lv.${Math.max(10, (item.tier - 1) * 10)} 或前往更高階城鎮解鎖！`
      );
      return;
    }

    const equipped =
      item.slot === 'weapon'
        ? currentWeapon
        : item.slot === 'armor'
          ? currentArmor
          : currentBoots;

    if (equipped?.id === item.id) {
      setFeedback(`${selectedHero.name} 目前已裝備「${item.name}」了！`);
      return;
    }
    if (gold < item.price) {
      setFeedback(`紋銀不足！「${item.name}」定價 ${item.price} 兩。`);
      return;
    }

    onBuyEquipment(selectedHero.id, item);
    setFeedback(
      `花費 ${item.price} 兩打造【${item.rarityLabel}】「${item.name}」，已立即為 ${selectedHero.name} 換裝完成！`
    );
  };

  const formatBonus = (item: EquipmentItem) => {
    const parts: string[] = [];
    if (item.hpBonus) parts.push(`血+${item.hpBonus}`);
    if (item.atkBonus) parts.push(`攻+${item.atkBonus}`);
    if (item.magBonus) parts.push(`靈+${item.magBonus}`);
    if (item.defBonus) parts.push(`防+${item.defBonus}`);
    if (item.spdBonus) parts.push(`速+${item.spdBonus}`);
    return parts.join(' ');
  };

  // 顯示第 1 階到第 7 階，且武器欄只列出「當前選中角色專屬武器（劍／巨斧／靈扇）」
  const catalogItems = EQUIPMENT_CATALOG.filter(
    (item) =>
      item.tier >= 1 &&
      (slotFilter === 'ALL' || item.slot === slotFilter) &&
      (!item.ownerHeroId || item.ownerHeroId === selectedHero.id)
  );

  const needsUpgrade =
    heroRecommendedTier > 0 &&
    (eff.weaponTier < heroRecommendedTier || eff.armorTier < heroRecommendedTier);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 45,
        overflow: 'hidden',
        background: '#160d08',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
      }}
    >
      {/* 1080p 唯美台灣紅磚燕尾脊古風城鎮客棧原畫背景 */}
      <img
        src="./assets/bg-town.jpg"
        alt="古風城鎮背景"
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
            'radial-gradient(circle at 50% 45%, rgba(28, 16, 10, 0.34), rgba(10, 6, 4, 0.82) 88%)',
        }}
      />

      <div
        className="wood-panel"
        style={{
          position: 'relative',
          zIndex: 4,
          width: 'min(1243px, 100%)',
          maxHeight: '92%',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 22px',
          overflow: 'hidden',
          backdropFilter: 'blur(6px)',
        }}
      >
        {/* 城鎮抬頭 */}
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
            <div style={{ fontSize: 44, fontWeight: 900, color: '#f5d882', letterSpacing: 2 }}>
              🏯 {town.name}・{town.ancientTitle}
            </div>
            <div style={{ fontSize: 24, color: '#d4c3a3', marginTop: 2 }}>
              {town.subtitle}｜本鎮開放至第 {maxAvailableTier} 階鍛造（滿階第 7 階最終神兵）
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                padding: '5px 12px',
                background: 'rgba(14, 8, 5, 0.75)',
                border: '1px solid #d9b252',
                color: '#fef08a',
                fontSize: 28,
                fontWeight: 900,
              }}
            >
              持有紋銀：{gold} 兩
            </div>
            <button type="button" className="ancient-btn" onClick={onClose}>
              離開城鎮
            </button>
          </div>
        </div>

        {/* 頁籤：客棧 / 鐵匠鋪 */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          <button
            type="button"
            className={`ancient-btn ${tab === 'INN' ? 'ancient-btn-jade' : ''}`}
            onClick={() => setTab('INN')}
          >
            🏮 客棧（投宿調息）
          </button>
          <button
            type="button"
            className={`ancient-btn ${tab === 'SHOP' ? 'ancient-btn-crimson' : ''}`}
            onClick={() => setTab('SHOP')}
          >
            ⚒️ 鐵匠鋪（第 1～7 階神兵寶甲）
          </button>
        </div>

        {/* 互動回饋條 */}
        <div
          className="wood-panel-jade"
          style={{
            padding: '8px 12px',
            fontSize: 27,
            color: '#f7eed9',
            marginBottom: 10,
            lineHeight: 1.6,
          }}
        >
          {feedback}
        </div>

        {/* 內容區 */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
          {tab === 'INN' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: 10,
                }}
              >
                {party.map((hero) => {
                  const heroEff = getEffectiveStats(hero);
                  return (
                    <div
                      key={hero.id}
                      style={{
                        background: 'rgba(15, 9, 6, 0.78)',
                        border: '1px solid rgba(217, 178, 82, 0.42)',
                        padding: '10px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <TownHeroAvatar heroId={hero.id} size={52} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            color: '#f5d882',
                            fontWeight: 900,
                            marginBottom: 6,
                          }}
                        >
                          <span>{hero.name}</span>
                          <span>Lv.{hero.level}</span>
                        </div>
                        <div style={{ fontSize: 26, color: '#fecaca', marginBottom: 3 }}>
                          生命：{hero.hp} / {heroEff.maxHp}
                        </div>
                        <div style={{ fontSize: 26, color: '#bae6fd' }}>
                          真氣：{hero.mp} / {hero.maxMp}
                        </div>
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
                  background: 'rgba(18, 11, 7, 0.72)',
                  border: '1px solid rgba(217, 178, 82, 0.4)',
                  padding: '14px 16px',
                }}
              >
                <div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: '#f5d882' }}>
                    上房調息一夜（全隊生命、真氣 100% 補滿）
                  </div>
                  <div style={{ fontSize: 26, color: '#d6c3a5', marginTop: 3 }}>
                    房資：{town.innCost} 兩紋銀
                  </div>
                </div>
                <button
                  type="button"
                  className="ancient-btn ancient-btn-jade"
                  style={{ padding: '10px 22px' }}
                  onClick={handleInnClick}
                >
                  花費 {town.innCost} 兩投宿
                </button>
              </div>
            </div>
          )}

          {tab === 'SHOP' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* 選擇角色與當前戰力 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  background: 'rgba(16, 10, 6, 0.72)',
                  border: '1px solid rgba(217, 178, 82, 0.35)',
                  padding: '9px 12px',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {party.map((hero) => (
                    <button
                      key={hero.id}
                      type="button"
                      className={`ancient-btn ${
                        hero.id === selectedHero.id ? 'ancient-btn-crimson' : ''
                      }`}
                      style={{ padding: '5px 12px', fontSize: 26 }}
                      onClick={() => setSelectedHeroId(hero.id)}
                    >
                      {hero.name} (Lv.{hero.level})
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: 25, color: '#f3d078' }}>
                  專精：<strong>{HERO_WEAPON_TYPE_LABELS[selectedHero.id]}</strong>｜血{' '}
                  <strong>{eff.maxHp}</strong>｜攻 <strong>{eff.atk}</strong>｜靈{' '}
                  <strong>{eff.mag}</strong>｜防 <strong>{eff.def}</strong>｜速{' '}
                  <strong>{eff.spd}</strong>
                </div>
              </div>

              {/* 裝備落後警告 */}
              {needsUpgrade && (
                <div
                  className="wood-panel-crimson"
                  style={{
                    padding: '6px 12px',
                    fontSize: 25,
                    color: '#fef08a',
                  }}
                >
                  ⚠️ {selectedHero.name} 目前為 Lv.{selectedHero.level}，建議更換至少{' '}
                  <strong>第 {heroRecommendedTier} 階</strong> 武器與防具，否則對戰同級妖魔將相當吃力！
                </div>
              )}

              {/* 目前身上 3 件裝備 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  fontSize: 24,
                }}
              >
                {[
                  { label: '目前武器', item: currentWeapon },
                  { label: '目前防具', item: currentArmor },
                  { label: '目前雲履', item: currentBoots },
                ].map((entry) => (
                  <div
                    key={entry.label}
                    style={{
                      background: 'rgba(14, 8, 5, 0.7)',
                      padding: '7px 9px',
                      border: `1px solid ${entry.item?.rarityColor ?? '#78716c'}`,
                    }}
                  >
                    <div style={{ fontSize: 22, color: '#b5a387' }}>
                      {entry.label}（{entry.item?.rarityLabel ?? '第0階'}）
                    </div>
                    <div
                      style={{
                        color: entry.item?.rarityColor ?? '#f5d882',
                        fontWeight: 900,
                        fontSize: 27,
                        marginTop: 2,
                      }}
                    >
                      {entry.item?.name ?? '無'}
                    </div>
                  </div>
                ))}
              </div>

              {/* 部位篩選 */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(
                  [
                    { key: 'ALL', label: '全部裝備（1~7階）' },
                    { key: 'weapon', label: '⚔ 武器' },
                    { key: 'armor', label: '🛡 防具' },
                    { key: 'boots', label: '👟 雲履' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`ancient-btn ${slotFilter === f.key ? 'ancient-btn-jade' : ''}`}
                    style={{ fontSize: 24, padding: '4px 10px', letterSpacing: 0.5 }}
                    onClick={() => setSlotFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* 7 階裝備列表（從青銅一路到第 7 階最終武器） */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {catalogItems.map((item) => {
                  const equipped =
                    item.slot === 'weapon'
                      ? currentWeapon
                      : item.slot === 'armor'
                        ? currentArmor
                        : currentBoots;
                  const isEquipped = equipped?.id === item.id;
                  const isLocked = item.tier > maxAvailableTier;
                  const isDowngrade = equipped && equipped.tier > item.tier;
                  const isUltimate = item.tier === 7;

                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '9px 12px',
                        background: isUltimate
                          ? 'linear-gradient(90deg, rgba(64, 34, 10, 0.9), rgba(32, 16, 8, 0.9))'
                          : 'rgba(15, 9, 6, 0.72)',
                        border: isEquipped
                          ? '1.5px solid #4ade80'
                          : isUltimate
                            ? '1.5px solid #fde047'
                            : `1px solid ${isLocked ? 'rgba(148, 130, 106, 0.28)' : 'rgba(217, 178, 82, 0.35)'}`,
                        opacity: isLocked ? 0.65 : 1,
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 6,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 22,
                              padding: '1px 6px',
                              background: '#2b180e',
                              border: `1px solid ${item.rarityColor}`,
                              color: item.rarityColor,
                              fontWeight: 700,
                            }}
                          >
                            {item.rarityLabel}
                          </span>
                          <span
                            style={{
                              fontSize: 22,
                              padding: '1px 5px',
                              background: '#3d2415',
                              color: '#e8dcc3',
                            }}
                          >
                            {item.weaponTypeLabel
                              ? `${item.weaponTypeLabel}・${selectedHero.name}專用`
                              : SLOT_LABELS[item.slot]}
                          </span>
                          <span
                            style={{
                              fontSize: 30,
                              fontWeight: 900,
                              color: isUltimate ? '#fef08a' : '#fff4d6',
                            }}
                          >
                            {item.name}
                          </span>
                          <span style={{ fontSize: 23, color: '#cbd5e1' }}>
                            (約 Lv.{item.recommendedLevel})
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: 25,
                            color: '#86efac',
                            fontWeight: 700,
                            marginTop: 3,
                          }}
                        >
                          {formatBonus(item)}
                        </div>
                        <div style={{ fontSize: 23, color: '#cbb99b', marginTop: 2 }}>
                          {item.description}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isEquipped || isLocked || gold < item.price}
                        className={`ancient-btn ${
                          !isEquipped && !isLocked && gold >= item.price
                            ? 'ancient-btn-crimson'
                            : ''
                        }`}
                        style={{ minWidth: 130, fontSize: 25, letterSpacing: 0.5 }}
                        onClick={() => handleBuy(item)}
                      >
                        {isEquipped
                          ? '✓ 已裝備'
                          : isLocked
                            ? item.tier === 7
                              ? '🔒 Lv.60/通關解鎖'
                              : `🔒 Lv.${Math.max(10, (item.tier - 1) * 10)}解鎖`
                            : isDowngrade
                              ? `${item.price} 兩（低階）`
                              : `${item.price} 兩換裝`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
