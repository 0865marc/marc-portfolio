# Canvas 2.5D Visual Design Reference

Reference guide for Phase 4 of `.agents/skills/genai-canvas-explainer/SKILL.md`.

## Stage Geometry & Palette

- **Logical canvas:** `1280 × 720` (HiDPI scaled up to `devicePixelRatio <= 2`).
- **HUD chrome (`hudClean`):**
  - Top bar: `y = 0..60` (course tag left, centered scene progress pills, voice equalizer + clock right, hairline at `y = 60`).
  - Beat headline (`beatHead`): baseline `y = 114` (`36px` Kanit weight `500`, white prefix + signal-orange `#FF5A1F` emphasis).
  - Bottom progress hairline: `y = 694`.
- **Safe diagram canvas:** `x = 64..1216` (`1152px` wide), `y = 148..668` (`520px` tall). Keep pills at `y <= 634` (`28px` tall).
- **Functional palette (`DESIGN.md` Datasheet Industrial dark stage):**
  - Signal Orange: `S` `#FF5A1F` / `SL` `#FF8559` / `BS` `rgba(255,90,31,0.18)` — active focus, protagonist token, attention pulse.
  - Cobalt Blue: `B` `#60A5FA` / `BL` `#93C5FD` / `BB` `rgba(96,165,250,0.14)` — context, source sequence, neutral structure.
  - Emerald: `G` `#10B981` / `GL` `#6EE7B7` / `BG` `rgba(16,185,129,0.14)` — solved state, valid mask, memory highway, takeaway.
  - Alert Red: `R` `#EF4444` / `RL` `#FCA5A5` / `BR` `rgba(239,68,68,0.14)` — failure mode, silent bug, negation clash, saturation.
  - Amber: `Y` `#F59E0B` — gradient / warning transition.
  - Surfaces & ink: `W` `#FFFFFF`, `P` `#F3F2EE`, `D` `rgba(243,242,238,0.65)`, `F` `rgba(243,242,238,0.34)`, `C` `rgba(255,255,255,0.035)`, `DK` `#14161D`, `BD` `rgba(243,242,238,0.14)`.

## Declarative Primitives (`renderSpec` in `src/scripts/genaiCanvasStage.ts`)

Each beat in `src/data/genaiCanvasSpecs.ts` is an array of timed groups `g(inStart, inEnd, ops, outStart?, outEnd?, endAlpha?)`:
- Set `outStart = 2` (default) when a group stays visible until the end of the cue.
- Set `endAlpha = 0` when swapping Phase A out completely for Phase B, or when retiring ghost blueprint placeholders so zero faint text bleeds behind active cards.

| Op | Signature | Purpose |
|---|---|---|
| `H` | `H(w1, w2)` | Single-line 36px white + orange beat headline at `y = 114` |
| `R` | `R(x, y, w, h, r, fill, stroke?, lw?, dash?)` | Rounded container, tile, highlight frame, or oval (`r = h/2`) |
| `T` | `T(text, x, y, col, sz, mono?, weight?, align?)` | Crisp Kanit (`mono=0`) or monospace (`mono=1`) text (`align: 'l'|'c'|'r'`) |
| `P` | `P(cx, y, text, fg, bg, bd?, sz?)` | Centered rounded pill badge (`28px` high) |
| `A` | `A(x0, y0, x1, y1, col, lw?, dash?, t0?, t1?)` | Straight directional arrow drawn smoothly over `cp ∈ [t0, t1]` |
| `Q` | `Q(x0, y0, cx, cy, x1, y1, col, lw?, dash?, sparkSpeed?, t0?, t1?)` | Curved quadratic arc with optional traveling luminous spark |
| `L` | `L(x0, y0, x1, y1, col, lw?, dash?)` | Straight line segment (axes, triangles, cut lasers, connectors) |
| `D` | `D(x, y, r, col, blur?, blinkFreq?, pulseAmp?)` | Glowing dot/node (blinking neurons when `blinkFreq > 0`, voice-reactive when `pulseAmp = 1`) |
| `K` | `K(cx, cy, col)` | Frozen padlock icon |
| `B` | `B(x, y, w, h, pct, col, t0?, t1?)` | Animated horizontal bar (RAM, logits, signal decay) |
| `G` | `G(cx, cy, rad, pct, col, t0?, t1?)` | Braun semicircular gauge dial animated from `t0` to `t1` |
| `M` | `M(x0, y0, x1, y1, t0, t1, ops)` | Motion wrapper interpolating `ops` smoothly from `(x0, y0)` to `(x1, y1)` |

## Going Beyond Basic Boxes (Post-G3 Visual Excellence)

Now that G3 byte caps are retired, choose the richest visual representation that genuinely clarifies the concept:
- **Extend `renderSpec`** with reusable animated primitives when multiple cues benefit (e.g., sinusoidal waves, isometric 2.5D matrix grids with per-cell masks, 3D stacked layer cuboids, live probability distribution fans, smooth scale/zoom transforms), **or**
- **Author dedicated bespoke Canvas 2.5D renderers** per course (e.g., `src/scripts/genaiScenes/curso3.ts` imported into `genaiCanvasStage.ts`) for fluid physics, camera parallax, 2.5D projections, continuous wave interference, and organic morphs that static boxes cannot express.

## Anti-Clutter QA Checklist

- Never stack two unrelated diagrams vertically in the same moment — transition cleanly (`Phase A` → `endA = 0` → `Phase B`).
- Never leave an arrow crossing over text or a pill.
- Never show opaque numeric IDs (`[4, 9]`) without real words alongside them (`«Gol final» [4, 9]`).
- Never leave ghost placeholder text visible behind an ignited card.
- Verify every cue's paused keyframe (`cp = 0.78`) looks intentionally composed, not mid-transition or blank.
