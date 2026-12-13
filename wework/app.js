// ==================== CyberKey Studio 主控制邏輯 ====================

const state = {
  layout: "75",
  material: "aluminum",
  caseColor: "obsidian",
  keycapTheme: "cyber_dark",
  switchId: "oil_king",
  rgbMode: "wave",
  rgbColor: "#00f0ff",
  rgbBrightness: 85,
  rgbSpeed: 5,
  muted: false,
  keyCount: 0,

  // 3D 視角狀態
  rotX: 38,
  rotY: -16,
  zoom: 1.0
};

const BIG_KEYS = new Set([
  "Space", "Enter", "Backspace", "ShiftLeft", "ShiftRight", "CapsLock", "Tab"
]);

// DOM 參考
const els = {
  drawer: document.getElementById("configDrawer"),
  drawerToggleBtn: document.getElementById("drawerToggleBtn"),
  drawerCloseIcon: document.getElementById("drawerCloseIcon"),
  confirmCloseBtn: document.getElementById("confirmCloseBtn"),
  stage: document.getElementById("stage"),
  kb3d: document.getElementById("keyboard3D"),

  layoutOptions: document.getElementById("layoutOptions"),
  materialOptions: document.getElementById("materialOptions"),
  caseColorOptions: document.getElementById("caseColorOptions"),
  keycapThemeOptions: document.getElementById("keycapThemeOptions"),
  switchOptions: document.getElementById("switchOptions"),
  switchSpecCard: document.getElementById("switchSpecCard"),
  rgbModeOptions: document.getElementById("rgbModeOptions"),
  rgbColorPicker: document.getElementById("rgbColorPicker"),
  rgbColorHex: document.getElementById("rgbColorHex"),
  rgbQuickColors: document.getElementById("rgbQuickColors"),
  rgbBrightness: document.getElementById("rgbBrightness"),
  rgbBrightnessVal: document.getElementById("rgbBrightnessVal"),
  rgbSpeed: document.getElementById("rgbSpeed"),
  rgbSpeedVal: document.getElementById("rgbSpeedVal"),

  hudLayout: document.getElementById("hudLayout"),
  hudSwitch: document.getElementById("hudSwitch"),
  drawerSummaryText: document.getElementById("drawerSummaryText"),
  lastKeyCode: document.getElementById("lastKeyCode"),
  keyPressCount: document.getElementById("keyPressCount"),
  muteBtn: document.getElementById("muteBtn"),

  bomModalBody: document.getElementById("bomModalBody"),
  copyBomBtn: document.getElementById("copyBomBtn"),
  switchCompareTableBody: document.getElementById("switchCompareTableBody")
};

// 目前畫面上的按鍵元件索引（供實體鍵盤與 RGB 引擎快速存取）
let keyElementsMap = new Map();
let keyListForRgb = [];
let reactiveTimestamps = new Map(); // code -> { time, x, y }

// ==================== 初始化 ====================
function init() {
  buildDrawerControls();
  buildSwitchCompareTable();
  renderKeyboard3D();
  applyAllVisualStyles();
  applyTransform3D(false);
  bindDrawerEvents();
  bindStage3DInteraction();
  bindPhysicalKeyboard();
  bindMiscControls();
  startRgbLoop();
}

