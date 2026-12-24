// VICE-86 — 141 Labs // Main UI Controller, CRT Horizon Scope & AudioWorklet Client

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
};

const knobControllers = new Map();
const faderControllers = new Map();
const keyElements = new Map(); // semi -> DOM element
const drumPadElements = [[], [], [], []];
const drumTrackButtons = [];

// ============================================================================
// AUDIO ENGINE BOOTSTRAP (LAZY + ZERO-FRICTION AUTOPLAY RESUME)
// ============================================================================

async function prefetchWasmAndMeta() {
  const telWasm = document.getElementById('telWasm');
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
      if (meta && typeof meta.gzipBytes === 'number') {
        const gzKb = (meta.gzipBytes / 1024).toFixed(1);
        const rawKb = ((meta.rawBytes || state.wasmBytes.byteLength) / 1024).toFixed(1);
        telWasm.textContent = `${gzKb} KB gz`;
        telWasm.title = `Gzipped: ${meta.gzipBytes.toLocaleString()} B | Raw: ${(meta.rawBytes || state.wasmBytes.byteLength).toLocaleString()} B`;
      } else {
        const rawKb = (state.wasmBytes.byteLength / 1024).toFixed(1);
        telWasm.textContent = `${rawKb} KB`;
        telWasm.title = `Raw Wasm: ${state.wasmBytes.byteLength.toLocaleString()} B`;
      }
    } else {
      telWasm.textContent = 'PENDING';
    }
  } catch {
    telWasm.textContent = 'OFFLINE';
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
        const telWasm = document.getElementById('telWasm');
        if (telWasm && (telWasm.textContent === '-- KB' || telWasm.textContent === 'PENDING')) {
          telWasm.textContent = `${(state.wasmBytes.byteLength / 1024).toFixed(1)} KB`;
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
  for (let tr = 0; tr < 4; tr++) {
    for (let s = 0; s < 16; s++) {
      drumPadElements[tr][s].classList.toggle('playhead', step === s);
    }
  }
  const num = step >= 0 ? String(step + 1).padStart(2, '0') : '--';
  stepReadoutEl.textContent = `STEP ${num} / 16`;
}

// ============================================================================
// PARAMETER FORMATTING & DISPATCH
// ============================================================================

function formatParamValue(val, fmt) {
  if (fmt === 'hz') {
    // Musical exponential cutoff readout (~60 Hz to 14 kHz)
    const hz = 55 * Math.pow(250, val);
    return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${Math.round(hz)}Hz`;
  }
  if (fmt === 'ms') {
    const ms = 2 + Math.pow(val, 2.2) * 2400;
    return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
  }
  return `${Math.round(val * 100)}%`;
}

function setParam(id, value) {
  if (id === 17) state.masterVol = value;
  if (id === 18) state.bpm = Math.round(value);
  ensureAudio().then(() => {
    postWorklet({ type: 'setParam', id, value });
  });
}

// ============================================================================
// CUSTOM TACTILE ROTARY KNOB COMPONENT
// ============================================================================

const KNOB_RADIUS = 23;
const KNOB_CIRC = 2 * Math.PI * KNOB_RADIUS;
const KNOB_ARC_LEN = KNOB_CIRC * (270 / 360); // 270 deg sweep (-135 to +135)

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
      <svg class="knob-svg" viewBox="0 0 58 58" aria-hidden="true">
        <circle class="knob-track" cx="29" cy="29" r="${KNOB_RADIUS}"
          stroke-dasharray="${KNOB_ARC_LEN} ${KNOB_CIRC}"
          transform="rotate(135 29 29)" />
        <circle class="knob-arc" cx="29" cy="29" r="${KNOB_RADIUS}"
          stroke-dasharray="${KNOB_ARC_LEN} ${KNOB_CIRC}"
          stroke-dashoffset="${KNOB_ARC_LEN}"
          transform="rotate(135 29 29)" />
      </svg>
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

    let currentVal = initVal;
    let resetVal = defaultVal;

    const render = (v) => {
      currentVal = Math.max(min, Math.min(max, v));
      const norm = (currentVal - min) / (max - min);
      const deg = -135 + norm * 270;
      capEl.style.transform = `rotate(${deg}deg)`;
      arcEl.style.strokeDashoffset = String(KNOB_ARC_LEN * (1 - norm));
      valEl.textContent = formatParamValue(currentVal, format);
      control.setAttribute('aria-valuenow', currentVal.toFixed(3));
    };

    render(initVal);

    const commit = (v) => {
      render(v);
      setParam(paramId, currentVal);
    };

    // Vertical drag (Shift = fine precision)
    let dragging = false;
    let startY = 0;
    let startVal = 0;

    control.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      ensureAudio();
      dragging = true;
      startY = e.clientY;
      startVal = currentVal;
      control.setPointerCapture(e.pointerId);
    });

    control.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      const sensitivity = e.shiftKey ? 460 : 155;
      const next = startVal + (dy / sensitivity) * (max - min);
      commit(next);
    });

    const stopDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      try { control.releasePointerCapture(e.pointerId); } catch {}
    };
    control.addEventListener('pointerup', stopDrag);
    control.addEventListener('pointercancel', stopDrag);

    // Wheel
    control.addEventListener('wheel', (e) => {
      e.preventDefault();
      ensureAudio();
      const step = (e.shiftKey ? 0.01 : 0.035) * (max - min);
      commit(currentVal + (e.deltaY < 0 ? step : -step));
    }, { passive: false });

    // Double-click reset
    control.addEventListener('dblclick', () => {
      ensureAudio();
      commit(resetVal);
    });

    // Keyboard accessibility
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
    });
  });
}

// ============================================================================
// CUSTOM JUNO-106 VERTICAL ADSR FADER COMPONENT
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

    let currentVal = initVal;
    let resetVal = defaultVal;

    const render = (v) => {
      currentVal = Math.max(min, Math.min(max, v));
      const norm = (currentVal - min) / (max - min);
      const pct = norm * 100;
      fill.style.height = `${pct}%`;
      // Map 0..100% into the 122px groove (10px top/bottom margin inside 142px wrap)
      const bottomPx = 10 + norm * 122;
      thumb.style.bottom = `${bottomPx}px`;
      valEl.textContent = formatParamValue(currentVal, format);
      trackWrap.setAttribute('aria-valuenow', currentVal.toFixed(3));
    };

    render(initVal);

    const commit = (v) => {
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
      dragging = true;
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

    trackWrap.addEventListener('dblclick', () => {
      ensureAudio();
      commit(resetVal);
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
    });
  });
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

function applyPresetUI(presetId) {
  const preset = PRESETS[presetId] || PRESETS[0];
  state.presetId = preset.id;

  // Highlight preset button
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.preset) === preset.id);
  });

  // Update CRT HUD
  document.getElementById('hudPresetNum').textContent = preset.num;
  document.getElementById('hudPresetName').textContent = preset.name;

  // Update all knobs, faders, selectors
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

  for (const [idStr, val] of Object.entries(p)) {
    const id = Number(idStr);
    if (knobControllers.has(id)) knobControllers.get(id).setVisual(val, val);
    if (faderControllers.has(id)) faderControllers.get(id).setVisual(val, val);
  }

  if (state.groovePlaying) {
    document.getElementById('hudGrooveState').textContent = `GROOVE LIVE • ${state.bpm} BPM`;
  }

  // Apply fallback drum grid immediately (overwritten by authoritative Wasm grid once replied)
  applyDrumGrid(preset.fallbackDrums);
}

function loadPreset(presetId) {
  applyPresetUI(presetId);
  ensureAudio().then(() => {
    postWorklet({ type: 'loadPreset', presetId });
    // Keep groove running if user had groove active when switching presets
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
  keyElements.forEach((el) => el.classList.remove('active'));
  document.getElementById('hudNote').textContent = 'PANIC';
  ensureAudio().then(() => {
    postWorklet({ type: 'allNotesOff' });
  });
}

// ============================================================================
// 16-STEP LINNDRUM PATTERN MATRIX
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
// PLAYABLE 2-OCTAVE HARDWARE KEYBOARD + GLISSANDO + COMPUTER KEYS + WEB MIDI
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
  // Update C-key note labels
  keyElements.forEach((el, semi) => {
    const noteSpan = el.querySelector('.key-note');
    if (noteSpan) {
      noteSpan.textContent = semi % 12 === 0 ? midiToName(baseMidi() + semi) : '';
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
  document.getElementById('hudNote').textContent = midiToName(midiNote);

  ensureAudio().then(() => {
    if (state.noteRefCount.get(midiNote)) {
      postWorklet({ type: 'noteOn', note: midiNote, velocity });
    } else {
      // Quick tap during initial audio boot: play a crisp 140ms staccato note without sticking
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

  const whiteKeys = KEY_MAP_ORDER.filter((k) => !k.black);
  const whiteCount = whiteKeys.length; // 15 white keys (C..C)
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

  // Pointer & glissando support (works for mouse drag AND multi-touch)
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
    if (!keyEl) return;
    e.preventDefault();
    const semi = Number(keyEl.dataset.semi);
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
    // Release any held computer-key notes cleanly before shifting
    for (const key of Array.from(state.activeNotes.keys())) {
      if (key.startsWith('kbd:')) triggerNoteOff(key);
    }
    state.octaveOffset = next;
    updateOctaveDisplay();
  };

  document.getElementById('octDown').addEventListener('click', () => shiftOctave(-1));
  document.getElementById('octUp').addEventListener('click', () => shiftOctave(1));

  // Computer keyboard listener
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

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

    // Shift+1..5 loads presets 0..4
    if (e.shiftKey && e.code >= 'Digit1' && e.code <= 'Digit5') {
      e.preventDefault();
      loadPreset(Number(e.code.slice(5)) - 1);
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
// CRT NEON OSCILLOSCOPE & VICE CITY OUTRUN HORIZON CANVAS
// ============================================================================

function initScopeCanvas() {
  const canvas = document.getElementById('scopeCanvas');
  const ctx = canvas.getContext('2d');

  let width = 1120;
  let height = 176;
  let gridScroll = 0;
  let lastTime = performance.now();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, Math.floor(rect.width));
    height = Math.max(120, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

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

    // Curved trunk
    ctx.strokeStyle = '#090414';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lean * 10, -24, lean * 18, -46);
    ctx.stroke();

    // Fronds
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
    // Search middle window for rising zero-crossing so waveform locks steadily
    for (let i = 16; i < len - 140; i++) {
      const i0 = (writeOffset + i) & (len - 1);
      const i1 = (writeOffset + i + 1) & (len - 1);
      if (wave[i0] <= 0 && wave[i1] > 0.002) {
        return i;
      }
    }
    return 0;
  }

  function drawFrame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const t = state.telemetry;
    state.smoothKick = Math.max(t.kickEnergy, state.smoothKick * 0.86);
    const kick = Math.min(1, state.smoothKick);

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

    // Sun outer bloom
    const bloom = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.5);
    bloom.addColorStop(0, `rgba(255, 110, 75, ${0.34 + kick * 0.28})`);
    bloom.addColorStop(0.5, `rgba(255, 46, 147, ${0.14 + kick * 0.14})`);
    bloom.addColorStop(1, 'rgba(255, 46, 147, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Sun body with classic horizontal VHS horizon slices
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

    // Slice cutouts on lower half of sun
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

    // Advance grid speed synced to BPM when playing, gentle cruise when idle
    const speed = state.groovePlaying ? (state.bpm / 60) * 0.85 : 0.28;
    gridScroll = (gridScroll + dt * speed) % 1;

    const gridAlpha = 0.26 + kick * 0.34;
    ctx.strokeStyle = `rgba(255, 46, 147, ${gridAlpha})`;
    ctx.lineWidth = 1;

    // Horizontal perspective lines
    const hLines = 8;
    for (let i = 0; i < hLines; i++) {
      const p = (i + gridScroll) / hLines;
      const y = horizonY + Math.pow(p, 2.05) * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Converging perspective rays
    const vCount = 16;
    const vanishX = width * 0.5;
    for (let i = -vCount; i <= vCount; i++) {
      const bottomX = vanishX + i * (width * 0.11);
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(bottomX, height);
      ctx.stroke();
    }

    // Horizon neon glow seam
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
        // Subtle idle CRT breathing shimmer when silent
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

    // Right Channel (Hot Neon Magenta)
    drawTrace(waveR, 'rgba(255, 46, 147, 0.85)', '#ff2e93', 1.8, 2);
    // Left Channel (Electric Cyan Phosphor)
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
  initKeyboard();
  initWebMidi();
  initScopeCanvas();

  applyPresetUI(0);
  prefetchWasmAndMeta();
}

init();
