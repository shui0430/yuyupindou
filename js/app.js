// 拼豆软件 - 主应用入口
import { sampleImageToGrid, quantizeToMard, limitColors, sortByCount } from './quantize.js';
import { State, recommendOrder, BatchMode } from './state.js';
import { GridRenderer } from './renderer.js';

const state = new State({
  step: 'config',     // 'config' | 'pattern'
  sourceImage: null,  // HTMLImageElement
  imageDataUrl: null,
  gridSize: 40,
  colorLimit: 40,
  paletteType: 'mard',
  grid: null,         // string[][] - 色号二维数组
  palette: new Map(), // code -> {code,name,rgb,count,cells,done}
  done: {},           // 'x,y' -> true
  batchMode: false,
  batchCode: null,    // 当前批次色号
  batchOrder: [],     // 推荐批次顺序(code[])
  batchIndex: 0,
});

const els = {
  stepConfig: document.getElementById('step-config'),
  stepPattern: document.getElementById('step-pattern'),
  uploadArea: document.getElementById('upload-area'),
  fileInput: document.getElementById('file-input'),
  uploadPlaceholder: document.getElementById('upload-placeholder'),
  previewImg: document.getElementById('preview-img'),
  customSize: document.getElementById('custom-size'),
  colorLimit: document.getElementById('color-limit'),
  colorLimitVal: document.getElementById('color-limit-val'),
  btnGenerate: document.getElementById('btn-generate'),
  btnReset: document.getElementById('btn-reset'),
  btnHelp: document.getElementById('btn-help'),
  btnBack: document.getElementById('btn-back'),
  patternGrid: document.getElementById('pattern-grid'),
  patternInfo: document.getElementById('pattern-info'),
  legendList: document.getElementById('legend-list'),
  legendStats: document.getElementById('legend-stats'),
  btnBatchPrev: document.getElementById('btn-batch-prev'),
  btnBatchNext: document.getElementById('btn-batch-next'),
  btnBatchMode: document.getElementById('btn-batch-mode'),
  batchSwatch: document.getElementById('batch-swatch'),
  batchCode: document.getElementById('batch-code'),
  batchName: document.getElementById('batch-name'),
  btnExport: document.getElementById('btn-export'),
  helpModal: document.getElementById('help-modal'),
  btnCloseHelp: document.getElementById('btn-close-help'),
  toast: document.getElementById('toast'),
};

const renderer = new GridRenderer(els.patternGrid, {
  onCellClick: (x, y, checked) => toggleCell(x, y, checked),
});

// ====== 工具 ======
function showToast(msg, duration = 2000) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { els.toast.hidden = true; }, duration);
}

function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function getContrastingTextColor([r, g, b]) {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b);
  return lum > 150 ? '#000' : '#fff';
}

// ====== 步骤 1:上传图片 ======
els.uploadArea.addEventListener('click', () => els.fileInput.click());
els.fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const dataUrl = await fileToCompressedDataUrl(file, 1024);
  const img = await loadImage(dataUrl);
  state.set({ sourceImage: img, imageDataUrl: dataUrl });
  els.previewImg.src = dataUrl;
  els.previewImg.hidden = false;
  els.uploadPlaceholder.style.display = 'none';
  els.btnGenerate.disabled = false;
});

function fileToCompressedDataurlImpl(file, maxSize) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
// 重命名避免与下面的 loadImage 冲突
const fileToCompressedDataUrl = fileToCompressedDataurlImpl;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// 尺寸按钮
document.querySelectorAll('.chip[data-size]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chip[data-size]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.set({ gridSize: +btn.dataset.size });
    els.customSize.value = btn.dataset.size;
  });
});
els.customSize.addEventListener('input', () => {
  const v = Math.max(10, Math.min(150, +els.customSize.value || 40));
  document.querySelectorAll('.chip[data-size]').forEach(b => b.classList.toggle('active', +b.dataset.size === v));
  state.set({ gridSize: v });
});
els.colorLimit.addEventListener('input', () => {
  els.colorLimitVal.textContent = els.colorLimit.value;
  state.set({ colorLimit: +els.colorLimit.value });
});
document.querySelectorAll('.palette-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    document.querySelectorAll('.palette-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.set({ paletteType: btn.dataset.palette });
  });
});

// 初始默认
state.set({ gridSize: 40, colorLimit: 40, paletteType: 'mard' });
els.customSize.value = 40;
els.colorLimit.value = 40;
els.colorLimitVal.textContent = '40';
document.querySelector('.chip[data-size="40"]').classList.add('active');

