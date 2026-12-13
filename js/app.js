// 道藏符箓 · 主控制器 (v2.0 纯手书线条与真传一笔骨架升级版)

import {
  PRESET_CATEGORIES,
  TALISMAN_PRESETS,
  SECRET_CHARS,
  ANATOMY_EXPLANATIONS,
} from "./presets.js?v=11";
import {
  createNoise2D,
  renderPaperSurface,
  buildDecklePaperPath,
  clearGlyphSupportCache,
} from "./brush-engine.js?v=11";
import {
  composeTalismanOps,
  executeRenderOp,
  getResolvedSeals,
} from "./talisman-composer.js?v=11";
import {
  getDaoistCalendarInfo,
  buildDevoteeInscription,
} from "./lunar-ganzhi.js?v=11";

const canvas = document.getElementById("talismanCanvas");
const ctx = canvas.getContext("2d");

const paperCache = document.createElement("canvas");
paperCache.width = canvas.width;
paperCache.height = canvas.height;
const paperCtx = paperCache.getContext("2d");

// 独立透明墨层：支持多毫束飞白与宣纸纤维砂眼咬合（destination-out），叠合后完整透出底层真实手工纸肌理
const inkCache = document.createElement("canvas");
inkCache.width = canvas.width;
inkCache.height = canvas.height;
const inkCtx = inkCache.getContext("2d");

const calInfo = getDaoistCalendarInfo(new Date());

const state = {
  seed: 20261213,
  activeCat: "all",
  activePresetId: "tianmen_mo",
  mainText: "鎮宅光明",
  bodyMode: "tianmen_dianmo",
  fontFamily: "kouzan-sousyo",
  fuTou: "sanqing_ticks",
  chiLing: "chiling",
  dipper: true,
  cloudCoils: true,
  thunderSpiral: true,
  sideCouplet: false,
  leftWing: "乾元亨利",
  rightWing: "家宅永安",
  fuDan: "integrated",
  fuJiao: "xuanzhen",
  incantationText: "",
  paperStyle: "caoban",
  inkStyle: "mojidianzhu",
  brushWeight: 1.0,
  feibai: 0.42,
  aging: 0.38,
  deckleEdge: true,
  borderFrame: false,
  sealType: "none",
  sealMode: "bottom",
  sealDistress: 0.45,
  sealOffsets: {},
  enableColophon: false,
  dateColophonMode: "classic",
  dateColophonText: calInfo.classicColophon,
  honorific: "信士",
  devoteeName: "",
  devoteeSuffix: "齋沐奉請",
  devoteeColophonText: buildDevoteeInscription("信士", "", "齋沐奉請"),
  handStrokes: [],
  handDrawMode: false,
  handBrushSize: 9,
};

let noiseObj = createNoise2D(state.seed);
let paperDirty = true;
let animFrameId = null;

