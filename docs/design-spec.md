# Arpit Agrawal portfolio: design spec

Date: 2026-12-02. Agreed through the visual previews in the build session. The master brief
(`claude_code_3d_portfolio_master_prompt.md`) stays the source of truth for content rules,
accessibility, performance and testing. This file records the decisions that refine it.

## Decisions

| Area | Decision |
| --- | --- |
| Theme | Light and dark, **dark by default** (changed from light on 2026-12-02 at the owner's request). A toggle in the header is stored in `localStorage`. |
| Palette | The "lime pair". Light theme "Highlighter": paper `#F6F6F1`, ink `#111214`, muted `#5A5E66`, lime `#D2FF3D` used as a highlighter behind ink text, violet `#6A5CFF` used sparingly. Dark theme "Graphite lime": `#0A0B0D`, ink `#E8E6E1`, muted `#8A8F97`, lime `#C6F432`, violet `#8B7CFF`. |
| Type | Bricolage Grotesque for display, Geist for body, Geist Mono for labels and data. All loaded with `next/font`. |
| Hero | Editorial layout: a large headline on the left; on the right, an emblem: a modest faceted core on a lime disc, with orbit rings passing in front of and behind it. (Revised 2026-12-02: the original large core and its callouts were "too big"; a cut-out photo was tried in their place and then removed at the owner's request.) |
| About | The particle cloud forms Arpit's stipple portrait (option B), giving the photo a second, generative appearance. |
| 3D scope | A full scroll journey on one fixed, shared canvas. The core and its particle cloud reshape themselves section by section. |
| Achievements object | A particle morph: the particles form a ball (Roll Ball), a cube (speedcubing), a star (military school) and a paper plane (travelling). |
| Chess | **Removed on request**, both the visuals and the text. |
| Résumé | `Resume_updated.pdf` is the source of truth. It is served at `/documents/arpit-agrawal-resume.pdf`. |

## Scroll journey (desktop; on mobile the forms are smaller, dimmer and centred)

| Section | Particle form | Core |
| --- | --- | --- |
| Hero | Quiet halo around the emblem (none in front of the core) | Modest, centred on the lime disc, rings visible |
| About | Stipple portrait of Arpit (edge-weighted) | Hidden |
| Experience | Vertical helix (career path) | Fades |
| Work | One form per project, chosen by the active card: gear and evidence grid (PartProof), stacked source cards (Sanad), woven torus knot (Kosa Ki Kala) | Hidden |
| Toolkit | Six-cluster constellation; the selected cluster brightens | Hidden |
| Education | Three stacked rings (three qualifications) | Hidden |
| Beyond code | Ball, cube, star or paper plane, chosen by the selected item | Hidden |
| Contact | Condenses to a dense point | Visible and small |

## Content sources

- Public links come from the résumé PDF's own hyperlinks: LinkedIn `linkedin.com/in/arpit-agrawal-ai`,
  GitHub `github.com/ArpitAgrawal001`, and the repositories for Kosa Ki Kala (Arpit's own), PartProof
  (team repo) and Sanad (team repo).
- Certificate credential URLs come from the résumé.
- The phone number is never shown on the site. Note: the downloadable résumé PDF does contain it.
- Unconfirmed history stays in `needsConfirmation` in `src/data/portfolio.ts` and is never rendered.

## Fallbacks

- No WebGL, or the WebGL context is lost: the static emblem poster in the hero. All content still renders.
- Reduced motion (operating-system setting or the header toggle): no auto-rotation and no
  interpolation. Forms switch instantly and the scene renders on demand.
- Mobile: 3,600 particles, DPR capped at 1.25. Hero, About, Toolkit and Beyond code use DOM stages that the 3D attaches to.
