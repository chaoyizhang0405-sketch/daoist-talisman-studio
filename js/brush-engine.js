// 古法手工黄表纸/草斑宣纸、高反差中锋毛笔丝带笔触、双墨点朱与九叠篆法印引擎 (v2.0 纯手书线条重构版)

import {
  hasHandSecretGlyph,
  isAlwaysHandDrawnSecret,
  drawHandSecretGlyph,
} from "./secret-glyphs.js?v=8";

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

// 二维平滑值噪声 + 分形布朗运动 (FBM)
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
  caoban: {
    // 图10同款：原浆手抄草斑黄麻宣（温润麦黄底 + 天然草木皮壳斑点）
    top: [248, 221, 148],
    mid: [243, 212, 132],
    bot: [235, 200, 116],
    stain: [142, 98, 38],
    huskDark: [74, 62, 46],
    agingScale: 0.42,
    speckScale: 1.85,
    huskCount: 420,
    fiberLight: "rgba(255, 248, 220, 0.36)",
    fiberDark: "rgba(136, 94, 34, 0.18)",
    borderRule: "rgba(182, 36, 22, 0.62)",
  },
  xianhuang: {
    top: [255, 230, 56],
    mid: [253, 215, 30],
    bot: [246, 200, 18],
    stain: [214, 146, 6],
    huskDark: [148, 96, 12],
    agingScale: 0.24,
    speckScale: 0.28,
    huskCount: 65,
    fiberLight: "rgba(255, 252, 212, 0.44)",
    fiberDark: "rgba(198, 134, 8, 0.14)",
    borderRule: "rgba(202, 28, 15, 0.72)",
  },
  huangbiao: {
    top: [237, 194, 94],
    mid: [226, 176, 72],
    bot: [212, 158, 56],
    stain: [132, 78, 22],
    huskDark: [88, 58, 24],
    agingScale: 0.9,
    speckScale: 1.05,
    huskCount: 210,
    fiberLight: "rgba(255, 240, 195, 0.32)",
    fiberDark: "rgba(148, 92, 26, 0.21)",
    borderRule: "rgba(176, 38, 24, 0.62)",
  },
  minghuang: {
    top: [248, 213, 108],
    mid: [240, 197, 84],
    bot: [228, 179, 64],
    stain: [158, 98, 25],
    huskDark: [104, 68, 24],
    agingScale: 0.55,
    speckScale: 0.65,
    huskCount: 120,
    fiberLight: "rgba(255, 248, 215, 0.38)",
    fiberDark: "rgba(168, 112, 32, 0.16)",
    borderRule: "rgba(192, 38, 24, 0.66)",
  },
  daozang: {
    top: [214, 168, 84],
    mid: [198, 148, 64],
    bot: [178, 126, 48],
    stain: [96, 52, 14],
    huskDark: [64, 38, 14],
    agingScale: 1.05,
    speckScale: 1.25,
    huskCount: 260,
    fiberLight: "rgba(242, 214, 156, 0.28)",
    fiberDark: "rgba(112, 65, 18, 0.28)",
    borderRule: "rgba(140, 28, 18, 0.65)",
  },
  baichao: {
    // 图2~7/9同款：古本玉扣白麻抄本纸（温润米白竹纸，配辰砂红符、墨字夹批极清雅）
    top: [247, 243, 232],
    mid: [241, 236, 222],
    bot: [233, 226, 209],
    stain: [156, 136, 104],
    huskDark: [108, 96, 78],
    agingScale: 0.36,
    speckScale: 0.5,
    huskCount: 95,
    fiberLight: "rgba(255, 255, 250, 0.5)",
    fiberDark: "rgba(150, 134, 108, 0.14)",
    borderRule: "rgba(38, 34, 30, 0.78)",
  },
  zhusha: {
    top: [178, 42, 29],
    mid: [158, 32, 21],
    bot: [136, 24, 16],
    stain: [68, 10, 6],
    huskDark: [52, 8, 5],
    agingScale: 0.75,
    speckScale: 0.6,
    huskCount: 80,
    fiberLight: "rgba(235, 130, 98, 0.18)",
    fiberDark: "rgba(75, 12, 8, 0.32)",
    borderRule: "rgba(228, 186, 98, 0.60)",
  },
  xuanhei: {
    top: [36, 32, 29],
    mid: [27, 24, 22],
    bot: [20, 17, 15],
    stain: [8, 6, 5],
    huskDark: [0, 0, 0],
    agingScale: 0.5,
    speckScale: 0.4,
    huskCount: 40,
    fiberLight: "rgba(120, 105, 86, 0.14)",
    fiberDark: "rgba(0, 0, 0, 0.36)",
    borderRule: "rgba(196, 52, 36, 0.56)",
  },
};

