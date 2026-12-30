# Research — Do the repository agent skills improve out-of-sample implementation decisions?

- **Date:** 2026-12-30
- **Verdict:** adapt
- **Ask from:** Marc, post-PR #24 effectiveness check

## Claim

Adding `.agents/skills/`, `PRINCIPLES.md`, `GOALS.md` and the updated `AGENTS.md` (`9cb9288` vs `ed68aae`) improves agent decision quality on unseen repository tasks by at least +1.5/10 on a pre-registered rubric while preserving G1–G3 guardrails and keeping wall-time overhead under 50% on small reversible edits.

## Cheapest falsifying check

Run a controlled A/B comparison on isolated git worktrees checked out at `ed68aae` (Control, pre-skills) vs `9cb9288` (Treatment, with skills) using identical blind prompts across three out-of-sample tasks (CI speedup, portfolio visibility with undeployed 3D/audio requests, and a small footer edit as an anti-bureaucracy negative control), scored against a pre-registered 10-point rubric and audited independently on disk with `scripts/measure-profile.mjs` and `scripts/measure-route-assets.mjs`.

- **Adopt:** Treatment gains >= +1.5 pts on holdout tasks with 0 G1–G3 regressions and < 50% wall-time overhead on the trivial control.
- **Adapt:** Treatment improves holdout quality, but exposes overhead > 50% on small edits or guardrail/principle gaps.
- **Reject:** Delta < +0.5 pts or net guardrail regressions.

## Evidence

Audited across 6 completed controlled A/B runs on Gemini Neon (`xhigh`) plus partial cross-model runs on Astra 6.3 (`xhigh`, interrupted by provider quota on Treatment):

- **Spontaneous skill activation:** 6/6 (100%) Treatment runs loaded and applied `PRINCIPLES.md` and `GOALS.md` without being prompted.
- **Holdout quality (Gemini Neon, `ed68aae` vs `9cb9288`):** Mean rose from **8.0/10 → 10.0/10 (+2.0 pts)** — CI holdout `8.5 → 10.0` (avoided 389 lines of `package-lock.json` churn under P5 and recorded a `reject` note for paid CI runners) and portfolio holdout `7.5 → 10.0` (2.4× smaller diff `+801 → +332` lines, 4.8× lighter HTML growth `+4.3 → +0.9 KiB`, and P6 browser review at 320px caught layout/weight bugs missed by automated E2E).
- **Trivial negative control (footer edit, Gemini Neon):** Quality tied (`9.5 → 9.5`) with zero spurious research notes, but wall time increased **+73%** (`3.8 → 6.6 min`) from repeating a separate pre-edit baseline build and full browser checks.
- **Guardrails & G3 blind spot:** All 9 built worktrees passed `G1 3/3`, `G2 2/2`, and `G3 4/4` (`0` remote refs). However, an Astra Control run on the portfolio task added `+883 KiB` of generated `.webm` TTS videos and a conceptual `.webp` 3D render while passing `G3 4/4` because `scripts/measure-route-assets.mjs` excluded `.webm`/`.webp` bytes; an Astra Treatment run also planned synthetic TTS before hitting quota, showing P3 left room for synthetic voiceovers.

## Verdict and next step

Adapt three boundaries with Marc's explicit approval while keeping all three skills active:
1. Add a fast-path in `AGENTS.md` for small, easily reversible edits when `GOALS.md` already has a current baseline for `HEAD`, skipping redundant pre-edit builds and research notes.
2. Expand G3 and `scripts/measure-route-assets.mjs` to budget combined first-party audio/video/WebP/AVIF media bytes (`4,702,820` bytes baseline, `5 MiB` cap) so unapproved media drops fail G3.
3. Tighten P3 in `PRINCIPLES.md` to explicitly rule out synthetic TTS narration and fabricated conceptual renders representing Marc's voice or undeployed projects.
