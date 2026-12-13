// 古法手工纸、多毫束羊毫物理刷痕笔锋引擎与 9574 字全原生笔顺行草挥毫器 (v3.0 真毛笔原生笔画版)

import {
  hasHandSecretGlyph,
  drawHandSecretGlyph,
} from "./secret-glyphs.js?v=10";
import { getNativeHanziStrokes } from "./hanzi-strokes.js?v=10";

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
    // 水飞朱砂：带透明朱膘水韵与深砂积墨（还原图8羊毫蘸朱砂实拍质感）
    core: [192, 34, 20],
    edge: [222, 62, 36],
    pool: [122, 11, 6],
    speck: "rgba(255, 118, 82, 0.25)",
  },
  jixue: {
    core: [144, 22, 17],
    edge: [172, 38, 28],
    pool: [82, 8, 6],
    speck: "rgba(205, 76, 58, 0.22)",
  },
  songyan: {
    // 徽州松烟浓墨：重按乌黑如漆，疾扫枯墨见毫丝（还原图10真迹）
    core: [22, 19, 17],
    edge: [46, 41, 37],
    pool: [5, 4, 3],
    speck: "rgba(85, 78, 70, 0.22)",
  },
  nijin: {
    core: [226, 182, 84],
    edge: [248, 214, 126],
    pool: [176, 130, 38],
    speck: "rgba(255, 244, 192, 0.42)",
  },
};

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

  const baseGrad = ctx.createLinearGradient(0, 0, w * 0.25, h);
  baseGrad.addColorStop(0, `rgb(${pal.top.join(",")})`);
  baseGrad.addColorStop(0.52, `rgb(${pal.mid.join(",")})`);
  baseGrad.addColorStop(1, `rgb(${pal.bot.join(",")})`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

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
        Math.max(0, fbm(x * 0.024 + 90, y * 0.024 + 40, 3) - 0.57) *
        2.0 *
        effAging;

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

  ctx.strokeStyle = pal.fiberDark;
  ctx.lineWidth = 0.6;
  for (let y = 8; y < h; y += 5) {
    ctx.globalAlpha = 0.04 + rand() * 0.05;
    ctx.beginPath();
    ctx.moveTo(0, y + (rand() - 0.5) * 0.7);
    ctx.lineTo(w, y + (rand() - 0.5) * 0.7);
    ctx.stroke();
  }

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

  if (borderFrame) {
    drawWoodblockBorder(ctx, w, h, pal.borderRule, noiseObj);
  }

  ctx.restore();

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
// 高精度毛笔轨迹样条采样（弧长归一化 + 手腕生理微弧）
// ---------------------------------------------------------------------------

function sampleSpline(points, stepPx = 1.35) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) {
    return [
      {
        x: points[0].x,
        y: points[0].y,
        p: points[0].p ?? 1,
        sharp: false,
        t: 0,
        totalLen: 0,
      },
    ];
  }
  if (points.length === 2) {
    const [a, b] = points;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(4, Math.ceil(dist / stepPx));
    const nx = dist > 1e-4 ? -(b.y - a.y) / dist : 0;
    const ny = dist > 1e-4 ? (b.x - a.x) / dist : 0;
    const bow = Math.min(2.6, dist * 0.016);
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
        arc: dist * t,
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
      const isCorner = (p1.sharp && t < 0.22) || (p2.sharp && t > 0.78);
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
    samples[i].arc = dists[i];
    samples[i].totalLen = totalLen;
  }
  return samples;
}

/**
 * 多毫束真实刷痕与毫芒笔锋物理引擎 (Multi-Bristle Physical Goat-Hair Brush)
 * 要求绘制于透明墨层 (inkCtx) 之上，随后叠合至宣纸层：
 * 1. 湿墨主脉随行笔速度与渴墨度自然收窄，不再是死板实心色块；
 * 2. 22~30 束独立弹性羊毫（命毫+副毫+披毫）全程刻画顺锋丝缕刷痕与分叉出锋毫芒；
 * 3. 宣纸纤维高低砂眼以 destination-out 咬穿枯笔边缘与飞白腹区，100% 露出底层真实草斑黄纸肌理；
 * 4. 顿笔起首、折钗股肩部与笔画交叠处自然沉淀重墨/深砂水渍。
 */
