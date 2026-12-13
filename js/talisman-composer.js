// 正统道家手书符箓一气贯通排版与笔顺生成引擎 (v2.0 纯手书线条与真传骨架重构版)
// 参校《道法会元》、民间传世朱砂手抄符书（图2~7/9）、《六种常见符头》（图1）及松烟墨书点朱孤本（图10）

import { ANATOMY_EXPLANATIONS } from "./presets.js?v=11";
import {
  drawBrushStroke,
  drawCalligraphicText,
  drawDaoistSeal,
  resolveRoleInk,
} from "./brush-engine.js?v=11";

export const FONT_REGISTRY = {
  "kouzan-gyosho": {
    label: "衡山毛笔行书（1.3万繁简大字库·正统苍劲）",
    candidates: ["KouzanMouhituFont", "BakudaiLocal", "YujiMaiLocal"],
    sealOnly: false,
  },
  "kouzan-sousyo": {
    label: "衡山毛笔草书（1.3万繁简大字库·狂草符书首选）",
    candidates: ["KouzanBrushFontSousyo", "Liu Jian Mao Cao", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  aoyagi: {
    label: "青柳疏石毛笔（枯笔飞白宿墨·古观手书风）",
    candidates: ["aoyagisosekifont", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  bakudai: {
    label: "莫大毛笔浓墨体（2.4万繁简全字库·浑厚饱满）",
    candidates: ["BakudaiLocal", "KouzanMouhituFont", "YujiMaiLocal"],
    sealOnly: false,
  },
  "yuji-mai": {
    label: "佑字舞毛笔体（正体软毫行楷·古抄本风）",
    candidates: ["YujiMaiLocal", "Yuji Mai", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
  "yuji-boku": {
    label: "佑字朴古碑体（金石摩崖笔意·古拙凝重）",
    candidates: ["YujiBokuLocal", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
  "liu-jian": {
    label: "流江毛草体（剑锋凌厉·急书草符风）",
    candidates: ["Liu Jian Mao Cao", "KouzanBrushFontSousyo", "BakudaiLocal"],
    sealOnly: false,
  },
  "zhi-mang": {
    label: "钟齐志莽行书（连绵游丝行草）",
    candidates: ["Zhi Mang Xing", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  "slide-xiaxing": {
    label: "演示夏行楷（本地潇洒行楷·祈福流畅风）",
    candidates: ["SlidexiaxingLocal", "KouzanMouhituFont", "BakudaiLocal"],
    sealOnly: false,
  },
  "slide-qiuhong": {
    label: "演示秋鸿豪楷（本地毛笔重楷·镇宅榜书风）",
    candidates: ["SlideqiuhongLocal", "BakudaiLocal", "KouzanMouhituFont"],
    sealOnly: false,
  },
  xuandong: {
    label: "玄冬毛笔大楷（本地端严榜楷·文昌庄重风）",
    candidates: ["XuandongLocal", "Ma Shan Zheng", "BakudaiLocal"],
    sealOnly: false,
  },
  "chongxi-seal": {
    label: "崇羲说文小篆（1.1万字《说文》古篆·上清天书风）",
    candidates: ["Chong Xi Small Seal", "YujiBokuLocal", "BakudaiLocal"],
    sealOnly: true,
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

// 两侧护肋暗咒与题记专用狼毫行楷小字链
const SMALL_BRUSH_CANDIDATES = [
  "YujiMaiLocal",
  "SlideyouranLocal",
  "KouzanMouhituFont",
  "BakudaiLocal",
];

/**
 * 构建整张灵符的全部有序手书绘制指令
 */
export function composeTalismanOps(w, h, state, noiseObj) {
  const ops = [];
  const cx = w / 2; // 380
  const bw = state.brushWeight || 1.0;
  const fontEntry =
    FONT_REGISTRY[state.fontFamily] || FONT_REGISTRY["kouzan-gyosho"];
  const mainCandidates = fontEntry.candidates;
  const mainCss = mainCandidates.map((f) => `"${f}"`).join(", ");
  let seedCounter = 1;

  const pushStroke = (points, width, opts = {}) => {
    const role = opts.role || "primary";
    ops.push({
      kind: "stroke",
      points,
      cfg: {
        baseWidth: width * bw,
        inkStyle: resolveRoleInk(state.inkStyle, role),
        feibai: opts.feibai ?? state.feibai,
        taperStart: opts.taperStart ?? 0.09,
        taperEnd: opts.taperEnd ?? "flick",
        opacity: opts.opacity ?? 0.96,
        seedOffset: (seedCounter++ * 7.13) % 100,
      },
    });
  };

  const pushGlyph = (text, x, y, fontSize, opts = {}) => {
    const cands = opts.fontCandidates || mainCandidates;
    const role = opts.role || "primary";
    ops.push({
      kind: "glyph",
      text,
      x,
      y,
      cfg: {
        fontSize,
        fontKey: opts.fontKey || state.fontFamily,
        fontCandidates: cands,
        fontCss: cands.map((f) => `"${f}"`).join(", ") || mainCss,
        sealScriptOnly: opts.sealScriptOnly ?? fontEntry.sealOnly,
        inkStyle: resolveRoleInk(state.inkStyle, role),
        feibai: opts.feibai ?? state.feibai * 0.92,
        scaleX: opts.scaleX ?? 1.0,
        scaleY: opts.scaleY ?? 1.0,
        rotation: opts.rotation ?? 0,
        opacity: opts.opacity ?? 0.96,
        seedOffset: (seedCounter++ * 11.3) % 100,
      },
    });
  };

  // 零、可选边款蝇头小楷（道历干支年款 & 信人斋沐奉请题记）
  if (state.enableColophon) {
    buildRitualColophons(w, state, pushStroke, pushGlyph);
  }

  // 一、符头 · 祖炁发端（图1六大传统符头 + 古本剑芒三点 / 三台连珠游丝）
  const headBottomY = buildFuTou(cx, state, pushStroke);

  // 二、敕令 · 覆天燕尾大伞盖（与符头气脉紧接，伞底一笔直贯符身）
  const canopyInfo = buildChiLingCanopy(
    cx,
    headBottomY,
    state,
    pushStroke,
    pushGlyph
  );

  // 三、符身骨架 + 中宫真文 + 内敛灵窍符胆 + 双肋夹批（一气呵成不断层）
  const bodyBottomInfo = buildUnifiedFuBody(
    w,
    cx,
    canopyInfo,
    state,
    noiseObj,
    pushStroke,
    pushGlyph
  );

  // 四、符脚结煞（古本剑齿四杠叉煞 + 丶厶丶三角玄字结 / 图10中锋悬针穿云长剑）
  buildFuJiaoAndIncantation(
    cx,
    bodyBottomInfo,
    state,
    pushStroke,
    pushGlyph
  );

  // 五、亲手点朱手绘笔画层（双墨模式下自动取辰砂朱红点朱开光！）
  if (Array.isArray(state.handStrokes)) {
    for (const hs of state.handStrokes) {
      if (hs.points && hs.points.length > 0) {
        pushStroke(hs.points, hs.size || 9.5, {
          role: "hand",
          taperStart: "sharp",
          taperEnd: "flick",
          feibai: state.feibai * 0.65,
        });
      }
    }
  }

  // 六、道经师宝九叠篆朱砂法印（尺寸清雅收敛，轻钤不掩主笔锋芒）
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
      { id: "top", x: overrides.top?.x ?? cx, y: overrides.top?.y ?? 340, size: 142 },
      { id: "bottom", x: overrides.bottom?.x ?? cx, y: overrides.bottom?.y ?? 1588, size: 146 },
    ];
  }
  if (state.sealMode === "center") {
    return [
      { id: "center", x: overrides.center?.x ?? cx, y: overrides.center?.y ?? 860, size: 168 },
    ];
  }
  return [
    { id: "bottom", x: overrides.bottom?.x ?? cx, y: overrides.bottom?.y ?? 1588, size: 148 },
  ];
}

export function executeRenderOp(ctx, op, noiseObj) {
  if (op.kind === "stroke") {
    drawBrushStroke(ctx, op.points, op.cfg, noiseObj);
  } else if (op.kind === "glyph") {
    drawCalligraphicText(ctx, op.text, op.x, op.y, op.cfg, noiseObj);
  } else if (op.kind === "seal") {
    drawDaoistSeal(
      ctx,
      op.x,
      op.y,
      op.size,
      op.sealData,
      op.distress,
      noiseObj,
      op.seedOffset
    );
  }
}

// ---------------------------------------------------------------------------
// 一、七大真传手书符头（严格参校图1《六种常见符头》、图2~9古抄本与图10墨符）
// ---------------------------------------------------------------------------

function buildFuTou(cx, state, pushStroke) {
  const type = normalizeFuTouType(state.fuTou);

  // 辅助：三清飞燕挑点（紧凑凝练的斜顿疾挑飞燕点，绝不拖出过长细天线）
  const drawThreeSpiritTicks = (yCenter, spread = 86, scale = 1.0, wingWide = false) => {
    pushStroke(
      [
        { x: cx - 8 * scale, y: yCenter - 11 * scale, p: 0.78 },
        { x: cx - 1 * scale, y: yCenter + 4 * scale, p: 1.28, sharp: true },
        { x: cx + 14 * scale, y: yCenter - 12 * scale, p: 0.3 },
      ],
      10.8 * scale,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    const lx = cx - spread * (wingWide ? 1.42 : 1.0);
    const ly = yCenter + (wingWide ? 70 : 22) * scale;
    pushStroke(
      [
        { x: lx - 8 * scale, y: ly - 8 * scale, p: 0.75 },
        { x: lx - 1 * scale, y: ly + 8 * scale, p: 1.25, sharp: true },
        { x: lx + 13 * scale, y: ly - 9 * scale, p: 0.28 },
      ],
      10.0 * scale,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    const rx = cx + spread * (wingWide ? 1.3 : 1.0);
    const ry = yCenter + (wingWide ? 18 : 19) * scale;
    pushStroke(
      [
        { x: rx - 7 * scale, y: ry - 9 * scale, p: 0.75 },
        { x: rx - 1 * scale, y: ry + 8 * scale, p: 1.25, sharp: true },
        { x: rx + 14 * scale, y: ry - 10 * scale, p: 0.28 },
      ],
      10.0 * scale,
      { taperStart: "sharp", taperEnd: "flick" }
    );
  };

  if (type === "sanqing_ticks") {
    // 图10 & 图2/5/6/7/9：纯粹三点挑锋剑芒头（疏朗空灵，直接冠于敕令之上）
    const isTianmen = state.bodyMode === "tianmen_dianmo";
    drawThreeSpiritTicks(146, isTianmen ? 124 : 84, isTianmen ? 0.92 : 1.04, isTianmen);
    return 184;
  }

  if (type === "sanqing") {
    // 图1 [01 三清符头]：三点挑锋 + 纯手书行草「奉」字大撇捺
    drawThreeSpiritTicks(118, 66, 0.95, false);
    const fy = 186;
    // 「奉」三仰横连绵
    pushStroke(
      [{ x: cx - 38, y: fy - 24, p: 0.9 }, { x: cx + 38, y: fy - 31, p: 1.15 }],
      8.6,
      { taperStart: "sharp", taperEnd: "blunt" }
    );
    pushStroke(
      [{ x: cx - 32, y: fy - 6, p: 0.88 }, { x: cx + 32, y: fy - 12, p: 1.1 }],
      8.0,
      { taperStart: "hairline", taperEnd: "blunt" }
    );
    pushStroke(
      [{ x: cx - 54, y: fy + 13, p: 0.95 }, { x: cx + 56, y: fy + 6, p: 1.18 }],
      9.2,
      { taperStart: "sharp", taperEnd: "blunt" }
    );
    // 贯中长撇 + 燕尾飞捺
    pushStroke(
      [
        { x: cx + 4, y: fy - 42, p: 1.2 },
        { x: cx - 12, y: fy + 8, p: 0.95 },
        { x: cx - 78, y: fy + 62, p: 0.2 },
      ],
      10.5,
      { taperStart: 0.08, taperEnd: "needle" }
    );
    pushStroke(
      [
        { x: cx + 6, y: fy + 6, p: 0.6 },
        { x: cx + 52, y: fy + 38, p: 1.15 },
        { x: cx + 88, y: fy + 48, p: 0.5 },
      ],
      10.8,
      { taperStart: "hairline", taperEnd: "yanwei" }
    );
    // 下部丰竖二短横
    pushStroke(
      [{ x: cx - 22, y: fy + 34, p: 0.9 }, { x: cx + 24, y: fy + 29, p: 1.05 }],
      7.2,
      { taperStart: "sharp", taperEnd: "blunt" }
    );
    pushStroke(
      [{ x: cx, y: fy + 16, p: 1.1 }, { x: cx + 2, y: fy + 72, p: 0.25 }],
      9.2,
      { taperStart: "sharp", taperEnd: "needle" }
    );
    return 258;
  }

  if (type === "santai") {
    // 图3《桃汤符/借路符》& 图4《封殓符》：古本三台游丝一字连珠头 ○〰○〰○
    const y0 = 136;
    const xs = [cx - 124, cx, cx + 124];
    for (const sx of xs) {
      pushStroke(makeHandBrushRingPts(sx, y0, 12.5, 11.5), 5.6, {
        role: "accent",
        taperStart: "sharp",
        taperEnd: "flick",
      });
    }
    // 左连丝波纹
    pushStroke(
      [
        { x: xs[0] + 13, y: y0 + 1, p: 0.8 },
        { x: cx - 84, y: y0 - 6, p: 0.95 },
        { x: cx - 52, y: y0 + 5, p: 0.85 },
        { x: xs[1] - 13, y: y0 - 1, p: 0.8 },
      ],
      4.4,
      { taperStart: "hairline", taperEnd: "blunt" }
    );
    // 右连丝波纹
    pushStroke(
      [
        { x: xs[1] + 13, y: y0 + 1, p: 0.8 },
        { x: cx + 52, y: y0 - 5, p: 0.95 },
        { x: cx + 86, y: y0 + 6, p: 0.85 },
        { x: xs[2] - 13, y: y0 - 1, p: 0.8 },
      ],
      4.4,
      { taperStart: "hairline", taperEnd: "blunt" }
    );
    return 178;
  }

  if (type === "shenxiao") {
    // 图1 [02 雨字头 / 雷头] & 图6《死处贴》：顶旋太极星圈点窍 + 纯手书行草「雨」字
    pushStroke(makeHandBrushRingPts(cx, 120, 18, 16), 6.8, {
      role: "accent",
      taperStart: "sharp",
      taperEnd: "flick",
    });
    pushStroke([{ x: cx, y: 120, p: 1.15 }], 8.5, { role: "accent" });

    const ry = 178;
    // 仰短横
    pushStroke(
      [{ x: cx - 34, y: ry - 22, p: 0.95 }, { x: cx + 36, y: ry - 28, p: 1.18 }],
      9.5,
      { taperStart: "sharp", taperEnd: "blunt" }
    );
    // 左垂挑点
    pushStroke(
      [
        { x: cx - 68, y: ry + 2, p: 0.85 },
        { x: cx - 78, y: ry + 42, p: 1.22, sharp: true },
        { x: cx - 58, y: ry + 26, p: 0.3 },
      ],
      9.5,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    // 宽博行草横折大钩
    pushStroke(
      [
        { x: cx - 58, y: ry + 6, p: 0.88 },
        { x: cx + 8, y: ry - 6, p: 0.96 },
        { x: cx + 74, y: ry + 2, p: 1.26, sharp: true },
        { x: cx + 62, y: ry + 46, p: 1.06, sharp: true },
        { x: cx + 34, y: ry + 30, p: 0.25 },
      ],
      10.8,
      { taperStart: "hairline", taperEnd: "needle" }
    );
    // 贯顶中竖 + 左右飞雨连点
    pushStroke(
      [{ x: cx - 2, y: ry - 24, p: 1.18 }, { x: cx - 4, y: ry + 56, p: 0.32 }],
      9.6,
      { taperStart: 0.08, taperEnd: "needle" }
    );
    pushStroke(
      [
        { x: cx - 38, y: ry + 16, p: 0.95 },
        { x: cx - 22, y: ry + 26, p: 0.7 },
        { x: cx - 36, y: ry + 40, p: 1.08 },
        { x: cx - 16, y: ry + 45, p: 0.3 },
      ],
      7.4,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    pushStroke(
      [
        { x: cx + 18, y: ry + 14, p: 0.95 },
        { x: cx + 36, y: ry + 23, p: 0.7 },
        { x: cx + 20, y: ry + 38, p: 1.08 },
        { x: cx + 40, y: ry + 44, p: 0.3 },
      ],
      7.4,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    return 246;
  }

  if (type === "lianhua") {
    // 图1 [04 莲花头] 像素级网格采样：顶仰盖 -> 左右对称双耳小环 -> 披肩大莲瓣罩 -> 底横 ∞ 如意双环一笔盘结
    const topY = 104;
    const bw = 185;
    const bh = 148;
    const M = (ux, uy, p = 1.0, sharp = false) => ({
      x: cx + ux * bw,
      y: topY + uy * bh,
      p,
      sharp,
    });
    // 顶短仰盖与中轴莲心
    pushStroke(
      [M(-0.16, 0.08, 1.05), M(0.02, 0.04, 1.12), M(0.15, 0.02, 1.24, true), M(0.02, 0.16, 0.95), M(0.0, 0.78, 1.08)],
      9.4,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    // 上腰双耳如意小圆环
    pushStroke(
      [
        M(-0.02, 0.26, 0.9),
        M(-0.22, 0.18, 1.02),
        M(-0.24, 0.32, 1.05),
        M(0.0, 0.32, 0.92),
        M(0.22, 0.18, 1.02),
        M(0.24, 0.33, 1.05),
        M(0.0, 0.33, 0.9),
      ],
      7.8,
      { taperStart: "hairline", taperEnd: "flick" }
    );
    // 外罩舒展鹤翼大莲裙（左垂抱环、右展燕尾飞捺）
    pushStroke(
      [M(-0.04, 0.32, 1.1), M(-0.34, 0.56, 1.06), M(-0.46, 0.84, 1.08), M(-0.32, 0.95, 0.96), M(-0.04, 0.82, 0.78)],
      9.2,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    pushStroke(
      [M(0.04, 0.31, 0.72), M(0.32, 0.52, 1.14), M(0.56, 0.71, 1.28), M(0.72, 0.76, 0.25)],
      10.6,
      { taperStart: "hairline", taperEnd: "yanwei" }
    );
    // 内部双莲瓣与底部 ∞ 横环底座
    pushStroke(
      [
        M(-0.04, 0.44, 0.9),
        M(-0.22, 0.66, 1.04),
        M(-0.04, 0.82, 0.95),
        M(0.24, 0.66, 1.04),
        M(0.04, 0.44, 0.88),
      ],
      7.6,
      { taperStart: "hairline", taperEnd: "flick" }
    );
    pushStroke(
      [
        M(-0.36, 0.86, 0.95),
        M(0.0, 0.83, 1.04),
        M(0.36, 0.82, 1.14),
        M(0.39, 0.94, 1.08),
        M(0.04, 0.91, 1.02),
        M(-0.32, 0.98, 1.05),
        M(-0.41, 0.91, 0.85),
      ],
      8.2,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    return 254;
  }

  if (type === "bagua") {
    // 图1 [05 八卦头]：左挥长刀撇 + 右硬折钩内藏三爻 + 底双飞点
    const by = 168;
    pushStroke(
      [
        { x: cx - 18, y: by - 56, p: 1.22 },
        { x: cx - 26, y: by - 4, p: 0.98 },
        { x: cx - 56, y: by + 46, p: 0.22 },
      ],
      10.8,
      { taperStart: 0.06, taperEnd: "needle" }
    );
    pushStroke(
      [
        { x: cx - 18, y: by - 52, p: 0.92 },
        { x: cx + 22, y: by - 58, p: 1.24, sharp: true },
        { x: cx + 26, y: by + 36, p: 1.14 },
        { x: cx + 38, y: by + 56, p: 1.24, sharp: true },
        { x: cx + 52, y: by + 30, p: 0.25 },
      ],
      10.8,
      { taperStart: "hairline", taperEnd: "needle" }
    );
    // 内藏三斜爻
    for (let k = 0; k < 3; k++) {
      const ky = by - 26 + k * 19;
      pushStroke(
        [{ x: cx + 14, y: ky - 6, p: 1.05 }, { x: cx - 22, y: ky + 13, p: 0.35 }],
        7.6,
        { taperStart: "sharp", taperEnd: "needle" }
      );
    }
    // 底双挑点
    pushStroke(
      [{ x: cx - 16, y: by + 58, p: 0.85 }, { x: cx - 4, y: by + 74, p: 1.2 }],
      8.8,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    pushStroke(
      [{ x: cx + 26, y: by + 58, p: 0.85 }, { x: cx + 40, y: by + 74, p: 1.2 }],
      8.8,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    return 252;
  }

  // 图1 [06 北斗七元符头] (type === 'beidou')
  const dy = 168;
  pushStroke(
    [{ x: cx - 34, y: dy - 52, p: 1.1 }, { x: cx + 30, y: dy - 58, p: 1.2 }],
    9.8,
    { taperStart: "sharp", taperEnd: "blunt" }
  );
  pushStroke(
    [
      { x: cx - 18, y: dy - 50, p: 1.15 },
      { x: cx - 26, y: dy + 4, p: 0.95 },
      { x: cx - 58, y: dy + 54, p: 0.22 },
    ],
    10.2,
    { taperStart: 0.08, taperEnd: "needle" }
  );
  pushStroke(
    [
      { x: cx + 26, y: dy - 56, p: 1.18 },
      { x: cx + 30, y: dy + 38, p: 1.12 },
      { x: cx + 42, y: dy + 58, p: 1.25, sharp: true },
      { x: cx + 58, y: dy + 30, p: 0.25 },
    ],
    10.6,
    { taperStart: 0.08, taperEnd: "needle" }
  );
  // 内藏交叉星剑纹
  pushStroke(
    [{ x: cx + 16, y: dy - 32, p: 1.05 }, { x: cx - 28, y: dy + 16, p: 0.3 }],
    7.8,
    { taperStart: "sharp", taperEnd: "needle" }
  );
  pushStroke(
    [{ x: cx + 18, y: dy - 8, p: 1.05 }, { x: cx - 24, y: dy + 38, p: 0.3 }],
    7.8,
    { taperStart: "sharp", taperEnd: "needle" }
  );
  pushStroke(
    [{ x: cx - 14, y: dy - 20, p: 0.9 }, { x: cx + 16, y: dy + 22, p: 1.1 }],
    7.4,
    { taperStart: "sharp", taperEnd: "flick" }
  );
  // 底部斜列北斗三星点
  for (const [ox, oy] of [[-26, 74], [0, 66], [24, 58]]) {
    pushStroke(
      [{ x: cx + ox - 5, y: dy + oy - 7, p: 0.85 }, { x: cx + ox + 5, y: dy + oy + 8, p: 1.22 }],
      8.6,
      { role: "accent", taperStart: "sharp", taperEnd: "flick" }
    );
  }
  return 254;
}

function normalizeFuTouType(raw) {
  const alias = {
    sanqing_ticks: "sanqing_ticks",
    sanqing: "sanqing",
    santai: "santai",
    shenxiao: "shenxiao",
    lianhua: "lianhua",
    bagua: "bagua",
    beidou: "beidou",
    // 旧版预设优雅映射至对应真传符头
    riyue: "sanqing_ticks",
    baogai: "lianhua",
    dixing: "beidou",
    beidi: "bagua",
  };
  return alias[raw] || "sanqing_ticks";
}

// ---------------------------------------------------------------------------
// 二、敕令 · 真迹网格像素级复刻「狂草 / 行草覆天大伞盖」（参校图10狂草墨迹、图1-03与图8羊毫实拍）
// ---------------------------------------------------------------------------

function buildChiLingCanopy(cx, startY, state, pushStroke, pushGlyph) {
  const isTianmen = state.bodyMode === "tianmen_dianmo";
  const prefixMap = {
    chiling: [],
    yudi: ["玉", "帝"],
    beidi: ["北", "帝"],
    wufeng: ["吾", "奉"],
    leiling: ["雷", "霆"],
    taishang: ["太", "上"],
    shengchi: ["北", "帝"],
    fazhi: ["太", "上"],
    jinzhang: ["玉", "帝"],
    tianshu: ["吾", "奉"],
  };
  const prefixChars = prefixMap[state.chiLing] || [];

  let curY = startY;

  // 1. 若有尊神圣号前缀（如「玉帝」「北帝」「吾奉」），以原生行草连绵挥毫于敕字上方
  if (prefixChars.length > 0 && !isTianmen) {
    for (let i = 0; i < prefixChars.length; i++) {
      const dipFeibai = state.feibai * (0.82 + i * 0.25);
      pushGlyph(prefixChars[i], cx + (i % 2 === 0 ? -3 : 3), curY + 30, 64, {
        fontKey: "kouzan-sousyo",
        scaleX: 0.98,
        scaleY: 0.94,
        feibai: dipFeibai,
        rotation: i % 2 === 0 ? -0.035 : 0.035,
      });
      curY += 56;
    }
    curY += 4;
  }

  if (isTianmen) {
    // =========================================================================
    // 模式 A：1:1 像素网格级复刻图10传世松烟狂草「敕令」覆天大盖 (grid_img10_chiling.png)
    // =========================================================================
    const boxTop = curY - 22;
    const boxW = 536;
    const boxH = 408;
    const G = (gx, gy, p = 1.0, sharp = false) => ({
      x: cx + (gx - 0.482) * boxW,
      y: boxTop + gy * boxH,
      p,
      sharp,
    });

    // (1) 左「束」起首斜顿折仰横
    pushStroke(
      [
        G(0.242, 0.142, 0.85),
        G(0.264, 0.168, 1.06),
        G(0.218, 0.236, 1.34, true),
        G(0.302, 0.194, 1.16),
        G(0.382, 0.162, 0.95),
      ],
      13.5,
      { taperStart: "sharp", taperEnd: "flick" }
    );

    // (2) 「束」顶游丝兜环 -> 中腹盘圈 -> 左下凌厉飞掠长斜撇
    pushStroke(
      [
        G(0.382, 0.162, 0.55),
        G(0.352, 0.106, 0.42),
        G(0.325, 0.168, 0.62),
        G(0.308, 0.258, 0.92),
        G(0.388, 0.222, 0.95),
        G(0.456, 0.212, 0.78),
        G(0.462, 0.24, 0.98),
        G(0.332, 0.308, 1.06),
        G(0.182, 0.388, 0.14),
      ],
      10.8,
      { taperStart: "hairline", taperEnd: "needle", feibai: Math.max(0.45, state.feibai * 1.15) }
    );

    // (3) 「束」中轴重按擎柱 -> 左挑钩 -> 8字游丝牵连入右部「攵」
    pushStroke(
      [
        G(0.368, 0.132, 1.3),
        G(0.362, 0.285, 1.15),
        G(0.354, 0.452, 1.22, true),
        G(0.282, 0.418, 0.88, true),
        G(0.368, 0.352, 0.66),
        G(0.448, 0.306, 0.62),
        G(0.465, 0.368, 0.76),
        G(0.436, 0.372, 0.64),
        G(0.446, 0.285, 0.36),
      ],
      12.4,
      { taperStart: 0.06, taperEnd: "flick" }
    );

    // (4) 右「攵」高耸顿头 -> 左兜草环 -> 右耸折肩
    pushStroke(
      [
        G(0.572, 0.082, 1.22),
        G(0.592, 0.104, 1.35),
        G(0.586, 0.244, 1.18),
        G(0.496, 0.278, 0.9),
        G(0.536, 0.226, 0.72),
        G(0.618, 0.204, 0.85),
        G(0.662, 0.234, 1.3),
      ],
      14.8,
      { taperStart: 0.06, taperEnd: "blunt" }
    );

    // (5) 贯天鹤翼大长撇（自「攵」右肩一笔弧掠而下，直接化作「令」字左翼覆天长盖！）
    pushStroke(
      [
        G(0.662, 0.234, 1.28),
        G(0.555, 0.318, 1.1),
        G(0.425, 0.445, 1.14),
        G(0.285, 0.592, 1.08),
        G(0.162, 0.748, 0.98),
        G(0.082, 0.872, 0.66),
        G(0.022, 0.948, 0.1),
      ],
      16.6,
      { taperStart: 0.08, taperEnd: "needle", feibai: Math.max(0.48, state.feibai * 1.2) }
    );

    // (6) 右展新月飞天大弯钩（图10右上标志性悬月飞锋！）
    pushStroke(
      [
        G(0.574, 0.312, 1.14),
        G(0.548, 0.418, 1.16),
        G(0.585, 0.478, 1.2),
        G(0.695, 0.498, 1.18),
        G(0.812, 0.482, 1.24),
        G(0.875, 0.422, 1.08),
        G(0.884, 0.345, 0.58),
        G(0.872, 0.286, 0.1),
      ],
      14.2,
      { taperStart: "sharp", taperEnd: "needle", feibai: Math.max(0.42, state.feibai * 1.1) }
    );

    // (7) 覆地枯笔燕尾重捺（丰富的多毫束刷痕与宣纸飞白砂眼！）
    pushStroke(
      [
        G(0.428, 0.452, 0.42),
        G(0.488, 0.488, 0.72),
        G(0.605, 0.595, 1.05),
        G(0.745, 0.732, 1.22),
        G(0.875, 0.838, 1.32),
        G(0.988, 0.888, 0.16),
      ],
      18.8,
      {
        taperStart: "hairline",
        taperEnd: "yanwei",
        feibai: Math.max(0.56, state.feibai * 1.35),
      }
    );

    // (8) 伞檐双胁辰砂点朱手书「月」「日」
    const moonPt = G(0.318, 0.502);
    const sunPt = G(0.536, 0.492);
    drawMiniHandMoon(moonPt.x, moonPt.y, 16.5, pushStroke);
    drawMiniHandSun(sunPt.x, sunPt.y, 16.5, pushStroke);

    // (9) 伞盖下「令」心草书盘云诀（完全按图10真迹草法圆转兜环，彻底告别生硬Z折！）
    pushStroke(
      [G(0.332, 0.615, 0.32), G(0.428, 0.568, 1.08), G(0.496, 0.578, 1.28)],
      13.6,
      { taperStart: "hairline", taperEnd: "blunt" }
    );
    pushStroke(
      [
        G(0.358, 0.668, 1.08),
        G(0.448, 0.608, 1.22),
        G(0.506, 0.626, 1.12),
        G(0.405, 0.665, 0.86),
        G(0.498, 0.642, 1.08),
        G(0.422, 0.698, 1.06),
        G(0.346, 0.752, 1.26, true),
        G(0.438, 0.702, 1.04),
        G(0.538, 0.744, 1.24),
        G(0.628, 0.694, 0.14),
      ],
      13.8,
      { taperStart: "sharp", taperEnd: "needle" }
    );

    const handoffPt = G(0.482, 0.775);
    return {
      nextY: handoffPt.y,
      roofBottomY: G(0.022, 0.948).y,
      wingSpanL: 252,
      wingSpanR: 264,
    };
  }

  // ===========================================================================
  // 模式 B：正统朱砂手抄符书行草「敕令」合文大伞盖（采用真迹紧结草书骨法，潇洒劲健不松散！）
  // ===========================================================================
  const boxTop = curY - 12;
  const boxW = 428;
  const boxH = 312;
  const C = (gx, gy, p = 1.0, sharp = false) => ({
    x: cx + (gx - 0.485) * boxW,
    y: boxTop + gy * boxH,
    p,
    sharp,
  });

  // (1) 左「束」行草紧结折仰横 + 顶兜游丝盘左撇
  pushStroke(
    [
      C(0.26, 0.145, 0.88),
      C(0.24, 0.228, 1.3, true),
      C(0.315, 0.192, 1.14),
      C(0.392, 0.16, 0.98),
    ],
    11.4,
    { taperStart: "sharp", taperEnd: "flick" }
  );
  pushStroke(
    [
      C(0.392, 0.16, 0.58),
      C(0.358, 0.106, 0.48),
      C(0.326, 0.18, 0.72),
      C(0.316, 0.265, 0.94),
      C(0.452, 0.215, 0.88),
      C(0.458, 0.242, 0.98),
      C(0.21, 0.378, 0.16),
    ],
    9.4,
    { taperStart: "hairline", taperEnd: "needle", feibai: Math.max(0.42, state.feibai * 1.1) }
  );
  // 「束」中轴劲竖挑钩连游丝入右「攵」
  pushStroke(
    [
      C(0.372, 0.125, 1.28),
      C(0.365, 0.28, 1.12),
      C(0.358, 0.445, 1.2, true),
      C(0.294, 0.412, 0.86, true),
      C(0.445, 0.305, 0.62),
      C(0.462, 0.362, 0.72),
      C(0.442, 0.292, 0.38),
    ],
    10.8,
    { taperStart: 0.06, taperEnd: "flick" }
  );

  // (2) 右「攵」高耸顿头折肩 + 一气呵成鹤翼长撇化作「令」字左盖！
  pushStroke(
    [
      C(0.568, 0.086, 1.24),
      C(0.585, 0.11, 1.32),
      C(0.576, 0.245, 1.14),
      C(0.498, 0.276, 0.88),
      C(0.608, 0.205, 0.86),
      C(0.654, 0.232, 1.28),
    ],
    12.4,
    { taperStart: 0.06, taperEnd: "blunt" }
  );
  pushStroke(
    [
      C(0.654, 0.232, 1.26),
      C(0.548, 0.322, 1.1),
      C(0.425, 0.448, 1.12),
      C(0.28, 0.605, 1.04),
      C(0.145, 0.775, 0.88),
      C(0.045, 0.915, 0.12),
    ],
    14.0,
    { taperStart: 0.08, taperEnd: "needle", feibai: Math.max(0.45, state.feibai * 1.18) }
  );
  // 「攵」右侧精悍行草敛钩（参校图1-03紧凑右收势）
  pushStroke(
    [
      C(0.565, 0.305, 1.08),
      C(0.645, 0.395, 1.18),
      C(0.715, 0.385, 1.12),
      C(0.735, 0.315, 0.22),
    ],
    10.6,
    { taperStart: "sharp", taperEnd: "needle" }
  );

  // (3) 覆天枯笔燕尾重捺（饱含连续羊毫刷丝与潇洒水平燕尾锋！）
  pushStroke(
    [
      C(0.428, 0.452, 0.42),
      C(0.5, 0.502, 0.78),
      C(0.635, 0.625, 1.12),
      C(0.795, 0.765, 1.28),
      C(0.905, 0.825, 1.34),
      C(0.995, 0.848, 0.16),
    ],
    16.2,
    {
      taperStart: "hairline",
      taperEnd: "yanwei",
      feibai: Math.max(0.52, state.feibai * 1.3),
    }
  );

  if (state.inkStyle === "mojidianzhu" || state.fuTou === "riyue") {
    const mp = C(0.32, 0.505);
    const sp = C(0.54, 0.495);
    drawMiniHandMoon(mp.x, mp.y, 14.5, pushStroke);
    drawMiniHandSun(sp.x, sp.y, 14.5, pushStroke);
  }

  // (4) 伞盖下灵动圆转「令」心草书盘云诀（一笔连绵收归中轴交棒给符身！）
  pushStroke(
    [C(0.355, 0.615, 0.38), C(0.442, 0.572, 1.08), C(0.505, 0.582, 1.24)],
    11.4,
    { taperStart: "hairline", taperEnd: "blunt" }
  );
  pushStroke(
    [
      C(0.375, 0.675, 1.06),
      C(0.465, 0.622, 1.2),
      C(0.512, 0.642, 1.1),
      C(0.385, 0.745, 1.18, true),
      C(0.478, 0.715, 1.04),
      C(0.535, 0.775, 1.18),
      C(0.485, 0.855, 0.96),
    ],
    11.6,
    { taperStart: "sharp", taperEnd: "join" }
  );

  const handoffY = C(0.485, 0.855).y;
  return {
    nextY: handoffY,
    roofBottomY: C(0.045, 0.915).y,
    wingSpanL: 188,
    wingSpanR: 218,
  };
}

// 伞檐迷你手书辰砂「月」「日」（还原图10红砂点窍）
function drawMiniHandMoon(x, y, s, pushStroke) {
  pushStroke(
    [
      { x: x - s * 0.35, y: y - s * 0.7, p: 1.0 },
      { x: x - s * 0.45, y: y + s * 0.2, p: 0.95 },
      { x: x - s * 0.75, y: y + s * 0.8, p: 0.3 },
    ],
    3.6,
    { role: "accent", taperStart: "sharp", taperEnd: "needle" }
  );
  pushStroke(
    [
      { x: x - s * 0.32, y: y - s * 0.68, p: 0.9 },
      { x: x + s * 0.42, y: y - s * 0.76, p: 1.15, sharp: true },
      { x: x + s * 0.35, y: y + s * 0.72, p: 1.05, sharp: true },
      { x: x + s * 0.05, y: y + s * 0.52, p: 0.35 },
    ],
    3.6,
    { role: "accent", taperStart: "hairline", taperEnd: "needle" }
  );
  pushStroke(
    [{ x: x - s * 0.3, y: y - s * 0.1, p: 0.9 }, { x: x + s * 0.28, y: y - s * 0.14, p: 1.0 }],
    3.0,
    { role: "accent", taperStart: "sharp", taperEnd: "blunt" }
  );
}

function drawMiniHandSun(x, y, s, pushStroke) {
  pushStroke(
    [
      { x: x - s * 0.45, y: y - s * 0.65, p: 1.0 },
      { x: x - s * 0.4, y: y + s * 0.68, p: 1.0 },
    ],
    3.5,
    { role: "accent", taperStart: "sharp", taperEnd: "blunt" }
  );
  pushStroke(
    [
      { x: x - s * 0.44, y: y - s * 0.64, p: 0.9 },
      { x: x + s * 0.46, y: y - s * 0.72, p: 1.15, sharp: true },
      { x: x + s * 0.4, y: y + s * 0.68, p: 1.05 },
    ],
    3.6,
    { role: "accent", taperStart: "hairline", taperEnd: "flick" }
  );
  pushStroke(
    [{ x: x - s * 0.34, y: y, p: 0.9 }, { x: x + s * 0.34, y: y - s * 0.04, p: 1.0 }],
    3.0,
    { role: "accent", taperStart: "sharp", taperEnd: "blunt" }
  );
  pushStroke(
    [{ x: x - s * 0.36, y: y + s * 0.64, p: 0.95 }, { x: x + s * 0.4, y: y + s * 0.6, p: 1.05 }],
    3.2,
    { role: "accent", taperStart: "sharp", taperEnd: "blunt" }
  );
}

// ---------------------------------------------------------------------------
// 三、一气贯通符身骨架（四大真传手书骨架 + 三款升级道藏经典式）
// ---------------------------------------------------------------------------

function buildUnifiedFuBody(
  w,
  cx,
  canopyInfo,
  state,
  noiseObj,
  pushStroke,
  pushGlyph
) {
  const startY = canopyInfo.nextY;
  const rawChars = Array.from((state.mainText || "鎮宅光明").trim()).slice(0, 12);
  const mode = normalizeBodyMode(state.bodyMode);

  // 两侧护肋小楷夹批（紧贴符身双垂护脚外肋，还原图5《镇宅符》与图7《停丧处》手抄夹注风）
  if (state.sideCouplet) {
    const smallCands =
      state.fontFamily === "custom-daoist"
        ? FONT_REGISTRY["custom-daoist"].candidates
        : SMALL_BRUSH_CANDIDATES;
    const leftChars = Array.from((state.leftWing || "").trim()).slice(0, 10);
    const rightChars = Array.from((state.rightWing || "").trim()).slice(0, 10);
    const ribOffset = mode === "tianmen_dianmo" ? 196 : 168;

    const renderRibNotes = (chars, wx) => {
      if (!chars.length) return;
      const step = Math.min(54, 460 / Math.max(1, chars.length));
      const sy = Math.max(720, startY + 210);
      for (let i = 0; i < chars.length; i++) {
        pushGlyph(chars[i], wx + (i % 2 === 0 ? -1.5 : 1.5), sy + i * step, 38, {
          role: "annotation",
          fontCandidates: smallCands,
          sealScriptOnly: false,
          scaleX: 0.94,
          rotation: (i % 3 - 1) * 0.025,
          feibai: state.feibai * 0.38,
        });
      }
    };
    renderRibNotes(leftChars, cx - ribOffset);
    renderRibNotes(rightChars, cx + ribOffset);
  }

  if (mode === "tianmen_dianmo") {
    return buildTianmenDianmoBody(cx, startY, rawChars, state, pushStroke, pushGlyph);
  }
  if (mode === "panchang_pifeng") {
    return buildPanchangPifengBody(cx, startY, rawChars, state, pushStroke, pushGlyph);
  }
  if (mode === "zhongjian_leiyuan") {
    return buildZhongjianLeiyuanBody(cx, startY, rawChars, state, pushStroke, pushGlyph);
  }
  if (mode === "xingwang_mahua") {
    return buildXingwangMahuaBody(cx, startY, rawChars, state, pushStroke, pushGlyph);
  }
  if (mode === "fuxing") {
    return buildFuxingCompositeBody(cx, startY, rawChars, state, pushStroke, pushGlyph);
  }
  if (mode === "twinpillar") {
    return buildTwinPillarBody(cx, startY, rawChars, state, pushStroke, pushGlyph);
  }
  return buildPureLingbaoCloudScript(cx, startY, rawChars, state, noiseObj, pushStroke, pushGlyph);
}

function normalizeBodyMode(raw) {
  const alias = {
    panchang_pifeng: "panchang_pifeng",
    tianmen_dianmo: "tianmen_dianmo",
    zhongjian_leiyuan: "zhongjian_leiyuan",
    xingwang_mahua: "xingwang_mahua",
    fuxing: "fuxing",
    twinpillar: "twinpillar",
    purecloud: "purecloud",
    // 旧版模式平滑升级为真传手书骨架
    talismanscript: "panchang_pifeng",
    coilingdragon: "zhongjian_leiyuan",
    mandalawheel: "xingwang_mahua",
    calligraphy: "tianmen_dianmo",
  };
  return alias[raw] || "panchang_pifeng";
}

// ===========================================================================
// 真传骨架 A：古本盘肠双垂披风式（图4、图5《死处贴》、图6《孝子带符》、图7《后门》）
// 令底一笔 -> 扁阔弓字盘肠纹 -> 手书雷田 + 左右对称三叠波浪云耳 -> 双垂柳叶长护脚抱住内室行草真言
// ===========================================================================
function buildPanchangPifengBody(cx, startY, rawChars, state, pushStroke, pushGlyph) {
  let y = startY;

  // 1. 令底一笔直转 4 叠扁阔「弓字盘肠纹」
  const folds = state.cloudCoils ? 4 : 2;
  const foldPts = makeFlatBowelFoldsPts(cx, y, 88, 22, folds);
  const lastFold = foldPts[foldPts.length - 1];
  pushStroke(foldPts, 8.6, { taperStart: "flat", taperEnd: "join" });
  y = lastFold.y;

  // 2. 喉部手书「田」字秘窍
  const tianY = y + 36;
  drawHandTianCore(cx, tianY, 36, 28, pushStroke);

  // 3. 自「田」左右下角一笔分出「三叠波浪云耳」，再舒展为长逾六百像素的「双垂柳叶长护脚」！
  const earStartY = tianY + 26;
  const drapeEndY = 1472;

  for (const dir of [-1, 1]) {
    const pts = [{ x: cx + dir * 28, y: earStartY, p: 0.95 }];
    const earWaves = 3;
    for (let k = 0; k < earWaves; k++) {
      const ey = earStartY + 16 + k * 34;
      pts.push({ x: cx + dir * (66 + k * 4), y: ey, p: 1.05 });
      pts.push({ x: cx + dir * 26, y: ey + 17, p: 0.92 });
    }
    const shoulderY = earStartY + earWaves * 34 + 26;
    pts.push({ x: cx + dir * 102, y: shoulderY + 12, p: 1.12 });
    pts.push({ x: cx + dir * 108, y: shoulderY + 210, p: 0.98 });
    pts.push({ x: cx + dir * 116, y: drapeEndY - 120, p: 1.08 });
    pts.push({ x: cx + dir * 134, y: drapeEndY, p: 0.16 });

    pushStroke(pts, 10.2, {
      taperStart: "flat",
      taperEnd: "needle",
      feibai: Math.max(0.28, state.feibai * 0.9),
    });

    // 若开启云雷耳，于长护脚内侧末梢添三枚真圆草书旋圈（还原图5《死处贴》内卷三空心圈！）
    if (state.thunderSpiral) {
      const curlPts = [];
      const baseRx = cx + dir * 116;
      const startCy = drapeEndY - 160;
      for (let c = 0; c < 3; c++) {
        const ly = startCy + c * 38;
        for (let s = 0; s <= 12; s++) {
          const u = (s / 12) * Math.PI * 2;
          curlPts.push({
            x: baseRx - dir * 10 * (1 - Math.cos(u)),
            y: ly + 9 * Math.sin(u) + u * 2.1,
            p: 0.85,
          });
        }
      }
      pushStroke(curlPts, 5.2, { taperStart: "hairline", taperEnd: "flick" });
    }
  }

  // 4. 披风内室：紧凑行草串气真言 + 迷你星罡点窍 + 内敛灵窍符胆
  const chamberTop = earStartY + 3 * 34 + 44;
  const hasCompactDan = state.fuDan && state.fuDan !== "integrated";
  const textBot = hasCompactDan ? 1190 : 1298;
  renderFlowingChamberChars(
    cx,
    chamberTop,
    textBot,
    rawChars,
    state.cloudCoils,
    pushStroke,
    pushGlyph
  );

  // 若开启北斗七星，在内室右侧点缀精致朱砂小北斗（不撑破长护脚气场）
  if (state.dipper) {
    drawMiniConstellation(cx + 68, chamberTop + 56, 1, 7, pushStroke);
  }

  if (hasCompactDan) {
    buildCompactFuDan(cx, 1262, state.fuDan, pushStroke, pushGlyph);
  }

  return { footTopY: 1336, drapeEndY, hasLongDrapes: true };
}

// ===========================================================================
// 真传骨架 B：墨韵天门螺旋双柱点朱式（1:1 神韵还原图10松烟浓墨点朱大符！）
// 狂草敕 + 覆天人字大盖(藏红砂日月) + 令盘云 + 左右三螺旋剑穗高耸双垂柱 + 中宫叠篆主脊 + 双红砂四星斗
// ===========================================================================
function buildTianmenDianmoBody(cx, startY, rawChars, state, pushStroke, pushGlyph) {
  // 1. 左右高耸螺旋三环双垂柱（顶起内弯尖钩 -> 直垂挺拔柱身 -> 360°外旋三枚真圆空心剑穗环 -> 底向外撇出弯刀长尖锋）
  const pillarTopY = startY + 10;
  const pillarBotY = 1465;

  for (const dir of [-1, 1]) {
    const px = cx + dir * 124;
    const pts = [
      // 顶部内敛鹰嘴小尖钩（图10左右柱起首尖钩）
      { x: px - dir * 22, y: pillarTopY + 20, p: 0.22 },
      { x: px - dir * 4, y: pillarTopY, p: 1.05, sharp: true },
      { x: px, y: pillarTopY + 170, p: 1.06 },
    ];

    // 柱身连续 360° 外旋 3 枚真圆空心螺旋圈耳（采用旋轮线参数方程，上下竖直切入无折角、中留清晰空心圆眼！）
    const loopYs = [pillarTopY + 225, pillarTopY + 415, pillarTopY + 595];
    for (let k = 0; k < loopYs.length; k++) {
      const ly = loopYs[k];
      const lr = 16.5 - k * 1.1;
      for (let s = 0; s <= 16; s++) {
        const u = (s / 16) * Math.PI * 2;
        pts.push({
          x: px + dir * lr * (1 - Math.cos(u)),
          y: ly + lr * 0.88 * Math.sin(u) + u * 2.4,
          p: 0.94 + Math.sin((s / 16) * Math.PI) * 0.12,
        });
      }
      if (k < loopYs.length - 1) {
        pts.push({ x: px, y: loopYs[k + 1] - 42, p: 1.04 });
      }
    }

    // 底部柳叶弯刀向外舒展尖锋
    pts.push({ x: px + dir * 4, y: pillarBotY - 148, p: 1.12 });
    pts.push({ x: px + dir * 24, y: pillarBotY - 62, p: 0.82 });
    pts.push({ x: px + dir * 56, y: pillarBotY + 18, p: 0.1 });

    pushStroke(pts, 12.2, {
      taperStart: "sharp",
      taperEnd: "needle",
      feibai: Math.max(0.3, state.feibai),
    });
  }

  // 右柱中腰横挥飞芒剑气一笔（按图10网格复刻：自中宫右翼横穿右柱疾掠而出！）
  pushStroke(
    [
      { x: cx + 46, y: pillarTopY + 236, p: 1.16 },
      { x: cx + 132, y: pillarTopY + 216, p: 0.96 },
      { x: cx + 222, y: pillarTopY + 218, p: 0.1 },
    ],
    9.8,
    { taperStart: "sharp", taperEnd: "needle", feibai: Math.max(0.5, state.feibai * 1.2) }
  );

  // 2. 中宫粗壮镇坛主脊 + 狂草游龙双翼盘环（按图10网格精细复刻圆转草书环，摒弃生硬折角）
  const coreTopY = pillarTopY + 16;
  const coreBotY = 1095;

  // 顶左斗星挑点 + 宽厚抗肩压阵横
  pushStroke(
    [
      { x: cx - 38, y: coreTopY + 6, p: 0.85 },
      { x: cx - 24, y: coreTopY + 26, p: 1.24, sharp: true },
      { x: cx - 10, y: coreTopY + 18, p: 0.45 },
    ],
    10.6,
    { taperStart: "sharp", taperEnd: "flick" }
  );
  pushStroke(
    [
      { x: cx - 86, y: coreTopY + 86, p: 0.45 },
      { x: cx - 36, y: coreTopY + 64, p: 1.14 },
      { x: cx + 76, y: coreTopY + 52, p: 1.3 },
    ],
    14.6,
    { taperStart: "sharp", taperEnd: "blunt" }
  );

  // 贯心中锋擎天主竖（浓墨带枯笔刷丝）
  pushStroke(
    [
      { x: cx + 2, y: coreTopY - 8, p: 1.32 },
      { x: cx - 1, y: (coreTopY + coreBotY) * 0.5, p: 1.08 },
      { x: cx + 1, y: coreBotY + 28, p: 1.18 },
    ],
    17.6,
    { taperStart: 0.06, taperEnd: "flick", feibai: Math.max(0.42, state.feibai) }
  );

  // 左翼草书双空心环游龙丝（按 grid_img10_body 左翼圆润双圈复刻）
  pushStroke(
    [
      { x: cx - 22, y: coreTopY + 68, p: 0.92 },
      { x: cx - 78, y: coreTopY + 108, p: 0.85 },
      { x: cx - 60, y: coreTopY + 162, p: 0.95 },
      { x: cx - 76, y: coreTopY + 132, p: 0.82 },
      { x: cx - 50, y: coreTopY + 206, p: 1.04 },
      { x: cx - 68, y: coreTopY + 298, p: 1.14 },
      { x: cx - 48, y: coreTopY + 308, p: 1.08 },
      { x: cx - 52, y: coreTopY + 238, p: 0.92 },
      { x: cx - 44, y: coreTopY + 312, p: 0.98 },
      { x: cx + 8, y: coreTopY + 356, p: 0.45 },
    ],
    9.6,
    { taperStart: "hairline", taperEnd: "flick", feibai: Math.max(0.45, state.feibai * 1.15) }
  );

  // 右翼草书双环月牙抱肋（按 grid_img10_body 右翼复刻）
  pushStroke(
    [
      { x: cx + 38, y: coreTopY + 138, p: 0.55 },
      { x: cx + 68, y: coreTopY + 94, p: 1.04 },
      { x: cx + 82, y: coreTopY + 124, p: 1.14 },
      { x: cx + 46, y: coreTopY + 216, p: 1.12 },
      { x: cx + 44, y: coreTopY + 308, p: 1.18 },
      { x: cx + 68, y: coreTopY + 278, p: 1.02 },
      { x: cx + 76, y: coreTopY + 204, p: 0.92 },
      { x: cx + 46, y: coreTopY + 224, p: 0.85 },
    ],
    9.8,
    { taperStart: "hairline", taperEnd: "flick", feibai: Math.max(0.45, state.feibai * 1.15) }
  );

  // 将主事真文（如「鎮宅光明」）以全原生多毫束狂草笔画挥毫叠嵌于中脊之上，墨气浑然一体
  const chars = rawChars.slice(0, 6);
  const count = Math.max(1, chars.length);
  const usable = coreBotY - (coreTopY + 86);
  const step = Math.min(94, usable / count);
  const fSize = Math.min(84, Math.max(56, step * 0.94));
  const sy = coreTopY + 94 + (usable - (count - 1) * step) / 2;
  for (let i = 0; i < count; i++) {
    pushGlyph(chars[i], cx + (i % 2 === 0 ? -3 : 4), sy + i * step, fSize, {
      fontKey: "kouzan-sousyo",
      scaleX: 0.88,
      scaleY: 0.96,
      feibai: Math.max(0.45, state.feibai * (0.9 + (i % 3) * 0.2)),
      rotation: (i % 2 === 0 ? -1 : 1) * 0.035,
    });
  }

  // 3. 双胁下腰迷你辰砂四星折线斗（图10点睛之笔：左右两串精致朱红 ○-○-○-○ 星宿！）
  if (state.dipper) {
    drawMiniConstellation(cx - 76, coreBotY - 82, -1, 4, pushStroke);
    drawMiniConstellation(cx + 76, coreBotY - 82, 1, 4, pushStroke);
  }

  return { footTopY: coreBotY + 46, drapeEndY: pillarBotY, hasLongDrapes: true, forceSwordFoot: state.fuJiao === "xuanzhen" };
}

// ===========================================================================
// 真传骨架 C：中剑穿肠雷丸式（图3《借路符/桃汤符》与图5《孝家带符/大门》真传）
// 四芒手书雷丸宝轮 -> 6 叠宽幅弓字盘肠纹 + 中锋长竖一剑穿肠 -> 双垂长护脚抱真言与四星锁煞叉
// ===========================================================================
function buildZhongjianLeiyuanBody(cx, startY, rawChars, state, pushStroke, pushGlyph) {
  // 1. 顶部四芒手书「雷丸宝轮」（双层有机毛笔圆圈 + 四角雷电飞芒 + 内书行草「雷」字）
  const medalY = startY + 66;
  const r = 54;
  pushStroke(makeHandBrushRingPts(cx, medalY, r, r * 0.96), 8.2, {
    taperStart: "sharp",
    taperEnd: "flick",
  });
  if (state.thunderSpiral) {
    pushStroke(makeHandBrushRingPts(cx, medalY, r - 9, (r - 9) * 0.96), 4.8, {
      taperStart: "hairline",
      taperEnd: "flick",
    });
  }
  // 四隅雷火斜芒（还原图3《借路符》雷圈外四道闪电尖刺！）
  for (const [ax, ay] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x0 = cx + ax * r * 0.72;
    const y0 = medalY + ay * r * 0.72;
    pushStroke(
      [
        { x: x0, y: y0, p: 1.05 },
        { x: x0 + ax * 18, y: y0 + ay * 6, p: 0.95, sharp: true },
        { x: x0 + ax * 26, y: y0 + ay * 22, p: 0.2 },
      ],
      6.2,
      { role: "accent", taperStart: "sharp", taperEnd: "needle" }
    );
  }
  pushGlyph("雷", cx, medalY + 2, 66, { scaleX: 0.96, scaleY: 0.94 });

  // 2. 六叠宽幅「弓字盘肠纹」 + 中锋铁线一剑穿肠！
  const coilStartY = medalY + r + 8;
  const folds = 6;
  const foldPitch = 25;
  const foldPts = makeFlatBowelFoldsPts(cx, coilStartY, 108, foldPitch, folds);
  const coilEndY = foldPts[foldPts.length - 1].y;
  pushStroke(foldPts, 8.8, { taperStart: "sharp", taperEnd: "join" });

  // 一剑穿肠中锋长竖（自雷丸底直刺而下！）
  pushStroke(
    [
      { x: cx, y: coilStartY - 8, p: 1.24 },
      { x: cx, y: coilEndY + 42, p: 0.35 },
    ],
    12.8,
    { taperStart: 0.06, taperEnd: "needle" }
  );

  // 3. 自盘肠末折圆润溜肩一笔分披「双垂长护脚」（还原图3《借路符》与图5《孝家带符》顺滑圆肩长垂线！）
  const drapeEndY = 1468;
  for (const dir of [-1, 1]) {
    pushStroke(
      [
        { x: cx, y: coilEndY + 2, p: 0.92 },
        { x: cx + dir * 74, y: coilEndY + 10, p: 1.02 },
        { x: cx + dir * 104, y: coilEndY + 42, p: 1.08 },
        { x: cx + dir * 110, y: coilEndY + 230, p: 0.98 },
        { x: cx + dir * 130, y: drapeEndY, p: 0.14 },
      ],
      10.2,
      { taperStart: "flat", taperEnd: "needle" }
    );
  }

  // 4. 下室紧凑行草真文 + 四星锁煞交叉符（图5《孝家带符》下室 ○-X-○ 秘窍）
  const chamberTop = coilEndY + 48;
  const hasStarCross = state.dipper;
  const textBot = hasStarCross ? 1218 : 1300;
  renderFlowingChamberChars(
    cx,
    chamberTop,
    textBot,
    rawChars,
    false,
    pushStroke,
    pushGlyph
  );

  if (hasStarCross) {
    drawFourStarCrossLock(cx, 1278, 42, pushStroke);
  } else if (state.fuDan && state.fuDan !== "integrated") {
    buildCompactFuDan(cx, 1272, state.fuDan, pushStroke, pushGlyph);
  }

  return { footTopY: 1340, drapeEndY, hasLongDrapes: true };
}

// ===========================================================================
// 真传骨架 D：星网麻花步罡穿字式（图2、图7《房门/过道门/又房门》与图9《北帝敕下》真传）
// 星辰斜格空心圈天罗网 (◇+○) -> 三叠麻花 ∞ 双环结 -> 双垂护脚内「步罡星索折线穿字」
// ===========================================================================
function buildXingwangMahuaBody(cx, startY, rawChars, state, pushStroke, pushGlyph) {
  let curY = startY + 14;

  // 1. 星辰斜格天罗网（3×3 交叉斜剑菱格网，外缘端点皆缀手书朱砂小空心星圈 ○）
  const gridH = 148;
  const gridW = 104;
  drawHollowStarDiamondNet(cx, curY, gridW, gridH, pushStroke);
  curY += gridH + 18;

  // 2. 一笔三叠「麻花 ∞ 蝴蝶双环结」（还原图7《又房门》与图9左符空心舒展的三叠麻花双环结！）
  if (state.cloudCoils) {
    const mahuaPts = makeFigureEightPts(cx, curY + 50, 84, 29, 3);
    pushStroke(mahuaPts, 6.2, { taperStart: "sharp", taperEnd: "flick" });
    curY += 116;
  } else {
    drawHandTianCore(cx, curY + 34, 38, 28, pushStroke);
    curY += 76;
  }

  // 3. 圆肩一笔双垂长护脚（还原图9《北帝敕下》横冠下分披圆肩双垂弧线！）
  const drapeEndY = 1468;
  pushStroke(
    [{ x: cx - 104, y: curY + 6, p: 1.02 }, { x: cx + 106, y: curY, p: 1.14 }],
    9.2,
    { taperStart: "sharp", taperEnd: "blunt" }
  );
  for (const dir of [-1, 1]) {
    pushStroke(
      [
        { x: cx + dir * 4, y: curY + 14, p: 0.92 },
        { x: cx + dir * 74, y: curY + 22, p: 1.02 },
        { x: cx + dir * 102, y: curY + 56, p: 1.08 },
        { x: cx + dir * 112, y: curY + 246, p: 0.98 },
        { x: cx + dir * 134, y: drapeEndY, p: 0.15 },
      ],
      10.0,
      { taperStart: "flat", taperEnd: "needle" }
    );
  }

  // 4. 内室行草真文 + 步罡踏斗「○-折线-○」穿字星索（还原图7《过道门》与图5左一符！）
  const chamberTop = curY + 46;
  const chamberBot = 1300;
  renderFlowingChamberChars(
    cx,
    chamberTop,
    chamberBot,
    rawChars,
    false,
    pushStroke,
    pushGlyph
  );

  if (state.dipper) {
    const zigNodes = [
      { x: cx + 56, y: chamberTop + 16 },
      { x: cx - 64, y: chamberTop + 108 },
      { x: cx + 66, y: chamberTop + 202 },
      { x: cx - 62, y: chamberTop + 294 },
      { x: cx + 56, y: chamberTop + 382 },
    ].filter((pt) => pt.y <= chamberBot + 24);

    for (let i = 0; i < zigNodes.length - 1; i++) {
      pushTrimmedSegment(zigNodes[i], zigNodes[i + 1], 9.0, 4.2, pushStroke, {
        role: "accent",
        opacity: 0.88,
      });
    }
    for (const nd of zigNodes) {
      pushStroke(makeHandBrushRingPts(nd.x, nd.y, 8.2, 7.8), 4.2, {
        role: "accent",
        taperStart: "sharp",
        taperEnd: "flick",
      });
    }
  }

  return { footTopY: 1336, drapeEndY, hasLongDrapes: true };
}

// ===========================================================================
// 升级经典式 E：道藏雨渐耳鬼脚聚形复文式（全高反差手书折肩笔法重绘）
// ===========================================================================
function buildFuxingCompositeBody(cx, startY, rawChars, state, pushStroke, pushGlyph) {
  const topY = startY + 14;
  const chars = rawChars.length > 0 ? rawChars.slice(0, 8) : ["鎮", "宅", "光", "明"];

  // 1. 手书宽博「雨字宝盖」
  pushStroke(
    [{ x: cx - 102, y: topY + 8, p: 1.05 }, { x: cx + 106, y: topY, p: 1.2 }],
    12.5,
    { taperStart: "sharp", taperEnd: "blunt" }
  );
  pushStroke(
    [
      { x: cx - 134, y: topY + 34, p: 0.95 },
      { x: cx - 144, y: topY + 108, p: 1.16, sharp: true },
      { x: cx - 114, y: topY + 84, p: 0.3 },
    ],
    11.5,
    { taperStart: "sharp", taperEnd: "needle" }
  );
  pushStroke(
    [
      { x: cx - 132, y: topY + 36, p: 0.9 },
      { x: cx + 6, y: topY + 24, p: 0.98 },
      { x: cx + 138, y: topY + 32, p: 1.26, sharp: true },
      { x: cx + 132, y: topY + 112, p: 1.08, sharp: true },
      { x: cx + 98, y: topY + 82, p: 0.25 },
    ],
    12.8,
    { taperStart: "hairline", taperEnd: "needle" }
  );
  pushStroke(
    [{ x: cx - 2, y: topY + 4, p: 1.18 }, { x: cx - 4, y: topY + 118, p: 0.35 }],
    10.8,
    { taperStart: 0.08, taperEnd: "needle" }
  );
  for (const [dx, dy] of [[-72, 58], [-64, 88], [64, 58], [74, 88]]) {
    pushStroke(
      [{ x: cx + dx - 12, y: topY + dy - 5, p: 0.95 }, { x: cx + dx + 13, y: topY + dy + 8, p: 0.35 }],
      8.0,
      { taperStart: "sharp", taperEnd: "flick" }
    );
  }

  // 2. 左廓「氵」行草流云三挑 + 右廓「渐耳」长悬针天柱
  const midTop = topY + 132;
  const midBot = midTop + 390;
  pushStroke([{ x: cx - 134, y: midTop + 26, p: 0.95 }, { x: cx - 108, y: midTop + 52, p: 1.15 }], 9.5, { taperStart: "sharp", taperEnd: "flick" });
  pushStroke([{ x: cx - 138, y: midTop + 132, p: 0.95 }, { x: cx - 110, y: midTop + 158, p: 1.15 }], 9.5, { taperStart: "sharp", taperEnd: "flick" });
  pushStroke(
    [
      { x: cx - 138, y: midTop + 312, p: 1.05 },
      { x: cx - 126, y: midTop + 346, p: 1.22, sharp: true },
      { x: cx - 96, y: midTop + 238, p: 0.24 },
    ],
    10.5,
    { taperStart: "sharp", taperEnd: "needle" }
  );
  pushStroke(
    [{ x: cx - 98, y: midTop + 6, p: 1.05 }, { x: cx - 94, y: midBot - 12, p: 0.95 }],
    8.5,
    { taperStart: "sharp", taperEnd: "blunt" }
  );

  // 右「耳」悬针直贯
  pushStroke([{ x: cx + 78, y: midTop + 10, p: 1.05 }, { x: cx + 142, y: midTop + 2, p: 1.2 }], 10.8, { taperStart: "sharp", taperEnd: "blunt" });
  pushStroke([{ x: cx + 90, y: midTop + 10, p: 1.0 }, { x: cx + 90, y: midBot - 52, p: 0.95 }], 8.5, { taperStart: "sharp", taperEnd: "blunt" });
  pushStroke([{ x: cx + 92, y: midTop + 112, p: 0.9 }, { x: cx + 124, y: midTop + 106, p: 1.0 }], 7.4, { taperStart: "sharp", taperEnd: "blunt" });
  pushStroke([{ x: cx + 92, y: midTop + 214, p: 0.9 }, { x: cx + 124, y: midTop + 208, p: 1.0 }], 7.4, { taperStart: "sharp", taperEnd: "blunt" });
  pushStroke([{ x: cx + 76, y: midBot - 44, p: 1.15 }, { x: cx + 138, y: midBot - 68, p: 0.5 }], 9.6, { taperStart: "sharp", taperEnd: "flick" });
  pushStroke([{ x: cx + 128, y: midTop + 4, p: 1.24 }, { x: cx + 128, y: midBot + 62, p: 0.16 }], 12.6, { taperStart: 0.06, taperEnd: "needle" });

  // 3. 中宫叠字合文核
  const coreCx = cx - 6;
  const coreCy = (midTop + midBot) * 0.5;
  const n = chars.length;
  if (n <= 3) {
    renderFlowingChamberChars(coreCx, midTop + 20, midBot - 24, chars, false, pushStroke, pushGlyph);
  } else if (n === 4) {
    pushStroke([{ x: coreCx, y: midTop + 22, p: 1.0 }, { x: coreCx, y: midBot - 22, p: 0.9 }], 6.2, { opacity: 0.65, taperEnd: "needle" });
    pushStroke([{ x: coreCx - 76, y: coreCy, p: 0.95 }, { x: coreCx + 76, y: coreCy - 4, p: 1.05 }], 6.2, { opacity: 0.65, taperEnd: "blunt" });
    const qPos = [
      [coreCx + 40, coreCy - 86],
      [coreCx + 40, coreCy + 88],
      [coreCx - 40, coreCy - 86],
      [coreCx - 40, coreCy + 88],
    ];
    for (let i = 0; i < 4; i++) {
      pushGlyph(chars[i], qPos[i][0], qPos[i][1], 84, { scaleX: 0.82, scaleY: 0.95 });
    }
  } else {
    const half = Math.ceil(n / 2);
    renderFlowingChamberChars(coreCx + 40, midTop + 22, midBot - 24, chars.slice(0, half), false, pushStroke, pushGlyph, 68);
    renderFlowingChamberChars(coreCx - 40, midTop + 22, midBot - 24, chars.slice(half), false, pushStroke, pushGlyph, 68);
  }

  // 4. 下承「鬼脚」长弯钩 + 烈火四挑点
  pushStroke(
    [
      { x: cx - 96, y: midBot - 16, p: 1.05 },
      { x: cx - 82, y: midBot + 54, p: 1.14, sharp: true },
      { x: cx + 18, y: midBot + 66, p: 1.18 },
      { x: cx + 124, y: midBot + 56, p: 1.22, sharp: true },
      { x: cx + 148, y: midBot - 4, p: 0.22 },
    ],
    12.2,
    { taperStart: "sharp", taperEnd: "needle" }
  );

  if (state.dipper) {
    drawMiniConstellation(cx + 158, midTop + 70, 1, 7, pushStroke);
  }
  if (state.fuDan && state.fuDan !== "integrated") {
    buildCompactFuDan(cx, midBot + 142, state.fuDan, pushStroke, pushGlyph);
    return { footTopY: midBot + 222, drapeEndY: midBot + 66, hasLongDrapes: false };
  }

  return { footTopY: midBot + 108, drapeEndY: midBot + 66, hasLongDrapes: false };
}

// ===========================================================================
// 升级经典式 F：上清双轨玉字佩箓式（双垂披风护柱 + 中轴麻花联珠结）
// ===========================================================================
function buildTwinPillarBody(cx, startY, rawChars, state, pushStroke, pushGlyph) {
  const topY = startY + 18;
  const drapeEndY = 1458;
  let padded = [...rawChars];
  if (padded.length <= 4) {
    const ausp = ["萬", "神", "咸", "聽"];
    while (padded.length < 8) {
      padded.push(ausp[padded.length - rawChars.length] || "吉");
    }
  }
  const half = Math.ceil(padded.length / 2);
  const rightCol = padded.slice(0, half);
  const leftCol = padded.slice(half);

  // 圆肩双垂长护框
  for (const dir of [-1, 1]) {
    pushStroke(
      [
        { x: cx + dir * 4, y: topY, p: 0.9 },
        { x: cx + dir * 88, y: topY + 10, p: 1.04 },
        { x: cx + dir * 124, y: topY + 46, p: 1.1 },
        { x: cx + dir * 128, y: topY + 340, p: 0.98 },
        { x: cx + dir * 144, y: drapeEndY, p: 0.15 },
      ],
      10.2,
      { taperStart: "flat", taperEnd: "needle" }
    );
  }

  // 中轴游丝与双麻花如意结
  pushStroke(
    [{ x: cx, y: topY + 8, p: 0.95 }, { x: cx, y: 1290, p: 0.35 }],
    5.4,
    { opacity: 0.72, taperStart: "sharp", taperEnd: "needle" }
  );
  for (const ky of [topY + 220, topY + 470]) {
    pushStroke(makeFigureEightPts(cx, ky, 26, 12, 1), 5.2, {
      role: "accent",
      taperStart: "hairline",
      taperEnd: "flick",
    });
  }

  renderFlowingChamberChars(cx + 66, topY + 58, 1280, rightCol, false, pushStroke, pushGlyph, 74);
  renderFlowingChamberChars(cx - 66, topY + 58, 1280, leftCol, false, pushStroke, pushGlyph, 74);

  return { footTopY: 1352, drapeEndY, hasLongDrapes: true };
}

// ===========================================================================
// 升级经典式 G：灵宝赤书纯云篆天书式（还原图2中符、图6《房门》一笔天书秘篆！）
// ===========================================================================
function buildPureLingbaoCloudScript(
  cx,
  startY,
  rawChars,
  state,
  noiseObj,
  pushStroke,
  pushGlyph
) {
  let y = startY + 20;

  // 1. 图6《房门》斜贯三杠剑衡星圈杆
  pushStroke(
    [{ x: cx - 106, y: y + 48, p: 1.05 }, { x: cx + 112, y: y - 4, p: 0.35 }],
    7.8,
    { taperStart: "sharp", taperEnd: "needle" }
  );
  pushStroke(makeHandBrushRingPts(cx, y + 22, 18, 16), 6.8, {
    role: "accent",
    taperStart: "sharp",
    taperEnd: "flick",
  });
  for (const off of [-68, -54, -40, 44, 58, 72]) {
    const ty = y + 22 - off * 0.23;
    pushStroke(
      [{ x: cx + off - 3, y: ty - 13, p: 0.95 }, { x: cx + off + 3, y: ty + 13, p: 0.85 }],
      5.2,
      { taperStart: "sharp", taperEnd: "flick" }
    );
  }
  y += 88;

  // 2. 四旋龙舟盘云托（图6《房门》四连环舟底座）
  const boatPts = [
    { x: cx - 84, y: y, p: 1.05 },
    { x: cx + 78, y: y - 8, p: 1.15 },
  ];
  pushStroke(boatPts, 8.2, { taperStart: "sharp", taperEnd: "blunt" });
  const loopRow = [{ x: cx - 64, y: y - 16, p: 1.0 }];
  for (let i = 0; i < 4; i++) {
    const lx = cx - 54 + i * 34;
    loopRow.push({ x: lx, y: y + 36, p: 1.05 });
    loopRow.push({ x: lx + 16, y: y + 18, p: 0.9 });
    loopRow.push({ x: lx + 4, y: y + 38, p: 1.02 });
  }
  loopRow.push({ x: cx + 92, y: y - 12, p: 1.18, sharp: true });
  loopRow.push({ x: cx + 102, y: y + 34, p: 0.25 });
  pushStroke(loopRow, 7.6, { taperStart: "sharp", taperEnd: "needle" });
  y += 86;

  // 3. 图2中符：手书雷田宝圈 + 三叠麻花 ∞ 结 + 双垂护索
  pushStroke(makeHandBrushRingPts(cx, y + 54, 52, 48), 8.2, {
    taperStart: "sharp",
    taperEnd: "flick",
  });
  const seedCh = rawChars[0] || "霐";
  pushGlyph(seedCh, cx, y + 56, 66);
  y += 128;

  pushStroke(makeFigureEightPts(cx, y + 54, 76, 28, 3), 6.2, {
    taperStart: "hairline",
    taperEnd: "flick",
  });
  y += 126;

  // 4. 下部云篆化生字与单侧长护垂锋（图2中符左垂长锋）
  pushStroke(
    [
      { x: cx - 16, y: y - 10, p: 0.95 },
      { x: cx - 86, y: y + 32, p: 1.08 },
      { x: cx - 94, y: 1450, p: 0.16 },
    ],
    9.4,
    { taperStart: "hairline", taperEnd: "needle" }
  );

  const tailChars = rawChars.length > 1 ? rawChars.slice(1, 5) : ["罡", "炁"];
  renderFlowingChamberChars(cx + 8, y + 20, 1295, tailChars, true, pushStroke, pushGlyph, 72);

  return { footTopY: 1332, drapeEndY: 1450, hasLongDrapes: true };
}

// ---------------------------------------------------------------------------
// 四、内室紧凑灵窍符胆（精炼手书比例，嵌于双垂护脚内腔而不割裂气脉）
// ---------------------------------------------------------------------------

function buildCompactFuDan(cx, cy, type, pushStroke, pushGlyph) {
  if (!type || type === "integrated") return;

  if (type === "jinguang") {
    const r = 24;
    pushStroke(makeHandBrushRingPts(cx, cy - 14, r, r), 6.2, { role: "accent" });
    pushStroke(makeHandBrushRingPts(cx - 18, cy + 12, r, r), 6.2);
    pushStroke(makeHandBrushRingPts(cx + 18, cy + 12, r, r), 6.2);
    pushGlyph("炁", cx, cy + 4, 42);
  } else if (type === "wulei") {
    const s = 28;
    for (const off of [-11, 11]) {
      pushStroke([{ x: cx + off, y: cy - s, p: 1.05 }, { x: cx + off, y: cy + s, p: 0.4 }], 6.8, { taperStart: "sharp", taperEnd: "needle" });
      pushStroke([{ x: cx - s, y: cy + off, p: 1.05 }, { x: cx + s, y: cy + off, p: 1.1 }], 6.8, { taperStart: "sharp", taperEnd: "blunt" });
    }
  } else if (type === "bagua") {
    pushStroke(makeHandBrushRingPts(cx, cy, 34, 32), 6.8);
    pushStroke(
      [
        { x: cx, y: cy - 32, p: 0.9 },
        { x: cx + 16, y: cy - 16, p: 1.0 },
        { x: cx - 16, y: cy + 16, p: 1.0 },
        { x: cx, y: cy + 32, p: 0.85 },
      ],
      6.0,
      { taperStart: "hairline", taperEnd: "flick" }
    );
    pushStroke([{ x: cx - 8, y: cy - 12, p: 1.1 }], 7.5, { role: "accent" });
    pushStroke([{ x: cx + 8, y: cy + 12, p: 1.1 }], 7.5, { role: "accent" });
  } else if (type === "baozhu") {
    pushStroke(makeHandBrushRingPts(cx, cy + 6, 30, 28), 7.2);
    pushStroke(
      [{ x: cx - 22, y: cy - 18, p: 0.85 }, { x: cx, y: cy - 54, p: 1.15, sharp: true }, { x: cx + 22, y: cy - 18, p: 0.85 }],
      6.8,
      { role: "accent", taperStart: "sharp", taperEnd: "flick" }
    );
  } else if (type === "hulu") {
    pushStroke(makeHandBrushRingPts(cx, cy - 22, 18, 17), 6.6);
    pushStroke(makeHandBrushRingPts(cx, cy + 16, 28, 26), 7.4);
    pushGlyph("炁", cx, cy + 18, 36);
  } else if (type === "qixingjian") {
    pushStroke([{ x: cx - 44, y: cy - 22, p: 0.95 }, { x: cx, y: cy - 30, p: 1.15 }, { x: cx + 44, y: cy - 22, p: 0.95 }], 7.8, { taperStart: "sharp", taperEnd: "flick" });
    pushStroke([{ x: cx, y: cy - 48, p: 1.22 }, { x: cx, y: cy + 56, p: 0.18 }], 10.5, { taperStart: 0.06, taperEnd: "needle" });
  } else {
    // ziwei
    pushStroke(makeSpiralPts(cx, cy, 46, 24, 1.35, true), 7.2, { taperStart: "sharp", taperEnd: "needle" });
    pushGlyph("罡", cx, cy + 2, 52);
  }
}

// ---------------------------------------------------------------------------
// 五、真传符脚结煞五式（古本剑齿四杠叉煞 + 丶厶丶三角玄字结 / 图10中锋悬针穿云长剑）
// ---------------------------------------------------------------------------

function buildFuJiaoAndIncantation(
  cx,
  bodyInfo,
  state,
  pushStroke,
  pushGlyph
) {
  const footTop = bodyInfo.footTopY || 1358;
  const jiao = normalizeFuJiaoType(state.fuJiao, state.bodyMode);

  if (jiao === "chasha") {
    // 图2~7 & 图9 最地道传世手抄符书收煞规制：
    // 1. 行草「煞」字 + 凌厉「乂」交叉斩煞剑 + 四端各三道剑齿短横杠
    const shaY = footTop + 46;
    pushGlyph("煞", cx, shaY, 76, { scaleX: 0.96, scaleY: 0.96 });

    const arm = 58;
    // 左上 -> 右下 斩煞斜剑
    pushStroke(
      [
        { x: cx - arm, y: shaY - arm * 0.82, p: 1.12 },
        { x: cx + arm, y: shaY + arm * 0.82, p: 0.25 },
      ],
      6.8,
      { role: "accent", taperStart: "sharp", taperEnd: "needle" }
    );
    // 右上 -> 左下 斩煞斜剑
    pushStroke(
      [
        { x: cx + arm, y: shaY - arm * 0.82, p: 1.12 },
        { x: cx - arm, y: shaY + arm * 0.82, p: 0.25 },
      ],
      6.8,
      { role: "accent", taperStart: "sharp", taperEnd: "needle" }
    );

    // 四端各加三道垂直于剑锋的「剑齿锁煞短杠」（还原图2、图3、图4、图6、图7原貌！）
    const corners = [
      [-1, -0.82],
      [1, -0.82],
      [-1, 0.82],
      [1, 0.82],
    ];
    for (const [dx, dy] of corners) {
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      for (let t = 0; t < 3; t++) {
        const dist = 34 + t * 8.5;
        const bx = cx + ux * dist;
        const by = shaY + uy * dist;
        pushStroke(
          [
            { x: bx - px * 9.5, y: by - py * 9.5, p: 1.0 },
            { x: bx + px * 9.5, y: by + py * 9.5, p: 0.85 },
          ],
          3.8,
          { role: "accent", taperStart: "sharp", taperEnd: "flick" }
        );
      }
    }

    // 2. 底端收口：「丶 厶 丶」三角玄字收煞结（古本符书十符九用之真传结尾！）
    drawTriangularClosingKnot(cx, shaY + 114, 1.0, pushStroke);
  } else if (jiao === "xuanzhen") {
    // 图10 真传：仰月剑格 + 草书盘折护手 + 中锋粗转极尖「悬针穿云长剑」！
    const gy = footTop + 14;
    // 仰月弯弧托
    pushStroke(
      [
        { x: cx - 72, y: gy - 16, p: 0.85 },
        { x: cx, y: gy + 24, p: 1.24 },
        { x: cx + 76, y: gy - 18, p: 0.35 },
      ],
      13.5,
      { taperStart: "sharp", taperEnd: "needle" }
    );
    // 中段短横与下部宽折剑格（还原图10下端横折十字格与左右小短截锋）
    pushStroke(
      [{ x: cx - 36, y: gy + 58, p: 1.05 }, { x: cx + 38, y: gy + 52, p: 1.15 }],
      11.2,
      { taperStart: "sharp", taperEnd: "blunt" }
    );
    pushStroke(
      [
        { x: cx - 64, y: gy + 96, p: 1.08 },
        { x: cx + 56, y: gy + 88, p: 1.22, sharp: true },
        { x: cx - 44, y: gy + 134, p: 1.08, sharp: true },
        { x: cx + 68, y: gy + 124, p: 1.18 },
      ],
      12.4,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    // 左右剑格锁锋小竖截（图10左下双短截与右下三爪截！）
    pushStroke(
      [{ x: cx - 98, y: gy + 134, p: 0.9 }, { x: cx - 54, y: gy + 126, p: 1.1 }],
      8.8,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    pushStroke(
      [{ x: cx - 78, y: gy + 114, p: 1.05 }, { x: cx - 76, y: gy + 146, p: 0.4 }],
      7.2,
      { taperStart: "sharp", taperEnd: "needle" }
    );
    for (const rxOff of [58, 76]) {
      pushStroke(
        [{ x: cx + rxOff, y: gy + 106, p: 1.05 }, { x: cx + rxOff - 4, y: gy + 148, p: 0.25 }],
        7.6,
        { taperStart: "sharp", taperEnd: "needle" }
      );
    }

    // 镇魂中锋大悬针（自仰月心一柱直劈至 y=1596，粗壮起顿、劲挺收成极细银针尖！）
    pushStroke(
      [
        { x: cx, y: gy - 6, p: 1.32 },
        { x: cx, y: gy + 135, p: 1.14 },
        { x: cx, y: Math.min(1612, gy + 262), p: 0.08 },
      ],
      19.5,
      { taperStart: 0.06, taperEnd: "needle", feibai: state.feibai * 0.7 }
    );
  } else if (jiao === "mahua_jing") {
    // 图2中符真传：连环麻花双环 + 手书「井」字金锁 + 丶厶丶收煞结
    pushStroke(makeFigureEightPts(cx, footTop + 30, 52, 24, 2), 6.0, {
      taperStart: "hairline",
      taperEnd: "flick",
    });
    const jy = footTop + 106;
    for (const off of [-14, 14]) {
      pushStroke([{ x: cx - 34, y: jy + off, p: 1.0 }, { x: cx + 36, y: jy + off - 4, p: 1.12 }], 7.2, { taperStart: "sharp", taperEnd: "blunt" });
      pushStroke([{ x: cx + off, y: jy - 34, p: 1.12 }, { x: cx + off - 2, y: jy + 38, p: 0.3 }], 7.4, { taperStart: "sharp", taperEnd: "needle" });
    }
    drawTriangularClosingKnot(cx, jy + 82, 0.96, pushStroke);
  } else if (jiao === "sizong") {
    // 手书灵动「四纵五横」（微带斜势与出锋锐气，拒绝死板棋盘格）+ 底收丶厶丶
    const left = cx - 64;
    const right = cx + 64;
    const top = footTop + 12;
    const bot = footTop + 134;

    for (let i = 0; i < 4; i++) {
      const vx = left + ((right - left) * i) / 3;
      pushStroke(
        [{ x: vx + 2, y: top, p: 1.14 }, { x: vx - 2, y: bot, p: 0.25 }],
        8.2,
        { taperStart: "sharp", taperEnd: "needle" }
      );
    }
    for (let j = 0; j < 5; j++) {
      const hy = top + 14 + ((bot - top - 28) * j) / 4;
      pushStroke(
        [{ x: left - 16, y: hy + 4, p: 1.0 }, { x: right + 18, y: hy - 4, p: 1.14 }],
        7.6,
        { taperStart: "sharp", taperEnd: "flick" }
      );
    }
    drawTriangularClosingKnot(cx, bot + 52, 0.95, pushStroke);
  } else {
    // lianhua / jubaopen：一笔盘绕瑞莲如意座 + 垂露悬针
    const ly = footTop + 68;
    pushStroke(makeFigureEightPts(cx, ly, 64, 22, 1), 8.2, {
      taperStart: "hairline",
      taperEnd: "flick",
    });
    pushStroke(
      [
        { x: cx - 84, y: ly + 18, p: 0.85 },
        { x: cx, y: ly + 44, p: 1.2 },
        { x: cx + 86, y: ly + 16, p: 0.45 },
      ],
      10.2,
      { taperStart: "sharp", taperEnd: "flick" }
    );
    pushStroke(
      [{ x: cx, y: ly - 32, p: 1.2 }, { x: cx, y: ly + 138, p: 0.16 }],
      12.4,
      { taperStart: 0.06, taperEnd: "needle" }
    );
  }

  // 结煞祝咒：清劲小行楷双胁夹祝（位于符脚两侧外沿，不挤占中锋收煞结）
  const incText = (state.incantationText || "").trim();
  if (incText) {
    const smallCands =
      state.fontFamily === "custom-daoist"
        ? FONT_REGISTRY["custom-daoist"].candidates
        : SMALL_BRUSH_CANDIDATES;
    const chars = Array.from(incText);
    const half = Math.ceil(chars.length / 2);
    const rightCol = chars.slice(0, half);
    const leftCol = chars.slice(half);
    const colOffset = 204;

    const drawIncCol = (arr, colX) => {
      if (!arr.length) return;
      const step = Math.min(38, 236 / Math.max(1, arr.length));
      const sy = footTop - 16;
      for (let i = 0; i < arr.length; i++) {
        pushGlyph(arr[i], colX, sy + i * step, 31, {
          role: "annotation",
          fontCandidates: smallCands,
          sealScriptOnly: false,
          scaleX: 0.94,
          feibai: state.feibai * 0.36,
          opacity: 0.88,
        });
      }
    };

    drawIncCol(rightCol, cx + colOffset);
    drawIncCol(leftCol, cx - colOffset);
  }
}

function normalizeFuJiaoType(raw, bodyMode) {
  if (raw === "chasha" || raw === "xuanzhen" || raw === "mahua_jing" || raw === "sizong" || raw === "lianhua") {
    return raw;
  }
  if (raw === "sanjian") return "xuanzhen";
  if (raw === "jubaopen") return "lianhua";
  return bodyMode === "tianmen_dianmo" ? "xuanzhen" : "chasha";
}

// ---------------------------------------------------------------------------
// 题记与手书构件几何生成辅助器
// ---------------------------------------------------------------------------

function buildRitualColophons(w, state, pushStroke, pushGlyph) {
  const smallCands =
    state.fontFamily === "custom-daoist"
      ? FONT_REGISTRY["custom-daoist"].candidates
      : ["SlideyouranLocal", "YujiMaiLocal", "BakudaiLocal", "KouzanMouhituFont"];

  const drawMarginLine = (str, colX) => {
    const chars = Array.from((str || "").trim()).slice(0, 16);
    if (!chars.length) return;

    pushStroke([{ x: colX, y: 78, p: 0.95 }], 5.8, {
      role: "accent",
      opacity: 0.68,
    });

    const maxSpan = 330;
    const step = Math.min(22.5, maxSpan / Math.max(1, chars.length));
    const startY = 96;
    for (let i = 0; i < chars.length; i++) {
      pushGlyph(chars[i], colX, startY + i * step, 20, {
        role: "annotation",
        fontCandidates: smallCands,
        sealScriptOnly: false,
        scaleX: 0.94,
        feibai: state.feibai * 0.28,
        opacity: 0.78,
      });
    }
  };

  if (state.dateColophonText) {
    drawMarginLine(state.dateColophonText, w - 66);
  }
  if (state.devoteeColophonText) {
    drawMarginLine(state.devoteeColophonText, 66);
  }
}

// 内室行草串气排字：模拟道士一气蘸墨疾书的浓枯呼吸（每三字一蘸墨，由浓润渐生飞白刷痕）与上下游丝牵连
function renderFlowingChamberChars(
  cx,
  topY,
  botY,
  chars,
  connectSilk,
  pushStroke,
  pushGlyph,
  maxFontOverride = 84
) {
  const list = chars.length > 0 ? chars.slice(0, 9) : ["平", "安"];
  const count = list.length;
  const span = Math.max(80, botY - topY);
  const step = Math.min(102, span / count);
  const fSize = Math.min(maxFontOverride, Math.max(46, step * 0.93));
  const sy = topY + (span - (count - 1) * step) / 2;

  for (let i = 0; i < count; i++) {
    const dipPhase = i % 3; // 0: 新蘸饱墨, 1: 健劲中墨, 2: 渴笔飞白
    const sway = ((i % 3) - 1) * 4.2;
    const rot = (i % 2 === 0 ? -1 : 1) * 0.036;
    const sizeMod = dipPhase === 0 ? 1.04 : dipPhase === 2 ? 0.95 : 1.0;
    const cy = sy + i * step;

    pushGlyph(list[i], cx + sway, cy, fSize * sizeMod, {
      scaleX: 0.96,
      scaleY: 0.98,
      rotation: rot,
      feibai: dipPhase === 0 ? 0.34 : dipPhase === 1 ? 0.48 : 0.68,
    });

    if (connectSilk && i < count - 1) {
      pushStroke(
        [
          { x: cx + sway - 2, y: cy + fSize * 0.34, p: 0.85 },
          { x: cx - sway * 0.6, y: cy + step * 0.52, p: 0.6 },
          { x: cx + (((i + 1) % 3) - 1) * 4.2, y: cy + step - fSize * 0.36, p: 0.45 },
        ],
        2.8,
        { taperStart: "hairline", taperEnd: "hairline", opacity: 0.72, feibai: 0.75 }
      );
    }
  }
}

// 古本符脚标志性「丶 厶 丶」三角玄字收煞结（图2~7 & 图9通用真传符尾）
function drawTriangularClosingKnot(cx, cy, scale, pushStroke) {
  // 顶起短斜顿点
  pushStroke(
    [
      { x: cx - 8 * scale, y: cy - 34 * scale, p: 0.9 },
      { x: cx + 10 * scale, y: cy - 22 * scale, p: 1.2 },
    ],
    8.6 * scale,
    { taperStart: "sharp", taperEnd: "flick" }
  );
  // 一笔盘折三角「厶 / 玄」底结
  pushStroke(
    [
      { x: cx + 8 * scale, y: cy - 18 * scale, p: 1.05 },
      { x: cx - 28 * scale, y: cy + 16 * scale, p: 1.18, sharp: true },
      { x: cx + 26 * scale, y: cy + 10 * scale, p: 1.12 },
      { x: cx + 12 * scale, y: cy - 4 * scale, p: 0.85 },
      { x: cx + 32 * scale, y: cy + 20 * scale, p: 1.22 },
    ],
    9.2 * scale,
    { taperStart: "sharp", taperEnd: "flick" }
  );
  // 左右护煞外挑双飞点（丶   丶）
  pushStroke(
    [
      { x: cx - 44 * scale, y: cy - 2 * scale, p: 0.85 },
      { x: cx - 64 * scale, y: cy + 16 * scale, p: 1.18 },
    ],
    8.2 * scale,
    { role: "accent", taperStart: "sharp", taperEnd: "flick" }
  );
  pushStroke(
    [
      { x: cx + 46 * scale, y: cy - 2 * scale, p: 0.85 },
      { x: cx + 66 * scale, y: cy + 16 * scale, p: 1.18 },
    ],
    8.2 * scale,
    { role: "accent", taperStart: "sharp", taperEnd: "flick" }
  );
}

// 扁阔顺滑手书「弓字盘肠叠纹」
function makeFlatBowelFoldsPts(cx, startY, halfW, rowPitch, folds) {
  const pts = [{ x: cx, y: startY, p: 0.95 }];
  let curY = startY + 10;
  for (let i = 0; i < folds; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const w = halfW * (0.94 + (i / Math.max(1, folds)) * 0.12);
    pts.push({ x: cx + dir * w * 0.86, y: curY, p: 0.96 });
    pts.push({ x: cx + dir * w, y: curY + rowPitch * 0.5, p: 1.06 });
    pts.push({ x: cx + dir * w * 0.84, y: curY + rowPitch, p: 0.96 });
    curY += rowPitch;
  }
  pts.push({ x: cx, y: curY + 8, p: 0.94 });
  return pts;
}

// 手书行草「田」字秘窍
function drawHandTianCore(cx, cy, hw, hh, pushStroke) {
  pushStroke(
    [
      { x: cx - hw, y: cy - hh, p: 1.02 },
      { x: cx + hw, y: cy - hh - 4, p: 1.2, sharp: true },
      { x: cx + hw * 0.88, y: cy + hh, p: 1.06, sharp: true },
      { x: cx - hw * 0.86, y: cy + hh + 2, p: 1.04, sharp: true },
      { x: cx - hw, y: cy - hh + 4, p: 0.75 },
    ],
    8.4,
    { taperStart: "sharp", taperEnd: "flick" }
  );
  pushStroke(
    [{ x: cx - hw * 0.78, y: cy, p: 0.92 }, { x: cx + hw * 0.78, y: cy - 3, p: 1.05 }],
    7.2,
    { taperStart: "sharp", taperEnd: "blunt" }
  );
  pushStroke(
    [{ x: cx, y: cy - hh * 0.9, p: 1.08 }, { x: cx - 1, y: cy + hh * 0.95, p: 0.85 }],
    7.6,
    { taperStart: "sharp", taperEnd: "flick" }
  );
}

// 一笔连绵多叠「麻花 ∞ 蝴蝶双环结」（每叠各自拥有饱满空心双叶环，绝不粘连成黑条！）
function makeFigureEightPts(cx, cy, halfW, perLoopH = 28, loops = 3) {
  const pts = [];
  const stepsPerLoop = 36;
  const totalSteps = loops * stepsPerLoop;
  const advancePerLoop = perLoopH * 0.78;
  const totalAdvance = loops * advancePerLoop;
  const startY = cy - totalAdvance * 0.5;
  const lobeAmpY = perLoopH * 0.44;

  for (let i = 0; i <= totalSteps; i++) {
    const uLoop = i / stepsPerLoop;
    const theta = uLoop * Math.PI * 2;
    const x = cx + Math.sin(theta) * halfW;
    const y = startY + uLoop * advancePerLoop - Math.sin(theta * 2) * lobeAmpY;
    pts.push({
      x,
      y,
      p: 0.8 + Math.abs(Math.cos(theta)) * 0.24,
    });
  }
  return pts;
}

// 辅助：在两个空心星圈之间画连接游丝（自动退让两端星圈半径，保持圆心空灵不穿破）
function pushTrimmedSegment(p1, p2, trimR, width, pushStroke, extraOpts = {}) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const d = Math.hypot(dx, dy);
  if (d <= trimR * 2 + 2) return;
  const ux = dx / d;
  const uy = dy / d;
  pushStroke(
    [
      { x: p1.x + ux * trimR, y: p1.y + uy * trimR, p: 0.9 },
      { x: p2.x - ux * trimR, y: p2.y - uy * trimR, p: 0.9 },
    ],
    width,
    { taperStart: "flat", taperEnd: "blunt", ...extraOpts }
  );
}

// 星辰斜格空心星圈天罗网（图7《房门》与图9《北帝敕下时》真传：3×3 交叉斜菱格 + 端点空心星圈 ○）
function drawHollowStarDiamondNet(cx, topY, halfW, height, pushStroke) {
  const cy = topY + height * 0.5;
  const stepX = halfW * 0.37;
  const stepY = height * 0.195;
  const reach = 1.38;
  const ringReach = 1.54;

  const mapUV = (u, v) => ({
    x: cx + (u - v) * stepX,
    y: cy + (u + v) * stepY,
  });

  const ringNodes = [];
  for (const k of [-1, 0, 1]) {
    // NE -> SW 平行斜剑线
    const a1 = mapUV(k, -reach);
    const a2 = mapUV(k, reach);
    pushStroke(
      [
        { x: a1.x, y: a1.y, p: 0.95 },
        { x: a2.x, y: a2.y, p: 0.95 },
      ],
      4.4,
      { taperStart: "flat", taperEnd: "blunt" }
    );
    ringNodes.push(mapUV(k, -ringReach), mapUV(k, ringReach));

    // NW -> SE 平行斜剑线
    const b1 = mapUV(-reach, k);
    const b2 = mapUV(reach, k);
    pushStroke(
      [
        { x: b1.x, y: b1.y, p: 0.95 },
        { x: b2.x, y: b2.y, p: 0.95 },
      ],
      4.4,
      { taperStart: "flat", taperEnd: "blunt" }
    );
    ringNodes.push(mapUV(-ringReach, k), mapUV(ringReach, k));
  }

  // 外缘各端点逐一缀上手书朱砂小空心星圈 ○（去重相近顶角）
  const drawn = [];
  for (const pt of ringNodes) {
    if (drawn.some((q) => Math.hypot(q.x - pt.x, q.y - pt.y) < 11)) continue;
    drawn.push(pt);
    pushStroke(makeHandBrushRingPts(pt.x, pt.y, 6.2, 5.8), 3.4, {
      role: "accent",
      taperStart: "sharp",
      taperEnd: "flick",
    });
  }
}

// 四星交叉锁煞符（图5《孝家带符》下室 ○-X-○，交叉线精准衔接空心圈外缘）
function drawFourStarCrossLock(cx, cy, arm, pushStroke) {
  const centerPt = { x: cx, y: cy };
  const corners = [
    { x: cx - arm, y: cy - arm },
    { x: cx + arm, y: cy - arm },
    { x: cx - arm, y: cy + arm },
    { x: cx + arm, y: cy + arm },
  ];
  for (const cpt of corners) {
    pushTrimmedSegment(centerPt, cpt, 7.6, 4.6, pushStroke, { role: "accent" });
  }
  for (const pt of [centerPt, ...corners]) {
    pushStroke(makeHandBrushRingPts(pt.x, pt.y, 7.0, 6.6), 3.6, {
      role: "accent",
      taperStart: "sharp",
      taperEnd: "flick",
    });
  }
}

// 迷你朱砂星斗折线图（图10下腰精致红砂四星/七星斗：小空心圆圈 + 细丝连线不穿圆心）
function drawMiniConstellation(baseX, topY, dir, starCount, pushStroke) {
  const offsets4 = [
    [0, 0],
    [-16 * dir, 22],
    [6 * dir, 44],
    [-12 * dir, 70],
    [10 * dir, 94],
  ];
  const offsets7 = [
    [-6 * dir, 0],
    [14 * dir, 30],
    [8 * dir, 62],
    [-10 * dir, 92],
    [4 * dir, 126],
    [18 * dir, 158],
    [-6 * dir, 190],
  ];
  const raw = starCount <= 4 ? offsets4 : offsets7;
  const stars = raw.map(([dx, dy]) => ({ x: baseX + dx, y: topY + dy }));

  for (let i = 0; i < stars.length - 1; i++) {
    pushTrimmedSegment(stars[i], stars[i + 1], 4.8, 2.6, pushStroke, {
      role: "accent",
      opacity: 0.92,
    });
  }
  for (const st of stars) {
    pushStroke(makeHandBrushRingPts(st.x, st.y, 4.6, 4.4), 2.7, {
      role: "accent",
      taperStart: "sharp",
      taperEnd: "flick",
    });
  }
}

// 自然手写椭圆笔圈（带真实手腕微偏心与收笔交叠飞锋，彻底告别圆规正圆！）
function makeHandBrushRingPts(cx, cy, rx, ry, steps = 18) {
  const pts = [];
  for (let i = 0; i <= steps + 2; i++) {
    const u = i / steps;
    const a = -Math.PI * 0.65 + u * Math.PI * 2;
    const asym = 1 + Math.sin(a * 2 + 0.6) * 0.055;
    pts.push({
      x: cx + Math.cos(a) * rx * asym,
      y: cy + Math.sin(a) * ry * (2 - asym),
      p: 0.82 + Math.sin(u * Math.PI) * 0.28,
    });
  }
  return pts;
}

function makeSpiralPts(cx, cy, rStart, rEnd, turns = 1.6, clockwise = true) {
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
      p: 1.06 - t * 0.4,
    });
  }
  return pts;
}