// ====== 步骤 2:生成图纸 ======
els.btnGenerate.addEventListener('click', () => {
  const s = state.get();
  if (!s.sourceImage) {
    showToast('请先上传图片');
    return;
  }
  showToast('生成中…');
  // 用 setTimeout 让 UI 更新 toast
  setTimeout(() => {
    try {
      const raw = sampleImageToGrid(s.sourceImage, s.gridSize);
      let q = quantizeToMard(raw);
      q = limitColors(q, s.colorLimit);
      const ordered = sortByCount(q, 'asc').map(p => p.code);
      const newDone = {};
      // 保留旧 done 标记(同一色号的格)
      const oldDone = s.done || {};
      for (const k of Object.keys(oldDone)) {
        const [x, y] = k.split(',').map(Number);
        if (q.grid[y][x]) newDone[k] = true;
      }
      state.set({
        step: 'pattern',
        grid: q.grid,
        palette: q.palette,
        batchOrder: ordered,
        batchIndex: 0,
        batchCode: null,
        batchMode: false,
        done: newDone,
      });
    } catch (err) {
      console.error(err);
      showToast('生成失败: ' + err.message);
    }
  }, 50);
});

els.btnBack.addEventListener('click', () => {
  if (confirm('回到设置会清空当前图纸进度,继续?')) {
    state.set({ step: 'config' });
  }
});

els.btnReset.addEventListener('click', () => {
  if (confirm('清空当前所有进度?')) {
    state.set({
      step: 'config',
      grid: null,
      palette: new Map(),
      done: {},
      batchCode: null,
      batchMode: false,
      sourceImage: null,
    });
    els.previewImg.hidden = true;
    els.previewImg.src = '';
    els.uploadPlaceholder.style.display = '';
    els.fileInput.value = '';
    els.btnGenerate.disabled = true;
  }
});

els.btnHelp.addEventListener('click', () => { els.helpModal.hidden = false; });
els.btnCloseHelp.addEventListener('click', () => { els.helpModal.hidden = true; });
els.helpModal.addEventListener('click', (e) => {
  if (e.target === els.helpModal) els.helpModal.hidden = true;
});

// ====== 格子操作 ======
function toggleCell(x, y, checked) {
  const s = state.get();
  const key = `${x},${y}`;
  const newDone = { ...s.done };
  if (checked) newDone[key] = true;
  else delete newDone[key];
  state.set({ done: newDone });
}

// ====== 批次模式 ======
els.btnBatchMode.addEventListener('click', () => {
  const s = state.get();
  if (!s.batchMode) {
    // 开启:跳到第一个还有未完成格子的色号
    const nextIdx = findNextUnfinishedBatch(s);
    if (nextIdx === -1) {
      showToast('🎉 所有色号都完成了!');
      return;
    }
    state.set({
      batchMode: true,
      batchIndex: nextIdx,
      batchCode: s.batchOrder[nextIdx],
    });
  } else {
    state.set({ batchMode: false, batchCode: null });
  }
});

/**
 * 一键标记/取消整个色号为完成
 * 完成后自动跳到下一个未完成批次
 */
function markBatchDone(code, done = true) {
  const s = state.get();
  const p = s.palette.get(code);
  if (!p) return;
  const newDone = { ...s.done };
  for (const [x, y] of p.cells) {
    const key = `${x},${y}`;
    if (done) newDone[key] = true;
    else delete newDone[key];
  }
  const updates = { done: newDone };

  // 批次模式下,完成该批次后自动跳下一个
  if (s.batchMode && s.batchCode === code && done) {
    const nextIdx = findNextUnfinishedBatchInOrder({ ...s, done: newDone }, s.batchIndex + 1);
    if (nextIdx >= 0) {
      updates.batchIndex = nextIdx;
      updates.batchCode = s.batchOrder[nextIdx];
      showToast(`✓ ${code} 完成,下一个:${s.batchOrder[nextIdx]}`);
    } else {
      // 全部完成
      updates.batchCode = null;
      updates.batchMode = false;
      showToast('🎉 全部色号完成!');
    }
  } else if (s.batchMode && s.batchCode === code && !done) {
    // 取消完成后,保持在当前批次
    showToast(`已撤销 ${code}`);
  }
  state.set(updates);
}