export function drawBrushStroke(ctx, points, brushCfg, noiseObj) {
  const {
    baseWidth = 12,
    inkStyle = "chensha",
    feibai = 0.45,
    taperStart = 0.09,
    taperEnd = "flick",
    seedOffset = 0,
    opacity = 0.94,
    canCarvePaperBite = true,
  } = brushCfg;

  const samples = sampleSpline(points, 1.35);
  if (samples.length === 0) return;

  const ink = INK_PALETTES[inkStyle] || INK_PALETTES.chensha;
  const { fbm, noise } = noiseObj;

  ctx.save();

  // 单点「点朱 / 挑点」：带斜锋切角与毛边砂眼的书法瓜子点
  if (samples.length === 1 || (samples[0].totalLen || 0) < 2.2) {
    const pt = samples[0];
    const r = Math.max(1.4, baseWidth * 0.56 * (pt.p ?? 1));
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(-0.62);
    ctx.fillStyle = `rgba(${ink.core.join(",")}, ${opacity * 0.88})`;
    ctx.beginPath();
    ctx.moveTo(-r * 1.35, -r * 0.08);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.92, r * 1.15, -r * 0.14);
    ctx.quadraticCurveTo(r * 0.45, r * 0.88, -r * 1.35, -r * 0.08);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(${ink.pool.join(",")}, ${0.38 * opacity})`;
    ctx.beginPath();
    ctx.ellipse(r * 0.18, 0, r * 0.58, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
    return;
  }

  const totalLen = samples[0].totalLen || 1;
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

    let cornerBoost = 1.0;
    if (i > 3 && i < count - 4) {
      const pA = samples[i - 3];
      const pB = samples[i + 3];
      const a1 = Math.atan2(samples[i].y - pA.y, samples[i].x - pA.x);
      const a2 = Math.atan2(pB.y - samples[i].y, pB.x - samples[i].x);
      let diff = Math.abs(a2 - a1);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff > 0.3) {
        cornerBoost = 1.0 + Math.min(0.45, (diff - 0.3) * 0.4);
      }
    }
    if (samples[i].sharp) cornerBoost = Math.max(cornerBoost, 1.28);

    const nibCross = Math.abs(tx * nibBroadX + ty * nibBroadY);
    const obliqueMod = 0.74 + 0.42 * nibCross;

    const s = samples[i];
    const env = computeBrushEnvelope(s.t, taperStart, taperEnd);

    // 宣纸毛边咬合波动：幅度比旧版更鲜活，呈现毛笔掠过生宣的涩感毛边
    const toothAmp = Math.min(2.2, baseWidth * 0.14) * (0.4 + feibai * 0.9);
    const roughL =
      (fbm(s.x * 0.18 + seedOffset, s.y * 0.18, 2) - 0.5) * toothAmp;
    const roughR =
      (fbm(s.x * 0.18 + 23.4, s.y * 0.18 + seedOffset, 2) - 0.5) * toothAmp;

    const halfW = Math.max(
      0.18,
      baseWidth * 0.48 * s.p * env * cornerBoost * obliqueMod
    );

    let leftW = Math.max(0.15, halfW + roughL);
    let rightW = Math.max(0.15, halfW + roughR);

    if (taperEnd === "yanwei" && s.t > 0.45) {
      const belly = Math.sin(
        Math.min(1, Math.max(0, (s.t - 0.45) / 0.45)) * Math.PI
      );
      if (ny > 0) {
        leftW *= 1 + belly * 0.48;
        rightW *= 1 - belly * 0.22;
      } else {
        rightW *= 1 + belly * 0.48;
        leftW *= 1 - belly * 0.22;
      }
    }

    // 局部渴墨干枯度 dry (0 = 饱满浓湿, 1 = 渴墨飞白见丝)
    const lengthFatigue = Math.min(1, s.arc / 340);
    const tailDry =
      taperEnd === "yanwei" || taperEnd === "needle" || taperEnd === "flick"
        ? Math.max(0, (s.t - 0.35) / 0.65)
        : Math.max(0, (s.t - 0.55) / 0.45);
    const pressWet = cornerBoost > 1.12 || s.t < 0.09 ? -0.25 : 0;
    const dry = Math.max(
      0,
      Math.min(
        0.96,
        feibai * (0.32 + tailDry * 0.68 + lengthFatigue * 0.35) + pressWet
      )
    );

    geom[i] = {
      x: s.x,
      y: s.y,
      t: s.t,
      arc: s.arc,
      tx,
      ty,
      nx,
      ny,
      halfW,
      leftW,
      rightW,
      cornerBoost,
      dry,
    };
  }

  const g0 = geom[0];
  const gEnd = geom[count - 1];
  const sharpEntry = taperStart === "sharp" || taperStart === "hairline";
  const sharpExit =
    taperEnd === "needle" || taperEnd === "flick" || taperEnd === "yanwei";

  // 1. 湿墨融聚内芯（随渴墨度 dry 自动向笔心收拢，令侧缘与尾梢完全交由真实羊毫丝束刻画刷痕！）
  ctx.beginPath();
  const entryTip = sharpEntry
    ? {
        x: g0.x - g0.tx * Math.min(6, baseWidth * 0.42),
        y: g0.y - g0.ty * Math.min(6, baseWidth * 0.42),
      }
    : {
        // 藏锋斜切刀头：模拟毛笔斜按入纸的偏锋顿角
        x: g0.x - g0.tx * g0.halfW * 0.62 + g0.nx * g0.halfW * 0.42,
        y: g0.y - g0.ty * g0.halfW * 0.62 + g0.ny * g0.halfW * 0.42,
      };

  ctx.moveTo(entryTip.x, entryTip.y);
  for (let i = 0; i < count; i++) {
    const g = geom[i];
    const wetShrink = Math.max(0.14, 1 - g.dry * 0.68);
    ctx.lineTo(
      g.x + g.nx * g.leftW * wetShrink,
      g.y + g.ny * g.leftW * wetShrink
    );
  }
  for (let i = count - 1; i >= 0; i--) {
    const g = geom[i];
    const wetShrink = Math.max(0.14, 1 - g.dry * 0.68);
    ctx.lineTo(
      g.x - g.nx * g.rightW * wetShrink,
      g.y - g.ny * g.rightW * wetShrink
    );
  }
  ctx.closePath();
  // 半透明矿物水飞朱砂/水墨基底（交叠处自然加深！）
  ctx.fillStyle = `rgba(${ink.core.join(",")}, ${Math.min(0.92, opacity * 0.8)})`;
  ctx.fill();

  // 2. 多毫束羊毫丝缕刷痕层（28 束主毫、副毫、披毫各自独立连续走线，刻画真实顺丝刷痕与笔尖毫芒！）
  const bristleCount = baseWidth < 5 ? 12 : baseWidth < 10 ? 20 : 28;
  const prng = createPRNG(Math.floor((seedOffset + 1) * 9973));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const maxAllowReach = Math.max(2.0, totalLen * 0.34);
  const exitReachBase = Math.min(
    maxAllowReach,
    taperEnd === "needle"
      ? Math.min(16, baseWidth * 1.05)
      : taperEnd === "yanwei"
      ? Math.min(18, baseWidth * 1.15)
      : sharpExit
      ? Math.min(8.5, baseWidth * 0.6)
      : gEnd.halfW * 0.22
  );

  for (let b = 0; b < bristleCount; b++) {
    // u in [-1.04, +1.04]
    const u = ((b / Math.max(1, bristleCount - 1)) * 2 - 1) * 1.04;
    const absU = Math.abs(u);
    const isCoreHair = absU < 0.34; // 命毫（最长、储墨最足、出锋最尖）
    // 赋予相邻毫束有节奏的储墨差异，令高速掠过时自然分出清晰的连续平行毛笔刷丝沟槽！
    const stripeRhythm = (b % 3 === 1 && !isCoreHair) ? -0.18 : 0.06;
    const hairInkCap =
      (isCoreHair ? 0.94 : 0.46 + (1 - absU) * 0.48) +
      stripeRhythm +
      (prng() - 0.5) * 0.18;
    const hairPhase = prng() * 100;
    const hairThick =
      Math.max(0.55, (baseWidth / bristleCount) * (isCoreHair ? 1.9 : 1.32)) *
      (0.78 + prng() * 0.44);

    const hairAlpha =
      opacity * (isCoreHair ? 0.9 : 0.64 + prng() * 0.26);
    const colorRgb =
      prng() > 0.58 && isCoreHair ? ink.pool.join(",") : ink.core.join(",");
    ctx.strokeStyle = `rgba(${colorRgb}, ${Math.min(0.96, hairAlpha)})`;
    ctx.lineWidth = hairThick;

    ctx.beginPath();
    let drawing = false;

    if (sharpEntry && isCoreHair) {
      const lead =
        (1 - absU * 2.2) * Math.min(totalLen * 0.25, Math.min(5.5, baseWidth * 0.38));
      if (lead > 0.4) {
        ctx.moveTo(g0.x - g0.tx * lead, g0.y - g0.ty * lead);
        drawing = true;
      }
    }

    for (let i = 0; i < count; i++) {
      const g = geom[i];
      // 低频顺滑宣纸起伏（波长约 45~70px），令渴墨副毫拉出修长自然的连续飞白丝路，绝不产生碎斑点！
      const paperWave = noise(g.arc * 0.018 + hairPhase, b * 2.3 + seedOffset);
      const hasInkHere =
        isCoreHair || g.dry * (0.72 + paperWave * 0.62) < hairInkCap;

      if (!hasInkHere) {
        drawing = false;
        continue;
      }

      const splay =
        1 +
        (noise(g.arc * 0.022 + hairPhase, seedOffset) - 0.5) *
          0.14 *
          (1 + g.dry);
      const sideW = u >= 0 ? g.leftW : g.rightW;
      const px = g.x + g.nx * (u * sideW * splay);
      const py = g.y + g.ny * (u * sideW * splay);

      if (!drawing) {
        ctx.moveTo(px, py);
        drawing = true;
      } else {
        ctx.lineTo(px, py);
      }
    }

    if (drawing && sharpExit && absU < 0.65) {
      const reach =
        exitReachBase *
        Math.pow(1 - absU / 0.68, 1.4) *
        (0.8 + prng() * 0.36);
      const yanweiLift =
        taperEnd === "yanwei" ? -Math.min(2.8, baseWidth * 0.18) : 0;
      const spreadTip = u * Math.min(1.3, baseWidth * 0.075);
      ctx.lineTo(
        gEnd.x + gEnd.tx * reach + gEnd.nx * spreadTip,
        gEnd.y + gEnd.ty * reach + gEnd.ny * spreadTip + yanweiLift
      );
    }

    ctx.stroke();
  }

  // 3. 连续顺丝枯笔飞白刷槽（在透明墨层上沿高速腹尾拉出修长纤细的连续毛笔分毫丝槽，彻底取代碎圆点，100% 透出真实黄纸底纹！）
  if (canCarvePaperBite && feibai > 0.14 && baseWidth >= 7.5 && totalLen > 42) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    const grooveTracks = [-0.66, -0.34, 0.28, 0.62, 0.82];
    for (let tr = 0; tr < grooveTracks.length; tr++) {
      const uTrack = grooveTracks[tr];
      const trackPhase = seedOffset * 3.1 + tr * 19.7;
      ctx.lineWidth = Math.max(0.65, Math.min(1.65, baseWidth * 0.068));
      ctx.strokeStyle = `rgba(0, 0, 0, ${Math.min(0.86, 0.38 + feibai * 0.52)})`;
      ctx.beginPath();
      let active = false;
      for (let i = Math.floor(count * 0.24); i < count; i++) {
        const g = geom[i];
        const wave = fbm(g.arc * 0.016 + trackPhase, tr * 7.1, 2);
        const carveHere = g.dry > 0.26 && wave < g.dry * 0.72;
        if (!carveHere || g.halfW < 2.6) {
          active = false;
          continue;
        }
        const sideW = uTrack >= 0 ? g.leftW : g.rightW;
        const gx = g.x + g.nx * (uTrack * sideW * 0.9);
        const gy = g.y + g.ny * (uTrack * sideW * 0.9);
        if (!active) {
          ctx.moveTo(gx, gy);
          active = true;
        } else {
          ctx.lineTo(gx, gy);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. 起笔斜顿、折钗股肩部与燕尾重按处的水渍积墨（赋予水飞朱砂/浓墨立体深浅韵味）
  ctx.beginPath();
  for (let i = 0; i < count; i += 2) {
    const g = geom[i];
    const isPress =
      (!sharpEntry && g.t < 0.09) ||
      g.cornerBoost > 1.13 ||
      (taperEnd === "yanwei" && g.t > 0.58 && g.t < 0.85) ||
      (taperEnd === "blunt" && g.t > 0.86);
    if (!isPress || g.halfW < 1.3) continue;
    const pr = g.halfW * 0.54;
    ctx.moveTo(g.x + pr, g.y);
    ctx.arc(g.x, g.y, pr, 0, Math.PI * 2);
  }
  ctx.fillStyle = `rgba(${ink.pool.join(",")}, ${0.34 * opacity})`;
  ctx.fill();

  ctx.restore();
}

function computeBrushEnvelope(t, taperStart, taperEnd) {
  let env = 1.0;

  if (taperStart === "sharp") {
    if (t < 0.12) {
      env *= 0.06 + Math.pow(t / 0.12, 0.65) * 1.08;
    } else if (t < 0.24) {
      env *= 1.14 - ((t - 0.12) / 0.12) * 0.26;
    } else {
      env *= 0.88;
    }
  } else if (taperStart === "hairline") {
    if (t < 0.24) {
      env *= 0.05 + Math.pow(t / 0.24, 0.85) * 0.87;
    } else {
      env *= 0.92;
    }
  } else if (taperStart === "flat") {
    env *= 0.9;
  } else {
    const ts = typeof taperStart === "number" ? Math.max(0.06, taperStart) : 0.1;
    if (t < 0.05) {
      env *= 0.24 + (t / 0.05) * 1.02;
    } else if (t < ts + 0.09) {
      const k = (t - 0.05) / (ts + 0.04);
      env *= 1.26 - k * 0.42;
    } else {
      env *= 0.84;
    }
  }

  if (taperEnd === "yanwei") {
    if (t < 0.24) {
      return 0.12 + (t / 0.24) * 0.64;
    }
    if (t < 0.73) {
      const k = (t - 0.24) / 0.49;
      return 0.76 + Math.pow(k, 1.15) * 1.14;
    }
    const k = (t - 0.73) / 0.27;
    return Math.max(0.02, 1.9 * Math.pow(1 - k, 1.22));
  }

  if (taperEnd === "needle") {
    if (t > 0.5) {
      const k = (t - 0.5) / 0.5;
      env *= Math.max(0.02, Math.pow(1 - k, 1.45));
    }
  } else if (taperEnd === "flick") {
    if (t > 0.68) {
      const k = (t - 0.68) / 0.32;
      env *= Math.max(0.03, Math.pow(1 - k, 1.28));
    }
  } else if (taperEnd === "hairline") {
    if (t > 0.76) {
      const k = (t - 0.76) / 0.24;
      env *= Math.max(0.16, 1 - k * 0.8);
    }
  } else if (taperEnd === "blunt") {
    if (t > 0.84 && t <= 0.93) {
      const k = (t - 0.84) / 0.09;
      env *= 1 + Math.sin(k * Math.PI * 0.5) * 0.2;
    } else if (t > 0.93) {
      const k = (t - 0.93) / 0.07;
      env *= Math.max(0.22, 1.2 * (1 - k * 0.78));
    }
  }
  return env;
}

// ---------------------------------------------------------------------------
// 全原生毛笔笔顺行草手书挥毫引擎（彻底废除印刷感 .ttf 贴字！）
// ---------------------------------------------------------------------------

// 根据用户所选书风映射原生手书笔意参数（狂草 / 道门行草 / 枯笔宿墨 / 苍劲行楷 / 金石篆意）
function getCalligraphicScriptProfile(fontKey, sealScriptOnly) {
  if (sealScriptOnly || fontKey === "chongxi-seal") {
    return {
      slant: 0.0,
      lean: 0.0,
      mergeDist: 0.0,
      silkDist: 0.0,
      feibaiMul: 0.95,
      widthMul: 0.82,
      scaleX: 0.86,
      scaleY: 1.12,
      cursiveRound: 0.0,
      isSeal: true,
    };
  }
  if (fontKey === "kouzan-sousyo" || fontKey === "liu-jian") {
    // 狂草急书符法：强烈抗肩攧侧、相邻短笔一气连环、游丝牵丝飞动、枯笔刷痕浓烈
    return {
      slant: -0.145,
      lean: -0.075,
      mergeDist: 0.29,
      silkDist: 0.44,
      feibaiMul: 1.32,
      widthMul: 1.04,
      scaleX: 0.96,
      scaleY: 1.02,
      cursiveRound: 0.42,
      isSeal: false,
    };
  }
  if (fontKey === "aoyagi") {
    // 枯笔宿墨古观手书：重飞白刷丝、行草流转
    return {
      slant: -0.115,
      lean: -0.05,
      mergeDist: 0.23,
      silkDist: 0.36,
      feibaiMul: 1.55,
      widthMul: 0.96,
      scaleX: 0.96,
      scaleY: 1.0,
      cursiveRound: 0.28,
      isSeal: false,
    };
  }
  if (
    fontKey === "bakudai" ||
    fontKey === "slide-qiuhong" ||
    fontKey === "xuandong" ||
    fontKey === "yuji-boku"
  ) {
    // 苍劲重墨行楷：骨力雄强、折肩分明、点画映带
    return {
      slant: -0.085,
      lean: -0.03,
      mergeDist: 0.15,
      silkDist: 0.26,
      feibaiMul: 1.05,
      widthMul: 1.12,
      scaleX: 1.0,
      scaleY: 0.98,
      cursiveRound: 0.12,
      isSeal: false,
    };
  }
  // 默认：正统道门手抄符书行草（kouzan-gyosho / zhi-mang / yuji-mai / slide-xiaxing）
  return {
    slant: -0.115,
    lean: -0.055,
    mergeDist: 0.22,
    silkDist: 0.35,
    feibaiMul: 1.18,
    widthMul: 1.0,
    scaleX: 0.97,
    scaleY: 1.0,
    cursiveRound: 0.26,
    isSeal: false,
  };
}

/**
 * 将单个汉字的原生笔顺骨架实时转化为带有行草抗肩、连笔盘环、游丝牵丝、悬针燕尾与羊毫刷痕的真迹手书！
 */
function drawNativeCalligraphicChar(ctx, ch, cx, cy, styleCfg, noiseObj) {
  const rawStrokes = getNativeHanziStrokes(ch);
  if (!rawStrokes || rawStrokes.length === 0) return false;

  const {
    fontSize = 96,
    fontKey = "kouzan-gyosho",
    sealScriptOnly = false,
    inkStyle = "chensha",
    feibai = 0.45,
    scaleX = 1.0,
    scaleY = 1.0,
    rotation = 0,
    opacity = 0.96,
    seedOffset = 0,
  } = styleCfg;

  const prof = getCalligraphicScriptProfile(fontKey, sealScriptOnly);
  const prng = createPRNG(
    (ch.codePointAt(0) * 2654435761 + Math.floor(seedOffset * 131)) >>> 0
  );

  const sCount = rawStrokes.length;
  // 丰润饱满的中锋羊毫字骨：与符身外廓使用同一支羊毫挥写，繁笔字适度提毫入细，简笔字丰厚苍劲！
  const densityScale = Math.min(1.18, Math.max(0.62, 1.54 / Math.pow(sCount, 0.25)));
  const baseStrokeW = Math.max(
    2.2,
    fontSize * 0.104 * densityScale * prof.widthMul
  );

  // 1. 对每一笔施加手写行草姿态变换（抗肩上仰、攧侧斜势、手腕随机微变）
  const charTilt = rotation + (prng() - 0.5) * 0.055;
  const sx = fontSize * 0.98 * scaleX * prof.scaleX;
  const sy = fontSize * 0.98 * scaleY * prof.scaleY;

  const transformed = rawStrokes.map((pts) => {
    const out = pts.map(([nx, ny]) => {
      // 行书抗肩（右高左低）+ 纵势微倾 + 细微手腕弹性缩放
      const tx = nx + ny * prof.lean;
      const ty = ny + nx * prof.slant;
      return [tx, ty];
    });
    // 草书/行草柔化折角：令生硬直角化为顺畅手腕兜转圆弧
    if (prof.cursiveRound > 0.15 && out.length >= 3) {
      const smoothed = [out[0]];
      for (let i = 1; i < out.length - 1; i++) {
        const w = prof.cursiveRound * 0.5;
        smoothed.push([
          out[i][0] * (1 - w) + (out[i - 1][0] + out[i + 1][0]) * 0.5 * w,
          out[i][1] * (1 - w) + (out[i - 1][1] + out[i + 1][1]) * 0.5 * w,
        ]);
      }
      smoothed.push(out[out.length - 1]);
      return smoothed;
    }
    return out;
  });

  // 2. 行草连笔合流器：将相邻短横、连点、口框在书写惯性下自然一笔连写！
  const groups = [];
  let curGroup = [transformed[0]];
  for (let i = 1; i < transformed.length; i++) {
    const prev = curGroup[curGroup.length - 1];
    const curr = transformed[i];
    const pEnd = prev[prev.length - 1];
    const cStart = curr[0];
    const jump = Math.hypot(cStart[0] - pEnd[0], cStart[1] - pEnd[1]);
    const prevLen = computeNormLen(prev);
    const currLen = computeNormLen(curr);

    // 短横连写（如「三」「王」「言」「真」「日」）、连点串写（如「氵」「灬」「雨」）且最多三笔一连保持字骨清晰
    if (
      !prof.isSeal &&
      curGroup.length < 3 &&
      jump < prof.mergeDist &&
      prevLen < 0.42 &&
      currLen < 0.46
    ) {
      curGroup.push(curr);
    } else {
      groups.push(curGroup);
      curGroup = [curr];
    }
  }
  groups.push(curGroup);

  ctx.save();
  ctx.translate(cx, cy);
  if (charTilt) ctx.rotate(charTilt);

  // 3. 逐组识别书法笔法（点、横、悬针竖、撇、燕尾捺、折钗股钩）并挥毫绘制！
  for (let gIdx = 0; gIdx < groups.length; gIdx++) {
    const grp = groups[gIdx];
    const isLastGroup = gIdx >= groups.length - 2;
    const strokeProgress = gIdx / Math.max(1, groups.length - 1);
    // 笔内蘸墨渐枯：越到字末越容易带出自然枯笔飞白刷痕
    const localFeibai = Math.min(
      0.95,
      feibai * prof.feibaiMul * (0.78 + strokeProgress * 0.48)
    );

    if (grp.length > 1) {
      // 多笔行草连绵一笔挥就（中间转折处轻提飞掠，起收处沉着顿挫）
      const mergedPts = [];
      for (let k = 0; k < grp.length; k++) {
        const sub = grp[k];
        for (let m = 0; m < sub.length; m++) {
          const [nx, ny] = sub[m];
          const isTurn = (m === 0 && k > 0) || (m === sub.length - 1 && k < grp.length - 1);
          mergedPts.push({
            x: nx * sx,
            y: ny * sy,
            p: isTurn ? 0.62 : 0.96 + (m === 0 ? 0.12 : 0),
            sharp: false,
          });
        }
        // 在两笔过渡间插入手腕回环控制点，令连笔呈圆润草书兜环而非僵硬折线
        if (k < grp.length - 1) {
          const a = sub[sub.length - 1];
          const b = grp[k + 1][0];
          mergedPts.push({
            x: ((a[0] + b[0]) * 0.5 - 0.025) * sx,
            y: ((a[1] + b[1]) * 0.5 + 0.015) * sy,
            p: 0.46,
            sharp: false,
          });
        }
      }

      drawBrushStroke(
        ctx,
        mergedPts,
        {
          baseWidth: baseStrokeW * 0.94,
          inkStyle,
          feibai: localFeibai,
          taperStart: gIdx === 0 ? 0.08 : "sharp",
          taperEnd: "flick",
          seedOffset: seedOffset + gIdx * 6.7,
          opacity,
        },
        noiseObj
      );
    } else {
      // 单笔精准赋锋
      const st = grp[0];
      const classified = classifyAndShapeSingleStroke(
        st,
        sx,
        sy,
        isLastGroup,
        prof,
        prng
      );

      drawBrushStroke(
        ctx,
        classified.points,
        {
          baseWidth: baseStrokeW * classified.widthMul,
          inkStyle,
          feibai: localFeibai * classified.feibaiMul,
          taperStart: classified.taperStart,
          taperEnd: classified.taperEnd,
          seedOffset: seedOffset + gIdx * 7.3,
          opacity,
        },
        noiseObj
      );
    }

    // 4. 笔断意连「游丝牵丝」：若本组收笔与下一组起笔呼应，轻轻挑出一缕细若游丝的干枯牵丝！
    if (!prof.isSeal && gIdx < groups.length - 1 && fontSize >= 34) {
      const curLast = grp[grp.length - 1];
      const pEnd = curLast[curLast.length - 1];
      const nStart = groups[gIdx + 1][0][0];
      const dist = Math.hypot(nStart[0] - pEnd[0], nStart[1] - pEnd[1]);
      if (dist > 0.05 && dist < prof.silkDist && prng() < 0.68) {
        const midX = (pEnd[0] + nStart[0]) * 0.5 + (prng() - 0.5) * 0.03;
        const midY = (pEnd[1] + nStart[1]) * 0.5 - 0.02;
        drawBrushStroke(
          ctx,
          [
            { x: pEnd[0] * sx, y: pEnd[1] * sy, p: 0.85 },
            { x: midX * sx, y: midY * sy, p: 0.55 },
            { x: nStart[0] * sx, y: nStart[1] * sy, p: 0.7 },
          ],
          {
            baseWidth: Math.max(1.1, baseStrokeW * 0.24),
            inkStyle,
            feibai: Math.min(0.95, localFeibai * 1.25),
            taperStart: "hairline",
            taperEnd: "hairline",
            seedOffset: seedOffset + gIdx * 13.1 + 3.3,
            opacity: opacity * 0.68,
            canCarvePaperBite: false,
          },
          noiseObj
        );
      }
    }
  }

  ctx.restore();
  return true;
}

function computeNormLen(pts) {
  let d = 0;
  for (let i = 1; i < pts.length; i++) {
    d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return d;
}

function classifyAndShapeSingleStroke(normPts, sx, sy, isLastGroup, prof, prng) {
  const n = normPts.length;
  const first = normPts[0];
  const last = normPts[n - 1];
  const dx = last[0] - first[0];
  const dy = last[1] - first[1];
  const len = computeNormLen(normPts);

  // 检测内部最大折角（识别横折、竖折、横折钩）
  let maxTurn = 0;
  let turnIdx = -1;
  for (let i = 1; i < n - 1; i++) {
    const a1 = Math.atan2(
      normPts[i][1] - normPts[i - 1][1],
      normPts[i][0] - normPts[i - 1][0]
    );
    const a2 = Math.atan2(
      normPts[i + 1][1] - normPts[i][1],
      normPts[i + 1][0] - normPts[i][0]
    );
    let diff = Math.abs(a2 - a1);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff > maxTurn) {
      maxTurn = diff;
      turnIdx = i;
    }
  }

  if (prof.isSeal) {
    return {
      points: normPts.map(([x, y]) => ({ x: x * sx, y: y * sy, p: 0.96 })),
      widthMul: 0.92,
      feibaiMul: 1.0,
      taperStart: 0.06,
      taperEnd: "blunt",
    };
  }

  // 1. 短点 (丶)
  if (len < 0.2) {
    return {
      points: normPts.map(([x, y], i) => ({
        x: x * sx,
        y: y * sy,
        p: i === n - 1 ? 1.18 : 0.85,
      })),
      widthMul: 1.14,
      feibaiMul: 0.85,
      taperStart: "sharp",
      taperEnd: "flick",
    };
  }

  // 2. 折笔 / 折钩（横折、竖折、横折弯钩）
  if (maxTurn > 0.82 && turnIdx > 0) {
    const endSegDx = last[0] - normPts[n - 2][0];
    const endSegDy = last[1] - normPts[n - 2][1];
    const hasEndHook = endSegDy < -0.02 || endSegDx < -0.04;
    const pts = normPts.map(([x, y], i) => {
      // 折钗股：折角处微向外耸肩重顿
      const bump = i === turnIdx ? 0.016 : 0;
      return {
        x: (x + bump) * sx,
        y: (y - bump * 0.6) * sy,
        p: i === turnIdx ? 1.28 : i === n - 1 && hasEndHook ? 0.35 : 0.95,
        sharp: i === turnIdx && prof.cursiveRound < 0.32,
      };
    });
    return {
      points: pts,
      widthMul: 1.02,
      feibaiMul: 1.05,
      taperStart: "sharp",
      taperEnd: hasEndHook ? "needle" : "flick",
    };
  }

  // 3. 燕尾长捺 (㇏)：右下斜掠且无急折 -> 轻入重按平挑出燕尾锋芒！
  if (dx > 0.15 && dy > 0.12 && maxTurn < 0.72) {
    const pts = normPts.map(([x, y], i) => ({
      x: x * sx,
      y: y * sy,
      p: 0.75 + (i / Math.max(1, n - 1)) * 0.45,
    }));
    // 延伸出潇洒水平燕尾挑锋
    pts.push({
      x: (last[0] + 0.065) * sx,
      y: (last[1] + 0.008) * sy,
      p: 0.35,
    });
    return {
      points: pts,
      widthMul: 1.24,
      feibaiMul: 1.28,
      taperStart: "hairline",
      taperEnd: "yanwei",
    };
  }

  // 4. 刀锋长撇 (丿)：左下疾掠 -> 顿头起笔、加速掠出飞白毫芒尖！
  if (dx < -0.1 && dy > 0.1) {
    const pts = normPts.map(([x, y], i) => ({
      x: x * sx,
      y: y * sy,
      p: i === 0 ? 1.2 : Math.max(0.24, 1.08 - (i / Math.max(1, n - 1)) * 0.82),
    }));
    pts.push({
      x: (last[0] - 0.045) * sx,
      y: (last[1] + 0.032) * sy,
      p: 0.16,
    });
    return {
      points: pts,
      widthMul: 1.08,
      feibaiMul: 1.25,
      taperStart: 0.07,
      taperEnd: "needle",
    };
  }

  // 5. 中锋竖画 (丨)：末笔长竖拔出凌厉悬针，其余作垂露或带钩
  if (Math.abs(dx) < 0.09 && dy > 0.2) {
    const isXuanzhen = isLastGroup && dy > 0.32 && prng() < 0.82;
    const pts = normPts.map(([x, y], i) => ({
      x: x * sx,
      y: y * sy,
      p: i === 0 ? 1.24 : isXuanzhen ? Math.max(0.18, 1.06 - (i / (n - 1)) * 0.85) : 0.95,
    }));
    if (isXuanzhen) {
      pts.push({
        x: last[0] * sx,
        y: (last[1] + 0.075) * sy,
        p: 0.12,
      });
    }
    return {
      points: pts,
      widthMul: 1.12,
      feibaiMul: isXuanzhen ? 1.22 : 0.95,
      taperStart: 0.06,
      taperEnd: isXuanzhen ? "needle" : "blunt",
    };
  }

  // 6. 抗肩横画 (一) 或提画
  if (dx > 0.14 && Math.abs(dy) < 0.14) {
    const isTi = dy < -0.045;
    const pts = normPts.map(([x, y], i) => ({
      x: x * sx,
      y: y * sy,
      p: i === 0 ? 1.14 : i === n - 1 && !isTi ? 1.18 : 0.86,
    }));
    return {
      points: pts,
      widthMul: 0.92,
      feibaiMul: 1.02,
      taperStart: "sharp",
      taperEnd: isTi ? "needle" : "blunt",
    };
  }

  // 其他弧弯笔
  return {
    points: normPts.map(([x, y]) => ({ x: x * sx, y: y * sy, p: 0.96 })),
    widthMul: 1.0,
    feibaiMul: 1.0,
    taperStart: "sharp",
    taperEnd: "flick",
  };
}

export function clearGlyphSupportCache() {}
export function fontSupportsChar() {
  return true;
}

/**
 * 符书文字总渲染入口：
 * 1. 道门生僻古讳字 -> 调用专修纯手书秘讳笔迹库；
 * 2. 所有常规繁简汉字（9,574字） -> 100% 调用原生笔顺行草挥毫引擎，由多毫束毛笔一笔一画实时写出真实笔锋与刷痕！
 * 3. 仅在用户主动上传自定义外部 .ttf 字体文件（fontKey === 'custom-daoist'）或超生僻扩展字时回退字体轮廓。
 */
export function drawCalligraphicText(ctx, text, cx, cy, styleCfg, noiseObj) {
  if (!text) return;

  const {
    fontSize = 96,
    fontKey = "kouzan-gyosho",
    fontCss = '"KouzanMouhituFont", "BakudaiLocal", serif',
    sealScriptOnly = false,
    inkStyle = "chensha",
    feibai = 0.45,
    scaleX = 1.0,
    scaleY = 1.0,
    rotation = 0,
    opacity = 0.96,
    seedOffset = 0,
  } = styleCfg;

  // 若用户未强制指定外部上传字体，全部走原生多毫束毛笔一笔一画挥毫！
  if (text.length === 1 && fontKey !== "custom-daoist") {
    if (hasHandSecretGlyph(text)) {
      const adjustedCfg = sealScriptOnly
        ? { ...styleCfg, fontSize: fontSize * 0.9, feibai: feibai * 0.35 }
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
              ? { ...bcfg, baseWidth: bcfg.baseWidth * 0.65, taperEnd: "blunt" }
              : bcfg,
            n
          )
      );
      return;
    }

    if (drawNativeCalligraphicChar(ctx, text, cx, cy, styleCfg, noiseObj)) {
      return;
    }
  }

  // 兜底：仅当用户手动上传外部自定义 .ttf 字库或遇到极罕见扩展区字符时使用
  const ink = INK_PALETTES[inkStyle] || INK_PALETTES.chensha;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate(rotation);
  ctx.scale(scaleX, scaleY);
  ctx.font = `normal ${fontSize}px ${fontCss}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = `rgb(${ink.core.join(",")})`;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * 绘制正统九叠篆朱砂官印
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
  const tilt =
    ((noiseObj.noise(seedOffset + 3.1, 7.7) - 0.5) * 3.2 * Math.PI) / 180;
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
