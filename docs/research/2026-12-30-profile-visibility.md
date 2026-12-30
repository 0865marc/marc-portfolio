# Research — Can the profile check establish role visibility?

- **Date:** 2026-12-30
- **Verdict:** adapt
- **Ask from:** Marc, portfolio review

## Claim

If the G1 role check detects a hidden headline, hiding only that paragraph should drop G1 from 3/3 to 2/3 while G2 remains 2/2. P2 requires a clear role on the first screen. P1 limits what we can claim about it.

## Cheapest falsifying check

From the repository root after `npm run build`, run the following in Bash against the ed68aae homepage with the local profile measurement script. If the score stays at 3/3, retain the check for HTML presence and measure reader comprehension separately.

```bash
(
  set -eu
  root=$PWD
  node scripts/measure-profile.mjs
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  mkdir "$tmp/dist"
  cp dist/cv-marc-teixido.pdf "$tmp/dist/"
  sed 's/class="ds-hero-role"/hidden style="display:none" class="ds-hero-role"/' dist/index.html > "$tmp/dist/index.html"
  grep -q 'hidden style="display:none" class="ds-hero-role">Technical Product Manager' "$tmp/dist/index.html"
  cd "$tmp"
  node "$root/scripts/measure-profile.mjs"
)
```

## Evidence

G1 stayed at 3/3 and G2 stayed at 2/2. The modified paragraph still matched the role pattern. This isolates the profile script. It does not test the entire CI suite or show that the real page hides the role.

## Verdict and next step

Keep G1 as a structural check. Use the [reader pilot](../studies/reader-comprehension.md) to establish a separate baseline. No reader responses have been collected.
