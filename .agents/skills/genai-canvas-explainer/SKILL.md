---
name: genai-canvas-explainer
description: >-
  End-to-end workflow to script, narrate, illustrate, visually audit, and publish
  high-craft educational Canvas 2.5D narrated explainer animations for /genai/curso-X/
  courses. Use when creating, redesigning, or upgrading a /genai/ course explainer
  video, narration, or live Canvas 2.5D stage.
---

# GenAI Canvas 2.5D Educational Explainer Workflow

Repeatable 6-phase workflow for turning a `/genai/curso-X/` syllabus into a calm,
crystal-clear, studio-grade narrated Canvas 2.5D animation and preview MP4.

> **No byte/size caps:** G3 asset size budgets were retired on 2027-01-01 to prioritize
> visual and pedagogical craft. Optimize for comprehension, smooth bespoke animation,
> and crisp speech audio (`48 kbps` CBR mono default), while keeping all assets local
> (zero remote media/CSS references) and respecting P1, P3, P4, and P6.

---

## Phase 1 — Generate 5 Pedagogical Scripts in Parallel (`gpt-6.3-astra`, `medium`)

Never write a compressed 90-second summary script from scratch in one shot. Compression
causes rushed narration that packs 2–3 concepts per sentence and loses first-time readers.

1. Read the authoritative ground-truth sources for the target course:
   - `src/components/genai/Course<N>Content.astro`
   - The matching chapters in *IBM GenAI · Cuaderno Humano* (when available) and `src/data/learningCourses.ts`
2. Call `orchestrator_capabilities` once per thread before delegating.
3. Launch **5 parallel `delegate_task` calls** targeting `codex` / `gpt-6.3-astra` with `options: { reasoningEffort: "medium" }` (`role: "design"`, read-only — instruct them not to edit files), assigning each one a distinct pedagogical angle:
   1. **Problema → Fallo → Solución** (3Blue1Brown causal chain: never introduce a tool until the viewer feels the problem it solves).
   2. **Storytelling concreto** (recurring literal human examples from the course notes, never abstract IDs without words).
   3. **Método Feynman en pizarra** (zero jargon before translating it into plain Spanish with an everyday mental model; brief rhetorical bridge questions between blocks).
   4. **Visual-first / Motion-first** (each cue = 1 unforgettable geometric or physical transformation on Canvas 2.5D).
   5. **Escalera de misiones prácticas** (concrete engineering missions leading naturally from one architecture/technique to the next).
4. Give all 5 delegates the same hard constraints:
   - **No artificial duration cap** (~3–5 minutes, 14–20 single-idea cues is ideal when it makes the progression effortless).
   - **One idea per cue** with explicit context before naming any library, layer, or formula.
   - **100 % faithful to source notes (P1)** — no invented metrics or unverified claims; never use forbidden privacy/commercial terms checked by `tests/static-output.test.ts` (`ChatGPT`, `GPT-4`, `GPT-5`, `Hermes`, `India`, etc.).
   - Return for every cue: `id`, `scene`, `tag`, `display`, `spoken` (clean Spanish TTS phonetics), and `visual` (1 full-screen illustration description).

---

## Phase 2 — Synthesize One Master Script (`scripts/genai-explainers/curso-<N>.json`)

1. Read all 5 completed scripts in full and cherry-pick:
   - The strongest opening hook connecting smoothly from the previous course.
   - The clearest causal bridges between scenes (every concept introduced only *after* its concrete motivation).
   - The most concrete, memorable running examples and visual metaphors.
2. Author `scripts/genai-explainers/curso-<N>.json` matching the schema of `scripts/generate-genai-audio-explainer.mjs`:
   - `voice`: ElevenLabs `eleven_multilingual_v2`, Ricky (`yv3vt90rgveHul7WsJb3`), `languageCode: "es"`, `stability: 0.52`, `similarity_boost: 0.78`, `style: 0.12`, `speed: 1.04`, `use_speaker_boost: true`.
   - `audioBitrateKbps`: `48` (crisp studio-grade mono speech, `24 kHz` CBR).
   - `disclosure`: explicit P3 synthetic voice disclosure naming ElevenLabs and `/genai/curso-<N>/`.
   - Dual text tracks per cue:
     - `display`: exact technical notation for live subtitles (`nn.Embedding`, `softmax(Q·Kᵀ/√d_k)`, `batch_first=True`).
     - `spoken`: natural Spanish pronunciation with no em-dashes (`—`) or awkward code punctuation.

---

## Phase 3 — Synthesize ElevenLabs Voice, Measure RMS Pauses & Listen

1. If `ELEVENLABS_API_KEY` is not in the environment, request it securely with `request_secret` (`delivery: "file"`) — never ask in chat and never print/commit the key.
2. Synthesize audio, character timestamps, and 15 Hz RMS speech envelope:
   ```bash
   ELEVENLABS_API_KEY_FILE=<secret-file> node scripts/generate-genai-audio-explainer.mjs curso-<N>
   ```
