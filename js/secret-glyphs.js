// 道家古讳字与核心符篆字纯手书行草笔迹库 (v2.0 高反差丝带毛笔版)
// 归一化坐标 [-0.5, 0.5]，支持 start ('sharp' | 'hairline' | 'flat' | number) 与 end ('needle' | 'flick' | 'yanwei' | 'blunt')

function rainCrownStrokes(yTop = -0.44) {
  return [
    // 顶仰短横
    {
      w: 0.078,
      start: 0.08,
      end: "blunt",
      pts: [
        [-0.26, yTop + 0.01, 1.08],
        [0.0, yTop - 0.02, 0.92],
        [0.27, yTop - 0.01, 1.16],
      ],
    },
    // 左垂挑点
    {
      w: 0.072,
      start: "sharp",
      end: "flick",
      pts: [
        [-0.37, yTop + 0.08, 0.85],
        [-0.41, yTop + 0.24, 1.18],
        [-0.31, yTop + 0.18, 0.45],
      ],
    },
    // 横折大钩（sharp 折肩顿挫）
    {
      w: 0.082,
      start: "hairline",
      end: "flick",
      pts: [
        [-0.36, yTop + 0.1, 0.88],
        [0.02, yTop + 0.06, 0.95],
        [0.39, yTop + 0.08, 1.24, true],
        [0.37, yTop + 0.25, 1.05],
        [0.24, yTop + 0.19, 0.35],
      ],
    },
    // 中竖悬针贯气
    {
      w: 0.076,
      start: 0.08,
      end: "needle",
      pts: [
        [0.0, yTop + 0.0, 1.16],
        [0.0, yTop + 0.29, 0.45],
      ],
    },
    // 左右行草连丝雨点
    {
      w: 0.056,
      start: "sharp",
      end: "flick",
      pts: [
        [-0.24, yTop + 0.13, 0.95],
        [-0.14, yTop + 0.16, 0.72],
        [-0.23, yTop + 0.22, 1.05],
        [-0.11, yTop + 0.24, 0.4],
      ],
    },
    {
      w: 0.056,
      start: "sharp",
      end: "flick",
      pts: [
        [0.13, yTop + 0.13, 0.95],
        [0.24, yTop + 0.16, 0.72],
        [0.14, yTop + 0.22, 1.05],
        [0.26, yTop + 0.24, 0.4],
      ],
    },
  ];
}

function cursiveThunderField(cx, cy, r) {
  return [
    {
      w: 0.064,
      start: "sharp",
      end: "flick",
      pts: [
        [cx - r, cy - r * 0.78, 0.95],
        [cx + r, cy - r * 0.86, 1.18, true],
        [cx + r * 0.88, cy + r * 0.76, 1.02, true],
        [cx - r * 0.86, cy + r * 0.8, 1.06, true],
        [cx - r * 0.9, cy - r * 0.62, 0.6],
      ],
    },
    {
      w: 0.058,
      start: "hairline",
      end: "needle",
      pts: [
        [cx - r * 0.68, cy, 0.9],
        [cx + r * 0.68, cy - 0.02, 0.95],
        [cx, cy - r * 0.72, 1.0],
        [cx - 0.02, cy + r * 1.24, 1.06],
        [cx + r * 1.15, cy + r * 1.16, 1.14, true],
        [cx + r * 1.04, cy + r * 0.6, 0.3],
      ],
    },
  ];
}

