// ==================== 鍵盤配列、材質、鍵帽與 5 款熱門軸體資料庫 ====================

const KEYBOARD_DATA = {
  // 1. 三種鍵盤配列定義 (精確按鍵數與寬度 u)
  layouts: {
    "65": {
      id: "65",
      name: "65%",
      keysCount: 68,
      desc: "緊湊電競｜保留方向鍵",
      rows: [
        [
          { code: "Escape", label: "ESC", role: "accent" },
          { code: "Digit1", label: "1" }, { code: "Digit2", label: "2" },
          { code: "Digit3", label: "3" }, { code: "Digit4", label: "4" },
          { code: "Digit5", label: "5" }, { code: "Digit6", label: "6" },
          { code: "Digit7", label: "7" }, { code: "Digit8", label: "8" },
          { code: "Digit9", label: "9" }, { code: "Digit0", label: "0" },
          { code: "Minus", label: "-" }, { code: "Equal", label: "=" },
          { code: "Backspace", label: "BKSP", u: 2, role: "mod" },
          { code: "Delete", label: "DEL", role: "mod" }
        ],
        [
          { code: "Tab", label: "TAB", u: 1.5, role: "mod" },
          { code: "KeyQ", label: "Q" }, { code: "KeyW", label: "W" },
          { code: "KeyE", label: "E" }, { code: "KeyR", label: "R" },
          { code: "KeyT", label: "T" }, { code: "KeyY", label: "Y" },
          { code: "KeyU", label: "U" }, { code: "KeyI", label: "I" },
          { code: "KeyO", label: "O" }, { code: "KeyP", label: "P" },
          { code: "BracketLeft", label: "[" }, { code: "BracketRight", label: "]" },
          { code: "Backslash", label: "\\", u: 1.5, role: "mod" },
          { code: "PageUp", label: "PGUP", role: "mod" }
        ],
        [
          { code: "CapsLock", label: "CAPS", u: 1.75, role: "mod" },
          { code: "KeyA", label: "A" }, { code: "KeyS", label: "S" },
          { code: "KeyD", label: "D" }, { code: "KeyF", label: "F" },
          { code: "KeyG", label: "G" }, { code: "KeyH", label: "H" },
          { code: "KeyJ", label: "J" }, { code: "KeyK", label: "K" },
          { code: "KeyL", label: "L" }, { code: "Semicolon", label: ";" },
          { code: "Quote", label: "'" },
          { code: "Enter", label: "ENTER", u: 2.25, role: "accent" },
          { code: "PageDown", label: "PGDN", role: "mod" }
        ],
        [
          { code: "ShiftLeft", label: "SHIFT", u: 2.25, role: "mod" },
          { code: "KeyZ", label: "Z" }, { code: "KeyX", label: "X" },
          { code: "KeyC", label: "C" }, { code: "KeyV", label: "V" },
          { code: "KeyB", label: "B" }, { code: "KeyN", label: "N" },
          { code: "KeyM", label: "M" }, { code: "Comma", label: "," },
          { code: "Period", label: "." }, { code: "Slash", label: "/" },
          { code: "ShiftRight", label: "SHIFT", u: 1.75, role: "mod" },
          { code: "ArrowUp", label: "▲", role: "mod" },
          { code: "End", label: "END", role: "mod" }
        ],
        [
          { code: "ControlLeft", label: "CTRL", u: 1.25, role: "mod" },
          { code: "MetaLeft", label: "WIN", u: 1.25, role: "mod" },
          { code: "AltLeft", label: "ALT", u: 1.25, role: "mod" },
          { code: "Space", label: "", u: 6.25, role: "alpha" },
          { code: "AltRight", label: "ALT", u: 1, role: "mod" },
          { code: "Fn", label: "FN", u: 1, role: "mod" },
          { code: "ControlRight", label: "CTRL", u: 1, role: "mod" },
          { code: "ArrowLeft", label: "◄", role: "mod" },
          { code: "ArrowDown", label: "▼", role: "mod" },
          { code: "ArrowRight", label: "►", role: "mod" }
        ]
      ]
    },

    "75": {
      id: "75",
      name: "75%",
      keysCount: 84,
      desc: "主流黃金比例｜含 F 區",
      rows: [
        [
          { code: "Escape", label: "ESC", role: "accent" },
          { code: "F1", label: "F1", role: "mod" }, { code: "F2", label: "F2", role: "mod" },
          { code: "F3", label: "F3", role: "mod" }, { code: "F4", label: "F4", role: "mod" },
          { code: "F5", label: "F5" }, { code: "F6", label: "F6" },
          { code: "F7", label: "F7" }, { code: "F8", label: "F8" },
          { code: "F9", label: "F9", role: "mod" }, { code: "F10", label: "F10", role: "mod" },
          { code: "F11", label: "F11", role: "mod" }, { code: "F12", label: "F12", role: "mod" },
          { code: "PrintScreen", label: "PRT", role: "mod" },
          { code: "Pause", label: "PAU", role: "mod" },
          { code: "Delete", label: "DEL", role: "mod" }
        ],
        [
          { code: "Backquote", label: "`" },
          { code: "Digit1", label: "1" }, { code: "Digit2", label: "2" },
          { code: "Digit3", label: "3" }, { code: "Digit4", label: "4" },
          { code: "Digit5", label: "5" }, { code: "Digit6", label: "6" },
          { code: "Digit7", label: "7" }, { code: "Digit8", label: "8" },
          { code: "Digit9", label: "9" }, { code: "Digit0", label: "0" },
          { code: "Minus", label: "-" }, { code: "Equal", label: "=" },
          { code: "Backspace", label: "BKSP", u: 2, role: "mod" },
          { code: "Home", label: "HOME", role: "mod" }
        ],
        [
          { code: "Tab", label: "TAB", u: 1.5, role: "mod" },
          { code: "KeyQ", label: "Q" }, { code: "KeyW", label: "W" },
          { code: "KeyE", label: "E" }, { code: "KeyR", label: "R" },
          { code: "KeyT", label: "T" }, { code: "KeyY", label: "Y" },
          { code: "KeyU", label: "U" }, { code: "KeyI", label: "I" },
          { code: "KeyO", label: "O" }, { code: "KeyP", label: "P" },
          { code: "BracketLeft", label: "[" }, { code: "BracketRight", label: "]" },
          { code: "Backslash", label: "\\", u: 1.5, role: "mod" },
          { code: "PageUp", label: "PGUP", role: "mod" }
        ],
        [
          { code: "CapsLock", label: "CAPS", u: 1.75, role: "mod" },
          { code: "KeyA", label: "A" }, { code: "KeyS", label: "S" },
          { code: "KeyD", label: "D" }, { code: "KeyF", label: "F" },
          { code: "KeyG", label: "G" }, { code: "KeyH", label: "H" },
          { code: "KeyJ", label: "J" }, { code: "KeyK", label: "K" },
          { code: "KeyL", label: "L" }, { code: "Semicolon", label: ";" },
          { code: "Quote", label: "'" },
          { code: "Enter", label: "ENTER", u: 2.25, role: "accent" },
          { code: "PageDown", label: "PGDN", role: "mod" }
        ],
        [
          { code: "ShiftLeft", label: "SHIFT", u: 2.25, role: "mod" },
          { code: "KeyZ", label: "Z" }, { code: "KeyX", label: "X" },
          { code: "KeyC", label: "C" }, { code: "KeyV", label: "V" },
          { code: "KeyB", label: "B" }, { code: "KeyN", label: "N" },
          { code: "KeyM", label: "M" }, { code: "Comma", label: "," },
          { code: "Period", label: "." }, { code: "Slash", label: "/" },
          { code: "ShiftRight", label: "SHIFT", u: 1.75, role: "mod" },
          { code: "ArrowUp", label: "▲", role: "mod" },
          { code: "End", label: "END", role: "mod" }
        ],
        [
          { code: "ControlLeft", label: "CTRL", u: 1.25, role: "mod" },
          { code: "MetaLeft", label: "WIN", u: 1.25, role: "mod" },
          { code: "AltLeft", label: "ALT", u: 1.25, role: "mod" },
          { code: "Space", label: "", u: 6.25, role: "alpha" },
          { code: "AltRight", label: "ALT", u: 1, role: "mod" },
          { code: "Fn", label: "FN", u: 1, role: "mod" },
          { code: "ControlRight", label: "CTRL", u: 1, role: "mod" },
          { code: "ArrowLeft", label: "◄", role: "mod" },
          { code: "ArrowDown", label: "▼", role: "mod" },
          { code: "ArrowRight", label: "►", role: "mod" }
        ]
      ]
    },

    "TKL": {
      id: "TKL",
      name: "TKL 80%",
      keysCount: 87,
      desc: "標準無數字區｜獨立編輯區",
      rows: [
        [
          { code: "Escape", label: "ESC", role: "accent" },
          { gap: 1 },
          { code: "F1", label: "F1", role: "mod" }, { code: "F2", label: "F2", role: "mod" },
          { code: "F3", label: "F3", role: "mod" }, { code: "F4", label: "F4", role: "mod" },
          { gap: 0.5 },
          { code: "F5", label: "F5" }, { code: "F6", label: "F6" },
          { code: "F7", label: "F7" }, { code: "F8", label: "F8" },
          { gap: 0.5 },
          { code: "F9", label: "F9", role: "mod" }, { code: "F10", label: "F10", role: "mod" },
          { code: "F11", label: "F11", role: "mod" }, { code: "F12", label: "F12", role: "mod" },
          { gap: 0.25 },
          { code: "PrintScreen", label: "PRT", role: "mod" },
          { code: "ScrollLock", label: "SCR", role: "mod" },
          { code: "Pause", label: "PAU", role: "mod" }
        ],
        [
          { code: "Backquote", label: "`" },
          { code: "Digit1", label: "1" }, { code: "Digit2", label: "2" },
          { code: "Digit3", label: "3" }, { code: "Digit4", label: "4" },
          { code: "Digit5", label: "5" }, { code: "Digit6", label: "6" },
          { code: "Digit7", label: "7" }, { code: "Digit8", label: "8" },
          { code: "Digit9", label: "9" }, { code: "Digit0", label: "0" },
          { code: "Minus", label: "-" }, { code: "Equal", label: "=" },
          { code: "Backspace", label: "BKSP", u: 2, role: "mod" },
          { gap: 0.25 },
          { code: "Insert", label: "INS", role: "mod" },
          { code: "Home", label: "HOME", role: "mod" },
          { code: "PageUp", label: "PGUP", role: "mod" }
        ],
        [
          { code: "Tab", label: "TAB", u: 1.5, role: "mod" },
          { code: "KeyQ", label: "Q" }, { code: "KeyW", label: "W" },
          { code: "KeyE", label: "E" }, { code: "KeyR", label: "R" },
          { code: "KeyT", label: "T" }, { code: "KeyY", label: "Y" },
          { code: "KeyU", label: "U" }, { code: "KeyI", label: "I" },
          { code: "KeyO", label: "O" }, { code: "KeyP", label: "P" },
          { code: "BracketLeft", label: "[" }, { code: "BracketRight", label: "]" },
          { code: "Backslash", label: "\\", u: 1.5, role: "mod" },
          { gap: 0.25 },
          { code: "Delete", label: "DEL", role: "mod" },
          { code: "End", label: "END", role: "mod" },
          { code: "PageDown", label: "PGDN", role: "mod" }
        ],
        [
          { code: "CapsLock", label: "CAPS", u: 1.75, role: "mod" },
          { code: "KeyA", label: "A" }, { code: "KeyS", label: "S" },
          { code: "KeyD", label: "D" }, { code: "KeyF", label: "F" },
          { code: "KeyG", label: "G" }, { code: "KeyH", label: "H" },
          { code: "KeyJ", label: "J" }, { code: "KeyK", label: "K" },
          { code: "KeyL", label: "L" }, { code: "Semicolon", label: ";" },
          { code: "Quote", label: "'" },
          { code: "Enter", label: "ENTER", u: 2.25, role: "accent" },
          { gap: 3.25 }
        ],
        [
          { code: "ShiftLeft", label: "SHIFT", u: 2.25, role: "mod" },
          { code: "KeyZ", label: "Z" }, { code: "KeyX", label: "X" },
          { code: "KeyC", label: "C" }, { code: "KeyV", label: "V" },
          { code: "KeyB", label: "B" }, { code: "KeyN", label: "N" },
          { code: "KeyM", label: "M" }, { code: "Comma", label: "," },
          { code: "Period", label: "." }, { code: "Slash", label: "/" },
          { code: "ShiftRight", label: "SHIFT", u: 2.75, role: "mod" },
          { gap: 1.25 },
          { code: "ArrowUp", label: "▲", role: "mod" },
          { gap: 1 }
        ],
        [
          { code: "ControlLeft", label: "CTRL", u: 1.25, role: "mod" },
          { code: "MetaLeft", label: "WIN", u: 1.25, role: "mod" },
          { code: "AltLeft", label: "ALT", u: 1.25, role: "mod" },
          { code: "Space", label: "", u: 6.25, role: "alpha" },
          { code: "AltRight", label: "ALT", u: 1.25, role: "mod" },
          { code: "Fn", label: "FN", u: 1.25, role: "mod" },
          { code: "ContextMenu", label: "MENU", u: 1.25, role: "mod" },
          { code: "ControlRight", label: "CTRL", u: 1.25, role: "mod" },
          { gap: 0.25 },
          { code: "ArrowLeft", label: "◄", role: "mod" },
          { code: "ArrowDown", label: "▼", role: "mod" },
          { code: "ArrowRight", label: "►", role: "mod" }
        ]
      ]
    }
  },

  // 2. 外殼材質
  materials: [
    { id: "aluminum", name: "CNC 陽極氧化鋁", tag: "金屬光澤", desc: "6063 航太鋁合金，聲音清脆紮實" },
    { id: "pc", name: "霧面半透明 PC", tag: "RGB 透光", desc: "聚碳酸酯微透殼體，開啟 RGB 時透出柔和底光" },
    { id: "carbon", name: "消光碳纖紋複合材", tag: "極致輕量", desc: "斜紋電競暗黑質感，低調俐落" }
  ],

  // 3. 外殼配色
  caseColors: [
    { id: "obsidian", name: "曜石黑", top: "#1c2029", side: "#0f1218" },
    { id: "titanium", name: "鈦金屬灰", top: "#3b4252", side: "#242936" },
    { id: "cyber_purple", name: "賽博紫", top: "#382257", side: "#1f1233" },
    { id: "crimson", name: "電競紅", top: "#661b26", side: "#3b0d14" },
    { id: "silver", name: "冰川銀", top: "#8d99ae", side: "#5c6678" }
  ],

  // 4. 鍵帽配色主題
  keycapThemes: [
    {
      id: "cyber_dark",
      name: "電競暗黑透光 (Cyber Dark)",
      material: "PBT 雙色透光鍵帽",
      alphaBg: "#232836", alphaText: "#eef4ff",
      modBg: "#161a24", modText: "#9eb0cc",
      accentBg: "#00d2e0", accentText: "#090b10"
    },
    {
      id: "neon_tokyo",
      name: "賽博霓虹 (Cyberpunk Neon)",
      material: "PBT 熱昇華鍵帽",
      alphaBg: "#1d1833", alphaText: "#00f0ff",
      modBg: "#2e1a47", modText: "#ff4fd8",
      accentBg: "#ff2a85", accentText: "#ffffff"
    },
    {
      id: "red_samurai",
      name: "紅黑武士 (Red Samurai)",
      material: "GMK 風格 ABS 雙色鍵帽",
      alphaBg: "#262223", alphaText: "#f2c97d",
      modBg: "#5e1720", modText: "#f2c97d",
      accentBg: "#d4a24c", accentText: "#1c1516"
    },
    {
      id: "matcha_dark",
      name: "暗夜抹茶 (Dark Matcha)",
      material: "PBT 霧面磨砂鍵帽",
      alphaBg: "#27302b", alphaText: "#d8eedd",
      modBg: "#1a221e", modText: "#7cc48e",
      accentBg: "#52b788", accentText: "#0d1a12"
    },
    {
      id: "retro_9009",
      name: "經典復古灰白 (Retro 9009)",
      material: "PBT 原廠高度鍵帽",
      alphaBg: "#dcd8ce", alphaText: "#2c2f33",
      modBg: "#a8a397", modText: "#232629",
      accentBg: "#d66853", accentText: "#ffffff"
    }
  ],

  // 5. 市面熱度最高 5 款軸體
  switches: [
    {
      id: "cherry_red",
      name: "Cherry MX Red",
      zhName: "經典紅軸",
      type: "線性軸 (Linear)",
      badgeClass: "bg-danger-subtle text-danger border-danger-subtle",
      color: "#ef4444",
      actuationForce: "45 gf",
      preTravel: "2.0 mm",
      totalTravel: "4.0 mm",
      soundLabel: "清脆俐落 (Clack)",
      soundLevel: 3,
      tactility: 1,
      smoothness: 4,
      desc: "電競界最經典的標準直上直下線性軸，無段落阻力，反應快速。",
      bestFor: "FPS / MOBA 電競遊戲、日常高速打字"
    },
    {
      id: "oil_king",
      name: "Gateron Oil King",
      zhName: "佳達隆油王軸",
      type: "線性軸 (Linear)",
      badgeClass: "bg-warning-subtle text-warning border-warning-subtle",
      color: "#eab308",
      actuationForce: "55 gf",
      preTravel: "2.0 mm",
      totalTravel: "4.0 mm",
      soundLabel: "厚實麻將音 (Thocky)",
      soundLevel: 3,
      tactility: 1,
      smoothness: 5,
      desc: "客製化圈人氣王，出廠精潤加上尼龍底殼，帶來極致順滑與低頻圓潤的石子音。",
      bestFor: "追求麻將音質感、長時間程式撰寫與文書"
    },
    {
      id: "holy_panda",
      name: "Holy Panda",
      zhName: "聖熊貓軸",
      type: "段落軸 (Tactile)",
      badgeClass: "bg-info-subtle text-info border-info-subtle",
      color: "#f97316",
      actuationForce: "60 gf",
      preTravel: "2.0 mm",
      totalTravel: "3.5 mm",
      soundLabel: "飽滿波波聲 (Poppy)",
      soundLevel: 4,
      tactility: 5,
      smoothness: 3,
      desc: "傳奇提前大段落軸體，一按下就有明顯而紮實的圓潤段落回饋，回彈強勁。",
      bestFor: "喜愛強烈打字節奏感與確認感的使用者"
    },
    {
      id: "box_jade",
      name: "Kailh Box Jade",
      zhName: "凱華翡翠軸",
      type: "有聲段落 (Clicky)",
      badgeClass: "bg-success-subtle text-success border-success-subtle",
      color: "#10b981",
      actuationForce: "50 gf",
      preTravel: "1.8 mm",
      totalTravel: "3.6 mm",
      soundLabel: "極致清脆喀嚓 (Clicky)",
      soundLevel: 5,
      tactility: 5,
      smoothness: 3,
      desc: "採用加厚發聲扭簧（Click Bar），下壓與回彈皆有雙重清脆響亮的機械聲響。",
      bestFor: "熱愛極致機械聲與爽脆段落的玩家"
    },
    {
      id: "frozen_v2",
      name: "Kailh Box Silent Pink",
      zhName: "凱華靜音粉軸",
      type: "靜音線性軸 (Silent Linear)",
      color: "#f472b6",
      badgeClass: "border-info-subtle text-info",
      actuationForce: "35 gf",
      preTravel: "1.8 mm",
      totalTravel: "3.6 mm",
      soundLabel: "極致靜音 (Ultra-Quiet)",
      desc: "採用凱華 BOX 防塵壁與內部降噪結構，35gf 超輕盈線性觸發，觸底柔和且幾乎無撞擊雜音，實測音量約 30 分貝，直上直下極為順滑。",
      soundLevel: 1,
      tactility: 1,
      smoothness: 5,
      bestFor: "辦公室、圖書館、深夜打字與需要極度安靜的環境"
    }
  ],

  // 6. RGB 燈效模式
  rgbModes: [
    { id: "wave", name: "彩虹波浪", icon: "bi-rainbow" },
    { id: "breathing", name: "呼吸燈效", icon: "bi-wind" },
    { id: "reactive", name: "按壓擴散", icon: "bi-lightning-charge" },
    { id: "static", name: "靜態單色", icon: "bi-lightbulb" },
    { id: "off", name: "關閉背光", icon: "bi-power" }
  ],

  quickRgbColors: ["#00f0ff", "#ff2a85", "#8a2be2", "#22c55e", "#facc15", "#ffffff"]
};