function findNextUnfinishedBatchInOrder(s, startFrom) {
  for (let i = startFrom; i < s.batchOrder.length; i++) {
    const code = s.batchOrder[i];
    const p = s.palette.get(code);
    if (!p) continue;
    const unfinished = p.cells.some(([x, y]) => !s.done[`${x},${y}`]);
    if (unfinished) return i;
  }
  return -1;
}

// 批次条的"整批完成"按钮
els.btnBatchFinish = document.getElementById('btn-batch-finish');
els.btnBatchFinish.addEventListener('click', () => {
  const s = state.get();
  if (!s.batchMode || !s.batchCode) {
    showToast('先开"批次模式"才能标整批');
    return;
  }
  markBatchDone(s.batchCode, true);
});
els.btnBatchUndo = document.getElementById('btn-batch-undo');
els.btnBatchUndo.addEventListener('click', () => {
  const s = state.get();
  if (!s.batchMode || !s.batchCode) return;
  markBatchDone(s.batchCode, false);
});

els.btnBatchPrev.addEventListener('click', () => {
  const s = state.get();
  if (!s.batchMode || s.batchIndex <= 0) return;
  const i = s.batchIndex - 1;
  state.set({ batchIndex: i, batchCode: s.batchOrder[i] });
});

els.btnBatchNext.addEventListener('click', () => {
  const s = state.get();
  if (!s.batchMode) return;
  if (s.batchIndex >= s.batchOrder.length - 1) {
    showToast('已经是最后一个色号了');
    return;
  }
  const i = s.batchIndex + 1;
  state.set({ batchIndex: i, batchCode: s.batchOrder[i] });
});

function findNextUnfinishedBatch(s) {
  for (let i = 0; i < s.batchOrder.length; i++) {
    const code = s.batchOrder[i];
    const p = s.palette.get(code);
    if (!p) continue;
    // 是否还有未完成的格子
    const unfinished = p.cells.some(([x, y]) => !s.done[`${x},${y}`]);
    if (unfinished) return i;
  }
  return -1;
}

// ====== 渲染订阅 ======
state.subscribe((s) => {
  // 步骤切换
  els.stepConfig.classList.toggle('active', s.step === 'config');
  els.stepPattern.classList.toggle('active', s.step === 'pattern');

  if (s.step === 'pattern' && s.grid) {
    // 渲染网格
    renderer.render(s);
    // 渲染图例
    renderLegend(s);
    // 渲染顶部信息
    const total = s.grid.length * s.grid[0].length;
    const doneCount = Object.keys(s.done).length;
    els.patternInfo.textContent = `${s.grid[0].length} × ${s.grid.length} · ${s.palette.size} 色 · 已拼 ${doneCount} / ${total}`;

    // 渲染批次条
    if (s.batchMode && s.batchCode) {
      const p = s.palette.get(s.batchCode);
      if (p) {
        els.batchSwatch.style.background = rgbToHex(p.rgb);
        els.batchCode.textContent = p.code;
        els.batchName.textContent = p.name;
      }
    } else {
      els.batchSwatch.style.background = '#333';
      els.batchCode.textContent = '—';
      els.batchName.textContent = s.batchMode ? '点击"下一批"开始' : '点击"批次模式"开始';
    }
    els.btnBatchMode.setAttribute('aria-pressed', s.batchMode ? 'true' : 'false');
    // 给 .batch-mode-pill 加 active 类(兼容 Safari 老版本,无 :has)
    const pill = els.btnBatchMode.closest('.batch-mode-pill');
    if (pill) pill.classList.toggle('active', s.batchMode);
    els.btnBatchPrev.disabled = !s.batchMode || s.batchIndex <= 0;
    els.btnBatchNext.disabled = !s.batchMode || s.batchIndex >= s.batchOrder.length - 1;

    // 批次条"整批完成/撤销"按钮的可见性
    const inBatch = s.batchMode && s.batchCode;
    els.btnBatchFinish.style.display = inBatch ? '' : 'none';
    els.btnBatchUndo.style.display = inBatch ? '' : 'none';
    if (inBatch) {
      const p = s.palette.get(s.batchCode);
      const allDone = p && p.cells.length > 0 && p.cells.every(([x, y]) => s.done[`${x},${y}`]);
      els.btnBatchUndo.disabled = !allDone;
    } else {
      els.btnBatchUndo.disabled = true;
    }
  }
});

