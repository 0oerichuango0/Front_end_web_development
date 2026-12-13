// ==================== Web Audio API 真實軸體實錄音效引擎 ====================
// 完整支援 Mechvibes v2 (config_version: "2", audio_file, definitions, timing)
// 同時向下相容 Mechvibes v1 (sound, defines, single / multi)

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

  // 同時支援 v2 (definitions) 與 v1 (defines)
  _getDefines(config) {
    return config.definitions || config.defines || config.keys || config.sounds || {};
  }

  _detectPackType(config, defines, validKeys) {
    const declared = config.definition_method || config.key_define_type;
    if (validKeys.length > 0) {
      const sample = defines[validKeys[0]];
      // v2 single 格式：{ timing: [[start, end]] }
      if (sample && typeof sample === "object" && Array.isArray(sample.timing)) return "single";
      if (typeof sample === "string") return "multi";
      if (Array.isArray(sample) && typeof sample[0] === "string") return "multi";
      if (Array.isArray(sample) && typeof sample[0] === "number") return "single";
      if (sample && typeof sample === "object") {
        if (typeof sample.start === "number" || typeof sample.offset === "number") return "single";
        return "multi";
      }
    }
    return declared || "single";
  }

  _extractFilename(def) {
    let raw = null;
    if (typeof def === "string") raw = def;
    else if (Array.isArray(def) && typeof def[0] === "string") raw = def[0];
    else if (def && typeof def === "object") {
      raw = def.down || def.press || def.audio_file || Object.values(def).find(v => typeof v === "string");
    }
    return raw ? raw.replace(/^\.\//, "") : null;
  }

  // 解析單鍵的時間片段（支援 v2 timing: [[a, b]] 與 v1 [start, duration]）
  _extractTimeSlice(def, index = 0) {
    // Mechvibes v2 格式：{ timing: [ [startMs, endMs], ... ] }
    if (def && typeof def === "object" && Array.isArray(def.timing) && def.timing.length > index) {
      const pair = def.timing[index];
      if (Array.isArray(pair) && pair.length >= 2 && typeof pair[0] === "number" && typeof pair[1] === "number") {
        const [a, b] = pair;
        // 若 b > a 且 a > 0，視為 [startMs, endMs]；否則視為 [startMs, durationMs]
        const dur = (b > a && a > 0 && (b - a) < 3000) ? (b - a) : b;
        return { startMs: a, durationMs: dur };
      }
    }

    // Mechvibes v1 格式：[startMs, durationMs]
    if (index === 0 && Array.isArray(def) && typeof def[0] === "number") {
      return { startMs: def[0], durationMs: def[1] ?? 180 };
    }

    // 其他物件格式：{ start, duration }
    if (index === 0 && def && typeof def === "object" && (typeof def.start === "number" || typeof def.offset === "number")) {
      return {
        startMs: def.start ?? def.offset ?? 0,
        durationMs: def.duration ?? def.length ?? 180
      };
    }

    return null;
  }

  async loadPack(switchId) {
    if (this.packs.has(switchId)) return this.packs.get(switchId);

    const entry = {
      status: "loading",
      type: null,
      config: null,
      defines: {},
      spriteBuffer: null,
      multiBuffers: new Map(),
      validKeys: [],
      loggedPlay: false
    };
    this.packs.set(switchId, entry);

    try {
      this.init();
      const basePath = `./sounds/${switchId}`;
      const res = await fetch(`${basePath}/config.json`);
      if (!res.ok) throw new Error("找不到 config.json");

      const config = await res.json();
      entry.config = config;
      entry.defines = this._getDefines(config);
      entry.validKeys = Object.keys(entry.defines).filter(
        k => entry.defines[k] !== null && entry.defines[k] !== undefined && entry.defines[k] !== ""
      );

      entry.type = this._detectPackType(config, entry.defines, entry.validKeys);

      if (entry.type === "single") {
        const candidates = [
          config.audio_file,       // Mechvibes v2 欄位（優先）
          config.sound,            // Mechvibes v1 欄位
          config.sound_file,
          config.audio,
          config.file,
          "concatenated_audio.wav",
          "concatenated_audio.ogg",
          "sound.ogg",
          "sound.wav",
          "sound.mp3"
        ].filter(Boolean);

        let loadedBuffer = null;
        let loadedFile = null;
        for (const filename of [...new Set(candidates)]) {
          const cleanName = String(filename).replace(/^\.\//, "");
          const audioRes = await fetch(`${basePath}/${cleanName}`);
          if (audioRes.ok) {
            const arrayBuf = await audioRes.arrayBuffer();
            loadedBuffer = await this.ctx.decodeAudioData(arrayBuf);
            loadedFile = cleanName;
            break;
          }
        }

        if (!loadedBuffer) {
          throw new Error(`找不到單一音檔（config 欄位：${Object.keys(config).join(", ")}）`);
        }
        entry.spriteBuffer = loadedBuffer;
        console.info(
          `[Audio] 已載入實錄包：${switchId}（v${config.config_version || "1"} / single，音檔：${loadedFile}，時長：${loadedBuffer.duration.toFixed(2)}s，有效鍵數：${entry.validKeys.length}）`
        );
      } else {
        const uniqueFiles = new Set();
        entry.validKeys.forEach(k => {
          const fn = this._extractFilename(entry.defines[k]);
          if (fn) uniqueFiles.add(fn);
        });
        const fallbackFile = config.audio_file || config.sound;
        if (typeof fallbackFile === "string" && fallbackFile) {
          uniqueFiles.add(fallbackFile.replace(/^\.\//, ""));
        }

        await Promise.all([...uniqueFiles].map(async (file) => {
          try {
            const r = await fetch(`${basePath}/${file}`);
            if (!r.ok) return;
            const buf = await this.ctx.decodeAudioData(await r.arrayBuffer());
            entry.multiBuffers.set(file, buf);
          } catch (_) {}
        }));

        if (entry.multiBuffers.size === 0) {
          throw new Error(`多檔模式未成功載入任何音檔（共嘗試 ${uniqueFiles.size} 個）`);
        }
        console.info(
          `[Audio] 已載入實錄包：${switchId}（multi，成功載入 ${entry.multiBuffers.size} 個音檔）`
        );
      }

      entry.status = "ready";
    } catch (err) {
      entry.status = "fallback";
      console.warn(`[Audio] 未偵測到 ${switchId} 實錄包（改用內建合成音）。原因：${err.message}`);
    }
    return entry;
  }

  _resolveKeyDef(pack, code) {
    const defines = pack.defines || {};
    // 1. 優先直接比對瀏覽器鍵碼（Mechvibes v2 格式：KeyA, Space, AltLeft...）
    if (defines[code]) return { key: code, def: defines[code] };
    // 2. 其次比對 Mechvibes v1 數字鍵碼
    const mvCode = CODE_TO_MECHVIBES[code];
    if (mvCode && defines[mvCode]) return { key: mvCode, def: defines[mvCode] };
    // 3. 若該鍵未定義，隨機挑一顆有效按鍵
    if (pack.validKeys.length > 0) {
      const randKey = pack.validKeys[Math.floor(Math.random() * pack.validKeys.length)];
      return { key: randKey, def: defines[randKey] };
    }
    return null;
  }

  playKeyDown(switchId, isBigKey = false, code = "KeyA") {
    if (this.muted) return;
    this.init();

    const pack = this.packs.get(switchId);
    if (!pack) {
      this.loadPack(switchId);
      this._playFallbackDown(switchId, isBigKey);
      return;
    }

    if (pack.status === "ready") {
      const result = this._playRealSample(pack, code, 0);
      if (result.ok) {
        if (!pack.loggedPlay) {
          console.info(`[Audio] 實際播放實錄音成功（${switchId}）：`, result.detail);
          pack.loggedPlay = true;
        }
        return;
      }
      console.warn(`[Audio] ${switchId} 實錄播放失敗，退回合成音。原因：${result.reason}`);
    }

    this._playFallbackDown(switchId, isBigKey);
  }

  // 若 v2 音效包有第二組 timing（回彈聲），放開按鍵時一併播放
  playKeyUp(switchId, code = "KeyA") {
    if (this.muted || !this.ctx) return;
    const pack = this.packs.get(switchId);
    if (pack && pack.status === "ready") {
      if (pack.type === "single") {
        this._playRealSample(pack, code, 1);
      }
      return;
    }

    const now = this.ctx.currentTime;
    if (switchId === "box_jade") {
      this._synthNoise(now, 4800, 3.5, 0.014, 0.22);
      this._synthTone(now, 1300, 420, 0.016, 0.12, "triangle");
    } else if (switchId !== "frozen_v2") {
      this._synthNoise(now, 1800, 1.5, 0.012, 0.05);
    }
  }

  _playRealSample(pack, code, timingIndex = 0) {
    const resolved = this._resolveKeyDef(pack, code);
    if (!resolved) {
      return { ok: false, reason: "defines/definitions 內無任何有效按鍵定義" };
    }

    const { key, def } = resolved;
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    gain.gain.value = 1.0;
    source.playbackRate.value = 0.98 + Math.random() * 0.04;

    if (pack.type === "single" && pack.spriteBuffer) {
      const slice = this._extractTimeSlice(def, timingIndex);
      if (!slice) {
        return { ok: false, reason: timingIndex > 0 ? "無回彈音片段" : `無法解析時間定義：${JSON.stringify(def)}` };
      }
      const startSec = Math.max(0, slice.startMs / 1000);
      const durSec = Math.max(0.02, slice.durationMs / 1000);
      if (startSec >= pack.spriteBuffer.duration) {
        return {
          ok: false,
          reason: `時間起點 ${startSec.toFixed(2)}s 超出音檔總長 ${pack.spriteBuffer.duration.toFixed(2)}s`
        };
      }
      source.buffer = pack.spriteBuffer;
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(0, startSec, durSec);
      return { ok: true, detail: `key=${key}, start=${startSec.toFixed(3)}s, dur=${durSec.toFixed(3)}s` };
    }

    if (pack.type === "multi" && timingIndex === 0) {
      const fallbackFile = pack.config.audio_file || pack.config.sound;
      const filename = this._extractFilename(def) || (fallbackFile ? fallbackFile.replace(/^\.\//, "") : null);
      let buf = filename ? pack.multiBuffers.get(filename) : null;
      if (!buf && pack.multiBuffers.size > 0) {
        const allBufs = [...pack.multiBuffers.values()];
        buf = allBufs[Math.floor(Math.random() * allBufs.length)];
      }
      if (!buf) {
        return { ok: false, reason: `multi 模式找不到對應音檔：${filename}` };
      }
      source.buffer = buf;
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(0);
      return { ok: true, detail: `key=${key}, file=${filename}` };
    }

    return { ok: false, reason: `未知模式：${pack.type}` };
  }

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
