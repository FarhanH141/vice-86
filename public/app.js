// VICE-86 — 141 Labs // 3D Hardware Synth UI, Spring Choreography, Live Curves & Dual Blood Wasm Bridge

import { Prism3DRenderer } from './renderer3d.js';

// ============================================================================
// PRESET DEFINITIONS (Mirrors Blood Wasm DSP defaults so knobs stay in sync)
// Param IDs:
// 0=waveform, 1=detune, 2=sub_level, 3=pwm, 4=cutoff, 5=resonance,
// 6=filter_env_amt, 7=drive, 8=attack, 9=decay, 10=sustain, 11=release,
// 12=chorus_mode, 13=delay_mix, 14=delay_time, 15=reverb_mix, 16=tape_wobble,
// 17=master_vol, 18=bpm, 19=groove_playing, 20=drums_enabled, 21=arp_mode,
// 22=groove_bass_enabled
// ============================================================================

const PRESETS = [
  {
    id: 0,
    num: 'P01',
    name: 'OCEAN DRIVE',
    bpm: 108,
    key: 'Am',
    wave: 'SAW',
    chorus: 'CHORUS I',
    params: {
      0: 0,    // SAW
      1: 0.28, // detune
      2: 0.35, // sub
      3: 0.50, // pwm
      4: 0.62, // cutoff
      5: 0.26, // resonance
      6: 0.48, // filter_env_amt
      7: 0.22, // drive
      8: 0.08, // attack
      9: 0.42, // decay
      10: 0.65, // sustain
      11: 0.38, // release
      12: 1,    // chorus I
      13: 0.28, // delay_mix
      14: 0.46, // delay_time
      15: 0.38, // reverb_mix
      16: 0.18, // tape_wobble
      18: 108,  // bpm
      20: 1,    // drums
      21: 0,    // arp off
      22: 1,    // bass
    },
    fallbackDrums: [
      [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1],
      [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0],
    ],
  },
  {
    id: 1,
    num: 'P02',
    name: 'LEONIDA NIGHTS',
    bpm: 118,
    key: 'Dm',
    wave: 'SUPERSAW',
    chorus: 'CHORUS II',
    params: {
      0: 3,    // SUPERSAW
      1: 0.52, // detune
      2: 0.40, // sub
      3: 0.50, // pwm
      4: 0.72, // cutoff
      5: 0.34, // resonance
      6: 0.56, // filter_env_amt
      7: 0.35, // drive
      8: 0.02, // attack
      9: 0.32, // decay
      10: 0.55, // sustain
      11: 0.28, // release
      12: 2,    // chorus II
      13: 0.36, // delay_mix
      14: 0.38, // delay_time
      15: 0.34, // reverb_mix
      16: 0.14, // tape_wobble
      18: 118,  // bpm
      20: 1,
      21: 1,    // arp UP
      22: 1,
    },
    fallbackDrums: [
      [1,0,0,0, 1,0,0,0, 1,0,0,1, 1,0,0,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
      [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0],
    ],
  },
  {
    id: 2,
    num: 'P03',
    name: 'STARFISH ISLAND',
    bpm: 94,
    key: 'Fm',
    wave: 'TRIANGLE',
    chorus: 'CHORUS II',
    params: {
      0: 2,    // TRI
      1: 0.22, // detune
      2: 0.25, // sub
      3: 0.45, // pwm
      4: 0.54, // cutoff
      5: 0.18, // resonance
      6: 0.34, // filter_env_amt
      7: 0.14, // drive
      8: 0.14, // attack
      9: 0.56, // decay
      10: 0.72, // sustain
      11: 0.58, // release
      12: 2,    // chorus II
      13: 0.32, // delay_mix
      14: 0.55, // delay_time
      15: 0.52, // reverb_mix
      16: 0.28, // tape_wobble
      18: 94,   // bpm
      20: 1,
      21: 0,
      22: 1,
    },
    fallbackDrums: [
      [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
      [0,0,0,0, 0,0,0,1, 0,0,0,0, 0,0,1,0],
    ],
  },
  {
    id: 3,
    num: 'P04',
    name: 'MALIBU CLUB',
    bpm: 122,
    key: 'Cm',
    wave: 'PULSE PWM',
    chorus: 'CHORUS I',
    params: {
      0: 1,    // PULSE / PWM
      1: 0.30, // detune
      2: 0.55, // sub
      3: 0.28, // pwm
      4: 0.68, // cutoff
      5: 0.42, // resonance
      6: 0.64, // filter_env_amt
      7: 0.40, // drive
      8: 0.01, // attack
      9: 0.26, // decay
      10: 0.42, // sustain
      11: 0.22, // release
      12: 1,    // chorus I
      13: 0.24, // delay_mix
      14: 0.34, // delay_time
      15: 0.26, // reverb_mix
      16: 0.10, // tape_wobble
      18: 122,  // bpm
      20: 1,
      21: 3,    // arp UP/DN
      22: 1,
    },
    fallbackDrums: [
      [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,1],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
    ],
  },
  {
    id: 4,
    num: 'P05',
    name: 'NEON PALMS',
    bpm: 100,
    key: 'Em',
    wave: 'SAW TAPE',
    chorus: 'CHORUS II',
    params: {
      0: 0,    // SAW
      1: 0.44, // detune
      2: 0.30, // sub
      3: 0.50, // pwm
      4: 0.48, // cutoff
      5: 0.30, // resonance
      6: 0.40, // filter_env_amt
      7: 0.20, // drive
      8: 0.24, // attack
      9: 0.52, // decay
      10: 0.78, // sustain
      11: 0.68, // release
      12: 2,    // chorus II
      13: 0.44, // delay_mix
      14: 0.62, // delay_time
      15: 0.66, // reverb_mix
      16: 0.45, // tape_wobble
      18: 100,  // bpm
      20: 1,
      21: 0,
      22: 1,
    },
    fallbackDrums: [
      [1,0,0,0, 0,0,0,0, 1,0,1,0, 0,0,0,0],
      [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      [1,0,1,0, 1,0,0,1, 1,0,1,0, 1,0,1,0],
      [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,1,0,1],
    ],
  },
];

const DRUM_TRACKS = [
  { id: 0, name: 'KICK' },
  { id: 1, name: 'GATED SNR' },
  { id: 2, name: 'HI-HAT' },
  { id: 3, name: 'CLAP/TOM' },
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// 25 keys (C..C, 2 full octaves + top C)
const KEY_MAP_ORDER = [
  { semi: 0, black: false, key: 'Z', code: 'KeyZ' },
  { semi: 1, black: true,  key: 'S', code: 'KeyS' },
  { semi: 2, black: false, key: 'X', code: 'KeyX' },
  { semi: 3, black: true,  key: 'D', code: 'KeyD' },
  { semi: 4, black: false, key: 'C', code: 'KeyC' },
  { semi: 5, black: false, key: 'V', code: 'KeyV' },
  { semi: 6, black: true,  key: 'G', code: 'KeyG' },
  { semi: 7, black: false, key: 'B', code: 'KeyB' },
  { semi: 8, black: true,  key: 'H', code: 'KeyH' },
  { semi: 9, black: false, key: 'N', code: 'KeyN' },
  { semi: 10, black: true, key: 'J', code: 'KeyJ' },
  { semi: 11, black: false, key: 'M', code: 'KeyM' },
  { semi: 12, black: false, key: 'Q', code: 'KeyQ' },
  { semi: 13, black: true,  key: '2', code: 'Digit2' },
  { semi: 14, black: false, key: 'W', code: 'KeyW' },
  { semi: 15, black: true,  key: '3', code: 'Key3' },
  { semi: 16, black: false, key: 'E', code: 'KeyE' },
  { semi: 17, black: false, key: 'R', code: 'KeyR' },
  { semi: 18, black: true,  key: '5', code: 'Digit5' },
  { semi: 19, black: false, key: 'T', code: 'KeyT' },
  { semi: 20, black: true,  key: '6', code: 'Digit6' },
  { semi: 21, black: false, key: 'Y', code: 'KeyY' },
  { semi: 22, black: true,  key: '7', code: 'Digit7' },
  { semi: 23, black: false, key: 'U', code: 'KeyU' },
  { semi: 24, black: false, key: 'I', code: 'KeyI' },
];

const CODE_TO_SEMI = new Map(KEY_MAP_ORDER.map((k) => [k.code, k.semi]));
const SEMI_META = new Map(KEY_MAP_ORDER.map((k) => [k.semi, k]));

const REDUCED_MOTION_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
function prefersReducedMotion() {
  return REDUCED_MOTION_MQ.matches;
}

// ============================================================================
// APPLICATION STATE
// ============================================================================

const state = {
  audioCtx: null,
  workletNode: null,
  audioInitPromise: null,
  wasmBytes: null,
  wasmReady: false,

  presetId: 0,
  groovePlaying: false,
  drumsEnabled: true,
  bassEnabled: true,
  arpMode: 0,
  bpm: 108,
  masterVol: 0.78,

  // Live continuous parameter cache (for real-time Filter & ADSR graphs)
  params: {
    ...PRESETS[0].params,
    17: 0.78,
  },

  octaveOffset: 0, // 0 => base C3 (MIDI 48)
  activeNotes: new Map(), // sourceKey -> midiNote
  noteRefCount: new Map(), // midiNote -> count

  drumGrid: PRESETS[0].fallbackDrums.map((row) => [...row]),
  currentStep: 0,
  lastDrawnStep: -1,

  telemetry: {
    voices: 0,
    step: 0,
    peakL: 0,
    peakR: 0,
    kickEnergy: 0,
    renderUs: -1,
    waveL: new Float32Array(256),
    waveR: new Float32Array(256),
    waveOffset: 0,
  },
  smoothKick: 0,
  smoothPeakL: 0,
  smoothPeakR: 0,
  envPulse: 0,

  // Clean 2-Mode Synth-Native CRT Stage ('scope' default | 'outrun')
  stageMode: 'scope',
  stageExpanded: false,
  palette3d: 0,
  wire3d: true,
  outrunTurbo: false,
  pitch3d: 0,
  zoom3d: 1.0,
  bank3d: 0,
  audioWasmMeta: null,
  prismWasmMeta: null,

  // 3D Hardware Camera Angle State ('tilt' default | 'showcase' | 'flat')
  cameraMode: 'tilt',
  orbitOffsetX: 0,
  orbitOffsetY: 0,
};

const PALETTES_3D = [
  { id: 0, name: 'MIAMI' },
  { id: 1, name: 'CYBER' },
  { id: 2, name: 'SOLAR' },
  { id: 3, name: 'ARCTIC' },
];

const STAGE_MODE_META = {
  scope: { scene: -1, label: 'LEONIDA HORIZON SCOPE • DUAL-TRACE CRT' },
  outrun: { scene: 2, label: 'PRISM-3D // OUTRUN CANYON FLIGHT • DRAG TO BANK' },
};

const CAMERA_PRESETS = {
  tilt: { rotX: 8, rotY: 0, scale: 1.0 },
  showcase: { rotX: 19, rotY: -8, scale: 0.94 },
  flat: { rotX: 0, rotY: 0, scale: 1.0 },
};

let renderer3d = null;
let scopeResizeFn = null;

const knobControllers = new Map();
const faderControllers = new Map();
const keyElements = new Map(); // semi -> DOM element
const whiteKeySemis = KEY_MAP_ORDER.filter((k) => !k.black).map((k) => k.semi);
const drumPadElements = [[], [], [], []];
const drumTrackButtons = [];

// Active spring-damped parameter morphs: paramId -> { val, target, vel, sendAudio }
const paramSprings = new Map();

// 3D Rig & Specular Light Spring State
const rigSpring = {
  rotX: 8,
  rotY: 0,
  scale: 1,
  velX: 0,
  velY: 0,
  velS: 0,
  pointerNx: 0,
  pointerNy: 0,
  specX: 600,
  specY: 220,
  specTargetX: 600,
  specTargetY: 220,
  specVelX: 0,
  specVelY: 0,
  specVisible: false,
};

// ============================================================================
// AUDIO ENGINE BOOTSTRAP (LAZY + ZERO-FRICTION AUTOPLAY RESUME)
// ============================================================================

function updateWasmTelemetryBadge() {
  const telWasm = document.getElementById('telWasm');
  if (!telWasm) return;

  const fmtKb = (m) => {
    if (!m) return '--';
    if (typeof m.gzipBytes === 'number') return `${(m.gzipBytes / 1024).toFixed(1)}K`;
    if (typeof m.rawBytes === 'number') return `${(m.rawBytes / 1024).toFixed(1)}K`;
    return '--';
  };

  const aTxt = fmtKb(state.audioWasmMeta);
  const pTxt = fmtKb(state.prismWasmMeta);
  telWasm.textContent = `A ${aTxt} • 3D ${pTxt}`;

  const parts = [];
  if (state.audioWasmMeta) {
    const gz = state.audioWasmMeta.gzipBytes;
    const raw = state.audioWasmMeta.rawBytes;
    parts.push(`vice86.wasm: ${gz ? `${gz.toLocaleString()} B gz / ` : ''}${raw ? `${raw.toLocaleString()} B raw` : '--'}`);
  }
  if (state.prismWasmMeta) {
    const gz = state.prismWasmMeta.gzipBytes;
    const raw = state.prismWasmMeta.rawBytes;
    parts.push(`prism3d.wasm: ${gz ? `${gz.toLocaleString()} B gz / ` : ''}${raw ? `${raw.toLocaleString()} B raw` : '--'}`);
  }
  if (parts.length > 0) {
    telWasm.title = parts.join(' | ');
  }
}

async function prefetchWasmAndMeta() {
  let meta = null;

  try {
    const metaRes = await fetch('./wasm-meta.json', { cache: 'no-store' });
    if (metaRes.ok) {
      meta = await metaRes.json();
    }
  } catch {
    // Graceful fallback below
  }

  try {
    const wasmRes = await fetch('./vice86.wasm');
    if (wasmRes.ok) {
      state.wasmBytes = await wasmRes.arrayBuffer();
      state.audioWasmMeta = {
        rawBytes: (meta && typeof meta.rawBytes === 'number') ? meta.rawBytes : state.wasmBytes.byteLength,
        gzipBytes: (meta && typeof meta.gzipBytes === 'number') ? meta.gzipBytes : null,
      };
      updateWasmTelemetryBadge();
    }
  } catch {
    updateWasmTelemetryBadge();
  }
}

function setAudioBadge(mode, text) {
  const badge = document.getElementById('audioBadge');
  const label = document.getElementById('audioText');
  badge.classList.remove('active', 'live', 'error');
  if (mode) badge.classList.add(mode);
  label.textContent = text;
}

async function ensureAudio() {
  if (state.audioCtx && state.workletNode) {
    if (state.audioCtx.state === 'suspended') {
      await state.audioCtx.resume();
    }
    return true;
  }

  if (state.audioInitPromise) {
    return state.audioInitPromise;
  }

  state.audioInitPromise = (async () => {
    try {
      setAudioBadge('active', 'BOOTING');
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx({ latencyHint: 'interactive' });
      state.audioCtx = ctx;

      if (!state.wasmBytes) {
        const res = await fetch('./vice86.wasm');
        if (!res.ok) throw new Error(`Failed to fetch vice86.wasm (${res.status})`);
        state.wasmBytes = await res.arrayBuffer();
        if (!state.audioWasmMeta) {
          state.audioWasmMeta = { rawBytes: state.wasmBytes.byteLength, gzipBytes: null };
          updateWasmTelemetryBadge();
        }
      }

      await ctx.audioWorklet.addModule('./worklet.js');

      const node = new AudioWorkletNode(ctx, 'vice86-processor', {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: {
          wasmBytes: state.wasmBytes.slice(0),
        },
      });

      node.port.onmessage = (e) => handleWorkletMessage(e.data);
      node.connect(ctx.destination);
      state.workletNode = node;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const khz = (ctx.sampleRate / 1000).toFixed(ctx.sampleRate % 1000 === 0 ? 0 : 1);
      document.getElementById('telRate').textContent = `${khz}kHz / 128f`;

      // Sync current UI state into freshly booted Wasm engine
      postWorklet({ type: 'loadPreset', presetId: state.presetId });
      postWorklet({ type: 'setParam', id: 17, value: state.masterVol });
      postWorklet({ type: 'setParam', id: 18, value: state.bpm });
      postWorklet({ type: 'setParam', id: 20, value: state.drumsEnabled ? 1 : 0 });
      postWorklet({ type: 'setParam', id: 21, value: state.arpMode });
      postWorklet({ type: 'setParam', id: 22, value: state.bassEnabled ? 1 : 0 });
      postWorklet({ type: 'setParam', id: 19, value: state.groovePlaying ? 1 : 0 });

      return true;
    } catch (err) {
      console.error('[VICE-86] Audio bootstrap failed:', err);
      setAudioBadge('error', 'WASM ERR');
      state.audioInitPromise = null;
      return false;
    }
  })();

  return state.audioInitPromise;
}

function postWorklet(msg) {
  if (state.workletNode) {
    state.workletNode.port.postMessage(msg);
  }
}

function handleWorkletMessage(msg) {
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'ready') {
    state.wasmReady = true;
    setAudioBadge('live', 'LIVE');
    if (Array.isArray(msg.drumGrid)) {
      applyDrumGrid(msg.drumGrid);
    }
    return;
  }

  if (msg.type === 'error') {
    console.error('[VICE-86 Worklet Error]', msg.message);
    setAudioBadge('error', 'DSP ERR');
    return;
  }

  if (msg.type === 'drumGrid' && Array.isArray(msg.grid)) {
    applyDrumGrid(msg.grid);
    return;
  }

  if (msg.type === 'telemetry') {
    const t = state.telemetry;
    t.voices = msg.voices | 0;
    t.step = msg.step | 0;
    t.peakL = msg.peakL || 0;
    t.peakR = msg.peakR || 0;
    t.kickEnergy = msg.kickEnergy || 0;
    t.renderUs = typeof msg.renderUs === 'number' ? msg.renderUs : -1;
    if (msg.waveL) t.waveL = msg.waveL;
    if (msg.waveR) t.waveR = msg.waveR;
    t.waveOffset = msg.waveOffset | 0;

    updateTelemetryUI();
  }
}

// ============================================================================
// TELEMETRY & VFD UI UPDATES
// ============================================================================

const voicePips = Array.from(document.querySelectorAll('#voicePips span'));
const telVoicesEl = document.getElementById('telVoices');
const telDspEl = document.getElementById('telDsp');
const vuLEl = document.getElementById('vuL');
const vuREl = document.getElementById('vuR');
const stepReadoutEl = document.getElementById('stepReadout');

function updateTelemetryUI() {
  const t = state.telemetry;

  // Voice counter & LEDs
  telVoicesEl.textContent = `${t.voices}/8`;
  for (let i = 0; i < voicePips.length; i++) {
    voicePips[i].classList.toggle('on', i < t.voices);
  }

  // Block DSP timing
  if (t.renderUs >= 0) {
    telDspEl.textContent = t.renderUs < 100
      ? `${t.renderUs.toFixed(1)} µs`
      : `${Math.round(t.renderUs)} µs`;
  } else if (state.wasmReady) {
    telDspEl.textContent = '<20 µs';
  }

  // VU meters with fast attack, smooth release
  state.smoothPeakL = Math.max(t.peakL, state.smoothPeakL * 0.82);
  state.smoothPeakR = Math.max(t.peakR, state.smoothPeakR * 0.82);
  vuLEl.style.width = `${Math.min(100, Math.round(state.smoothPeakL * 105))}%`;
  vuREl.style.width = `${Math.min(100, Math.round(state.smoothPeakR * 105))}%`;

  // Drum playhead sync
  if (state.groovePlaying) {
    const step = t.step & 0xF;
    state.currentStep = step;
    if (step !== state.lastDrawnStep) {
      updateDrumPlayhead(step);
      state.lastDrawnStep = step;
    }
  }
}

function updateDrumPlayhead(step) {
  const reduced = prefersReducedMotion();
  for (let tr = 0; tr < 4; tr++) {
    for (let s = 0; s < 16; s++) {
      const pad = drumPadElements[tr][s];
      const isHead = step === s;
      pad.classList.toggle('playhead', isHead);
      pad.classList.remove('pad-bounce');

      if (isHead && state.drumGrid[tr][s] === 1) {
        if (!reduced) {
          // Retrigger radial neon shockwave ring
          pad.classList.remove('shockwave');
          void pad.offsetWidth;
          pad.classList.add('shockwave');
          setTimeout(() => pad.classList.remove('shockwave'), 340);

          // Crisp neighbor pad bounce light
          if (s > 0) drumPadElements[tr][s - 1].classList.add('pad-bounce');
          if (s < 15) drumPadElements[tr][s + 1].classList.add('pad-bounce');
        }
        // Brief track audition button pulse
        const trBtn = drumTrackButtons[tr];
        if (trBtn) {
          trBtn.classList.add('hit');
          setTimeout(() => trBtn.classList.remove('hit'), 100);
        }
      }
    }
  }
  const num = step >= 0 ? String(step + 1).padStart(2, '0') : '--';
  stepReadoutEl.textContent = `STEP ${num} / 16`;
}

// ============================================================================
// PARAMETER FORMATTING, SPRING MORPHING & DISPATCH
// ============================================================================

function formatParamValue(val, fmt, verbose = false) {
  if (fmt === 'hz') {
    const hz = 55 * Math.pow(250, val);
    if (hz >= 1000) return verbose ? `${(hz / 1000).toFixed(1)} kHz` : `${(hz / 1000).toFixed(1)}k`;
    return verbose ? `${Math.round(hz)} Hz` : `${Math.round(hz)}Hz`;
  }
  if (fmt === 'ms') {
    const ms = 2 + Math.pow(val, 2.2) * 2400;
    return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
  }
  return `${Math.round(val * 100)}%`;
}

function setParam(id, value) {
  state.params[id] = value;
  if (id === 17) state.masterVol = value;
  if (id === 18) state.bpm = Math.round(value);
  if (id >= 4 && id <= 7) updateFilterGraph();
  if (id >= 8 && id <= 11) updateAdsrGraph();

  ensureAudio().then(() => {
    postWorklet({ type: 'setParam', id, value });
  });
}

function setControlVisualImmediate(paramId, value, newDefault) {
  state.params[paramId] = value;
  if (knobControllers.has(paramId)) {
    knobControllers.get(paramId).setVisual(value, newDefault);
  }
  if (faderControllers.has(paramId)) {
    faderControllers.get(paramId).setVisual(value, newDefault);
  }
  if (paramId >= 4 && paramId <= 7) updateFilterGraph();
  if (paramId >= 8 && paramId <= 11) updateAdsrGraph();
}

function springAnimateParam(paramId, targetVal, { newDefault, sendAudio = false, fromVal } = {}) {
  if (typeof newDefault === 'number') {
    if (knobControllers.has(paramId)) knobControllers.get(paramId).setResetDefault(newDefault);
    if (faderControllers.has(paramId)) faderControllers.get(paramId).setResetDefault(newDefault);
  }

  if (prefersReducedMotion()) {
    paramSprings.delete(paramId);
    setControlVisualImmediate(paramId, targetVal, newDefault);
    if (sendAudio) setParam(paramId, targetVal);
    return;
  }

  const existing = paramSprings.get(paramId);
  const startVal = typeof fromVal === 'number'
    ? fromVal
    : existing
      ? existing.val
      : (typeof state.params[paramId] === 'number' ? state.params[paramId] : targetVal);

  if (Math.abs(targetVal - startVal) < 0.001) {
    paramSprings.delete(paramId);
    setControlVisualImmediate(paramId, targetVal, newDefault);
    if (sendAudio) setParam(paramId, targetVal);
    return;
  }

  paramSprings.set(paramId, {
    val: startVal,
    target: targetVal,
    vel: existing ? existing.vel : 0, // preserves velocity on mid-flight interruption!
    sendAudio,
  });
}

function stepParameterSprings(dt) {
  if (paramSprings.size === 0) return;

  const stiffness = 240;
  const damping = 23;
  let filterDirty = false;
  let adsrDirty = false;

  for (const [id, sp] of paramSprings.entries()) {
    const force = (sp.target - sp.val) * stiffness;
    sp.vel = (sp.vel + force * dt) * Math.exp(-damping * dt);
    sp.val += sp.vel * dt;

    const done = Math.abs(sp.target - sp.val) < 0.0012 && Math.abs(sp.vel) < 0.012;
    const v = done ? sp.target : sp.val;

    state.params[id] = v;
    if (knobControllers.has(id)) knobControllers.get(id).setVisual(v);
    if (faderControllers.has(id)) faderControllers.get(id).setVisual(v);
    if (sp.sendAudio && state.workletNode) {
      postWorklet({ type: 'setParam', id, value: v });
    }

    if (id >= 4 && id <= 7) filterDirty = true;
    if (id >= 8 && id <= 11) adsrDirty = true;

    if (done) {
      paramSprings.delete(id);
    }
  }

  if (filterDirty) updateFilterGraph();
  if (adsrDirty) updateAdsrGraph();
}

// ============================================================================
// LIVE INTERACTIVE 24dB LADDER FILTER & ADSR ENVELOPE SVG MONITORS
// ============================================================================

const filterCurvePath = document.getElementById('filterCurvePath');
const filterFillPath = document.getElementById('filterFillPath');
const filterEnvPath = document.getElementById('filterEnvPath');
const filterPeakDot = document.getElementById('filterPeakDot');
const filterPeakGlow = document.getElementById('filterPeakGlow');
const filterGraphReadout = document.getElementById('filterGraphReadout');

const adsrCurvePath = document.getElementById('adsrCurvePath');
const adsrFillPath = document.getElementById('adsrFillPath');
const adsrDotA = document.getElementById('adsrDotA');
const adsrDotD = document.getElementById('adsrDotD');
const adsrDotS = document.getElementById('adsrDotS');
const adsrGraphReadout = document.getElementById('adsrGraphReadout');
const adsrGraphScreen = document.getElementById('adsrGraphScreen');

// Exact 4-pole (24dB/oct) resonant ladder magnitude curve in log frequency space
function buildLadderPath(cutoffNorm, resoNorm, driveNorm) {
  const W = 200;
  const H = 54;
  const baseY = 27; // 0 dB passband line
  const botY = 52;
  const fc = 55 * Math.pow(250, Math.max(0, Math.min(1, cutoffNorm)));
  const k = Math.min(3.52, Math.max(0, resoNorm) * 3.7);
  const dcGain = 1 / (1 + k);
  const driveLift = driveNorm * 2.2;

  const steps = 44;
  let d = '';
  let peakX = 120;
  let peakY = baseY;
  let minY = 999;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = 2 + t * (W - 4);
    // Log frequency sweep 40 Hz .. 18,000 Hz
    const freq = 40 * Math.pow(450, t);
    const u = freq / fc;
    const u2 = u * u;
    const real = 1 - 6 * u2 + u2 * u2 + k;
    const imag = 4 * u - 4 * u2 * u;
    const mag = 1 / Math.sqrt(real * real + imag * imag);
    const rel = mag / dcGain;
    const db = 20 * Math.log10(Math.max(1e-4, rel));

    // Map +18dB .. -30dB cleanly below the top HUD label row [16 .. 51]
    const y = Math.max(16, Math.min(botY, baseY + 3 - driveLift - db * 0.76));
    if (y < minY) {
      minY = y;
      peakX = x;
      peakY = y;
    }

    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  return { d, peakX, peakY, fc };
}

function updateFilterGraph(livePulse = 0) {
  if (!filterCurvePath) return;
  const cutoff = state.params[4] ?? 0.62;
  const reso = state.params[5] ?? 0.26;
  const envAmt = state.params[6] ?? 0.48;
  const drive = state.params[7] ?? 0.22;

  // Modulate active cutoff subtly with live synth envelope pulse
  const modCutoff = Math.min(1, cutoff + envAmt * livePulse * 0.42);
  const main = buildLadderPath(modCutoff, reso, drive);
  const targetEnvCutoff = Math.min(1, cutoff + envAmt * 0.55);
  const ghost = buildLadderPath(targetEnvCutoff, reso * 0.92, drive);

  filterCurvePath.setAttribute('d', main.d);
  filterFillPath.setAttribute('d', `${main.d} L 198 54 L 2 54 Z`);
  filterEnvPath.setAttribute('d', envAmt > 0.03 ? ghost.d : '');
  filterEnvPath.style.opacity = envAmt > 0.03 ? String(0.32 + livePulse * 0.45) : '0';

  // Position resonant peak dot cleanly at the curve's cutoff/resonance crest
  const fcX = 2 + (Math.log(main.fc / 40) / Math.log(450)) * 196;
  const dotX = reso > 0.28 ? main.peakX : Math.max(8, Math.min(192, fcX));
  const dotY = reso > 0.28 ? main.peakY : 30;

  filterPeakDot.setAttribute('cx', dotX.toFixed(1));
  filterPeakDot.setAttribute('cy', dotY.toFixed(1));
  filterPeakGlow.setAttribute('cx', dotX.toFixed(1));
  filterPeakGlow.setAttribute('cy', dotY.toFixed(1));
  filterPeakGlow.setAttribute('r', (5 + drive * 4.5 + livePulse * 3).toFixed(1));

  // Subtle saturation glow proportional to DRIVE
  filterCurvePath.style.filter = `drop-shadow(0 0 ${(3 + drive * 6).toFixed(1)}px rgba(255, 123, 59, ${(0.55 + drive * 0.35).toFixed(2)}))`;

  if (filterGraphReadout) {
    filterGraphReadout.textContent = formatParamValue(cutoff, 'hz', true);
  }
}

function updateAdsrGraph() {
  if (!adsrCurvePath) return;
  const atk = Math.max(0, Math.min(1, state.params[8] ?? 0.08));
  const dec = Math.max(0, Math.min(1, state.params[9] ?? 0.42));
  const sus = Math.max(0, Math.min(1, state.params[10] ?? 0.65));
  const rel = Math.max(0, Math.min(1, state.params[11] ?? 0.38));

  const x0 = 6;
  const botY = 50;
  const topY = 18;
  const xA = x0 + 6 + atk * 46;
  const xD = xA + 10 + dec * 48;
  const yS = botY - sus * (botY - topY);
  const xS = Math.min(156, xD + 34);
  const xR = Math.min(195, xS + 8 + rel * 34);

  // Authentic exponential-feeling analog ADSR contour
  const decCtrlX = xA + (xD - xA) * 0.32;
  const decCtrlY = yS + (topY - yS) * 0.14;
  const relCtrlX = xS + (xR - xS) * 0.34;
  const relCtrlY = botY - (botY - yS) * 0.16;

  const d = [
    `M ${x0.toFixed(1)} ${botY}`,
    `L ${xA.toFixed(1)} ${topY}`,
    `Q ${decCtrlX.toFixed(1)} ${decCtrlY.toFixed(1)} ${xD.toFixed(1)} ${yS.toFixed(1)}`,
    `L ${xS.toFixed(1)} ${yS.toFixed(1)}`,
    `Q ${relCtrlX.toFixed(1)} ${relCtrlY.toFixed(1)} ${xR.toFixed(1)} ${botY}`,
  ].join(' ');

  adsrCurvePath.setAttribute('d', d);
  adsrFillPath.setAttribute('d', `${d} L ${x0.toFixed(1)} ${botY} Z`);

  adsrDotA.setAttribute('cx', xA.toFixed(1));
  adsrDotA.setAttribute('cy', String(topY));
  adsrDotD.setAttribute('cx', xD.toFixed(1));
  adsrDotD.setAttribute('cy', yS.toFixed(1));
  adsrDotS.setAttribute('cx', xS.toFixed(1));
  adsrDotS.setAttribute('cy', yS.toFixed(1));

  if (adsrGraphReadout) {
    const active = state.noteRefCount.size > 0;
    adsrGraphReadout.textContent = active
      ? `GATE ON • S:${Math.round(sus * 100)}%`
      : `A:${formatParamValue(atk, 'ms')} • R:${formatParamValue(rel, 'ms')}`;
  }
  if (adsrGraphScreen) {
    adsrGraphScreen.classList.toggle('gate-active', state.noteRefCount.size > 0);
  }
}

// ============================================================================
// SCULPTED 3D MACHINED ROTARY KNOB COMPONENT
// ============================================================================

const KNOB_RADIUS = 23;
const KNOB_CIRC = 2 * Math.PI * KNOB_RADIUS;
const KNOB_ARC_LEN = KNOB_CIRC * (270 / 360); // 270 deg sweep (-135 to +135)

function buildKnobTicksSvg() {
  let lines = '';
  const count = 11;
  for (let i = 0; i < count; i++) {
    const deg = 135 + (i / (count - 1)) * 270;
    const rad = (deg * Math.PI) / 180;
    const r1 = 26.2;
    const r2 = i === 0 || i === count - 1 || i === 5 ? 28.6 : 27.6;
    const x1 = 29 + Math.cos(rad) * r1;
    const y1 = 29 + Math.sin(rad) * r1;
    const x2 = 29 + Math.cos(rad) * r2;
    const y2 = 29 + Math.sin(rad) * r2;
    lines += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
  }
  return lines;
}

const KNOB_TICKS_MARKUP = buildKnobTicksSvg();

function initKnobs() {
  const nodes = document.querySelectorAll('[data-knob]');
  nodes.forEach((host) => {
    const paramId = Number(host.dataset.param);
    const min = Number(host.dataset.min ?? 0);
    const max = Number(host.dataset.max ?? 1);
    const initVal = Number(host.dataset.value ?? 0.5);
    const defaultVal = Number(host.dataset.default ?? initVal);
    const format = host.dataset.format || 'pct';
    const color = host.dataset.color || 'cyan';
    const label = host.dataset.label || '';
    const isCompact = host.classList.contains('compact');

    host.classList.add(`knob-color-${color}`);

    const control = document.createElement('div');
    control.className = 'knob-control';
    control.tabIndex = 0;
    control.setAttribute('role', 'slider');
    control.setAttribute('aria-label', label);
    control.setAttribute('aria-valuemin', String(min));
    control.setAttribute('aria-valuemax', String(max));

    control.innerHTML = `
      <div class="knob-callout" aria-hidden="true"></div>
      <svg class="knob-svg" viewBox="0 0 58 58" aria-hidden="true">
        <g class="knob-ticks">${isCompact ? '' : KNOB_TICKS_MARKUP}</g>
        <circle class="knob-track" cx="29" cy="29" r="${KNOB_RADIUS}"
          stroke-dasharray="${KNOB_ARC_LEN} ${KNOB_CIRC}"
          transform="rotate(135 29 29)" />
        <circle class="knob-arc" cx="29" cy="29" r="${KNOB_RADIUS}"
          stroke-dasharray="${KNOB_ARC_LEN} ${KNOB_CIRC}"
          stroke-dashoffset="${KNOB_ARC_LEN}"
          transform="rotate(135 29 29)" />
      </svg>
      <div class="knob-shadow" aria-hidden="true"></div>
      <div class="knob-cap"><div class="knob-pointer"></div></div>
    `;

    const meta = document.createElement('div');
    meta.className = 'knob-meta';
    const labelEl = document.createElement('span');
    labelEl.className = 'knob-label';
    labelEl.textContent = label;
    const valEl = document.createElement('span');
    valEl.className = 'knob-val';

    if (isCompact) {
      meta.append(labelEl, valEl);
      host.append(control, meta);
    } else {
      host.append(control, labelEl, valEl);
    }

    const arcEl = control.querySelector('.knob-arc');
    const capEl = control.querySelector('.knob-cap');
    const calloutEl = control.querySelector('.knob-callout');

    let currentVal = initVal;
    let resetVal = defaultVal;

    const render = (v) => {
      currentVal = Math.max(min, Math.min(max, v));
      const norm = (currentVal - min) / (max - min);
      const deg = -135 + norm * 270;
      capEl.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      arcEl.style.strokeDashoffset = (KNOB_ARC_LEN * (1 - norm)).toFixed(2);
      valEl.textContent = formatParamValue(currentVal, format);
      calloutEl.textContent = formatParamValue(currentVal, format, true);
      control.setAttribute('aria-valuenow', currentVal.toFixed(3));
    };

    render(initVal);

    const commit = (v) => {
      paramSprings.delete(paramId); // User drag always interrupts any spring immediately
      render(v);
      setParam(paramId, currentVal);
    };

    // Vertical drag (Shift = fine precision, subtle magnetic detent near resetVal)
    let dragging = false;
    let startY = 0;
    let startVal = 0;

    control.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      ensureAudio();
      paramSprings.delete(paramId);
      dragging = true;
      startY = e.clientY;
      startVal = currentVal;
      control.classList.add('scrubbing');
      control.setPointerCapture(e.pointerId);
    });

    control.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      const sensitivity = e.shiftKey ? 480 : 155;
      let next = startVal + (dy / sensitivity) * (max - min);
      // Subtle magnetic feel around preset default when not in fine Shift mode
      if (!e.shiftKey && Math.abs(next - resetVal) < (max - min) * 0.012) {
        next = resetVal;
      }
      commit(next);
    });

    const stopDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      control.classList.remove('scrubbing');
      try { control.releasePointerCapture(e.pointerId); } catch {}
    };
    control.addEventListener('pointerup', stopDrag);
    control.addEventListener('pointercancel', stopDrag);

    // Wheel scrub
    control.addEventListener('wheel', (e) => {
      e.preventDefault();
      ensureAudio();
      const step = (e.shiftKey ? 0.01 : 0.035) * (max - min);
      commit(currentVal + (e.deltaY < 0 ? step : -step));
    }, { passive: false });

    // Double-click spring reset!
    control.addEventListener('dblclick', () => {
      ensureAudio();
      springAnimateParam(paramId, resetVal, { sendAudio: true });
    });

    // Keyboard accessibility (no animation on keyboard steps — instant response!)
    control.addEventListener('keydown', (e) => {
      const step = (e.shiftKey ? 0.01 : 0.05) * (max - min);
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        commit(currentVal + step);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        commit(currentVal - step);
      }
    });

    knobControllers.set(paramId, {
      setVisual(v, newDefault) {
        if (typeof newDefault === 'number') resetVal = newDefault;
        render(v);
      },
      setResetDefault(newDefault) {
        resetVal = newDefault;
      },
    });
  });
}

