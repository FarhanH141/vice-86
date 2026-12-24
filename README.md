# VICE-86 — 3D Tactile Miami Synthwave Hardware Synthesizer & Zero-GC Blood Wasm

VICE-86 is a sculpted 3D, 1986-era polyphonic analog hardware synthesizer, LinnDrum rhythm workstation, and CRT visualizer inspired by Miami Vice / Leonida neon nights and classic Roland Juno-106 / Jupiter-8 hardware. Both its real-time audio DSP engine (`vice86.wasm`) and its real-time 3D Outrun canyon engine (`prism3d.wasm`) are written in **[Blood](https://github.com/anomalyco/blood)** and compiled to standalone `wasm32-unknown-unknown` WebAssembly with **zero garbage collection pauses and zero heap allocations** during live rendering.

---

## 3D Hardware UI & Interaction Craft

- **True 3D Perspective Studio Chassis & Prism Rim Lighting**
  - Extruded 3D gunmetal chassis with brushed anodized finish, physical 3D front apron & 141 Labs serial plate (`SN-860141 MIAMI`), sculpted 3D walnut woodgrain end-cheeks with real extruded side walls and countersunk screws, and a grounded studio desk shadow that shifts with 3D tilt and breathes with the kick drum.
  - Dual-tone Vice City rim lighting (warm sunset magenta/coral key light + electric cyan rim light), spring-damped cursor-tracking specular sheen across the faceplate, and audio-reactive neon bounce lighting.
  - **3D Camera Angle Switcher**:
    - **`TILT 3D` (Default)**: Ergonomic angled console (`rotateX(8deg)`) with smooth spring-damped cursor parallax (`±3.5°`).
    - **`SHOWCASE`**: Dramatic angled 3D hero view (`rotateX(19deg) rotateY(-8deg)`) — drag the dark studio backdrop to orbit the deck live while every synth control remains 100% playable.
    - **`STUDIO FLAT`**: Classic dead-on `0°` studio mixing view.
- **Recessed Curved 3D CRT Monitor (2 Synth-Native Modes)**
  - Physical recessed bezel hood with tilt-reactive curved glass reflection and phosphor spill onto the telemetry strip below.
  - **`SCOPE` (Default)**: Classic Vice City striped neon sunset horizon, BPM-synced perspective grid, and glowing dual-trace cyan/magenta oscilloscope directly from `vice86.wasm`.
  - **`3D OUTRUN`**: Zero-GC Blood Wasm `prism3d.wasm` 3D sunset canyon flight synced to live BPM & kick energy (`CRUISE` / `TURBO`, drag to bank, `WIRE` toggle, `PALETTE` cycle).
- **Spring-Physics Choreography & Tactile 3D Controls**
  - **1986 Hardware Boot Sequence (~550ms)** & **Spring-Damped Preset Morphing**: Switching presets (`01`–`05`) smoothly springs every rotary knob and ADSR fader to its new target while sweeping a neon calibration ripple across the 4 modules.
  - **Sculpted 3D Machined Knobs** with knurled rims, SVG scale ticks, floating 3D glass value callouts, `Shift`-drag fine precision, wheel scrub, and double-click spring reset.
  - **Live Interactive 24dB Ladder Filter & ADSR Envelope SVG Monitors**: Real-time 4-pole resonant lowpass frequency response curve (reacting to `CUTOFF`, `RESO`, `ENV AMT`, `DRIVE`, and live note envelopes) and real-time morphing ADSR envelope curve above sculpted 3D Juno vertical faders.
  - **3D Translucent Silicone LinnDrum Pads**: Raised rubber pads with physical press travel, drag-to-paint sequencing, playhead neon shockwaves, and neighbor bounce light.
  - **3D Mechanical Hinged Piano Keys**: Extruded 3D keys with downward hinged depression (`rotateX`) and electric cyan/magenta neon light spill onto adjacent keys.

---

## Architecture

- **Zero-GC Blood Wasm Audio Engine (`dsp/` → `public/vice86.wasm`)**
  - All synthesizer state lives inside a single flat `@repr(C)` struct with fixed-size buffers — verified with Blood's `@budget(max_heap_allocs: 0)` budget test.
  - 8-voice polyphonic PolyBLEP anti-aliased oscillators (`Saw`, `Pulse/PWM`, `Triangle`, `SuperSaw`) + Sub-oscillator.
  - Self-oscillation-safe 24dB/oct resonant lowpass ladder filter with soft saturation & filter/amp ADSR envelopes.
  - Stereo FX rack: Juno-style BBD Chorus (`OFF / I / II`), Ping-Pong Tape Echo, Neon Hall Reverb, and Analog Tape Wow/Flutter.
  - Built-in 4-channel synthesized 1986 drum machine (`Kick`, `Gated Snare`, `Hi-Hat`, `Clap/Tom`) + sample-accurate 16-step groove sequencer & arpeggiator.
- **Zero-GC Blood Wasm 3D Engine (`wasm3d/` → `public/prism3d.wasm` + `public/renderer3d.js`)**
  - Drives the `3D OUTRUN` canyon flight at 60fps via a single WebGL2 Gouraud draw call + Canvas2D neon wireframe bloom overlay (with automatic Canvas2D fallback).
  - All Wasm buffers (`statePtr`, `triPtr`, `wirePtr`) are allocated once at startup via `blood_alloc` — zero per-frame JS or Wasm heap allocations.
- **Zero-Build Static Frontend (`public/`)**
  - Pure static HTML, CSS, and ES Modules — zero bundler, zero npm dependencies, instant deploy on Vercel.

---

## Running Locally

Serve the `public/` directory over HTTP (required for `AudioWorklet` and WebAssembly streaming):

```bash
# Python 3
python3 -m http.server 8086 --directory public

# or Node.js
npx serve public -l 8086
```

Then open [http://localhost:8086](http://localhost:8086) and press **▶ PLAY MIAMI GROOVE** or play the 3D hinged keyboard.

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
| **CRT Mode (`SCOPE` / `3D OUTRUN`)** | `Shift+1` / `Shift+2` |
| **Instant Presets 1–5** | `Alt+1` – `Alt+5` or click preset pads |
| **3D Camera Modes** | `TILT 3D` / `SHOWCASE` (drag backdrop to orbit, dbl-click to reset) / `STUDIO FLAT` |
| **Knobs & Faders** | Vertical drag (`Shift` = fine precision), mouse wheel, double-click for spring reset |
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
