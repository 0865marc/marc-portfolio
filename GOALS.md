# Project Goals

Approved by Marc on 2026-12-30. These are release standards in priority order. They measure properties of the published files. Recruiter comprehension and conversion require separate evidence.

Run `npm run build` first. Baselines below were measured locally against ed68aae on 2026-12-30. Refresh measurements after relevant changes and review them at release time. Keep previous results in the change record.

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

### G3 — Keep the static portfolio lightweight

- **Metric:** Number of existing asset budgets met (JS, CSS, largest HTML and combined PNG/WOFF2).
- **Baseline:** 4/4 on 2026-12-30. Zero remote media or CSS references detected.
- **Target:** 4/4 on every build.
- **Guardrail:** Zero remote references detected by the asset checker and all G1 cues preserved.
- **Method:** `npm run measure:assets` and `node scripts/measure-profile.mjs`.

## Subsystem goals

### Static output → serves G3

- **Metric:** Gzip bytes of all JS, all CSS and the largest HTML file, plus raw PNG/WOFF2 bytes.
- **Baseline:** 15,596 / 17,848 / 29,323 / 737,973 bytes on 2026-12-30.
- **Target:** At most 25 / 45 / 40 / 750 KiB respectively per build, as defined in scripts/measure-route-assets.mjs.
- **Guardrail:** Both remote reference arrays stay empty. Video and WebP sizes fall outside these budgets.
- **Method:** `npm run measure:assets`.

## Candidate outcomes

The [reader study and follow-up questions](docs/studies/reader-comprehension.md) cover G4–G6. These labels are reserved for discussion. Keep them out of release checks and research citations until Marc approves measured goals.

## Met goals

Keep retired goals here with their IDs, completion dates and final measurements.