// ============================================================================
// SCULPTED 3D JUNO-106 VERTICAL ADSR FADER COMPONENT
// ============================================================================

function initFaders() {
  const nodes = document.querySelectorAll('[data-fader]');
  nodes.forEach((host) => {
    const paramId = Number(host.dataset.param);
    const min = Number(host.dataset.min ?? 0);
    const max = Number(host.dataset.max ?? 1);
    const initVal = Number(host.dataset.value ?? 0.5);
    const defaultVal = Number(host.dataset.default ?? initVal);
    const format = host.dataset.format || 'pct';
    const label = host.dataset.label || '';

    const trackWrap = document.createElement('div');
    trackWrap.className = 'fader-track-wrap';
    trackWrap.tabIndex = 0;
    trackWrap.setAttribute('role', 'slider');
    trackWrap.setAttribute('aria-label', label);
    trackWrap.setAttribute('aria-valuemin', String(min));
    trackWrap.setAttribute('aria-valuemax', String(max));
    trackWrap.innerHTML = `
      <div class="fader-callout" aria-hidden="true"></div>
      <div class="fader-ticks" aria-hidden="true"></div>
      <div class="fader-groove"><div class="fader-fill"></div></div>
      <div class="fader-thumb"></div>
    `;

    const labelEl = document.createElement('span');
    labelEl.className = 'fader-label';
    labelEl.textContent = label;
    const valEl = document.createElement('span');
    valEl.className = 'fader-val';

    host.append(trackWrap, labelEl, valEl);

    const groove = trackWrap.querySelector('.fader-groove');
    const fill = trackWrap.querySelector('.fader-fill');
    const thumb = trackWrap.querySelector('.fader-thumb');
    const calloutEl = trackWrap.querySelector('.fader-callout');

    let currentVal = initVal;
    let resetVal = defaultVal;

    const render = (v) => {
      currentVal = Math.max(min, Math.min(max, v));
      const norm = (currentVal - min) / (max - min);
      const pct = norm * 100;
      fill.style.height = `${pct.toFixed(2)}%`;
      // Map 0..100% into the 98px groove (10px top/bottom margin inside 118px wrap)
      const bottomPx = 10 + norm * 98;
      thumb.style.bottom = `${bottomPx.toFixed(1)}px`;
      valEl.textContent = formatParamValue(currentVal, format);
      calloutEl.textContent = `${label} ${formatParamValue(currentVal, format, true)}`;
      trackWrap.setAttribute('aria-valuenow', currentVal.toFixed(3));
    };

    render(initVal);

    const commit = (v) => {
      paramSprings.delete(paramId);
      render(v);
      setParam(paramId, currentVal);
    };

    const valueFromClientY = (clientY) => {
      const rect = groove.getBoundingClientRect();
      const norm = 1 - (clientY - rect.top) / rect.height;
      return min + Math.max(0, Math.min(1, norm)) * (max - min);
    };

    let dragging = false;
    trackWrap.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      ensureAudio();
      paramSprings.delete(paramId);
      dragging = true;
      trackWrap.classList.add('scrubbing');
      trackWrap.setPointerCapture(e.pointerId);
      commit(valueFromClientY(e.clientY));
    });

    trackWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      commit(valueFromClientY(e.clientY));
    });

    const stop = (e) => {
      if (!dragging) return;
      dragging = false;
      trackWrap.classList.remove('scrubbing');
      try { trackWrap.releasePointerCapture(e.pointerId); } catch {}
    };
    trackWrap.addEventListener('pointerup', stop);
    trackWrap.addEventListener('pointercancel', stop);

    trackWrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      ensureAudio();
      const step = (e.shiftKey ? 0.01 : 0.04) * (max - min);
      commit(currentVal + (e.deltaY < 0 ? step : -step));
    }, { passive: false });

    // Double-click spring reset!
    trackWrap.addEventListener('dblclick', () => {
      ensureAudio();
      springAnimateParam(paramId, resetVal, { sendAudio: true });
    });

    trackWrap.addEventListener('keydown', (e) => {
      const step = (e.shiftKey ? 0.01 : 0.05) * (max - min);
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        commit(currentVal + step);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        commit(currentVal - step);
      }
    });

    faderControllers.set(paramId, {
      setVisual(v, newDefault) {
        if (typeof newDefault === 'number') resetVal = newDefault;
        render(v);
      },
      setResetDefault(newDefault) {
        resetVal = newDefault;
      },
    });
  });
}