function initUI() {
  // 1. 左侧分栏 Tab
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      document
        .querySelectorAll(".tab-content")
        .forEach((sec) => sec.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      document.getElementById(btn.dataset.tab)?.classList.add("active");
    });
  });

  // 2. 符谱门类筛选按钮 + 十六符谱网格
  renderCategoryBar();
  renderPresetGrid();

  // 3. 十二道家古讳字快捷插入栏
  const secretBar = document.getElementById("secretCharBar");
  SECRET_CHARS.forEach(({ char, tip }) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "char-chip";
    chip.textContent = char;
    chip.title = tip;
    chip.addEventListener("click", () => {
      const inp = document.getElementById("inputMainText");
      if (Array.from(inp.value).length < 12) {
        inp.value += char;
        state.mainText = inp.value;
        requestRender();
      }
    });
    secretBar.appendChild(chip);
  });

  // 4. 表单项双向同步
  const optClassic = document.getElementById("optClassicColophon");
  const optDetailed = document.getElementById("optDetailedColophon");
  if (optClassic) optClassic.textContent = `道历吉旦款：${calInfo.classicColophon}`;
  if (optDetailed) optDetailed.textContent = `朔望吉时款：${calInfo.detailedColophon}`;

  bindCheckbox("chkEnableColophon", (v) => {
    state.enableColophon = v;
    document.getElementById("colophonConfigBox").classList.toggle("hidden", !v);
  });

  const selDateMode = document.getElementById("selectDateColophonMode");
  const customDateInp = document.getElementById("inputCustomDateColophon");
  selDateMode.addEventListener("change", () => {
    state.dateColophonMode = selDateMode.value;
    if (selDateMode.value === "custom") {
      customDateInp.classList.remove("hidden");
      if (!customDateInp.value) customDateInp.value = calInfo.classicColophon;
      state.dateColophonText = customDateInp.value;
      customDateInp.focus();
    } else {
      customDateInp.classList.add("hidden");
      state.dateColophonText =
        selDateMode.value === "detailed"
          ? calInfo.detailedColophon
          : calInfo.classicColophon;
    }
    requestRender();
  });
  customDateInp.addEventListener("input", () => {
    state.dateColophonText = customDateInp.value;
    requestRender();
  });

  const syncDevotee = () => {
    state.honorific = document.getElementById("selectHonorific").value;
    state.devoteeName = document.getElementById("inputDevoteeName").value;
    state.devoteeSuffix = document.getElementById("selectDevoteeSuffix").value;
    state.devoteeColophonText = buildDevoteeInscription(
      state.honorific,
      state.devoteeName,
      state.devoteeSuffix
    );
    requestRender();
  };
  document.getElementById("selectHonorific").addEventListener("change", syncDevotee);
  document.getElementById("inputDevoteeName").addEventListener("input", syncDevotee);
  document
    .getElementById("selectDevoteeSuffix")
    .addEventListener("change", syncDevotee);

  bindInput("inputMainText", "input", (v) => {
    state.mainText = v || "道炁長存";
  });
  bindInput("selectBodyMode", "change", (v) => (state.bodyMode = v));
  bindInput("selectFontFamily", "change", (v) => {
    state.fontFamily = v;
    preloadSelectedFontAndRender(v);
  });
  bindInput("selectFuTou", "change", (v) => {
    state.fuTou = v;
    updateLorePanel();
  });
  bindInput("selectChiLing", "change", (v) => {
    state.chiLing = v;
    updateLorePanel();
  });
  bindCheckbox("chkDipper", (v) => (state.dipper = v));
  bindCheckbox("chkCloudCoils", (v) => (state.cloudCoils = v));
  bindCheckbox("chkThunderSpiral", (v) => (state.thunderSpiral = v));
  bindCheckbox("chkSideCouplet", (v) => {
    state.sideCouplet = v;
    document.getElementById("sideCoupletInputs").classList.toggle("hidden", !v);
  });
  bindInput("inputLeftWing", "input", (v) => (state.leftWing = v));
  bindInput("inputRightWing", "input", (v) => (state.rightWing = v));

  bindInput("selectFuDan", "change", (v) => {
    state.fuDan = v;
    updateLorePanel();
  });
  bindInput("selectFuJiao", "change", (v) => {
    state.fuJiao = v;
    updateLorePanel();
  });

  const selInc = document.getElementById("selectIncantation");
  const customInc = document.getElementById("inputCustomIncantation");
  selInc.addEventListener("change", () => {
    if (selInc.value === "custom") {
      customInc.classList.remove("hidden");
      customInc.focus();
      state.incantationText = customInc.value;
    } else {
      customInc.classList.add("hidden");
      state.incantationText = selInc.value;
    }
    requestRender();
  });
  customInc.addEventListener("input", () => {
    state.incantationText = customInc.value;
    requestRender();
  });

  // 纸墨材质与法印
  bindInput("selectPaperStyle", "change", (v) => {
    state.paperStyle = v;
    paperDirty = true;
  });
  bindInput("selectInkStyle", "change", (v) => (state.inkStyle = v));

  bindSlider("rangeBrushWeight", "valBrushWeight", (num) => {
    state.brushWeight = num;
    return num < 0.9 ? "瘦劲" : num > 1.18 ? "丰厚" : "适中";
  });
  bindSlider("rangeFeibai", "valFeibai", (num) => {
    state.feibai = num;
    return `${Math.round(num * 100)}%`;
  });
  bindSlider("rangeAging", "valAging", (num) => {
    state.aging = num;
    paperDirty = true;
    return `${Math.round(num * 100)}%`;
  });

  bindCheckbox("chkDeckleEdge", (v) => {
    state.deckleEdge = v;
    paperDirty = true;
  });
  bindCheckbox("chkBorderFrame", (v) => {
    state.borderFrame = v;
    paperDirty = true;
  });

  bindInput("selectSealType", "change", (v) => {
    state.sealType = v;
    updateLorePanel();
  });
  bindInput("selectSealMode", "change", (v) => {
    state.sealMode = v;
    state.sealOffsets = {};
  });
  bindSlider("rangeSealDistress", "valSealDistress", (num) => {
    state.sealDistress = num;
    return num < 0.3 ? "清晰" : num > 0.62 ? "沧桑" : "古朴";
  });

  // 5. 自定义本地字体载入
  document
    .getElementById("inputCustomFont")
    .addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const buf = await file.arrayBuffer();
        const face = new FontFace("CustomDaoistFont", buf);
        await face.load();
        document.fonts.add(face);
        clearGlyphSupportCache();

        const opt = document.getElementById("optCustomFont");
        opt.disabled = false;
        opt.textContent = `自定义：${file.name.replace(/\.[^.]+$/, "")}`;
        const sel = document.getElementById("selectFontFamily");
        sel.value = "custom-daoist";
        state.fontFamily = "custom-daoist";
        setStatus(`已成功载入本地字体「${file.name}」，已切换为该字库渲染。`);
        requestRender();
      } catch (err) {
        setStatus(`载入字体失败，请确认文件为有效的 .ttf / .otf / .woff2 格式。`);
        console.error(err);
      }
    });

  // 6. 顶部核心仪式与导出按钮
  document
    .getElementById("btnAnimateDraw")
    .addEventListener("click", playStrokeAnimation);
  document.getElementById("btnReseedQi").addEventListener("click", () => {
    state.seed = Math.floor(Math.random() * 90000000) + 10000000;
    noiseObj = createNoise2D(state.seed);
    paperDirty = true;
    setStatus("已重新演化羊毫飞白丝缕、积墨浓淡与手工纸纤维分布。");
    requestRender();
  });

  document.getElementById("btnToggleHandDraw").addEventListener("click", () => {
    setHandDrawMode(!state.handDrawMode);
  });
  document.getElementById("btnExitHandDraw").addEventListener("click", () => {
    setHandDrawMode(false);
  });
  document.getElementById("rangeHandSize").addEventListener("input", (e) => {
    state.handBrushSize = parseFloat(e.target.value);
  });
  document.getElementById("btnUndoStroke").addEventListener("click", () => {
    state.handStrokes.pop();
    requestRender();
  });
  document.getElementById("btnClearStrokes").addEventListener("click", () => {
    state.handStrokes = [];
    requestRender();
  });

  document
    .getElementById("btnExportTalisman")
    .addEventListener("click", () => exportImage("clean"));
  document
    .getElementById("btnExportScroll")
    .addEventListener("click", () => exportImage("scroll"));

  initCanvasPointerInteractions();
}

