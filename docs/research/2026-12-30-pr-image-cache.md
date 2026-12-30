# Research — Exporting Docker layers on pull requests

- **Date:** 2026-12-30
- **Verdict:** adopt
- **Ask from:** Marc, CI latency

## Claim and check

Under P1 and P5, count only measured export time and keep the current builder.
Skip PR uploads if the median export takes over five seconds and main can
still reuse its own layers. Preserve the full G1–G3 gate, smoke test and
candidate digest checks.

## Evidence

In the three successful PR attempts in the 30 days ending at 15:01 UTC,
sum BuildKit's cache preparation and sending durations in the local image
step. Runs 52158374623, 52746305712 (attempt 2) and 52775094037 spent
46.2, 6.6 and 28.3 seconds respectively. All ran smoke before reporting
success. These are isolated costs, not guaranteed end-to-end savings.

[GitHub cache scope](https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching#restrictions-for-accessing-a-cache)
limits reuse of a PR export to its merge ref. Keep imports on every run
and both exports on main. A repeat run on a PR with a changed lockfile
may reinstall packages. Check the image step on such reruns at release.
