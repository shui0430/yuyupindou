// 像素化 + 颜色量化算法
import { nearestColor, MARD_PALETTE_LAB } from './palette.js';

/**
 * 把图片缩放到 gridSize x gridSize 并平均每个网格的像素颜色
 * @param {HTMLImageElement|HTMLCanvasElement} source
 * @param {number} gridSize - 目标网格大小(N x N)
 * @returns {string[][]} 二维数组,每个元素是 '#rrggbb' 颜色字符串
 */
export function sampleImageToGrid(source, gridSize) {
  const canvas = document.createElement('canvas');
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // 关闭抗锯齿,得到更"块状"的结果(更像拼豆)
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(source, 0, 0, gridSize, gridSize);
  const data = ctx.getImageData(0, 0, gridSize, gridSize).data;

  const grid = [];
  for (let y = 0; y < gridSize; y++) {
    const row = [];
    for (let x = 0; x < gridSize; x++) {
      const i = (y * gridSize + x) * 4;
      const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
      if (a < 30) {
        // 透明像素 -> 默认白
        row.push('#ffffff');
      } else {
        const hex = '#' + [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('');
        row.push(hex);
      }
    }
    grid.push(row);
  }
  return grid;
}

/**
 * 把颜色映射到 MARD 色卡上的最近色
 * @param {string[][]} rawGrid - sampleImageToGrid 的输出
 * @returns {{ grid: string[][], palette: Map<string, ColorEntry> }}
 *   grid[i][j] 是 MARD 色号
 *   palette 统计每个色号在图中的使用次数
 */
export function quantizeToMard(rawGrid) {
  const grid = [];
  const palette = new Map(); // code -> {code, name, rgb, count, cells:[[x,y]...]}

  for (let y = 0; y < rawGrid.length; y++) {
    const row = [];
    for (let x = 0; x < rawGrid[y].length; x++) {
      const hex = rawGrid[y][x];
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const c = nearestColor(r, g, b);
      row.push(c.code);
      if (!palette.has(c.code)) {
        palette.set(c.code, {
          code: c.code,
          name: c.name,
          rgb: c.rgb,
          count: 0,
          cells: []
        });
      }
      const p = palette.get(c.code);
      p.count++;
      p.cells.push([x, y]);
    }
    grid.push(row);
  }
  return { grid, palette };
}

/**
 * 把使用量小的颜色合并到最近的"大色"
 * 用于限制颜色总数(colorLimit)
 */
export function limitColors(quantized, colorLimit) {
  const { grid, palette } = quantized;
  const entries = Array.from(palette.values()).sort((a, b) => b.count - a.count);
  if (entries.length <= colorLimit) return quantized;

  const keepCodes = new Set(entries.slice(0, colorLimit).map(e => e.code));
  const dropEntries = entries.slice(colorLimit);

  // 为被丢弃的色找一个最近似的"保留色"
  for (const drop of dropEntries) {
    const dr = drop.rgb[0], dg = drop.rgb[1], db = drop.rgb[2];
    let best = null, bestDist = Infinity;
    for (const keepCode of keepCodes) {
      const k = palette.get(keepCode);
      const drr = dr - k.rgb[0], dgg = dg - k.rgb[1], dbb = db - k.rgb[2];
      const d = drr*drr + dgg*dgg + dbb*dbb;
      if (d < bestDist) { bestDist = d; best = k; }
    }
    // 把所有 drop 颜色的格子改成 best 颜色
    for (const [x, y] of drop.cells) {
      grid[y][x] = best.code;
    }
    // 把 drop 的 count 加到 best 上,并合并 cells
    best.count += drop.count;
    best.cells.push(...drop.cells);
    drop.cells = [];
  }

  // 重新构建 palette
  const newPalette = new Map();
  for (const code of keepCodes) {
    newPalette.set(code, palette.get(code));
  }
  return { grid, palette: newPalette };
}

/**
 * 按"推荐拼豆顺序"排序色号
 * 策略:从少到多(少的色号先拼容易完成)
 * 用户可以自行调整
 */
export function sortByCount(quantized, order = 'asc') {
  const arr = Array.from(quantized.palette.values());
  arr.sort((a, b) => order === 'asc' ? a.count - b.count : b.count - a.count);
  return arr;
}