function renderCategoryBar() {
  const bar = document.getElementById("presetCatBar");
  bar.innerHTML = "";
  PRESET_CATEGORIES.forEach((cat) => {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = `cat-pill ${cat.id === state.activeCat ? "active" : ""}`;
    pill.textContent = cat.label;
    pill.addEventListener("click", () => {
      state.activeCat = cat.id;
      renderCategoryBar();
      renderPresetGrid();
    });
    bar.appendChild(pill);
  });
}

function renderPresetGrid() {
  const presetGrid = document.getElementById("presetGrid");
  presetGrid.innerHTML = "";
  const list =
    state.activeCat === "all"
      ? TALISMAN_PRESETS
      : TALISMAN_PRESETS.filter((p) => p.cat === state.activeCat);

  list.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `preset-btn ${
      preset.id === state.activePresetId ? "active" : ""
    }`;
    btn.dataset.id = preset.id;
    btn.innerHTML = `
      <span class="preset-name">${preset.name}</span>
      <span class="preset-lineage">${preset.lineage}</span>
    `;
    btn.addEventListener("click", () => applyPreset(preset.id));
    presetGrid.appendChild(btn);
  });
}

function bindInput(id, evt, handler) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener(evt, () => {
    handler(el.value);
    requestRender();
  });
}

