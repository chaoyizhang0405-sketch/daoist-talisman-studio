// 正统道家六段式符箓排布与笔顺生成引擎（升级版：支持 12 款精校毛笔/古篆字库与 6 种道藏符腹格局）

import { ANATOMY_EXPLANATIONS } from "./presets.js?v=5";
import {
  drawBrushStroke,
  drawCalligraphicText,
  drawDaoistSeal,
} from "./brush-engine.js?v=5";

// 每款字体均配置同气韵纯毛笔回退链（彻底移除宋体/黑体，确保繁简与生僻字 100% 保持真迹毛笔神韵）
export const FONT_REGISTRY = {
  "kouzan-gyosho": {
    label: "衡山毛笔行书（1.3万繁简大字库·正统苍劲）",
    candidates: ["KouzanMouhituFont", "BakudaiLocal", "YujiMaiLocal"],
    sealOnly: false,
  },
  bakudai: {
    label: "莫大毛笔浓墨体（2.4万繁简全字库·浑厚饱满）",
    candidates: ["BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"],
    sealOnly: false,
  },
  "kouzan-sousyo": {
    label: "衡山毛笔草书（1.3万繁简大字库·雷法狂草）",
    candidates: ["KouzanBrushFontSousyo", "Liu Jian Mao Cao", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  aoyagi: {
    label: "青柳疏石毛笔（枯笔飞白宿墨·古观手书风）",
    candidates: ["aoyagisosekifont", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  "yuji-mai": {
    label: "佑字舞毛笔体（正体软毫行楷·灵动飘逸）",
    candidates: ["YujiMaiLocal", "Yuji Mai", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
  "yuji-boku": {
    label: "佑字朴古碑体（金石摩崖笔意·古拙凝重）",
    candidates: ["YujiBokuLocal", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
  "chongxi-seal": {
    label: "崇羲说文小篆（1.1万字《说文》古篆·上清天书风）",
    candidates: ["Chong Xi Small Seal", "YujiBokuLocal", "BakudaiLocal"],
    sealOnly: true,
  },
  "slide-qiuhong": {
    label: "演示秋鸿豪楷（本地毛笔重楷·镇宅榜书风）",
    candidates: ["SlideqiuhongLocal", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
  "slide-xiaxing": {
    label: "演示夏行楷（本地潇洒行楷·祈福流畅风）",
    candidates: ["SlidexiaxingLocal", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  xuandong: {
    label: "玄冬毛笔大楷（本地端严榜楷·文昌庄重风）",
    candidates: ["XuandongLocal", "Ma Shan Zheng", "BakudaiLocal"],
    sealOnly: false,
  },
  "zhi-mang": {
    label: "钟齐志莽行书（连绵游丝行草）",
    candidates: ["Zhi Mang Xing", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  "liu-jian": {
    label: "流江毛草体（剑锋凌厉狂草）",
    candidates: ["Liu Jian Mao Cao", "KouzanBrushFontSousyo", "BakudaiLocal"],
    sealOnly: false,
  },
  "daoist-sigi": {
    label: "道源符体·雨君鬼臣（本地内置·现代符篆创意体）",
    candidates: ["DaoistSigiLocal", "BakudaiLocal"],
    sealOnly: false,
  },
  "custom-daoist": {
    label: "自定义载入本地字体",
    candidates: ["CustomDaoistFont", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
};

// 两侧护法暗咒与符脚祝咒专用狼毫小楷字库链（清劲端谨、笔画分明）
const SMALL_BRUSH_CANDIDATES = [
  "YujiMaiLocal",
  "SlideyouranLocal",
  "BakudaiLocal",
  "KouzanMouhituFont",
];

/**
 * 构建整张灵符的全部有序绘制指令
 */
export function composeTalismanOps(w, h, state, noiseObj) {
  const ops = [];
  const cx = w / 2; // 380
  const bw = state.brushWeight || 1.0;
  const fontEntry = FONT_REGISTRY[state.fontFamily] || FONT_REGISTRY["kouzan-gyosho"];
  const mainCandidates = fontEntry.candidates;
  const mainCss = mainCandidates.map((f) => `"${f}"`).join(", ");
  let seedCounter = 1;

  const pushStroke = (points, width, opts = {}) => {
    ops.push({
      kind: "stroke",
      points,
      cfg: {
        baseWidth: width * bw,
        inkStyle: state.inkStyle,
        feibai: opts.feibai ?? state.feibai,
        taperStart: opts.taperStart ?? 0.1,
        taperEnd: opts.taperEnd ?? "flick",
        opacity: opts.opacity ?? 0.96,
        seedOffset: (seedCounter++ * 7.13) % 100,
      },
    });
  };

  const pushGlyph = (text, x, y, fontSize, opts = {}) => {
    const cands = opts.fontCandidates || mainCandidates;
    ops.push({
      kind: "glyph",
      text,
      x,
      y,
      cfg: {
        fontSize,
        fontCandidates: cands,
        fontCss: cands.map((f) => `"${f}"`).join(", ") || mainCss,
        sealScriptOnly: opts.sealScriptOnly ?? fontEntry.sealOnly,
        inkStyle: state.inkStyle,
        feibai: opts.feibai ?? state.feibai * 0.82,
        scaleX: opts.scaleX ?? 1.0,
        scaleY: opts.scaleY ?? 1.0,
        rotation: opts.rotation ?? 0,
        opacity: opts.opacity ?? 1.0,
        seedOffset: (seedCounter++ * 11.3) % 100,
      },
    });
  };

  // 零、朱丝栏双廊蝇头小楷：道历干支年款 & 信人斋沐奉请题记
  if (state.enableColophon) {
    buildRitualColophons(w, state, pushStroke, pushGlyph);
  }

  // 一、符头 · 祖炁发端
  buildFuTou(cx, state.fuTou, pushStroke);

  // 二、敕令 · 宣谕法旨
  buildChiLing(cx, state.chiLing, pushStroke, pushGlyph);

  // 三、符腹 · 六大道藏章法格局 + 护翼星罡
  buildFuFu(w, cx, state, noiseObj, pushStroke, pushGlyph);

  // 四、符胆 · 七种灵窍锁钥
  buildFuDan(cx, 1230, state.fuDan, pushStroke, pushGlyph);

  // 五、符脚与结煞祝咒
  buildFuJiaoAndIncantation(cx, state, pushStroke, pushGlyph);

  // 六、亲手点朱手绘笔画层
  if (Array.isArray(state.handStrokes)) {
    for (const hs of state.handStrokes) {
      if (hs.points && hs.points.length > 0) {
        pushStroke(hs.points, hs.size || 10, {
          taperEnd: "flick",
          feibai: state.feibai * 0.7,
        });
      }
    }
  }

  // 七、道经师宝九叠篆朱砂法印
  const sealData = ANATOMY_EXPLANATIONS.seal[state.sealType];
  if (state.sealType !== "none" && sealData && sealData.chars.length === 4) {
    const seals = getResolvedSeals(w, h, state);
    for (let i = 0; i < seals.length; i++) {
      const sl = seals[i];
      ops.push({
        kind: "seal",
        x: sl.x,
        y: sl.y,
        size: sl.size,
        sealData,
        distress: state.sealDistress,
        seedOffset: i * 37.9 + 5.2,
      });
    }
  }

  return ops;
}

export function getResolvedSeals(w, h, state) {
  const cx = w / 2;
  const overrides = state.sealOffsets || {};
  if (state.sealType === "none") return [];

  if (state.sealMode === "dual") {
    return [
      { id: "top", x: overrides.top?.x ?? cx, y: overrides.top?.y ?? 362, size: 186 },
      { id: "bottom", x: overrides.bottom?.x ?? cx, y: overrides.bottom?.y ?? 1495, size: 204 },
    ];
  }
  if (state.sealMode === "center") {
    return [
      { id: "center", x: overrides.center?.x ?? cx, y: overrides.center?.y ?? 815, size: 236 },
    ];
  }
  return [
    { id: "bottom", x: overrides.bottom?.x ?? cx, y: overrides.bottom?.y ?? 1485, size: 222 },
  ];
}

export function executeRenderOp(ctx, op, noiseObj) {
  if (op.kind === "stroke") {
    drawBrushStroke(ctx, op.points, op.cfg, noiseObj);
  } else if (op.kind === "glyph") {
    drawCalligraphicText(ctx, op.text, op.x, op.y, op.cfg, noiseObj);
  } else if (op.kind === "seal") {
    drawDaoistSeal(ctx, op.x, op.y, op.size, op.sealData, op.distress, noiseObj, op.seedOffset);
  }
}

// ---------------------------------------------------------------------------
// 一、符头七式
// ---------------------------------------------------------------------------

function buildFuTou(cx, type, pushStroke) {
  const drawThreeHooks = (baseY, spread = 96, scale = 1.0) => {
    pushStroke(
      [
        { x: cx - 22 * scale, y: baseY - 26 * scale, p: 1.15 },
        { x: cx - 6 * scale, y: baseY + 26 * scale, p: 1.22 },
        { x: cx + 26 * scale, y: baseY - 12 * scale, p: 0.9 },
        { x: cx + 48 * scale, y: baseY - 46 * scale, p: 0.35 },
      ],
      16.5 * scale,
      { taperEnd: "needle" }
    );
    const lx = cx - spread;
    pushStroke(
      [
        { x: lx - 22 * scale, y: baseY - 12 * scale, p: 1.1 },
        { x: lx - 4 * scale, y: baseY + 34 * scale, p: 1.18 },
        { x: lx + 26 * scale, y: baseY, p: 0.88 },
        { x: lx + 44 * scale, y: baseY - 32 * scale, p: 0.35 },
      ],
      15.5 * scale,
      { taperEnd: "needle" }
    );
    const rx = cx + spread;
    pushStroke(
      [
        { x: rx - 20 * scale, y: baseY - 12 * scale, p: 1.1 },
        { x: rx - 2 * scale, y: baseY + 34 * scale, p: 1.18 },
        { x: rx + 28 * scale, y: baseY - 2 * scale, p: 0.88 },
        { x: rx + 48 * scale, y: baseY - 34 * scale, p: 0.35 },
      ],
      15.5 * scale,
      { taperEnd: "needle" }
    );
  };

  if (type === "santai") {
    const tiers = [
      [cx - 115, 114, cx - 62, 102],
      [cx - 24, 100, cx + 32, 110],
      [cx + 68, 102, cx + 118, 116],
    ];
    for (const [x1, y1, x2, y2] of tiers) {
      pushStroke([{ x: x1, y: y1, p: 1.15 }], 14);
      pushStroke([{ x: x2, y: y2, p: 1.15 }], 14);
      pushStroke([{ x: x1, y: y1, p: 0.8 }, { x: x2, y: y2, p: 0.8 }], 6.5, { taperEnd: "blunt" });
    }
    drawThreeHooks(184, 92, 0.96);
  } else if (type === "riyue") {
    drawThreeHooks(158, 86, 0.95);
    pushStroke(makeCirclePts(cx - 192, 178, 30, 18), 9.5, { taperEnd: "flick" });
    pushStroke([{ x: cx - 192, y: 178, p: 1.2 }], 12);
    pushStroke(makeCirclePts(cx + 192, 178, 30, 18), 9.5, { taperEnd: "flick" });
    pushStroke(
      [{ x: cx + 184, y: 158, p: 0.8 }, { x: cx + 200, y: 178, p: 1.0 }, { x: cx + 184, y: 198, p: 0.7 }],
      7.5,
      { taperEnd: "needle" }
    );
  } else if (type === "shenxiao") {
    pushStroke([{ x: cx - 148, y: 118, p: 1.15 }, { x: cx, y: 108, p: 1.0 }, { x: cx + 148, y: 116, p: 1.2 }], 15, { taperEnd: "blunt" });
    pushStroke(
      [{ x: cx - 165, y: 146, p: 1.1 }, { x: cx - 172, y: 212, p: 1.0 }, { x: cx - 138, y: 224, p: 0.9 }, { x: cx - 125, y: 194, p: 0.5 }],
      13,
      { taperEnd: "needle" }
    );
    pushStroke(
      [
        { x: cx - 165, y: 148, p: 1.0 },
        { x: cx, y: 136, p: 1.05 },
        { x: cx + 168, y: 146, p: 1.2 },
        { x: cx + 172, y: 214, p: 1.05 },
        { x: cx + 136, y: 226, p: 0.9 },
        { x: cx + 124, y: 194, p: 0.45 },
      ],
      13.5,
      { taperEnd: "needle" }
    );
    pushStroke([{ x: cx, y: 114, p: 1.15 }, { x: cx, y: 242, p: 0.95 }], 13, { taperEnd: "flick" });
    for (const [dx, dy] of [[-78, 172], [-68, 206], [72, 172], [82, 206]]) {
      pushStroke([{ x: cx + dx - 12, y: dy - 6, p: 1.0 }, { x: cx + dx + 14, y: dy + 8, p: 0.6 }], 10, { taperEnd: "needle" });
    }
  } else if (type === "baogai") {
    pushStroke(makeCirclePts(cx, 114, 15, 14), 9.5);
    pushStroke(
      [
        { x: cx - 180, y: 196, p: 0.6 },
        { x: cx - 145, y: 150, p: 1.15 },
        { x: cx, y: 132, p: 1.2 },
        { x: cx + 145, y: 150, p: 1.15 },
        { x: cx + 182, y: 198, p: 0.5 },
      ],
      16,
      { taperEnd: "needle" }
    );
    drawThreeHooks(192, 80, 0.84);
  } else if (type === "dixing") {
    // 紫微帝星七政头：北极帝星圆轮 + 七曜连弧拱照三勾
    pushStroke(makeCirclePts(cx, 114, 20, 16), 10);
    pushStroke([{ x: cx, y: 114, p: 1.25 }], 12);
    const arcStars = [];
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + ((i + 0.5) / 7) * Math.PI;
      const sx = cx + Math.cos(a) * 145;
      const sy = 162 + Math.sin(a) * 56;
      arcStars.push({ x: sx, y: sy, p: 0.85 });
      pushStroke([{ x: sx, y: sy, p: 1.2 }], 12.5);
    }
    pushStroke(arcStars, 5.2, { opacity: 0.78, taperEnd: "blunt" });
    drawThreeHooks(184, 86, 0.9);
  } else if (type === "beidi") {
    // 北帝镇鬼山字剑戟头：三峰耸峙如剑林镇鬼
    pushStroke([{ x: cx, y: 92, p: 1.3 }, { x: cx, y: 204, p: 1.05 }], 17, { taperEnd: "blunt" });
    pushStroke(
      [
        { x: cx - 118, y: 126, p: 1.2 },
        { x: cx - 108, y: 204, p: 1.15 },
        { x: cx, y: 198, p: 1.1 },
        { x: cx + 108, y: 204, p: 1.15 },
        { x: cx + 118, y: 122, p: 0.5 },
      ],
      14.5,
      { taperEnd: "needle" }
    );
    // 两侧雷火斜锋
    pushStroke([{ x: cx - 166, y: 146, p: 1.1 }, { x: cx - 134, y: 204, p: 0.55 }], 12, { taperEnd: "needle" });
    pushStroke([{ x: cx + 166, y: 146, p: 1.1 }, { x: cx + 134, y: 204, p: 0.55 }], 12, { taperEnd: "needle" });
  } else {
    drawThreeHooks(162, 98, 1.05);
  }

  // 一气横贯天桥弧
  pushStroke(
    [
      { x: cx - 156, y: 244, p: 0.9 },
      { x: cx - 60, y: 226, p: 1.1 },
      { x: cx + 70, y: 226, p: 1.1 },
      { x: cx + 158, y: 246, p: 1.15 },
      { x: cx + 126, y: 274, p: 0.5 },
    ],
    13.5,
    { taperEnd: "needle" }
  );
}

// ---------------------------------------------------------------------------
// 二、敕令宣谕六式
// ---------------------------------------------------------------------------

function buildChiLing(cx, type, pushStroke, pushGlyph) {
  const map = {
    chiling: ["勅", "令"],
    leiling: ["雷", "令"],
    shengchi: ["聖", "勅"],
    fazhi: ["法", "旨"],
    jinzhang: ["金", "章"],
    tianshu: ["天", "書"],
  };
  const [c1, c2] = map[type] || map.chiling;

  pushStroke(
    [
      { x: cx, y: 230, p: 0.95 },
      { x: cx - 95, y: 282, p: 1.05 },
      { x: cx - 118, y: 356, p: 1.1 },
      { x: cx - 78, y: 432, p: 0.95 },
      { x: cx, y: 462, p: 1.1 },
    ],
    11.5,
    { taperEnd: "flick" }
  );

  pushGlyph(c1, cx - 4, 308, 108, { scaleX: 1.08, scaleY: 0.94 });
  pushGlyph(c2, cx + 2, 404, 112, { scaleX: 1.12, scaleY: 0.96 });

  pushStroke(
    [
      { x: cx + 68, y: 272, p: 1.05 },
      { x: cx + 122, y: 334, p: 1.15 },
      { x: cx + 108, y: 418, p: 1.0 },
      { x: cx + 38, y: 458, p: 0.9 },
      { x: cx, y: 484, p: 0.6 },
    ],
    12,
    { taperEnd: "needle" }
  );
}

// ---------------------------------------------------------------------------
// 三、符腹六大道藏章法格局 + 护翼星罡
// ---------------------------------------------------------------------------

function buildFuFu(w, cx, state, noiseObj, pushStroke, pushGlyph) {
  const topY = 485;
  const botY = 1100;
  const spanH = botY - topY;
  const isTwin = state.bodyMode === "twinpillar";
  const isFuxing = state.bodyMode === "fuxing";

  // 1. 步罡北斗七星图（双柱或聚形大复文模式时微向外移，令复文大字廓舒展无碍）
  if (state.dipper) {
    const baseDx = isTwin || isFuxing ? 204 : 168;
    const dipperStars = [
      { x: cx + baseDx - 6, y: topY + 95 },
      { x: cx + baseDx + 24, y: topY + 162 },
      { x: cx + baseDx + 14, y: topY + 236 },
      { x: cx + baseDx - 16, y: topY + 298 },
      { x: cx + baseDx, y: topY + 378 },
      { x: cx + baseDx + 26, y: topY + 452 },
      { x: cx + baseDx - 10, y: topY + 528 },
    ];
    pushStroke(dipperStars.map((s) => ({ x: s.x, y: s.y, p: 0.85 })), 5.2, { opacity: 0.8, taperEnd: "blunt" });
    pushStroke(
      [{ x: dipperStars[3].x, y: dipperStars[3].y, p: 0.75 }, { x: dipperStars[0].x, y: dipperStars[0].y, p: 0.75 }],
      4.4,
      { opacity: 0.65, taperEnd: "blunt" }
    );
    for (const st of dipperStars) {
      pushStroke([{ x: st.x, y: st.y, p: 1.2 }], 12.8);
    }
  }

  // 2. 古法回文雷篆耳
  if (state.thunderSpiral) {
    const rx = isTwin || isFuxing ? cx - 206 : cx - 174;
    for (const ty of [topY + 155, topY + 325, topY + 495]) {
      pushStroke(makeSquareThunderPts(rx, ty, isTwin || isFuxing ? 22 : 27), 6.5, { opacity: 0.85, taperEnd: "blunt" });
    }
  }

  // 3. 两侧狼毫小楷护法暗咒对仗
  if (state.sideCouplet) {
    const smallCands = state.fontFamily === "custom-daoist" ? FONT_REGISTRY["custom-daoist"].candidates : SMALL_BRUSH_CANDIDATES;
    const leftChars = Array.from((state.leftWing || "").trim()).slice(0, 8);
    const rightChars = Array.from((state.rightWing || "").trim()).slice(0, 8);
    const renderWing = (chars, wx) => {
      if (!chars.length) return;
      const step = Math.min(72, 470 / Math.max(1, chars.length));
      const startY = topY + 115;
      for (let i = 0; i < chars.length; i++) {
        pushGlyph(chars[i], wx, startY + i * step, 42, {
          fontCandidates: smallCands,
          sealScriptOnly: false,
          scaleX: 0.94,
          feibai: state.feibai * 0.42,
        });
      }
    };
    renderWing(leftChars, 96);
    renderWing(rightChars, w - 96);
  }

  // 4. 九叠云篆盘绕气脉（作为气场底脉贯穿；聚形复文、罗城阵图与纯榜书大字式自动避让以保字面清朗）
  if (
    state.cloudCoils &&
    state.bodyMode !== "fuxing" &&
    state.bodyMode !== "mandalawheel" &&
    state.bodyMode !== "calligraphy"
  ) {
    const loops = 5;
    const coilPts = [];
    for (let i = 0; i <= loops * 16; i++) {
      const t = i / (loops * 16);
      const ang = t * Math.PI * 2 * loops;
      const ampX = (isTwin ? 132 : 94) + Math.sin(t * Math.PI) * 26;
      coilPts.push({
        x: cx + Math.sin(ang) * ampX,
        y: topY + 38 + t * (spanH - 64) - Math.cos(ang) * 18,
        p: 0.72 + Math.sin(ang * 0.5) * 0.22,
      });
    }
    pushStroke(coilPts, 7.8, {
      opacity: state.bodyMode === "purecloud" ? 0.92 : 0.55,
      taperEnd: "flick",
    });
  }

  // 5. 七大符腹章法主体分支
  const rawChars = Array.from((state.mainText || "鎮宅光明").trim()).slice(0, 12);

  if (state.bodyMode === "fuxing") {
    buildFuxingCompositeBody(cx, topY, botY, rawChars, pushStroke, pushGlyph);
  } else if (state.bodyMode === "coilingdragon") {
    buildCoilingDragonBody(cx, topY, botY, rawChars, pushStroke, pushGlyph);
  } else if (state.bodyMode === "twinpillar") {
    buildTwinPillarBody(cx, topY, botY, rawChars, pushStroke, pushGlyph);
  } else if (state.bodyMode === "mandalawheel") {
    buildMandalaWheelBody(cx, topY, botY, rawChars, state, pushStroke, pushGlyph);
  } else if (state.bodyMode === "purecloud") {
    pushRainCanopy(cx, topY, pushStroke);
    buildPureLingbaoCloudScript(cx, topY + 55, botY - 25, rawChars, noiseObj, pushStroke);
  } else if (state.bodyMode === "calligraphy") {
    const chars = rawChars.slice(0, 8);
    const count = Math.max(1, chars.length);
    const step = Math.min(142, (spanH - 36) / count);
    const fSize = Math.min(138, Math.max(66, step * 0.95));
    const startY = topY + (spanH - (count - 1) * step) / 2;
    for (let i = 0; i < count; i++) {
      pushGlyph(chars[i], cx, startY + i * step, fSize, { scaleX: 1.06, scaleY: 1.02 });
    }
  } else {
    // 默认：雨渐耳云篆合文式
    pushRainCanopy(cx, topY, pushStroke);
    pushStroke(
      [{ x: cx, y: topY + 4, p: 1.1 }, { x: cx - 4, y: (topY + botY) * 0.5, p: 0.92 }, { x: cx, y: botY + 16, p: 1.05 }],
      10.5,
      { opacity: 0.72, taperEnd: "blunt" }
    );
    const chars = rawChars.slice(0, 8);
    const count = Math.max(1, chars.length);
    const usableH = spanH - 86;
    const step = Math.min(132, usableH / count);
    const fSize = Math.min(122, Math.max(64, step * 0.95));
    const startY = topY + 68 + (usableH - (count - 1) * step) / 2;

    for (let i = 0; i < count; i++) {
      const cy = startY + i * step;
      pushGlyph(chars[i], cx, cy, fSize, { scaleX: 1.14, scaleY: 0.94 });
      if (i < count - 1) {
        const midY = cy + step * 0.5;
        const dir = i % 2 === 0 ? 1 : -1;
        pushStroke(
          [
            { x: cx - 76 * dir, y: midY - 12, p: 0.85 },
            { x: cx, y: midY + 8, p: 1.05 },
            { x: cx + 84 * dir, y: midY - 10, p: 0.95 },
            { x: cx + 56 * dir, y: midY + 24, p: 0.45 },
          ],
          9.2,
          { taperEnd: "needle" }
        );
      }
    }
  }
}

function pushRainCanopy(cx, topY, pushStroke) {
  pushStroke([{ x: cx - 136, y: topY + 12, p: 1.05 }, { x: cx, y: topY, p: 1.12 }, { x: cx + 138, y: topY + 12, p: 1.15 }], 13.5, { taperEnd: "blunt" });
  pushStroke(makeSpiralPts(cx - 128, topY + 52, 34, 8, 1.65, true), 9.5, { taperEnd: "needle" });
  pushStroke(makeSpiralPts(cx + 128, topY + 52, 34, 8, 1.65, false), 9.5, { taperEnd: "needle" });
}

// 朱丝栏上廊蝇头小楷题款：右侧题道历岁次干支年款，左侧题受符信人斋沐奉请名号
function buildRitualColophons(w, state, pushStroke, pushGlyph) {
  const smallCands =
    state.fontFamily === "custom-daoist"
      ? FONT_REGISTRY["custom-daoist"].candidates
      : ["SlideyouranLocal", "YujiMaiLocal", "BakudaiLocal", "KouzanMouhituFont"];

  const drawMarginLine = (str, colX) => {
    const chars = Array.from((str || "").trim()).slice(0, 16);
    if (!chars.length) return;

    // 顶端起首朱砂小圆印记
    pushStroke([{ x: colX, y: 84, p: 1.0 }], 7.2, { opacity: 0.72 });

    const maxSpan = 356;
    const step = Math.min(24.5, maxSpan / Math.max(1, chars.length));
    const startY = 104;
    for (let i = 0; i < chars.length; i++) {
      pushGlyph(chars[i], colX, startY + i * step, 22, {
        fontCandidates: smallCands,
        sealScriptOnly: false,
        scaleX: 0.94,
        feibai: state.feibai * 0.3,
        opacity: 0.84,
      });
    }
  };

  if (state.dateColophonText) {
    drawMarginLine(state.dateColophonText, w - 80);
  }
  if (state.devoteeColophonText) {
    drawMarginLine(state.devoteeColophonText, 80);
  }
}

/**
 * 道藏聚形复文造字器（「拆字入廓 · 一字藏万法」）
 * 将整句祈愿词拆解重构，统摄于同一尊巨型「古法雨字宝盖 + 左三玄流云抱肋 + 右渐耳悬针天柱 + 下鬼脚盘龙烈火托」大复文讳字之中
 */
function buildFuxingCompositeBody(cx, topY, botY, rawChars, pushStroke, pushGlyph) {
  const chars = rawChars.length > 0 ? rawChars.slice(0, 8) : ["鎮", "宅", "光", "明"];

  // 1. 巨型「雨字头」冠顶宝盖 (y: 492 .. 608)
  pushStroke(
    [{ x: cx - 118, y: topY + 10, p: 1.15 }, { x: cx, y: topY + 2, p: 1.08 }, { x: cx + 122, y: topY + 8, p: 1.2 }],
    15,
    { taperEnd: "blunt" }
  );
  // 左宝盖垂钩
  pushStroke(
    [
      { x: cx - 146, y: topY + 38, p: 1.12 },
      { x: cx - 152, y: topY + 118, p: 1.1 },
      { x: cx - 118, y: topY + 94, p: 0.45 },
    ],
    13.5,
    { taperEnd: "needle" }
  );
  // 横折大宝盖钩
  pushStroke(
    [
      { x: cx - 144, y: topY + 40, p: 1.0 },
      { x: cx + 4, y: topY + 28, p: 1.05 },
      { x: cx + 148, y: topY + 38, p: 1.24 },
      { x: cx + 152, y: topY + 120, p: 1.1 },
      { x: cx + 118, y: topY + 92, p: 0.45 },
    ],
    14.5,
    { taperEnd: "needle" }
  );
  // 中枢贯顶雷柱
  pushStroke(
    [{ x: cx - 4, y: topY + 6, p: 1.18 }, { x: cx - 4, y: topY + 136, p: 0.92 }],
    12.5,
    { taperEnd: "flick" }
  );
  // 雨下四点化风云雷电飞勾
  for (const [dx, dy] of [[-78, 66], [-70, 98], [70, 66], [78, 98]]) {
    pushStroke(
      [{ x: cx + dx - 14, y: topY + dy - 5, p: 1.05 }, { x: cx + dx + 14, y: topY + dy + 8, p: 0.55 }],
      9.5,
      { taperEnd: "needle" }
    );
  }

  // 2. 左廓：「氵/三玄」行草流云护肋 (x ~ cx - 138 .. cx - 104, y: 618 .. 995)
  pushStroke(
    [{ x: cx - 142, y: 642, p: 1.08 }, { x: cx - 114, y: 668, p: 0.72 }],
    10.5,
    { taperEnd: "flick" }
  );
  pushStroke(
    [{ x: cx - 146, y: 748, p: 1.08 }, { x: cx - 116, y: 774, p: 0.72 }],
    10.5,
    { taperEnd: "flick" }
  );
  // 左下长挑提锋与内护弧柱
  pushStroke(
    [
      { x: cx - 144, y: 942, p: 1.2 },
      { x: cx - 132, y: 974, p: 1.12 },
      { x: cx - 102, y: 868, p: 0.38 },
    ],
    11.5,
    { taperEnd: "needle" }
  );
  pushStroke(
    [
      { x: cx - 104, y: 618, p: 1.05 },
      { x: cx - 110, y: 810, p: 0.96 },
      { x: cx - 98, y: 1005, p: 1.05 },
    ],
    9.5,
    { taperEnd: "blunt" }
  );

  // 3. 右廓：古法「渐耳」悬针镇煞天柱 (x ~ cx + 92 .. cx + 144, y: 614 .. 1068)
  pushStroke(
    [{ x: cx + 82, y: 622, p: 1.1 }, { x: cx + 148, y: 614, p: 1.18 }],
    12,
    { taperEnd: "blunt" }
  );
  pushStroke(
    [{ x: cx + 94, y: 622, p: 1.02 }, { x: cx + 94, y: 946, p: 0.98 }],
    9.5,
    { taperEnd: "blunt" }
  );
  pushStroke([{ x: cx + 95, y: 724, p: 0.95 }, { x: cx + 130, y: 718, p: 0.95 }], 8.2, { taperEnd: "blunt" });
  pushStroke([{ x: cx + 95, y: 826, p: 0.95 }, { x: cx + 130, y: 820, p: 0.95 }], 8.2, { taperEnd: "blunt" });
  pushStroke([{ x: cx + 80, y: 954, p: 1.14 }, { x: cx + 144, y: 932, p: 0.84 }], 10.5, { taperEnd: "flick" });
  // 右耳外柱悬针直贯
  pushStroke(
    [{ x: cx + 132, y: 616, p: 1.22 }, { x: cx + 132, y: 1042, p: 0.28 }],
    13.5,
    { taperEnd: "needle" }
  );

  // 4. 中宫真文叠字嵌合核 (coreCx = cx - 8, y: 626 .. 996, 宽约 172px, 高约 370px)
  const coreCx = cx - 8;
  const coreCy = 812;
  const n = chars.length;

  if (n === 1) {
    pushStroke(makeCirclePts(coreCx, coreCy, 78, 24), 8.5, { opacity: 0.72 });
    pushGlyph(chars[0], coreCx, coreCy + 4, 146, { scaleX: 1.02, scaleY: 1.15 });
  } else if (n === 2) {
    // 上下偏旁合文结构
    pushStroke([{ x: coreCx - 76, y: coreCy, p: 1.0 }, { x: coreCx + 76, y: coreCy - 4, p: 1.0 }], 8.2, { opacity: 0.72, taperEnd: "blunt" });
    pushGlyph(chars[0], coreCx, coreCy - 92, 122, { scaleX: 1.1, scaleY: 0.85 });
    pushGlyph(chars[1], coreCx, coreCy + 94, 122, { scaleX: 1.1, scaleY: 0.85 });
  } else if (n === 3) {
    // 品字三叠合文结构（一字冠上，双字并立于下）
    pushStroke([{ x: coreCx - 78, y: coreCy - 12, p: 1.0 }, { x: coreCx + 78, y: coreCy - 16, p: 1.0 }], 8, { opacity: 0.72, taperEnd: "blunt" });
    pushStroke([{ x: coreCx, y: coreCy - 12, p: 1.0 }, { x: coreCx, y: coreCy + 165, p: 0.9 }], 7.5, { opacity: 0.68, taperEnd: "blunt" });
    pushGlyph(chars[0], coreCx, coreCy - 98, 114, { scaleX: 1.14, scaleY: 0.82 });
    pushGlyph(chars[1], coreCx + 43, coreCy + 86, 88, { scaleX: 0.8, scaleY: 1.04 });
    pushGlyph(chars[2], coreCx - 43, coreCy + 86, 88, { scaleX: 0.8, scaleY: 1.04 });
  } else if (n === 4) {
    // 经典「田字四象合文大讳」（右上 -> 右下 -> 左上 -> 左下 嵌于十字金格内）
    pushStroke([{ x: coreCx, y: 636, p: 1.0 }, { x: coreCx, y: 988, p: 0.95 }], 7.5, { opacity: 0.68, taperEnd: "blunt" });
    pushStroke([{ x: coreCx - 82, y: coreCy, p: 1.0 }, { x: coreCx + 82, y: coreCy - 3, p: 1.0 }], 7.5, { opacity: 0.68, taperEnd: "blunt" });
    pushStroke([{ x: coreCx, y: coreCy, p: 1.25 }], 12.5);

    const qPos = [
      [coreCx + 43, coreCy - 90], // 右上：第1字
      [coreCx + 43, coreCy + 92], // 右下：第2字
      [coreCx - 43, coreCy - 90], // 左上：第3字
      [coreCx - 43, coreCy + 92], // 左下：第4字
    ];
    for (let i = 0; i < 4; i++) {
      pushGlyph(chars[i], qPos[i][0], qPos[i][1], 88, { scaleX: 0.82, scaleY: 0.96 });
    }
  } else {
    // 5~8 字：六合/八门双列密篆合文
    const half = Math.ceil(n / 2);
    const rightArr = chars.slice(0, half);
    const leftArr = chars.slice(half);
    pushStroke([{ x: coreCx, y: 634, p: 1.0 }, { x: coreCx, y: 990, p: 0.95 }], 7.2, { opacity: 0.66, taperEnd: "blunt" });

    const drawSubCol = (arr, subX) => {
      const rows = arr.length;
      const stepY = 336 / Math.max(1, rows);
      const fs = Math.min(76, stepY * 0.9);
      const sy = 644 + stepY * 0.5;
      for (let r = 0; r < rows; r++) {
        pushGlyph(arr[r], subX, sy + r * stepY, fs, { scaleX: 0.8, scaleY: 0.9 });
      }
    };
    drawSubCol(rightArr, coreCx + 43);
    drawSubCol(leftArr, coreCx - 43);
  }

  // 5. 下承：古法「鬼脚」长弯钩包托全字 + 四点纯阳烈火底 (y: 1002 .. 1102)
  pushStroke(
    [
      { x: cx - 102, y: 998, p: 1.08 },
      { x: cx - 84, y: 1062, p: 1.15 },
      { x: cx + 10, y: 1074, p: 1.18 },
      { x: cx + 124, y: 1064, p: 1.2 },
      { x: cx + 150, y: 1012, p: 0.38 },
    ],
    13.5,
    { taperEnd: "needle" }
  );
  // 托底四点烈火（灬）
  for (const [fx, dir] of [[-86, -8], [-28, 6], [28, 6], [86, 12]]) {
    pushStroke(
      [
        { x: cx + fx, y: 1084, p: 1.05 },
        { x: cx + fx + dir, y: 1104, p: 1.15 },
      ],
      9.8,
      { taperEnd: "flick" }
    );
  }
}

// 神霄盘龙聚雷式：九曲电灼盘龙脊 + 五雷号令连环雷鼓 + 错落雷书真言
function buildCoilingDragonBody(cx, topY, botY, rawChars, pushStroke, pushGlyph) {
  const spanH = botY - topY;
  // 1. 顶部神霄雷火电芒劈下
  pushStroke(
    [
      { x: cx, y: topY - 4, p: 1.2 },
      { x: cx - 68, y: topY + 62, p: 1.1 },
      { x: cx + 76, y: topY + 118, p: 1.15 },
      { x: cx - 72, y: topY + 246, p: 1.1 },
      { x: cx + 72, y: topY + 372, p: 1.12 },
      { x: cx - 58, y: topY + 492, p: 1.05 },
      { x: cx, y: botY + 14, p: 0.95 },
    ],
    12,
    { opacity: 0.78, taperEnd: "needle" }
  );

  // 2. 左右对称「五雷连环号令鼓」(圆鼓内点雷珠)
  const drums = [
    [cx - 118, topY + 125],
    [cx + 118, topY + 195],
    [cx - 118, topY + 315],
    [cx + 118, topY + 415],
  ];
  for (const [dx, dy] of drums) {
    pushStroke(makeCirclePts(dx, dy, 23, 16), 8.5);
    pushStroke([{ x: dx, y: dy, p: 1.25 }], 12);
  }

  // 3. 顺应盘龙摆动势排布雷法讳字
  const chars = rawChars.slice(0, 6);
  const count = Math.max(1, chars.length);
  const step = Math.min(130, (spanH - 60) / count);
  const fSize = Math.min(122, Math.max(70, step * 0.96));
  const startY = topY + 46 + (spanH - 60 - (count - 1) * step) / 2;

  for (let i = 0; i < count; i++) {
    const sway = (i % 2 === 0 ? -1 : 1) * 18;
    const rot = (i % 2 === 0 ? -0.045 : 0.045);
    pushGlyph(chars[i], cx + sway, startY + i * step, fSize, {
      scaleX: 1.12,
      rotation: rot,
    });
  }
}

// 上清双轨玉字佩符式：双柱联珠并列 + 天桥华盖 + 同心如意双环结
function buildTwinPillarBody(cx, topY, botY, rawChars, pushStroke, pushGlyph) {
  const spanH = botY - topY;
  // 若用户输入 4 字，自动扩配吉祥副联成双轨 8 字；若 >= 6 字则右左对分（传统先右后左）
  let padded = [...rawChars];
  if (padded.length <= 4) {
    const auspicious = ["萬", "神", "護", "佑"];
    while (padded.length < 8) {
      padded.push(auspicious[padded.length - rawChars.length] || "吉");
    }
  }
  const half = Math.ceil(padded.length / 2);
  const rightCol = padded.slice(0, half);
  const leftCol = padded.slice(half);

  const colOffset = 74;

  // 顶部双轨天桥连珠冠
  pushStroke(
    [
      { x: cx - 138, y: topY + 36, p: 0.85 },
      { x: cx - 74, y: topY + 8, p: 1.12 },
      { x: cx, y: topY + 28, p: 1.05 },
      { x: cx + 74, y: topY + 8, p: 1.12 },
      { x: cx + 138, y: topY + 36, p: 0.85 },
    ],
    12,
    { taperEnd: "flick" }
  );

  // 中轴联珠灵索 + 同心双环瑞结
  pushStroke([{ x: cx, y: topY + 18, p: 1.0 }, { x: cx, y: botY - 12, p: 0.9 }], 7.5, { opacity: 0.68, taperEnd: "blunt" });
  for (const knotY of [topY + spanH * 0.34, topY + spanH * 0.68]) {
    pushStroke(makeCirclePts(cx - 14, knotY, 20, 16), 7.2, { opacity: 0.82 });
    pushStroke(makeCirclePts(cx + 14, knotY, 20, 16), 7.2, { opacity: 0.82 });
  }

  const drawPillar = (arr, px) => {
    if (!arr.length) return;
    const usable = spanH - 110;
    const step = Math.min(118, usable / arr.length);
    const fSize = Math.min(92, Math.max(58, step * 0.88));
    const startY = topY + 74 + (usable - (arr.length - 1) * step) / 2;
    for (let i = 0; i < arr.length; i++) {
      pushGlyph(arr[i], px, startY + i * step, fSize, { scaleX: 1.02 });
    }
  };

  drawPillar(rightCol, cx + colOffset);
  drawPillar(leftCol, cx - colOffset);

  // 底部双轨合气承托弧
  pushStroke(
    [
      { x: cx - 132, y: botY - 22, p: 0.85 },
      { x: cx, y: botY + 8, p: 1.15 },
      { x: cx + 132, y: botY - 22, p: 0.85 },
    ],
    11.5,
    { taperEnd: "flick" }
  );
}

// 紫微罗城八卦中宫式：中宫绘制罗天八门星盘大阵，真言上下拱卫
function buildMandalaWheelBody(cx, topY, botY, rawChars, state, pushStroke, pushGlyph) {
  const wheelY = (topY + botY) / 2 + 6; // ~798
  const outerR = 118;
  const innerR = 64;

  // 1. 罗天双层星盘圆郭 + 八门辐辏线
  pushStroke(makeCirclePts(cx, wheelY, outerR, 32), 10.5);
  pushStroke(makeCirclePts(cx, wheelY, innerR, 24), 8.2);

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    pushStroke(
      [
        { x: cx + Math.cos(a) * innerR, y: wheelY + Math.sin(a) * innerR, p: 0.95 },
        { x: cx + Math.cos(a) * outerR, y: wheelY + Math.sin(a) * outerR, p: 0.95 },
      ],
      6.2,
      { taperEnd: "blunt" }
    );
    // 外圈八门星宿珠点
    const starA = a + Math.PI / 8;
    pushStroke(
      [{ x: cx + Math.cos(starA) * (outerR + 18), y: wheelY + Math.sin(starA) * (outerR + 18), p: 1.15 }],
      11
    );
    // 轮格内点缀先天卦画符号
    const midR = (innerR + outerR) * 0.5;
    const tx = Math.cos(starA);
    const ty = Math.sin(starA);
    const px = -ty;
    const py = tx;
    pushStroke(
      [
        { x: cx + tx * midR - px * 14, y: wheelY + ty * midR - py * 14, p: 0.9 },
        { x: cx + tx * midR + px * 14, y: wheelY + ty * midR + py * 14, p: 0.9 },
      ],
      5.5,
      { taperEnd: "blunt" }
    );
  }

  // 2. 分配真文：首尾护持上下，核心一字坐镇星盘中宫！
  const chars = rawChars.slice(0, 6);
  if (chars.length === 1) {
    pushGlyph(chars[0], cx, wheelY, 92);
  } else {
    const topCount = Math.floor(chars.length / 2);
    const topArr = chars.slice(0, topCount);
    const centerChar = chars[topCount];
    const botArr = chars.slice(topCount + 1);

    // 上段真文 (topY+24 .. wheelY - outerR - 36)
    if (topArr.length === 1) {
      pushGlyph(topArr[0], cx, topY + 92, 102);
    } else if (topArr.length >= 2) {
      // 双字横列或上下紧凑排布
      pushGlyph(topArr[0], cx + 58, topY + 95, 88);
      pushGlyph(topArr[1], cx - 58, topY + 95, 88);
    }

    // 中宫核心主字坐镇罗城中央
    pushGlyph(centerChar, cx, wheelY + 2, 86, { scaleX: 1.05 });

    // 下段真文 (wheelY + outerR + 36 .. botY - 10)
    if (botArr.length === 1) {
      pushGlyph(botArr[0], cx, botY - 68, 102);
    } else if (botArr.length >= 2) {
      pushGlyph(botArr[0], cx + 58, botY - 68, 86);
      pushGlyph(botArr[1], cx - 58, botY - 68, 86);
    }
  }
}

function buildPureLingbaoCloudScript(cx, yStart, yEnd, chars, noiseObj, pushStroke) {
  const tiers = 3;
  const tierH = (yEnd - yStart) / tiers;

  pushStroke([{ x: cx, y: yStart - 10, p: 1.15 }, { x: cx, y: yEnd + 18, p: 1.1 }], 12.5, { taperEnd: "blunt" });

  for (let t = 0; t < tiers; t++) {
    const code = chars[t % Math.max(1, chars.length)]?.charCodeAt(0) || 29572;
    const cy = yStart + tierH * (t + 0.5);
    const wingW = 104 + (code % 34);

    pushStroke(
      [{ x: cx - wingW, y: cy - tierH * 0.3, p: 1.05 }, { x: cx, y: cy - tierH * 0.34, p: 1.1 }, { x: cx + wingW, y: cy - tierH * 0.3, p: 1.1 }],
      11.5,
      { taperEnd: "blunt" }
    );

    pushStroke(makeSpiralPts(cx - wingW * 0.62, cy + 4, 42, 6, 2.15, true), 10, { taperEnd: "needle" });
    pushStroke(makeSpiralPts(cx + wingW * 0.62, cy + 4, 42, 6, 2.15, false), 10, { taperEnd: "needle" });

    if ((code + t) % 2 === 0) {
      pushStroke([{ x: cx - 44, y: cy - 28, p: 1.0 }, { x: cx + 44, y: cy + 32, p: 0.9 }], 9.5, { taperEnd: "flick" });
      pushStroke([{ x: cx + 44, y: cy - 28, p: 1.0 }, { x: cx - 44, y: cy + 32, p: 0.9 }], 9.5, { taperEnd: "flick" });
    } else {
      pushStroke(makeCirclePts(cx, cy + 6, 30, 16), 9.5);
      pushStroke([{ x: cx, y: cy + 6, p: 1.3 }], 14);
    }
  }
}

// ---------------------------------------------------------------------------
// 四、符胆七式 (cy ~ 1230)
// ---------------------------------------------------------------------------

function buildFuDan(cx, cy, type, pushStroke, pushGlyph) {
  if (type === "jinguang") {
    const r = 42;
    pushStroke(makeCirclePts(cx, cy - 24, r, 22), 10.5);
    pushStroke(makeCirclePts(cx - 32, cy + 22, r, 22), 10.5);
    pushStroke(makeCirclePts(cx + 32, cy + 22, r, 22), 10.5);
    pushGlyph("炁", cx, cy + 4, 58);
    for (let a = 0; a < 8; a++) {
      const rad = (a * Math.PI) / 4;
      pushStroke(
        [{ x: cx + Math.cos(rad) * 76, y: cy + Math.sin(rad) * 76, p: 1.05 }, { x: cx + Math.cos(rad) * 102, y: cy + Math.sin(rad) * 102, p: 0.3 }],
        8,
        { taperEnd: "needle" }
      );
    }
  } else if (type === "wulei") {
    const s = 40;
    for (const off of [-16, 16]) {
      pushStroke([{ x: cx + off, y: cy - s, p: 1.1 }, { x: cx + off, y: cy + s, p: 1.0 }], 10.5, { taperEnd: "blunt" });
      pushStroke([{ x: cx - s, y: cy + off, p: 1.1 }, { x: cx + s, y: cy + off, p: 1.0 }], 10.5, { taperEnd: "blunt" });
    }
    for (const [dx, dy, cw] of [[-72, -56, true], [72, -56, false], [-72, 56, true], [72, 56, false]]) {
      pushStroke(makeSpiralPts(cx + dx, cy + dy, 26, 4, 1.8, cw), 8.5, { taperEnd: "needle" });
    }
  } else if (type === "bagua") {
    pushStroke(makeCirclePts(cx, cy, 44, 24), 10);
    pushStroke(
      [
        { x: cx, y: cy - 44, p: 1.0 },
        { x: cx + 22, y: cy - 22, p: 1.05 },
        { x: cx, y: cy, p: 1.0 },
        { x: cx - 22, y: cy + 22, p: 1.05 },
        { x: cx, y: cy + 44, p: 0.9 },
      ],
      9.5,
      { taperEnd: "flick" }
    );
    pushStroke([{ x: cx - 10, y: cy - 18, p: 1.15 }], 11);
    pushStroke([{ x: cx + 10, y: cy + 18, p: 1.15 }], 11);

    const trigrams = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 4;
      const tx = Math.cos(ang);
      const ty = Math.sin(ang);
      const px = -ty;
      const py = tx;
      for (let l = 0; l < 3; l++) {
        const rDist = 64 + l * 10;
        const bx = cx + tx * rDist;
        const by = cy + ty * rDist;
        if (trigrams[i][l] === 1) {
          pushStroke([{ x: bx - px * 15, y: by - py * 15, p: 1.0 }, { x: bx + px * 15, y: by + py * 15, p: 1.0 }], 5.5, { taperEnd: "blunt" });
        } else {
          pushStroke([{ x: bx - px * 16, y: by - py * 16, p: 1.0 }, { x: bx - px * 4, y: by - py * 4, p: 1.0 }], 5.5, { taperEnd: "blunt" });
          pushStroke([{ x: bx + px * 4, y: by + py * 4, p: 1.0 }, { x: bx + px * 16, y: by + py * 16, p: 1.0 }], 5.5, { taperEnd: "blunt" });
        }
      }
    }
  } else if (type === "baozhu") {
    pushStroke(makeCirclePts(cx, cy + 8, 46, 24), 11);
    pushStroke(makeSpiralPts(cx, cy + 10, 26, 4, 1.6, true), 8.5);
    pushStroke([{ x: cx - 34, y: cy - 30, p: 0.9 }, { x: cx, y: cy - 86, p: 1.15 }, { x: cx + 34, y: cy - 30, p: 0.9 }], 10, { taperEnd: "flick" });
    pushStroke([{ x: cx, y: cy - 42, p: 1.05 }, { x: cx, y: cy - 98, p: 0.3 }], 9.5, { taperEnd: "needle" });
    pushStroke(
      [
        { x: cx - 88, y: cy + 56, p: 0.7 },
        { x: cx - 42, y: cy + 72, p: 1.1 },
        { x: cx, y: cy + 58, p: 1.05 },
        { x: cx + 42, y: cy + 72, p: 1.1 },
        { x: cx + 88, y: cy + 56, p: 0.7 },
      ],
      10.5,
      { taperEnd: "flick" }
    );
  } else if (type === "hulu") {
    // 太上乾坤丹鼎宝葫胆：上圆乾宫 + 下硕坤腹 + 绶带飘云 + 内炼「炁」丹
    pushStroke([{ x: cx, y: cy - 92, p: 1.1 }, { x: cx + 10, y: cy - 68, p: 0.9 }], 9.5, { taperEnd: "flick" });
    pushStroke(makeCirclePts(cx, cy - 42, 28, 20), 10.5);
    pushStroke(makeCirclePts(cx, cy + 26, 48, 26), 11.5);
    // 束腰仙绶飘带
    pushStroke(
      [
        { x: cx - 78, y: cy - 6, p: 0.5 },
        { x: cx - 28, y: cy - 16, p: 1.05 },
        { x: cx + 28, y: cy - 16, p: 1.05 },
        { x: cx + 82, y: cy + 4, p: 0.45 },
      ],
      8.5,
      { taperEnd: "needle" }
    );
    pushGlyph("炁", cx, cy + 28, 52);
  } else if (type === "qixingjian") {
    // 玄天七星宝剑胆：剑柄圆首 + 护手吞口 + 双刃剑锋 + 剑脊三星
    pushStroke(makeCirclePts(cx, cy - 92, 14, 14), 8.5);
    pushStroke([{ x: cx, y: cy - 78, p: 1.1 }, { x: cx, y: cy - 44, p: 1.1 }], 12, { taperEnd: "blunt" });
    // 剑格云翼护手
    pushStroke(
      [{ x: cx - 68, y: cy - 32, p: 0.8 }, { x: cx, y: cy - 48, p: 1.2 }, { x: cx + 68, y: cy - 32, p: 0.8 }],
      12.5,
      { taperEnd: "flick" }
    );
    // 剑刃外廓与中脊血槽
    pushStroke(
      [{ x: cx - 22, y: cy - 40, p: 1.05 }, { x: cx - 14, y: cy + 56, p: 1.0 }, { x: cx, y: cy + 98, p: 1.15 }, { x: cx + 14, y: cy + 56, p: 1.0 }, { x: cx + 22, y: cy - 40, p: 1.05 }],
      9.2,
      { taperEnd: "flick" }
    );
    pushStroke([{ x: cx, y: cy - 38, p: 1.1 }, { x: cx, y: cy + 92, p: 0.4 }], 7.5, { taperEnd: "needle" });
    // 左右剑气雷弧
    pushStroke(makeSpiralPts(cx - 66, cy + 16, 22, 5, 1.5, true), 7.8, { taperEnd: "needle" });
    pushStroke(makeSpiralPts(cx + 66, cy + 16, 22, 5, 1.5, false), 7.8, { taperEnd: "needle" });
  } else {
    pushStroke(makeSpiralPts(cx, cy, 82, 54, 1.45, true), 11.5, { taperEnd: "needle" });
    pushGlyph("罡", cx, cy + 2, 76, { scaleX: 1.05 });
  }
}

// ---------------------------------------------------------------------------
// 五、符脚五式与结煞祝咒 (y: 1350 ~ 1665)
// ---------------------------------------------------------------------------

function buildFuJiaoAndIncantation(cx, state, pushStroke, pushGlyph) {
  const footTop = 1348;

  if (state.fuJiao === "sizong") {
    const left = cx - 86;
    const right = cx + 86;
    const top = footTop + 18;
    const bot = footTop + 196;

    for (let i = 0; i < 4; i++) {
      const vx = left + ((right - left) * i) / 3;
      pushStroke([{ x: vx, y: top, p: 1.12 }, { x: vx, y: bot, p: 0.85 }], 11, { taperEnd: "needle" });
    }
    for (let j = 0; j < 5; j++) {
      const hy = top + 18 + ((bot - top - 38) * j) / 4;
      pushStroke([{ x: left - 18, y: hy + 2, p: 1.1 }, { x: right + 18, y: hy - 2, p: 1.05 }], 10.5, { taperEnd: "blunt" });
    }
    pushStroke([{ x: left - 10, y: bot + 16, p: 0.9 }, { x: cx, y: bot + 48, p: 1.2 }, { x: right + 16, y: bot + 8, p: 0.45 }], 13, { taperEnd: "needle" });
  } else if (state.fuJiao === "sanjian") {
    pushStroke([{ x: cx - 108, y: footTop + 26, p: 1.15 }, { x: cx, y: footTop + 14, p: 1.1 }, { x: cx + 108, y: footTop + 26, p: 1.15 }], 14, { taperEnd: "blunt" });
    pushStroke([{ x: cx, y: footTop + 14, p: 1.3 }, { x: cx, y: footTop + 292, p: 0.2 }], 17, { taperEnd: "needle" });
    pushStroke([{ x: cx - 64, y: footTop + 24, p: 1.15 }, { x: cx - 48, y: footTop + 236, p: 0.25 }], 13.5, { taperEnd: "needle" });
    pushStroke([{ x: cx + 64, y: footTop + 24, p: 1.15 }, { x: cx + 48, y: footTop + 236, p: 0.25 }], 13.5, { taperEnd: "needle" });
  } else if (state.fuJiao === "lianhua") {
    // 太乙九品瑞莲托生脚：仰覆莲瓣 + 垂露瑞茎
    const ly = footTop + 115;
    // 中央主瓣
    pushStroke(
      [{ x: cx - 32, y: ly + 36, p: 1.0 }, { x: cx, y: ly - 58, p: 1.18 }, { x: cx + 32, y: ly + 36, p: 1.0 }],
      10.5,
      { taperEnd: "flick" }
    );
    // 左右侧瓣
    pushStroke(
      [{ x: cx - 24, y: ly + 36, p: 0.95 }, { x: cx - 86, y: ly - 24, p: 1.12 }, { x: cx - 58, y: ly + 44, p: 1.0 }],
      10,
      { taperEnd: "flick" }
    );
    pushStroke(
      [{ x: cx + 24, y: ly + 36, p: 0.95 }, { x: cx + 86, y: ly - 24, p: 1.12 }, { x: cx + 58, y: ly + 44, p: 1.0 }],
      10,
      { taperEnd: "flick" }
    );
    // 莲座波纹与净水悬针
    pushStroke(
      [{ x: cx - 102, y: ly + 48, p: 0.8 }, { x: cx, y: ly + 66, p: 1.15 }, { x: cx + 102, y: ly + 48, p: 0.8 }],
      11.5,
      { taperEnd: "flick" }
    );
    pushStroke([{ x: cx, y: ly + 64, p: 1.18 }, { x: cx, y: footTop + 286, p: 0.22 }], 14, { taperEnd: "needle" });
  } else if (state.fuJiao === "jubaopen") {
    // 五方聚宝金盆纳珍脚：三颗摩尼宝珠 + 丰厚仰月金盆 + 瑞云宝座
    const py = footTop + 128;
    pushStroke(makeCirclePts(cx, py - 46, 22, 16), 9);
    pushStroke(makeCirclePts(cx - 38, py - 24, 20, 16), 8.5);
    pushStroke(makeCirclePts(cx + 38, py - 24, 20, 16), 8.5);
    // 聚宝盆口与盆腹
    pushStroke([{ x: cx - 106, y: py - 4, p: 1.12 }, { x: cx, y: py + 6, p: 1.08 }, { x: cx + 106, y: py - 4, p: 1.12 }], 12.5, { taperEnd: "blunt" });
    pushStroke(
      [
        { x: cx - 96, y: py, p: 1.1 },
        { x: cx - 72, y: py + 76, p: 1.15 },
        { x: cx, y: py + 88, p: 1.2 },
        { x: cx + 72, y: py + 76, p: 1.15 },
        { x: cx + 96, y: py, p: 1.1 },
      ],
      13,
      { taperEnd: "flick" }
    );
    // 盆底镇财双瑞勾
    pushStroke([{ x: cx - 64, y: py + 108, p: 0.9 }, { x: cx, y: py + 126, p: 1.15 }, { x: cx + 64, y: py + 108, p: 0.9 }], 11, { taperEnd: "flick" });
  } else {
    const coilPts = [];
    const turns = 5.5;
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const ang = t * Math.PI * 2 * turns;
      const rx = (1 - t * 0.68) * 76;
      coilPts.push({
        x: cx + Math.sin(ang) * rx,
        y: footTop + 16 + t * 145 - Math.cos(ang) * 7.2,
        p: 1.05 - t * 0.25,
      });
    }
    pushStroke(coilPts, 10.5, { taperEnd: "flick" });
    pushStroke([{ x: cx, y: footTop + 8, p: 1.28 }, { x: cx, y: footTop + 295, p: 0.16 }], 16.5, { taperEnd: "needle" });
    for (const side of [-82, 82]) {
      const sy = footTop + 186;
      pushStroke([{ x: cx + side - 18, y: sy - 18, p: 1.0 }, { x: cx + side + 18, y: sy + 18, p: 0.8 }], 8.5, { taperEnd: "flick" });
      pushStroke([{ x: cx + side + 18, y: sy - 18, p: 1.0 }, { x: cx + side - 18, y: sy + 18, p: 0.8 }], 8.5, { taperEnd: "flick" });
    }
  }

  // 结煞祝咒：狼毫小楷对称双胁夹祝
  const incText = (state.incantationText || "").trim();
  if (incText) {
    const smallCands = state.fontFamily === "custom-daoist" ? FONT_REGISTRY["custom-daoist"].candidates : SMALL_BRUSH_CANDIDATES;
    const chars = Array.from(incText);
    const half = Math.ceil(chars.length / 2);
    const rightCol = chars.slice(0, half);
    const leftCol = chars.slice(half);

    const drawIncCol = (arr, colX) => {
      if (!arr.length) return;
      const step = Math.min(45, 275 / Math.max(1, arr.length));
      const startY = footTop + 24;
      for (let i = 0; i < arr.length; i++) {
        pushGlyph(arr[i], colX, startY + i * step, 38, {
          fontCandidates: smallCands,
          sealScriptOnly: false,
          scaleX: 0.95,
          feibai: state.feibai * 0.42,
        });
      }
    };

    drawIncCol(rightCol, cx + 188);
    drawIncCol(leftCol, cx - 188);
  }
}

function makeCirclePts(cx, cy, r, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps + 2; i++) {
    const a = -Math.PI / 2 + (i / steps) * Math.PI * 2;
    pts.push({
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      p: 0.88 + Math.sin((i / steps) * Math.PI) * 0.22,
    });
  }
  return pts;
}

function makeSpiralPts(cx, cy, rStart, rEnd, turns = 1.8, clockwise = true) {
  const pts = [];
  const steps = Math.ceil(turns * 18);
  const dir = clockwise ? 1 : -1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = rStart + (rEnd - rStart) * t;
    const a = -Math.PI / 2 + dir * t * Math.PI * 2 * turns;
    pts.push({
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      p: 1.06 - t * 0.35,
    });
  }
  return pts;
}

function makeSquareThunderPts(cx, cy, size) {
  const s = size;
  return [
    { x: cx - s, y: cy - s, p: 1.0 },
    { x: cx + s, y: cy - s, p: 1.05 },
    { x: cx + s, y: cy + s, p: 1.0 },
    { x: cx - s * 0.82, y: cy + s, p: 1.0 },
    { x: cx - s * 0.82, y: cy - s * 0.56, p: 0.95 },
    { x: cx + s * 0.52, y: cy - s * 0.56, p: 0.95 },
    { x: cx + s * 0.52, y: cy + s * 0.48, p: 0.9 },
    { x: cx - s * 0.28, y: cy + s * 0.48, p: 0.85 },
    { x: cx - s * 0.28, y: cy, p: 0.8 },
    { x: cx + s * 0.08, y: cy, p: 0.7 },
  ];
}
