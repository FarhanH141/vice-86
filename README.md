# VICE-86 — Miami Synthwave 1986 Hardware Synthesizer

**Crafted by 141 Labs • Powered by Zero-GC Blood WebAssembly**

VICE-86 is a tactile, 1986-era polyphonic analog synthesizer and LinnDrum rhythm workstation inspired by Miami Vice / Leonida neon nights and classic Roland Juno-106 / Jupiter-8 hardware. Its entire real-time DSP engine is written in **[Blood](https://github.com/141labs/blood)** and compiled to standalone `wasm32-unknown-unknown` WebAssembly running inside a Web Audio `AudioWorklet` with **zero garbage collection pauses and zero heap allocations** during audio rendering.

---

## Architecture

- **Zero-GC Blood Wasm Engine (`dsp/` → `public/vice86.wasm`)**
  - All synthesizer state lives inside a single flat `@repr(C)` struct with fixed-size buffers — verified with Blood's `@budget(max_heap_allocs: 0)` budget test.
  - 8-voice polyphonic PolyBLEP anti-aliased oscillators (`Saw`, `Pulse/PWM`, `Triangle`, `SuperSaw`) + Sub-oscillator.
  - Self-oscillation-safe 24dB/oct resonant lowpass ladder filter with soft saturation & filter/amp ADSR envelopes.
  - Stereo FX rack: Juno-style BBD Chorus (`OFF / I / II`), Ping-Pong Tape Echo, Neon Hall Reverb, and Analog Tape Wow/Flutter.
  - Built-in 4-channel synthesized 1986 drum machine (`Kick`, `Gated Snare`, `Hi-Hat`, `Clap/Tom`) + sample-accurate 16-step groove sequencer & arpeggiator.
- **Zero-Build Static Frontend (`public/`)**
  - Pure static HTML, CSS, and ES Modules — zero bundler, zero npm dependencies, instant deploy on Vercel.
  - Lock-free `AudioWorkletProcessor` (`public/worklet.js`) allocating Wasm state and stereo block buffers once at startup.
  - High-DPI CRT Neon Oscilloscope & Vice City Outrun Horizon canvas synced to live Wasm waveforms and kick energy, plus a live Zero-GC telemetry strip.

---

## Running Locally

Serve the `public/` directory over HTTP (required for `AudioWorklet` and WebAssembly streaming):

```bash
# Python 3
python3 -m http.server 8086 --directory public

# or Node.js
npx serve public -l 8086
```

Then open [http://localhost:8086](http://localhost:8086) and press **▶ PLAY MIAMI GROOVE** or play the keyboard.

---

## Rebuilding `vice86.wasm`

Requires the `blood` CLI and `wasm-ld`:

```bash
cd dsp
blood test
blood build --target wasm32-unknown-unknown --emit cdylib --release
```

Copy the resulting `.wasm` binary to `public/vice86.wasm` (and update `public/wasm-meta.json` with its raw/gzipped byte sizes).

---

## Keyboard & MIDI Controls

| Control | Key(s) |
| --- | --- |
| **Lower Octave (C–B)** | `Z` `S` `X` `D` `C` `V` `G` `B` `H` `N` `J` `M` |
| **Upper Octave (C–C)** | `Q` `2` `W` `3` `E` `R` `5` `T` `6` `Y` `7` `U` `I` |
| **Play / Stop Groove** | `Space` |
| **Octave Down / Up** | `[` / `]` (or on-screen buttons, `-2` to `+2`) |
| **Instant Presets 1–5** | `1` – `5` (when not held as note keys — use `Shift+1..5` or click buttons) |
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
