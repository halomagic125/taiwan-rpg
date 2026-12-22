import React, { useEffect, useRef } from 'react';
import { ISLAND_PUZZLE_MARKERS } from '../data/islandPuzzles';
import { MAP_QUEST_MARKERS } from '../data/quests';
import { SPIRIT_EVENT_POS } from '../data/story';
import {
  EAST_ISLAND_SEA_LANE_TILES,
  GATES,
  MAP_HEIGHT,
  MAP_WIDTH,
  PENGHU_SEA_LANE_TILES,
  SPRATLY_SEA_LANE_TILES,
  TOWNS,
  getTileAt,
  isAnySeaLane,
  isTownUnlocked,
} from '../data/taiwanMap';
import { getHdHeroSprite, getHdSpiritSprite } from '../graphics/hdImageLoader';
import { getSpriteBank, getTileSprite, TILE_SIZE } from '../graphics/pixelArt';
import type { ChapterNumber, Direction, KeyItemId, QuestProgress, TileType } from '../types/game';

function isWaterTile(tile: TileType): boolean {
  return tile === 'OCEAN' || tile === 'COAST';
}

function isRoadLinkTile(tile: TileType): boolean {
  return tile === 'ROAD' || tile === 'TOWN' || tile === 'GATE_OPEN' || tile === 'GATE_LOCKED';
}

interface WorldMapCanvasProps {
  playerPos: { x: number; y: number };
  prevPos: { x: number; y: number };
  moveStartTime: number;
  moveDurationMs: number;
  direction: Direction;
  stepCount: number;
  bumpOffset: { x: number; y: number };
  unlockedGates: string[];
  chapter: ChapterNumber;
  hasSpiritCompanion: boolean;
  quests: QuestProgress;
  keyItems: KeyItemId[];
  autoPath?: Array<{ x: number; y: number }>;
  canInteract?: boolean;
  onSelectTile?: (x: number, y: number) => void;
}

