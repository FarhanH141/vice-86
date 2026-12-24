// VICE-86 — 141 Labs // PRISM-3D Blood WebAssembly Bridge & 60fps WebGL2 Renderer
// Zero per-frame allocations: WebGL2 Gouraud triangles + Canvas2D neon wireframes & HUD

const MAX_TRIS = 2048;
const TRI_STRIDE = 18; // 3 verts * (x, y, r, g, b, a)
const TRI_CAP_FLOATS = MAX_TRIS * TRI_STRIDE; // 36,864
const TRI_BYTES = TRI_CAP_FLOATS * 4;

const MAX_WIRES = 1024;
const WIRE_STRIDE = 10; // (ax, ay, bx, by, r, g, b, a, width, glow)
const WIRE_CAP_FLOATS = MAX_WIRES * WIRE_STRIDE; // 10,240
const WIRE_BYTES = WIRE_CAP_FLOATS * 4;

const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos;
layout(location = 1) in vec4 aColor;

uniform vec2 uViewport;

out vec4 vColor;

void main() {
  vec2 ndc = vec2(
    (aPos.x / uViewport.x) * 2.0 - 1.0,
    1.0 - (aPos.y / uViewport.y) * 2.0
  );
  gl_Position = vec4(ndc, 0.0, 1.0);
  vColor = aColor;
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec4 vColor;
out vec4 fragColor;

void main() {
  // Subtle 1/255 screen-space dither to eliminate 8-bit Gouraud gradient banding
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 rgb = clamp(vColor.rgb + (n - 0.5) / 255.0, 0.0, 1.0);
  fragColor = vec4(rgb, clamp(vColor.a, 0.0, 1.0));
}
`;

const PALETTE_ACCENTS = [
  { primary: '#ff2e93', secondary: '#00f0ff', gold: '#ffd166' }, // 0: MiamiNeon
  { primary: '#00f0ff', secondary: '#7b61ff', gold: '#26f7a6' }, // 1: CyberCyan
  { primary: '#ff7b3b', secondary: '#ffd166', gold: '#ff2e93' }, // 2: SolarGold
  { primary: '#c8f3ff', secondary: '#72d4ff', gold: '#ffffff' }, // 3: ArcticGlass
];

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[PRISM-3D] Shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[PRISM-3D] Program link error:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export class Prism3DRenderer {
  constructor({ glCanvas, wireCanvas, onMeta, onStatus } = {}) {
    this.glCanvas = glCanvas;
    this.wireCanvas = wireCanvas;
    this.onMeta = typeof onMeta === 'function' ? onMeta : () => {};
    this.onStatus = typeof onStatus === 'function' ? onStatus : () => {};

    this.vpW = 1120;
    this.vpH = 292;
    this.dpr = 1;

    // Graphics backends
    this.gl = null;
    this.fallbackCtx = null;
    this.backend = 'webgl2';
    this.program = null;
    this.vao = null;
    this.vbo = null;
    this.uViewport = null;
    this.contextLost = false;

    this.wireCtx = this.wireCanvas.getContext('2d');

    // Wasm runtime state
    this.ready = false;
    this.loadState = 'loading'; // 'loading' | 'ready' | 'error'
    this.errorText = '';
    this.exports = null;
    this.memory = null;
    this.cachedBuffer = null;
    this.statePtr = 0;
    this.triPtr = 0;
    this.wirePtr = 0;
    this.triView = null;
    this.wireView = null;
    this.meta = null;

    // Mirrored UI/engine state (replayed automatically once Wasm resolves)
    this.scene = 2; // Default to 3D Outrun Canyon Flight
    this.shape = 0;
    this.palette = 0;
    this.cardIndex = 0;
    this.cardFlipped = false;
    this.cardInfo = null;
    this.pendingParams = new Map();
    this.mouseNx = 0;
    this.mouseNy = 0;

    // Frame stats (reused object — zero allocations per frame)
    this.stats = {
      triCount: 0,
      wireCount: 0,
      stepUs: 0,
      ready: false,
      backend: 'webgl2',
    };

    this._initGraphics();
    this.resize();
  }

  _initGraphics() {
    let gl = null;
    try {
      gl = this.glCanvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    } catch {
      gl = null;
    }

    if (gl && this._setupWebGL2(gl)) {
      this.gl = gl;
      this.backend = 'webgl2';
      this.stats.backend = 'webgl2';

      this.glCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
      });
      this.glCanvas.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
        this._setupWebGL2(this.gl);
      });
    } else {
      // Automatic Canvas2D fallback for software/headless environments without WebGL2
      this.gl = null;
      this.fallbackCtx = this.glCanvas.getContext('2d');
      this.backend = 'canvas2d';
      this.stats.backend = 'canvas2d';
    }
  }

  _setupWebGL2(gl) {
    const program = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (!program) return false;

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) return false;

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, TRI_BYTES, gl.DYNAMIC_DRAW);

    // Interleaved vertex layout: [x, y, r, g, b, a] = 6 floats = 24 bytes
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);

    gl.bindVertexArray(null);

    gl.useProgram(program);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA
    );

    this.program = program;
    this.vao = vao;
    this.vbo = vbo;
    this.uViewport = gl.getUniformLocation(program, 'uViewport');
    return true;
  }

  resize() {
    const host = this.glCanvas.parentElement || this.glCanvas;
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(140, Math.floor(rect.height));

    if (w === this.vpW && h === this.vpH && dpr === this.dpr) return;

    this.vpW = w;
    this.vpH = h;
    this.dpr = dpr;

    const pw = Math.floor(w * dpr);
    const ph = Math.floor(h * dpr);

    this.glCanvas.width = pw;
    this.glCanvas.height = ph;
    this.wireCanvas.width = pw;
    this.wireCanvas.height = ph;

    if (this.gl && !this.contextLost) {
      this.gl.viewport(0, 0, pw, ph);
    } else if (this.fallbackCtx) {
      this.fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (this.wireCtx) {
      this.wireCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  async load() {
    this.loadState = 'loading';
    this.onStatus('loading');

    let meta = null;
    try {
      const metaRes = await fetch('./prism3d-meta.json', { cache: 'no-store' });
      if (metaRes.ok) {
        meta = await metaRes.json();
        this.meta = meta;
      }
    } catch {
      // Optional metadata file
    }

    try {
      const wasmRes = await fetch('./prism3d.wasm');
      if (!wasmRes.ok) {
        throw new Error(`HTTP ${wasmRes.status}`);
      }
      const bytes = await wasmRes.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      const ex = instance.exports;

      if (typeof ex.__wasm_call_ctors === 'function') {
        ex.__wasm_call_ctors();
      }

      if (
        !ex.memory ||
        typeof ex.blood_alloc !== 'function' ||
        typeof ex.prism_state_size !== 'function' ||
        typeof ex.prism_init !== 'function' ||
        typeof ex.prism_step_and_render !== 'function'
      ) {
        throw new Error('Missing required prism3d.wasm exports');
      }

      const stateSize = ex.prism_state_size() >>> 0;
      const statePtr = ex.blood_alloc(stateSize, 16) >>> 0;
      const triPtr = ex.blood_alloc(TRI_BYTES, 16) >>> 0;
      const wirePtr = ex.blood_alloc(WIRE_BYTES, 16) >>> 0;

      if (!statePtr || !triPtr || !wirePtr) {
        throw new Error('blood_alloc returned null pointer');
      }

      ex.prism_init(statePtr);

      this.exports = ex;
      this.memory = ex.memory;
      this.statePtr = statePtr;
      this.triPtr = triPtr;
      this.wirePtr = wirePtr;
      this._refreshViews();

      this.ready = true;
      this.loadState = 'ready';
      this.stats.ready = true;

      // Replay UI state configured prior to Wasm resolution
      if (typeof ex.prism_set_scene === 'function') ex.prism_set_scene(statePtr, this.scene);
      if (typeof ex.prism_set_shape === 'function') ex.prism_set_shape(statePtr, this.shape);
      if (typeof ex.prism_set_palette === 'function') ex.prism_set_palette(statePtr, this.palette);
      if (typeof ex.prism_set_card === 'function') ex.prism_set_card(statePtr, this.cardIndex);
      if (typeof ex.prism_set_param === 'function') {
        for (const [id, val] of this.pendingParams.entries()) {
          ex.prism_set_param(statePtr, id, val);
        }
      }

      const finalMeta = {
        rawBytes: (meta && typeof meta.rawBytes === 'number') ? meta.rawBytes : bytes.byteLength,
        gzipBytes: (meta && typeof meta.gzipBytes === 'number') ? meta.gzipBytes : null,
        bloodVersion: (meta && meta.bloodVersion) ? meta.bloodVersion : null,
      };
      this.meta = finalMeta;
      this.onMeta(finalMeta);
      this.onStatus('ready', finalMeta);
      return true;
    } catch (err) {
      this.ready = false;
      this.loadState = 'error';
      this.errorText = err && err.message ? err.message : 'WASM UNAVAILABLE';
      this.stats.ready = false;
      console.warn('[PRISM-3D] Could not load prism3d.wasm:', this.errorText);
      this.onStatus('error', this.errorText);
      return false;
    }
  }

  _refreshViews() {
    if (!this.memory) return;
    if (this.cachedBuffer === this.memory.buffer && this.triView && this.wireView) return;
    this.cachedBuffer = this.memory.buffer;
    this.triView = new Float32Array(this.cachedBuffer, this.triPtr, TRI_CAP_FLOATS);
    this.wireView = new Float32Array(this.cachedBuffer, this.wirePtr, WIRE_CAP_FLOATS);
  }

  isReady() {
    return this.ready;
  }

  getBackend() {
    return this.backend;
  }

  getStats() {
    return this.stats;
  }

  setScene(scene) {
    this.scene = scene | 0;
    if (this.ready && typeof this.exports.prism_set_scene === 'function') {
      this.exports.prism_set_scene(this.statePtr, this.scene);
    }
  }

  setShape(shape) {
    this.shape = shape | 0;
    if (this.ready && typeof this.exports.prism_set_shape === 'function') {
      this.exports.prism_set_shape(this.statePtr, this.shape);
    }
  }

  setPalette(palette) {
    this.palette = palette | 0;
    if (this.ready && typeof this.exports.prism_set_palette === 'function') {
      this.exports.prism_set_palette(this.statePtr, this.palette);
    }
  }

  setCard(cardIdx) {
    const clamped = Math.max(0, Math.min(4, cardIdx | 0));
    if (clamped !== this.cardIndex) {
      this.cardFlipped = false;
    }
    this.cardIndex = clamped;
    if (this.ready && typeof this.exports.prism_set_card === 'function') {
      this.exports.prism_set_card(this.statePtr, clamped);
    }
  }

  flipCard() {
    this.cardFlipped = !this.cardFlipped;
    if (this.ready && typeof this.exports.prism_flip_card === 'function') {
      this.exports.prism_flip_card(this.statePtr);
    }
    return this.cardFlipped;
  }

  setCardInfo(info) {
    this.cardInfo = info;
  }

  setParam(paramId, value) {
    const id = paramId | 0;
    this.pendingParams.set(id, value);
    if (id === 7) this.mouseNx = value;
    if (id === 8) this.mouseNy = value;
    if (this.ready && typeof this.exports.prism_set_param === 'function') {
      this.exports.prism_set_param(this.statePtr, id, value);
    }
  }

  resetView() {
    this.cardFlipped = false;
    this.mouseNx = 0;
    this.mouseNy = 0;
    this.pendingParams.set(0, 0);
    this.pendingParams.set(1, 0);
    this.pendingParams.set(2, 1.0);
    this.pendingParams.set(6, 1);
    this.pendingParams.set(7, 0);
    this.pendingParams.set(8, 0);
    this.pendingParams.set(9, 0);
    if (this.ready && typeof this.exports.prism_reset_view === 'function') {
      this.exports.prism_reset_view(this.statePtr);
    }
  }

  render(dt, now, audioState) {
    const w = this.vpW;
    const h = this.vpH;

    if (!this.ready) {
      this._clearMainSurface();
      this._renderStandbyOverlay(now);
      this.stats.triCount = 0;
      this.stats.wireCount = 0;
      this.stats.stepUs = 0;
      return this.stats;
    }

    const ex = this.exports;
    const ptr = this.statePtr;

    // Push live audio-reactive telemetry every frame (params 10, 11, 12)
    if (audioState && typeof ex.prism_set_param === 'function') {
      ex.prism_set_param(ptr, 10, audioState.kick || 0);
      ex.prism_set_param(ptr, 11, audioState.level || 0);
      ex.prism_set_param(ptr, 12, audioState.bpm || 108);
    }

    const t0 = performance.now();
    const packed = ex.prism_step_and_render(
      ptr,
      dt,
      w,
      h,
      this.triPtr,
      TRI_CAP_FLOATS,
      this.wirePtr,
      WIRE_CAP_FLOATS
    ) >>> 0;
    const stepUs = (performance.now() - t0) * 1000;

    this._refreshViews();

    const triCount = Math.min(packed & 0xFFFF, MAX_TRIS);
    const wireCount = Math.min((packed >>> 16) & 0xFFFF, MAX_WIRES);

    // 1. Render Gouraud-shaded triangles via WebGL2 (single upload + single draw)
    if (this.gl && !this.contextLost) {
      this._renderWebGL2(triCount, w, h);
    } else if (this.fallbackCtx) {
      this._renderTrianglesCanvas2D(triCount, w, h);
    }

    // 2. Render neon wireframes + contextual 3D Cards HUD + corner mini-scope
    this._renderOverlay(wireCount, w, h, now, audioState);

    this.stats.triCount = triCount;
    this.stats.wireCount = wireCount;
    this.stats.stepUs = stepUs;
    return this.stats;
  }

  _clearMainSurface() {
    if (this.gl && !this.contextLost) {
      this.gl.clearColor(0, 0, 0, 0);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    } else if (this.fallbackCtx) {
      this.fallbackCtx.clearRect(0, 0, this.vpW, this.vpH);
    }
  }

  _renderWebGL2(triCount, w, h) {
    const gl = this.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (triCount <= 0) return;

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    // WebGL2 srcOffset + length overload: zero subarray wrapper allocation per frame
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.triView, 0, triCount * TRI_STRIDE);
    gl.uniform2f(this.uViewport, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, triCount * 3);
  }

  _renderTrianglesCanvas2D(triCount, w, h) {
    const ctx = this.fallbackCtx;
    ctx.clearRect(0, 0, w, h);
    if (triCount <= 0) return;

    const buf = this.triView;
    for (let i = 0; i < triCount; i++) {
      const o = i * TRI_STRIDE;
      const x0 = buf[o],      y0 = buf[o + 1];
      const x1 = buf[o + 6],  y1 = buf[o + 7];
      const x2 = buf[o + 12], y2 = buf[o + 13];

      const r = Math.min(255, Math.max(0, Math.round(((buf[o + 2] + buf[o + 8] + buf[o + 14]) / 3) * 255)));
      const g = Math.min(255, Math.max(0, Math.round(((buf[o + 3] + buf[o + 9] + buf[o + 15]) / 3) * 255)));
      const b = Math.min(255, Math.max(0, Math.round(((buf[o + 4] + buf[o + 10] + buf[o + 16]) / 3) * 255)));
      const a = Math.min(1, Math.max(0, (buf[o + 5] + buf[o + 11] + buf[o + 17]) / 3));

      if (a <= 0.004) continue;
      ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
    }
  }

  _renderOverlay(wireCount, w, h, now, audioState) {
    const ctx = this.wireCtx;
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);

    // Draw neon wireframe segments from Blood Wasm wire_buf
    if (wireCount > 0) {
      const buf = this.wireView;
      ctx.lineCap = 'round';

      // Fast additive neon bloom pass (avoids expensive per-line Gaussian shadowBlur)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < wireCount; i++) {
        const o = i * WIRE_STRIDE;
        const glow = buf[o + 9];
        const a = buf[o + 7];
        if (glow <= 0.35 || a <= 0.005) continue;

        const r = Math.min(255, Math.max(0, (buf[o + 4] * 255) | 0));
        const g = Math.min(255, Math.max(0, (buf[o + 5] * 255) | 0));
        const b = Math.min(255, Math.max(0, (buf[o + 6] * 255) | 0));
        const lw = Math.min(10, Math.max(0.5, buf[o + 8]));
        const haloAlpha = Math.min(0.65, a * glow * 0.3);

        ctx.strokeStyle = `rgba(${r},${g},${b},${haloAlpha.toFixed(3)})`;
        ctx.lineWidth = lw * (2.3 + glow * 1.3);
        ctx.beginPath();
        ctx.moveTo(buf[o], buf[o + 1]);
        ctx.lineTo(buf[o + 2], buf[o + 3]);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp core neon stroke pass
      for (let i = 0; i < wireCount; i++) {
        const o = i * WIRE_STRIDE;
        const a = buf[o + 7];
        if (a <= 0.005) continue;

        const r = Math.min(255, Math.max(0, (buf[o + 4] * 255) | 0));
        const g = Math.min(255, Math.max(0, (buf[o + 5] * 255) | 0));
        const b = Math.min(255, Math.max(0, (buf[o + 6] * 255) | 0));
        const lw = Math.min(6, Math.max(0.5, buf[o + 8]));

        ctx.strokeStyle = `rgba(${r},${g},${b},${Math.min(1, a).toFixed(3)})`;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(buf[o], buf[o + 1]);
        ctx.lineTo(buf[o + 2], buf[o + 3]);
        ctx.stroke();
      }
    }

    // Scene 1 (3D Spatial Cards): crisp retro-chrome preset HUD reticle
    if (this.scene === 1 && this.cardInfo) {
      this._renderCardsHud(ctx, w, h, audioState);
    }

    // Subtle live stereo mini-scope tucked cleanly under top-right HUD
    if (audioState && audioState.waveL && w >= 480) {
      this._renderMiniScope(ctx, w, now, audioState);
    }
  }

  _renderCardsHud(ctx, w, h, audioState) {
    const info = this.cardInfo;
    const accent = PALETTE_ACCENTS[this.palette] || PALETTE_ACCENTS[0];
    const kick = audioState ? (audioState.kick || 0) : 0;

    // Subtle parallax linked to pointer hover
    const px = this.mouseNx * 7;
    const py = this.mouseNy * 4;
    const cx = w * 0.5 + px;
    const cy = Math.max(54, Math.min(h * 0.2, 70)) + py;

    ctx.save();

    // Subtle corner reticle ticks framing the active centerpiece
    const retW = Math.min(w * 0.34, 240);
    const retH = Math.min(h * 0.56, 170);
    const rx0 = w * 0.5 - retW * 0.5 + px * 0.5;
    const ry0 = h * 0.46 - retH * 0.5 + py * 0.5;
    const tick = 10;

    ctx.strokeStyle = accent.secondary;
    ctx.globalAlpha = 0.28 + kick * 0.22;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(rx0, ry0 + tick); ctx.lineTo(rx0, ry0); ctx.lineTo(rx0 + tick, ry0);
    // Top-right
    ctx.moveTo(rx0 + retW - tick, ry0); ctx.lineTo(rx0 + retW, ry0); ctx.lineTo(rx0 + retW, ry0 + tick);
    // Bottom-left
    ctx.moveTo(rx0, ry0 + retH - tick); ctx.lineTo(rx0, ry0 + retH); ctx.lineTo(rx0 + tick, ry0 + retH);
    // Bottom-right
    ctx.moveTo(rx0 + retW - tick, ry0 + retH); ctx.lineTo(rx0 + retW, ry0 + retH); ctx.lineTo(rx0 + retW, ry0 + retH - tick);
    ctx.stroke();

    // Compact retro-chrome preset plaque above center card
    ctx.globalAlpha = 1;
    const pillW = Math.min(w - 36, 286);
    const pillH = 38;
    const bx = cx - pillW * 0.5;
    const by = cy - pillH * 0.5;

    ctx.fillStyle = 'rgba(8, 5, 19, 0.72)';
    ctx.strokeStyle = this.cardFlipped ? accent.gold : accent.primary;
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, bx, by, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '700 11px "Orbitron", sans-serif';
    ctx.fillStyle = '#ffffff';
    const title = this.cardFlipped
      ? `${info.num} // ${info.wave} • ${info.chorus}`
      : `${info.num} // ${info.name}`;
    ctx.fillText(title, cx, by + 13);

    const liveBpm = audioState && audioState.bpm ? Math.round(audioState.bpm) : info.bpm;
    ctx.font = '500 9.5px "Share Tech Mono", monospace';
    ctx.fillStyle = this.cardFlipped ? accent.gold : accent.secondary;
    const sub = this.cardFlipped
      ? `BACK SPEC • CUTOFF ${info.cutoff} • REVERB ${info.reverb}`
      : `${liveBpm} BPM • ${info.key} • CARD ${info.id + 1}/5`;
    ctx.fillText(sub, cx, by + 27);

    ctx.restore();
  }

  _renderMiniScope(ctx, w, now, audioState) {
    const boxW = 94;
    const boxH = 22;
    const x0 = w - boxW - 12;
    const y0 = 31;
    const waveL = audioState.waveL;
    const waveR = audioState.waveR;
    const len = waveL.length;
    const offset = audioState.waveOffset || 0;
    const silent = !audioState.wasmReady || (audioState.level < 0.001);

    ctx.save();
    ctx.fillStyle = 'rgba(7, 4, 18, 0.52)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, x0, y0, boxW, boxH, 4);
    ctx.fill();
    ctx.stroke();

    const midY = y0 + boxH * 0.5;
    const amp = boxH * 0.42;
    const samples = 44;

    const drawMini = (buf, color, yShift) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < samples; i++) {
        let s;
        if (silent) {
          s = Math.sin(i * 0.26 + now * 0.004) * 0.09 * Math.sin((i / samples) * Math.PI);
        } else {
          const idx = (offset + i * 3) & (len - 1);
          s = buf[idx] || 0;
        }
        const px = x0 + 4 + (i / (samples - 1)) * (boxW - 8);
        const py = midY + yShift - Math.max(-1, Math.min(1, s)) * amp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };

    drawMini(waveR, 'rgba(255, 46, 147, 0.78)', 0.6);
    drawMini(waveL, 'rgba(0, 240, 255, 0.92)', -0.6);
    ctx.restore();
  }

  _renderStandbyOverlay(now) {
    const ctx = this.wireCtx;
    if (!ctx) return;
    const w = this.vpW;
    const h = this.vpH;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.46;
    const r = Math.min(w, h) * 0.22;
    const t = now * 0.0014;

    // Lightweight spinning 3D wireframe octahedron standby preview
    const verts = [
      [0, -1, 0], [0, 1, 0],
      [1, 0, 0], [-1, 0, 0],
      [0, 0, 1], [0, 0, -1],
    ];
    const cosY = Math.cos(t);
    const sinY = Math.sin(t);
    const cosX = Math.cos(0.45);
    const sinX = Math.sin(0.45);

    const proj = verts.map(([x, y, z]) => {
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;
      const ry = y * cosX - rz * sinX;
      const fz = y * sinX + rz * cosX + 3.2;
      const s = (r * 2.6) / fz;
      return [cx + rx * s, cy + ry * s];
    });

    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(proj[a][0], proj[a][1]);
      ctx.lineTo(proj[b][0], proj[b][1]);
    }
    ctx.stroke();

    ctx.font = '600 11px "Share Tech Mono", monospace';
    ctx.fillStyle = this.loadState === 'error' ? '#ffd166' : '#00f0ff';
    ctx.textAlign = 'center';
    const msg = this.loadState === 'error'
      ? `PRISM-3D STANDBY (${this.errorText}) — SWITCH TO SCOPE OR BUILD prism3d.wasm`
      : 'BOOTING PRISM-3D ZERO-GC BLOOD WASM...';
    ctx.fillText(msg, cx, cy + r + 26);
    ctx.restore();
  }
}
