# Project Goals

Approved by Marc on 2026-12-30. These are release standards in priority order. They measure properties of the published files. Recruiter comprehension and conversion require separate evidence.

Run `npm run build` first. Baselines below were measured locally against the updated `/ia/#experimentos` build on 2026-12-30. Refresh measurements after relevant changes and review them at release time. Keep previous results in the change record.

## Project goals

### G1 — Let a recruiter identify and contact Marc

- **Metric:** Number of cues in the homepage HTML (professional role, downloadable CV, LinkedIn profile link).
- **Baseline:** 3/3 on 2026-12-30.
- **Target:** 3/3 at every release.
- **Guardrail:** The linked local PDF must exceed 5,000 bytes and both project status links must remain accurate (G2).
- **Method:** `node scripts/measure-profile.mjs` and `npm run test:static`.

### G2 — Let readers distinguish live and unfinished products

- **Metric:** Homepage project links pairing the correct name, route and current public status.
- **Baseline:** 2/2 on 2026-12-30. ButiPunt in production and Ainkii in development.
- **Target:** All featured projects at every release. Review the expected list when the portfolio or verified availability changes.
- **Guardrail:** Zero failures in the private-term and public project page checks. A status change requires public evidence.
- **Method:** `node scripts/measure-profile.mjs` and `npm run test:static`.

### G3 — Keep all published assets local and self-contained (size budgets retired)

- **Metric:** Number of remote media or CSS references detected in the built static output (`dist/`). All byte/size caps (JS, CSS, HTML, binary, media) were retired by Marc on 2027-01-01 to prioritize visual and educational excellence in interactive Canvas 2.5D animations and audio narrations.
- **Baseline:** 0 remote media or CSS references on 2027-01-01.
- **Target:** 0 remote references on every build (no byte/size ceiling enforced).
- **Guardrail:** Both remote reference arrays stay empty and G1–G2 stay green.
- **Method:** `npm run measure:assets` and `node scripts/measure-profile.mjs`.

## Subsystem goals

*(Static output byte budgets retired on 2027-01-01 per Marc's explicit approval; `npm run measure:assets` continues reporting asset sizes as non-blocking telemetry and enforcing 0 remote media/CSS references.)*

## Candidate outcomes

The [reader study and follow-up questions](docs/studies/reader-comprehension.md) cover G4–G6. These labels are reserved for discussion. Keep them out of release checks and research citations until Marc approves measured goals.

## Met goals

Keep retired goals here with their IDs, completion dates and final measurements.

## Change record

- 2026-12-30 — Marc approved expanding G3 and the Static output subsystem goal from 4/4 (`15,596 / 17,848 / 29,323 / 737,973` bytes on `ed68aae`, video/WebP excluded) to 5/5 with a `5 MiB` cap on combined first-party audio/video/WebP/AVIF media (`4,702,820` bytes baseline on `5773435`), based on the A/B skills benchmark (`docs/research/2026-12-30-skills-benchmark.md`).
- 2026-12-30 — Marc approved expanding the G3 combined first-party audio/video/WebP/AVIF media cap from `5 MiB` to `8 MiB` (`5,223,480` bytes on `0a7f31c`; `7,716,858` bytes after adding ElevenLabs narrated HTML/SVG slide decks for Courses 01–04 in `/genai/` and retiring legacy `LearningLab` widgets; `8,334,971` bytes after adding the `EXP-02` click-to-play generic-to-applied Canvas 2.5D VP9 + ElevenLabs Opus video showcase and WebP poster in `/ia/#experimentos`).
- 2027-01-01 — Marc approved retiring all G3 byte/size budgets (25 KiB JS, 45 KiB CSS, 40 KiB HTML, 750 KiB binary, 8 MiB media) and the `Static output` subsystem budget goal to prioritize visual and pedagogical excellence in `/genai/` Canvas 2.5D animations and ElevenLabs narrations (final measured values prior to retirement on `8b71cc2`: `25,180 B` JS gzip, `20,402 B` CSS gzip, `34,938 B` largest HTML gzip, `740,794 B` binary, `8,182,231 B` media, `0` remote refs). `scripts/measure-route-assets.mjs` remains in `npm run verify` strictly as non-blocking size telemetry plus the `0` remote media/CSS reference guardrail.