export const WorldMapCanvas: React.FC<WorldMapCanvasProps> = ({
  playerPos,
  prevPos,
  moveStartTime,
  moveDurationMs,
  direction,
  stepCount,
  bumpOffset,
  unlockedGates,
  chapter,
  hasSpiritCompanion,
  quests,
  keyItems,
  autoPath = [],
  canInteract = true,
  onSelectTile,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerDownRef = useRef(false);
  const lastDragTileRef = useRef<string | null>(null);
  const cameraInfoRef = useRef({
    camX: 0,
    camY: 0,
    viewW: 800,
    viewH: 600,
    miniBoxX: 0,
    miniMapTop: 0,
    miniW: 0,
    miniH: 0,
    miniScale: 4.0,
    showMini: false,
  });

  const stateRef = useRef({
    playerPos,
    prevPos,
    moveStartTime,
    moveDurationMs,
    direction,
    stepCount,
    bumpOffset,
    unlockedGates,
    chapter,
    hasSpiritCompanion,
    quests,
    keyItems,
    autoPath,
  });

  stateRef.current = {
    playerPos,
    prevPos,
    moveStartTime,
    moveDurationMs,
    direction,
    stepCount,
    bumpOffset,
    unlockedGates,
    chapter,
    hasSpiritCompanion,
    quests,
    keyItems,
    autoPath,
  };

  const resolveTileFromPointer = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.clientWidth > 0 ? rect.width / canvas.clientWidth : 1;
    const scaleY = canvas.clientHeight > 0 ? rect.height / canvas.clientHeight : 1;
    const px = (clientX - rect.left) / scaleX;
    const py = (clientY - rect.top) / scaleY;
    const cam = cameraInfoRef.current;

    // 若點擊右上角「台灣輿圖」小地圖，直接換算目標格並自動尋路！
    if (
      cam.showMini &&
      px >= cam.miniBoxX &&
      px <= cam.miniBoxX + cam.miniW &&
      py >= cam.miniMapTop &&
      py <= cam.miniMapTop + cam.miniH
    ) {
      const tx = Math.floor((px - cam.miniBoxX) / cam.miniScale);
      const ty = Math.floor((py - cam.miniMapTop) / cam.miniScale);
      if (tx >= 0 && tx < MAP_WIDTH && ty >= 0 && ty < MAP_HEIGHT) {
        return { x: tx, y: ty };
      }
    }

    const tx = Math.floor((px + cam.camX) / TILE_SIZE);
    const ty = Math.floor((py + cam.camY) / TILE_SIZE);
    if (tx < 0 || tx >= MAP_WIDTH || ty < 0 || ty >= MAP_HEIGHT) return null;
    return { x: tx, y: ty };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canInteract || !onSelectTile) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerDownRef.current = true;
    const tile = resolveTileFromPointer(e.clientX, e.clientY);
    if (tile) {
      lastDragTileRef.current = `${tile.x},${tile.y}`;
      onSelectTile(tile.x, tile.y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerDownRef.current || !canInteract || !onSelectTile) return;
    const tile = resolveTileFromPointer(e.clientX, e.clientY);
    if (!tile) return;
    const key = `${tile.x},${tile.y}`;
    if (key !== lastDragTileRef.current) {
      lastDragTileRef.current = key;
      onSelectTile(tile.x, tile.y);
    }
  };

  const handlePointerUpOrCancel = () => {
    pointerDownRef.current = false;
    lastDragTileRef.current = null;
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bank = getSpriteBank();
    const worldPixelWidth = MAP_WIDTH * TILE_SIZE;
    const worldPixelHeight = MAP_HEIGHT * TILE_SIZE;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(320, Math.floor(container.clientWidth || container.getBoundingClientRect().width));
      const cssH = Math.max(240, Math.floor(container.clientHeight || container.getBoundingClientRect().height));
      const pixelW = Math.floor(cssW * dpr);
      const pixelH = Math.floor(cssH * dpr);
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    let rafId = 0;

    const drawAncientScrollMiniMap = (
      c: CanvasRenderingContext2D,
      viewW: number,
      renderTileX: number,
      renderTileY: number,
      unlocked: string[],
      now: number
    ) => {
      const isCompactView = viewW < 960;
      const scale = isCompactView ? 3.2 : 4.0;
      const miniW = Math.round(MAP_WIDTH * scale);
      const miniH = Math.round(MAP_HEIGHT * scale);
      const headerH = isCompactView ? 28 : 34;
      const pad = isCompactView ? 10 : 16;
      const boxX = viewW - miniW - pad - 12;
      const boxY = isCompactView ? 122 : 84; // 避開主線目標欄（手機直向 2 行時自動下移）

      // 捲軸上下紫檀木軸與金帽
      c.fillStyle = '#2b160c';
      c.fillRect(boxX - 14, boxY - 12, miniW + 28, 10);
      c.fillRect(boxX - 14, boxY + miniH + headerH + 6, miniW + 28, 10);
      c.fillStyle = '#d9b252';
      c.fillRect(boxX - 16, boxY - 11, 5, 8);
      c.fillRect(boxX + miniW + 11, boxY - 11, 5, 8);
      c.fillRect(boxX - 16, boxY + miniH + headerH + 7, 5, 8);
      c.fillRect(boxX + miniW + 11, boxY + miniH + headerH + 7, 5, 8);

      c.fillStyle = '#23140b';
      c.fillRect(boxX - 8, boxY - 2, miniW + 16, miniH + headerH + 8);
      c.strokeStyle = '#d9b252';
      c.lineWidth = 2;
      c.strokeRect(boxX - 7, boxY - 1, miniW + 14, miniH + headerH + 6);

      c.fillStyle = '#f5d882';
      c.font = `bold ${isCompactView ? 17 : 21}px "Noto Serif TC", "PMingLiU", serif`;
      c.textAlign = 'center';
      c.fillText('台 灣 輿 圖', boxX + miniW / 2, boxY + (isCompactView ? 19 : 23));

      const mapTop = boxY + headerH;

      for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
          const tile = getTileAt(x, y, unlocked);
          switch (tile) {
            case 'OCEAN':
              c.fillStyle = '#1b313d';
              break;
            case 'COAST':
              c.fillStyle = '#325a6b';
              break;
            case 'PLAINS':
              c.fillStyle = '#627d58';
              break;
            case 'FOREST':
              c.fillStyle = '#31523c';
              break;
            case 'ROAD':
            case 'GATE_OPEN':
              c.fillStyle = '#c4ae86';
              break;
            case 'MOUNTAIN':
              c.fillStyle = '#4c6163';
              break;
            case 'TOWN':
              c.fillStyle = '#b8292f';
              break;
            case 'GATE_LOCKED':
              c.fillStyle = '#d97706';
              break;
          }
          c.fillRect(boxX + x * scale, mapTop + y * scale, scale, scale);
        }
      }

      for (const town of TOWNS) {
        const open = isTownUnlocked(town, unlocked);
        c.fillStyle = open ? '#f5d882' : '#9c9282';
        c.fillRect(
          boxX + town.x * scale - 1,
          mapTop + town.y * scale - 1,
          scale + 2,
          scale + 2
        );
      }

      // 在小地圖上同步閃爍標出目前可見的章節奇遇事件點（青色）與律島／藍羽島未解謎題（金黃色）
      const questBlink = Math.floor(now / 360) % 2 === 0;
      if (questBlink) {
        for (const marker of MAP_QUEST_MARKERS) {
          if (!marker.isVisible(stateRef.current.chapter, stateRef.current.quests, stateRef.current.keyItems)) {
            continue;
          }
          c.fillStyle = '#38bdf8';
          c.fillRect(
            boxX + marker.x * scale - 1,
            mapTop + marker.y * scale - 1,
            scale + 2,
            scale + 2
          );
        }
        for (const puzzle of ISLAND_PUZZLE_MARKERS) {
          if (puzzle.isSolved(stateRef.current.quests)) continue;
          c.fillStyle = '#facc15';
          c.fillRect(
            boxX + puzzle.x * scale - 1,
            mapTop + puzzle.y * scale - 1,
            scale + 2,
            scale + 2
          );
        }
      }

      const blink = Math.floor(now / 280) % 2 === 0;
      c.fillStyle = blink ? '#fff8d6' : '#dc2626';
      c.fillRect(
        boxX + Math.round(renderTileX * scale) - 1,
        mapTop + Math.round(renderTileY * scale) - 1,
        scale + 2,
        scale + 2
      );
    };

    const render = (now: number) => {
      const s = stateRef.current;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const viewW = canvas.width / dpr;
      const viewH = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const elapsed = now - s.moveStartTime;
      const t =
        s.moveDurationMs > 0 ? Math.min(1, Math.max(0, elapsed / s.moveDurationMs)) : 1;
      const renderTileX =
        s.prevPos.x + (s.playerPos.x - s.prevPos.x) * t + s.bumpOffset.x * 0.16;
      const renderTileY =
        s.prevPos.y + (s.playerPos.y - s.prevPos.y) * t + s.bumpOffset.y * 0.16;

      const playerPxX = renderTileX * TILE_SIZE;
      const playerPxY = renderTileY * TILE_SIZE;

      // 依 HUD 四周介面保留安全視窗邊距，讓主角即使身處最西（蓬壺）、最東（律島／藍羽島）或最南（嵐沙群島）也永遠居於無遮擋視野正中央！
      const isCompactView = viewW < 960;
      const safeLeft = isCompactView ? 16 : 316;
      const safeRight = isCompactView ? 136 : viewW >= 720 ? 196 : 16;
      const safeTop = isCompactView ? 116 : 76;
      const safeBottom = isCompactView ? 220 : 156;
      const openCenterX = safeLeft + Math.max(120, viewW - safeLeft - safeRight) / 2;
      const openCenterY = safeTop + Math.max(120, viewH - safeTop - safeBottom) / 2;

      let camX = playerPxX + TILE_SIZE / 2 - openCenterX;
      let camY = playerPxY + TILE_SIZE / 2 - openCenterY;

      const minCamX = -safeLeft - 48;
      const maxCamX = worldPixelWidth - viewW + safeRight + 48;
      if (maxCamX > minCamX) {
        camX = Math.max(minCamX, Math.min(maxCamX, camX));
      } else {
        camX = -(viewW - worldPixelWidth) / 2;
      }

      const minCamY = -safeTop - 48;
      const maxCamY = worldPixelHeight - viewH + safeBottom + 48;
      if (maxCamY > minCamY) {
        camY = Math.max(minCamY, Math.min(maxCamY, camY));
      } else {
        camY = -(viewH - worldPixelHeight) / 2;
      }

      camX = Math.round(camX);
      camY = Math.round(camY);

      const miniScale = isCompactView ? 3.2 : 4.0;
      const miniW = Math.round(MAP_WIDTH * miniScale);
      const miniH = Math.round(MAP_HEIGHT * miniScale);
      const miniHeaderH = isCompactView ? 28 : 34;
      const miniPad = isCompactView ? 10 : 16;
      const miniBoxY = isCompactView ? 122 : 84;
      const showMini = viewW >= 540 && viewH >= 380;
      cameraInfoRef.current = {
        camX,
        camY,
        viewW,
        viewH,
        miniBoxX: viewW - miniW - miniPad - 12,
        miniMapTop: miniBoxY + miniHeaderH,
        miniW,
        miniH,
        miniScale,
        showMini,
      };

      ctx.fillStyle = '#162936';
      ctx.fillRect(0, 0, viewW, viewH);

      const animFrame = Math.floor(now / 520) % 2;
      // 邊界外補繪無縫動態深海，讓鏡頭滑出島嶼邊界時自然呈現浩瀚大洋！
      const visStartCol = Math.floor(camX / TILE_SIZE) - 1;
      const visEndCol = Math.ceil((camX + viewW) / TILE_SIZE) + 1;
      const visStartRow = Math.floor(camY / TILE_SIZE) - 1;
      const visEndRow = Math.ceil((camY + viewH) / TILE_SIZE) + 1;
      for (let y = visStartRow; y <= visEndRow; y++) {
        for (let x = visStartCol; x <= visEndCol; x++) {
          if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) continue;
          const ox = ((x % 8) + 8) % 8;
          const oy = ((y % 8) + 8) % 8;
          const oceanSprite = getTileSprite(bank, 'OCEAN', ox, oy, animFrame);
          ctx.drawImage(oceanSprite, x * TILE_SIZE - camX, y * TILE_SIZE - camY, TILE_SIZE, TILE_SIZE);
        }
      }

      const startCol = Math.max(0, visStartCol);
      const endCol = Math.min(MAP_WIDTH - 1, visEndCol);
      const startRow = Math.max(0, visStartRow);
      const endRow = Math.min(MAP_HEIGHT - 1, visEndRow);

      // 1. 動態地形渲染（含自動海岸沙岸白浪、連貫石道與山脈仙霧）
      const wavePulse = Math.sin(now / 650);
      for (let y = startRow; y <= endRow; y++) {
        for (let x = startCol; x <= endCol; x++) {
          const tile = getTileAt(x, y, s.unlockedGates);
          const sprite = getTileSprite(bank, tile, x, y, animFrame);
          const dx = x * TILE_SIZE - camX;
          const dy = y * TILE_SIZE - camY;
          ctx.drawImage(sprite, dx, dy, TILE_SIZE, TILE_SIZE);

          // 1a. 海岸與陸地自動銜接：細緻金沙岸緣與柔和拍岸白浪（配合 3 倍大地圖放大）
          if (isWaterTile(tile)) {
            const nTop = !isWaterTile(getTileAt(x, y - 1, s.unlockedGates));
            const nBot = !isWaterTile(getTileAt(x, y + 1, s.unlockedGates));
            const nLeft = !isWaterTile(getTileAt(x - 1, y, s.unlockedGates));
            const nRight = !isWaterTile(getTileAt(x + 1, y, s.unlockedGates));
            if (nTop || nBot || nLeft || nRight) {
              const foamShift = wavePulse * 5.5;
              const sand = 14;
              ctx.save();
              ctx.lineCap = 'round';
              if (nTop) {
                ctx.fillStyle = 'rgba(226, 206, 156, 0.62)';
                ctx.fillRect(dx, dy, TILE_SIZE, sand);
                ctx.strokeStyle = 'rgba(235, 250, 255, 0.78)';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(dx + 4, dy + 22 + foamShift);
                ctx.quadraticCurveTo(dx + TILE_SIZE / 2, dy + 13 + foamShift, dx + TILE_SIZE - 4, dy + 22 + foamShift);
                ctx.stroke();
              }
              if (nBot) {
                ctx.fillStyle = 'rgba(226, 206, 156, 0.62)';
                ctx.fillRect(dx, dy + TILE_SIZE - sand, TILE_SIZE, sand);
                ctx.strokeStyle = 'rgba(235, 250, 255, 0.78)';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(dx + 4, dy + TILE_SIZE - 22 - foamShift);
                ctx.quadraticCurveTo(dx + TILE_SIZE / 2, dy + TILE_SIZE - 13 - foamShift, dx + TILE_SIZE - 4, dy + TILE_SIZE - 22 - foamShift);
                ctx.stroke();
              }
              if (nLeft) {
                ctx.fillStyle = 'rgba(226, 206, 156, 0.62)';
                ctx.fillRect(dx, dy, sand, TILE_SIZE);
                ctx.strokeStyle = 'rgba(235, 250, 255, 0.78)';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(dx + 22 + foamShift, dy + 4);
                ctx.quadraticCurveTo(dx + 13 + foamShift, dy + TILE_SIZE / 2, dx + 22 + foamShift, dy + TILE_SIZE - 4);
                ctx.stroke();
              }
              if (nRight) {
                ctx.fillStyle = 'rgba(226, 206, 156, 0.62)';
                ctx.fillRect(dx + TILE_SIZE - sand, dy, sand, TILE_SIZE);
                ctx.strokeStyle = 'rgba(235, 250, 255, 0.78)';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(dx + TILE_SIZE - 22 - foamShift, dy + 4);
                ctx.quadraticCurveTo(dx + TILE_SIZE - 13 - foamShift, dy + TILE_SIZE / 2, dx + TILE_SIZE - 22 - foamShift, dy + TILE_SIZE - 4);
                ctx.stroke();
              }
              ctx.restore();
            }
          }

          // 1b. 青石官道自動無縫銜接（配合 144px 3 倍放大地磚）
          if (tile === 'ROAD' || tile === 'GATE_OPEN') {
            const bridge = 18;
            ctx.fillStyle = '#d0b88c';
            if (isRoadLinkTile(getTileAt(x, y - 1, s.unlockedGates))) {
              ctx.fillRect(dx + bridge, dy, TILE_SIZE - bridge * 2, bridge);
            }
            if (isRoadLinkTile(getTileAt(x, y + 1, s.unlockedGates))) {
              ctx.fillRect(dx + bridge, dy + TILE_SIZE - bridge, TILE_SIZE - bridge * 2, bridge);
            }
            if (isRoadLinkTile(getTileAt(x - 1, y, s.unlockedGates))) {
              ctx.fillRect(dx, dy + bridge, bridge, TILE_SIZE - bridge * 2);
            }
            if (isRoadLinkTile(getTileAt(x + 1, y, s.unlockedGates))) {
              ctx.fillRect(dx + TILE_SIZE - bridge, dy + bridge, bridge, TILE_SIZE - bridge * 2);
            }
          }

          // 1c. 城鎮柔和暖金燈火光暈（讓七大縣市於地圖上熠熠生輝）
          if (tile === 'TOWN') {
            const townGlow = ctx.createRadialGradient(
              dx + TILE_SIZE / 2,
              dy + TILE_SIZE / 2,
              6,
              dx + TILE_SIZE / 2,
              dy + TILE_SIZE / 2,
              TILE_SIZE * 1.15
            );
            townGlow.addColorStop(0, `rgba(254, 240, 138, ${0.22 + 0.08 * wavePulse})`);
            townGlow.addColorStop(0.55, 'rgba(245, 158, 11, 0.08)');
            townGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = townGlow;
            ctx.fillRect(dx - TILE_SIZE * 0.6, dy - TILE_SIZE * 0.6, TILE_SIZE * 2.2, TILE_SIZE * 2.2);
          }

          // 1d. 忠央山脈縹緲流動山嵐
          if (tile === 'MOUNTAIN' && (x + y) % 3 === 0) {
            const drift = Math.sin(now / 1800 + x * 0.7 + y * 0.4) * 10;
            const mistG = ctx.createRadialGradient(
              dx + TILE_SIZE / 2 + drift,
              dy + TILE_SIZE * 0.75,
              4,
              dx + TILE_SIZE / 2 + drift,
              dy + TILE_SIZE * 0.75,
              TILE_SIZE * 0.9
            );
            mistG.addColorStop(0, 'rgba(242, 249, 246, 0.34)');
            mistG.addColorStop(1, 'rgba(242, 249, 246, 0)');
            ctx.fillStyle = mistG;
            ctx.fillRect(dx - 24, dy, TILE_SIZE + 48, TILE_SIZE + 16);
          }
        }
      }

      // 1.5 已打造帆船時，繪製西岸通往蓬壺秘島的閃亮「蓬壺航道」與離島標牌
      if (s.quests.ch3ShipBuilt) {
        ctx.save();
        for (const seaTile of PENGHU_SEA_LANE_TILES) {
          const sx = seaTile.x * TILE_SIZE - camX;
          const sy = seaTile.y * TILE_SIZE - camY;
          if (sx < -60 || sx > viewW + 60 || sy < -60 || sy > viewH + 60) continue;
          ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
          ctx.fillRect(sx + 4, sy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.strokeStyle = 'rgba(245, 216, 130, 0.7)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx + 6, sy + 6, TILE_SIZE - 12, TILE_SIZE - 12);
        }
        ctx.setLineDash([]);
        // 蓬壺秘島標題牌
        const islandX = 2 * TILE_SIZE + TILE_SIZE / 2 - camX;
        const islandY = 27 * TILE_SIZE - 14 - camY;
        if (islandX > -120 && islandX < viewW + 120 && islandY > -60 && islandY < viewH + 60) {
          ctx.font = 'bold 26px "Noto Serif TC", serif';
          ctx.textAlign = 'center';
          const tag = '🏝️ 蓬壺秘島';
          const tw = Math.ceil(ctx.measureText(tag).width) + 20;
          const th = 36;
          ctx.fillStyle = 'rgba(18, 48, 56, 0.92)';
          ctx.fillRect(Math.round(islandX - tw / 2), Math.round(islandY - th + 6), tw, th);
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(
            Math.round(islandX - tw / 2) + 0.5,
            Math.round(islandY - th + 6.5),
            tw - 1,
            th - 1
          );
          ctx.fillStyle = '#fef08a';
          ctx.fillText(tag, Math.round(islandX), Math.round(islandY - 2));
        }
        ctx.restore();
      }

      // 1.6 太平洋東岸＆極南「嵐沙群島」定期船班航道（律島／藍羽島／嵐沙群島，隨時可乘船渡海探秘！）
      ctx.save();
      for (const seaTile of [...EAST_ISLAND_SEA_LANE_TILES, ...SPRATLY_SEA_LANE_TILES]) {
        const sx = seaTile.x * TILE_SIZE - camX;
        const sy = seaTile.y * TILE_SIZE - camY;
        if (sx < -TILE_SIZE || sx > viewW + TILE_SIZE || sy < -TILE_SIZE || sy > viewH + TILE_SIZE) {
          continue;
        }
        ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.fillRect(sx + 8, sy + 8, TILE_SIZE - 16, TILE_SIZE - 16);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 3;
        ctx.strokeRect(sx + 12, sy + 12, TILE_SIZE - 24, TILE_SIZE - 24);
      }
      ctx.setLineDash([]);

      const eastIslandPlaques = [
        { x: 21, y: 38, text: '⛵ 東岸渡口→律島', border: '#38bdf8', color: '#bae6fd' },
        { x: 25.5, y: 36.8, text: '🏝️ 律島（火霄島）', border: '#34d399', color: '#fef08a' },
        { x: 25.5, y: 41.8, text: '🏝️ 藍羽島（人之島）', border: '#f472b6', color: '#fef08a' },
        { x: 15, y: 47.4, text: '⛵ 肯丁南港→嵐沙', border: '#38bdf8', color: '#bae6fd' },
        { x: 15.5, y: 50.8, text: '🏝️ 嵐沙群島・泰平島', border: '#fde047', color: '#fef08a' },
        { x: 23, y: 52.6, text: '🪸 中洲珊瑚礁', border: '#fb7185', color: '#fecdd3' },
        { x: 14, y: 12.75, text: '🏔️ 護國神山・台極殿', border: '#38bdf8', color: '#fef08a' },
      ];
      // 護國神山・台極殿（14,13）專屬青金仙晶光陣地標（永久閃耀於星竹城東側！）
      {
        const tx = 14 * TILE_SIZE + TILE_SIZE / 2 - camX;
        const ty = 13 * TILE_SIZE + TILE_SIZE / 2 - camY;
        if (tx > -160 && tx < viewW + 160 && ty > -160 && ty < viewH + 160) {
          const tsmcGlow = ctx.createRadialGradient(tx, ty, 8, tx, ty, 86);
          tsmcGlow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
          tsmcGlow.addColorStop(0.55, 'rgba(250, 204, 21, 0.22)');
          tsmcGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = tsmcGlow;
          ctx.beginPath();
          ctx.arc(tx, ty, 86, 0, Math.PI * 2);
          ctx.fill();

          // 鎏金仙晶山嶽殿宇剪影
          ctx.fillStyle = '#0f293a';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tx - 46, ty + 34);
          ctx.lineTo(tx - 16, ty - 28);
          ctx.lineTo(tx, ty - 42);
          ctx.lineTo(tx + 16, ty - 28);
          ctx.lineTo(tx + 46, ty + 34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fef08a';
          ctx.font = '32px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💎', tx, ty + 4);
          ctx.textBaseline = 'alphabetic';
        }
      }
      ctx.font = 'bold 26px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      for (const plaque of eastIslandPlaques) {
        const px = plaque.x * TILE_SIZE + TILE_SIZE / 2 - camX;
        const py = plaque.y * TILE_SIZE - 8 - camY;
        if (px < -180 || px > viewW + 180 || py < -60 || py > viewH + 60) continue;
        const tw = Math.ceil(ctx.measureText(plaque.text).width) + 24;
        const th = 38;
        ctx.fillStyle = 'rgba(14, 42, 52, 0.94)';
        ctx.fillRect(Math.round(px - tw / 2), Math.round(py - th + 6), tw, th);
        ctx.strokeStyle = plaque.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(
          Math.round(px - tw / 2) + 0.5,
          Math.round(py - th + 6.5),
          tw - 1,
          th - 1
        );
        ctx.fillStyle = plaque.color;
        ctx.fillText(plaque.text, Math.round(px), Math.round(py - 2));
      }
      ctx.restore();

      // 2. 尚未解鎖的古風關隘牌匾（若是當前主線關主則加上「⚔ 關主」金色高亮！）
      ctx.font = 'bold 24px "Noto Serif TC", "PMingLiU", serif';
      ctx.textAlign = 'center';
      for (const gate of GATES) {
        if (s.unlockedGates.includes(gate.id)) continue;

        const midTile = gate.tiles[Math.floor(gate.tiles.length / 2)];
        const gx = midTile.x * TILE_SIZE + TILE_SIZE / 2 - camX;
        const gy = midTile.y * TILE_SIZE - camY - 6;
        if (gx < -110 || gx > viewW + 110 || gy < -40 || gy > viewH + 40) continue;

        const isCurrentBossGate =
          gate.requiredChapter !== undefined && gate.requiredChapter === s.chapter;
        let label = isCurrentBossGate
          ? `⚔ ${gate.name}・挑戰關主`
          : `【${gate.name}・封】`;
        if (gate.id === 'new_taipei_to_taipei' && s.chapter === 3 && !s.quests.ch3TunnelBlasted) {
          label = s.keyItems.includes('dynamite')
            ? '🧨 崩塌山洞・點火炸開隧道！'
            : '🪨 崩塌山洞・需合成炸藥';
        }
        const boxW = Math.ceil(ctx.measureText(label).width) + 22;
        const boxH = 36;

        ctx.fillStyle = isCurrentBossGate
          ? 'rgba(130, 22, 22, 0.96)'
          : 'rgba(62, 20, 16, 0.92)';
        ctx.fillRect(Math.round(gx - boxW / 2), Math.round(gy - boxH + 4), boxW, boxH);
        ctx.strokeStyle = isCurrentBossGate ? '#fef08a' : '#d9b252';
        ctx.lineWidth = isCurrentBossGate ? 2 : 1.5;
        ctx.strokeRect(
          Math.round(gx - boxW / 2) + 0.5,
          Math.round(gy - boxH + 4.5),
          boxW - 1,
          boxH - 1
        );

        ctx.fillStyle = isCurrentBossGate ? '#fef08a' : '#f5d882';
        ctx.fillText(label, Math.round(gx), Math.round(gy - 5));
      }

      // 2.5 初期奇遇：尚未結緣的「凰潔小靈」在地圖上閃耀漂浮
      const spiritFrame = Math.floor(now / 260) % 2;
      const floatBob = Math.round(Math.sin(now / 300) * 4);
      if (!s.hasSpiritCompanion) {
        const sx = SPIRIT_EVENT_POS.x * TILE_SIZE - camX;
        const sy = SPIRIT_EVENT_POS.y * TILE_SIZE - camY;
        if (sx > -180 && sx < viewW + 180 && sy > -180 && sy < viewH + 180) {
          // 碧玉靈光光暈
          const aura = ctx.createRadialGradient(
            sx + TILE_SIZE / 2,
            sy + TILE_SIZE / 2 + floatBob,
            10,
            sx + TILE_SIZE / 2,
            sy + TILE_SIZE / 2 + floatBob,
            72
          );
          aura.addColorStop(0, 'rgba(103, 232, 249, 0.62)');
          aura.addColorStop(1, 'rgba(74, 222, 128, 0)');
          ctx.fillStyle = aura;
          ctx.fillRect(sx - 20, sy - 20, TILE_SIZE + 40, TILE_SIZE + 40);

          const hdSpirit = getHdSpiritSprite();
          ctx.drawImage(
            hdSpirit ?? bank.spirit[spiritFrame],
            sx + 16,
            sy + 14 + floatBob,
            TILE_SIZE - 32,
            TILE_SIZE - 32
          );

          ctx.font = 'bold 24px "Noto Serif TC", "PMingLiU", serif';
          ctx.textAlign = 'center';
          const tag = '✨ 奇異靈光';
          const tagW = Math.ceil(ctx.measureText(tag).width) + 20;
          const tagH = 34;
          ctx.fillStyle = 'rgba(18, 54, 46, 0.92)';
          ctx.fillRect(Math.round(sx + TILE_SIZE / 2 - tagW / 2), sy - tagH - 4, tagW, tagH);
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(
            Math.round(sx + TILE_SIZE / 2 - tagW / 2) + 0.5,
            sy - tagH - 3.5,
            tagW - 1,
            tagH - 1
          );
          ctx.fillStyle = '#fef08a';
          ctx.fillText(tag, Math.round(sx + TILE_SIZE / 2), sy - 12);
        }
      }

      // 2.6 各章節劇情互動地標（仙人秘洞、受傷老人、古封寶箱、火種／樹枝／硝石、寶島靈壇）
      const pulse = 0.55 + 0.45 * Math.sin(now / 280);
      for (const marker of MAP_QUEST_MARKERS) {
        if (!marker.isVisible(s.chapter, s.quests, s.keyItems)) continue;
        const mx = marker.x * TILE_SIZE - camX;
        const my = marker.y * TILE_SIZE - camY;
        if (mx < -180 || mx > viewW + 180 || my < -180 || my > viewH + 180) continue;

        const centerX = mx + TILE_SIZE / 2;
        const centerY = my + TILE_SIZE / 2;

        // 華麗發光奇遇法陣光環（放大 3 倍地圖比例）
        ctx.save();
        ctx.strokeStyle = marker.accentColor;
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 40 + pulse * 10, 0, Math.PI * 2);
        ctx.stroke();

        // 暗木底圓＋大圖示
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = '#24140b';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '40px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(marker.icon, centerX, centerY + 2);
        ctx.textBaseline = 'alphabetic';

        // 古風劇情牌匾
        ctx.font = 'bold 24px "Noto Serif TC", "PMingLiU", serif';
        const tag = `${marker.icon} ${marker.label}`;
        const tagW = Math.ceil(ctx.measureText(tag).width) + 20;
        const tagH = 34;
        ctx.fillStyle = 'rgba(28, 16, 10, 0.94)';
        ctx.fillRect(Math.round(centerX - tagW / 2), Math.round(my - tagH - 6), tagW, tagH);
        ctx.strokeStyle = marker.accentColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
          Math.round(centerX - tagW / 2) + 0.5,
          Math.round(my - tagH - 5.5),
          tagW - 1,
          tagH - 1
        );
        ctx.fillStyle = marker.accentColor;
        ctx.fillText(tag, Math.round(centerX), Math.round(my - 14));
        ctx.restore();
      }

      // 2.7 律島＆藍羽島專屬解謎地標（未解時金色問號脈動，已解顯示完成徽記）
      for (const puzzle of ISLAND_PUZZLE_MARKERS) {
        const solved = puzzle.isSolved(s.quests);
        const mx = puzzle.x * TILE_SIZE - camX;
        const my = puzzle.y * TILE_SIZE - camY;
        if (mx < -180 || mx > viewW + 180 || my < -180 || my > viewH + 180) continue;

        const centerX = mx + TILE_SIZE / 2;
        const centerY = my + TILE_SIZE / 2;

        ctx.save();
        ctx.strokeStyle = solved ? '#86efac' : puzzle.accentColor;
        ctx.globalAlpha = solved ? 0.72 : pulse;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(centerX, centerY, (solved ? 36 : 42) + (solved ? 0 : pulse * 9), 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 0.94;
        ctx.fillStyle = solved ? '#143326' : '#24140b';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '38px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(solved ? '✅' : puzzle.icon, centerX, centerY + 2);
        ctx.textBaseline = 'alphabetic';

        ctx.font = 'bold 24px "Noto Serif TC", "PMingLiU", serif';
        const tag = solved ? `✅ ${puzzle.label}（已解）` : `❓ ${puzzle.label}`;
        const tagW = Math.ceil(ctx.measureText(tag).width) + 22;
        const tagH = 36;
        ctx.fillStyle = solved ? 'rgba(18, 52, 38, 0.94)' : 'rgba(28, 16, 10, 0.94)';
        ctx.fillRect(Math.round(centerX - tagW / 2), Math.round(my - tagH - 6), tagW, tagH);
        ctx.strokeStyle = solved ? '#86efac' : puzzle.accentColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(
          Math.round(centerX - tagW / 2) + 0.5,
          Math.round(my - tagH - 5.5),
          tagW - 1,
          tagH - 1
        );
        ctx.fillStyle = solved ? '#bbf7d0' : puzzle.accentColor;
        ctx.fillText(tag, Math.round(centerX), Math.round(my - 14));
        ctx.restore();
      }

      // 2.8 滑鼠／觸控點擊尋路路徑光點與目的地脈動金環
      if (s.autoPath.length > 0) {
        ctx.save();
        for (let i = 0; i < s.autoPath.length; i++) {
          const step = s.autoPath[i];
          const px = step.x * TILE_SIZE + TILE_SIZE / 2 - camX;
          const py = step.y * TILE_SIZE + TILE_SIZE / 2 - camY;
          if (px < -TILE_SIZE || px > viewW + TILE_SIZE || py < -TILE_SIZE || py > viewH + TILE_SIZE) {
            continue;
          }
          const isDest = i === s.autoPath.length - 1;
          if (isDest) {
            const ringR = 26 + 10 * Math.sin(now / 180);
            ctx.strokeStyle = '#fef08a';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 16;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(px, py, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
            ctx.beginPath();
            ctx.arc(px, py, 16, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
            ctx.beginPath();
            ctx.arc(px, py, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 3. 1080p 帥氣主角「神博羊」立繪直接登場於大地圖（乘船渡海往蓬壺／律島／藍羽島時切換為古風大帆船！）
      const isMoving = t < 1;
      const walkFrame = isMoving ? s.stepCount % 2 : 0;
      const isSailing = isAnySeaLane(s.playerPos.x, s.playerPos.y, s.quests.ch3ShipBuilt);
      const heroScreenX = Math.round(playerPxX - camX);
      const heroScreenY = Math.round(playerPxY - camY);
      const heroCenterX = heroScreenX + TILE_SIZE / 2;
      const heroFeetY = heroScreenY + TILE_SIZE - 10;
      const hdHero = getHdHeroSprite('shenboyang');

      if (isSailing) {
        ctx.drawImage(bank.sailboat[animFrame], heroScreenX, heroScreenY, TILE_SIZE, TILE_SIZE);
        if (hdHero) {
          ctx.drawImage(hdHero, heroCenterX - 36, heroScreenY + 24, 72, 72);
        }
      } else if (hdHero) {
        // 腳下立體陰影與微弱仙俠青金光圈
        ctx.save();
        ctx.fillStyle = 'rgba(10, 12, 10, 0.42)';
        ctx.beginPath();
        ctx.ellipse(heroCenterX, heroFeetY, 44, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // 邁步揚起的細微古道微塵
        if (isMoving) {
          ctx.fillStyle = `rgba(240, 226, 192, ${(1 - t) * 0.55})`;
          ctx.beginPath();
          ctx.arc(heroCenterX - 18, heroFeetY - 2, 7 * (1 - t) + 3, 0, Math.PI * 2);
          ctx.arc(heroCenterX + 16, heroFeetY + 1, 6 * (1 - t) + 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 1080p 帥氣神博羊全身立繪：依方向翻轉、行走彈跳與待機呼吸！
        const strideBounce = isMoving ? -Math.abs(Math.sin(t * Math.PI)) * 12 : Math.sin(now / 480) * 2.5;
        const strideLean = isMoving ? (walkFrame === 0 ? -0.045 : 0.045) : 0;
        const breatheScaleY = isMoving ? 1 : 1 + Math.sin(now / 480) * 0.015;
        const flipX = s.direction === 'right' || s.direction === 'up' ? -1 : 1;
        const drawSize = Math.round(TILE_SIZE * 1.12);

        ctx.translate(heroCenterX, heroFeetY + strideBounce);
        ctx.rotate(strideLean);
        ctx.scale(flipX, breatheScaleY);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(hdHero, -drawSize / 2, -drawSize + 8, drawSize, drawSize);
        ctx.restore();
      } else {
        ctx.drawImage(bank.hero[s.direction][walkFrame], heroScreenX, heroScreenY, TILE_SIZE, TILE_SIZE);
      }

      // 已結緣後，1080p 唯美「凰潔小靈」輕盈飛舞在神博羊肩側！
      if (s.hasSpiritCompanion) {
        const companionX = heroScreenX + TILE_SIZE - 26;
        const companionY = heroScreenY - 12 + floatBob * 1.6;
        const hdSpirit = getHdSpiritSprite();
        ctx.save();
        ctx.shadowColor = 'rgba(103, 232, 249, 0.82)';
        ctx.shadowBlur = 16;
        ctx.drawImage(hdSpirit ?? bank.spirit[spiritFrame], companionX, companionY, 72, 72);
        ctx.restore();
      }

      ctx.font = 'bold 24px "Noto Serif TC", "PMingLiU", serif';
      ctx.textAlign = 'center';
      const heroLabel = isSailing ? '⛵ 神博羊' : '神博羊';
      const heroTextW = Math.ceil(ctx.measureText(heroLabel).width) + 22;
      const heroTagH = 34;
      const heroTagY = heroScreenY - heroTagH - 12;
      ctx.fillStyle = 'rgba(31, 18, 11, 0.92)';
      ctx.fillRect(
        Math.round(heroCenterX - heroTextW / 2),
        heroTagY,
        heroTextW,
        heroTagH
      );
      ctx.strokeStyle = '#f5d882';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(
        Math.round(heroCenterX - heroTextW / 2) + 0.5,
        heroTagY + 0.5,
        heroTextW - 1,
        heroTagH - 1
      );
      ctx.fillStyle = '#fef08a';
      ctx.fillText(heroLabel, Math.round(heroCenterX), heroTagY + 25);

      // 4. 七大縣市古風城鎮牌匾
      ctx.font = 'bold 28px "Noto Serif TC", "PMingLiU", serif';
      ctx.textAlign = 'center';
      for (const town of TOWNS) {
        const tx = town.x * TILE_SIZE + TILE_SIZE / 2 - camX;
        const ty = town.y * TILE_SIZE + TILE_SIZE + 32 - camY;
        if (tx < -160 || tx > viewW + 160 || ty < -60 || ty > viewH + 60) continue;

        const isOpen = isTownUnlocked(town, s.unlockedGates);
        const isFinalBossTown = town.id === 'taipei' && s.chapter === 4;
        const label = isFinalBossTown
          ? '⚔ 太北・最終決戰'
          : isOpen
            ? `${town.name}`
            : `${town.name}（封）`;
        const textW = Math.ceil(ctx.measureText(label).width) + 26;
        const boxH = 38;
        const rx = Math.round(tx - textW / 2);
        const ry = Math.round(ty - 28);

        ctx.fillStyle = isFinalBossTown
          ? 'rgba(115, 18, 36, 0.95)'
          : isOpen
            ? 'rgba(34, 19, 11, 0.93)'
            : 'rgba(32, 31, 30, 0.86)';
        ctx.fillRect(rx, ry, textW, boxH);
        ctx.strokeStyle = isFinalBossTown ? '#fef08a' : isOpen ? '#d9b252' : '#857d72';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx + 0.5, ry + 0.5, textW - 1, boxH - 1);

        if (isOpen && !isFinalBossTown) {
          ctx.fillStyle = '#b8292f';
          ctx.fillRect(rx + 3, ry + 4, 3, boxH - 8);
        }

        ctx.fillStyle = isFinalBossTown ? '#fef08a' : isOpen ? '#f7eed9' : '#b8b1a6';
        ctx.fillText(label, Math.round(tx + (isOpen && !isFinalBossTown ? 2 : 0)), Math.round(ty));
      }

      // 4.5 大地圖仙俠動態大氣層：悠閒飛鶴、浮雲薄霧、落花與金色陽光微塵
      const sec = now / 1000;
      ctx.save();
      // 柔和飄過寶島上空的半透明雲霧帶
      for (let i = 0; i < 4; i++) {
        const cloudX = ((i * 420 + sec * (11 + i * 3)) % (viewW + 420)) - 210;
        const cloudY = ((i * 190 + 70) % Math.max(200, viewH - 80));
        const cg = ctx.createRadialGradient(cloudX, cloudY, 16, cloudX, cloudY, 150);
        cg.addColorStop(0, 'rgba(248, 250, 245, 0.14)');
        cg.addColorStop(0.55, 'rgba(236, 245, 242, 0.06)');
        cg.addColorStop(1, 'rgba(236, 245, 242, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(cloudX - 150, cloudY - 56, 300, 112);
      }

      // 盤旋於群山與海面上的古風白鶴剪影（3 隻成群）
      for (let b = 0; b < 3; b++) {
        const bx = ((b * 340 + sec * (26 + b * 4)) % (viewW + 180)) - 90;
        const by = 84 + b * 118 + Math.sin(sec * 1.4 + b * 2) * 22;
        const flap = Math.sin(sec * 5.2 + b * 1.7) * 5;
        ctx.strokeStyle = 'rgba(255, 252, 240, 0.78)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 11, by + flap);
        ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
        ctx.stroke();
      }

      // 飄落淡櫻花瓣與日光金塵
      for (let p = 0; p < 18; p++) {
        const px = ((p * 127 + sec * (16 + (p % 3) * 5)) % (viewW + 40)) - 20;
        const py = ((p * 79 + sec * (12 + (p % 4) * 3)) % (viewH + 40)) - 20;
        if (p % 3 === 0) {
          ctx.fillStyle = 'rgba(255, 214, 226, 0.65)';
          ctx.beginPath();
          ctx.ellipse(px, py, 3.6, 1.8, sec + p, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const a = 0.25 + 0.45 * Math.abs(Math.sin(sec * 1.6 + p));
          ctx.fillStyle = `rgba(254, 240, 138, ${a})`;
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 5. 溫潤古畫宣紙光暈與四邊水墨暈角
      const sunWash = ctx.createRadialGradient(
        viewW * 0.18,
        viewH * 0.12,
        10,
        viewW * 0.18,
        viewH * 0.12,
        Math.max(viewW, viewH) * 0.65
      );
      sunWash.addColorStop(0, 'rgba(255, 236, 179, 0.12)');
      sunWash.addColorStop(1, 'rgba(255, 236, 179, 0)');
      ctx.fillStyle = sunWash;
      ctx.fillRect(0, 0, viewW, viewH);

      const vignette = ctx.createRadialGradient(
        viewW / 2,
        viewH / 2,
        Math.min(viewW, viewH) * 0.36,
        viewW / 2,
        viewH / 2,
        Math.max(viewW, viewH) * 0.72
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(12, 10, 8, 0.38)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, viewW, viewH);

      // 6. 台灣輿圖小地圖
      if (viewW >= 540 && viewH >= 380) {
        drawAncientScrollMiniMap(
          ctx,
          viewW,
          renderTileX,
          renderTileY,
          s.unlockedGates,
          now
        );
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={handlePointerUpOrCancel}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          touchAction: 'none',
          cursor: canInteract ? 'pointer' : 'default',
        }}
      />
    </div>
  );
};