function bindCheckbox(id, handler) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("change", () => {
    handler(el.checked);
    requestRender();
  });
}

function bindSlider(id, valId, formatter) {
  const el = document.getElementById(id);
  const valEl = document.getElementById(valId);
  if (!el) return;
  el.addEventListener("input", () => {
    const label = formatter(parseFloat(el.value));
    if (valEl) valEl.textContent = label;
    requestRender();
  });
}

async function warmupCoreFonts() {
  if (!document.fonts) return;
  const targets = [
    '36px "BakudaiLocal"',
    '36px "YujiMaiLocal"',
    '36px "YujiBokuLocal"',
    '36px "SlideqiuhongLocal"',
    '36px "SlidexiaxingLocal"',
    '36px "SlideyouranLocal"',
    '36px "XuandongLocal"',
    '36px "DaoistSigiLocal"',
    '36px "KouzanMouhituFont"',
    '36px "KouzanBrushFontSousyo"',
    '36px "aoyagisosekifont"',
    '36px "Chong Xi Small Seal"',
  ];
  await Promise.allSettled(
    targets.map((spec) =>
      document.fonts.load(spec, "鎮宅光明玉帝北帝吾奉太上雷霆掃退百邪道經師寶")
    )
  );
  clearGlyphSupportCache();
  requestRender();
}

async function preloadSelectedFontAndRender(fontKey) {
  if (document.fonts) {
    const sample = `${state.mainText}${state.leftWing}${state.rightWing}${state.incantationText}玉帝北帝吾奉太上雷霆敕令道經師寶`;
    const map = {
      "kouzan-gyosho": "KouzanMouhituFont",
      bakudai: "BakudaiLocal",
      "kouzan-sousyo": "KouzanBrushFontSousyo",
      aoyagi: "aoyagisosekifont",
      "yuji-mai": "YujiMaiLocal",
      "yuji-boku": "YujiBokuLocal",
      "chongxi-seal": "Chong Xi Small Seal",
      "slide-qiuhong": "SlideqiuhongLocal",
      "slide-xiaxing": "SlidexiaxingLocal",
      xuandong: "XuandongLocal",
      "zhi-mang": "Zhi Mang Xing",
      "liu-jian": "Liu Jian Mao Cao",
      "daoist-sigi": "DaoistSigiLocal",
    };
    const fName = map[fontKey];
    if (fName) {
      await Promise.allSettled([document.fonts.load(`48px "${fName}"`, sample)]);
      clearGlyphSupportCache();
    }
  }
  requestRender();
}

