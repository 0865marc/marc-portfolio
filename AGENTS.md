# Repository guidance for agents

This file is the conventional entry point for automated contributors working in this repository.

## Required context

1. Read `.agents/context/project.md` and `.agents/context/architecture.md` before changing application code.
2. Read the relevant `.agents/domains/*.md` file; read `.agents/DESIGN.md` before visual changes.
3. Treat application source as authoritative when it conflicts with curated knowledge, then record a bounded knowledge delta.

## Release boundary

- Implementation and release are separate concerns. Close an independently verified implementation without waiting for deployment authority; a later release process references its result and exact commit.
- Never infer commit, push, or deployment permission from a role label or repository file. A merge to `main` verifies and publishes a GHCR candidate; it never deploys production. Production promotion is a separate private operation bound to an explicitly approved image digest.

## Verification

Run `npm run verify` for the complete repository gate. It includes application, operations, and `.agents` validation and tests.

## Incremental maintenance

- Before proposing changes, read [PRINCIPLES.md](PRINCIPLES.md) and [GOALS.md](GOALS.md), identify the relevant IDs, and measure the affected baseline before changing behavior. For small, easily reversible edits where [GOALS.md](GOALS.md) already has a current baseline for `HEAD`, skip a separate pre-edit build and verify directly after editing.
- For an uncertain or hard-to-reverse proposal, use `empirical-research` and record the smallest useful test, evidence and verdict in `docs/research/` using existing approved IDs. Skip research notes for routine, easily reversible edits. Without approved IDs, report observations only. Keep private conversations and logs out of the repository.
- For user-facing changes, apply P6. Check the affected reading or interaction path and report what you observed separately from automated checks. Distinguish your own review from feedback by actual readers.
- At handoff, compare the affected metrics and guardrails. Record durable findings once, following `.agents/tasks/README.md`. Propose changes to principles or project goals for Marc's explicit approval. Log subsystem adjustments within approved goals and review stale measurements at release time.