// ==================== 1. 建置側邊滑動選單控制項 ====================
function buildDrawerControls() {
  // 配列按鈕
  els.layoutOptions.innerHTML = Object.values(KEYBOARD_DATA.layouts).map(l => `
    <button type="button" class="opt-card text-center ${state.layout === l.id ? "active" : ""}" data-layout="${l.id}">
      <div class="fw-bold">${l.name}</div>
      <div class="text-secondary" style="font-size:0.7rem">${l.keysCount} 鍵</div>
    </button>
  `).join("");

  els.layoutOptions.querySelectorAll("[data-layout]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.layout = btn.dataset.layout;
      setActiveClass(els.layoutOptions, btn);
      renderKeyboard3D();
      applyAllVisualStyles();
    });
  });

  // 材質按鈕
  els.materialOptions.innerHTML = KEYBOARD_DATA.materials.map(m => `
    <button type="button" class="opt-card ${state.material === m.id ? "active" : ""}" data-material="${m.id}">
      <div class="d-flex justify-content-between align-items-center">
        <span class="fw-semibold small">${m.name}</span>
        <span class="badge bg-dark border border-secondary text-info" style="font-size:0.65rem">${m.tag}</span>
      </div>
      <div class="text-secondary mt-1" style="font-size:0.72rem">${m.desc}</div>
    </button>
  `).join("");

  els.materialOptions.querySelectorAll("[data-material]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.material = btn.dataset.material;
      setActiveClass(els.materialOptions, btn);
      applyAllVisualStyles();
    });
  });

  // 外殼配色
  els.caseColorOptions.innerHTML = KEYBOARD_DATA.caseColors.map(c => `
    <button type="button" class="swatch-btn ${state.caseColor === c.id ? "active" : ""}" data-case-color="${c.id}">
      <span class="swatch-circle" style="background:${c.top}"></span>
      <span>${c.name}</span>
    </button>
  `).join("");

  els.caseColorOptions.querySelectorAll("[data-case-color]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.caseColor = btn.dataset.caseColor;
      setActiveClass(els.caseColorOptions, btn);
      applyAllVisualStyles();
    });
  });

  // 鍵帽主題
  els.keycapThemeOptions.innerHTML = KEYBOARD_DATA.keycapThemes.map(t => `
    <button type="button" class="opt-card ${state.keycapTheme === t.id ? "active" : ""}" data-theme="${t.id}">
      <div class="d-flex justify-content-between align-items-center">
        <span class="fw-semibold small">${t.name}</span>
        <span class="theme-preview-dots">
          <span style="background:${t.alphaBg}"></span>
          <span style="background:${t.modBg}"></span>
          <span style="background:${t.accentBg}"></span>
        </span>
      </div>
      <div class="text-secondary mt-1" style="font-size:0.72rem">${t.material}</div>
    </button>
  `).join("");

  els.keycapThemeOptions.querySelectorAll("[data-theme]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.keycapTheme = btn.dataset.theme;
      setActiveClass(els.keycapThemeOptions, btn);
      applyAllVisualStyles();
    });
  });

  // 5 款熱門軸體
  els.switchOptions.innerHTML = KEYBOARD_DATA.switches.map(sw => `
    <button type="button" class="opt-card ${state.switchId === sw.id ? "active" : ""}" data-switch="${sw.id}">
      <div class="d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center gap-2">
          <span style="width:10px;height:10px;border-radius:50%;background:${sw.color};box-shadow:0 0 8px ${sw.color}"></span>
          <span class="fw-semibold small">${sw.name}</span>
        </div>
        <span class="badge border ${sw.badgeClass}" style="font-size:0.65rem">${sw.type.split(" ")[0]}</span>
      </div>
      <div class="text-secondary mt-1 d-flex justify-content-between" style="font-size:0.72rem">
        <span>${sw.zhName} · ${sw.actuationForce}</span>
        <span class="text-info">${sw.soundLabel.split(" ")[0]}</span>
      </div>
    </button>
  `).join("");

  els.switchOptions.querySelectorAll("[data-switch]").forEach(btn => {
    btn.addEventListener("click", () => {
      selectSwitch(btn.dataset.switch, true);
    });
  });

  // RGB 模式
  els.rgbModeOptions.innerHTML = KEYBOARD_DATA.rgbModes.map(m => `
    <button type="button" class="opt-card ${state.rgbMode === m.id ? "active" : ""}" data-rgb-mode="${m.id}">
      <i class="bi ${m.icon} text-info me-1"></i>
      <span class="small fw-semibold">${m.name}</span>
    </button>
  `).join("");

  els.rgbModeOptions.querySelectorAll("[data-rgb-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.rgbMode = btn.dataset.rgbMode;
      setActiveClass(els.rgbModeOptions, btn);
      updateSummaryAndBom();
    });
  });

  // RGB 快捷色點
  els.rgbQuickColors.innerHTML = KEYBOARD_DATA.quickRgbColors.map(hex => `
    <button type="button" class="quick-color-dot" style="background:${hex}" data-quick-rgb="${hex}" title="${hex}"></button>
  `).join("");

  els.rgbQuickColors.querySelectorAll("[data-quick-rgb]").forEach(dot => {
    dot.addEventListener("click", () => {
      state.rgbColor = dot.dataset.quickRgb;
      els.rgbColorPicker.value = state.rgbColor;
      els.rgbColorHex.textContent = state.rgbColor;
      updateSummaryAndBom();
    });
  });

  els.rgbColorPicker.addEventListener("input", (e) => {
    state.rgbColor = e.target.value;
    els.rgbColorHex.textContent = state.rgbColor;
    updateSummaryAndBom();
  });

  els.rgbBrightness.addEventListener("input", (e) => {
    state.rgbBrightness = Number(e.target.value);
    els.rgbBrightnessVal.textContent = `${state.rgbBrightness}%`;
    document.documentElement.style.setProperty("--rgb-brightness", state.rgbBrightness / 100);
    updateSummaryAndBom();
  });

  els.rgbSpeed.addEventListener("input", (e) => {
    state.rgbSpeed = Number(e.target.value);
    els.rgbSpeedVal.textContent = state.rgbSpeed;
  });
}

