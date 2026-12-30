# Research — Shortening the PR verification path

- **Date:** 2026-12-30
- **Verdict:** adapt
- **Ask from:** Marc, CI latency

## Claim and decision rule

Aim to halve elapsed PR time, ideally quarter it. Keep the G1–G3 gate,
all existing browser assertions, local image smoke and main-only publication.
Under P1, separate projections from measured runs. Under P5, try parallel
jobs on the existing service before adding a vendor.

## Evidence

For successful PR attempts in the 30 days ending at 15:01 UTC, subtract
`run_started_at` from `updated_at` on GitHub Actions workflow runs
52158374623, 52746305712 (attempt 2) and 52775094037. Elapsed times were
285, 304 and 231 seconds. The median was 285 seconds. The last run spent
35 seconds installing browsers, 79 testing them and 79 on subsequent
image smoke. Smoke consumes no output from those jobs.

On 9cb9288 after `npm run verify`, `CI=true npx playwright test --reporter=json`
took 82.6 seconds with 56 passes and 214 runtime skips. Selecting the
same cases at collection and adding navigation in four previously empty
projects took 82.0 seconds with full parallelism. Filtering alone fell short.

Splitting the route loops by URL kept the 320/390/1440 sweep, both axe
passes on all seven routes, and native responsive viewports. The longest
test fell from 34.1 to 14.7 seconds locally. With `--fully-parallel`, all
90 passed across ten projects in 79.1 seconds. Compare the sorted test
lists as described in [the CI contract](../../ops/ci-candidates.md#parallel-verification).
One mobile transition check failed twice in eight repetitions with four
workers and passed ten of ten with two. Reproduce with
`npx playwright test --project=chromium-mobile-320 --grep='project navigation completes' --repeat-each=10 --fully-parallel --workers=2`.
The [first hosted run](https://github.com/0865marc/marc-portfolio/actions/runs/52778601216)
still saw a desktop transition fail with two workers. With one worker a
local stress test also caught a click that never left the initial fragment.
Wait for the existing fragment focus handler before clicking. Keep the
transition, visibility and focus assertions. After this change,
`CI=true npx playwright test --grep='project navigation completes' --repeat-each=3 --fully-parallel --workers=1`
passed all 12 cases locally. This sample cannot rule out intermittent failures.
Firefox and WebKit both passed locally as the image's browser user. Use
that account to match the owner of the runner-mounted home directory.

## Verdict and follow-up

Use eight Chromium shards with one worker each, plus a pinned Firefox/WebKit
image. Follow [T3 Code's independent jobs and final check](https://github.com/pingdotgg/t3code/blob/02d23d4eb8e54ce45567d7b1c6b4cd598523bf2c/.github/workflows/ci.yml).
Require success from every dependency, including smoke. Recheck elapsed
time, summed runner time and failures on the next three PRs.

[Blacksmith](https://docs.blacksmith.sh/introduction/quickstart) and
[Depot](https://depot.dev/docs/github-actions/overview) require an organization
for GitHub Actions runners. This repository belongs to an individual.
Depot CI supports personal repositories but would involve switching services.
Keep [standard GitHub runners](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
at zero compute cost for this public repository.