export const INK_PALETTES = {
  chensha: {
    // 正统水飞辰砂：清透温润而带深砂积墨感（还原图1、图2~9）
    core: [186, 30, 20],
    edge: [214, 52, 34],
    pool: [124, 12, 7],
    speck: "rgba(255, 118, 82, 0.25)",
  },
  jixue: {
    core: [142, 22, 17],
    edge: [168, 36, 26],
    pool: [86, 9, 7],
    speck: "rgba(205, 76, 58, 0.22)",
  },
  songyan: {
    // 徽州松烟浓墨：乌黑苍劲，浓处如漆，枯处见锋（还原图10主墨）
    core: [20, 18, 16],
    edge: [42, 38, 34],
    pool: [6, 5, 4],
    speck: "rgba(85, 78, 70, 0.22)",
  },
  nijin: {
    core: [226, 182, 84],
    edge: [248, 214, 126],
    pool: [176, 130, 38],
    speck: "rgba(255, 244, 192, 0.42)",
  },
};

/**
 * 双墨点朱配色解析器：
 * - mojidianzhu（松烟浓墨主符 + 辰砂朱红点窍，图10真传风）
 * - zhushadianmo（水飞辰砂主符 + 松烟小楷夹批，图2~9古抄本风）
 */
export function resolveRoleInk(inkStyle, role = "primary") {
  if (inkStyle === "mojidianzhu") {
    if (role === "accent" || role === "hand") return "chensha";
    return "songyan";
  }
  if (inkStyle === "zhushadianmo") {
    if (role === "annotation") return "songyan";
    return "chensha";
  }
  return INK_PALETTES[inkStyle] ? inkStyle : "chensha";
}