// [微調 1] 改為 async 函式，切換軸體時主動預載對應的實錄音效包，載入完成再播放試聽音
async function selectSwitch(switchId, playPreview = false) {
  state.switchId = switchId;
  els.switchOptions.querySelectorAll("[data-switch]").forEach(b => {
    b.classList.toggle("active", b.dataset.switch === switchId);
  });
  renderSwitchSpecCard();
  updateSummaryAndBom();

  // [微調 1] 等待讀取 sounds/{switchId}/config.json 與真實音檔
  await audioEngine.loadPack(switchId);

  if (playPreview) {
    // [微調 1] 傳入第三參數 "Space"，讓切換試聽時直接播放真實空白鍵錄音
    audioEngine.playKeyDown(state.switchId, false, "Space");
  }
}

function renderSwitchSpecCard() {
  const sw = KEYBOARD_DATA.switches.find(s => s.id === state.switchId);
  els.switchSpecCard.innerHTML = `
    <div class="d-flex justify-content-between align-items-start mb-2">
      <div>
        <div class="fw-bold text-white">${sw.name}</div>
        <small class="text-info">${sw.zhName} · ${sw.type}</small>
      </div>
      <span class="badge bg-dark border border-info-subtle text-info font-mono">${sw.actuationForce}</span>
    </div>
    <p class="small text-secondary mb-2">${sw.desc}</p>
    <div class="row g-2 text-center mb-3 small">
      <div class="col-6">
        <div class="p-2 rounded bg-black bg-opacity-50 border border-secondary-subtle">
          <div class="text-secondary" style="font-size:0.7rem">觸發 / 總鍵程</div>
          <div class="font-mono fw-semibold text-light">${sw.preTravel} / ${sw.totalTravel}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="p-2 rounded bg-black bg-opacity-50 border border-secondary-subtle">
          <div class="text-secondary" style="font-size:0.7rem">聲音特性</div>
          <div class="fw-semibold text-info" style="font-size:0.78rem">${sw.soundLabel.split(" ")[0]}</div>
        </div>
      </div>
    </div>
    <div class="small mb-2">
      <div class="d-flex justify-content-between text-secondary mb-1"><span>音量大小</span><span>${sw.soundLevel}/5</span></div>
      <div class="spec-bar"><div class="spec-bar-fill" style="width:${sw.soundLevel * 20}%"></div></div>
    </div>
    <div class="small mb-2">
      <div class="d-flex justify-content-between text-secondary mb-1"><span>段落手感</span><span>${sw.tactility}/5</span></div>
      <div class="spec-bar"><div class="spec-bar-fill" style="width:${sw.tactility * 20}%"></div></div>
    </div>
    <div class="small">
      <div class="d-flex justify-content-between text-secondary mb-1"><span>順滑度</span><span>${sw.smoothness}/5</span></div>
      <div class="spec-bar"><div class="spec-bar-fill" style="width:${sw.smoothness * 20}%"></div></div>
    </div>
    <div class="mt-2 pt-2 border-top border-secondary-subtle text-secondary" style="font-size:0.74rem">
      <i class="bi bi-stars text-info me-1"></i>推薦場景：${sw.bestFor}
    </div>
  `;
}