// ============================================================================
// 3D CAMERA ANGLE SWITCHER, SPRING PARALLAX & SHOWCASE BACKDROP ORBIT
// ============================================================================

function setCameraMode(mode) {
  if (!CAMERA_PRESETS[mode]) return;
  state.cameraMode = mode;
  if (mode !== 'showcase') {
    state.orbitOffsetX = 0;
    state.orbitOffsetY = 0;
  }

  document.body.classList.toggle('cam-tilt', mode === 'tilt');
  document.body.classList.toggle('cam-showcase', mode === 'showcase');
  document.body.classList.toggle('cam-flat', mode === 'flat');

  document.querySelectorAll('.cam-btn').forEach((btn) => {
    const active = btn.dataset.camera === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function init3DCameraAndLighting() {
  const stage = document.getElementById('studioStage');
  const chassis = document.getElementById('synthChassis');
  const specular = document.getElementById('chassisSpecular');

  // Camera switcher pill buttons
  document.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setCameraMode(btn.dataset.camera);
    });
  });

  // Smooth spring-tracked cursor parallax + specular light sheen over chassis
  window.addEventListener('pointermove', (e) => {
    if (prefersReducedMotion()) return;

    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    rigSpring.pointerNx = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1));
    rigSpring.pointerNy = Math.max(-1, Math.min(1, (e.clientY / vh) * 2 - 1));

    if (chassis && specular) {
      const rect = chassis.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inside) {
        rigSpring.specTargetX = e.clientX - rect.left;
        rigSpring.specTargetY = e.clientY - rect.top;
        if (!rigSpring.specVisible) {
          rigSpring.specVisible = true;
          specular.classList.add('visible');
        }
      } else if (rigSpring.specVisible) {
        rigSpring.specVisible = false;
        specular.classList.remove('visible');
      }
    }
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    rigSpring.pointerNx = 0;
    rigSpring.pointerNy = 0;
    if (specular && rigSpring.specVisible) {
      rigSpring.specVisible = false;
      specular.classList.remove('visible');
    }
  });

  // Showcase mode: Drag anywhere on the dark studio backdrop to orbit the 3D synth!
  let orbiting = false;
  let orbitStartX = 0;
  let orbitStartY = 0;
  let startOffX = 0;
  let startOffY = 0;

  stage.addEventListener('pointerdown', (e) => {
    if (state.cameraMode !== 'showcase' || prefersReducedMotion()) return;
    // Only initiate orbit when clicking the studio backdrop outside the synth hardware
    if (e.target.closest('.synth-shell')) return;
    e.preventDefault();
    orbiting = true;
    orbitStartX = e.clientX;
    orbitStartY = e.clientY;
    startOffX = state.orbitOffsetX;
    startOffY = state.orbitOffsetY;
    document.body.classList.add('orbiting');
    try { stage.setPointerCapture(e.pointerId); } catch {}
  });

  stage.addEventListener('pointermove', (e) => {
    if (!orbiting) return;
    const dx = e.clientX - orbitStartX;
    const dy = e.clientY - orbitStartY;
    state.orbitOffsetY = Math.max(-14, Math.min(26, startOffY + dx * 0.09));
    state.orbitOffsetX = Math.max(-14, Math.min(9, startOffX - dy * 0.065));
  });

  const endOrbit = (e) => {
    if (!orbiting) return;
    orbiting = false;
    document.body.classList.remove('orbiting');
    try { stage.releasePointerCapture(e.pointerId); } catch {}
  };
  stage.addEventListener('pointerup', endOrbit);
  stage.addEventListener('pointercancel', endOrbit);

  // Double-click backdrop in Showcase to smoothly spring-reset orbit
  stage.addEventListener('dblclick', (e) => {
    if (state.cameraMode !== 'showcase') return;
    if (e.target.closest('.synth-shell')) return;
    state.orbitOffsetX = 0;
    state.orbitOffsetY = 0;
  });
}