function renderLegend(s) {
  const entries = sortByCount({ palette: s.palette }, 'asc');
  // 计算每个色号已拼多少
  const counts = new Map();
  for (const p of s.palette.values()) {
    let done = 0;
    for (const [x, y] of p.cells) if (s.done[`${x},${y}`]) done++;
    counts.set(p.code, { done, total: p.cells.length });
  }
  const totalCells = s.grid.length * s.grid[0].length;
  const totalDone = Object.keys(s.done).length;
  els.legendStats.textContent = `${s.palette.size} 色 / 已拼 ${totalDone}/${totalCells}`;
  els.legendList.innerHTML = entries.map(p => {
    const c = counts.get(p.code);
    const pct = c.total ? Math.round(c.done / c.total * 100) : 0;
    const isCurrent = s.batchMode && s.batchCode === p.code;
    const isAllDone = c.done === c.total;
    const actionLabel = isAllDone ? '↺ 撤销' : '✓ 整批';
    const actionTitle = isAllDone ? '撤销整批完成' : '标记整批完成';
    return `
      <div class="legend-item ${isCurrent ? 'current' : ''} ${isAllDone ? 'done' : ''}" data-code="${p.code}">
        <div class="legend-swatch" data-code="${p.code}" style="background:${rgbToHex(p.rgb)};color:${getContrastingTextColor(p.rgb)}">
          ${p.code}
        </div>
        <div class="legend-info" data-code="${p.code}">
          <div class="legend-name">${p.name}</div>
          <div class="legend-progress">
            <div class="legend-bar"><div class="legend-bar-fill" style="width:${pct}%"></div></div>
            <span class="legend-count">${c.done}/${c.total}</span>
          </div>
        </div>
        <button class="legend-finish ${isAllDone ? 'is-done' : ''}" data-code="${p.code}" title="${actionTitle}">${actionLabel}</button>
      </div>
    `;
  }).join('');

  // 绑定 swatch/info:点击进入该批次
  els.legendList.querySelectorAll('.legend-swatch, .legend-info').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = el.dataset.code;
      const i = s.batchOrder.indexOf(code);
      if (i >= 0) state.set({ batchMode: true, batchCode: code, batchIndex: i });
    });
  });
  // 绑定"整批完成/撤销"按钮
  els.legendList.querySelectorAll('.legend-finish').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = btn.dataset.code;
      const p = s.palette.get(code);
      if (!p) return;
      const allDone = p.cells.every(([x, y]) => s.done[`${x},${y}`]);
      markBatchDone(code, !allDone);
    });
  });
}

// ====== 导出 ======
els.btnExport.addEventListener('click', exportPattern);

function exportPattern() {
  const s = state.get();
  if (!s.grid) return;
  const cell = 16;
  const cols = s.grid[0].length, rows = s.grid.length;
  const w = cols * cell, h = rows * cell;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const code = s.grid[y][x];
      const p = s.palette.get(code);
      if (p) ctx.fillStyle = rgbToHex(p.rgb);
      ctx.fillRect(x*cell, y*cell, cell, cell);
      // 细线分隔
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x*cell, y*cell, cell, cell);
    }
  }
  // 触发下载
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pindou-pattern-${cols}x${rows}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  showToast('已导出 PNG 图纸');
}

// ====== 状态保存(自动) ======
let saveTimer = null;
state.subscribe((s) => {
  if (s.step !== 'pattern') return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      // 不保存 sourceImage(太大),只保存必要数据
      const toSave = {
        gridSize: s.gridSize,
        colorLimit: s.colorLimit,
        grid: s.grid,
        palette: Array.from(s.palette.entries()),
        done: s.done,
        batchOrder: s.batchOrder,
        batchIndex: s.batchIndex,
        batchMode: s.batchMode,
        batchCode: s.batchCode,
      };
      localStorage.setItem('pindou-state', JSON.stringify(toSave));
    } catch (e) { /* quota or other */ }
  }, 500);
});

// 恢复
try {
  const saved = localStorage.getItem('pindou-state');
  if (saved) {
    const data = JSON.parse(saved);
    if (data.grid) {
      state.set({
        step: 'pattern',
        grid: data.grid,
        palette: new Map(data.palette),
        done: data.done || {},
        batchOrder: data.batchOrder || [],
        batchIndex: data.batchIndex || 0,
        batchMode: !!data.batchMode,
        batchCode: data.batchCode || null,
      });
      showToast('已恢复上次的进度');
    }
  }
} catch (e) {}

// ====== 调试入口(在控制台可用) ======
window.__pindou = { state, els, renderer };

// ====== Service Worker(PWA) ======
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