function buildSwitchCompareTable() {
  els.switchCompareTableBody.innerHTML = KEYBOARD_DATA.switches.map(sw => `
    <tr>
      <td>
        <div class="fw-bold text-white">${sw.name}</div>
        <small class="text-secondary">${sw.zhName}</small>
      </td>
      <td><span class="badge border ${sw.badgeClass}">${sw.type}</span></td>
      <td class="font-mono">${sw.actuationForce}</td>
      <td class="font-mono">${sw.preTravel} / ${sw.totalTravel}</td>
      <td>
        <div class="text-info">${sw.soundLabel}</div>
        <small class="text-secondary">${sw.bestFor}</small>
      </td>
      <td class="text-end">
        <button class="btn btn-sm btn-cyber-outline" data-pick-switch="${sw.id}" data-bs-dismiss="modal">套用</button>
      </td>
    </tr>
  `).join("");

  els.switchCompareTableBody.querySelectorAll("[data-pick-switch]").forEach(btn => {
    btn.addEventListener("click", () => selectSwitch(btn.dataset.pickSwitch, true));
  });
}

// ==================== 2. 渲染 3D 立體鍵盤 ====================
function renderKeyboard3D() {
  const layoutObj = KEYBOARD_DATA.layouts[state.layout];
  keyElementsMap.clear();
  keyListForRgb = [];

  const rowsHtml = layoutObj.rows.map((row, rowIdx) => {
    let colOffset = 0;
    const itemsHtml = row.map(item => {
      if (item.gap) {
        colOffset += item.gap;
        return `<div class="key-spacer" style="width: calc(var(--unit) * ${item.gap} + var(--key-gap) * ${Math.max(0, item.gap - 1)})"></div>`;
      }
      const u = item.u || 1;
      const role = item.role || "alpha";
      const xPos = colOffset + u / 2;
      colOffset += u;
      return `
        <div class="keycap role-${role}"
             data-code="${item.code}"
             data-x="${xPos.toFixed(2)}"
             data-y="${rowIdx}"
             style="width: calc(var(--unit) * ${u} + var(--key-gap) * ${u - 1})">
          <span class="keycap-label">${item.label}</span>
        </div>
      `;
    }).join("");
    return `<div class="kb-row">${itemsHtml}</div>`;
  }).join("");

  els.kb3d.innerHTML = `
    <div class="kb-face kb-face-bottom"></div>
    <div class="kb-face kb-face-front"></div>
    <div class="kb-face kb-face-back"></div>
    <div class="kb-face kb-face-left"></div>
    <div class="kb-face kb-face-right"></div>
    <div class="kb-face kb-face-top">
      <div class="kb-plate">${rowsHtml}</div>
    </div>
  `;

  // 建立按鍵索引與滑鼠點擊事件（防拖曳誤觸）
  els.kb3d.querySelectorAll(".keycap").forEach(el => {
    const code = el.dataset.code;
    keyElementsMap.set(code, el);
    keyListForRgb.push({
      el,
      code,
      x: parseFloat(el.dataset.x),
      y: parseFloat(el.dataset.y)
    });

    el.addEventListener("pointerdown", (e) => {
      // 記錄按下位置，放開時若沒有拖曳旋轉才觸發按鍵
      el.dataset.downX = e.clientX;
      el.dataset.downY = e.clientY;
    });

    el.addEventListener("pointerup", (e) => {
      const dx = Math.abs(e.clientX - Number(el.dataset.downX || 0));
      const dy = Math.abs(e.clientY - Number(el.dataset.downY || 0));
      if (dx < 6 && dy < 6) {
        triggerKeyPress(code);
        setTimeout(() => triggerKeyRelease(code), 110);
      }
    });
  });
}

// ==================== 3. 同步套用外殼、材質、鍵帽與規格 ====================
function applyAllVisualStyles() {
  const caseObj = KEYBOARD_DATA.caseColors.find(c => c.id === state.caseColor);
  const themeObj = KEYBOARD_DATA.keycapThemes.find(t => t.id === state.keycapTheme);
  const root = document.documentElement.style;

  // 外殼配色
  root.setProperty("--case-color", caseObj.top);
  root.setProperty("--case-side", caseObj.side);

  // 材質 Class
  els.kb3d.classList.remove("mat-aluminum", "mat-pc", "mat-carbon");
  els.kb3d.classList.add(`mat-${state.material}`);

  // 鍵帽主題
  root.setProperty("--cap-alpha-bg", themeObj.alphaBg);
  root.setProperty("--cap-alpha-text", themeObj.alphaText);
  root.setProperty("--cap-mod-bg", themeObj.modBg);
  root.setProperty("--cap-mod-text", themeObj.modText);
  root.setProperty("--cap-accent-bg", themeObj.accentBg);
  root.setProperty("--cap-accent-text", themeObj.accentText);

  renderSwitchSpecCard();
  updateSummaryAndBom();
}

