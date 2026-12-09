// ==================== Web Audio API 真實軸體實錄音效引擎 ====================
// 支援直接讀取 Mechvibes 實錄音效包 (config.json + .ogg/.wav/.mp3)
// 若尚未放入實錄檔案，將自動退回內建合成音

// 瀏覽器 KeyboardEvent.code 對應 Mechvibes / uIOhook 鍵碼表
const CODE_TO_MECHVIBES = {
  Escape: "1",
  Digit1: "2", Digit2: "3", Digit3: "4", Digit4: "5", Digit5: "6",
  Digit6: "7", Digit7: "8", Digit8: "9", Digit9: "10", Digit0: "11",
  Minus: "12", Equal: "13", Backspace: "14",
  Tab: "15", KeyQ: "16", KeyW: "17", KeyE: "18", KeyR: "19", KeyT: "20",
  KeyY: "21", KeyU: "22", KeyI: "23", KeyO: "24", KeyP: "25",
  BracketLeft: "26", BracketRight: "27", Enter: "28",
  ControlLeft: "29", KeyA: "30", KeyS: "31", KeyD: "32", KeyF: "33",
  KeyG: "34", KeyH: "35", KeyJ: "36", KeyK: "37", KeyL: "38",
  Semicolon: "39", Quote: "40", Backquote: "41",
  ShiftLeft: "42", Backslash: "43", KeyZ: "44", KeyX: "45", KeyC: "46",
  KeyV: "47", KeyB: "48", KeyN: "49", KeyM: "50",
  Comma: "51", Period: "52", Slash: "53", ShiftRight: "54",
  AltLeft: "56", Space: "57", CapsLock: "58",
  F1: "59", F2: "60", F3: "61", F4: "62", F5: "63", F6: "64",
  F7: "65", F8: "66", F9: "67", F10: "68", F11: "87", F12: "88",
  Delete: "3667", Home: "3655", End: "3663", PageUp: "3657", PageDown: "3665",
  ArrowUp: "57416", ArrowLeft: "57419", ArrowRight: "57421", ArrowDown: "57424"
};

class SwitchAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;

    // 實錄音效包快取：switchId -> { status, type, config, spriteBuffer, multiBuffers, validKeys }
    this.packs = new Map();
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this._createNoiseBuffer();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  _createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  // 預載指定軸體的實錄音效包
  async loadPack(switchId) {
    if (this.packs.has(switchId)) return this.packs.get(switchId);

    const entry = { status: "loading", type: null, config: null, spriteBuffer: null, multiBuffers: new Map(), validKeys: [] };
    this.packs.set(switchId, entry);

    try {
      this.init();
      const basePath = `./sounds/${switchId}`;
      const res = await fetch(`${basePath}/config.json`);
      if (!res.ok) throw new Error("找不到 config.json");

      const config = await res.json();
      entry.config = config;
      entry.type = config.key_define_type || "single";

      // 整理所有有效按鍵定義
      const defines = config.defines || {};
      entry.validKeys = Object.keys(defines).filter(k => defines[k] !== null && defines[k] !== undefined);

      if (entry.type === "single") {
        const audioRes = await fetch(`${basePath}/${config.sound}`);
        if (!audioRes.ok) throw new Error(`找不到音檔 ${config.sound}`);
        const arrayBuf = await audioRes.arrayBuffer();
        entry.spriteBuffer = await this.ctx.decodeAudioData(arrayBuf);
      } else if (entry.type === "multi") {
        // 找出所有不重複的音檔並預先解碼
        const uniqueFiles = new Set();
        entry.validKeys.forEach(k => {
          if (typeof defines[k] === "string") uniqueFiles.add(defines[k]);
        });
        if (config.sound && typeof config.sound === "string") uniqueFiles.add(config.sound);

        await Promise.all([...uniqueFiles].map(async (file) => {
          try {
            const r = await fetch(`${basePath}/${file}`);
            if (!r.ok) return;
            const buf = await this.ctx.decodeAudioData(await r.arrayBuffer());
            entry.multiBuffers.set(file, buf);
          } catch (_) { /* 略過單一壞檔 */ }
        }));
      }

      entry.status = "ready";
      console.info(`[Audio] 已載入真實實錄音效包：${switchId} (${config.name || entry.type})`);
    } catch (err) {
      entry.status = "fallback";
      console.warn(`[Audio] 未偵測到 ${switchId} 實錄包（改用內建合成音）。原因：${err.message}`);
    }
    return entry;
  }

  // 播放按鍵按下音效
  playKeyDown(switchId, isBigKey = false, code = "KeyA") {
    if (this.muted) return;
    this.init();

    const pack = this.packs.get(switchId);
    if (!pack) {
      // 背景開始載入實錄包，這次先用備援音避免延遲
      this.loadPack(switchId);
      this._playFallbackDown(switchId, isBigKey);
      return;
    }

    if (pack.status === "ready") {
      const played = this._playRealSample(pack, code, isBigKey);
      if (played) return;
    }

    // 載入中或無實錄包時退回合成音
    this._playFallbackDown(switchId, isBigKey);
  }

  _playRealSample(pack, code, isBigKey) {
    const defines = pack.config.defines || {};
    let mvCode = CODE_TO_MECHVIBES[code];

    // 若該按鍵在音效包沒定義，隨機挑一顆有效字母鍵的真實錄音
    if (!mvCode || !defines[mvCode]) {
      if (pack.validKeys.length === 0) return false;
      mvCode = pack.validKeys[Math.floor(Math.random() * pack.validKeys.length)];
    }

    const def = defines[mvCode];
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    gain.gain.value = 0.9;

    // 微幅隨機音高 (0.98~1.02) 讓連打更自然像真人敲擊
    source.playbackRate.value = 0.98 + Math.random() * 0.04;

    if (pack.type === "single" && pack.spriteBuffer && Array.isArray(def)) {
      const [startMs, durationMs] = def;
      source.buffer = pack.spriteBuffer;
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(0, startMs / 1000, durationMs / 1000);
      return true;
    }

    if (pack.type === "multi") {
      const filename = typeof def === "string" ? def : pack.config.sound;
      const buf = pack.multiBuffers.get(filename);
      if (!buf) return false;
      source.buffer = buf;
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(0);
      return true;
    }

    return false;
  }

  // 回彈音效（若已載入真實實錄包，單次錄音通常已含完整按壓+回彈聲，故不重複疊加假音）
  playKeyUp(switchId) {
    if (this.muted || !this.ctx) return;
    const pack = this.packs.get(switchId);
    if (pack && pack.status === "ready") return;

    const now = this.ctx.currentTime;
    if (switchId === "box_jade") {
      this._synthNoise(now, 4800, 3.5, 0.014, 0.22);
      this._synthTone(now, 1300, 420, 0.016, 0.12, "triangle");
    } else if (switchId !== "frozen_v2") {
      this._synthNoise(now, 1800, 1.5, 0.012, 0.05);
    }
  }

  // ==================== 備援合成音（未放音檔時使用） ====================
  _playFallbackDown(switchId, isBigKey) {
    const now = this.ctx.currentTime;
    const pitchScale = (isBigKey ? 0.76 : 1.0) * (0.96 + Math.random() * 0.08);

    switch (switchId) {
      case "cherry_red":
        this._synthTone(now, 240 * pitchScale, 90, 0.045, 0.22, "triangle");
        this._synthNoise(now, 2200 * pitchScale, 1.4, 0.025, 0.16);
        break;
      case "oil_king":
        this._synthTone(now, 155 * pitchScale, 58, 0.07, 0.38, "sine");
        this._synthNoise(now, 780 * pitchScale, 1.8, 0.038, 0.24);
        break;
      case "holy_panda":
        this._synthNoise(now, 1600 * pitchScale, 2.2, 0.015, 0.14);
        this._synthTone(now + 0.008, 320 * pitchScale, 120, 0.055, 0.3, "triangle");
        this._synthNoise(now + 0.008, 1250 * pitchScale, 1.5, 0.032, 0.22);
        break;
      case "box_jade":
        this._synthNoise(now, 4400 * pitchScale, 3.2, 0.018, 0.34);
        this._synthTone(now, 1150 * pitchScale, 320, 0.022, 0.24, "square");
        this._synthTone(now + 0.012, 220 * pitchScale, 85, 0.04, 0.2, "triangle");
        break;
      case "frozen_v2":
        this._synthTone(now, 120 * pitchScale, 55, 0.035, 0.09, "sine");
        this._synthNoise(now, 450 * pitchScale, 1.0, 0.02, 0.05);
        break;
    }
  }

  _synthTone(startTime, startFreq, endFreq, duration, volume, type = "sine") {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  _synthNoise(startTime, filterFreq, q, duration, volume) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }
}

const audioEngine = new SwitchAudioEngine();