// 生成手工撕纸毛边轮廓路径
export function buildDecklePaperPath(ctx, w, h, noiseObj, enabled = true) {
  ctx.beginPath();
  if (!enabled) {
    ctx.rect(6, 6, w - 12, h - 12);
    ctx.closePath();
    return;
  }

  const marginX = 12;
  const marginY = 12;
  const step = 9;

  for (let x = marginX; x <= w - marginX; x += step) {
    const n = (noiseObj.fbm(x * 0.045, 1.7, 3) - 0.5) * 7.5;
    const micro = (noiseObj.noise(x * 0.35, 9.1) - 0.5) * 2.8;
    const py = marginY + n + micro;
    if (x === marginX) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  for (let y = marginY; y <= h - marginY; y += step) {
    const n = (noiseObj.fbm(23.4, y * 0.035, 3) - 0.5) * 8.0;
    const micro = (noiseObj.noise(41.2, y * 0.32) - 0.5) * 2.8;
    ctx.lineTo(w - marginX + n + micro, y);
  }
  for (let x = w - marginX; x >= marginX; x -= step) {
    const n = (noiseObj.fbm(x * 0.045, 88.3, 3) - 0.5) * 7.8;
    const micro = (noiseObj.noise(x * 0.35, 62.7) - 0.5) * 3.0;
    ctx.lineTo(x, h - marginY + n + micro);
  }
  for (let y = h - marginY; y >= marginY; y -= step) {
    const n = (noiseObj.fbm(5.8, y * 0.035, 3) - 0.5) * 8.0;
    const micro = (noiseObj.noise(17.9, y * 0.32) - 0.5) * 2.8;
    ctx.lineTo(marginX + n + micro, y);
  }
  ctx.closePath();
}

// 渲染手工黄表纸、草斑纤维与可选雕版乌丝/朱丝栏外框
export function renderPaperSurface(ctx, w, h, options, noiseObj) {
  const {
    paperStyle = "caoban",
    aging = 0.38,
    deckleEdge = true,
    borderFrame = false,
  } = options;

  const pal = PAPER_PALETTES[paperStyle] || PAPER_PALETTES.caoban;
  const effAging = aging * (pal.agingScale ?? 1.0);
  const { fbm, rand } = noiseObj;

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  buildDecklePaperPath(ctx, w, h, noiseObj, deckleEdge);
  ctx.clip();

  // 1. 纸张底色温润渐变
  const baseGrad = ctx.createLinearGradient(0, 0, w * 0.25, h);
  baseGrad.addColorStop(0, `rgb(${pal.top.join(",")})`);
  baseGrad.addColorStop(0.52, `rgb(${pal.mid.join(",")})`);
  baseGrad.addColorStop(1, `rgb(${pal.bot.join(",")})`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. 竹浆云团肌理 + 自然纸韵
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
    const edgeY = Math.pow(Math.abs(ny - 0.5) * 2, 2.5);
    for (let x = 0; x < texW; x++) {
      const nx = x / texW;
      const edgeX = Math.pow(Math.abs(nx - 0.5) * 2, 2.3);
      const vignette = Math.min(1, edgeX * 0.58 + edgeY * 0.48);

      const cloud = fbm(x * 0.055, y * 0.055, 4);
      const fine = fbm(x * 0.28 + 31, y * 0.28 + 17, 2);
      const blotch =
        Math.max(0, fbm(x * 0.024 + 90, y * 0.024 + 40, 3) - 0.57) * 2.0 * effAging;

      const idx = (y * texW + x) * 4;
      const darken =
        vignette * effAging * 0.52 +
        blotch * 0.5 +
        (0.5 - cloud) * 0.12 +
        (0.5 - fine) * 0.06;

      if (darken >= 0) {
        data[idx] = pal.stain[0];
        data[idx + 1] = pal.stain[1];
        data[idx + 2] = pal.stain[2];
        data[idx + 3] = Math.min(200, Math.floor(darken * 250));
      } else {
        data[idx] = 255;
        data[idx + 1] = 248;
        data[idx + 2] = 224;
        data[idx + 3] = Math.min(90, Math.floor(-darken * 185));
      }
    }
  }
  octx.putImageData(img, 0, 0);
  ctx.drawImage(off, 0, 0, w, h);

  // 3. 古法抄纸竹帘暗纹
  ctx.strokeStyle = pal.fiberDark;
  ctx.lineWidth = 0.6;
  for (let y = 8; y < h; y += 5) {
    ctx.globalAlpha = 0.04 + rand() * 0.05;
    ctx.beginPath();
    ctx.moveTo(0, y + (rand() - 0.5) * 0.7);
    ctx.lineTo(w, y + (rand() - 0.5) * 0.7);
    ctx.stroke();
  }

  // 4. 竹丝草茎纤维
  const fiberCount = 520;
  for (let i = 0; i < fiberCount; i++) {
    const fx = rand() * w;
    const fy = rand() * h;
    const len = 7 + rand() * 30;
    const ang = rand() * Math.PI * 2;
    const bend = (rand() - 0.5) * 8;
    ctx.strokeStyle = rand() > 0.44 ? pal.fiberLight : pal.fiberDark;
    ctx.globalAlpha = 0.16 + rand() * 0.32;
    ctx.lineWidth = 0.45 + rand() * 1.05;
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

  // 5. 手抄纸天然草皮斑点与碎屑（还原图10原浆黄宣的细碎黑褐草筋斑）
  const speckCount = Math.floor((200 + aging * 320) * (pal.speckScale ?? 1.0));
  for (let i = 0; i < speckCount; i++) {
    const sx = rand() * w;
    const sy = rand() * h;
    const sr = 0.45 + rand() * 1.55;
    ctx.fillStyle = `rgba(${pal.stain[0]}, ${pal.stain[1]}, ${pal.stain[2]}, ${
      0.08 + rand() * 0.24
    })`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const huskColor = pal.huskDark || pal.stain;
  const huskCount = pal.huskCount ?? 140;
  for (let i = 0; i < huskCount; i++) {
    const hx = rand() * w;
    const hy = rand() * h;
    const rx = 0.7 + rand() * 2.3;
    const ry = 0.45 + rand() * 1.3;
    const rot = rand() * Math.PI;
    ctx.fillStyle = `rgba(${huskColor[0]}, ${huskColor[1]}, ${huskColor[2]}, ${
      0.16 + rand() * 0.38
    })`;
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 6. 可选古籍雕版双线外框（默认关闭，留足疏朗纸气；开启时呈古本钞书双边栏）
  if (borderFrame) {
    drawWoodblockBorder(ctx, w, h, pal.borderRule, noiseObj);
  }

  ctx.restore();

  // 纸张边缘微立体勾勒
  ctx.save();
  buildDecklePaperPath(ctx, w, h, noiseObj, deckleEdge);
  ctx.strokeStyle = `rgba(${pal.stain[0]}, ${pal.stain[1]}, ${pal.stain[2]}, 0.38)`;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawWoodblockBorder(ctx, w, h, colorStr, noiseObj) {
  const pad = 38;
  const innerPad = 47;
  ctx.save();
  ctx.strokeStyle = colorStr;
  ctx.lineWidth = 3.4;
  strokeRoughRect(ctx, pad, pad, w - pad * 2, h - pad * 2, noiseObj, 0.85);
  ctx.lineWidth = 1.35;
  strokeRoughRect(
    ctx,
    innerPad,
    innerPad,
    w - innerPad * 2,
    h - innerPad * 2,
    noiseObj,
    0.55
  );
  ctx.restore();
}

function strokeRoughRect(ctx, x, y, rw, rh, noiseObj, jitter = 0.8) {
  const segs = [
    [x, y, x + rw, y],
    [x + rw, y, x + rw, y + rh],
    [x + rw, y + rh, x, y + rh],
    [x, y + rh, x, y],
  ];
  for (const [x1, y1, x2, y2] of segs) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(8, Math.floor(dist / 18));
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px =
        x1 + (x2 - x1) * t + (noiseObj.noise(t * 18, y1 * 0.1) - 0.5) * jitter;
      const py =
        y1 + (y2 - y1) * t + (noiseObj.noise(x1 * 0.1, t * 18) - 0.5) * jitter;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// 高精度毛笔轨迹样条采样（支持 sharp 折角顿挫控制点）
// ---------------------------------------------------------------------------

function sampleSpline(points, stepPx = 1.5) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) {
    return [
      {
        x: points[0].x,
        y: points[0].y,
        p: points[0].p ?? 1,
        sharp: false,
        t: 0,
      },
    ];
  }
  if (points.length === 2) {
    const [a, b] = points;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(3, Math.ceil(dist / stepPx));
    const nx = dist > 1e-4 ? -(b.y - a.y) / dist : 0;
    const ny = dist > 1e-4 ? (b.x - a.x) / dist : 0;
    // 赋予两点直线极细微的手腕生理弧度，避免死板尺规直线
    const bow = Math.min(2.2, dist * 0.014);
    const out = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const arch = Math.sin(t * Math.PI) * bow;
      out.push({
        x: a.x + (b.x - a.x) * t + nx * arch,
        y: a.y + (b.y - a.y) * t + ny * arch,
        p: (a.p ?? 1) + ((b.p ?? 1) - (a.p ?? 1)) * t,
        sharp: false,
        t,
        totalLen: dist,
      });
    }
    return out;
  }

  const samples = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    // 若拐点声明 sharp: true，则抑制过冲圆滑，保留书法折肩骨力
    const p0 = p1.sharp ? p1 : points[Math.max(0, i - 1)];
    const p3 = p2.sharp ? p2 : points[Math.min(n - 1, i + 2)];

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
      const isCorner = (p1.sharp && t < 0.2) || (p2.sharp && t > 0.8);
      samples.push({
        x,
        y,
        p: pr1 + (pr2 - pr1) * t,
        sharp: isCorner,
      });
    }
  }
  const last = points[n - 1];
  samples.push({
    x: last.x,
    y: last.y,
    p: last.p ?? 1,
    sharp: Boolean(last.sharp),
  });

  // 按真实弧长归一化 t，令长短不等的折线也能拥有均匀自然的起收锋比例
  let cum = 0;
  const dists = [0];
  for (let i = 1; i < samples.length; i++) {
    cum += Math.hypot(
      samples[i].x - samples[i - 1].x,
      samples[i].y - samples[i - 1].y
    );
    dists.push(cum);
  }
  const totalLen = Math.max(1e-4, cum);
  for (let i = 0; i < samples.length; i++) {
    samples[i].t = dists[i] / totalLen;
    samples[i].totalLen = totalLen;
  }
  return samples;
}

/**
 * 纯手书连续变宽丝带毛笔引擎 (Calligraphic Ribbon Brush Engine)
 * - 摒弃模糊圆点堆叠与羽化，呈现锋棱清利、提按悬殊（1:8 动态宽度）的真实毛笔线条
 * - 支持：
 *   taperStart: 'sharp' (露锋斜入) | 'hairline' (游丝牵丝) | 'flat' (连笔直入) | number (藏锋斜顿)
 *   taperEnd:   'needle' (悬针长锋) | 'flick' (挑锋飞芒) | 'yanwei' (燕尾重捺) | 'blunt' (垂露回锋) | 'join' (一笔连绵)
 */
export function drawBrushStroke(ctx, points, brushCfg, noiseObj) {
  const {
    baseWidth = 12,
    inkStyle = "chensha",
    feibai = 0.42,
    taperStart = 0.09,
    taperEnd = "flick",
    seedOffset = 0,
    opacity = 0.96,
  } = brushCfg;

  const samples = sampleSpline(points, 1.45);
  if (samples.length === 0) return;

  const ink = INK_PALETTES[inkStyle] || INK_PALETTES.chensha;
  const { fbm } = noiseObj;

  ctx.save();

  // 单点「点朱 / 挑点」：绘制斜切瓜子书法点（绝非呆板正圆）
  if (samples.length === 1 || (samples[0].totalLen || 0) < 2.2) {
    const pt = samples[0];
    const r = Math.max(1.4, baseWidth * 0.56 * (pt.p ?? 1));
    ctx.translate(pt.x, pt.y);
    ctx.rotate(-0.58);
    ctx.fillStyle = `rgba(${ink.core.join(",")}, ${opacity})`;
    ctx.beginPath();
    ctx.moveTo(-r * 1.25, -r * 0.12);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.88, r * 1.12, -r * 0.16);
    ctx.quadraticCurveTo(r * 0.4, r * 0.86, -r * 1.25, -r * 0.12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(${ink.pool.join(",")}, ${0.34 * opacity})`;
    ctx.beginPath();
    ctx.ellipse(r * 0.15, 0, r * 0.62, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 1. 计算平滑切线、法线、曲率顿挫及斜锋笔肚宽度
  // 模拟右手执羊毫斜切角 (~ -37°)，横细捺肥、撇劲竖挺
  const nibBroadX = Math.cos(0.92);
  const nibBroadY = Math.sin(0.92);

  const count = samples.length;
  const geom = new Array(count);

  for (let i = 0; i < count; i++) {
    const iPrev = Math.max(0, i - 2);
    const iNext = Math.min(count - 1, i + 2);
    let dx = samples[iNext].x - samples[iPrev].x;
    let dy = samples[iNext].y - samples[iPrev].y;
    let len = Math.hypot(dx, dy);
    if (len < 1e-4) {
      dx = 0;
      dy = 1;
      len = 1;
    }
    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;

    // 折笔曲率感应（折钗股顿肩）
    let cornerBoost = 1.0;
    if (i > 3 && i < count - 4) {
      const pA = samples[i - 3];
      const pB = samples[i + 3];
      const a1 = Math.atan2(samples[i].y - pA.y, samples[i].x - pA.x);
      const a2 = Math.atan2(pB.y - samples[i].y, pB.x - samples[i].x);
      let diff = Math.abs(a2 - a1);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff > 0.32) {
        cornerBoost = 1.0 + Math.min(0.42, (diff - 0.32) * 0.36);
      }
    }
    if (samples[i].sharp) cornerBoost = Math.max(cornerBoost, 1.24);

    // 斜锋扁笔效应：顺锋清瘦如刀，铺毫丰腴如燕尾
    const nibCross = Math.abs(tx * nibBroadX + ty * nibBroadY);
    const obliqueMod = 0.76 + 0.38 * nibCross;

    const s = samples[i];
    const env = computeBrushEnvelope(s.t, taperStart, taperEnd);
    // 极细微的手写宣纸毛锋呼吸（幅度收敛，保证轮廓清利不毛糙）
    const microTooth =
      0.92 +
      fbm(s.x * 0.08 + seedOffset, s.y * 0.08 + seedOffset * 0.7, 2) * 0.16;

    const halfW = Math.max(
      0.22,
      baseWidth * 0.48 * s.p * env * cornerBoost * obliqueMod * microTooth
    );

    // 燕尾捺脚非对称下腹沉顿（上沿平直劲挺，下腹铺毫丰满后斜挑出尖）
    let leftW = halfW;
    let rightW = halfW;
    if (taperEnd === "yanwei" && s.t > 0.48) {
      const belly = Math.sin(
        Math.min(1, Math.max(0, (s.t - 0.48) / 0.42)) * Math.PI
      );
      // 右下捺行进时，令下方一侧铺毫鼓出，上方平收成燕尾刀锋
      if (ny > 0) {
        leftW = halfW * (1 + belly * 0.45);
        rightW = halfW * (1 - belly * 0.22);
      } else {
        rightW = halfW * (1 + belly * 0.45);
        leftW = halfW * (1 - belly * 0.22);
      }
    }

    geom[i] = {
      x: s.x,
      y: s.y,
      t: s.t,
      tx,
      ty,
      nx,
      ny,
      halfW,
      leftW,
      rightW,
      cornerBoost,
      speed: len,
    };
  }

  // 2. 构建一气贯通的主体书法丝带多边形路径
  const leftPts = [];
  const rightPts = [];

  for (let i = 0; i < count; i++) {
    const g = geom[i];
    // 细微宣纸纤维齿边 (±0.35px)，令放大时有真纸毛锋而非矢量塑料感
    const edgeJitL =
      (fbm(g.x * 0.22 + seedOffset, g.y * 0.22, 2) - 0.5) *
      Math.min(0.9, g.leftW * 0.14);
    const edgeJitR =
      (fbm(g.x * 0.22 + 19.7, g.y * 0.22 + seedOffset, 2) - 0.5) *
      Math.min(0.9, g.rightW * 0.14);

    leftPts.push({
      x: g.x + g.nx * (g.leftW + edgeJitL),
      y: g.y + g.ny * (g.leftW + edgeJitL),
    });
    rightPts.push({
      x: g.x - g.nx * (g.rightW + edgeJitR),
      y: g.y - g.ny * (g.rightW + edgeJitR),
    });
  }

  // 计算起笔与出锋极尖点
  const g0 = geom[0];
  const gEnd = geom[count - 1];
  const sharpEntry = taperStart === "sharp" || taperStart === "hairline";
  const sharpExit =
    taperEnd === "needle" || taperEnd === "flick" || taperEnd === "yanwei";

  const tipStart = sharpEntry
    ? {
        x: g0.x - g0.tx * Math.min(5.5, baseWidth * 0.36),
        y: g0.y - g0.ty * Math.min(5.5, baseWidth * 0.36),
      }
    : {
        // 藏锋斜切顿头：呈 38° 书法切锋棱角，绝非圆头马克笔
        x: g0.x - g0.tx * g0.halfW * 0.55 + g0.nx * g0.halfW * 0.35,
        y: g0.y - g0.ty * g0.halfW * 0.55 + g0.ny * g0.halfW * 0.35,
      };

  const exitReach =
    taperEnd === "needle"
      ? Math.min(11, baseWidth * 0.72)
      : taperEnd === "yanwei"
      ? Math.min(13, baseWidth * 0.85)
      : sharpExit
      ? Math.min(6.5, baseWidth * 0.45)
      : gEnd.halfW * 0.35;

  const tipEnd = {
    x:
      gEnd.x +
      gEnd.tx * exitReach +
      (taperEnd === "yanwei" ? gEnd.nx * (gEnd.ny < 0 ? 1.8 : -1.8) : 0),
    y:
      gEnd.y +
      gEnd.ty * exitReach -
      (taperEnd === "yanwei" ? Math.min(2.4, baseWidth * 0.16) : 0),
  };

  // 绘制浑然一体的主体毛笔丝带轮廓（告别机械梳齿状分叉，以自然宣纸飞白纹理与边缘副毫丝锋呈现枯笔感）
  const drawFullRibbon = (alphaMul) => {
    ctx.beginPath();
    ctx.moveTo(tipStart.x, tipStart.y);
    for (let i = 0; i < count; i++) {
      ctx.lineTo(leftPts[i].x, leftPts[i].y);
    }
    if (sharpExit) {
      ctx.lineTo(tipEnd.x, tipEnd.y);
    }
    for (let i = count - 1; i >= 0; i--) {
      ctx.lineTo(rightPts[i].x, rightPts[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(${ink.core.join(",")}, ${Math.min(1, opacity * alphaMul)})`;
    ctx.fill();
  };

  drawFullRibbon(0.95);

  // 高速长撇捺与长垂脚尾段的自然副毫丝芒（仅在尾梢侧缘添 1~2 缕极细顺锋游丝，不割裂主笔肚）
  if (feibai > 0.2 && baseWidth >= 9 && (samples[0].totalLen || 0) > 110 && sharpExit) {
    const tailStart = Math.floor(count * 0.66);
    ctx.beginPath();
    for (let i = tailStart; i < count; i++) {
      const g = geom[i];
      const off = g.rightW * 0.92 + 0.7;
      const px = g.x - g.nx * off;
      const py = g.y - g.ny * off;
      if (i === tailStart) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(tipEnd.x, tipEnd.y);
    ctx.strokeStyle = `rgba(${ink.edge.join(",")}, ${0.52 * opacity})`;
    ctx.lineWidth = Math.max(0.7, baseWidth * 0.055);
    ctx.stroke();
  }

  // 3. 书法浓淡积墨心（起笔顿按处、转折折肩处、燕尾重按处墨色自然沉厚，还原图8水飞朱砂浓淡层次）
  ctx.beginPath();
  for (let i = 0; i < count; i += 2) {
    const g = geom[i];
    const isPress =
      (!sharpEntry && g.t < 0.085) ||
      g.cornerBoost > 1.12 ||
      (taperEnd === "yanwei" && g.t > 0.62 && g.t < 0.86) ||
      (taperEnd === "blunt" && g.t > 0.88);
    if (!isPress || g.halfW < 1.3) continue;
    const pr = g.halfW * 0.58;
    ctx.moveTo(g.x + pr, g.y);
    ctx.arc(g.x, g.y, pr, 0, Math.PI * 2);
  }
  ctx.fillStyle = `rgba(${ink.pool.join(",")}, ${0.28 * opacity})`;
  ctx.fill();

  ctx.restore();
}

function computeBrushEnvelope(t, taperStart, taperEnd) {
  let env = 1.0;

  // 1. 起笔锋势
  if (taperStart === "sharp") {
    // 露锋斜切入笔（如三清剑芒点、撇起锋、行草牵丝入笔）
    if (t < 0.11) {
      env *= 0.08 + Math.pow(t / 0.11, 0.68) * 1.04;
    } else if (t < 0.22) {
      env *= 1.12 - ((t - 0.11) / 0.11) * 0.22;
    } else {
      env *= 0.9;
    }
  } else if (taperStart === "hairline") {
    // 游丝极细轻入（如燕尾长捺起首、连绵丝线）
    if (t < 0.22) {
      env *= 0.06 + Math.pow(t / 0.22, 0.85) * 0.86;
    } else {
      env *= 0.92;
    }
  } else if (taperStart === "flat") {
    env *= 0.9;
  } else {
    // 默认：藏锋斜顿入笔，旋即提笔收腰行中锋（形成两头有骨、中段劲挺的铁线弹性）
    const ts = typeof taperStart === "number" ? Math.max(0.06, taperStart) : 0.1;
    if (t < 0.05) {
      env *= 0.26 + (t / 0.05) * 0.96;
    } else if (t < ts + 0.08) {
      const k = (t - 0.05) / (ts + 0.03);
      env *= 1.22 - k * 0.36;
    } else {
      env *= 0.86;
    }
  }

  // 2. 收笔锋势
  if (taperEnd === "yanwei") {
    // 燕尾重捺：轻入 -> 渐按铺毫 -> 捺肚重顿 (1.82x) -> 平挑燕尾尖锋 (0.03x)
    if (t < 0.25) {
      return 0.14 + (t / 0.25) * 0.62;
    }
    if (t < 0.74) {
      const k = (t - 0.25) / 0.49;
      return 0.76 + Math.pow(k, 1.12) * 1.06;
    }
    const k = (t - 0.74) / 0.26;
    return Math.max(0.025, 1.82 * Math.pow(1 - k, 1.18));
  }

  if (taperEnd === "needle") {
    if (t > 0.54) {
      const k = (t - 0.54) / 0.46;
      env *= Math.max(0.025, Math.pow(1 - k, 1.42));
    }
  } else if (taperEnd === "flick") {
    if (t > 0.7) {
      const k = (t - 0.7) / 0.3;
      env *= Math.max(0.035, Math.pow(1 - k, 1.25));
    }
  } else if (taperEnd === "hairline") {
    if (t > 0.78) {
      const k = (t - 0.78) / 0.22;
      env *= Math.max(0.18, 1 - k * 0.78);
    }
  } else if (taperEnd === "blunt") {
    if (t > 0.84 && t <= 0.93) {
      const k = (t - 0.84) / 0.09;
      env *= 1 + Math.sin(k * Math.PI * 0.5) * 0.18;
    } else if (t > 0.93) {
      const k = (t - 0.93) / 0.07;
      env *= Math.max(0.24, 1.18 * (1 - k * 0.76));
    }
  }
  // taperEnd === 'join' 时保持不衰减以无缝衔接下一笔
  return env;
}

// ---------------------------------------------------------------------------
// 像素级字体缺字检测器与书法字形高清锐利渲染（去除模糊羽化，保留锋芒）
// ---------------------------------------------------------------------------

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
  掃: "扫", 喪: "丧", 車: "车", 師: "师", 處: "处", 貼: "贴", 帶: "带", 過: "过",
};

function resolveBrushGlyphAndFont(ch, candidates, fallbackCss) {
  if (Array.isArray(candidates) && candidates.length > 0) {
    const primary = candidates[0];
    if (fontSupportsChar(primary, ch)) {
      return {
        charToDraw: ch,
        fontCss: `"${primary}", "BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"`,
      };
    }
    const simp = TRAD_TO_SIMP_MAP[ch];
    if (simp && simp !== ch && fontSupportsChar(primary, simp)) {
      return {
        charToDraw: simp,
        fontCss: `"${primary}", "BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"`,
      };
    }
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
 * 锐利真迹级书法文字渲染器：
 * - 移除旧版像素扭曲与模糊 shadowBlur，完整保留书法字库原有的游丝牵丝与刀锋圭角
 * - 仅在笔画内部施加自然浓淡积墨与顺丝飞白，令书法字与手绘符胆线条浑然一体
 */
export function drawCalligraphicText(ctx, text, cx, cy, styleCfg, noiseObj) {
  const {
    fontSize = 104,
    fontCss = '"KouzanMouhituFont", "BakudaiLocal", "YujiMaiLocal"',
    fontCandidates = null,
    sealScriptOnly = false,
    inkStyle = "chensha",
    feibai = 0.42,
    scaleX = 1.0,
    scaleY = 1.0,
    rotation = 0,
    opacity = 1.0,
    seedOffset = 0,
  } = styleCfg;

  if (!text) return;

  // 1. 单字道藏秘讳手绘优先
  if (text.length === 1) {
    if (!sealScriptOnly && isAlwaysHandDrawnSecret(text)) {
      drawHandSecretGlyph(ctx, text, cx, cy, styleCfg, noiseObj, drawBrushStroke);
      return;
    }
    if (
      hasHandSecretGlyph(text) &&
      Array.isArray(fontCandidates) &&
      fontCandidates.length > 0 &&
      !fontSupportsChar(fontCandidates[0], text)
    ) {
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

  let renderText = text;
  let activeFontCss = fontCss;
  if (text.length === 1) {
    const resolved = resolveBrushGlyphAndFont(text, fontCandidates, fontCss);
    renderText = resolved.charToDraw;
    activeFontCss = resolved.fontCss;
  }

  const ink = INK_PALETTES[inkStyle] || INK_PALETTES.chensha;
  const pad = Math.ceil(fontSize * 0.42);
  const boxW = Math.ceil(fontSize * 1.55 + pad * 2);
  const boxH = Math.ceil(fontSize * 1.55 + pad * 2);

  const off = document.createElement("canvas");
  off.width = boxW;
  off.height = boxH;
  const octx = off.getContext("2d");

  octx.save();
  octx.translate(boxW / 2, boxH / 2);
  octx.scale(scaleX, scaleY);
  octx.font = `normal ${fontSize}px ${activeFontCss}`;
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  // 锐利主体笔墨（零模糊，锋芒毕现）
  octx.fillStyle = `rgb(${ink.core.join(",")})`;
  octx.fillText(renderText, 0, 0);
  octx.restore();

  // 内部积墨浓淡与极细顺丝飞白（完全不破坏笔画外缘锐度）
  const img = octx.getImageData(0, 0, boxW, boxH);
  const d = img.data;
  const { fbm } = noiseObj;

  for (let y = 0; y < boxH; y++) {
    for (let x = 0; x < boxW; x++) {
      const idx = (y * boxW + x) * 4;
      const a = d[idx + 3];
      if (a < 10) continue;

      // 浓淡墨韵调制：起顿处沉郁如积墨
      const poolN = fbm(x * 0.045 + seedOffset, y * 0.045 + 13.7, 2);
      if (poolN > 0.56) {
        const k = Math.min(1, (poolN - 0.56) * 2.1);
        d[idx] = Math.round(d[idx] * (1 - k) + ink.pool[0] * k);
        d[idx + 1] = Math.round(d[idx + 1] * (1 - k) + ink.pool[1] * k);
        d[idx + 2] = Math.round(d[idx + 2] * (1 - k) + ink.pool[2] * k);
      }

      // 顺笔丝缕飞白（仅在内部像素且 feibai 较高时留出细丝，保持边缘锋利）
      if (feibai > 0.15 && a > 180) {
        const streak = fbm((x + y * 0.35) * 0.34 + seedOffset * 4.1, y * 0.06, 2);
        if (streak < feibai * 0.27) {
          d[idx + 3] = Math.floor(a * (0.24 + streak * 1.4));
        }
      }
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
 * 绘制正统九叠篆朱砂官印（清雅八宝朱膘印泥，轻钤不掩主笔锋芒）
 */
export function drawDaoistSeal(
  ctx,
  cx,
  cy,
  size,
  sealInfo,
  distress,
  noiseObj,
  seedOffset = 0
) {
  if (!sealInfo || !sealInfo.chars || sealInfo.chars.length < 4) return;

  const pad = 16;
  const canvasSize = Math.ceil(size + pad * 2);
  const off = document.createElement("canvas");
  off.width = canvasSize;
  off.height = canvasSize;
  const sctx = off.getContext("2d");

  const pasteColor = "#d9341e";
  sctx.strokeStyle = pasteColor;
  sctx.fillStyle = pasteColor;
  sctx.lineCap = "square";
  sctx.lineJoin = "miter";

  const x0 = pad;
  const y0 = pad;
  const s = size;

  const outerBorder = Math.max(5, s * 0.052);
  sctx.lineWidth = outerBorder;
  sctx.strokeRect(
    x0 + outerBorder / 2,
    y0 + outerBorder / 2,
    s - outerBorder,
    s - outerBorder
  );

  const innerGap = outerBorder + s * 0.025;
  sctx.lineWidth = Math.max(1.8, s * 0.015);
  sctx.strokeRect(x0 + innerGap, y0 + innerGap, s - innerGap * 2, s - innerGap * 2);

  const midX = x0 + s / 2;
  const midY = y0 + s / 2;
  sctx.lineWidth = Math.max(1.4, s * 0.012);
  sctx.beginPath();
  sctx.moveTo(midX, y0 + innerGap);
  sctx.lineTo(midX, y0 + s - innerGap);
  sctx.moveTo(x0 + innerGap, midY);
  sctx.lineTo(x0 + s - innerGap, midY);
  sctx.stroke();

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

      if (coarse < distress * 0.52 || (chip < distress * 0.44 && grain < 0.45)) {
        d[idx + 3] = Math.floor(d[idx + 3] * 0.06);
      } else if (grain < distress * 0.58) {
        d[idx + 3] = Math.floor(d[idx + 3] * (0.38 + grain * 0.48));
      } else {
        d[idx + 3] = Math.floor(d[idx + 3] * 0.82);
      }
    }
  }
  sctx.putImageData(img, 0, 0);

  ctx.save();
  ctx.translate(cx, cy);
  const tilt = ((noiseObj.noise(seedOffset + 3.1, 7.7) - 0.5) * 3.2 * Math.PI) / 180;
  ctx.rotate(tilt);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.52;
  ctx.drawImage(off, -canvasSize / 2, -canvasSize / 2);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 0.16;
  ctx.drawImage(off, -canvasSize / 2, -canvasSize / 2);
  ctx.restore();
}

function drawNineFoldSealCell(ctx, ch, cx, cy, box, idx) {
  ctx.save();
  ctx.translate(cx, cy);

  const half = box * 0.46;
  const lw = Math.max(2.0, box * 0.058);
  ctx.lineWidth = lw;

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

  ctx.scale(0.88, 1.14);
  ctx.font = `normal ${Math.round(
    box * 0.66
  )}px "Chong Xi Small Seal", "YujiBokuLocal", "BakudaiLocal", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ch, 0, idx % 2 === 0 ? 1 : 0);
  ctx.restore();
}