function updateSummaryAndBom() {
  const layoutObj = KEYBOARD_DATA.layouts[state.layout];
  const matObj = KEYBOARD_DATA.materials.find(m => m.id === state.material);
  const caseObj = KEYBOARD_DATA.caseColors.find(c => c.id === state.caseColor);
  const themeObj = KEYBOARD_DATA.keycapThemes.find(t => t.id === state.keycapTheme);
  const swObj = KEYBOARD_DATA.switches.find(s => s.id === state.switchId);
  const rgbObj = KEYBOARD_DATA.rgbModes.find(r => r.id === state.rgbMode);

  els.hudLayout.textContent = `${layoutObj.name} (${layoutObj.keysCount}鍵)`;
  els.hudSwitch.textContent = swObj.name;
  els.drawerSummaryText.textContent = `${layoutObj.name} · ${matObj.name.slice(0, 6)} · ${swObj.zhName}`;

  // 更新 BOM Modal 內容（無價格純配置清單）
  els.bomModalBody.innerHTML = `
    <ul class="list-group list-group-flush bg-transparent">
      <li class="list-group-item bg-transparent border-secondary-subtle d-flex justify-content-between">
        <span class="text-secondary">鍵盤配列套件</span>
        <span class="fw-semibold text-white">${layoutObj.name}（${layoutObj.keysCount} 鍵熱插拔 PCB）</span>
      </li>
      <li class="list-group-item bg-transparent border-secondary-subtle d-flex justify-content-between">
        <span class="text-secondary">外殼材質</span>
        <span class="fw-semibold text-white">${matObj.name}</span>
      </li>
      <li class="list-group-item bg-transparent border-secondary-subtle d-flex justify-content-between">
        <span class="text-secondary">外殼配色</span>
        <span class="fw-semibold text-white">${caseObj.name}</span>
      </li>
      <li class="list-group-item bg-transparent border-secondary-subtle d-flex justify-content-between">
        <span class="text-secondary">鍵帽套組</span>
        <span class="fw-semibold text-white">${themeObj.name}</span>
      </li>
      <li class="list-group-item bg-transparent border-secondary-subtle d-flex justify-content-between">
        <span class="text-secondary">軸體型號與數量</span>
        <span class="fw-semibold text-info">${swObj.name} × ${layoutObj.keysCount} 顆</span>
      </li>
      <li class="list-group-item bg-transparent border-secondary-subtle d-flex justify-content-between">
        <span class="text-secondary">軸體參數</span>
        <span class="font-mono small text-light">${swObj.type}｜${swObj.actuationForce}｜${swObj.preTravel}/${swObj.totalTravel}</span>
      </li>
      <li class="list-group-item bg-transparent border-0 d-flex justify-content-between">
        <span class="text-secondary">RGB 背光設定</span>
        <span class="fw-semibold text-white">${rgbObj.name}（亮度 ${state.rgbBrightness}%）</span>
      </li>
    </ul>
  `;
}

// ==================== 4. 3D 滑鼠拖曳旋轉與滾輪縮放 ====================
function bindStage3DInteraction() {
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let startRotX = state.rotX;
  let startRotY = state.rotY;

  els.stage.addEventListener("pointerdown", (e) => {
    // 忽略點擊底部控制列
    if (e.target.closest(".floating-bottom-bar")) return;
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    startRotX = state.rotX;
    startRotY = state.rotY;
    els.kb3d.classList.remove("smooth-transition");
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      els.stage.classList.add("dragging");
    }
    state.rotY = Math.max(-75, Math.min(75, startRotY + dx * 0.35));
    state.rotX = Math.max(-25, Math.min(75, startRotX - dy * 0.35));
    applyTransform3D(false);
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
    els.stage.classList.remove("dragging");
  });

  // 滑鼠滾輪縮放
  els.stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.06 : 0.06;
    state.zoom = Math.max(0.6, Math.min(1.45, state.zoom + delta));
    applyTransform3D(false);
  }, { passive: false });

  // 快捷視角按鈕
  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.view;
      if (mode === "iso") { state.rotX = 38; state.rotY = -16; }
      if (mode === "top") { state.rotX = 0; state.rotY = 0; }
      if (mode === "side") { state.rotX = 56; state.rotY = -36; }
      if (mode === "reset") { state.rotX = 38; state.rotY = -16; state.zoom = 1.0; }
      applyTransform3D(true);
    });
  });
}

