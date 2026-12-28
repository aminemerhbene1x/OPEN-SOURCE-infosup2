# Hextris mods

This folder holds everything added to the original [Hextris](https://github.com/hextris/hextris) (GPLv3).
Each file is one feature and can be removed or switched off on its own. The game's own files only call
into it through short hooks marked `[HEXMODS]`, so `git diff` against upstream stays small and readable.

Switch things off from the URL: `?mods=off` restores the original game (Space pauses again, original palette
and popups), or `?off=themes,effects,slowmo,difficulty,rules,autopilot,embed` disables individual mods.

## Files added

| File | What it does |
|---|---|
| `core.js` | Tiny hub: on/off switches, events, the stacked speed multipliers, the corner HUD frame, the practice-run flag. Loads first. |
| `embed.js` | Stops arrow keys, Space, Page Up/Down, Home/End from scrolling a parent page, and claims keyboard focus inside an iframe. |
| `themes.js` | Cyber Neon, Synthwave Sunset, Classic Hextris. Live switching remaps every block by colour slot. |
| `effects.js` | Sparks, bloom, combo shockwave, floating `+120 x3!` popups, combo chip, slow-mo vignette, decaying screen shake. |
| `slowmo.js` | Energy bar (5% per cleared block) and the 4-second, 55% slow-down of falling blocks. |
| `difficulty.js` | Chill / Classic / Hyper selector on the start overlay. |
| `rules.js` | Mod Rules drawer: fall speed, spawn rate, reverse controls. |
| `autopilot.js` | A bot that reads the live board and rotates with the same `MainHex.rotate()` the keyboard uses. |
| `mods.css` | HUD and dark-theme styling. |

## Game files hooked (search for `[HEXMODS]`)

| File | Hook |
|---|---|
| `index.html` | Loads `mods/`. Removed: Google Fonts link, AdSense, Google Analytics. |
| `js/main.js` | Removed: runtime `hextris.io/a.js` loader and the bare-IP score ping. Emits `init` / `gameover`. Practice runs skip the high-score list. |
| `js/initialization.js` | Default colour variables for themes. Emits `initialize`. Removed: Google Analytics. `unload` became `pagehide`. |
| `js/update.js`, `js/Hex.js` | `fdt`: a fall-only delta-time, so slow-mo and speed rules never touch rotation, fades or timers. |
| `js/wavegen.js` | `spawnRate()` scales spawn timing. `blockDestroyed` event feeds the energy bar. |
| `js/checking.js` | Difficulty score multiplier. Emits `clear` (sparks, popup, shake). |
| `js/input.js` | Space is slow-mo (pause stays on `P` and the pause button). `humanRotate()` applies Reverse Controls to people only. |
| `js/render.js`, `js/view.js`, `js/Block.js` | Theme colours instead of hard-coded ones, two draw layers for effects, crisp block edges on dark themes, pause-screen promo links removed. |

Deleted files: `a.js`, `CNAME`, `.github/`.

## Rules the mods follow

- Difficulty sets the baseline, Mod Rules multiply on top, slow-mo multiplies falling speed last (x0.45).
- Auto-pilot or any changed Mod Rule makes the run practice-only: its score is never written to the high-score list.
- Reverse Controls flips human input only.

Licence: GPLv3, unchanged. See `../LICENSE.md` and the original authors in `../README.md`.