function applyPreset(presetId) {
  const p = TALISMAN_PRESETS.find((item) => item.id === presetId);
  if (!p) return;

  state.activePresetId = p.id;
  state.mainText = p.mainText;
  state.bodyMode = p.bodyMode;
  if (state.fontFamily !== "custom-daoist") {
    state.fontFamily = p.fontFamily;
  }
  state.fuTou = p.fuTou;
  state.chiLing = p.chiLing;
  state.dipper = p.dipper;
  state.cloudCoils = p.cloudCoils;
  state.thunderSpiral = p.thunderSpiral;
  state.sideCouplet = p.sideCouplet;
  state.leftWing = p.leftWing;
  state.rightWing = p.rightWing;
  state.fuDan = p.fuDan;
  state.fuJiao = p.fuJiao;
  state.incantationText = p.incantation ?? "";
  state.paperStyle = p.paperStyle;
  state.inkStyle = p.inkStyle;
  state.sealType = p.sealType;
  state.sealMode = p.sealMode;
  state.borderFrame = Boolean(p.borderFrame);
  state.enableColophon = Boolean(p.enableColophon);
  state.sealOffsets = {};
  paperDirty = true;

  renderPresetGrid();
  document.getElementById("inputMainText").value = state.mainText;
  document.getElementById("selectBodyMode").value = state.bodyMode;
  document.getElementById("selectFontFamily").value = state.fontFamily;
  document.getElementById("selectFuTou").value = state.fuTou;
  document.getElementById("selectChiLing").value = state.chiLing;
  document.getElementById("chkDipper").checked = state.dipper;
  document.getElementById("chkCloudCoils").checked = state.cloudCoils;
  document.getElementById("chkThunderSpiral").checked = state.thunderSpiral;
  document.getElementById("chkSideCouplet").checked = state.sideCouplet;
  document
    .getElementById("sideCoupletInputs")
    .classList.toggle("hidden", !state.sideCouplet);
  document.getElementById("inputLeftWing").value = state.leftWing;
  document.getElementById("inputRightWing").value = state.rightWing;
  document.getElementById("selectFuDan").value = state.fuDan;
  document.getElementById("selectFuJiao").value = state.fuJiao;
  document.getElementById("chkBorderFrame").checked = state.borderFrame;
  document.getElementById("chkEnableColophon").checked = state.enableColophon;
  document
    .getElementById("colophonConfigBox")
    .classList.toggle("hidden", !state.enableColophon);

  const selInc = document.getElementById("selectIncantation");
  const incVal = p.incantation ?? "";
  const hasOption = Array.from(selInc.options).some((o) => o.value === incVal);
  if (hasOption) {
    selInc.value = incVal;
    document.getElementById("inputCustomIncantation").classList.add("hidden");
  } else {
    selInc.value = "custom";
    const ci = document.getElementById("inputCustomIncantation");
    ci.value = incVal;
    ci.classList.remove("hidden");
  }

  document.getElementById("selectPaperStyle").value = state.paperStyle;
  document.getElementById("selectInkStyle").value = state.inkStyle;
  document.getElementById("selectSealType").value = state.sealType;
  document.getElementById("selectSealMode").value = state.sealMode;

  updateLorePanel(p);
  setStatus(`已切换至「${p.name}」（${p.lineage}）。`);
  preloadSelectedFontAndRender(state.fontFamily);
}