// ============================================================================
// PRESET CHOREOGRAPHY, CALIBRATION SWEEP & 1986 BOOT SEQUENCE
// ============================================================================

let calTimers = [];

function triggerModuleCalibrationSweep() {
  if (prefersReducedMotion()) return;
  calTimers.forEach((id) => clearTimeout(id));
  calTimers = [];

  // Non-uniform shrinking gaps (Choreograph skill rule #3!)
  const delays = [0, 42, 78, 108];
  const modules = document.querySelectorAll('.synth-modules .module');
  modules.forEach((mod, idx) => {
    mod.classList.remove('calibrating');
    const t = setTimeout(() => {
      void mod.offsetWidth;
      mod.classList.add('calibrating');
      const cleanup = setTimeout(() => mod.classList.remove('calibrating'), 460);
      calTimers.push(cleanup);
    }, delays[idx] || 0);
    calTimers.push(t);
  });
}

function runHardwareBootSequence() {
  const preset = PRESETS[0];
  if (prefersReducedMotion()) {
    applyPresetUI(0, { animate: false });
    return;
  }

  document.body.classList.add('booting');

  // 1. Lead: 3D chassis settles smoothly from elevated studio angle into TILT 3D
  rigSpring.rotX = 16.5;
  rigSpring.rotY = -4.5;
  rigSpring.scale = 0.972;

  // 2. Support: Preset LEDs run a fast non-uniform Miami calibration chase (0, 45, 85, 120, 150ms)
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
  const chaseDelays = [75, 120, 160, 195, 225];
  presetBtns.forEach((btn, i) => {
    setTimeout(() => {
      btn.classList.add('boot-chase');
      setTimeout(() => btn.classList.remove('boot-chase'), 140);
    }, chaseDelays[i]);
  });

  // 3. Support: Set baseline metadata, then spring-sweep knobs & faders into 01 OCEAN DRIVE
  applyPresetUI(0, { animate: false });
  const p = preset.params;
  for (const [idStr, targetVal] of Object.entries(p)) {
    const id = Number(idStr);
    if (knobControllers.has(id) || faderControllers.has(id)) {
      const restStart = id === 3 ? 0.5 : Math.max(0.02, targetVal * 0.25);
      setControlVisualImmediate(id, restStart, targetVal);
    }
  }
  setControlVisualImmediate(17, 0.24, state.masterVol);

  setTimeout(() => {
    for (const [idStr, targetVal] of Object.entries(p)) {
      const id = Number(idStr);
      if (knobControllers.has(id) || faderControllers.has(id)) {
        springAnimateParam(id, targetVal, { newDefault: targetVal, sendAudio: false });
      }
    }
    springAnimateParam(17, state.masterVol, { newDefault: state.masterVol, sendAudio: false });
  }, 115);

  setTimeout(() => {
    document.body.classList.remove('booting');
  }, 560);
}

