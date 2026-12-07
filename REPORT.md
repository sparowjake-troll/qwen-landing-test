# GetMax Revenue Agents landing page — build report

Date: 7 Dec 2026. Static files only, no build step, no npm, no CDN links.

## Files made

| File | Role |
|---|---|
| `site/index.html` | Full page, semantic HTML, one `h1`, one visible `h2` per section |
| `site/styles.css` | All styling. Every color is a CSS variable in `:root`. Mobile first, fluid `clamp()` type |
| `site/app.js` | Mobile nav toggle, scroll reveal, Three.js hero scene with fallbacks |
| `site/vendor/three.module.min.js` | Pre-existing Three.js r170 module (not written by this job; version constant `"170"` and MIT header seen in the file) |
| `site/REPORT.md` | This file |

## What each section has

1. **Sticky nav** — wordmark "GetMax", 4 links (Product, How it works, Security, Contact), "Book a demo" button. On phones the links collapse behind a "Menu" button only when JS runs (`html.js` gate); without JS the links stay visible.
2. **Hero** — `h1` "Denied claims, worked for you." (5 words), one-sentence subtitle, two buttons ("Book a demo" → `#contact`, "See how it works" → `#how-it-works`). Next to it a Three.js scene: 26 glowing cubes on a slowly rotating ring drifting into a central violet sphere (the agent), soft violet + teal point lights, fog matched to the page background. The canvas resizes via `ResizeObserver` (window `resize` fallback), pauses on `visibilitychange` and when scrolled out of view, and is hidden in favour of the CSS gradient when WebGL is missing, the module fails to load, or `prefers-reduced-motion` is set (also handled if the preference changes live).
3. **Logo strip** — `h2` "Works with your EHR and clearinghouse", 5 grey pill placeholders: `[EHR]`, `[Clearinghouse]`, `[Payer portal]`, `[RCM partner]`, `[Billing software]`. No real company names.
4. **Bento grid** — 6 feature cards (find denials, sort by cause, fix ladder call → corrected claim → appeal last, proof trail, payer history check, weekly report). Each card: hand-drawn inline SVG icon, `h3` title, one line. 2+3 layout on desktop, single column on phones.
5. **How it works** — 3 numbered steps with thin connector lines (vertical between circles on phones, horizontal on ≥860px).
6. **Terminal card** — dark card labelled "Example, made up data" with a fake agent log. Claim IDs use the `SIM-` prefix; CARC codes shown are CO-97 (bundled) and CO-16 (missing info) with their standard meanings.
7. **Stats row** — 3 numbers (380, 9, 1), each with a teal "sample" chip, plus a subtitle saying every figure is a placeholder, not a real result.
8. **Security** — HIPAA and SOC 2 text badges, one paragraph stating GetMax adheres to HIPAA and SOC 2, least-privilege access, audit log, sample data in demos. Side card with 4 plain bullets.
9. **CTA band + footer** — violet CTA band with `h2` and "Book a demo" button; footer has `h2` "Contact" with `[email]` and `[phone]` placeholders, a footer nav, and a line noting this is a demo site with sample numbers.

## Style compliance (checked against the files)

- Backgrounds `#ffffff` / `#f6f5ff`, text `#0f1115`, brand `#5932ea`, accent `#14b8a6`; system sans-serif stack; no serif, no dark neon.
- 16px card radius, subtle borders and shadows; all colors as CSS variables (grep confirmed no hex/rgba literals outside `:root`).
- Tap targets: buttons 48px min, nav links / pills / badges 44px min. No form inputs exist on the page, so the 16px input rule had nothing to apply to.
- `:focus-visible` rings everywhere (lighter ring color inside the dark terminal card).
- `prefers-reduced-motion`: smooth scroll off, transitions neutralised, reveal states forced visible, 3D scene replaced by the static gradient.
- Scroll reveal is JS-gated: hidden states only apply when `app.js` adds `.reveal-on` to `<html>`. If JS fails, everything stays visible.

## Verification actually performed

This session had **no shell tool**, so no commands could be run here. What was verified, by reading and grepping the files (main session plus one verification sub-agent, which also had no shell):

- PASS: exactly 1 `h1` and 8 visible `h2` (one per section).
- PASS: all 6 anchor targets (`#top`, `#main`, `#product`, `#how-it-works`, `#security`, `#contact`) exist.
- PASS: local references only — `styles.css`, `app.js`, `./vendor/three.module.min.js` all exist on disk; zero `http(s)` tags in the HTML; the vendor bundle's export list uses the standard `as Name` form (official r170 build).
- PASS: every `var(--X)` in the CSS resolves to a `:root` definition; no stray color literals outside `:root`; CSS braces balanced (140/140 before the last two edits, which were block-for-block balanced replacements).
- PASS: `[email]` / `[phone]` placeholders present; "Example, made up data" label present; 3 "sample" chips in stats; all 5 logo pills bracketed; no banned hype words; no em dashes in the HTML copy; no `flex-basis` or `flex:` shorthand anywhere (phone-gap rule).
- Fixed during review: the "How it works" connector line was originally anchored below the number circles; replaced with per-step `::after` connectors aligned to circle centres.

## Not verified (honest gaps)

- **No `node --check` on `app.js`** and **no HTTP serve test** — no shell exists in this session. The deploy script (`run_landing.sh`) does its own HTTP 200 check after pushing, which will catch a missing file but not a JS syntax error.
- **No browser render check at 390px / 1440px.** Layout was reasoned through in the CSS only: at 390px everything is single-column with the menu collapsed; at 1440px the container caps at 1120px with the two-column hero, 2+3 bento, and horizontal steps.
- **The 3D scene has never been seen running.** Light intensities (violet 60, teal 26, ambient 0.75, physical falloff) were chosen for the r155+ lighting model; the emissive materials carry the glow, so the scene should read even if the lights are off, but exact brightness is unconfirmed.

## Unsure about

- Whether CO-97/CO-16 descriptions match the payer wording your team uses; the codes and meanings are the standard ones I know, and the card is labelled as made-up anyway.
- Font-weight values like 750/650/550: valid CSS, but system fonts may snap to the nearest available weight.
- The bento breakpoint (720px) and hero breakpoint (920px) are judgement calls, not tested against real devices.