function applyTransform3D(smooth = false) {
  els.kb3d.classList.toggle("smooth-transition", smooth);
  els.kb3d.style.transform = `scale(${state.zoom}) rotateX(${state.rotX}deg) rotateY(${state.rotY}deg)`;
}

// ==================== 5. 實體鍵盤監聽與觸發回饋 ====================
function bindPhysicalKeyboard() {
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    // 防止空白鍵與方向鍵捲動或誤觸焦點按鈕
    if (["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      if (document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
      }
    }
    triggerKeyPress(e.code);
  });

  window.addEventListener("keyup", (e) => {
    triggerKeyRelease(e.code);
  });
}

function triggerKeyPress(code) {
  const el = keyElementsMap.get(code);
  const isBig = BIG_KEYS.has(code);

  // [微調 2] 傳入第三參數 code，讓實錄音效引擎精準對應 Space / Enter / Backspace 等各鍵真實錄音
  audioEngine.playKeyDown(state.switchId, isBig, code);

  state.keyCount++;
  els.lastKeyCode.textContent = code;
  els.keyPressCount.textContent = state.keyCount;

  if (el) {
    el.classList.add("pressed");
    reactiveTimestamps.set(code, {
      time: performance.now(),
      x: parseFloat(el.dataset.x),
      y: parseFloat(el.dataset.y)
    });
  }
}

function triggerKeyRelease(code) {
  const el = keyElementsMap.get(code);
  if (el && el.classList.contains("pressed")) {
    el.classList.remove("pressed");
    audioEngine.playKeyUp(state.switchId);
  }
}

