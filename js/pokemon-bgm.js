/**
 * 宝可梦风格 BGM 合成引擎 V2
 * 基于原作音乐风格，用 Web Audio API 合成更贴近原作的旋律
 * 
 * 包含：
 * - 野生战斗 BGM（仿绿宝石 Wild Pokemon Battle）
 * - 训练师战斗 BGM（仿红蓝 Trainer Battle）
 * - 道馆战斗 BGM（仿金银 Gym Leader Battle）
 * - 小精灵选择界面 BGM（仿绿宝石 Route 110 风格）
 * - 胜利 BGM（仿 Victory 主题）
 */

const PokemonBGM = {
  ctx: null,
  masterGain: null,
  bgmGain: null,
  currentBGM: null,
  bgmTimer: null,
  bgmEnabled: true,
  currentTrack: null,
  noteIndex: 0,
  nextNoteTime: 0,
  loopCount: 0,

  // 外部音频文件播放
  audioFiles: {},
  currentAudioKey: null,

  init() {
    // 如果已有 ctx，确保 gain 节点也存在
    if (this.ctx) {
      if (!this.bgmGain) {
        this.masterGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.12;
        this.bgmGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 1.0;
      }
      return;
    }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.12;
      this.bgmGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = 1.0;
    } catch(e) {
      console.log('AudioContext not supported');
    }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  // === 音符频率表 ===
  notes: {
    'C0':16.35,'C#0':17.32,'D0':18.35,'D#0':19.45,'E0':20.60,'F0':21.83,'F#0':23.12,'G0':24.50,'G#0':25.96,'A0':27.50,'A#0':29.14,'B0':30.87,
    'C1':32.70,'C#1':34.65,'D1':36.71,'D#1':38.89,'E1':41.20,'F1':43.65,'F#1':46.25,'G1':49.00,'G#1':51.91,'A1':55.00,'A#1':58.27,'B1':61.74,
    'C2':65.41,'C#2':69.30,'D2':73.42,'D#2':77.78,'E2':82.41,'F2':87.31,'F#2':92.50,'G2':98.00,'G#2':103.83,'A2':110.00,'A#2':116.54,'B2':123.47,
    'C3':130.81,'C#3':138.59,'D3':146.83,'D#3':155.56,'E3':164.81,'F3':174.61,'F#3':185.00,'G3':196.00,'G#3':207.65,'A3':220.00,'A#3':233.08,'B3':246.94,
    'C4':261.63,'C#4':277.18,'D4':293.66,'D#4':311.13,'E4':329.63,'F4':349.23,'F#4':369.99,'G4':392.00,'G#4':415.30,'A4':440.00,'A#4':466.16,'B4':493.88,
    'C5':523.25,'C#5':554.37,'D5':587.33,'D#5':622.25,'E5':659.25,'F5':698.46,'F#5':739.99,'G5':783.99,'G#5':830.61,'A5':880.00,'A#5':932.33,'B5':987.77,
    'C6':1046.50,'D6':1174.66,'E6':1318.51,'G6':1567.98,
    'R': 0 // rest
  },

  // === 旋律数据 ===
  // 每首曲子包含 melody(旋律)、bass(贝斯)、drum(鼓点)、tempo(BPM)
  tracks: {
    // 野生宝可梦战斗 - 仿绿宝石风格（急促、紧张感）
    'wild': {
      tempo: 144,
      lead: [
        // 引子 - 2小节
        ['E5',0.25],['B4',0.25],['C5',0.25],['D5',0.25],['C5',0.25],['B4',0.25],['A4',0.25],['A4',0.25],
        ['C5',0.25],['E5',0.25],['D5',0.25],['C5',0.25],['B4',0.5],['C5',0.25],['D5',0.25],
        ['E5',0.5],['C5',0.25],['D5',0.25],['E5',0.5],['B5',0.25],['A5',0.25],
        ['G5',0.25],['E5',0.25],['G5',0.25],['A5',0.5],['E5',0.25],['D5',0.25],['E5',0.25],['B4',0.25],
        // 主旋律循环
        ['B4',0.25],['C5',0.25],['D5',0.25],['E5',0.25],['C5',0.25],['A4',0.25],['A4',0.5],
        ['R',0.25],['D5',0.25],['F5',0.25],['A5',0.25],['G5',0.25],['F5',0.25],['E5',0.5],
        ['C5',0.25],['E5',0.25],['A5',0.5],['G5',0.25],['E5',0.25],['C5',0.25],['D5',0.25],['B4',0.5],
        ['R',0.5],
      ],
      bass: [
        ['A2',0.5],['A2',0.5],['A2',0.5],['A2',0.5],
        ['E2',0.5],['E2',0.5],['E2',0.5],['E2',0.5],
        ['A2',0.5],['A2',0.5],['D3',0.5],['D3',0.5],
        ['E2',0.5],['E2',0.5],['E2',0.5],['E2',0.5],
        // loop
        ['A2',0.5],['A2',0.5],['E2',0.5],['E2',0.5],
        ['D2',0.5],['D2',0.5],['A2',0.5],['A2',0.5],
        ['C2',0.5],['C2',0.5],['E2',0.5],['E2',0.5],
        ['A2',0.5],['A2',0.5],['A2',0.5],['A2',0.5],
      ],
      drum: 'fast',
      waveType: 'square',
      bassWave: 'triangle',
    },

    // 训练师战斗 - 仿红蓝/火红风格（雄壮、进行曲感）
    'trainer': {
      tempo: 120,
      lead: [
        // 引子
        ['C5',0.25],['C5',0.25],['D5',0.5],['E5',0.25],['F5',0.25],
        ['E5',0.5],['D5',0.25],['C5',0.25],['B4',0.5],
        ['C5',0.25],['D5',0.25],['E5',0.25],['F5',0.25],['G5',0.5],
        ['A5',0.25],['G5',0.25],['F5',0.25],['E5',0.25],['D5',0.5],
        // 主旋律
        ['G5',0.25],['F5',0.25],['E5',0.25],['D5',0.25],['E5',0.25],['C5',0.25],['D5',0.5],
        ['F5',0.25],['E5',0.25],['D5',0.25],['C5',0.25],['D5',0.25],['B4',0.25],['C5',0.5],
        ['C5',0.25],['E5',0.25],['G5',0.25],['C6',0.25],['B5',0.25],['G5',0.25],['A5',0.5],
        ['G5',0.25],['F5',0.25],['E5',0.25],['D5',0.25],['C5',0.5],['R',0.5],
      ],
      bass: [
        ['C3',0.5],['G2',0.5],['C3',0.5],['G2',0.5],
        ['F2',0.5],['C3',0.5],['G2',0.5],['C3',0.5],
        ['C3',0.5],['G2',0.5],['C3',0.5],['G2',0.5],
        ['F2',0.5],['F2',0.5],['G2',0.5],['G2',0.5],
        // loop
        ['C3',0.5],['G2',0.5],['C3',0.5],['G2',0.5],
        ['F2',0.5],['C3',0.5],['G2',0.5],['G2',0.5],
        ['A2',0.5],['E2',0.5],['A2',0.5],['E2',0.5],
        ['F2',0.5],['G2',0.5],['C3',0.5],['G2',0.5],
      ],
      drum: 'march',
      waveType: 'square',
      bassWave: 'sawtooth',
    },

    // 道馆馆主战斗 - 仿金银/心金魂银风格（庄严、激烈）
    'gym': {
      tempo: 160,
      lead: [
        // 引子 - 快速上升音阶
        ['C5',0.125],['D5',0.125],['E5',0.125],['F5',0.125],['G5',0.125],['A5',0.125],['B5',0.125],['C6',0.25],
        ['B5',0.125],['A5',0.125],['G5',0.125],['F5',0.125],['E5',0.125],['D5',0.125],['C5',0.25],
        ['G5',0.25],['E5',0.25],['C5',0.25],['E5',0.25],['G5',0.5],
        ['A5',0.25],['F5',0.25],['D5',0.25],['F5',0.25],['A5',0.5],
        // 主旋律 - 激烈
        ['E5',0.125],['E5',0.125],['F5',0.25],['G5',0.25],['F5',0.125],['E5',0.125],['D5',0.25],
        ['E5',0.125],['F5',0.125],['G5',0.125],['A5',0.125],['G5',0.125],['F5',0.125],['E5',0.25],
        ['C5',0.25],['D5',0.25],['E5',0.25],['F5',0.25],['G5',0.25],['A5',0.25],
        ['G5',0.125],['F5',0.125],['E5',0.125],['D5',0.125],['C5',0.5],
      ],
      bass: [
        ['C2',0.25],['C2',0.25],['G2',0.25],['C2',0.25],
        ['C2',0.25],['C2',0.25],['G2',0.25],['C2',0.25],
        ['A2',0.25],['A2',0.25],['E2',0.25],['A2',0.25],
        ['F2',0.25],['F2',0.25],['C2',0.25],['F2',0.25],
        // loop
        ['C2',0.25],['G2',0.25],['C2',0.25],['G2',0.25],
        ['A2',0.25],['E2',0.25],['A2',0.25],['E2',0.25],
        ['F2',0.25],['C2',0.25],['F2',0.25],['C2',0.25],
        ['G2',0.25],['G2',0.25],['C2',0.25],['G2',0.25],
      ],
      drum: 'intense',
      waveType: 'square',
      bassWave: 'sawtooth',
    },

    // 小精灵选择界面 - 仿绿宝石 Route 110 风格（轻快、探索感）
    'select': {
      tempo: 112,
      lead: [
        ['E5',0.25],['D5',0.25],['C5',0.25],['D5',0.25],['E5',0.25],['E5',0.25],['E5',0.25],['R',0.25],
        ['D5',0.25],['D5',0.25],['D5',0.25],['R',0.25],['E5',0.25],['G5',0.25],['G5',0.25],['R',0.25],
        ['E5',0.25],['D5',0.25],['C5',0.25],['D5',0.25],['E5',0.25],['E5',0.25],['E5',0.25],['E5',0.25],
        ['D5',0.25],['D5',0.25],['E5',0.25],['D5',0.25],['C5',0.5],['R',0.5],
      ],
      bass: [
        ['C3',0.5],['G2',0.5],['A2',0.5],['E2',0.5],
        ['F2',0.5],['C3',0.5],['G2',0.5],['G2',0.5],
        ['C3',0.5],['G2',0.5],['A2',0.5],['E2',0.5],
        ['F2',0.5],['G2',0.5],['C3',0.5],['G2',0.5],
      ],
      drum: 'light',
      waveType: 'triangle',
      bassWave: 'triangle',
    },

    // 胜利 - 仿 Victory 主题（辉煌、庆祝）
    'victory': {
      tempo: 100,
      lead: [
        ['C5',0.25],['E5',0.25],['G5',0.25],['C6',0.5],
        ['B5',0.25],['G5',0.25],['E5',0.5],
        ['D5',0.25],['F5',0.25],['A5',0.5],
        ['G5',0.25],['E5',0.25],['C5',0.5],
        ['C5',0.25],['E5',0.25],['G5',0.25],['C6',0.25],
        ['D6',0.5],['C6',0.25],['G5',0.25],
        ['E5',0.25],['G5',0.25],['E5',0.25],['C5',0.25],
        ['C5',1.0],
      ],
      bass: [
        ['C3',1.0],['G2',0.5],['C3',0.5],
        ['F2',0.5],['C3',0.5],['G2',1.0],
        ['C3',0.5],['E2',0.5],['F2',0.5],['G2',0.5],
        ['C3',1.0],['C3',1.0],
      ],
      drum: 'fanfare',
      waveType: 'square',
      bassWave: 'triangle',
    },
  },

  // === 鼓点模式 ===
  drumPatterns: {
    'fast':    [1,0,1,0, 1,0,1,0, 0,0,1,0, 1,0,0,1],
    'march':   [1,0,0,0, 1,0,0,0, 1,0,1,0, 1,0,0,0],
    'intense': [1,0,1,1, 1,0,1,0, 1,1,1,0, 1,0,1,1],
    'light':   [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
    'fanfare': [1,0,0,1, 0,0,1,0, 0,1,0,0, 1,1,0,0],
    'none':    [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
  },

  // === 合成单音 ===
  playNote(freq, time, duration, type, gainNode, volume = 1.0) {
    if (freq <= 0) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;

    // ADSR envelope
    const attack = 0.01;
    const decay = 0.05;
    const sustain = volume * 0.6;
    const release = Math.min(0.08, duration * 0.3);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + attack);
    gain.gain.linearRampToValueAtTime(sustain, time + attack + decay);
    gain.gain.setValueAtTime(sustain, time + duration - release);
    gain.gain.linearRampToValueAtTime(0, time + duration);

    osc.connect(gain);
    gain.connect(gainNode);
    osc.start(time);
    osc.stop(time + duration + 0.01);
  },

  // === 合成鼓点 ===
  playDrum(time, pattern_index, gainNode) {
    const patterns = this.drumPatterns[pattern_index] || this.drumPatterns['none'];
    const idx = this.noteIndex % patterns.length;
    if (patterns[idx]) {
      // Kick drum (低频)
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(30, time + 0.1);
      gain.gain.setValueAtTime(0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      gain.connect(gainNode);
      osc.start(time);
      osc.stop(time + 0.12);

      // Hi-hat (高频噪声)
      const bufSize = this.ctx.sampleRate * 0.03;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 4);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hg = this.ctx.createGain();
      hg.gain.value = 0.06;
      src.connect(hg);
      hg.connect(gainNode);
      src.start(time);
    }
  },

  // === 外部音频文件播放 ===
  // 使用 HTMLAudioElement + MediaElementSource（浏览器原生解码，兼容性更好）
  // 支持多个音频文件，按曲目分组管理
  audioFiles: {},       // { trackName: { url, el, mediaSource, loaded, loading } }
  currentAudioKey: null,

  // 预加载音频文件到指定曲目槽位
  loadAudioFile(trackName, url) {
    if (this.audioFiles[trackName]) return;
    const entry = { url, el: null, mediaSource: null, loaded: false, loading: true };
    this.audioFiles[trackName] = entry;
    const audio = new Audio();
    audio.src = url;
    audio.loop = true;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audio.addEventListener('canplaythrough', () => {
      entry.loaded = true;
      entry.loading = false;
    }, { once: true });
    audio.addEventListener('error', () => {
      entry.loading = false;
    }, { once: true });
    entry.el = audio;
  },

  // 播放指定曲目的音频文件
  playAudioFile(trackName) {
    const entry = this.audioFiles[trackName];
    if (!entry || !entry.el || !this.bgmEnabled) return false;
    this.stopAudioFile();
    // 如果文件已加载完成，走 MediaElementSource（可通过 gain 节点控制音量）
    if (entry.loaded && this.ctx) {
      if (!entry.mediaSource) {
        try {
          entry.mediaSource = this.ctx.createMediaElementSource(entry.el);
          entry.mediaSource.connect(this.bgmGain);
        } catch {
          // MediaElementSource 创建失败（可能已创建过），回退到直接播放
          entry.loaded = false;
        }
      }
    }
    // 文件未加载完成或 MediaElementSource 不可用时，直接用 <audio> 元素播放
    // 移动端（特别是 iOS Safari）首次播放需要用户交互，此处依赖调用前已 resume()
    if (!entry.mediaSource) {
      entry.el.volume = 0.12; // 直接控制音量（不经过 gain 节点）
    }
    entry.el.currentTime = 0;
    const playPromise = entry.el.play();
    if (playPromise && playPromise.catch) playPromise.catch(() => {});
    this.currentAudioKey = trackName;
    return true;
  },

  stopAudioFile() {
    if (this.currentAudioKey && this.audioFiles[this.currentAudioKey]) {
      this.audioFiles[this.currentAudioKey].el.pause();
    }
    this.currentAudioKey = null;
  },

  // === 播放指定曲目 ===
  playTrack(trackName) {
    if (!this.bgmEnabled || !this.ctx) return;
    this.resume();
    this.stopBGM();

    // 战斗 BGM：从已加载的音频文件中随机选一首播放
    if (trackName === 'wild' || trackName === 'trainer') {
      this.currentTrack = trackName;
      // 收集所有已加载完成的战斗音频
      const battleTracks = ['battle-gsc', 'battle-wild-frlg', 'battle-trainer-frlg']
        .filter(key => this.audioFiles[key] && this.audioFiles[key].loaded);
      if (battleTracks.length > 0) {
        const pick = battleTracks[Math.floor(Math.random() * battleTracks.length)];
        if (this.playAudioFile(pick)) return;
      }
      // 确保文件已开始加载（首次进入时触发）
      if (!this.audioFiles['battle-gsc']) this.loadAudioFile('battle-gsc', 'assets/bgm/battle-gsc.m4a');
      if (!this.audioFiles['battle-wild-frlg']) this.loadAudioFile('battle-wild-frlg', 'assets/bgm/battle-wild-frlg.m4a');
      if (!this.audioFiles['battle-trainer-frlg']) this.loadAudioFile('battle-trainer-frlg', 'assets/bgm/battle-trainer-frlg.m4a');
      // 合成 BGM 作为过渡（加载完成后下次播放会切换）
    }

    // 小精灵选择/图鉴编辑 BGM：播放华蓝市背景音乐
    if (trackName === 'select') {
      this.currentTrack = trackName;
      if (this.audioFiles['select-cerulean'] && this.audioFiles['select-cerulean'].loaded) {
        if (this.playAudioFile('select-cerulean')) return;
      }
      // 触发加载
      if (!this.audioFiles['select-cerulean']) {
        this.loadAudioFile('select-cerulean', 'assets/bgm/select-cerulean.m4a');
      }
      // 合成 BGM 作为过渡（加载完成后下次播放会切换）
    }

    // 通关 Ending BGM：四天王/小茂挑战胜利时播放
    if (trackName === 'ending') {
      this.currentTrack = trackName;
      if (this.audioFiles['ending-gen1'] && this.audioFiles['ending-gen1'].loaded) {
        if (this.playAudioFile('ending-gen1')) return;
      }
      // 触发加载
      if (!this.audioFiles['ending-gen1']) {
        this.loadAudioFile('ending-gen1', 'assets/bgm/ending-gen1.m4a');
      }
      // 无合成 fallback，直接返回
      return;
    }

    // 首页模式选择 BGM：Opening 黄版
    if (trackName === 'opening') {
      this.currentTrack = trackName;
      if (this.audioFiles['opening-yellow'] && this.audioFiles['opening-yellow'].loaded) {
        if (this.playAudioFile('opening-yellow')) return;
      }
      // 触发加载
      if (!this.audioFiles['opening-yellow']) {
        this.loadAudioFile('opening-yellow', 'assets/bgm/opening-yellow.m4a');
      }
      return;
    }

    // 挑战普通训练师胜利 BGM：循环播放
    if (trackName === 'victory-trainer') {
      this.currentTrack = trackName;
      if (this.audioFiles['victory-trainer'] && this.audioFiles['victory-trainer'].loaded) {
        if (this.playAudioFile('victory-trainer')) return;
      }
      // 触发加载
      if (!this.audioFiles['victory-trainer']) {
        this.loadAudioFile('victory-trainer', 'assets/bgm/victory-trainer.m4a');
      }
      return;
    }

    // 挑战战败 BGM：循环播放
    if (trackName === 'defeat-challenge') {
      this.currentTrack = trackName;
      if (this.audioFiles['defeat-challenge'] && this.audioFiles['defeat-challenge'].loaded) {
        if (this.playAudioFile('defeat-challenge')) return;
      }
      // 触发加载
      if (!this.audioFiles['defeat-challenge']) {
        this.loadAudioFile('defeat-challenge', 'assets/bgm/defeat-challenge.m4a');
      }
      return;
    }

    const track = this.tracks[trackName];
    if (!track) return;

    this.currentTrack = trackName;
    this.noteIndex = 0;
    this.loopCount = 0;
    
    const beatDuration = 60 / track.tempo; // 一拍的时间
    this.nextNoteTime = this.ctx.currentTime + 0.1;

    const scheduleNote = () => {
      if (!this.bgmEnabled || !this.ctx || this.currentTrack !== trackName) return;
      const ahead = 0.3; // 提前 0.3 秒调度

      while (this.nextNoteTime < this.ctx.currentTime + ahead) {
        const leadNote = track.lead[this.noteIndex % track.lead.length];
        const bassNote = track.bass[this.noteIndex % track.bass.length];

        const leadFreq = this.notes[leadNote[0]] || 0;
        const bassFreq = this.notes[bassNote[0]] || 0;
        const leadDur = leadNote[1] * beatDuration * 2; // 16分音符为基准
        const bassDur = bassNote[1] * beatDuration * 2;

        // 旋律
        this.playNote(leadFreq, this.nextNoteTime, leadDur, track.waveType, this.bgmGain, 0.5);
        
        // 贝斯
        this.playNote(bassFreq, this.nextNoteTime, bassDur, track.bassWave, this.bgmGain, 0.35);

        // 鼓点
        this.playDrum(this.nextNoteTime, track.drum, this.bgmGain);

        // 高音和声（每4个音符加一个）
        if (this.noteIndex % 4 === 0 && leadFreq > 0) {
          this.playNote(leadFreq * 2, this.nextNoteTime, leadDur * 0.5, 'triangle', this.bgmGain, 0.15);
        }

        // 取较长的一个作为步进
        const stepDur = Math.max(leadDur, bassDur);
        this.nextNoteTime += stepDur;
        this.noteIndex++;

        // 检测循环完成
        if (this.noteIndex >= track.lead.length) {
          this.loopCount++;
          this.noteIndex = 0;
        }
      }
      this.bgmTimer = setTimeout(scheduleNote, 50);
    };
    scheduleNote();
  },

  // === 便捷方法 ===
  startWildBGM() { this.playTrack('wild'); },
  startTrainerBGM() { this.playTrack('trainer'); },
  startGymBGM() { this.playTrack('gym'); },
  startSelectBGM() { this.playTrack('select'); },
  startVictoryBGM() { this.playTrack('victory'); },

  // === 兼容旧接口 ===
  startBGM() { this.playTrack('wild'); },

  stopBGM() {
    this.stopAudioFile();
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentTrack = null;
    // 淡出效果
    if (this.bgmGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(t);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, t);
      this.bgmGain.gain.linearRampToValueAtTime(0, t + 0.3);
      setTimeout(() => {
        if (this.bgmGain) this.bgmGain.gain.value = 0.12;
      }, 400);
    }
  },

  setVolume(v) {
    if (this.bgmGain) this.bgmGain.gain.value = v * 0.12;
  },

  toggleBGM() {
    this.bgmEnabled = !this.bgmEnabled;
    if (!this.bgmEnabled) this.stopBGM();
    return this.bgmEnabled;
  },
};

