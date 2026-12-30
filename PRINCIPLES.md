# Design Principles

Approved by Marc on 2026-12-30. Earlier rules take priority. Keep IDs stable and record approved changes below.

## P1 — Protect the credibility of every claim

**Rule:** When stronger wording goes beyond public evidence, narrow the claim or omit it.
**Because:** A reader should be able to distinguish what Marc shipped, tried and is still building.
**Example:** Ainkii has a public landing page. Describe its application as in development until its availability changes. See the project status checks in `tests/static-output.test.ts`.

## P2 — Lead with product responsibility

**Rule:** When space on the first screen is scarce, give the role, outcomes and next steps priority over tools.
**Because:** Recruiters need a quick route to relevant evidence. Engineers can follow the project links for depth.
**Example:** Keep the Technical Product Manager role visible across all three hero lenses. Put the AI workflow on its own page. See PR #23.

## P3 — Give Marc a recognizable voice

**Rule:** When a generic best practice or synthetic stand-in competes with firsthand material, show what Marc actually built, chose, why and what he checked instead of fabricating voice or visuals; declared synthetic TTS is allowed for study-support slide explainers in `/genai/` grounded in Marc's own notes, with the generation pipeline and his review documented in `/ia/#experimentos`.
**Because:** A concrete example lets the reader assess his judgment, whereas generic copy, undisclosed synthetic TTS narration or invented conceptual renders weaken authenticity.
**Example:** For /ia/, use a prompt Marc actually tried and explain where he reviewed the result, and document the ElevenLabs script-to-slides pipeline powering `/genai/` study support. Omit invented anecdotes, tool rankings without context, synthetic voiceovers standing in for Marc on the homepage/profile, and fabricated 3D renders for undeployed projects.

## P4 — Give interaction a purpose

**Rule:** When motion competes with access to the story, preserve a readable summary and let the visitor control playback.
**Because:** Exploratory detail is useful even when someone skips the animation or uses a keyboard.
**Example:** Keep a project description and a normal case link alongside the pausable demo introduced in PR #22. Follow [.agents/DESIGN.md](.agents/DESIGN.md) for visual details.

## P5 — Keep publishing simple

**Rule:** When static content and a small browser enhancement cover the use case, prefer them over a new service or client framework.
**Because:** A second publishing path adds maintenance and opportunities for facts to drift.
**Example:** Reuse the typed profile for HTML and /llms.txt. A new course alone does not justify restoring the retired CMS. See the 2026-09-16 CMS review in .agents/tasks/reviews/.

## P6 — Review the result as a reader

**Rule:** When checks pass but a reader could still misunderstand the product, miss a key action or mistake the copy for a generic template, revise the affected experience and check it again.
**Because:** Tests can confirm that content exists while missing what the reader actually sees or understands.
**Example:** For /ia/, replace a generic workflow with one choice Marc made, the alternative he considered and how he checked the result. Review the rendered page for what a visitor can learn beyond the homepage.

## Changelog

- 2026-12-30 — Marc approved P1–P5 based on portfolio reviews, PRs #22 and #23, and Marc's feedback on /ia/.
- 2026-12-30 — Marc approved P6 after the first technically verified /ia/ draft failed his editorial review.
- 2026-12-30 — Marc approved tightening P3 to rule out synthetic TTS narration and fabricated conceptual renders after the A/B skills benchmark (docs/research/2026-12-30-skills-benchmark.md).
- 2026-12-30 — Marc approved refining P3 so declared ElevenLabs synthetic narration can power synchronized study-support HTML slides directly inside `/genai/`, with the generation pipeline and editorial review documented in `/ia/#experimentos`.