// ==================== 6. RGB 燈效運算引擎 ====================
function startRgbLoop() {
  function frame(now) {
    const t = now * 0.001 * (state.rgbSpeed * 0.45);
    const bright = state.rgbBrightness / 100;
    const baseRgb = hexToRgb(state.rgbColor);

    if (state.rgbMode === "off") {
      keyListForRgb.forEach(k => {
        k.el.style.setProperty("--key-rgb", "transparent");
        k.el.style.setProperty("--rgb-blur", "0px");
        k.el.style.setProperty("--rgb-text-glow", "0px");
      });
      document.documentElement.style.setProperty("--underglow-color", "transparent");
    } else if (state.rgbMode === "wave") {
      const hueShift = (t * 90) % 360;
      document.documentElement.style.setProperty(
        "--underglow-color",
        `hsla(${hueShift}, 100%, 55%, ${0.42 * bright})`
      );
      keyListForRgb.forEach(k => {
        const hue = (k.x * 20 + k.y * 14 - hueShift + 360) % 360;
        const color = `hsla(${hue}, 100%, 60%, ${bright})`;
        k.el.style.setProperty("--key-rgb", color);
        k.el.style.setProperty("--rgb-blur", `${Math.round(12 * bright)}px`);
        k.el.style.setProperty("--rgb-text-glow", `${Math.round(8 * bright)}px`);
      });
    } else if (state.rgbMode === "breathing") {
      const pulse = (Math.sin(t * 2.2) + 1) * 0.5;
      const alpha = (0.12 + pulse * 0.88) * bright;
      const color = `rgba(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}, ${alpha.toFixed(2)})`;
      document.documentElement.style.setProperty("--underglow-color", color);
      keyListForRgb.forEach(k => {
        k.el.style.setProperty("--key-rgb", color);
        k.el.style.setProperty("--rgb-blur", `${Math.round(14 * alpha)}px`);
        k.el.style.setProperty("--rgb-text-glow", `${Math.round(10 * alpha)}px`);
      });
    } else if (state.rgbMode === "static") {
      const color = `rgba(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}, ${bright.toFixed(2)})`;
      document.documentElement.style.setProperty("--underglow-color", color);
      keyListForRgb.forEach(k => {
        k.el.style.setProperty("--key-rgb", color);
        k.el.style.setProperty("--rgb-blur", `${Math.round(12 * bright)}px`);
        k.el.style.setProperty("--rgb-text-glow", `${Math.round(8 * bright)}px`);
      });
    } else if (state.rgbMode === "reactive") {
      // 清理超過 1.2 秒的舊觸發點
      for (const [code, info] of reactiveTimestamps.entries()) {
        if (now - info.time > 1200) reactiveTimestamps.delete(code);
      }
      document.documentElement.style.setProperty(
        "--underglow-color",
        `rgba(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}, ${reactiveTimestamps.size ? 0.35 * bright : 0.08})`
      );
      keyListForRgb.forEach(k => {
        let intensity = 0;
        for (const info of reactiveTimestamps.values()) {
          const age = (now - info.time) / 1000;
          const dist = Math.hypot(k.x - info.x, k.y - info.y);
          const waveFront = age * (6 + state.rgbSpeed * 1.4);
          const ring = Math.exp(-Math.pow(dist - waveFront, 2) * 0.9) * Math.max(0, 1 - age * 0.95);
          if (ring > intensity) intensity = ring;
        }
        const alpha = Math.min(1, intensity * 1.4) * bright;
        if (alpha > 0.04) {
          const color = `rgba(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}, ${alpha.toFixed(2)})`;
          k.el.style.setProperty("--key-rgb", color);
          k.el.style.setProperty("--rgb-blur", `${Math.round(18 * alpha)}px`);
          k.el.style.setProperty("--rgb-text-glow", `${Math.round(12 * alpha)}px`);
        } else {
          k.el.style.setProperty("--key-rgb", "transparent");
          k.el.style.setProperty("--rgb-blur", "0px");
          k.el.style.setProperty("--rgb-text-glow", "0px");
        }
      });
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ==================== 7. 選單收合與其他功能 ====================
function bindDrawerEvents() {
  const toggleDrawer = () => els.drawer.classList.toggle("open");
  const closeDrawer = () => els.drawer.classList.remove("open");

  els.drawerToggleBtn.addEventListener("click", toggleDrawer);
  els.drawerCloseIcon.addEventListener("click", closeDrawer);
  els.confirmCloseBtn.addEventListener("click", closeDrawer);
}

function bindMiscControls() {
  // 靜音切換
  els.muteBtn.addEventListener("click", () => {
    state.muted = !state.muted;
    audioEngine.setMuted(state.muted);
    els.muteBtn.innerHTML = state.muted
      ? '<i class="bi bi-volume-mute-fill text-danger"></i>'
      : '<i class="bi bi-volume-up-fill text-info"></i>';
  });

  // 一鍵複製 BOM 配置文字
  els.copyBomBtn.addEventListener("click", async () => {
    const layoutObj = KEYBOARD_DATA.layouts[state.layout];
    const matObj = KEYBOARD_DATA.materials.find(m => m.id === state.material);
    const caseObj = KEYBOARD_DATA.caseColors.find(c => c.id === state.caseColor);
    const themeObj = KEYBOARD_DATA.keycapThemes.find(t => t.id === state.keycapTheme);
    const swObj = KEYBOARD_DATA.switches.find(s => s.id === state.switchId);
    const rgbObj = KEYBOARD_DATA.rgbModes.find(r => r.id === state.rgbMode);

    const text = [
      "=== CyberKey Studio 客製化鍵盤配置單 ===",
      `鍵盤配列：${layoutObj.name} (${layoutObj.keysCount} 鍵)`,
      `外殼規格：${matObj.name} / ${caseObj.name}`,
      `鍵帽主題：${themeObj.name}`,
      `軸體配置：${swObj.name} (${swObj.zhName}) × ${layoutObj.keysCount} 顆`,
      `RGB 燈效：${rgbObj.name} (亮度 ${state.rgbBrightness}%)`
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      els.copyBomBtn.innerHTML = '<i class="bi bi-check2 me-1"></i>已複製到剪貼簿';
      setTimeout(() => {
        els.copyBomBtn.innerHTML = '<i class="bi bi-clipboard me-1"></i>複製配置清單';
      }, 1800);
    } catch {
      alert(text);
    }
  });
}

function setActiveClass(container, activeEl) {
  container.querySelectorAll(".active").forEach(el => el.classList.remove("active"));
  activeEl.classList.add("active");
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}

document.addEventListener("DOMContentLoaded", init);
