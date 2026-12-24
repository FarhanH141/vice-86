// VICE-86 AudioWorkletProcessor — Zero-GC Blood WebAssembly Bridge
// 141 Labs // Miami Audio Division

const BLOCK_CAP = 512;
const WAVE_SIZE = 256;
const TELEMETRY_INTERVAL_BLOCKS = 6; // ~62.5 Hz at 48kHz / 128 frames

class Vice86Processor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.ready = false;
    this.failed = false;
    this.exports = null;
    this.memory = null;
    this.memBuffer = null;
    this.f32 = null;

    this.statePtr = 0;
    this.stateSize = 0;
    this.outLPtr = 0;
    this.outRPtr = 0;

    this.pendingMessages = [];
    this.blockCounter = 0;
    this.renderUsAvg = -1;
    this.lastStatus = 0;

    // Pre-allocated oscilloscope capture ring (zero allocations in process)
    this.waveL = new Float32Array(WAVE_SIZE);
    this.waveR = new Float32Array(WAVE_SIZE);
    this.waveOffset = 0;

    this.port.onmessage = (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (!this.ready) {
        if (!this.failed) {
          this.pendingMessages.push(msg);
        }
        return;
      }
      this._handleMessage(msg);
    };

    const wasmBytes = options && options.processorOptions && options.processorOptions.wasmBytes;
    if (!wasmBytes) {
      this.failed = true;
      this.port.postMessage({ type: 'error', message: 'Missing wasmBytes in processorOptions' });
      return;
    }

    this._initWasm(wasmBytes);
  }

  async _initWasm(wasmBytes) {
    try {
      const module = await WebAssembly.compile(wasmBytes);
      const neededImports = WebAssembly.Module.imports(module);
      const imports = {};
      for (let i = 0; i < neededImports.length; i++) {
        const imp = neededImports[i];
        if (!imports[imp.module]) {
          imports[imp.module] = {};
        }
        if (imp.kind === 'function') {
          imports[imp.module][imp.name] = () => 0;
        }
      }

      const instance = await WebAssembly.instantiate(module, imports);
      const ex = instance.exports;

      if (typeof ex.__wasm_call_ctors === 'function') {
        ex.__wasm_call_ctors();
      }

      if (!ex.memory) {
        throw new Error('Wasm module does not export memory');
      }
      if (typeof ex.vice_state_size !== 'function' || typeof ex.vice_init !== 'function' || typeof ex.vice_render !== 'function') {
        throw new Error('Missing required vice_* DSP exports');
      }

      this.exports = ex;
      this.memory = ex.memory;

      const allocFn = typeof ex.vice_alloc === 'function'
        ? ex.vice_alloc
        : (typeof ex.blood_alloc === 'function' ? ex.blood_alloc : null);

      if (!allocFn) {
        throw new Error('Missing vice_alloc / blood_alloc export in Wasm module');
      }

      const alloc = (bytes) => {
        // Handle both (size) and (size, align) signatures cleanly
        return (allocFn.length >= 2 ? allocFn(bytes, 16) : allocFn(bytes)) >>> 0;
      };

      this.stateSize = ex.vice_state_size() >>> 0;
      this.statePtr = alloc(this.stateSize);
      this.outLPtr = alloc(BLOCK_CAP * 4);
      this.outRPtr = alloc(BLOCK_CAP * 4);

      if (!this.statePtr || !this.outLPtr || !this.outRPtr) {
        throw new Error('Wasm memory allocation returned null pointer');
      }

      ex.vice_init(this.statePtr, sampleRate);
      this._refreshViews();

      this.ready = true;

      // Flush any commands queued while Wasm was compiling
      for (let i = 0; i < this.pendingMessages.length; i++) {
        this._handleMessage(this.pendingMessages[i]);
      }
      this.pendingMessages.length = 0;

      this.port.postMessage({
        type: 'ready',
        sampleRate,
        stateSize: this.stateSize,
        drumGrid: this._readDrumGrid(),
      });
    } catch (err) {
      this.failed = true;
      this.pendingMessages.length = 0;
      this.port.postMessage({
        type: 'error',
        message: err && err.message ? err.message : String(err),
      });
    }
  }

  _refreshViews() {
    if (this.memBuffer !== this.memory.buffer) {
      this.memBuffer = this.memory.buffer;
      this.f32 = new Float32Array(this.memBuffer);
    }
  }

  _readDrumGrid() {
    const grid = [
      new Array(16).fill(0),
      new Array(16).fill(0),
      new Array(16).fill(0),
      new Array(16).fill(0),
    ];
    if (!this.exports || typeof this.exports.vice_get_drum_step !== 'function') {
      return grid;
    }
    for (let t = 0; t < 4; t++) {
      for (let s = 0; s < 16; s++) {
        grid[t][s] = this.exports.vice_get_drum_step(this.statePtr, t, s) ? 1 : 0;
      }
    }
    return grid;
  }

  _handleMessage(msg) {
    const ex = this.exports;
    if (!ex) return;

    switch (msg.type) {
      case 'noteOn':
        if (typeof ex.vice_note_on === 'function') {
          ex.vice_note_on(this.statePtr, msg.note | 0, typeof msg.velocity === 'number' ? msg.velocity : 0.85);
        }
        break;
      case 'noteOff':
        if (typeof ex.vice_note_off === 'function') {
          ex.vice_note_off(this.statePtr, msg.note | 0);
        }
        break;
      case 'allNotesOff':
        if (typeof ex.vice_all_notes_off === 'function') {
          ex.vice_all_notes_off(this.statePtr);
        }
        break;
      case 'loadPreset':
        if (typeof ex.vice_load_preset === 'function') {
          ex.vice_load_preset(this.statePtr, msg.presetId | 0);
        }
        this.port.postMessage({
          type: 'drumGrid',
          presetId: msg.presetId | 0,
          grid: this._readDrumGrid(),
        });
        break;
      case 'setParam':
        if (typeof ex.vice_set_param === 'function') {
          ex.vice_set_param(this.statePtr, msg.id | 0, Number(msg.value));
        }
        break;
      case 'setDrumStep':
        if (typeof ex.vice_set_drum_step === 'function') {
          ex.vice_set_drum_step(this.statePtr, msg.track | 0, msg.step | 0, msg.active ? 1 : 0);
        }
        break;
      case 'triggerDrum':
        if (typeof ex.vice_trigger_drum === 'function') {
          ex.vice_trigger_drum(this.statePtr, msg.track | 0);
        }
        break;
      case 'getDrumGrid':
        this.port.postMessage({
          type: 'drumGrid',
          grid: this._readDrumGrid(),
        });
        break;
      default:
        break;
    }
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) {
      return true;
    }

    const outL = output[0];
    const outR = output.length > 1 ? output[1] : null;
    const frames = outL.length;

    if (!this.ready || frames > BLOCK_CAP) {
      outL.fill(0);
      if (outR) outR.fill(0);
      return true;
    }

    const ex = this.exports;
    const hasPerf = typeof globalThis.performance !== 'undefined' && typeof globalThis.performance.now === 'function';
    const t0 = hasPerf ? globalThis.performance.now() : 0;

    const status = ex.vice_render(this.statePtr, this.outLPtr, frames, this.outRPtr, frames) >>> 0;

    if (hasPerf) {
      const elapsedUs = (globalThis.performance.now() - t0) * 1000;
      this.renderUsAvg = this.renderUsAvg < 0 ? elapsedUs : (this.renderUsAvg * 0.85 + elapsedUs * 0.15);
    }

    // Refresh typed view only if Wasm linear memory grew (never happens in Zero-GC render)
    this._refreshViews();

    const baseL = this.outLPtr >>> 2;
    const baseR = this.outRPtr >>> 2;
    const f32 = this.f32;

    let blockPeakL = 0;
    let blockPeakR = 0;

    for (let i = 0; i < frames; i++) {
      let l = f32[baseL + i];
      let r = f32[baseR + i];
      if (!Number.isFinite(l)) l = 0;
      if (!Number.isFinite(r)) r = 0;

      outL[i] = l;
      if (outR) outR[i] = r;

      const al = l < 0 ? -l : l;
      const ar = r < 0 ? -r : r;
      if (al > blockPeakL) blockPeakL = al;
      if (ar > blockPeakR) blockPeakR = ar;

      // Capture into fixed 256-sample scope window
      const wIdx = (this.waveOffset + i) & (WAVE_SIZE - 1);
      this.waveL[wIdx] = l;
      this.waveR[wIdx] = r;
    }

    this.waveOffset = (this.waveOffset + frames) & (WAVE_SIZE - 1);
    this.lastStatus = status;
    this.blockCounter++;

    if (this.blockCounter >= TELEMETRY_INTERVAL_BLOCKS) {
      this.blockCounter = 0;
      const hasMeter = typeof ex.vice_get_meter === 'function';
      const peakL = hasMeter ? ex.vice_get_meter(this.statePtr, 0) : blockPeakL;
      const peakR = hasMeter ? ex.vice_get_meter(this.statePtr, 1) : blockPeakR;
      const kickEnergy = hasMeter ? ex.vice_get_meter(this.statePtr, 2) : 0;

      this.port.postMessage({
        type: 'telemetry',
        voices: status & 0xF,
        step: (status >>> 4) & 0xF,
        peakL: Number.isFinite(peakL) ? peakL : blockPeakL,
        peakR: Number.isFinite(peakR) ? peakR : blockPeakR,
        kickEnergy: Number.isFinite(kickEnergy) ? kickEnergy : 0,
        renderUs: this.renderUsAvg,
        waveL: this.waveL,
        waveR: this.waveR,
        waveOffset: this.waveOffset,
      });
    }

    return true;
  }
}

registerProcessor('vice86-processor', Vice86Processor);
