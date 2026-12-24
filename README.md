# VICE-86 — Miami Synthwave 1986 Hardware Synthesizer & Blood 3D Stage

VICE-86 is a tactile, 1986-era polyphonic analog synthesizer, LinnDrum rhythm workstation, and real-time 3D visualizer inspired by Miami Vice / Leonida neon nights and classic Roland Juno-106 / Jupiter-8 hardware. Both its real-time audio DSP engine (`vice86.wasm`) and its real-time 3D geometry/projection engine (`prism3d.wasm`) are written in **[Blood](https://github.com/anomalyco/blood)** and compiled to standalone `wasm32-unknown-unknown` WebAssembly with **zero garbage collection pauses and zero heap allocations** during live rendering.

---

## Architecture

- **Zero-GC Blood Wasm Audio Engine (`dsp/` → `public/vice86.wasm`)**
  - All synthesizer state lives inside a single flat `@repr(C)` struct with fixed-size buffers — verified with Blood's `@budget(max_heap_allocs: 0)` budget test.
  - 8-voice polyphonic PolyBLEP anti-aliased oscillators (`Saw`, `Pulse/PWM`, `Triangle`, `SuperSaw`) + Sub-oscillator.
  - Self-oscillation-safe 24dB/oct resonant lowpass ladder filter with soft saturation & filter/amp ADSR envelopes.
  - Stereo FX rack: Juno-style BBD Chorus (`OFF / I / II`), Ping-Pong Tape Echo, Neon Hall Reverb, and Analog Tape Wow/Flutter.
  - Built-in 4-channel synthesized 1986 drum machine (`Kick`, `Gated Snare`, `Hi-Hat`, `Clap/Tom`) + sample-accurate 16-step groove sequencer & arpeggiator.
- **Zero-GC Blood Wasm 3D Engine (`wasm3d/` → `public/prism3d.wasm` + `public/renderer3d.js`)**
  - Three interactive audio-reactive 3D stages rendered at 60fps via a single WebGL2 Gouraud draw call + Canvas2D neon wireframe bloom overlay (with automatic Canvas2D fallback):
    1. **`3D GEO`** — Spring-morphed 3D geometry (`Torus`, `Crystal / Icosahedron`, `CyberSphere`, `4D Hypercube`) pulsing with live kick energy and synth amplitude.
    2. **`3D CARDS`** — Interactive 3D Spatial Preset Carousel synced bidirectionally with all 5 VICE-86 Miami presets, with smooth swipe/orbit and 180° flip spec view.
    3. **`3D OUTRUN`** — Real-time Vice City canyon flight into the sunset with interactive drag-to-bank steering, `CRUISE` / `TURBO` speed, and BPM-synced audio reactivity.
  - Classic **`SCOPE`** CRT dual-trace neon oscilloscope & Leonida Horizon view remains 1 click away.
  - All Wasm buffers (`statePtr`, `triPtr`, `wirePtr`) are allocated once at startup via `blood_alloc` — zero per-frame JS or Wasm heap allocations.
- **Zero-Build Static Frontend (`public/`)**
  - Pure static HTML, CSS, and ES Modules — zero bundler, zero npm dependencies, instant deploy on Vercel.
  - Lock-free `AudioWorkletProcessor` (`public/worklet.js`) + live dual-Wasm VFD telemetry strip showing audio DSP µs, 3D triangle count, 3D Wasm step µs, and both binary sizes.

---

## Running Locally

Serve the `public/` directory over HTTP (required for `AudioWorklet` and WebAssembly streaming):

```bash
# Python 3
python3 -m http.server 8086 --directory public

# or Node.js
npx serve public -l 8086
```

Then open [http://localhost:8086](http://localhost:8086) and press **▶ PLAY MIAMI GROOVE** or play the keyboard while orbiting, morphing, or flying through the 3D CRT stage.

---

## Rebuilding the Blood Wasm Engines

Requires the `blood` CLI and `wasm-ld`:

```bash
# Audio DSP Engine
cd dsp
blood test
blood build --target wasm32-unknown-unknown --emit cdylib --release

# 3D PRISM Engine
cd ../wasm3d
blood test
blood build --target wasm32-unknown-unknown --emit cdylib --release
```

Copy the resulting `.wasm` binaries to `public/vice86.wasm` and `public/prism3d.wasm` (and update `public/wasm-meta.json` / `public/prism3d-meta.json` with their raw/gzipped byte sizes).

---

## Keyboard, Mouse & MIDI Controls

| Control | Key(s) / Gesture |
| --- | --- |
| **Lower Octave (C–B)** | `Z` `S` `X` `D` `C` `V` `G` `B` `H` `N` `J` `M` |
| **Upper Octave (C–C)** | `Q` `2` `W` `3` `E` `R` `5` `T` `6` `Y` `7` `U` `I` |
| **Play / Stop Groove** | `Space` |
| **Octave Down / Up** | `[` / `]` (or on-screen buttons, `-2` to `+2`) |
| **Stage Mode (`SCOPE` / `3D GEO` / `3D CARDS` / `3D OUTRUN`)** | `Shift+1` – `Shift+4` |
| **Instant Presets 1–5** | `Alt+1` – `Alt+5` or click preset pads / swipe in `3D CARDS` |
| **3D Viewport Gestures** | Drag to orbit (`3D GEO`), swipe presets (`3D CARDS`), or bank flight (`3D OUTRUN`); Wheel to zoom; Double-click to reset view |
| **Panic (All Notes Off)** | `Escape` |
| **Hardware MIDI** | Plug in any USB/Web MIDI controller (auto-detected in Chromium browsers) |

---

## Presets

1. **01 OCEAN DRIVE** — 108 BPM • Juno brass/pad, pumping octave bass & gated snare
2. **02 LEONIDA NIGHTS** — 118 BPM • SuperSaw Outrun lead & driving 16th-note arpeggio
3. **03 STARFISH ISLAND** — 94 BPM • Warm glassy sunset keys & lush Chorus II
4. **04 MALIBU CLUB** — 122 BPM • Punchy Italo-disco PWM & four-on-the-floor kick
5. **05 NEON PALMS** — 100 BPM • Dreamy tape-flutter lead & cavernous Neon Hall reverb

---

*VICE-86 // 141 Labs — Miami Audio Division*