3. Extract exact internal voice pause breakpoints (`cp` in `0..1`) for every cue:
   ```bash
   node .agents/skills/genai-canvas-explainer/scripts/analyze-cue-pauses.mjs curso-<N>
   ```
4. **Listen to the generated MP3** (`read_file` with `AudioOptions` across the full duration) before animating. Verify pronunciation, natural pacing, and clean clause pauses. Fix any phonetic glitches in `spoken` and re-synthesize before building visuals.

---

## Phase 4 — Design Full-Screen, Voice-Synced Canvas 2.5D Illustrations

Read [canvas-visual-patterns.md](./references/canvas-visual-patterns.md) before authoring illustrations.

Key visual rules:
1. **One visual story per screen.** Never stack 2–3 unrelated panels vertically. When a cue naturally splits into Phase A → Phase B, exit Phase A cleanly (`endA = 0`) before opening Phase B.
2. **Sync every motion to the measured `cp` pauses** from Phase 3 so cards, highlights, arrows, waves, matrices, and labels ignite the exact instant Ricky speaks them.
3. **Elevate craft with bespoke 2.5D visuals whenever helpful.** Because G3 byte caps are retired, do not force complex concepts (e.g., 3D sinusoidal waves, interactive Q·K·V attention arcs with traveling value pulses, 2.5D isometric attention masks, stacked `[B, S, D]` layer towers, probability distribution fans, smooth camera zooms/morphs) into boxy cards:
   - Use the declarative engine in `src/data/genaiCanvasSpecs.ts` (`renderSpec` in `src/scripts/genaiCanvasStage.ts`) for clean diagram beats, **and**
   - Add reusable visual primitives to `renderSpec` or write bespoke high-craft 2.5D canvas renderers (e.g., `src/scripts/genaiScenes/curso<N>.ts`) whenever custom geometry, curves, perspective grids, particles, or physical animations teach the concept better!
4. **Respect stage ergonomics and accessibility (P4):**
   - Safe diagram bounds: `x = 64..1216`, `y = 148..668` (minimal 60px top `hudClean`, 1-line 36px `beatHead`, bottom progress hairline `y = 694`).
   - Fade out only in the final `0.16s` before `nextCue.start` (zero dark gaps during inter-cue silence).
   - Ensure `cp ≈ 0.78–0.85` renders a clean, complete keyframe for initial paused load and `prefers-reduced-motion: reduce`.
5. Update `tests/e2e/site.spec.ts` (`courseStageChecks`) if scene labels or first tags changed.

---

## Phase 5 — Fast Visual QA, HD Video Export & Frame-by-Frame Audit (P6)

Always run the fast 3-second contact sheet check **before** spending minutes encoding the full HD MP4:

1. Build static output and generate QA contact sheets (all cues + optional mid-cue subphases):
   ```bash
   npm run build:static && node .agents/skills/genai-canvas-explainer/scripts/export-canvas-preview.mjs curso-<N> --qa-only --out-dir <scratch-videos-dir>
   ```
2. Inspect every generated QA sheet with `read_file` (`ImageOptions: { MediaResolution: "high" }`). Fix every overlap, arrow crossing text, ghost bleed, clipped string, or unbalanced layout, then rebuild and re-check.
3. Export the full HD MP4 (`1280×800`, 20 fps with synchronized subtitle bar + ElevenLabs audio), poster JPG, and final contact sheet:
   ```bash
   node .agents/skills/genai-canvas-explainer/scripts/export-canvas-preview.mjs curso-<N> --mp4 --out-dir <scratch-videos-dir>
   ```
4. Audit the exported MP4 itself with `read_file` (`VideoOptions: { ContentLayers: ["frames"], MediaResolution: "medium" }`) across the full duration to confirm smooth motion, clean transitions, and audio-visual sync.
5. Run automated gates:
   ```bash
   npm run verify && npx playwright test tests/e2e/site.spec.ts --grep "genai|GenAI"
   ```
6. Present the playable MP4 inline (`![Curso <N> ...](/abs/path/...)`) and contact sheet to Marc for review **before** pushing or updating the PR. Report automated checks separately from your own P6 visual audit.

---

## Phase 6 — Publish Preview & Update PR (After Marc's Approval)

1. Commit and push the approved course changes (rebuilding dependent stacked branches if working in a PR stack, running `npm run verify` on every updated layer).
2. In a temporary git worktree checked out to orphan branch `previews/genai-canvas25d`, replace `genai-curso-<N>-canvas25d.mp4`, `genai-curso-<N>-poster.jpg`, and `genai-curso-<N>-sheet.jpg`, commit, capture the exact short SHA (`PREV_SHA`), push `previews/genai-canvas25d`, and remove the temporary worktree.
3. Update the PR body with `pull_request_update` pinning `raw.githubusercontent.com/0865marc/marc-portfolio/<PREV_SHA>/...` (busts CDN cache cleanly), and link every pushed PR with `link_pull_requests`.