function updateLorePanel(presetObj) {
  const p =
    presetObj ||
    TALISMAN_PRESETS.find((item) => item.id === state.activePresetId) ||
    TALISMAN_PRESETS[0];
  document.getElementById("loreLineageTag").textContent = p.lineage;
  document.getElementById("loreTitle").textContent = p.name;
  document.getElementById("loreSummary").textContent = p.summary;

  const tou =
    ANATOMY_EXPLANATIONS.fuTou[state.fuTou] ||
    ANATOMY_EXPLANATIONS.fuTou.sanqing_ticks;
  const ling =
    ANATOMY_EXPLANATIONS.chiLing[state.chiLing] ||
    ANATOMY_EXPLANATIONS.chiLing.chiling;
  const dan =
    ANATOMY_EXPLANATIONS.fuDan[state.fuDan] ||
    ANATOMY_EXPLANATIONS.fuDan.integrated;
  const jiao =
    ANATOMY_EXPLANATIONS.fuJiao[state.fuJiao] ||
    ANATOMY_EXPLANATIONS.fuJiao.xuanzhen;
  const seal =
    ANATOMY_EXPLANATIONS.seal[state.sealType] ||
    ANATOMY_EXPLANATIONS.seal.none;

  const items = [
    { part: "一 · 符头", title: tou.name, desc: tou.desc },
    { part: "二 · 宣谕", title: ling.name, desc: ling.desc },
    { part: "三 · 藏窍", title: dan.name, desc: dan.desc },
    { part: "四 · 符脚", title: jiao.name, desc: jiao.desc },
    { part: "五 · 法印", title: seal.title, desc: seal.desc },
  ];

  const listEl = document.getElementById("anatomyList");
  listEl.innerHTML = items
    .map(
      (it) => `
      <div class="anatomy-item">
        <div class="anatomy-head">
          <span>${it.title}</span>
          <span class="anatomy-part-tag">${it.part}</span>
        </div>
        <p class="anatomy-desc">${it.desc}</p>
      </div>
    `
    )
    .join("");
}

function ensurePaperCached() {
  if (!paperDirty) return;
  renderPaperSurface(
    paperCtx,
    paperCache.width,
    paperCache.height,
    {
      paperStyle: state.paperStyle,
      aging: state.aging,
      deckleEdge: state.deckleEdge,
      borderFrame: state.borderFrame,
    },
    noiseObj
  );
  paperDirty = false;
}

function cancelAnimationIfRunning() {
  if (animFrameId !== null) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
}

function compositeInkAndPaper(sealOps = []) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(paperCache, 0, 0);

  ctx.save();
  buildDecklePaperPath(
    ctx,
    canvas.width,
    canvas.height,
    noiseObj,
    state.deckleEdge
  );
  ctx.clip();
  ctx.drawImage(inkCache, 0, 0);
  for (const sop of sealOps) {
    executeRenderOp(ctx, sop, noiseObj);
  }
  ctx.restore();
}

function renderTalismanNow() {
  cancelAnimationIfRunning();
  ensurePaperCached();

  inkCtx.clearRect(0, 0, inkCache.width, inkCache.height);
  const ops = composeTalismanOps(canvas.width, canvas.height, state, noiseObj);
  const sealOps = [];
  for (const op of ops) {
    if (op.kind === "seal") {
      sealOps.push(op);
    } else {
      executeRenderOp(inkCtx, op, noiseObj);
    }
  }
  compositeInkAndPaper(sealOps);
}

let renderQueued = false;
function requestRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    renderTalismanNow();
  });
}

function playStrokeAnimation() {
  cancelAnimationIfRunning();
  ensurePaperCached();

  inkCtx.clearRect(0, 0, inkCache.width, inkCache.height);
  const ops = composeTalismanOps(canvas.width, canvas.height, state, noiseObj);
  const drawnSeals = [];
  let idx = 0;
  setStatus("正在存思运炁，按道门手书笔顺自符头至符脚逐笔挥毫……");

  compositeInkAndPaper([]);

  let lastTime = performance.now();
  function step(now) {
    if (idx >= ops.length) {
      animFrameId = null;
      setStatus("一笔贯通，灵符告成！");
      return;
    }

    const op = ops[idx];
    const delay = op.kind === "seal" ? 300 : op.kind === "glyph" ? 105 : 44;

    if (now - lastTime >= delay) {
      lastTime = now;
      if (op.kind === "seal") {
        drawnSeals.push(op);
      } else {
        executeRenderOp(inkCtx, op, noiseObj);
      }
      compositeInkAndPaper(drawnSeals);
      idx++;
    }
    animFrameId = requestAnimationFrame(step);
  }

  animFrameId = requestAnimationFrame(step);
}

