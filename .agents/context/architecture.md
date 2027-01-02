# Application architecture

## Entry and route selection

Astro pages under [`src/pages/`](../../src/pages/) emit directory-format static documents for:

- `/` — main portfolio landing page (`index.astro`).
- `/ia/` — compact interactive AI workbench: live 3-stage T3 Code topology schematic (manual + `Grok Bot` inputs → `T3 Code` backend/engine managing subscriptions & harnesses → `Tailscale` / `T3 Connect` / local routes → `coding-vps`, `t3os-agents`, `local-dev` with `Full access` links and interactive environment × harness/model dispatch patchbay covering `Antigravity + Gemini Neon`, `Codex` / `OpenCode` + `Astra 6.3`, and `Claude Code + Opus 5.6`), 4 real first-person theses, AI experiments lab at `#experimentos` (EXP-01 recorded real Blender 5.0.1 + MCP JSON-RPC 4-chapter WebM timelapse via `[data-motion-player]` and EXP-02 click-to-play narrated 4-chapter Canvas 2.5D VP9 + ElevenLabs Opus video showcase `GenaiPipelineCard` explaining the generic text-to-script-to-TTS-to-SVG workflow and its real application in `/genai/`, both displaying a single meta bar and title above the video with summary below), and filterable 1-click console prompt deck with uniform scrollable code cards.
- `/proyectos/ainkii/` and `/proyectos/butipunt/` — dedicated project pages.
- `/genai/` — interactive IBM GenAI Engineering with LLMs notebook with synchronized narrated HTML/SVG slide decks (`GenaiAudioStage` with declared ElevenLabs audio on Courses 1–4), Course 5 visual walkthrough (`GenaiWalkthrough`), searchable glossary, and 9-rule silent LLM training checklist (with 301 redirects from `/aprendizaje/` and earlier concept routes `/aprendizaje/<concept>/`).
- `/colophon/` — technical specification, accessibility guarantees, `/llms.txt` reference, and AI 3D/motion asset pipeline contract.
- `/llms.txt` — build-time structured Markdown profile generated from [`src/data/portfolio.ts`](../../src/data/portfolio.ts), [`src/data/aiPractice.ts`](../../src/data/aiPractice.ts), and [`src/data/learningCourses.ts`](../../src/data/learningCourses.ts).
- `/sitemap.xml` and `/404.html`.

[`src/layouts/BaseLayout.astro`](../../src/layouts/BaseLayout.astro) owns shared metadata, canonical URLs (`https://mteixido.dev`), JSON-LD, local Kanit fonts, global CSS, accessible toast container, and scripts.

## Landing composition

[`src/pages/index.astro`](../../src/pages/index.astro) composes the Home surface in this order:

1. `SiteHeader` — persistent monospace navigation bar (`Perfil`, `Proyectos`, `Cómo trabajo con IA`, `Formación`, `Contacto`, `Ctrl+K`).
2. `HeroSection` — paper-grid canvas with live Balaguer clock, permanent Technical Product Manager role headline, 3-lens audience switcher (`Resumen 30s`, `Producto y Negocio`, `Cloud e IA aplicada`), primary actions (PDF CV download, projects, `/ia/`, clipboard email, LinkedIn), framed `AvatarStage` 3D portrait, and a 3-card verifiable evidence strip (Taurus R&D, ButiPunt in production, Ainkii in development).
3. `AboutSection` — 4-node interactive bridge inspector, compact `profile-facts`, revision-style experience ledger (`Taurus Research & Development`, `MCSystems`), and languages.
4. `ProjectsSection` — high-contrast dark graphite band rendering ButiPunt and Ainkii via `ProjectMotionCard` with locally generated WebM VP9 motion demos, WebP posters, viewport-lazy playback, and pause controls (paired with interactive chapter-jump `ProjectShowcasePlayer` embeds on `/proyectos/butipunt/` and `/proyectos/ainkii/`).
5. `FormationSection` — Universitat de Lleida (EPS) and ongoing IBM/Coursera specialization linking to `/genai/`.
6. `SiteFooter` + `CommandPalette` — direct open-door contact, clipboard email copy, GitHub/LinkedIn, `/colophon/`, `/llms.txt`, and native `<dialog>` `Ctrl+K` quick actions.

## Styling and interaction

[`src/index.css`](../../src/index.css) implements the **Datasheet Industrial** token map formalized in [DESIGN.md](../DESIGN.md); [`src/learning.css`](../../src/learning.css) styles `/genai/` using those same tokens.

[`src/scripts/navigation.ts`](../../src/scripts/navigation.ts) restores route-heading and hash-target focus; [`src/scripts/enhancements.ts`](../../src/scripts/enhancements.ts) progressively enhances scroll reveals, local clock, clipboard copy, hero lenses, architecture bridge inspector, avatar/motion controls, synchronized narrated HTML/SVG slides, and the `Ctrl+K` dialog; [`src/scripts/learningLabs.ts`](../../src/scripts/learningLabs.ts) powers the `/genai/` syllabus menu, Course 5 walkthrough stepper, and glossary search.

## Build boundary

`npm run build` runs `astro check` and emits static output in `dist/`. `npm run verify` runs `.agents` validation, TypeScript/Astro checks, unit tests, static-output privacy/contract tests, profile checks, and local-only asset telemetry (`scripts/measure-route-assets.mjs`, enforcing zero remote media/CSS references; G3 byte caps retired on 2027-01-01).
