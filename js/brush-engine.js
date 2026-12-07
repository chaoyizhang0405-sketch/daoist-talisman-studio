// 古法竹浆黄表纸、中锋羊毫朱砂笔触与九叠篆法印渲染引擎

import {
  hasHandSecretGlyph,
  isAlwaysHandDrawnSecret,
  drawHandSecretGlyph,
} from "./secret-glyphs.js?v=5";

export function createPRNG(seed = 10842) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 二维平滑值噪声 + 分形布朗运动 (FBM)，用于宣纸纤维云团、印泥斑驳与笔锋渗化
export function createNoise2D(seed = 10842) {
  const rand = createPRNG(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    vals[i] = rand();
    perm[i] = i;
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = perm[i];
    perm[i] = perm[j];
    perm[j] = tmp;
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];

  function fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function noise(x, y) {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);

    const aa = vals[perm[perm[xi] + yi]];
    const ab = vals[perm[perm[xi] + yi + 1]];
    const ba = vals[perm[perm[xi + 1] + yi]];
    const bb = vals[perm[perm[xi + 1] + yi + 1]];

    return lerp(lerp(aa, ba, u), lerp(ab, bb, u), v);
  }

  function fbm(x, y, octaves = 4) {
    let total = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      total += noise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return total / norm;
  }

  return { noise, fbm, rand };
}

export const PAPER_PALETTES = {
  xianhuang: {
    top: [255, 230, 56],
    mid: [253, 215, 30],
    bot: [246, 200, 18],
    stain: [214, 146, 6],
    agingScale: 0.26,
    speckScale: 0.25,
    fiberLight: "rgba(255, 252, 212, 0.46)",
    fiberDark: "rgba(198, 134, 8, 0.15)",
    borderRule: "rgba(202, 28, 15, 0.72)",
  },
  huangbiao: {
    top: [234, 189, 86],
    mid: [222, 169, 64],
    bot: [208, 151, 51],
    stain: [132, 78, 22],
    agingScale: 1.0,
    speckScale: 1.0,
    fiberLight: "rgba(255, 240, 195, 0.32)",
    fiberDark: "rgba(148, 92, 26, 0.22)",
    borderRule: "rgba(176, 38, 24, 0.62)",
  },
  daozang: {
    top: [209, 162, 76],
    mid: [193, 141, 58],
    bot: [173, 119, 43],
    stain: [96, 52, 14],
    fiberLight: "rgba(242, 214, 156, 0.28)",
    fiberDark: "rgba(112, 65, 18, 0.30)",
    borderRule: "rgba(140, 28, 18, 0.65)",
  },
  minghuang: {
    top: [246, 208, 98],
    mid: [238, 192, 74],
    bot: [226, 174, 56],
    stain: [158, 98, 25],
    fiberLight: "rgba(255, 248, 215, 0.38)",
    fiberDark: "rgba(168, 112, 32, 0.16)",
    borderRule: "rgba(192, 38, 24, 0.66)",
  },
  zhusha: {
    top: [178, 42, 29],
    mid: [158, 32, 21],
    bot: [136, 24, 16],
    stain: [68, 10, 6],
    fiberLight: "rgba(235, 130, 98, 0.18)",
    fiberDark: "rgba(75, 12, 8, 0.32)",
    borderRule: "rgba(228, 186, 98, 0.60)",
  },
  xuanhei: {
    top: [36, 32, 29],
    mid: [27, 24, 22],
    bot: [20, 17, 15],
    stain: [8, 6, 5],
    fiberLight: "rgba(120, 105, 86, 0.14)",
    fiberDark: "rgba(0, 0, 0, 0.36)",
    borderRule: "rgba(196, 52, 36, 0.56)",
  },
};

export const INK_PALETTES = {
  chensha: {
    core: [168, 22, 14],
    edge: [208, 42, 26],
    pool: [118, 12, 8],
    speck: "rgba(255, 118, 82, 0.25)",
  },
  jixue: {
    core: [134, 20, 16],
    edge: [162, 32, 24],
    pool: [88, 10, 8],
    speck: "rgba(205, 76, 58, 0.22)",
  },
  songyan: {
    core: [28, 25, 23],
    edge: [52, 47, 43],
    pool: [12, 10, 9],
    speck: "rgba(95, 88, 78, 0.22)",
  },
  nijin: {
    core: [224, 180, 84],
    edge: [246, 212, 126],
    pool: [178, 132, 42],
    speck: "rgba(255, 244, 192, 0.42)",
  },
};

