// === 音频系统 ===
// 管理宝可梦叫声、技能音效、背景音乐

const AudioManager = {
  ctx: null,
  bgmGain: null,
  sfxGain: null,
  cryGain: null,
  bgmSource: null,
  bgmEnabled: true,
  sfxEnabled: true,
  cryEnabled: true,
  bgmTimer: null,
  bgmNoteIndex: 0,

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.cryGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.15;
      this.sfxGain.gain.value = 0.3;
      this.cryGain.gain.value = 0.4;
      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.cryGain.connect(this.ctx.destination);
    } catch(e) {
      console.log('AudioContext not supported');
    }
  },

  // 确保上下文已恢复（浏览器需要用户交互后才能播放）
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  // === 播放宝可梦叫声 ===
  playCry(pokemonId) {
    if (!this.cryEnabled || !this.ctx) return;
    this.resume();
    const idStr = String(pokemonId).padStart(3, '0');
    const url = 'assets/cries/' + idStr + '.ogg';

    fetch(url).then(r => r.arrayBuffer()).then(buf => {
      this.ctx.decodeAudioData(buf, (audioBuffer) => {
        const src = this.ctx.createBufferSource();
        src.buffer = audioBuffer;
        src.connect(this.cryGain);
        src.start(0);
      });
    }).catch(() => {});
  },

  // === 播放技能音效（按属性合成）===
  playSfx(moveType) {
    if (!this.sfxEnabled || !this.ctx) return;
    this.resume();
    const t = this.ctx.currentTime;
    const type = (moveType || 'Normal').toLowerCase();

    // 按属性合成不同音效
    const configs = {
      fire:      { freq: 220, type: 'sawtooth', dur: 0.4, sweep: 660, noise: true },
      water:     { freq: 440, type: 'sine',     dur: 0.5, sweep: 220, noise: false },
      electric:  { freq: 880, type: 'square',   dur: 0.2, sweep: 1760, noise: false },
      grass:     { freq: 330, type: 'triangle', dur: 0.3, sweep: 440, noise: false },
      ice:       { freq: 1200, type: 'sine',    dur: 0.4, sweep: 600, noise: true },
      psychic:   { freq: 523, type: 'sine',     dur: 0.5, sweep: 1046, noise: false },
      dragon:    { freq: 110, type: 'sawtooth', dur: 0.5, sweep: 220, noise: true },
      dark:      { freq: 146, type: 'sawtooth', dur: 0.3, sweep: 73, noise: true },
      fighting:  { freq: 200, type: 'square',   dur: 0.2, sweep: 100, noise: true },
      ground:    { freq: 80,  type: 'sawtooth', dur: 0.4, sweep: 40, noise: true },
      rock:      { freq: 120, type: 'square',   dur: 0.3, sweep: 60, noise: true },
      bug:       { freq: 660, type: 'triangle', dur: 0.25, sweep: 880, noise: false },
      ghost:     { freq: 196, type: 'sine',     dur: 0.4, sweep: 98, noise: false },
      poison:    { freq: 220, type: 'sawtooth', dur: 0.3, sweep: 110, noise: true },
      flying:    { freq: 880, type: 'sine',     dur: 0.3, sweep: 440, noise: false },
      normal:    { freq: 440, type: 'square',   dur: 0.15, sweep: 220, noise: false },
      steel:     { freq: 300, type: 'square',   dur: 0.2, sweep: 150, noise: true }
    };

    const cfg = configs[type] || configs.normal;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = cfg.type;
    osc.frequency.setValueAtTime(cfg.freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, cfg.sweep), t + cfg.dur);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + cfg.dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + cfg.dur);

    // 白噪声层（打击感）
    if (cfg.noise) {
      const bufSize = this.ctx.sampleRate * cfg.dur;
      const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2);
      }
      const noiseSrc = this.ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.value = 0.15;
      noiseSrc.connect(noiseGain);
      noiseGain.connect(this.sfxGain);
      noiseSrc.start(t);
    }
  },

  // === 物理攻击命中音效 ===
  playHit() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.resume();
    const t = this.ctx.currentTime;
    const bufSize = this.ctx.sampleRate * 0.1;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 3);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.2;
    src.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
  },

  // === 战斗背景音乐（合成循环旋律）===
  startBGM() {
    if (!this.bgmEnabled || !this.ctx) return;
    this.resume();
    this.stopBGM();

    // 简单的战斗BGM旋律（C小调）
    const melody = [
      {note: 261.63, dur: 0.2},  // C4
      {note: 311.13, dur: 0.2},  // Eb4
      {note: 349.23, dur: 0.2},  // F4
      {note: 392.00, dur: 0.2},  // G4
      {note: 466.16, dur: 0.2},  // Bb4
      {note: 523.25, dur: 0.4},  // C5
      {note: 466.16, dur: 0.2},  // Bb4
      {note: 392.00, dur: 0.4},  // G4
      {note: 349.23, dur: 0.2},  // F4
      {note: 311.13, dur: 0.2},  // Eb4
      {note: 261.63, dur: 0.4},  // C4
      {note: 0, dur: 0.3},       // rest
    ];

    const bass = [
      {note: 130.81, dur: 0.4},  // C3
      {note: 130.81, dur: 0.4},
      {note: 155.56, dur: 0.4},  // Eb3
      {note: 155.56, dur: 0.4},
      {note: 174.61, dur: 0.4},  // F3
      {note: 174.61, dur: 0.4},
      {note: 196.00, dur: 0.4},  // G3
      {note: 196.00, dur: 0.4},
    ];

    this.bgmNoteIndex = 0;
    let bassIndex = 0;
    let nextNoteTime = this.ctx.currentTime + 0.1;

    const scheduleNote = () => {
      if (!this.bgmEnabled || !this.ctx) return;
      const ahead = 0.3;
      while (nextNoteTime < this.ctx.currentTime + ahead) {
        const m = melody[this.bgmNoteIndex % melody.length];
        const b = bass[bassIndex % bass.length];

        // 旋律
        if (m.note > 0) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.value = m.note;
          gain.gain.setValueAtTime(0, nextNoteTime);
          gain.gain.linearRampToValueAtTime(0.08, nextNoteTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + m.dur);
          osc.connect(gain);
          gain.connect(this.bgmGain);
          osc.start(nextNoteTime);
          osc.stop(nextNoteTime + m.dur);
        }

        // 贝斯
        if (b.note > 0) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = b.note;
          gain.gain.setValueAtTime(0, nextNoteTime);
          gain.gain.linearRampToValueAtTime(0.06, nextNoteTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + b.dur);
          osc.connect(gain);
          gain.connect(this.bgmGain);
          osc.start(nextNoteTime);
          osc.stop(nextNoteTime + b.dur);
        }

        nextNoteTime += Math.max(m.dur, b.dur);
        this.bgmNoteIndex++;
        bassIndex++;
      }
      this.bgmTimer = setTimeout(scheduleNote, 100);
    };
    scheduleNote();
  },

  stopBGM() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    // 同时停止通过 <audio> 元素播放的文件型 BGM
    this.stopFileBGM();
  },

  // === 播放外部音频文件(.m4a/.mp3/.ogg) ===
  // fileUrl: 音频文件路径；loop: 是否循环；onEnded: 结束回调
  playFileBGM(fileUrl, loop = false, onEnded) {
    if (!this.bgmEnabled) return;
    this.resume();
    this.stopFileBGM();
    // 停止合成 BGM
    if (this.bgmTimer) { clearTimeout(this.bgmTimer); this.bgmTimer = null; }

    const audio = new Audio(fileUrl);
    audio.loop = loop;
    audio.volume = 0.5;
    // 确保用户交互后播放
    audio.play().catch(() => {});
    if (onEnded) {
      audio.addEventListener('ended', onEnded, { once: true });
    }
    this._fileBgmEl = audio;
  },

  // 停止文件型 BGM
  stopFileBGM() {
    if (this._fileBgmEl) {
      try {
        this._fileBgmEl.pause();
        this._fileBgmEl.currentTime = 0;
        this._fileBgmEl.src = '';
      } catch {}
      this._fileBgmEl = null;
    }
  },

  // === 选择界面背景音乐 ===
  startSelectBGM() {
    if (!this.bgmEnabled || !this.ctx) return;
    this.resume();
    this.stopBGM();

    // 轻快的小精灵选择旋律（C大调）
    const melody = [
      {note: 523.25, dur: 0.3},
      {note: 587.33, dur: 0.3},
      {note: 659.25, dur: 0.3},
      {note: 698.46, dur: 0.3},
      {note: 783.99, dur: 0.6},
      {note: 698.46, dur: 0.3},
      {note: 659.25, dur: 0.3},
      {note: 587.33, dur: 0.6},
      {note: 659.25, dur: 0.3},
      {note: 587.33, dur: 0.3},
      {note: 523.25, dur: 0.6},
      {note: 0, dur: 0.3},
    ];

    this.bgmNoteIndex = 0;
    let nextNoteTime = this.ctx.currentTime + 0.1;

    const scheduleNote = () => {
      if (!this.bgmEnabled || !this.ctx) return;
      const ahead = 0.3;
      while (nextNoteTime < this.ctx.currentTime + ahead) {
        const m = melody[this.bgmNoteIndex % melody.length];
        if (m.note > 0) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = m.note;
          gain.gain.setValueAtTime(0, nextNoteTime);
          gain.gain.linearRampToValueAtTime(0.06, nextNoteTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + m.dur);
          osc.connect(gain);
          gain.connect(this.bgmGain);
          osc.start(nextNoteTime);
          osc.stop(nextNoteTime + m.dur);
        }
        nextNoteTime += m.dur;
        this.bgmNoteIndex++;
      }
      this.bgmTimer = setTimeout(scheduleNote, 100);
    };
    scheduleNote();
  },

  // === 音量控制 ===
  setBGMVolume(v) {
    if (this.bgmGain) this.bgmGain.gain.value = v;
  },

  toggleBGM() {
    this.bgmEnabled = !this.bgmEnabled;
    if (!this.bgmEnabled) this.stopBGM();
    return this.bgmEnabled;
  },

  toggleSFX() {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  },

  toggleCry() {
    this.cryEnabled = !this.cryEnabled;
    return this.cryEnabled;
  }
};

window.AudioManager = AudioManager;