// ============================================================================
// PRESET, TRANSPORT, WAVEFORM, CHORUS, BPM CONTROLS
// ============================================================================

function updateWaveformVisual(waveId) {
  document.querySelectorAll('.wave-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.wave) === waveId);
  });
}

function updateChorusVisual(mode) {
  document.querySelectorAll('.chorus-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.chorus) === mode);
  });
}

function updateArpVisual(mode) {
  state.arpMode = mode;
  document.querySelectorAll('[data-arp]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.arp) === mode);
  });
}

function updateBpmVisual(bpm) {
  state.bpm = Math.max(70, Math.min(150, Math.round(bpm)));
  document.getElementById('bpmNum').textContent = String(state.bpm);
  document.getElementById('bpmReadout').setAttribute('aria-valuenow', String(state.bpm));
}

function updateGrooveVisual(playing) {
  state.groovePlaying = playing;
  const btn = document.getElementById('playGrooveBtn');
  const icon = document.getElementById('grooveIcon');
  const label = document.getElementById('grooveLabel');
  const hud = document.getElementById('hudGrooveState');

  btn.classList.toggle('playing', playing);
  btn.setAttribute('aria-pressed', String(playing));
  icon.textContent = playing ? '■' : '▶';
  label.textContent = playing ? 'STOP GROOVE' : 'PLAY MIAMI GROOVE';
  hud.textContent = playing ? `GROOVE LIVE • ${state.bpm} BPM` : 'GROOVE IDLE';

  if (!playing) {
    state.lastDrawnStep = -1;
    updateDrumPlayhead(-1);
  }
}

function applyPresetUI(presetId, { animate = true } = {}) {
  const preset = PRESETS[presetId] || PRESETS[0];
  state.presetId = preset.id;

  // Highlight preset button
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.preset) === preset.id);
  });

  // Update CRT HUD
  document.getElementById('hudPresetNum').textContent = preset.num;
  document.getElementById('hudPresetName').textContent = preset.name;

  // Update discrete selectors & transport toggles
  const p = preset.params;
  updateWaveformVisual(p[0]);
  updateChorusVisual(p[12]);
  updateBpmVisual(p[18]);
  updateArpVisual(p[21]);

  state.drumsEnabled = Boolean(p[20]);
  state.bassEnabled = Boolean(p[22]);
  const drumsBtn = document.getElementById('drumsToggle');
  const bassBtn = document.getElementById('bassToggle');
  drumsBtn.classList.toggle('active', state.drumsEnabled);
  drumsBtn.setAttribute('aria-pressed', String(state.drumsEnabled));
  bassBtn.classList.toggle('active', state.bassEnabled);
  bassBtn.setAttribute('aria-pressed', String(state.bassEnabled));

  // Morph continuous knobs & ADSR faders smoothly via true spring physics!
  for (const [idStr, val] of Object.entries(p)) {
    const id = Number(idStr);
    if (knobControllers.has(id) || faderControllers.has(id)) {
      if (animate) {
        springAnimateParam(id, val, { newDefault: val, sendAudio: false });
      } else {
        paramSprings.delete(id);
        setControlVisualImmediate(id, val, val);
      }
    } else {
      state.params[id] = val;
    }
  }

  if (animate) {
    triggerModuleCalibrationSweep();
  } else {
    updateFilterGraph();
    updateAdsrGraph();
  }

  if (state.groovePlaying) {
    document.getElementById('hudGrooveState').textContent = `GROOVE LIVE • ${state.bpm} BPM`;
  }

  // Apply fallback drum grid immediately (overwritten by authoritative Wasm grid once replied)
  applyDrumGrid(preset.fallbackDrums);
}

function loadPreset(presetId) {
  applyPresetUI(presetId, { animate: true });
  ensureAudio().then(() => {
    postWorklet({ type: 'loadPreset', presetId });
    postWorklet({ type: 'setParam', id: 19, value: state.groovePlaying ? 1 : 0 });
    postWorklet({ type: 'setParam', id: 17, value: state.masterVol });
  });
}

function toggleGroove(forceState) {
  const next = typeof forceState === 'boolean' ? forceState : !state.groovePlaying;
  updateGrooveVisual(next);
  ensureAudio().then(() => {
    postWorklet({ type: 'setParam', id: 19, value: next ? 1 : 0 });
  });
}

function initTransportAndSelectors() {
  // Preset buttons
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      loadPreset(Number(btn.dataset.preset));
    });
  });

  // Play Miami Groove
  document.getElementById('playGrooveBtn').addEventListener('click', () => {
    toggleGroove();
  });

  // Drums & Bass toggles
  document.getElementById('drumsToggle').addEventListener('click', (e) => {
    state.drumsEnabled = !state.drumsEnabled;
    const btn = e.currentTarget;
    btn.classList.toggle('active', state.drumsEnabled);
    btn.setAttribute('aria-pressed', String(state.drumsEnabled));
    setParam(20, state.drumsEnabled ? 1 : 0);
  });

  document.getElementById('bassToggle').addEventListener('click', (e) => {
    state.bassEnabled = !state.bassEnabled;
    const btn = e.currentTarget;
    btn.classList.toggle('active', state.bassEnabled);
    btn.setAttribute('aria-pressed', String(state.bassEnabled));
    setParam(22, state.bassEnabled ? 1 : 0);
  });

  // Arp mode
  document.querySelectorAll('[data-arp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = Number(btn.dataset.arp);
      updateArpVisual(mode);
      setParam(21, mode);
    });
  });

  // Waveform selector
  document.querySelectorAll('.wave-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wave = Number(btn.dataset.wave);
      updateWaveformVisual(wave);
      setParam(0, wave);
    });
  });

  // Chorus selector
  document.querySelectorAll('.chorus-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = Number(btn.dataset.chorus);
      updateChorusVisual(mode);
      setParam(12, mode);
    });
  });

  // BPM steppers & vertical drag
  const setBpm = (val) => {
    updateBpmVisual(val);
    if (state.groovePlaying) {
      document.getElementById('hudGrooveState').textContent = `GROOVE LIVE • ${state.bpm} BPM`;
    }
    setParam(18, state.bpm);
  };

  document.getElementById('bpmDown').addEventListener('click', () => setBpm(state.bpm - 1));
  document.getElementById('bpmUp').addEventListener('click', () => setBpm(state.bpm + 1));

  const bpmReadout = document.getElementById('bpmReadout');
  let bpmDragging = false;
  let bpmStartY = 0;
  let bpmStartVal = 108;

  bpmReadout.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    ensureAudio();
    bpmDragging = true;
    bpmStartY = e.clientY;
    bpmStartVal = state.bpm;
    bpmReadout.setPointerCapture(e.pointerId);
  });
  bpmReadout.addEventListener('pointermove', (e) => {
    if (!bpmDragging) return;
    const dy = bpmStartY - e.clientY;
    const next = Math.round(bpmStartVal + dy * 0.45);
    if (next !== state.bpm) setBpm(next);
  });
  const stopBpm = (e) => {
    if (!bpmDragging) return;
    bpmDragging = false;
    try { bpmReadout.releasePointerCapture(e.pointerId); } catch {}
  };
  bpmReadout.addEventListener('pointerup', stopBpm);
  bpmReadout.addEventListener('pointercancel', stopBpm);
  bpmReadout.addEventListener('wheel', (e) => {
    e.preventDefault();
    setBpm(state.bpm + (e.deltaY < 0 ? 1 : -1));
  }, { passive: false });

  // Panic button
  document.getElementById('panicBtn').addEventListener('click', () => {
    panicAllNotesOff();
  });

  // CRT Scanlines toggle
  document.getElementById('crtToggle').addEventListener('click', (e) => {
    const on = document.body.classList.toggle('crt-on');
    e.currentTarget.classList.toggle('active', on);
    e.currentTarget.setAttribute('aria-pressed', String(on));
  });
}

function panicAllNotesOff() {
  state.activeNotes.clear();
  state.noteRefCount.clear();
  keyElements.forEach((el) => {
    el.classList.remove('active', 'spill-cyan-left', 'spill-cyan-right', 'spill-magenta-left', 'spill-magenta-right');
  });
  updateAdsrGraph();
  document.getElementById('hudNote').textContent = 'PANIC';
  ensureAudio().then(() => {
    postWorklet({ type: 'allNotesOff' });
  });
}

// ============================================================================
// 16-STEP 3D SILICONE LINNDRUM PATTERN MATRIX
// ============================================================================

function applyDrumGrid(grid) {
  for (let t = 0; t < 4; t++) {
    for (let s = 0; s < 16; s++) {
      const active = grid[t] && grid[t][s] ? 1 : 0;
      state.drumGrid[t][s] = active;
      if (drumPadElements[t][s]) {
        drumPadElements[t][s].classList.toggle('active', active === 1);
      }
    }
  }
}