// 生成手工撕纸毛边轮廓路径
export function buildDecklePaperPath(ctx, w, h, noiseObj, enabled = true) {
  ctx.beginPath();
  if (!enabled) {
    ctx.rect(6, 6, w - 12, h - 12);
    ctx.closePath();
    return;
  }

  const marginX = 14;
  const marginY = 14;
  const step = 9;

  // 顶边
  for (let x = marginX; x <= w - marginX; x += step) {
    const n = (noiseObj.fbm(x * 0.045, 1.7, 3) - 0.5) * 8.5;
    const micro = (noiseObj.noise(x * 0.35, 9.1) - 0.5) * 3.2;
    const py = marginY + n + micro;
    if (x === marginX) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  // 右边
  for (let y = marginY; y <= h - marginY; y += step) {
    const n = (noiseObj.fbm(23.4, y * 0.035, 3) - 0.5) * 9.5;
    const micro = (noiseObj.noise(41.2, y * 0.32) - 0.5) * 3.4;
    ctx.lineTo(w - marginX + n + micro, y);
  }
  // 底边
  for (let x = w - marginX; x >= marginX; x -= step) {
    const n = (noiseObj.fbm(x * 0.045, 88.3, 3) - 0.5) * 9.0;
    const micro = (noiseObj.noise(x * 0.35, 62.7) - 0.5) * 3.6;
    ctx.lineTo(x, h - marginY + n + micro);
  }
  // 左边
  for (let y = h - marginY; y >= marginY; y -= step) {
    const n = (noiseObj.fbm(5.8, y * 0.035, 3) - 0.5) * 9.5;
    const micro = (noiseObj.noise(17.9, y * 0.32) - 0.5) * 3.4;
    ctx.lineTo(marginX + n + micro, y);
  }
  ctx.closePath();
}

// 渲染竹浆黄表纸、纤维、香火包浆与雕版朱丝栏外框
export function renderPaperSurface(ctx, w, h, options, noiseObj) {
  const {
    paperStyle = "huangbiao",
    aging = 0.45,
    deckleEdge = true,
    borderFrame = true,
  } = options;

  const pal = PAPER_PALETTES[paperStyle] || PAPER_PALETTES.xianhuang;
  const effAging = aging * (pal.agingScale ?? 1.0);
  const { fbm, rand } = noiseObj;

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  buildDecklePaperPath(ctx, w, h, noiseObj, deckleEdge);
  ctx.clip();

  // 1. 纸张底色渐变
  const baseGrad = ctx.createLinearGradient(0, 0, w * 0.25, h);
  baseGrad.addColorStop(0, `rgb(${pal.top.join(",")})`);
  baseGrad.addColorStop(0.52, `rgb(${pal.mid.join(",")})`);
  baseGrad.addColorStop(1, `rgb(${pal.bot.join(",")})`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. 竹浆云团浓淡肌理 + 岁月水渍包浆 (低分辨率纹理平滑放大，既快又极其自然)
  const texW = 190;
  const texH = 440;
  const off = document.createElement("canvas");
  off.width = texW;
  off.height = texH;
  const octx = off.getContext("2d");
  const img = octx.createImageData(texW, texH);
  const data = img.data;

  for (let y = 0; y < texH; y++) {
    const ny = y / texH;
    const edgeY = Math.pow(Math.abs(ny - 0.5) * 2, 2.4);
    for (let x = 0; x < texW; x++) {
      const nx = x / texW;
      const edgeX = Math.pow(Math.abs(nx - 0.5) * 2, 2.2);
      const vignette = Math.min(1, edgeX * 0.65 + edgeY * 0.55);

      const cloud = fbm(x * 0.055, y * 0.055, 4);
      const fine = fbm(x * 0.28 + 31, y * 0.28 + 17, 2);
      const blotch = Math.max(0, fbm(x * 0.024 + 90, y * 0.024 + 40, 3) - 0.56) * 2.2 * effAging;

      const idx = (y * texW + x) * 4;
      const darken = vignette * effAging * 0.58 + blotch * 0.55 + (0.5 - cloud) * 0.14 + (0.5 - fine) * 0.07;

      if (darken >= 0) {
        data[idx] = pal.stain[0];
        data[idx + 1] = pal.stain[1];
        data[idx + 2] = pal.stain[2];
        data[idx + 3] = Math.min(210, Math.floor(darken * 255));
      } else {
        data[idx] = 255;
        data[idx + 1] = 246;
        data[idx + 2] = 215;
        data[idx + 3] = Math.min(95, Math.floor(-darken * 190));
      }
    }
  }
  octx.putImageData(img, 0, 0);
  ctx.drawImage(off, 0, 0, w, h);

  // 3. 横向帘纹（古法抄纸竹帘暗纹）
  ctx.strokeStyle = pal.fiberDark;
  ctx.lineWidth = 0.65;
  for (let y = 8; y < h; y += 5) {
    ctx.globalAlpha = 0.05 + rand() * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, y + (rand() - 0.5) * 0.8);
    ctx.lineTo(w, y + (rand() - 0.5) * 0.8);
    ctx.stroke();
  }

  // 4. 竹丝草茎纤维与天然纸疵
  const fiberCount = 620;
  for (let i = 0; i < fiberCount; i++) {
    const fx = rand() * w;
    const fy = rand() * h;
    const len = 8 + rand() * 34;
    const ang = rand() * Math.PI * 2;
    const bend = (rand() - 0.5) * 9;
    ctx.strokeStyle = rand() > 0.42 ? pal.fiberLight : pal.fiberDark;
    ctx.globalAlpha = 0.18 + rand() * 0.35;
    ctx.lineWidth = 0.5 + rand() * 1.15;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(
      fx + Math.cos(ang) * len * 0.5 + bend,
      fy + Math.sin(ang) * len * 0.5 - bend,
      fx + Math.cos(ang) * len,
      fy + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  // 草木微粒斑点
  const speckCount = Math.floor((240 + aging * 380) * (pal.speckScale ?? 1.0));
  for (let i = 0; i < speckCount; i++) {
    const sx = rand() * w;
    const sy = rand() * h;
    const sr = 0.4 + rand() * 1.6;
    ctx.fillStyle = `rgba(${pal.stain[0]}, ${pal.stain[1]}, ${pal.stain[2]}, ${0.08 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 5. 雕版刷印「朱丝栏双线边框 + 四角古云雷折角」
  if (borderFrame) {
    drawWoodblockBorder(ctx, w, h, pal.borderRule, noiseObj);
  }

  ctx.restore();

  // 纸张边缘微立体内阴影勾勒
  ctx.save();
  buildDecklePaperPath(ctx, w, h, noiseObj, deckleEdge);
  ctx.strokeStyle = `rgba(${pal.stain[0]}, ${pal.stain[1]}, ${pal.stain[2]}, 0.42)`;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawWoodblockBorder(ctx, w, h, colorStr, noiseObj) {
  const pad = 42;
  const innerPad = 52;
  ctx.save();
  ctx.strokeStyle = colorStr;

  // 外粗栏（带轻微雕版断续感）
  ctx.lineWidth = 4.2;
  strokeRoughRect(ctx, pad, pad, w - pad * 2, h - pad * 2, noiseObj, 1.1);

  // 内细栏
  ctx.lineWidth = 1.6;
  strokeRoughRect(ctx, innerPad, innerPad, w - innerPad * 2, h - innerPad * 2, noiseObj, 0.7);

  // 四角回纹饰角
  const corners = [
    [innerPad, innerPad, 1, 1],
    [w - innerPad, innerPad, -1, 1],
    [innerPad, h - innerPad, 1, -1],
    [w - innerPad, h - innerPad, -1, -1],
  ];
  ctx.lineWidth = 1.9;
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * 28, cy + sy * 8);
    ctx.lineTo(cx + sx * 8, cy + sy * 8);
    ctx.lineTo(cx + sx * 8, cy + sy * 28);
    ctx.moveTo(cx + sx * 18, cy + sy * 18);
    ctx.lineTo(cx + sx * 18, cy + sy * 8);
    ctx.moveTo(cx + sx * 18, cy + sy * 18);
    ctx.lineTo(cx + sx * 8, cy + sy * 18);
    ctx.stroke();
  }
  ctx.restore();
}

function strokeRoughRect(ctx, x, y, rw, rh, noiseObj, jitter = 1) {
  const segs = [
    [x, y, x + rw, y],
    [x + rw, y, x + rw, y + rh],
    [x + rw, y + rh, x, y + rh],
    [x, y + rh, x, y],
  ];
  for (const [x1, y1, x2, y2] of segs) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(8, Math.floor(dist / 16));
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t + (noiseObj.noise(t * 18, y1 * 0.1) - 0.5) * jitter;
      const py = y1 + (y2 - y1) * t + (noiseObj.noise(x1 * 0.1, t * 18) - 0.5) * jitter;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

// Catmull-Rom 样条插值，将折点转为顺滑流转的中锋毛笔轨迹
function sampleSpline(points, stepPx = 2.2) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) {
    return [{ x: points[0].x, y: points[0].y, p: points[0].p ?? 1, t: 0 }];
  }
  if (points.length === 2) {
    const [a, b] = points;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(2, Math.ceil(dist / stepPx));
    const out = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        p: (a.p ?? 1) + ((b.p ?? 1) - (a.p ?? 1)) * t,
        t,
      });
    }
    return out;
  }

  const samples = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];

    const segDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const subSteps = Math.max(3, Math.ceil(segDist / stepPx));

    for (let s = 0; s < subSteps; s++) {
      const t = s / subSteps;
      const t2 = t * t;
      const t3 = t2 * t;

      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      const pr1 = p1.p ?? 1;
      const pr2 = p2.p ?? 1;
      samples.push({
        x,
        y,
        p: pr1 + (pr2 - pr1) * t,
      });
    }
  }
  const last = points[n - 1];
  samples.push({ x: last.x, y: last.y, p: last.p ?? 1 });

  const total = samples.length - 1 || 1;
  for (let i = 0; i < samples.length; i++) {
    samples[i].t = i / total;
  }
  return samples;
}

/**
 * 中锋羊毫毛笔笔触绘制器
 * 支持藏锋顿笔、折钗股顿挫、悬针/垂露收锋、宣纸渗化及飞白丝毛
 */
export function drawBrushStroke(ctx, points, brushCfg, noiseObj) {
  const {
    baseWidth = 14,
    inkStyle = "chensha",
    feibai = 0.45,
    taperStart = 0.12,
    taperEnd = "flick", // 'needle' | 'flick' | 'blunt'
    seedOffset = 0,
    opacity = 0.96,
  } = brushCfg;

  const samples = sampleSpline(points, 2.0);
  if (samples.length === 0) return;

  const ink = INK_PALETTES[inkStyle] || INK_PALETTES.chensha;
  const { fbm } = noiseObj;

  ctx.save();

  // 单点「点朱」顿笔
  if (samples.length === 1) {
    const pt = samples[0];
    const r = baseWidth * 0.65 * (pt.p ?? 1);
    ctx.fillStyle = `rgba(${ink.core.join(",")}, ${opacity})`;
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, r * 1.18, r * 0.85, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 1. 宣纸微渗化外晕（赋予湿笔水飞朱砂入纸的温润感）
  for (let i = 0; i < samples.length; i += 2) {
    const s = samples[i];
    const wFactor = computeBrushEnvelope(s.t, taperStart, taperEnd);
    const nMod = 0.86 + fbm(s.x * 0.04 + seedOffset, s.y * 0.04, 2) * 0.32;
    const rad = Math.max(0.7, baseWidth * 0.54 * s.p * wFactor * nMod);

    ctx.fillStyle = `rgba(${ink.edge.join(",")}, ${0.13 * opacity})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, rad * 1.24, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 主体中锋浓砂与斜向笔肚（模拟羊毫笔锋斜切入纸）
  const nibAngle = -0.62;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const speed = Math.hypot(dx, dy);

    // 转折处顿挫微胀
    let cornerBoost = 1.0;
    if (i > 2 && i < samples.length - 3) {
      const pA = samples[i - 2];
      const pB = samples[i + 2];
      const a1 = Math.atan2(s.y - pA.y, s.x - pA.x);
      const a2 = Math.atan2(pB.y - s.y, pB.x - s.x);
      let diff = Math.abs(a2 - a1);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      cornerBoost = 1 + Math.min(0.32, diff * 0.28);
    }

    const wFactor = computeBrushEnvelope(s.t, taperStart, taperEnd);
    const organic = 0.84 + fbm(s.x * 0.06 + seedOffset, s.y * 0.06 + seedOffset, 3) * 0.32;
    const rad = Math.max(0.55, baseWidth * 0.5 * s.p * wFactor * cornerBoost * organic);

    // 飞白干枯判定：在中后段及快速掠过处留出宣纸丝隙
    const dryZone =
      feibai *
      (0.35 + s.t * 0.65) *
      Math.min(1.25, speed / 3.4) *
      fbm(s.x * 0.09 + seedOffset * 3, s.y * 0.09, 2);

    if (dryZone > 0.36 && rad > 2.2) {
      // 拆分为多根羊毫副毫丝缕，呈现自然飞白枯笔
      const angle = Math.atan2(dy, dx) + Math.PI / 2;
      const bristles = 6;
      for (let b = 0; b < bristles; b++) {
        const offsetRatio = (b / (bristles - 1) - 0.5) * 2;
        const bNoise = fbm(s.x * 0.14 + b * 13.7, s.y * 0.14 + seedOffset, 2);
        if (bNoise < dryZone * 0.62 && b !== 2) continue;
        const bx = s.x + Math.cos(angle) * rad * 0.88 * offsetRatio;
        const by = s.y + Math.sin(angle) * rad * 0.88 * offsetRatio;
        ctx.fillStyle = `rgba(${ink.core.join(",")}, ${(0.58 + bNoise * 0.38) * opacity})`;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(0.55, rad * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = `rgba(${ink.core.join(",")}, ${0.86 * opacity})`;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, rad * 1.12, rad * 0.82, nibAngle, 0, Math.PI * 2);
      ctx.fill();

      // 起笔、收顿或转折积墨深色砂心
      if (s.t < 0.07 || cornerBoost > 1.14 || (taperEnd === "blunt" && s.t > 0.9)) {
        ctx.fillStyle = `rgba(${ink.pool.join(",")}, ${0.32 * opacity})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad * 0.66, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function computeBrushEnvelope(t, taperStart, taperEnd) {
  let env = 1.0;
  // 起笔藏锋顿按
  if (t < 0.06) {
    env *= 0.55 + (t / 0.06) * 0.58;
  } else if (t < 0.14) {
    env *= 1.13 - ((t - 0.06) / 0.08) * 0.13;
  } else if (t < taperStart) {
    env *= 0.92 + 0.08 * (t / taperStart);
  }

  // 收笔锋势
  if (taperEnd === "needle") {
    if (t > 0.68) {
      const k = (t - 0.68) / 0.32;
      env *= Math.max(0.05, Math.pow(1 - k, 1.55));
    }
  } else if (taperEnd === "flick") {
    if (t > 0.78) {
      const k = (t - 0.78) / 0.22;
      env *= Math.max(0.12, Math.pow(1 - k, 1.25));
    }
  } else if (taperEnd === "blunt") {
    if (t > 0.88) {
      const k = (t - 0.88) / 0.12;
      env *= 1 + Math.sin(k * Math.PI) * 0.18;
    }
  }
  return env;
}

// 像素级字体缺字检测器：精准判定某款毛笔字库是否真正收录该字符，杜绝浏览器静默回退到宋体/黑体
const glyphSupportCache = new Map();
let probeCanvas = null;
let probeCtx = null;

function renderProbeSignature(ch, fontSpec) {
  if (!probeCanvas) {
    probeCanvas = document.createElement("canvas");
    probeCanvas.width = 40;
    probeCanvas.height = 40;
    probeCtx = probeCanvas.getContext("2d", { willReadFrequently: true });
  }
  probeCtx.clearRect(0, 0, 40, 40);
  probeCtx.fillStyle = "#000";
  probeCtx.textAlign = "center";
  probeCtx.textBaseline = "middle";
  probeCtx.font = fontSpec;
  probeCtx.fillText(ch, 20, 20);
  const data = probeCtx.getImageData(0, 0, 40, 40).data;
  let hash1 = 2166136261;
  let nonZero = 0;
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i];
    if (a > 16) nonZero++;
    hash1 = Math.imul(hash1 ^ a, 16777619);
  }
  return nonZero === 0 ? "EMPTY" : `${nonZero}:${hash1 >>> 0}`;
}

export function fontSupportsChar(fontName, ch) {
  if (!fontName || !ch) return false;
  const key = `${fontName}::${ch}`;
  if (glyphSupportCache.has(key)) return glyphSupportCache.get(key);

  if (document.fonts && !document.fonts.check(`32px "${fontName}"`, ch)) {
    return false;
  }

  const baseMono = renderProbeSignature(ch, "32px monospace");
  const testMono = renderProbeSignature(ch, `32px "${fontName}", monospace`);
  const baseSans = renderProbeSignature(ch, "32px sans-serif");
  const testSans = renderProbeSignature(ch, `32px "${fontName}", sans-serif`);

  const supported =
    testMono !== "EMPTY" && (testMono !== baseMono || testSans !== baseSans);

  if (supported || (document.fonts && document.fonts.status === "loaded")) {
    glyphSupportCache.set(key, supported);
  }
  return supported;
}

export function clearGlyphSupportCache() {
  glyphSupportCache.clear();
}

// 常用正体字至简体字映射（仅当所选纯简体书法家字库缺正体字、且该字库收录对应简体真迹时启用，保证全符笔意统一）
const TRAD_TO_SIMP_MAP = {
  鎮: "镇", 財: "财", 納: "纳", 斬: "斩", 醫: "医", 緣: "缘", 應: "应", 聲: "声",
  驅: "驱", 寶: "宝", 靈: "灵", 護: "护", 開: "开", 運: "运", 進: "进", 萬: "万",
  聖: "圣", 龍: "龙", 龜: "龟", 壽: "寿", 祿: "禄", 禍: "祸", 災: "灾", 難: "难",
  門: "门", 戶: "户", 壇: "坛", 齋: "斋", 淨: "净", 穢: "秽", 惡: "恶", 鬼: "鬼",
  驚: "惊", 懼: "惧", 寧: "宁", 靜: "静", 氣: "气", 風: "风", 雲: "云", 電: "电",
  書: "书", 畫: "画", 劍: "剑", 鋒: "锋", 陣: "阵", 羅: "罗", 網: "网", 鎖: "锁",
  陽: "阳", 陰: "阴", 乾: "乾", 坤: "坤", 廣: "广", 結: "结", 鸞: "鸾", 鳳: "凤",
  鳴: "鸣", 題: "题", 榜: "榜", 學: "学", 業: "业", 歲: "岁", 華: "华", 歸: "归",
  臟: "脏", 調: "调", 養: "养", 體: "体", 壯: "壮", 順: "顺", 遂: "遂", 遠: "远",
  諸: "诸", 眾: "众", 聽: "听", 奉: "奉", 急: "急", 律: "律", 令: "令", 敕: "敕",
};

function resolveBrushGlyphAndFont(ch, candidates, fallbackCss) {
  if (Array.isArray(candidates) && candidates.length > 0) {
    const primary = candidates[0];
    // 1. 首选字库直接支持该正体字
    if (fontSupportsChar(primary, ch)) {
      return {
        charToDraw: ch,
        fontCss: `"${primary}", "BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"`,
      };
    }
    // 2. 若首选为大陆简体书法名家字库（缺正体但有对应简体手迹），自动取同书法家简体真迹以保通篇笔势一体
    const simp = TRAD_TO_SIMP_MAP[ch];
    if (simp && simp !== ch && fontSupportsChar(primary, simp)) {
      return {
        charToDraw: simp,
        fontCss: `"${primary}", "BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"`,
      };
    }
    // 3. 否则顺延至同气韵繁体大字库毛笔字体
    for (let i = 1; i < candidates.length; i++) {
      const f = candidates[i];
      if (fontSupportsChar(f, ch)) {
        return {
          charToDraw: ch,
          fontCss: `"${f}", "BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"`,
        };
      }
    }
  }
  return {
    charToDraw: ch,
    fontCss: fallbackCss || '"BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"',
  };
}

/**
 * 将书法字体渲染为带有宣纸洇墨毛边与枯笔飞白肌理的真迹字形
 * 若遇到生僻古讳字或当前字库缺字，自动调用手书羊毫讳字笔迹库或纯毛笔大字库兜底，绝不出现印刷宋体
 */
export function drawCalligraphicText(ctx, text, cx, cy, styleCfg, noiseObj) {
  const {
    fontSize = 110,
    fontCss = '"BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"',
    fontCandidates = null,
    sealScriptOnly = false,
    inkStyle = "chensha",
    feibai = 0.45,
    scaleX = 1.0,
    scaleY = 1.0,
    rotation = 0,
    opacity = 1.0,
    seedOffset = 0,
  } = styleCfg;

  if (!text) return;

  // 1. 单字道藏秘讳拦截：复杂雨头/鬼部生僻古讳字直接由中锋羊毫手书挥就
  if (text.length === 1) {
    if (!sealScriptOnly && isAlwaysHandDrawnSecret(text)) {
      drawHandSecretGlyph(ctx, text, cx, cy, styleCfg, noiseObj, drawBrushStroke);
      return;
    }
    if (hasHandSecretGlyph(text) && Array.isArray(fontCandidates) && fontCandidates.length > 0) {
      if (!fontSupportsChar(fontCandidates[0], text)) {
        // 小篆模式下若《说文》字库未收该秘讳，自动收细笔锋作「玉箸铁线篆」笔意，与小篆浑然一体
        const adjustedCfg = sealScriptOnly
          ? { ...styleCfg, fontSize: fontSize * 0.9, feibai: feibai * 0.25 }
          : styleCfg;
        drawHandSecretGlyph(
          ctx,
          text,
          cx,
          cy,
          adjustedCfg,
          noiseObj,
          (c, pts, bcfg, n) =>
            drawBrushStroke(
              c,
              pts,
              sealScriptOnly
                ? { ...bcfg, baseWidth: bcfg.baseWidth * 0.62, taperEnd: "blunt" }
                : bcfg,
              n
            )
        );
        return;
      }
    }
  }

  let renderText = text;
  let activeFontCss = fontCss;
  if (text.length === 1) {
    const resolved = resolveBrushGlyphAndFont(text, fontCandidates, fontCss);
    renderText = resolved.charToDraw;
    activeFontCss = resolved.fontCss;
  }

  const ink = INK_PALETTES[inkStyle] || INK_PALETTES.chensha;
  const pad = Math.ceil(fontSize * 0.55);
  const boxW = Math.ceil(fontSize * 1.7 + pad * 2);
  const boxH = Math.ceil(fontSize * 1.7 + pad * 2);

  const off = document.createElement("canvas");
  off.width = boxW;
  off.height = boxH;
  const octx = off.getContext("2d");

  octx.save();
  octx.translate(boxW / 2, boxH / 2);
  octx.scale(scaleX, scaleY);
  // 使用 normal (400) 原生字重，保留书法家真迹的锋芒游丝，避免浏览器合成伪粗体导致笔画僵硬
  octx.font = `normal ${fontSize}px ${activeFontCss}`;
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  // 外层微渗晕染
  octx.shadowColor = `rgba(${ink.edge.join(",")}, 0.42)`;
  octx.shadowBlur = Math.max(2, fontSize * 0.032);
  octx.fillStyle = `rgb(${ink.core.join(",")})`;
  octx.fillText(renderText, 0, 0);

  // 叠印一层重墨砂心
  octx.shadowBlur = 0;
  octx.globalAlpha = 0.45;
  octx.fillStyle = `rgb(${ink.pool.join(",")})`;
  octx.fillText(renderText, -0.6, 0.6);
  octx.restore();

  // 对字形像素施加宣纸边缘扰动与飞白丝痕遮罩
  const img = octx.getImageData(0, 0, boxW, boxH);
  const src = new Uint8ClampedArray(img.data);
  const dst = img.data;
  const { fbm } = noiseObj;
  const dispAmp = fontSize < 56 ? fontSize * 0.011 : Math.max(1.1, fontSize * 0.02);

  for (let y = 2; y < boxH - 2; y++) {
    for (let x = 2; x < boxW - 2; x++) {
      const n1 = fbm(x * 0.08 + seedOffset, y * 0.08, 2) - 0.5;
      const n2 = fbm(x * 0.08 + 41.3, y * 0.08 + seedOffset, 2) - 0.5;
      const sx = Math.min(boxW - 1, Math.max(0, Math.round(x + n1 * dispAmp * 2.4)));
      const sy = Math.min(boxH - 1, Math.max(0, Math.round(y + n2 * dispAmp * 2.4)));

      const sIdx = (sy * boxW + sx) * 4;
      const dIdx = (y * boxW + x) * 4;
      let alpha = src[sIdx + 3];

      if (alpha > 12) {
        // 纵向枯笔丝纹
        const streak = fbm(x * 0.26 + seedOffset * 5, y * 0.045, 2);
        if (streak < feibai * 0.36) {
          alpha = Math.floor(alpha * (0.28 + streak));
        }
      }
      dst[dIdx] = src[sIdx];
      dst[dIdx + 1] = src[sIdx + 1];
      dst[dIdx + 2] = src[sIdx + 2];
      dst[dIdx + 3] = alpha;
    }
  }
  octx.putImageData(img, 0, 0);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate(rotation);
  ctx.drawImage(off, -boxW / 2, -boxH / 2);
  ctx.restore();
}

/**
 * 绘制正统九叠篆朱砂官印（如「道经师宝印」、「太上老君之印」）
 * 采用真实八宝印泥朱膘色与古印残边漏白效果
 */
export function drawDaoistSeal(ctx, cx, cy, size, sealInfo, distress, noiseObj, seedOffset = 0) {
  if (!sealInfo || !sealInfo.chars || sealInfo.chars.length < 4) return;

  const pad = 20;
  const canvasSize = Math.ceil(size + pad * 2);
  const off = document.createElement("canvas");
  off.width = canvasSize;
  off.height = canvasSize;
  const sctx = off.getContext("2d");

  // 八宝印泥正朱膘色（暖红微透，与沉稳辰砂墨迹层次分明）
  const pasteColor = "#dc3822";
  sctx.strokeStyle = pasteColor;
  sctx.fillStyle = pasteColor;
  sctx.lineCap = "square";
  sctx.lineJoin = "miter";

  const x0 = pad;
  const y0 = pad;
  const s = size;

  // 1. 官印宽厚外栏与细内栏
  const outerBorder = Math.max(6, s * 0.056);
  sctx.lineWidth = outerBorder;
  sctx.strokeRect(x0 + outerBorder / 2, y0 + outerBorder / 2, s - outerBorder, s - outerBorder);

  const innerGap = outerBorder + s * 0.026;
  sctx.lineWidth = Math.max(2, s * 0.016);
  sctx.strokeRect(x0 + innerGap, y0 + innerGap, s - innerGap * 2, s - innerGap * 2);

  // 十字界格暗栏
  const midX = x0 + s / 2;
  const midY = y0 + s / 2;
  sctx.lineWidth = Math.max(1.6, s * 0.013);
  sctx.beginPath();
  sctx.moveTo(midX, y0 + innerGap);
  sctx.lineTo(midX, y0 + s - innerGap);
  sctx.moveTo(x0 + innerGap, midY);
  sctx.lineTo(x0 + s - innerGap, midY);
  sctx.stroke();

  // 2. 右上 -> 右下 -> 左上 -> 左下 传统汉印篆书字序排布，辅以九叠篆回折纹饰
  // 右上: chars[0], 右下: chars[1], 左上: chars[2], 左下: chars[3]
  const innerSpan = (s - innerGap * 2) / 2;
  const cells = [
    { ch: sealInfo.chars[0], x: midX + innerSpan / 2, y: y0 + innerGap + innerSpan / 2 },
    { ch: sealInfo.chars[1], x: midX + innerSpan / 2, y: midY + innerSpan / 2 },
    { ch: sealInfo.chars[2], x: x0 + innerGap + innerSpan / 2, y: y0 + innerGap + innerSpan / 2 },
    { ch: sealInfo.chars[3], x: x0 + innerGap + innerSpan / 2, y: midY + innerSpan / 2 },
  ];

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    drawNineFoldSealCell(sctx, cell.ch, cell.x, cell.y, innerSpan * 0.84, i);
  }

  // 3. 施加古印印泥斑驳漏白与边框磕碰残破感
  const img = sctx.getImageData(0, 0, canvasSize, canvasSize);
  const d = img.data;
  const { fbm, noise } = noiseObj;

  for (let y = 0; y < canvasSize; y++) {
    for (let x = 0; x < canvasSize; x++) {
      const idx = (y * canvasSize + x) * 4;
      if (d[idx + 3] === 0) continue;

      const coarse = fbm(x * 0.065 + seedOffset, y * 0.065 + 19.4, 3);
      const grain = noise(x * 0.42 + seedOffset, y * 0.42);
      const chip = fbm(x * 0.14 + 77, y * 0.14 + seedOffset, 2);

      // 石章剥蚀缺口
      if (coarse < distress * 0.52 || (chip < distress * 0.44 && grain < 0.45)) {
        d[idx + 3] = Math.floor(d[idx + 3] * 0.08);
      } else if (grain < distress * 0.58) {
        // 宣纸纤维不吃印泥的细碎砂眼
        d[idx + 3] = Math.floor(d[idx + 3] * (0.42 + grain * 0.5));
      } else {
        d[idx + 3] = Math.floor(d[idx + 3] * 0.88);
      }
    }
  }
  sctx.putImageData(img, 0, 0);

  ctx.save();
  ctx.translate(cx, cy);
  // 真人盖印时极细微的自然倾角 (-1.8° ~ +1.8°)
  const tilt = ((noiseObj.noise(seedOffset + 3.1, 7.7) - 0.5) * 3.4 * Math.PI) / 180;
  ctx.rotate(tilt);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.74;
  ctx.drawImage(off, -canvasSize / 2, -canvasSize / 2);
  // 再轻叠一层正常混合确保深底纸张上亦鲜明可见，同时不掩盖符书主笔
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 0.28;
  ctx.drawImage(off, -canvasSize / 2, -canvasSize / 2);
  ctx.restore();
}

// 绘制单格九叠篆风韵官印篆字（方折盘曲笔画 + 篆体字骨结合）
function drawNineFoldSealCell(ctx, ch, cx, cy, box, idx) {
  ctx.save();
  ctx.translate(cx, cy);

  const half = box * 0.46;
  const lw = Math.max(2.2, box * 0.062);
  ctx.lineWidth = lw;

  // 上下九叠篆云回纹填充，令每格饱满严整如宋元官铸道印
  ctx.beginPath();
  const topY = -half + lw * 0.6;
  ctx.moveTo(-half, topY + box * 0.12);
  ctx.lineTo(-half, topY);
  ctx.lineTo(0, topY);
  ctx.lineTo(0, topY + box * 0.09);
  ctx.lineTo(half * 0.52, topY + box * 0.09);
  ctx.lineTo(half * 0.52, topY);
  ctx.lineTo(half, topY);
  ctx.lineTo(half, topY + box * 0.12);

  const botY = half - lw * 0.6;
  ctx.moveTo(-half, botY - box * 0.12);
  ctx.lineTo(-half, botY);
  ctx.lineTo(-half * 0.45, botY);
  ctx.lineTo(-half * 0.45, botY - box * 0.09);
  ctx.lineTo(half * 0.45, botY - box * 0.09);
  ctx.lineTo(half * 0.45, botY);
  ctx.lineTo(half, botY);
  ctx.lineTo(half, botY - box * 0.12);
  ctx.stroke();

  // 中央修长古篆字骨（优先调用 11,596 字崇羲说文小篆，次选古印毛笔体）
  ctx.scale(0.88, 1.14);
  ctx.font = `normal ${Math.round(box * 0.66)}px "Chong Xi Small Seal", "YujiBokuLocal", "BakudaiLocal", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ch, 0, idx % 2 === 0 ? 1 : 0);
  ctx.restore();
}
