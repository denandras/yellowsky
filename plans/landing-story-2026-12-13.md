# Landing story — from frosted pane to printed page (2026-12-13)

Requested by András in #yellowsky: the paragraph block should read far more professional and less
hobby-like, his face should be in it with the copy wrapping around it, and the glass effect in the
background "still seems too strange".

## Diagnosis (measured, not guessed)

The landing is a fixed `100lvh` hero photograph with three glass panels scrolling over it: story,
shop CTA, footer. Each panel is a `backdrop-blur` div with a black gradient tint, an inset
specular shadow and a 1px gradient border.

- A translucent panel over a photograph of a framed print has no clean colour field behind it, so
  the blur returned a grey scrim rather than glass. Text sat at `rgba(255,255,255,.85)` on it: the
  yellow inline links measured as the only real contrast, the body read as washed out.
- Three equal-width cards stacked in a 672 px column, no hierarchy, no image, no heading. The copy
  was the weakest part: "Egy jó kép beszélgetést indít – nem csupán szép", "meglesheted", "elindítottam
  a #yellowskychallenge kihívást, ami azóta is végigkíséri az utamat", "Mesterképzésem után végre
  több időm jut az alkotásra" (an apology for being busy, which no one asked for).

## Change set

1. **Glass out of the page, kept only where it works.** Everything below the hero is now one opaque
   ink ground (`#100f0e`) with a 1px yellow top rule. No `backdrop-filter` anywhere in the stacking
   context below the hero; the two header circles keep theirs because they sit over real photography.
2. **Story becomes an editorial block** — eyebrow rule + "A rajzoló" / "The artist", a statement line
   ("Vonalról vonalra, kenderpapírra." / "Line by line, on hemp paper."), then the portrait floated
   left at 200 px with the copy wrapping around it and closing under it.
3. **Portrait plate** — `public/andras-portrait.webp`, 1080×1350 from
   `~/repos/website/public/profile.jpeg` (crop 492,494 → 1436,1674, face re-centred, head in the upper
   third), hairline via `outline` so it cannot shift layout. Caption `Dénes András, Budapest`.
4. **Copy rewritten in an artist-statement register**, four short paragraphs, grounded only in claims
   the site already makes (hand-drawn line by line, shown on a real wall first, archival hemp paper,
   A4/A3, free worldwide shipping, daily drawing since 2020, #yellowskychallenge). No credentials
   invented, no "finally I have time" line. `nbsp()` helper keeps Hungarian one-letter words and
   short conjunctions off a line end.
5. **CTA is a ruled row** between two hairlines — title, small caps label, yellow arrow that travels
   6 px on hover — instead of a card with an icon tile.
6. **Footer is a footer**, not a card: trust row, brand mark, copyright, tagline, legal links. The
   legal links got a 5px hit pad (11 px uppercase text is 15 px tall; WCAG 2.2 wants 24).
7. **Removed the mobile story fade** (scroll-driven opacity + its listener). It existed to hide copy
   peeking over the photograph at the fold; on an opaque page a section edge at the fold is normal.
8. **`document.documentElement.lang` follows the language switcher.** It was pinned to `en` while the
   page rendered Hungarian, which mispronounces the page for screen readers and applies English
   hyphenation. One effect in `language-switcher.tsx`.

## Type and measure

- Statement: Outfit 600, `clamp(1.65rem, 4.4vw, 2.25rem)`, line-height 1.14, `text-wrap: balance`.
- Body: 18 px / 1.8, `rgba(255,255,255,.87)`, paras 1.5em apart, `text-wrap: pretty`.
- Column 740 px; measure beside the plate ~472 px (~50ch), full width below it ~740 px.
- Plate 200 px wide (≈27% of the column) so the float ends with ~150 px of copy still to run under it —
  that is what makes a wrap read as typesetting instead of a stray line.
- Phones: no float (a 20ch column beside a picture is a squeeze, not a wrap). Plate 58%, max 230 px,
  above the copy.

## Gates (localhost, dev server :3001)

- axe-core 4.10.2, WCAG 2.0/2.1/2.2 A+AA: **0 violations at 390 and 1440**. One `moderate` best-practice
  `region` finding (content outside a landmark) was already there and is not a WCAG A/AA failure.
- Document fit: `scrollWidth == clientWidth` at **320 / 360 / 390 / 768 / 1024 / 1440** — 0 px overflow.
- Interactive targets under 24 px: **none**.
- Widow check per paragraph via Range line rects: last lines 47 / 66 / 44 / 59 % (EN), 15 / 65 / 50 / 37 % (HU).
- `npx tsc --noEmit`: clean. `npm run build`: clean.

## Open

- The portrait is the studio musician photograph from andrasdenes.com. If he wants a drawing-desk
  portrait instead, swap the file and the crop box; the layout does not change.
- Not deployed. Push is the deploy path (Vercel project `yellowsky`, git-linked `main`).
