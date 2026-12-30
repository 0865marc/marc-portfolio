# Research — Running Astro diagnostics once in verification

- **Date:** 2026-12-30
- **Verdict:** adopt
- **Ask from:** Marc, CI latency

## Claim and check

Under P1 and P5, remove the repeated check if verification gets faster,
standalone builds still run diagnostics and the complete generated site
stays byte-identical. Preserve G1–G3 and all tests.

## Evidence

Run `/usr/bin/time -p npm run verify` on 9cb9288 and again after routing
verification through the render step. The local gate went from 18.55 to
12.42 seconds. Astro diagnostics appeared twice before and once after.
Standalone `npm run build` still ran them once. Both paths matched all
69 baseline files using `(cd dist && find . -type f -print0 | sort -z | xargs -0 sha256sum)`.
G1 stayed at 3/3, G2 at 2/2 and G3 at 4/4 with zero remote references.

Across successful CI runs 52158374623, 52159163883, 52746305712
(attempt 2), 52748231286 and 52775094037 the second check took 4.6–7.5
seconds from the build command to its diagnostics summary. This is job
time. End-to-end savings depend on whether the gate finishes last.