function initDrumMatrix() {
  const container = document.getElementById('drumMatrix');
  container.innerHTML = '';

  let paintMode = null; // null | { track, active }

  window.addEventListener('pointerup', () => {
    paintMode = null;
  });

  DRUM_TRACKS.forEach((track) => {
    const row = document.createElement('div');
    row.className = `drum-row track-${track.id}`;

    const trackBtn = document.createElement('button');
    trackBtn.type = 'button';
    trackBtn.className = 'drum-track-btn';
    trackBtn.innerHTML = `<span>${track.name}</span><span class="track-pip"></span>`;
    trackBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      trackBtn.classList.add('hit');
      setTimeout(() => trackBtn.classList.remove('hit'), 130);
      ensureAudio().then(() => {
        postWorklet({ type: 'triggerDrum', track: track.id });
      });
    });
    drumTrackButtons.push(trackBtn);
    row.appendChild(trackBtn);

    for (let s = 0; s < 16; s++) {
      const pad = document.createElement('button');
      pad.type = 'button';
      pad.className = 'step-pad';
      if (Math.floor(s / 4) % 2 === 1) pad.classList.add('beat-alt');
      if (s % 4 === 0) pad.classList.add('beat-down');
      pad.setAttribute('aria-label', `${track.name} Step ${s + 1}`);

      const togglePad = (newVal) => {
        state.drumGrid[track.id][s] = newVal ? 1 : 0;
        pad.classList.toggle('active', Boolean(newVal));
        ensureAudio().then(() => {
          postWorklet({ type: 'setDrumStep', track: track.id, step: s, active: newVal ? 1 : 0 });
        });
      };

      pad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const next = state.drumGrid[track.id][s] ? 0 : 1;
        paintMode = { track: track.id, active: next };
        togglePad(next);
      });

      pad.addEventListener('pointerenter', () => {
        if (paintMode && paintMode.track === track.id) {
          togglePad(paintMode.active);
        }
      });

      drumPadElements[track.id][s] = pad;
      row.appendChild(pad);
    }

    container.appendChild(row);
  });

  // Clear all steps
  document.getElementById('drumClearBtn').addEventListener('click', () => {
    const empty = Array.from({ length: 4 }, () => new Array(16).fill(0));
    applyDrumGrid(empty);
    ensureAudio().then(() => {
      for (let t = 0; t < 4; t++) {
        for (let s = 0; s < 16; s++) {
          postWorklet({ type: 'setDrumStep', track: t, step: s, active: 0 });
        }
      }
    });
  });

  // Reload preset drum pattern
  document.getElementById('drumReloadBtn').addEventListener('click', () => {
    loadPreset(state.presetId);
  });
}

// ============================================================================
// PLAYABLE 2-OCTAVE 3D MECHANICAL HINGED KEYBOARD + NEON KEY SPILL + WEB MIDI
// ============================================================================

function midiToName(midi) {
  const name = NOTE_NAMES[midi % 12];
  const oct = Math.floor(midi / 12) - 1;
  return `${name}${oct}`;
}

function baseMidi() {
  return 48 + state.octaveOffset * 12; // 48 = C3
}

function updateOctaveDisplay() {
  const low = midiToName(baseMidi());
  const high = midiToName(baseMidi() + 24);
  document.getElementById('octReadout').textContent = `${low} – ${high}`;
  keyElements.forEach((el, semi) => {
    const noteSpan = el.querySelector('.key-note');
    if (noteSpan) {
      noteSpan.textContent = semi % 12 === 0 ? midiToName(baseMidi() + semi) : '';
    }
  });
}

// Cast realistic neon edge light onto adjacent white keys whenever keys are depressed
function updateKeyboardSpill() {
  keyElements.forEach((el) => {
    el.classList.remove('spill-cyan-left', 'spill-cyan-right', 'spill-magenta-left', 'spill-magenta-right');
  });

  const base = baseMidi();
  state.noteRefCount.forEach((count, midiNote) => {
    if (count <= 0) return;
    const semi = midiNote - base;
    const meta = SEMI_META.get(semi);
    if (!meta) return;

    if (!meta.black) {
      // White key active: spill cyan onto neighboring white keys
      const idx = whiteKeySemis.indexOf(semi);
      if (idx > 0) {
        const leftEl = keyElements.get(whiteKeySemis[idx - 1]);
        if (leftEl && !leftEl.classList.contains('active')) leftEl.classList.add('spill-cyan-right');
      }
      if (idx >= 0 && idx < whiteKeySemis.length - 1) {
        const rightEl = keyElements.get(whiteKeySemis[idx + 1]);
        if (rightEl && !rightEl.classList.contains('active')) rightEl.classList.add('spill-cyan-left');
      }
    } else {
      // Black key active: spill hot magenta onto flanking white keys (semi-1 and semi+1)
      const leftWhite = keyElements.get(semi - 1);
      const rightWhite = keyElements.get(semi + 1);
      if (leftWhite && !leftWhite.classList.contains('active')) leftWhite.classList.add('spill-magenta-right');
      if (rightWhite && !rightWhite.classList.contains('active')) rightWhite.classList.add('spill-magenta-left');
    }
  });
}

function triggerNoteOn(sourceKey, midiNote, velocity = 0.85) {
  if (state.activeNotes.has(sourceKey)) return;
  state.activeNotes.set(sourceKey, midiNote);

  const count = (state.noteRefCount.get(midiNote) || 0) + 1;
  state.noteRefCount.set(midiNote, count);

  const semi = midiNote - baseMidi();
  if (keyElements.has(semi)) {
    keyElements.get(semi).classList.add('active');
  }
  updateKeyboardSpill();
  state.envPulse = 1.0;
  updateAdsrGraph();
  document.getElementById('hudNote').textContent = midiToName(midiNote);

  ensureAudio().then(() => {
    if (state.noteRefCount.get(midiNote)) {
      postWorklet({ type: 'noteOn', note: midiNote, velocity });
    } else {
      postWorklet({ type: 'noteOn', note: midiNote, velocity });
      setTimeout(() => {
        if (!state.noteRefCount.get(midiNote)) {
          postWorklet({ type: 'noteOff', note: midiNote });
        }
      }, 140);
    }
  });
}

function triggerNoteOff(sourceKey) {
  const midiNote = state.activeNotes.get(sourceKey);
  if (midiNote === undefined) return;
  state.activeNotes.delete(sourceKey);

  const prev = state.noteRefCount.get(midiNote) || 1;
  const next = Math.max(0, prev - 1);
  if (next === 0) {
    state.noteRefCount.delete(midiNote);
    const semi = midiNote - baseMidi();
    if (keyElements.has(semi)) {
      keyElements.get(semi).classList.remove('active');
    }
    updateKeyboardSpill();
    updateAdsrGraph();
    if (state.workletNode) {
      postWorklet({ type: 'noteOff', note: midiNote });
    }
  } else {
    state.noteRefCount.set(midiNote, next);
  }
}

function initKeyboard() {
  const kbd = document.getElementById('keyboard');
  kbd.innerHTML = '';

  const whiteCount = whiteKeySemis.length; // 15 white keys (C..C)
  let whiteIndex = 0;

  KEY_MAP_ORDER.forEach((k) => {
    const el = document.createElement('div');
    el.dataset.semi = String(k.semi);

    if (!k.black) {
      el.className = 'key-white';
      el.innerHTML = `
        <span class="key-note">${k.semi % 12 === 0 ? midiToName(baseMidi() + k.semi) : ''}</span>
        <span class="key-cap">${k.key}</span>
      `;
      kbd.appendChild(el);
      whiteIndex++;
    } else {
      el.className = 'key-black';
      const whiteWidthPct = 100 / whiteCount;
      const blackWidthPct = whiteWidthPct * 0.64;
      const leftPct = whiteIndex * whiteWidthPct - blackWidthPct / 2;
      el.style.width = `${blackWidthPct}%`;
      el.style.left = `${leftPct}%`;
      el.innerHTML = `<span class="key-cap">${k.key}</span>`;
      kbd.appendChild(el);
    }

    keyElements.set(k.semi, el);
  });

  // Pointer & glissando support (works accurately in all 3D tilt/showcase angles + multi-touch)
  const pointerNotes = new Map(); // pointerId -> semi

  const getSemiFromPoint = (x, y) => {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const keyEl = el.closest('[data-semi]');
    if (!keyEl || !kbd.contains(keyEl)) return null;
    return Number(keyEl.dataset.semi);
  };

  kbd.addEventListener('pointerdown', (e) => {
    const keyEl = e.target.closest('[data-semi]');
    const semi = keyEl ? Number(keyEl.dataset.semi) : getSemiFromPoint(e.clientX, e.clientY);
    if (semi === null) return;
    e.preventDefault();
    pointerNotes.set(e.pointerId, semi);
    try { kbd.setPointerCapture(e.pointerId); } catch {}
    triggerNoteOn(`ptr:${e.pointerId}`, baseMidi() + semi, 0.88);
  });

  kbd.addEventListener('pointermove', (e) => {
    if (!pointerNotes.has(e.pointerId)) return;
    const semi = getSemiFromPoint(e.clientX, e.clientY);
    const prevSemi = pointerNotes.get(e.pointerId);
    if (semi !== null && semi !== prevSemi) {
      triggerNoteOff(`ptr:${e.pointerId}`);
      pointerNotes.set(e.pointerId, semi);
      triggerNoteOn(`ptr:${e.pointerId}`, baseMidi() + semi, 0.85);
    }
  });

  const endPointer = (e) => {
    if (!pointerNotes.has(e.pointerId)) return;
    pointerNotes.delete(e.pointerId);
    triggerNoteOff(`ptr:${e.pointerId}`);
  };
  kbd.addEventListener('pointerup', endPointer);
  kbd.addEventListener('pointercancel', endPointer);

  // Octave buttons
  const shiftOctave = (delta) => {
    const next = Math.max(-2, Math.min(2, state.octaveOffset + delta));
    if (next === state.octaveOffset) return;
    for (const key of Array.from(state.activeNotes.keys())) {
      if (key.startsWith('kbd:')) triggerNoteOff(key);
    }
    state.octaveOffset = next;
    updateOctaveDisplay();
  };

  document.getElementById('octDown').addEventListener('click', () => shiftOctave(-1));
  document.getElementById('octUp').addEventListener('click', () => shiftOctave(1));

  // Computer keyboard listener (no motion delay on keyboard actions!)
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    // Alt+1..5 loads presets 0..4
    if (e.altKey) {
      if (e.code >= 'Digit1' && e.code <= 'Digit5') {
        e.preventDefault();
        loadPreset(Number(e.code.slice(5)) - 1);
      }
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      toggleGroove();
      return;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      panicAllNotesOff();
      return;
    }
    if (e.code === 'BracketLeft') {
      e.preventDefault();
      shiftOctave(-1);
      return;
    }
    if (e.code === 'BracketRight') {
      e.preventDefault();
      shiftOctave(1);
      return;
    }

    // Shift+1..2 switches CRT Visual Stage mode (SCOPE / 3D OUTRUN)
    if (e.shiftKey && (e.code === 'Digit1' || e.code === 'Digit2')) {
      e.preventDefault();
      setStageMode(e.code === 'Digit1' ? 'scope' : 'outrun');
      return;
    }

    const semi = CODE_TO_SEMI.get(e.code);
    if (semi !== undefined) {
      e.preventDefault();
      triggerNoteOn(`kbd:${e.code}`, baseMidi() + semi, 0.86);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (CODE_TO_SEMI.has(e.code)) {
      triggerNoteOff(`kbd:${e.code}`);
    }
  });

  window.addEventListener('blur', () => {
    for (const key of Array.from(state.activeNotes.keys())) {
      if (key.startsWith('kbd:') || key.startsWith('ptr:')) {
        triggerNoteOff(key);
      }
    }
  });

  updateOctaveDisplay();
}

// Optional Web MIDI Input
function initWebMidi() {
  if (!navigator.requestMIDIAccess) return;
  navigator.requestMIDIAccess().then((access) => {
    const badge = document.getElementById('midiBadge');
    const text = document.getElementById('midiText');

    const bindInputs = () => {
      let count = 0;
      access.inputs.forEach((input) => {
        count++;
        input.onmidimessage = (event) => {
          const [status, data1, data2] = event.data;
          const cmd = status & 0xF0;
          if (cmd === 0x90 && data2 > 0) {
            triggerNoteOn(`midi:${data1}`, data1, data2 / 127);
          } else if (cmd === 0x80 || (cmd === 0x90 && data2 === 0)) {
            triggerNoteOff(`midi:${data1}`);
          }
        };
      });
      badge.classList.toggle('active', count > 0);
      text.textContent = count > 0 ? `MIDI (${count})` : 'MIDI';
    };

    bindInputs();
    access.onstatechange = bindInputs;
  }).catch(() => {
    // Ignore denied MIDI permissions gracefully
  });
}

