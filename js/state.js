// 拼豆软件 - 状态管理 + 简单订阅模式
// 替代 React/Vue,够用且零依赖

export class State {
  constructor(initial) {
    this.state = initial;
    this.listeners = new Set();
  }
  get() { return this.state; }
  set(patch) {
    const next = typeof patch === 'function' ? patch(this.state) : { ...this.state, ...patch };
    if (next === this.state) return;
    this.state = next;
    this.listeners.forEach(fn => fn(this.state));
  }
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

/**
 * 计算"推荐批次顺序"
 * - 颜色少到中等(<=10 个):用"少到多"顺序,先拼小色块,快速完成感
 * - 颜色多:按"色系分组"(同色系相邻),减少换色时间
 */
export function recommendOrder(entries) {
  // 默认按使用数量升序(少到多)
  return [...entries].sort((a, b) => a.count - b.count);
}

/**
 * 拼豆批次状态机
 * - IDLE:未激活批次模式
 * - BATCH:激活了某色号,只有这个色号的格子"待拼"(亮起)
 * - COMPLETE:某色号全勾完了
 */
export const BatchMode = {
  IDLE: 'idle',
  BATCH: 'batch',
};

/**
 * 决定某个格子的视觉状态
 * @param {string} cellCode - 该格子的色号
 * @param {string|null} batchCode - 当前批次色号(null = 全部可见)
 * @param {boolean} cellDone - 该格子是否已拼
 * @returns {'current'|'done'|'dim'|'hidden'}
 */
export function cellVisualState(cellCode, batchCode, cellDone) {
  if (cellDone) return 'done';
  if (batchCode === null) return 'current';
  if (cellCode === batchCode) return 'current';
  return 'dim';
}