export const HAND_SECRET_GLYPHS = {
  // 炁：先天祖炁（上「旡」瘦劲流转 + 下四点烈火飞芒）
  炁: [
    {
      w: 0.082,
      start: 0.08,
      end: "blunt",
      pts: [
        [-0.26, -0.39, 1.08],
        [0.0, -0.41, 0.9],
        [0.27, -0.43, 1.18],
      ],
    },
    {
      w: 0.08,
      start: "sharp",
      end: "needle",
      pts: [
        [-0.22, -0.25, 0.95],
        [0.21, -0.29, 1.2, true],
        [-0.08, -0.04, 0.95],
        [-0.38, 0.14, 0.28],
      ],
    },
    {
      w: 0.084,
      start: "sharp",
      end: "flick",
      pts: [
        [0.02, -0.18, 1.05],
        [-0.02, 0.08, 1.12, true],
        [0.22, 0.12, 1.16],
        [0.38, 0.08, 1.18, true],
        [0.34, -0.1, 0.32],
      ],
    },
    { w: 0.082, start: "sharp", end: "flick", pts: [[-0.32, 0.24, 0.85], [-0.42, 0.43, 1.22], [-0.3, 0.35, 0.35]] },
    { w: 0.076, start: "sharp", end: "flick", pts: [[-0.14, 0.25, 0.9], [-0.07, 0.41, 1.15], [0.02, 0.31, 0.35]] },
    { w: 0.076, start: "sharp", end: "flick", pts: [[0.08, 0.25, 0.9], [0.16, 0.41, 1.15], [0.24, 0.31, 0.35]] },
    { w: 0.086, start: "sharp", end: "yanwei", pts: [[0.24, 0.23, 0.7], [0.37, 0.39, 1.18], [0.46, 0.43, 0.4]] },
  ],

  // 勅：道门古敕字（左「束」行草紧结 + 右「力/攵」腾跃长撇飞钩）
  勅: [
    { w: 0.078, start: "sharp", end: "blunt", pts: [[-0.41, -0.26, 0.95], [-0.06, -0.32, 1.15]] },
    {
      w: 0.072,
      start: "sharp",
      end: "flick",
      pts: [
        [-0.38, -0.12, 0.92],
        [-0.08, -0.17, 1.14, true],
        [-0.12, 0.02, 0.96, true],
        [-0.36, 0.04, 1.02],
        [-0.38, -0.1, 0.6],
      ],
    },
    { w: 0.086, start: 0.08, end: "needle", pts: [[-0.23, -0.45, 1.22], [-0.23, 0.44, 0.32]] },
    { w: 0.074, start: "sharp", end: "needle", pts: [[-0.23, 0.03, 1.0], [-0.46, 0.32, 0.25]] },
    { w: 0.068, start: "sharp", end: "flick", pts: [[-0.2, 0.06, 0.85], [-0.05, 0.19, 1.12]] },
    {
      w: 0.088,
      start: "hairline",
      end: "flick",
      pts: [
        [0.01, -0.16, 0.95],
        [0.39, -0.24, 1.24, true],
        [0.31, 0.32, 1.1],
        [0.18, 0.42, 1.16, true],
        [0.08, 0.27, 0.32],
      ],
    },
    {
      w: 0.088,
      start: 0.08,
      end: "needle",
      pts: [
        [0.23, -0.43, 1.24],
        [0.14, 0.04, 0.96],
        [-0.08, 0.45, 0.22],
      ],
    },
  ],

  // 罡：北斗天罡（上扁目折肩 + 下正字劲挺长横托底）
  罡: [
    { w: 0.076, start: "sharp", end: "flick", pts: [[-0.37, -0.41, 1.08], [-0.32, -0.17, 0.95]] },
    {
      w: 0.082,
      start: "hairline",
      end: "flick",
      pts: [
        [-0.37, -0.41, 0.92],
        [0.37, -0.45, 1.22, true],
        [0.32, -0.18, 1.04],
      ],
    },
    { w: 0.064, start: "sharp", end: "blunt", pts: [[-0.12, -0.41, 0.95], [-0.1, -0.19, 0.85]] },
    { w: 0.064, start: "sharp", end: "blunt", pts: [[0.12, -0.42, 0.95], [0.1, -0.19, 0.85]] },
    { w: 0.074, start: "hairline", end: "blunt", pts: [[-0.32, -0.18, 0.95], [0.33, -0.21, 1.12]] },
    { w: 0.084, start: 0.08, end: "blunt", pts: [[-0.28, -0.02, 1.08], [0.29, -0.06, 1.16]] },
    { w: 0.09, start: 0.08, end: "blunt", pts: [[0.01, -0.03, 1.18], [0.01, 0.38, 1.02]] },
    { w: 0.076, start: "sharp", end: "blunt", pts: [[0.02, 0.16, 0.92], [0.27, 0.12, 1.12]] },
    { w: 0.076, start: "sharp", end: "blunt", pts: [[-0.23, 0.13, 1.08], [-0.21, 0.39, 0.95]] },
    { w: 0.094, start: 0.08, end: "blunt", pts: [[-0.44, 0.41, 1.18], [0.0, 0.37, 0.96], [0.45, 0.4, 1.25]] },
  ],

  靐: [
    ...rainCrownStrokes(-0.45),
    ...cursiveThunderField(0.0, -0.04, 0.14),
    ...cursiveThunderField(-0.22, 0.27, 0.14),
    ...cursiveThunderField(0.2, 0.27, 0.14),
  ],

  靁: [
    ...rainCrownStrokes(-0.45),
    ...cursiveThunderField(-0.22, 0.02, 0.14),
    ...cursiveThunderField(0.22, 0.02, 0.14),
    ...cursiveThunderField(0.0, 0.3, 0.16),
  ],

  龗: [
    ...rainCrownStrokes(-0.45),
    { w: 0.056, start: "sharp", end: "flick", pts: [[-0.34, -0.09, 0.95], [-0.18, -0.1, 1.08, true], [-0.2, 0.02, 0.95, true], [-0.34, 0.02, 0.95], [-0.34, -0.08, 0.6]] },
    { w: 0.056, start: "sharp", end: "flick", pts: [[-0.08, -0.1, 0.95], [0.08, -0.11, 1.08, true], [0.07, 0.01, 0.95, true], [-0.08, 0.01, 0.95], [-0.08, -0.09, 0.6]] },
    { w: 0.056, start: "sharp", end: "flick", pts: [[0.18, -0.09, 0.95], [0.34, -0.1, 1.08, true], [0.33, 0.02, 0.95, true], [0.18, 0.02, 0.95], [0.18, -0.08, 0.6]] },
    {
      w: 0.078,
      start: "sharp",
      end: "needle",
      pts: [[-0.34, 0.14, 1.08], [-0.06, 0.11, 1.12, true], [-0.28, 0.28, 1.0, true], [-0.06, 0.26, 1.05, true], [-0.34, 0.44, 0.3]],
    },
    {
      w: 0.084,
      start: 0.08,
      end: "flick",
      pts: [[0.08, 0.08, 1.15], [0.04, 0.36, 1.08, true], [0.2, 0.43, 1.15], [0.39, 0.4, 1.2, true], [0.42, 0.19, 0.3]],
    },
    { w: 0.062, start: "sharp", end: "flick", pts: [[0.12, 0.19, 0.95], [0.32, 0.16, 0.8]] },
    { w: 0.062, start: "sharp", end: "flick", pts: [[0.12, 0.29, 0.95], [0.33, 0.27, 0.8]] },
  ],

  // 聻：「鬼死为聻」镇鬼神讳（右耳中锋长悬针如利剑直插）
  聻: [
    { w: 0.068, start: "sharp", end: "flick", pts: [[-0.41, -0.34, 0.95], [-0.31, -0.27, 1.1]] },
    { w: 0.068, start: "sharp", end: "needle", pts: [[-0.44, -0.12, 0.95], [-0.33, -0.05, 1.05], [-0.41, 0.28, 1.18, true], [-0.28, 0.08, 0.28]] },
    { w: 0.07, start: "sharp", end: "blunt", pts: [[-0.26, -0.28, 1.0], [-0.02, -0.31, 1.1]] },
    { w: 0.066, start: "sharp", end: "flick", pts: [[-0.25, -0.14, 0.95], [-0.03, -0.16, 1.12, true], [-0.05, 0.04, 0.95, true], [-0.24, 0.05, 1.0], [-0.25, -0.12, 0.6]] },
    { w: 0.074, start: 0.08, end: "needle", pts: [[-0.14, -0.42, 1.18], [-0.14, 0.36, 0.28]] },
    { w: 0.084, start: 0.08, end: "blunt", pts: [[0.05, -0.33, 1.1], [0.43, -0.38, 1.2]] },
    { w: 0.076, start: "sharp", end: "blunt", pts: [[0.14, -0.33, 1.05], [0.14, 0.18, 0.98]] },
    { w: 0.064, start: "sharp", end: "blunt", pts: [[0.15, -0.16, 0.92], [0.33, -0.18, 0.95]] },
    { w: 0.064, start: "sharp", end: "blunt", pts: [[0.15, 0.0, 0.92], [0.33, -0.02, 0.95]] },
    { w: 0.08, start: "sharp", end: "flick", pts: [[0.04, 0.22, 1.15], [0.42, 0.12, 0.55]] },
    { w: 0.092, start: 0.08, end: "needle", pts: [[0.34, -0.36, 1.24], [0.34, 0.49, 0.18]] },
  ],

  魙: [
    { w: 0.072, start: "sharp", end: "flick", pts: [[-0.22, -0.44, 1.12], [-0.33, -0.28, 0.65]] },
    { w: 0.074, start: "sharp", end: "flick", pts: [[-0.4, -0.27, 1.0], [-0.1, -0.3, 1.15, true], [-0.13, -0.05, 0.98, true], [-0.38, -0.03, 1.0], [-0.4, -0.25, 0.6]] },
    { w: 0.074, start: 0.08, end: "needle", pts: [[-0.25, -0.28, 1.08], [-0.26, 0.08, 0.94], [-0.45, 0.39, 0.24]] },
    { w: 0.086, start: "sharp", end: "flick", pts: [[-0.18, 0.02, 1.08], [-0.16, 0.35, 1.12, true], [0.14, 0.43, 1.18], [0.42, 0.4, 1.22, true], [0.4, 0.18, 0.3]] },
    { w: 0.076, start: "sharp", end: "blunt", pts: [[0.02, -0.28, 1.04], [0.38, -0.32, 1.14]] },
    { w: 0.072, start: "sharp", end: "flick", pts: [[0.08, -0.12, 0.98], [0.34, -0.15, 1.1, true], [0.1, 0.18, 0.95, true], [0.35, 0.14, 0.75]] },
    { w: 0.084, start: 0.08, end: "needle", pts: [[0.22, -0.42, 1.2], [0.22, 0.3, 0.25]] },
  ],

  霐: [
    ...rainCrownStrokes(-0.45),
    { w: 0.076, start: "sharp", end: "flick", pts: [[0.0, -0.13, 1.15], [0.04, -0.06, 0.75]] },
    { w: 0.078, start: "hairline", end: "flick", pts: [[-0.34, -0.02, 1.0], [0.0, -0.06, 1.02], [0.36, -0.02, 1.22, true], [0.24, 0.09, 0.35]] },
    { w: 0.082, start: 0.08, end: "blunt", pts: [[-0.32, 0.12, 1.08], [0.3, 0.08, 1.14]] },
    { w: 0.084, start: 0.08, end: "needle", pts: [[0.02, 0.02, 1.16], [-0.14, 0.24, 0.96], [-0.41, 0.44, 0.24]] },
    { w: 0.08, start: "sharp", end: "yanwei", pts: [[0.0, 0.17, 0.85], [0.18, 0.35, 1.18], [0.42, 0.42, 0.4]] },
  ],

  龖: [
    { w: 0.07, start: "sharp", end: "flick", pts: [[-0.24, -0.42, 1.12], [-0.21, -0.33, 0.75]] },
    { w: 0.074, start: "sharp", end: "blunt", pts: [[-0.39, -0.29, 1.05], [-0.08, -0.32, 1.12]] },
    { w: 0.072, start: "sharp", end: "needle", pts: [[-0.34, -0.16, 1.0], [-0.12, -0.18, 1.1, true], [-0.35, 0.06, 1.02, true], [-0.12, 0.04, 1.05, true], [-0.39, 0.39, 0.28]] },
    { w: 0.07, start: "sharp", end: "flick", pts: [[0.18, -0.43, 1.12], [0.22, -0.34, 0.75]] },
    { w: 0.074, start: "sharp", end: "blunt", pts: [[0.04, -0.29, 1.05], [0.38, -0.33, 1.14]] },
    {
      w: 0.08,
      start: "sharp",
      end: "flick",
      pts: [[0.12, -0.18, 1.08], [0.32, -0.2, 1.12, true], [0.08, 0.08, 1.02, true], [0.08, 0.35, 1.12, true], [0.26, 0.42, 1.18], [0.42, 0.38, 1.2, true], [0.4, 0.15, 0.3]],
    },
  ],

  魁: [
    { w: 0.074, start: "sharp", end: "flick", pts: [[-0.2, -0.43, 1.12], [-0.31, -0.28, 0.7]] },
    { w: 0.076, start: "sharp", end: "flick", pts: [[-0.39, -0.27, 1.0], [-0.08, -0.3, 1.14, true], [-0.11, -0.04, 0.98, true], [-0.37, -0.02, 1.0], [-0.39, -0.25, 0.6]] },
    { w: 0.076, start: 0.08, end: "needle", pts: [[-0.24, -0.28, 1.08], [-0.25, 0.08, 0.94], [-0.44, 0.4, 0.24]] },
    { w: 0.088, start: "sharp", end: "yanwei", pts: [[-0.17, 0.03, 0.95], [-0.14, 0.35, 1.14, true], [0.18, 0.42, 1.22], [0.46, 0.39, 0.4]] },
    { w: 0.068, start: "sharp", end: "flick", pts: [[0.06, -0.28, 1.05], [0.15, -0.21, 0.75]] },
    { w: 0.068, start: "sharp", end: "flick", pts: [[0.03, -0.12, 1.05], [0.13, -0.06, 0.75]] },
    { w: 0.078, start: "sharp", end: "blunt", pts: [[-0.01, 0.06, 1.05], [0.39, 0.01, 1.14]] },
    { w: 0.082, start: 0.08, end: "needle", pts: [[0.24, -0.38, 1.2], [0.24, 0.32, 0.26]] },
  ],

  煞: [
    { w: 0.076, start: "sharp", end: "flick", pts: [[-0.2, -0.43, 1.12], [-0.36, -0.25, 0.92, true], [-0.08, -0.27, 1.05]] },
    { w: 0.074, start: "sharp", end: "flick", pts: [[-0.35, -0.12, 1.02], [-0.08, -0.15, 1.14, true], [-0.14, 0.12, 1.02], [-0.26, 0.16, 1.0], [-0.34, 0.06, 0.4]] },
    { w: 0.072, start: "sharp", end: "needle", pts: [[-0.18, -0.08, 1.0], [-0.42, 0.17, 0.26]] },
    { w: 0.076, start: "sharp", end: "needle", pts: [[0.15, -0.42, 1.16], [0.01, -0.14, 0.45]] },
    { w: 0.078, start: "hairline", end: "blunt", pts: [[0.06, -0.23, 0.95], [0.36, -0.28, 1.15]] },
    { w: 0.082, start: 0.08, end: "needle", pts: [[0.27, -0.26, 1.16], [0.0, 0.16, 0.26]] },
    { w: 0.084, start: "hairline", end: "yanwei", pts: [[0.05, -0.12, 0.85], [0.26, 0.09, 1.18], [0.45, 0.16, 0.4]] },
    { w: 0.08, start: "sharp", end: "flick", pts: [[-0.32, 0.26, 0.9], [-0.41, 0.43, 1.2], [-0.3, 0.35, 0.35]] },
    { w: 0.076, start: "sharp", end: "flick", pts: [[-0.14, 0.27, 0.95], [-0.07, 0.41, 1.14], [0.01, 0.32, 0.35]] },
    { w: 0.076, start: "sharp", end: "flick", pts: [[0.08, 0.27, 0.95], [0.16, 0.41, 1.14], [0.23, 0.32, 0.35]] },
    { w: 0.084, start: "sharp", end: "yanwei", pts: [[0.25, 0.25, 0.8], [0.39, 0.41, 1.18], [0.46, 0.44, 0.4]] },
  ],
};