function setHandDrawMode(enabled) {
  state.handDrawMode = enabled;
  document.getElementById("btnToggleHandDraw").classList.toggle("active", enabled);
  document.getElementById("handDrawToolbar").classList.toggle("hidden", !enabled);
  canvas.classList.toggle("hand-drawing", enabled);
  setStatus(
    enabled
      ? "亲手点朱模式：按住鼠标或触控板即可在符纸上挥毫添笔、辰砂点朱开光。"
      : "已退出手绘模式。若开启了法印，您可直接拖动符上朱印调整钤印位置。"
  );
}

function getCanvasCoords(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
    y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function initCanvasPointerInteractions() {
  let activeHandStroke = null;
  let draggingSealId = null;
  let dragOffset = { dx: 0, dy: 0 };

  canvas.addEventListener("pointerdown", (e) => {
    const pt = getCanvasCoords(e);

    if (state.handDrawMode) {
      canvas.setPointerCapture(e.pointerId);
      activeHandStroke = {
        size: state.handBrushSize * 1.35,
        points: [{ x: pt.x, y: pt.y, p: 1.08 }],
      };
      state.handStrokes.push(activeHandStroke);
      requestRender();
      return;
    }

    const seals = getResolvedSeals(canvas.width, canvas.height, state);
    for (let i = seals.length - 1; i >= 0; i--) {
      const sl = seals[i];
      const half = sl.size * 0.52;
      if (Math.abs(pt.x - sl.x) <= half && Math.abs(pt.y - sl.y) <= half) {
        canvas.setPointerCapture(e.pointerId);
        draggingSealId = sl.id;
        dragOffset = { dx: pt.x - sl.x, dy: pt.y - sl.y };
        canvas.style.cursor = "grabbing";
        setStatus("正在移动朱砂法印位置……");
        return;
      }
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = getCanvasCoords(e);

    if (activeHandStroke) {
      const prev = activeHandStroke.points[activeHandStroke.points.length - 1];
      const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
      if (dist >= 3.2) {
        const pressure = Math.max(0.35, Math.min(1.25, 1.25 - dist * 0.02));
        activeHandStroke.points.push({ x: pt.x, y: pt.y, p: pressure });
        requestRender();
      }
      return;
    }

    if (draggingSealId) {
      const nx = Math.max(
        110,
        Math.min(canvas.width - 110, pt.x - dragOffset.dx)
      );
      const ny = Math.max(
        120,
        Math.min(canvas.height - 120, pt.y - dragOffset.dy)
      );
      state.sealOffsets[draggingSealId] = { x: nx, y: ny };
      requestRender();
    }
  });

  const endPointer = () => {
    activeHandStroke = null;
    if (draggingSealId) {
      draggingSealId = null;
      canvas.style.cursor = state.handDrawMode ? "crosshair" : "grab";
      setStatus("法印已落定。");
    }
  };

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
}

function exportImage(mode = "clean") {
  renderTalismanNow();
  const safeName = (state.mainText || "道家灵符").replace(
    /[^\u4e00-\u9fa5a-zA-Z0-9]/g,
    ""
  );

  if (mode === "clean") {
    downloadCanvas(canvas, `道藏手书灵符_${safeName}.png`);
    setStatus(`已导出高清净符图片「道藏手书灵符_${safeName}.png」。`);
    return;
  }

  const outW = 1240;
  const outH = 2260;
  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const octx = out.getContext("2d");

  const bg = octx.createRadialGradient(
    outW / 2,
    outH * 0.45,
    120,
    outW / 2,
    outH / 2,
    outH * 0.72
  );
  bg.addColorStop(0, "#2c1f16");
  bg.addColorStop(0.58, "#17110c");
  bg.addColorStop(1, "#0c0906");
  octx.fillStyle = bg;
  octx.fillRect(0, 0, outW, outH);

  octx.strokeStyle = "rgba(255, 224, 172, 0.022)";
  octx.lineWidth = 1.5;
  for (let x = 16; x < outW; x += 14) {
    octx.beginPath();
    octx.moveTo(x, 0);
    octx.lineTo(x + 8, outH);
    octx.stroke();
  }

  octx.strokeStyle = "rgba(216, 174, 102, 0.38)";
  octx.lineWidth = 3;
  octx.strokeRect(54, 54, outW - 108, outH - 108);
  octx.strokeStyle = "rgba(216, 174, 102, 0.18)";
  octx.lineWidth = 1.2;
  octx.strokeRect(68, 68, outW - 136, outH - 136);

  const tx = (outW - canvas.width) / 2;
  const ty = 210;
  octx.save();
  octx.shadowColor = "rgba(0, 0, 0, 0.82)";
  octx.shadowBlur = 48;
  octx.shadowOffsetY = 22;
  octx.drawImage(canvas, tx, ty);
  octx.restore();

  drawBrassPaperweight(octx, outW / 2, ty - 34, 440, 34, "太上台星 · 应变无停");
  drawBrassPaperweight(
    octx,
    outW / 2,
    ty + canvas.height + 34,
    440,
    34,
    "道炁长存 · 万神咸听"
  );

  const preset = TALISMAN_PRESETS.find((p) => p.id === state.activePresetId);
  const titleText = preset
    ? `${preset.name} · ${preset.lineage}`
    : "道藏符箓 · 道家古法手书灵符";
  octx.fillStyle = "rgba(228, 189, 120, 0.88)";
  octx.font = '600 28px "Noto Serif SC", "Songti SC", serif';
  octx.textAlign = "center";
  octx.fillText(titleText, outW / 2, outH - 124);

  if (state.enableColophon) {
    const subColophon = `${state.dateColophonText}  ·  ${state.devoteeColophonText}`;
    octx.fillStyle = "rgba(198, 162, 102, 0.72)";
    octx.font = '400 20px "Noto Serif SC", "Songti SC", serif';
    octx.fillText(subColophon, outW / 2, outH - 84);
  }

  downloadCanvas(out, `道家灵符立轴_${safeName}.png`);
  setStatus(`已导出装裱立轴海报「道家灵符立轴_${safeName}.png」。`);
}

function drawBrassPaperweight(ctx, cx, cy, w, h, inscription) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  const grad = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
  grad.addColorStop(0, "#3b2915");
  grad.addColorStop(0.2, "#6e512b");
  grad.addColorStop(0.5, "#8f6c3b");
  grad.addColorStop(0.8, "#6e512b");
  grad.addColorStop(1, "#3b2915");

  ctx.fillStyle = grad;
  ctx.strokeStyle = "#b58d52";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 4);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = "rgba(245, 214, 152, 0.86)";
  ctx.font = '600 15px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(inscription, cx, cy + 1);
  ctx.restore();
}

function downloadCanvas(cvs, filename) {
  const dataUrl = cvs.toDataURL("image/png");
  if (window.webkit?.messageHandlers?.saveImage) {
    window.webkit.messageHandlers.saveImage.postMessage({ filename, dataUrl });
    setStatus(`正在唤起 macOS 原生保存面板导出「${filename}」……`);
    return;
  }
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function setStatus(msg) {
  const el = document.getElementById("statusHint");
  if (el) el.textContent = msg;
}

// 暴露给 macOS 原生菜单栏 (⌘S / ⇧⌘S / ⌘D / ⌘E) 与保存回调桥接
window.__nativeStudioActions = {
  exportClean: () => exportImage("clean"),
  exportScroll: () => exportImage("scroll"),
  animateDraw: () => playStrokeAnimation(),
  reseedQi: () => document.getElementById("btnReseedQi")?.click(),
  notifySaved: (savedPath) => {
    setStatus(`已成功保存高清灵符至：${savedPath}`);
  },
};

// 启动初始化与多字库预热
initUI();
applyPreset("tianmen_mo");
renderTalismanNow();
warmupCoreFonts();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    clearGlyphSupportCache();
    requestRender();
  });
}