// ============================================================================
// CLEAN 2-MODE CRT VISUALIZER CONTROLS (SCOPE + 3D OUTRUN)
// ============================================================================

function setStageMode(mode) {
  if (!STAGE_MODE_META[mode]) return;
  state.stageMode = mode;
  const is3d = mode === 'outrun';
  const screen = document.getElementById('crtScreen');
  screen.classList.toggle('mode-3d', is3d);
  screen.classList.toggle('mode-scope', !is3d);

  document.querySelectorAll('.stage-mode-btn').forEach((btn) => {
    const active = btn.dataset.stageMode === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.getElementById('hudModeLabel').textContent = STAGE_MODE_META[mode].label;

  if (renderer3d && is3d) {
    renderer3d.setScene(2); // Outrun Canyon Flight
    renderer3d.setParam(3, state.outrunTurbo ? 1.95 : 0.95);
    renderer3d.setParam(5, state.wire3d ? 1 : 0);
  }

  if (!is3d) {
    const tel3d = document.getElementById('tel3d');
    if (tel3d) tel3d.textContent = 'SCOPE 60Hz';
  }

  requestAnimationFrame(() => {
    if (scopeResizeFn) scopeResizeFn();
    if (renderer3d) renderer3d.resize();
  });
}

function reset3DView() {
  state.pitch3d = 0;
  state.zoom3d = 1.0;
  state.bank3d = 0;
  if (renderer3d) {
    renderer3d.resetView();
    renderer3d.setScene(2);
    renderer3d.setParam(5, state.wire3d ? 1 : 0);
    renderer3d.setParam(3, state.outrunTurbo ? 1.95 : 0.95);
  }
}

function init3DStageControls() {
  // 2-Mode Stage switcher (SCOPE / 3D OUTRUN)
  document.querySelectorAll('.stage-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setStageMode(btn.dataset.stageMode);
    });
  });

  // Expand / Compact toggle
  const expandBtn = document.getElementById('stageExpandBtn');
  const expandIcon = document.getElementById('stageExpandIcon');
  const expandText = document.getElementById('stageExpandText');
  const screen = document.getElementById('crtScreen');

  expandBtn.addEventListener('click', () => {
    state.stageExpanded = !state.stageExpanded;
    screen.classList.toggle('expanded', state.stageExpanded);
    expandBtn.classList.toggle('active', state.stageExpanded);
    expandBtn.setAttribute('aria-pressed', String(state.stageExpanded));
    expandIcon.textContent = state.stageExpanded ? '⤡' : '⤢';
    expandText.textContent = state.stageExpanded ? 'COMPACT' : 'EXPAND';
  });

  // 3D OUTRUN Cruise / Turbo speed
  const cruiseBtn = document.getElementById('outrunCruiseBtn');
  const turboBtn = document.getElementById('outrunTurboBtn');
  const setOutrunSpeed = (turbo) => {
    state.outrunTurbo = turbo;
    cruiseBtn.classList.toggle('active', !turbo);
    cruiseBtn.setAttribute('aria-pressed', String(!turbo));
    turboBtn.classList.toggle('active', turbo);
    turboBtn.setAttribute('aria-pressed', String(turbo));
    if (renderer3d) renderer3d.setParam(3, turbo ? 1.95 : 0.95);
  };
  cruiseBtn.addEventListener('click', () => setOutrunSpeed(false));
  turboBtn.addEventListener('click', () => setOutrunSpeed(true));

  // Wireframe toggle
  const wireBtn = document.getElementById('wireToggleBtn');
  wireBtn.addEventListener('click', () => {
    state.wire3d = !state.wire3d;
    wireBtn.classList.toggle('active', state.wire3d);
    wireBtn.setAttribute('aria-pressed', String(state.wire3d));
    if (renderer3d) renderer3d.setParam(5, state.wire3d ? 1 : 0);
  });

  // Palette cycle
  const palBtn = document.getElementById('paletteCycleBtn');
  const palSwatch = document.getElementById('paletteSwatch');
  const palName = document.getElementById('paletteName');
  palBtn.addEventListener('click', () => {
    state.palette3d = (state.palette3d + 1) % PALETTES_3D.length;
    const pal = PALETTES_3D[state.palette3d];
    palName.textContent = pal.name;
    palSwatch.className = `palette-swatch swatch-${pal.id}`;
    if (renderer3d) renderer3d.setPalette(pal.id);
  });

  // Reset flight view
  document.getElementById('resetViewBtn').addEventListener('click', () => {
    reset3DView();
  });

  // Interactive 3D Outrun Flight Gestures (drag to bank, wheel zoom, dblclick reset)
  let dragging = false;
  let dragStartX = 0;
  let lastY = 0;

  screen.addEventListener('pointerdown', (e) => {
    if (state.stageMode !== 'outrun') return;
    if (e.target.closest('.stage-3d-controls')) return;
    e.preventDefault();
    dragging = true;
    dragStartX = e.clientX;
    lastY = e.clientY;
    screen.classList.add('dragging');
    try { screen.setPointerCapture(e.pointerId); } catch {}
  });

  screen.addEventListener('pointermove', (e) => {
    if (state.stageMode !== 'outrun' || !renderer3d) return;

    const rect = screen.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    renderer3d.setParam(7, nx);
    renderer3d.setParam(8, ny);

    if (!dragging) return;

    const dy = e.clientY - lastY;
    lastY = e.clientY;
    const totalDx = e.clientX - dragStartX;
    state.bank3d = Math.max(-1, Math.min(1, totalDx / Math.max(90, rect.width * 0.22)));
    state.pitch3d = Math.max(-0.42, Math.min(0.42, state.pitch3d + dy * 0.004));
    renderer3d.setParam(9, state.bank3d);
    renderer3d.setParam(1, state.pitch3d);
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    screen.classList.remove('dragging');
    try { screen.releasePointerCapture(e.pointerId); } catch {}
    if (renderer3d) {
      state.bank3d = 0;
      renderer3d.setParam(9, 0);
    }
  };

  screen.addEventListener('pointerup', endDrag);
  screen.addEventListener('pointercancel', endDrag);

  screen.addEventListener('pointerleave', () => {
    if (!dragging && renderer3d && state.stageMode === 'outrun') {
      renderer3d.setParam(7, 0);
      renderer3d.setParam(8, 0);
    }
  });

  window.addEventListener('blur', () => {
    if (dragging) {
      dragging = false;
      screen.classList.remove('dragging');
      if (renderer3d) {
        state.bank3d = 0;
        renderer3d.setParam(9, 0);
      }
    }
  });

  screen.addEventListener('wheel', (e) => {
    if (state.stageMode !== 'outrun' || !renderer3d) return;
    e.preventDefault();
    const step = e.deltaY > 0 ? -0.08 : 0.08;
    state.zoom3d = Math.max(0.65, Math.min(1.65, state.zoom3d + step));
    renderer3d.setParam(2, state.zoom3d);
  }, { passive: false });

  screen.addEventListener('dblclick', (e) => {
    if (state.stageMode !== 'outrun') return;
    if (e.target.closest('.stage-3d-controls')) return;
    reset3DView();
  });
}

// ============================================================================
// UNIFIED 60FPS ANIMATION, 3D SPRING PHYSICS, CRT SCOPE & PRISM-3D OUTRUN LOOP
// ============================================================================

