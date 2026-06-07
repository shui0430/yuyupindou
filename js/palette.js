// MARD 拼豆色卡 + 颜色匹配算法
// 命名规则:字母+数字
//   H = 肤色(He)  R = 红(Red)  O = 橙(Orange)  Y = 黄(Yellow)
//   G = 绿(Green) B = 蓝(Blue) C = 青(Cyan)    P = 紫/粉(Purple/Pink)
//   N = 棕(brown) W = 白(White) K = 黑(blacK)  L = 浅(Light)
//   S = 特殊(Special)

export const MARD_PALETTE = [
  // === 肤色 H 系列 ===
  { code: 'H1',  name: '肤色(浅)',   rgb: [255, 220, 200] },
  { code: 'H2',  name: '肤色',       rgb: [248, 200, 175] },
  { code: 'H3',  name: '肤色(中)',   rgb: [235, 175, 150] },
  { code: 'H4',  name: '肤色(深)',   rgb: [215, 150, 125] },
  { code: 'H5',  name: '肤色(暗)',   rgb: [185, 120, 95]  },
  { code: 'H6',  name: '肤色(古铜)', rgb: [150, 90, 65]   },
  // === 红色 R 系列 ===
  { code: 'R1',  name: '粉红',       rgb: [255, 180, 190] },
  { code: 'R2',  name: '浅红',       rgb: [255, 130, 140] },
  { code: 'R3',  name: '红',         rgb: [240, 65, 80]   },
  { code: 'R4',  name: '大红',       rgb: [220, 35, 50]   },
  { code: 'R5',  name: '深红',       rgb: [180, 20, 35]   },
  { code: 'R6',  name: '暗红',       rgb: [140, 15, 25]   },
  { code: 'R7',  name: '玫红',       rgb: [230, 50, 110]  },
  { code: 'R8',  name: '桃红',       rgb: [255, 110, 130] },
  { code: 'R9',  name: '珊瑚红',     rgb: [255, 95, 100]  },
  { code: 'R10', name: '酒红',       rgb: [155, 30, 50]   },
  { code: 'R11', name: '砖红',       rgb: [190, 60, 50]   },
  { code: 'R12', name: '草莓',       rgb: [235, 70, 90]   },
  // === 橙色 O 系列 ===
  { code: 'O1',  name: '浅橙',       rgb: [255, 195, 130] },
  { code: 'O2',  name: '橙',         rgb: [255, 150, 70]  },
  { code: 'O3',  name: '橙红',       rgb: [245, 110, 50]  },
  { code: 'O4',  name: '深橙',       rgb: [220, 85, 30]   },
  { code: 'O5',  name: '南瓜橙',     rgb: [240, 120, 30]  },
  { code: 'O6',  name: '杏色',       rgb: [255, 175, 110] },
  // === 黄色 Y 系列 ===
  { code: 'Y1',  name: '浅黄',       rgb: [255, 240, 150] },
  { code: 'Y2',  name: '黄',         rgb: [255, 220, 70]  },
  { code: 'Y3',  name: '金黄',       rgb: [245, 190, 40]  },
  { code: 'Y4',  name: '柠檬黄',     rgb: [255, 235, 80]  },
  { code: 'Y5',  name: '土黄',       rgb: [200, 155, 50]  },
  { code: 'Y6',  name: '芥末黄',     rgb: [180, 150, 40]  },
  { code: 'Y7',  name: '米黄',       rgb: [240, 220, 160] },
  { code: 'Y8',  name: '鹅黄',       rgb: [250, 230, 110] },
  // === 绿色 G 系列 ===
  { code: 'G1',  name: '浅绿',       rgb: [180, 230, 160] },
  { code: 'G2',  name: '绿',         rgb: [120, 200, 90]  },
  { code: 'G3',  name: '草绿',       rgb: [90, 175, 60]   },
  { code: 'G4',  name: '深绿',       rgb: [50, 130, 45]   },
  { code: 'G5',  name: '墨绿',       rgb: [30, 90, 45]    },
  { code: 'G6',  name: '森林绿',     rgb: [60, 110, 70]   },
  { code: 'G7',  name: '苹果绿',     rgb: [150, 215, 100] },
  { code: 'G8',  name: '荧光绿',     rgb: [180, 240, 80]  },
  { code: 'G9',  name: '橄榄绿',     rgb: [125, 135, 60]  },
  { code: 'G10', name: '青绿',       rgb: [60, 180, 140]  },
  { code: 'G11', name: '薄荷绿',     rgb: [140, 230, 200] },
  { code: 'G12', name: '翠绿',       rgb: [40, 170, 110]  },
  { code: 'G13', name: '苔绿',       rgb: [95, 130, 85]   },
  // === 蓝色 B 系列 ===
  { code: 'B1',  name: '浅蓝',       rgb: [160, 210, 235] },
  { code: 'B2',  name: '天蓝',       rgb: [110, 180, 225] },
  { code: 'B3',  name: '蓝',         rgb: [70, 130, 200]  },
  { code: 'B4',  name: '深蓝',       rgb: [35, 80, 160]   },
  { code: 'B5',  name: '藏青',       rgb: [25, 50, 110]   },
  { code: 'B6',  name: '宝蓝',       rgb: [40, 90, 195]   },
  { code: 'B7',  name: '普蓝',       rgb: [50, 75, 150]   },
  { code: 'B8',  name: '群青',       rgb: [60, 70, 130]   },
  { code: 'B9',  name: '湖蓝',       rgb: [90, 175, 200]  },
  { code: 'B10', name: '钴蓝',       rgb: [60, 110, 200]  },
  { code: 'B11', name: '海军蓝',     rgb: [30, 50, 95]    },
  { code: 'B12', name: '靛蓝',       rgb: [55, 90, 145]   },
  { code: 'B13', name: '婴儿蓝',     rgb: [185, 220, 240] },
  { code: 'B14', name: '皇家蓝',     rgb: [45, 75, 175]   },
  // === 青色 C 系列 ===
  { code: 'C1',  name: '浅青',       rgb: [155, 220, 220] },
  { code: 'C2',  name: '青',         rgb: [80, 185, 195]  },
  { code: 'C3',  name: '深青',       rgb: [40, 145, 160]  },
  { code: 'C4',  name: '墨青',       rgb: [30, 110, 120]  },
  { code: 'C5',  name: '蓝绿',       rgb: [60, 170, 175]  },
  { code: 'C6',  name: '松石绿',     rgb: [75, 200, 195]  },
  // === 紫色 P 系列 ===
  { code: 'P1',  name: '浅紫',       rgb: [210, 180, 220] },
  { code: 'P2',  name: '紫',         rgb: [155, 95, 180]  },
  { code: 'P3',  name: '深紫',       rgb: [110, 55, 145]  },
  { code: 'P4',  name: '紫红',       rgb: [175, 70, 130]  },
  { code: 'P5',  name: '葡萄紫',     rgb: [130, 60, 110]  },
  { code: 'P6',  name: '薰衣草',     rgb: [195, 175, 215] },
  { code: 'P7',  name: '淡粉紫',     rgb: [230, 195, 215] },
  { code: 'P8',  name: '兰花紫',     rgb: [145, 110, 175] },
  // === 粉色 ===
  { code: 'P9',  name: '浅粉',       rgb: [255, 210, 220] },
  { code: 'P10', name: '粉',         rgb: [255, 175, 195] },
  { code: 'P11', name: '桃粉',       rgb: [255, 195, 195] },
  { code: 'P12', name: '芭比粉',     rgb: [255, 130, 170] },
  { code: 'P13', name: '玫粉',       rgb: [245, 145, 165] },
  // === 棕色 N 系列 ===
  { code: 'N1',  name: '浅棕',       rgb: [200, 155, 120] },
  { code: 'N2',  name: '棕',         rgb: [155, 105, 75]  },
  { code: 'N3',  name: '深棕',       rgb: [110, 70, 45]   },
  { code: 'N4',  name: '巧克力',     rgb: [85, 50, 30]    },
  { code: 'N5',  name: '咖啡',       rgb: [130, 80, 50]   },
  { code: 'N6',  name: '驼色',       rgb: [180, 140, 100] },
  { code: 'N7',  name: '米棕',       rgb: [215, 180, 140] },
  // === 灰色 L 系列 ===
  { code: 'L1',  name: '银白',       rgb: [235, 235, 240] },
  { code: 'L2',  name: '浅灰',       rgb: [200, 200, 205] },
  { code: 'L3',  name: '灰',         rgb: [160, 160, 165] },
  { code: 'L4',  name: '深灰',       rgb: [110, 110, 115] },
  { code: 'L5',  name: '暗灰',       rgb: [70, 70, 75]    },
  { code: 'L6',  name: '银灰',       rgb: [185, 190, 195] },
  { code: 'L7',  name: '暖灰',       rgb: [170, 160, 150] },
  // === 白色 W ===
  { code: 'W1',  name: '白',         rgb: [255, 255, 255] },
  { code: 'W2',  name: '奶白',       rgb: [250, 248, 240] },
  { code: 'W3',  name: '米白',       rgb: [245, 240, 225] },
  // === 黑色 K ===
  { code: 'K1',  name: '黑',         rgb: [25, 25, 30]    },
  { code: 'K2',  name: '墨黑',       rgb: [10, 10, 15]    },
  // === 特殊色 S ===
  { code: 'S1',  name: '荧光粉',     rgb: [255, 60, 145]  },
  { code: 'S2',  name: '荧光黄',     rgb: [240, 255, 80]  },
  { code: 'S3',  name: '荧光橙',     rgb: [255, 130, 50]  },
  { code: 'S4',  name: '荧光绿',     rgb: [80, 255, 130]  },
  { code: 'S5',  name: '金属银',     rgb: [200, 205, 210] },
  { code: 'S6',  name: '金属金',     rgb: [220, 180, 80]  },
  { code: 'S7',  name: '珠光白',     rgb: [248, 248, 250] },
];

