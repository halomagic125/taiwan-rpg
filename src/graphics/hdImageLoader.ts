import type { EnemySpriteKey, HeroId } from '../types/game';

export type ChromaKeyMode = 'green' | 'magenta' | 'white';

export interface HdAssetStore {
  heroes: Partial<Record<HeroId, HTMLCanvasElement>>;
  portraits: Partial<Record<HeroId, HTMLCanvasElement>>;
  spirit: HTMLCanvasElement | null;
  enemies: Partial<Record<EnemySpriteKey, HTMLCanvasElement>>;
  version: number;
}

const store: HdAssetStore = {
  heroes: {},
  portraits: {},
  spirit: null,
  enemies: {},
  version: 0,
};

const listeners = new Set<() => void>();
let initialized = false;

function notifyListeners() {
  store.version += 1;
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore subscriber errors
    }
  });
}

export function subscribeHdAssetsReady(cb: () => void): () => void {
  ensureHdAssetsLoading();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getHdHeroSprite(heroId: HeroId): HTMLCanvasElement | null {
  ensureHdAssetsLoading();
  return store.heroes[heroId] ?? null;
}

export function getHdHeroPortrait(heroId: HeroId): HTMLCanvasElement | null {
  ensureHdAssetsLoading();
  return store.portraits[heroId] ?? null;
}

export function getHdSpiritSprite(): HTMLCanvasElement | null {
  ensureHdAssetsLoading();
  return store.spirit;
}

export function getHdEnemySprite(spriteKey: EnemySpriteKey): HTMLCanvasElement | null {
  ensureHdAssetsLoading();
  return store.enemies[spriteKey] ?? null;
}

/**
 * 智慧二階段色鍵去背 + 邊緣柔化 + 去溢色（Zero-Halo De-spill）+ 自動裁切居中
 * - 階段 1：從圖片四邊與純高飽和色鍵口袋進行 BFS 泛洪，確保角色內部翡翠玉佩、青玉劍與雙眸完全不被誤刪。
 * - 階段 2：對背景相鄰 2px 邊界像素執行柔和透明度漸變與綠/洋紅溢色抑制。
 * - 階段 3：自動計算有效輪廓包圍盒，縮放並置中繪製至 512×512 高解析度透明畫布。
 */
function chromaKeyAndNormalize(
  img: HTMLImageElement,
  mode: ChromaKeyMode,
  outSize = 512,
  alignBottom = true
): HTMLCanvasElement {
  // 限制處理暫存圖尺寸上限 1024px，兼顧極致畫質與毫秒級載入速度
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d', { willReadFrequently: true })!;
  wctx.imageSmoothingEnabled = true;
  wctx.imageSmoothingQuality = 'high';
  wctx.drawImage(img, 0, 0, w, h);

  const imgData = wctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;

  const excessAt = (idx4: number): number => {
    const r = data[idx4];
    const g = data[idx4 + 1];
    const b = data[idx4 + 2];
    if (mode === 'green') {
      return g - Math.max(r, b);
    }
    if (mode === 'white') {
      const minC = Math.min(r, g, b);
      const spread = Math.max(r, g, b) - minC;
      return minC - spread * 1.4;
    }
    return Math.min(r, b) - g;
  };

  const isStrongKey = (idx4: number): boolean => {
    const r = data[idx4];
    const g = data[idx4 + 1];
    const b = data[idx4 + 2];
    if (mode === 'green') {
      return g > 148 && g - Math.max(r, b) > 74;
    }
    if (mode === 'white') {
      // 白底模式僅由四邊界向外 BFS 泛洪，不掃描角色內部高光（保護白色絲綢戰袍！）
      return false;
    }
    return r > 148 && b > 148 && Math.min(r, b) - g > 74;
  };

  const isSoftKey = (idx4: number): boolean => {
    const r = data[idx4];
    const g = data[idx4 + 1];
    const b = data[idx4 + 2];
    if (mode === 'green') {
      return g > 96 && g - Math.max(r, b) > 26;
    }
    if (mode === 'white') {
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      return minC > 228 && maxC - minC < 24;
    }
    return r > 96 && b > 96 && Math.min(r, b) - g > 26;
  };

  // BFS 標記所有連通的背景區域（包含四邊界 + 封閉高純度色鍵鏤空如衣袖、腿間、飄帶間隙）
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushIfNew = (p: number) => {
    if (!isBg[p]) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  // 四邊界種子
  for (let x = 0; x < w; x++) {
    if (isSoftKey(x * 4)) pushIfNew(x);
    const bot = (h - 1) * w + x;
    if (isSoftKey(bot * 4)) pushIfNew(bot);
  }
  for (let y = 0; y < h; y++) {
    const left = y * w;
    if (isSoftKey(left * 4)) pushIfNew(left);
    const right = y * w + (w - 1);
    if (isSoftKey(right * 4)) pushIfNew(right);
  }

  // 高純度色鍵鏤空種子（例如手臂與飄帶之間的純綠/純洋紅區塊）
  for (let p = 0; p < total; p++) {
    if (!isBg[p] && isStrongKey(p * 4)) {
      pushIfNew(p);
    }
  }

  // 四連通 BFS 擴散至柔和邊緣
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;

    if (x > 0) {
      const np = p - 1;
      if (!isBg[np] && isSoftKey(np * 4)) pushIfNew(np);
    }
    if (x < w - 1) {
      const np = p + 1;
      if (!isBg[np] && isSoftKey(np * 4)) pushIfNew(np);
    }
    if (y > 0) {
      const np = p - w;
      if (!isBg[np] && isSoftKey(np * 4)) pushIfNew(np);
    }
    if (y < h - 1) {
      const np = p + w;
      if (!isBg[np] && isSoftKey(np * 4)) pushIfNew(np);
    }
  }

  // 將背景像素設為完全透明
  for (let p = 0; p < total; p++) {
    if (isBg[p]) {
      data[p * 4 + 3] = 0;
    }
  }

  // 標記距離背景 1~2px 的輪廓邊緣，進行柔邊羽化與去溢色（De-spill）
  const dist = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    if (isBg[p]) continue;
    const x = p % w;
    const y = (p - x) / w;
    if (
      (x > 0 && isBg[p - 1]) ||
      (x < w - 1 && isBg[p + 1]) ||
      (y > 0 && isBg[p - w]) ||
      (y < h - 1 && isBg[p + w])
    ) {
      dist[p] = 1;
    }
  }
  for (let p = 0; p < total; p++) {
    if (isBg[p] || dist[p] === 1) continue;
    const x = p % w;
    const y = (p - x) / w;
    if (
      (x > 0 && dist[p - 1] === 1) ||
      (x < w - 1 && dist[p + 1] === 1) ||
      (y > 0 && dist[p - w] === 1) ||
      (y < h - 1 && dist[p + w] === 1)
    ) {
      dist[p] = 2;
    }
  }

  for (let p = 0; p < total; p++) {
    const d = dist[p];
    if (d === 0) continue;
    const i = p * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const ex = excessAt(i);

    if (mode === 'green') {
      if (ex > 6) {
        const cap = Math.round((r + b) * 0.52);
        data[i + 1] = Math.min(g, cap);
      }
      if (d === 1 && ex > 10) {
        const alphaScale = Math.max(0, 1 - (ex - 8) / 28);
        data[i + 3] = Math.round(data[i + 3] * alphaScale);
      }
    } else if (mode === 'white') {
      // 白底輪廓抗鋸齒柔邊：輕微柔化極亮白邊毛刺，保留深色髮捲與金邊銳利度
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      if (d === 1 && minC > 192 && maxC - minC < 32) {
        const alphaScale = Math.max(0.15, 1 - (minC - 188) / 68);
        data[i + 3] = Math.round(data[i + 3] * alphaScale);
      }
    } else {
      if (ex > 6) {
        const lum = Math.round(g * 0.85 + Math.min(r, b) * 0.15);
        data[i] = Math.min(r, lum + 24);
        data[i + 2] = Math.min(b, lum + 24);
      }
      if (d === 1 && ex > 10) {
        const alphaScale = Math.max(0, 1 - (ex - 8) / 28);
        data[i + 3] = Math.round(data[i + 3] * alphaScale);
      }
    }
  }

  wctx.putImageData(imgData, 0, 0);

  // 計算非透明像素包圍盒（過濾極微弱雜點 alpha > 32）
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return work;
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;

  const out = document.createElement('canvas');
  out.width = outSize;
  out.height = outSize;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  const pad = Math.round(outSize * 0.03);
  const avail = outSize - pad * 2;
  const fit = Math.min(avail / bw, avail / bh);
  const dw = bw * fit;
  const dh = bh * fit;
  const dx = (outSize - dw) * 0.5;
  const dy = alignBottom ? outSize - pad - dh : (outSize - dh) * 0.5;

  octx.drawImage(work, minX, minY, bw, bh, dx, dy, dw, dh);
  return out;
}