function initVisualStage() {
  const screen = document.getElementById('crtScreen');
  const canvas = document.getElementById('scopeCanvas');
  const glCanvas = document.getElementById('gl3dCanvas');
  const wireCanvas = document.getElementById('wire3dCanvas');
  const tel3dEl = document.getElementById('tel3d');
  const hud3dTag = document.getElementById('hud3dTag');
  const ctx = canvas.getContext('2d');

  // Cached GPU-composited atmosphere & 3D rig DOM refs
  const synthRig = document.getElementById('synthRig');
  const deskShadow = document.getElementById('deskShadow');
  const chassisUnderglow = document.getElementById('chassisUnderglow');
  const chassisSpecular = document.getElementById('chassisSpecular');
  const crtGlassReflection = document.getElementById('crtGlassReflection');
  const crtSpill = document.getElementById('crtSpill');
  const skyPulse = document.getElementById('skyPulse');

  renderer3d = new Prism3DRenderer({
    glCanvas,
    wireCanvas,
    onMeta(meta) {
      state.prismWasmMeta = meta;
      updateWasmTelemetryBadge();
    },
    onStatus(status) {
      if (!hud3dTag) return;
      if (status === 'ready') {
        hud3dTag.textContent = renderer3d.getBackend() === 'webgl2' ? 'PRISM WEBGL2' : 'PRISM 2D';
      } else if (status === 'error') {
        hud3dTag.textContent = 'PRISM STANDBY';
      } else {
        hud3dTag.textContent = 'PRISM BOOT';
      }
    },
  });

  // Pre-configure prism3d.wasm cleanly for 3D OUTRUN (scene 2)
  renderer3d.setScene(2);
  renderer3d.setPalette(state.palette3d);
  renderer3d.setParam(5, state.wire3d ? 1 : 0);
  renderer3d.setParam(3, 0.95);
  renderer3d.setParam(2, 1.0);
  renderer3d.load();

  let width = 1120;
  let height = 190;
  let gridScroll = 0;
  let lastTime = performance.now();
  let lastTelUpdate = 0;

  // Reused per-frame audio-reactive packet (zero heap allocations per frame)
  const audioFrame = {
    kick: 0,
    level: 0,
    bpm: 108,
    waveL: state.telemetry.waveL,
    waveR: state.telemetry.waveR,
    waveOffset: 0,
    wasmReady: false,
  };

  const resize = () => {
    const rect = screen.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, Math.floor(rect.width));
    height = Math.max(120, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (renderer3d) renderer3d.resize();
  };

  scopeResizeFn = resize;
  resize();
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => resize());
    ro.observe(screen);
  }

  // Subtle starfield positions
  const stars = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 73.13) % 1),
    y: ((i * 41.71) % 0.48),
    r: 0.6 + (i % 3) * 0.45,
    twinkle: i * 0.9,
  }));

  function drawPalm(x, baseY, scale, lean) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#090414';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lean * 10, -24, lean * 18, -46);
    ctx.stroke();

    const topX = lean * 18;
    const topY = -46;
    const fronds = [
      [-26, -6], [-22, -18], [-10, -24],
      [10, -24], [24, -16], [28, -4], [18, 6], [-18, 6],
    ];
    ctx.fillStyle = '#090414';
    fronds.forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(topX + fx * 0.55, topY + fy - 7, topX + fx, topY + fy);
      ctx.quadraticCurveTo(topX + fx * 0.5, topY + fy - 2, topX, topY + 2);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawSkyline(horizonY) {
    ctx.fillStyle = '#0a0416';
    const buildings = [
      [0.08, 16, 22], [0.10, 12, 34], [0.118, 18, 18], [0.145, 11, 28],
      [0.18, 14, 15], [0.21, 10, 20],
      [0.77, 13, 24], [0.79, 17, 36], [0.815, 11, 20], [0.84, 16, 30], [0.87, 14, 18],
    ];
    buildings.forEach(([rx, bw, bh]) => {
      ctx.fillRect(rx * width, horizonY - bh, bw, bh + 1);
    });
  }

  function findTriggerOffset(wave, writeOffset) {
    const len = wave.length;
    for (let i = 16; i < len - 140; i++) {
      const i0 = (writeOffset + i) & (len - 1);
      const i1 = (writeOffset + i + 1) & (len - 1);
      if (wave[i0] <= 0 && wave[i1] > 0.002) {
        return i;
      }
    }
    return 0;
  }

  function step3DChassisAndLighting(dt, kick, level) {
    const reduced = prefersReducedMotion();

    // 1. Audio-reactive studio bounce lighting (pure GPU opacity)
    const energy = Math.min(1, kick * 0.78 + level * 0.45);
    if (skyPulse) {
      skyPulse.style.opacity = (energy * 0.55).toFixed(3);
    }
    if (chassisUnderglow) {
      chassisUnderglow.style.opacity = (0.36 + energy * 0.52).toFixed(3);
    }
    if (crtSpill) {
      crtSpill.style.opacity = (0.28 + energy * 0.54).toFixed(3);
    }

    if (reduced) {
      return;
    }

    // 2. Spring-damped 3D Camera Rig Transform
    const cam = CAMERA_PRESETS[state.cameraMode] || CAMERA_PRESETS.tilt;
    let targetX = cam.rotX;
    let targetY = cam.rotY;
    const targetS = cam.scale;

    if (state.cameraMode === 'tilt') {
      // Ergonomic live cursor-parallax tilt (±3.5° X/Y)
      targetX += -rigSpring.pointerNy * 3.2;
      targetY += rigSpring.pointerNx * 3.5;
    } else if (state.cameraMode === 'showcase') {
      targetX = Math.max(4, Math.min(27, cam.rotX + state.orbitOffsetX - rigSpring.pointerNy * 1.4));
      targetY = Math.max(-22, Math.min(22, cam.rotY + state.orbitOffsetY + rigSpring.pointerNx * 1.6));
    }

    const rigStiff = 92;
    const rigDamp = 15.5;
    rigSpring.velX = (rigSpring.velX + (targetX - rigSpring.rotX) * rigStiff * dt) * Math.exp(-rigDamp * dt);
    rigSpring.velY = (rigSpring.velY + (targetY - rigSpring.rotY) * rigStiff * dt) * Math.exp(-rigDamp * dt);
    rigSpring.velS = (rigSpring.velS + (targetS - rigSpring.scale) * rigStiff * dt) * Math.exp(-rigDamp * dt);

    rigSpring.rotX += rigSpring.velX * dt;
    rigSpring.rotY += rigSpring.velY * dt;
    rigSpring.scale += rigSpring.velS * dt;

    if (synthRig) {
      if (state.cameraMode === 'flat' && Math.abs(rigSpring.rotX) < 0.03 && Math.abs(rigSpring.rotY) < 0.03 && Math.abs(rigSpring.scale - 1) < 0.001) {
        synthRig.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      } else {
        synthRig.style.transform = `rotateX(${rigSpring.rotX.toFixed(2)}deg) rotateY(${rigSpring.rotY.toFixed(2)}deg) scale(${rigSpring.scale.toFixed(4)})`;
      }
    }

    // Grounded Studio Desk Shadow shifts opposite 3D tilt & breathes subtly with live kick
    if (deskShadow) {
      const shX = (-rigSpring.rotY * 1.4).toFixed(1);
      const shY = (12 + rigSpring.rotX * 0.55).toFixed(1);
      const shScale = (0.988 + kick * 0.016).toFixed(4);
      deskShadow.style.transform = `translate3d(${shX}px, ${shY}px, -50px) scale(${shScale})`;
    }

    // Curved CRT Glass Specular Reflection glides gently with 3D tilt
    if (crtGlassReflection) {
      const gx = (-rigSpring.rotY * 2.6 + rigSpring.pointerNx * 8).toFixed(1);
      const gy = ((rigSpring.rotX - 8) * 1.6 + rigSpring.pointerNy * 5).toFixed(1);
      crtGlassReflection.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    }

    // 3. Spring-damped Anodized Faceplate Specular Light Sheen (GPU translate3d only!)
    if (chassisSpecular && rigSpring.specVisible) {
      const sStiff = 110;
      const sDamp = 16;
      rigSpring.specVelX = (rigSpring.specVelX + (rigSpring.specTargetX - rigSpring.specX) * sStiff * dt) * Math.exp(-sDamp * dt);
      rigSpring.specVelY = (rigSpring.specVelY + (rigSpring.specTargetY - rigSpring.specY) * sStiff * dt) * Math.exp(-sDamp * dt);
      rigSpring.specX += rigSpring.specVelX * dt;
      rigSpring.specY += rigSpring.specVelY * dt;
      chassisSpecular.style.transform = `translate3d(${rigSpring.specX.toFixed(1)}px, ${rigSpring.specY.toFixed(1)}px, 0)`;
    }
  }

  function drawFrame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Step smooth preset & knob/fader reset springs
    stepParameterSprings(dt);

    const t = state.telemetry;
    state.smoothKick = Math.max(t.kickEnergy, state.smoothKick * 0.86);
    const kick = Math.min(1, state.smoothKick);
    const level = Math.min(1, Math.max(state.smoothPeakL, state.smoothPeakR, t.peakL, t.peakR));

    // Step live filter envelope pulse (reacts to notes & kick groove)
    const targetPulse = Math.max(state.noteRefCount.size > 0 ? 0.55 : 0, kick * 0.72, level * 0.5);
    if (targetPulse > state.envPulse) {
      state.envPulse += (targetPulse - state.envPulse) * Math.min(1, dt * 22);
    } else if (state.envPulse > 0) {
      state.envPulse *= Math.exp(-7.5 * dt);
      if (state.envPulse < 0.008) {
        state.envPulse = 0;
        updateFilterGraph(0);
      }
    }
    if (state.envPulse > 0) {
      updateFilterGraph(state.envPulse);
    }

    // Step 3D Hardware Rig, Specular Sheen, CRT Glass Reflection & Audio-Reactive Lighting
    step3DChassisAndLighting(dt, kick, level);

    // 3D OUTRUN Mode: Zero-GC Blood Wasm prism3d.wasm + WebGL2 + Neon Wireframes
    if (state.stageMode === 'outrun' && renderer3d) {
      audioFrame.kick = kick;
      audioFrame.level = level;
      audioFrame.bpm = state.bpm;
      audioFrame.waveL = t.waveL;
      audioFrame.waveR = t.waveR;
      audioFrame.waveOffset = t.waveOffset;
      audioFrame.wasmReady = state.wasmReady;

      const stats = renderer3d.render(dt, now, audioFrame);

      if (tel3dEl && now - lastTelUpdate >= 100) {
        lastTelUpdate = now;
        if (stats.ready) {
          const usText = stats.stepUs >= 1000
            ? `${(stats.stepUs / 1000).toFixed(1)}ms`
            : stats.stepUs < 50
              ? '<100µs'
              : `${Math.round(stats.stepUs)}µs`;
          tel3dEl.textContent = `${stats.triCount}T • ${usText}`;
        } else {
          tel3dEl.textContent = 'STANDBY';
        }
      }

      requestAnimationFrame(drawFrame);
      return;
    }

    // SCOPE Mode (Default): Classic Vice City Sunset Horizon + Dual-Trace Oscilloscope
    const horizonY = height * 0.56;

    // 1. Miami Sunset Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#070314');
    skyGrad.addColorStop(0.55, '#190830');
    skyGrad.addColorStop(0.86, `rgba(115, 20, 92, ${0.85 + kick * 0.15})`);
    skyGrad.addColorStop(1, `rgba(255, 58, 142, ${0.58 + kick * 0.35})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // Subtle twinkling stars
    stars.forEach((s) => {
      const alpha = 0.25 + 0.35 * Math.sin(now * 0.002 + s.twinkle);
      ctx.fillStyle = `rgba(210, 240, 255, ${alpha})`;
      ctx.fillRect(s.x * width, s.y * height, s.r, s.r);
    });

    // 2. Retro Striped Outrun Sunset Sun
    const sunX = width * 0.5;
    const sunR = Math.min(width * 0.065, height * 0.34) * (1 + kick * 0.08);
    const sunY = horizonY - sunR * 0.22;

    const bloom = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.5);
    bloom.addColorStop(0, `rgba(255, 110, 75, ${0.34 + kick * 0.28})`);
    bloom.addColorStop(0.5, `rgba(255, 46, 147, ${0.14 + kick * 0.14})`);
    bloom.addColorStop(1, 'rgba(255, 46, 147, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, horizonY);
    ctx.clip();

    const sunGrad = ctx.createLinearGradient(0, sunY - sunR, 0, horizonY);
    sunGrad.addColorStop(0, '#ffe47a');
    sunGrad.addColorStop(0.45, '#ff7b3b');
    sunGrad.addColorStop(1, '#ff2e93');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#200836';
    for (let i = 0; i < 5; i++) {
      const sliceY = horizonY - 4 - i * 7.5;
      const sliceH = 1.4 + (4 - i) * 0.55;
      ctx.fillRect(sunX - sunR - 2, sliceY, sunR * 2 + 4, sliceH);
    }
    ctx.restore();

    // 3. Distant Skyline & Palm Silhouettes
    drawSkyline(horizonY);
    drawPalm(width * 0.045, horizonY + 3, 1.05, 0.7);
    drawPalm(width * 0.082, horizonY + 4, 0.78, -0.5);
    drawPalm(width * 0.955, horizonY + 3, 1.08, -0.75);
    drawPalm(width * 0.915, horizonY + 4, 0.8, 0.55);

    // 4. Perspective Neon Outrun Ground Grid
    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    groundGrad.addColorStop(0, '#160626');
    groundGrad.addColorStop(1, '#06020e');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    const speed = state.groovePlaying ? (state.bpm / 60) * 0.85 : 0.28;
    gridScroll = (gridScroll + dt * speed) % 1;

    const gridAlpha = 0.26 + kick * 0.34;
    ctx.strokeStyle = `rgba(255, 46, 147, ${gridAlpha})`;
    ctx.lineWidth = 1;

    const hLines = 8;
    for (let i = 0; i < hLines; i++) {
      const p = (i + gridScroll) / hLines;
      const y = horizonY + Math.pow(p, 2.05) * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const vCount = 16;
    const vanishX = width * 0.5;
    for (let i = -vCount; i <= vCount; i++) {
      const bottomX = vanishX + i * (width * 0.11);
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(bottomX, height);
      ctx.stroke();
    }

    ctx.strokeStyle = `rgba(255, 123, 59, ${0.55 + kick * 0.4})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();

    // 5. Subtle CRT Graticule Centerline
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.5);
    ctx.lineTo(width, height * 0.5);
    ctx.stroke();

    // 6. Dual-Trace Neon Oscilloscope Waveform (from Blood Wasm!)
    const waveL = t.waveL;
    const waveR = t.waveR;
    const len = waveL.length;
    const trig = findTriggerOffset(waveL, t.waveOffset);
    const drawCount = 180;
    const centerY = height * 0.5;
    const amp = height * 0.36;

    const drawTrace = (buf, strokeColor, glowColor, lineWidth, yShift) => {
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();

      for (let i = 0; i < drawCount; i++) {
        const idx = (t.waveOffset + trig + i) & (len - 1);
        let sample = buf[idx] || 0;
        if (!state.wasmReady || (state.smoothPeakL < 0.0005 && state.smoothPeakR < 0.0005)) {
          sample = Math.sin(i * 0.075 + now * 0.003) * 0.028 * Math.sin((i / drawCount) * Math.PI);
        }
        const x = (i / (drawCount - 1)) * width;
        const y = centerY + yShift - Math.max(-1.15, Math.min(1.15, sample)) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    drawTrace(waveR, 'rgba(255, 46, 147, 0.85)', '#ff2e93', 1.8, 2);
    drawTrace(waveL, '#00f0ff', '#00f0ff', 2.2, -1);

    requestAnimationFrame(drawFrame);
  }

  requestAnimationFrame(drawFrame);
}

// ============================================================================
// BOOTSTRAP
// ============================================================================

function init() {
  initKnobs();
  initFaders();
  initDrumMatrix();
  initTransportAndSelectors();
  init3DCameraAndLighting();
  init3DStageControls();
  initKeyboard();
  initWebMidi();
  initVisualStage();

  setCameraMode(state.cameraMode);
  setStageMode(state.stageMode);
  runHardwareBootSequence();
  prefetchWasmAndMeta();
}

init();