// RGB -> LAB(感知均匀色彩空间,用 Delta E 找最近色比 RGB 欧氏距离准很多)
export function rgbToLab(r, g, b) {
  const toLinear = (c) => c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92;
  const lr = toLinear(r / 255), lg = toLinear(g / 255), lb = toLinear(b / 255);
  let x = lr * 0.4124564 + lg * 0.3575761 + lb * 0.1804375;
  let y = lr * 0.2126729 + lg * 0.7151522 + lb * 0.0721750;
  let z = lr * 0.0193339 + lg * 0.1191920 + lb * 0.9503041;
  x /= 0.95047; y /= 1.0; z /= 1.08883;
  const f = (t) => t > 0.008856 ? Math.cbrt(t) : (7.787 * t + 16/116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

// 预算好 LAB,避免每次匹配重复计算
export const MARD_PALETTE_LAB = MARD_PALETTE.map(c => ({
  ...c,
  lab: rgbToLab(c.rgb[0], c.rgb[1], c.rgb[2])
}));

// 在 MARD 色卡中找最接近的颜色(CIE76 Delta E,简化但够用)
export function nearestColor(r, g, b) {
  const [L, A, B] = rgbToLab(r, g, b);
  let best = MARD_PALETTE_LAB[0];
  let bestDist = Infinity;
  for (const c of MARD_PALETTE_LAB) {
    const dL = L - c.lab[0];
    const dA = A - c.lab[1];
    const dB = B - c.lab[2];
    const d = dL * dL + dA * dA + dB * dB;
    if (d < bestDist) { bestDist = d; best = c; }
  }
  return best;
}