const ALWAYS_HAND_DRAWN_SECRETS = new Set([
  "炁",
  "靐",
  "龗",
  "聻",
  "魙",
  "靁",
  "霐",
  "龖",
]);

export function hasHandSecretGlyph(ch) {
  return Object.prototype.hasOwnProperty.call(HAND_SECRET_GLYPHS, ch);
}

export function isAlwaysHandDrawnSecret(ch) {
  return ALWAYS_HAND_DRAWN_SECRETS.has(ch);
}

export function drawHandSecretGlyph(
  ctx,
  ch,
  cx,
  cy,
  styleCfg,
  noiseObj,
  drawBrushStrokeFn
) {
  const strokes = HAND_SECRET_GLYPHS[ch];
  if (!strokes || !drawBrushStrokeFn) return false;

  const {
    fontSize = 110,
    inkStyle = "chensha",
    feibai = 0.42,
    scaleX = 1.0,
    scaleY = 1.0,
    rotation = 0,
    seedOffset = 0,
  } = styleCfg;

  ctx.save();
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate(rotation);

  const sx = fontSize * 0.96 * scaleX;
  const sy = fontSize * 0.96 * scaleY;

  for (let i = 0; i < strokes.length; i++) {
    const st = strokes[i];
    const pts = st.pts.map(([nx, ny, p, sharp]) => ({
      x: nx * sx,
      y: ny * sy,
      p: p ?? 1.0,
      sharp: Boolean(sharp),
    }));
    drawBrushStrokeFn(
      ctx,
      pts,
      {
        baseWidth: Math.max(2.4, st.w * fontSize * 1.02),
        inkStyle,
        feibai: feibai * 0.82,
        taperStart: st.start ?? 0.08,
        taperEnd: st.end || "flick",
        seedOffset: seedOffset + i * 5.3,
        opacity: 0.96,
      },
      noiseObj
    );
  }

  ctx.restore();
  return true;
}