/**
 * 自去背完成之角色全身立繪自動裁切精緻古風特寫頭像（256×256）
 */
function buildPortraitFromHero(
  heroCanvas: HTMLCanvasElement,
  heroId: HeroId
): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 依角色主題繪製古風宣紙光暈底色
  const bg = ctx.createRadialGradient(size * 0.5, size * 0.36, 14, size * 0.5, size * 0.5, size * 0.72);
  if (heroId === 'shenboyang') {
    bg.addColorStop(0, '#44787a');
    bg.addColorStop(0.62, '#1f3b40');
    bg.addColorStop(1, '#101d21');
  } else if (heroId === 'xiongbati') {
    bg.addColorStop(0, '#784226');
    bg.addColorStop(0.62, '#3d2013');
    bg.addColorStop(1, '#1b0d08');
  } else {
    bg.addColorStop(0, '#3a6a9c');
    bg.addColorStop(0.62, '#1d365c');
    bg.addColorStop(1, '#0e192e');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // 古風淡金雲紋圓光
  ctx.strokeStyle = 'rgba(245, 216, 130, 0.34)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.48, size * 0.41, 0, Math.PI * 2);
  ctx.stroke();

  // 依各角色構圖微調臉部特寫裁切區（皆在 512×512 正規化畫布座標系）
  const cropMap: Record<HeroId, { sx: number; sy: number; sw: number; sh: number }> = {
    shenboyang: { sx: 174, sy: 18, sw: 176, sh: 176 },
    xiongbati: { sx: 148, sy: 34, sw: 255, sh: 255 },
    qingyuling: { sx: 132, sy: 14, sw: 235, sh: 235 },
  };
  const crop = cropMap[heroId];

  ctx.save();
  ctx.filter = 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.55))';
  ctx.drawImage(heroCanvas, crop.sx, crop.sy, crop.sw, crop.sh, 0, 4, size, size);
  ctx.restore();

  // 底部柔暗漸層＋鎏金內框
  const vig = ctx.createLinearGradient(0, size * 0.72, 0, size);
  vig.addColorStop(0, 'rgba(18, 10, 6, 0)');
  vig.addColorStop(1, 'rgba(18, 10, 6, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(245, 216, 130, 0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, size - 6, size - 6);

  return c;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

export function ensureHdAssetsLoading(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const heroFiles: Array<{ id: HeroId; url: string; mode: ChromaKeyMode }> = [
    { id: 'shenboyang', url: './assets/hero-shenboyang.jpg?v=3', mode: 'white' },
    { id: 'xiongbati', url: './assets/hero-xiongbati.jpg', mode: 'green' },
    { id: 'qingyuling', url: './assets/hero-qingyuling.jpg', mode: 'green' },
  ];

  heroFiles.forEach(({ id, url, mode }) => {
    loadImage(url)
      .then((img) => {
        const sprite = chromaKeyAndNormalize(img, mode, 512, true);
        store.heroes[id] = sprite;
        store.portraits[id] = buildPortraitFromHero(sprite, id);
        notifyListeners();
      })
      .catch(() => {
        // fallback to procedural art silently
      });
  });

  loadImage('./assets/spirit-yulu.jpg')
    .then((img) => {
      store.spirit = chromaKeyAndNormalize(img, 'magenta', 384, false);
      notifyListeners();
    })
    .catch(() => {
      // fallback to procedural spirit silently
    });

  // 載入已生成的 1080p 魔王／怪物原畫（若後續擴充更多原畫可直接在此加掛）
  const enemyFiles: Array<{ key: EnemySpriteKey; url: string; mode: ChromaKeyMode }> = [
    { key: 'boss_south', url: './assets/boss-south.jpg', mode: 'green' },
  ];

  enemyFiles.forEach(({ key, url, mode }) => {
    loadImage(url)
      .then((img) => {
        store.enemies[key] = chromaKeyAndNormalize(img, mode, 512, true);
        notifyListeners();
      })
      .catch(() => {
        // fallback to 512px painterly procedural art silently
      });
  });
}
