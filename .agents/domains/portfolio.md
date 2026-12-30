# Portfolio landing domain

## Purpose

The landing page at `https://mteixido.dev/` is Marc Teixidó Rosauro's Spanish professional portfolio. It presents his authorized public profile as a Technical Product Manager at `Taurus Research & Development`, highlights product, multicloud infrastructure and applied AI capabilities, showcases personal software products (`Ainkii` and `ButiPunt`) with explicit availability distinctions, documents his practical AI method and independent personal setup (`/ia/`), links to his interactive GenAI & LLM notebook and labs (`/genai/`, with 301 redirects from `/aprendizaje/`), provides a downloadable single-page ATS CV (`/cv-marc-teixido.pdf`), documents technical craft and AI asset integration (`/colophon/`), exposes structured agent context (`/llms.txt`), and provides direct contact (email, LinkedIn, CV PDF).

## Source map

- Landing composition: [`src/pages/index.astro`](../../src/pages/index.astro)
- Header, footer and command palette: [`src/components/SiteHeader.astro`](../../src/components/SiteHeader.astro), [`src/components/SiteFooter.astro`](../../src/components/SiteFooter.astro), [`src/components/CommandPalette.astro`](../../src/components/CommandPalette.astro)
- Hero and 3D avatar specimen slot: [`src/components/HeroSection.astro`](../../src/components/HeroSection.astro), [`src/components/AvatarStage.astro`](../../src/components/AvatarStage.astro)
- Profile, interactive bridge and experience ledger: [`src/components/AboutSection.astro`](../../src/components/AboutSection.astro)
- Projects and motion demo players: [`src/components/ProjectsSection.astro`](../../src/components/ProjectsSection.astro), [`src/components/ProjectMotionCard.astro`](../../src/components/ProjectMotionCard.astro), [`src/components/ProjectShowcasePlayer.astro`](../../src/components/ProjectShowcasePlayer.astro)
- Education and IBM/Coursera link: [`src/components/FormationSection.astro`](../../src/components/FormationSection.astro)
- Typed profile source and accuracy policy: [`src/data/portfolio.ts`](../../src/data/portfolio.ts)
- Typed AI method and `/ia/` route: [`src/data/aiPractice.ts`](../../src/data/aiPractice.ts), [`src/pages/ia.astro`](../../src/pages/ia.astro)
- Agent-readable profile and technical colophon: [`src/pages/llms.txt.ts`](../../src/pages/llms.txt.ts), [`src/pages/colophon.astro`](../../src/pages/colophon.astro)

## Stable product contracts

- Public identity location is `Balaguer, Lleida`; current employer is `Taurus Research & Development`; previous public stage is `MCSystems`.
- Hero heading ID is `hero-title`; contact footer remains labelled by `contact-title`; primary landing sections expose `#about`, `#projects`, `#formacion` and `#contact`.
- `Ainkii` remains «En desarrollo» (public presentation/demo, internal app not yet open); `ButiPunt` remains «Disponible» (no login, browser local storage).
- Private employer internals and retired blog/CMS/roadmap routes remain absent from all emitted public output.

## Visual and accessibility rules

Use the **Datasheet Industrial** system defined in [DESIGN.md](../DESIGN.md): warm matte paper `#F3F2EE` with dark ink `#141414`, high-contrast `#141414` dark bands with `#F3F2EE` ink, scarce `#FF5A1F` signal accent (`#9A3412` on paper and `#FF8559` on dark for small text), local Kanit + system monospace, 44 px minimum controls, visible focus, reduced-motion pause behavior, and zero horizontal overflow from 320 px.
