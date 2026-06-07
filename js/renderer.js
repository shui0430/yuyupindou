// 拼豆图纸渲染器:用 DOM 网格实现(每个格子是 <div>)
// 不用 SVG/Canvas:触摸/点击事件好处理,移动端友好
import { cellVisualState } from './state.js';

const CELL_GAP = 0; // 格子之间无缝拼接

export class GridRenderer {
  constructor(container, options = {}) {
    this.container = container;
    this.cellSize = options.cellSize || 14; // 像素,会被自动调整
    this.onCellClick = options.onCellClick || (() => {});
    this.onCellDrag = options.onCellDrag || (() => {});
    this.state = null; // 注入
    this._isDragging = false;
    this._dragMode = null; // 'check' | 'uncheck'
  }

  render(state) {
    this.state = state;
    const { grid, palette, batchCode, batchMode } = state;
    if (!grid) return;
    const rows = grid.length;
    const cols = grid[0].length;

    // 计算 cell 大小:让图纸尽量占满容器宽度
    const containerWidth = this.container.clientWidth || 600;
    const cellSize = Math.max(6, Math.floor((containerWidth - 2) / cols) - CELL_GAP);
    this.cellSize = cellSize;

    // 用 innerHTML 一次性渲染(对 N x N 上千格也快)
    const paletteMap = new Map();
    for (const p of palette.values()) paletteMap.set(p.code, p);

    const cells = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const code = grid[y][x];
        const p = paletteMap.get(code);
        const rgb = p ? p.rgb : [255, 255, 255];
        const hex = '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('');
        const done = state.done[`${x},${y}`];
        const visual = batchMode
          ? cellVisualState(code, batchCode, done)
          : (done ? 'done' : 'current');
        const cls = `cell cell-${visual}`;
        const style = `width:${cellSize}px;height:${cellSize}px;background:${hex};`;
        const dataX = x, dataY = y;
        cells.push(`<div class="${cls}" style="${style}" data-x="${dataX}" data-y="${dataY}" data-code="${code}"></div>`);
      }
    }

    this.container.style.gridTemplateColumns = `repeat(${cols}, ${cellSize}px)`;
    this.container.style.gridTemplateRows = `repeat(${rows}, ${cellSize}px)`;
    this.container.innerHTML = cells.join('');

    this._bindEvents();
  }

  _bindEvents() {
    const cells = this.container.querySelectorAll('.cell');
    cells.forEach(cell => {
      // 鼠标事件
      cell.addEventListener('mousedown', (e) => this._onMouseDown(e, cell));
      cell.addEventListener('mouseenter', (e) => this._onMouseEnter(e, cell));
      // 触摸事件
      cell.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        this._onMouseDown({ clientX: t.clientX, clientY: t.clientY, button: 0 }, cell);
      }, { passive: false });
      cell.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        // 找到 touch 位置下的 cell
        const el = document.elementFromPoint(t.clientX, t.clientY);
        if (el && el.classList.contains('cell')) this._onMouseEnter({}, el);
      }, { passive: false });
      cell.addEventListener('touchend', () => this._onMouseUp());
    });
    // 鼠标全局释放
    document.addEventListener('mouseup', () => this._onMouseUp());
  }

  _onMouseDown(e, cell) {
    if (e.button !== undefined && e.button !== 0) return;
    const x = +cell.dataset.x, y = +cell.dataset.y;
    const key = `${x},${y}`;
    const isDone = !!this.state.done[key];
    this._isDragging = true;
    this._dragMode = isDone ? 'uncheck' : 'check';
    this.onCellClick(x, y, !isDone);
  }

  _onMouseEnter(e, cell) {
    if (!this._isDragging) return;
    const x = +cell.dataset.x, y = +cell.dataset.y;
    const key = `${x},${y}`;
    const isDone = !!this.state.done[key];
    if (this._dragMode === 'check' && !isDone) this.onCellClick(x, y, true);
    else if (this._dragMode === 'uncheck' && isDone) this.onCellClick(x, y, false);
  }

  _onMouseUp() {
    this._isDragging = false;
    this._dragMode = null;
  }
}