// 替换原有的 AudioManager BGM 方法
if (typeof AudioManager !== 'undefined') {
  // 保留原有的 cry 和 sfx 功能，替换 BGM 部分
  const origInit = window.AudioManager.init.bind(window.AudioManager);
  window.AudioManager.init = function() {
    origInit();
    // 复用 AudioManager 已创建的 AudioContext
    if (this.ctx && !window.PokemonBGM.ctx) {
      window.PokemonBGM.ctx = this.ctx;
    }
    // 确保 gain 节点存在
    window.PokemonBGM.init();
    // 预加载战斗 BGM 音频文件（3首随机选取）
    window.PokemonBGM.loadAudioFile('battle-gsc', 'assets/bgm/battle-gsc.m4a');
    window.PokemonBGM.loadAudioFile('battle-wild-frlg', 'assets/bgm/battle-wild-frlg.m4a');
    window.PokemonBGM.loadAudioFile('battle-trainer-frlg', 'assets/bgm/battle-trainer-frlg.m4a');
    // 预加载小精灵选择/图鉴编辑 BGM
    window.PokemonBGM.loadAudioFile('select-cerulean', 'assets/bgm/select-cerulean.m4a');
    // 预加载通关 Ending BGM
    window.PokemonBGM.loadAudioFile('ending-gen1', 'assets/bgm/ending-gen1.m4a');
    // 预加载首页 Opening BGM
    window.PokemonBGM.loadAudioFile('opening-yellow', 'assets/bgm/opening-yellow.m4a');
    // 预加载挑战胜利/战败 BGM
    window.PokemonBGM.loadAudioFile('victory-trainer', 'assets/bgm/victory-trainer.m4a');
    window.PokemonBGM.loadAudioFile('defeat-challenge', 'assets/bgm/defeat-challenge.m4a');
  };
  window.AudioManager.startBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.startWildBGM(); };
  window.AudioManager.startSelectBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.startSelectBGM(); };
  window.AudioManager.stopBGM = function() { window.PokemonBGM.stopBGM(); };
  window.AudioManager.startVictoryBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.startVictoryBGM(); };
  window.AudioManager.playEndingBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.playTrack('ending'); };
  window.AudioManager.playOpeningBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.playTrack('opening'); };
  window.AudioManager.playVictoryTrainerBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.playTrack('victory-trainer'); };
  window.AudioManager.playDefeatBGM = function() { window.PokemonBGM.init(); window.PokemonBGM.playTrack('defeat-challenge'); };
  window.AudioManager.setBGMVolume = function(v) { window.PokemonBGM.setVolume(v); };
  window.AudioManager.toggleBGM = function() { 
    window.PokemonBGM.bgmEnabled = !window.PokemonBGM.bgmEnabled;
    if (!window.PokemonBGM.bgmEnabled) window.PokemonBGM.stopBGM();
    return window.PokemonBGM.bgmEnabled;
  };
  window.AudioManager.playTrack = function(name) { window.PokemonBGM.init(); window.PokemonBGM.playTrack(name); };
  window.AudioManager.getCurrentTrack = function() { return window.PokemonBGM.currentTrack; };
  // 播放外部音频文件（.m4a/.mp3）—— 不经过预加载机制，直接用 <audio> 元素播放
  window.AudioManager.playFileBGM = function(fileUrl, loop, onEnded) {
    if (!window.PokemonBGM.bgmEnabled) return;
    window.PokemonBGM.init();
    window.PokemonBGM.resume();
    // 停止当前所有 BGM（合成 + 文件）
    window.PokemonBGM.stopBGM();
    if (window.AudioManager._fileBgmEl) {
      try { window.AudioManager._fileBgmEl.pause(); window.AudioManager._fileBgmEl.src = ''; } catch {}
    }
    const audio = new Audio(fileUrl);
    audio.loop = !!loop;
    audio.volume = 0.5;
    audio.play().catch(() => {});
    if (onEnded) audio.addEventListener('ended', onEnded, { once: true });
    window.AudioManager._fileBgmEl = audio;
  };
  window.AudioManager.stopFileBGM = function() {
    if (window.AudioManager._fileBgmEl) {
      try {
        window.AudioManager._fileBgmEl.pause();
        window.AudioManager._fileBgmEl.currentTime = 0;
        window.AudioManager._fileBgmEl.src = '';
      } catch {}
      window.AudioManager._fileBgmEl = null;
    }
  };
}

window.PokemonBGM = PokemonBGM;
