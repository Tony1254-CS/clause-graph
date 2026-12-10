# DESIGN.md — Playful Bold Website Kit

A design system for landing pages in the "Brio / Pampel" style: loud condensed headlines, flat pastel color blocks, cartoon illustrations, tilted stickers, and lots of motion. Use this file as the single source of truth when generating or editing UI.

---

## 1. Design Principles

1. **Loud but organized.** Huge uppercase headlines, but every section sits on a strict grid.
2. **Flat color blocks.** One solid background color per section. **No gradients, no glassmorphism.**
3. **Stickers everywhere.** Small tilted tags (rotated -6° to +6°) add personality to every section.
4. **Illustrated, not stocky.** Cartoon mascots, avatars and icons + real food/product photography. No generic stock people.
5. **Always in motion.** Every section has an entrance animation and every interactive element has a hover/press state.
6. **Rounded and friendly.** Large radii, soft borders, pill buttons.

---

## 2. Color Tokens

Follow the **60-30-10 rule** in every section: 60% base background, 30% secondary surface, 10% accent.

```css
:root {
  /* Base */
  --cream:        #FBF6E6;   /* default page / section background */
  --white:        #FFFFFF;   /* cards on colored sections */
  --ink:          #111111;   /* text, outlines, primary buttons */

  /* Brand */
  --green-deep:   #0B7A4B;   /* hero, footer, featured pricing card */
  --green-mint:   #8FE3B8;   /* wholesale card, success, avatar bg */

  /* Pastels (section + card backgrounds) */
  --pink:         #FFD1E3;   /* testimonials, standards list */
  --yellow:       #FFF08A;   /* highlight cards, "new" stickers */
  --blue:         #7EC8F5;   /* process cards, avatar bg */
  --purple:       #D9B8F5;   /* process cards, avatar bg */

  /* Accent */
  --red:          #D9391E;   /* sticker tags, small emphasis only */

  /* Text */
  --text:         #111111;
  --text-muted:   #4A4A4A;
  --text-on-dark: #FFFFFF;
}
```

**Usage rules**
- A section uses one big background (`--cream`, `--pink` or `--green-deep`), cards in a second color, and accent in `--red` / `--yellow`.
- Never place two saturated pastels side by side in the same card row without a white or cream gap between them.
- Text on `--green-deep` is always `--text-on-dark`. Text on pastels is always `--ink`.
- Contrast must stay at WCAG AA or better (4.5:1 for body text).

### Optional alternate themes
Swap the palette, keep everything else.
- **Light calm:** `#ead7c3`, `#fbf6ef`, `#dce0d9`
- **Dark teal:** `#006d77`, `#83c5be`, `#edf6f9`

---

## 3. Typography

Only **one display font** plus one body font.

| Role | Font | Fallback | Notes |
|---|---|---|---|
| Display | **Anton** (or Bebas Neue / Archivo Narrow 800) | `Impact, sans-serif` | Uppercase, tight leading |
| Body / UI | **Inter** | `system-ui, sans-serif` | Weights 400, 500, 600 |

```css
--font-display: "Anton", Impact, sans-serif;
--font-body:    "Inter", system-ui, sans-serif;
```

**Type scale**

| Token | Size | Line height | Use |
|---|---|---|---|
| `display-xl` | clamp(56px, 9vw, 128px) | 0.95 | Hero headline |
| `display-lg` | clamp(40px, 6vw, 72px) | 1.0 | Section headings |
| `display-md` | 32px | 1.05 | Card titles, pricing numbers |
| `body-lg` | 18px | 1.6 | Intro paragraphs |
| `body` | 16px | 1.6 | Default text |
| `label` | 12px, uppercase, 0.08em tracking | 1.2 | Eyebrows, sticker text, card meta |

Rules: headlines uppercase; body text 16–18px; max line length 60–70 characters; quotes in testimonials use display font in sentence-uppercase.

---

## 4. Spacing, Radius, Elevation

**8-point spacing.** Every gap, margin and padding is a multiple of 8.

```css
--space-1: 8px;   --space-2: 16px;  --space-3: 24px;  --space-4: 32px;
--space-5: 40px;  --space-6: 48px;  --space-8: 64px;  --space-10: 80px;
--space-12: 96px; --space-16: 128px;
```

- Section vertical padding: `96px` desktop, `64px` mobile.
- Container: max-width `1200px`, side padding `24px` (mobile) / `40px` (desktop).
- Grid: 12 columns, `24px` gutter. Cards: 4-up desktop, 2-up tablet, 1-up mobile.

**Radius**
- Cards: `24px`
- Section "tab" corners (rounded bottom of hero etc.): `32px`
- Buttons / tags: `999px` (pill)
- Avatars: `50%`

**Elevation**: flat by default. Use a 2px `--ink` outline OR a hard offset shadow `4px 4px 0 var(--ink)` on hover. No blurred shadows.

---

## 5. Core Components

### 5.1 Button
- **Primary:** `--ink` background, white text, pill, 16px/24px padding (`8px 24px` min), arrow icon `→` on the right.
- **Secondary:** white background, 2px `--ink` border.
- **On green:** white background, `--ink` text.
- States: hover = lift `translateY(-2px)` + hard shadow; active = `translateY(0)` no shadow; focus = 3px offset outline in `--ink`.

### 5.2 Sticker tag
Small rotated label used to decorate headings and cards.
- Background `--red`, `--yellow`, `--green-mint` or `--blue`; text 10–12px uppercase bold.
- Rotation between `-8deg` and `8deg`, slight rough/torn edge allowed via SVG mask.
- Position absolute next to the section heading or card corner.
- Motion: idle wobble (±2deg, 3s ease-in-out infinite), pop-in with overshoot on scroll.

### 5.3 Card
- Radius `24px`, padding `24px`, solid pastel background, optional 2px `--ink` border.
- Contains: label, display title, short body, illustration anchored bottom-right.

### 5.4 Pill nav
Floating white pill at the top of the hero: logo left, links center, primary pill button right. Sticky on scroll with a subtle shrink.

### 5.5 Avatar tile
Square card in pastel color, circular illustration, name in display font, role in `label` style underneath.

### 5.6 Accordion row
Cream rounded row, uppercase question, `+` / `×` icon that rotates 45° on open. Answer expands with height animation.

---

## 6. Section Library

Each section is a self-contained block. Combine in any order, but always start with Hero and end with Poster footer.

| # | Section | Background | Layout | Key elements |
|---|---|---|---|---|
| 1 | **Hero** | `--green-deep` | Pill nav on top, giant left-aligned headline, mascot illustration inline with the text, rotating badge | Headline `display-xl` white, 2–3 stickers, small CTA, sub-copy bottom-right |
| 2 | **Process cards** | `--cream` | Heading left, 4 staggered cards in a zig-zag layout | Cards in pink / yellow / blue / purple, each with icon illustration; a curved pink ribbon line behind cards |
| 3 | **Seasonal showcase** | `--cream` | 2–3 large photo cards | Real photo with caption row (name left, batch number right), blue/pink frame |
| 4 | **Flavor crew (team)** | `--cream` | 4×2 avatar grid | Pastel avatar tiles, name + role |
| 5 | **Dinner notes (testimonials)** | `--pink` | 2×2 white quote cards | Big uppercase quote, avatar + name + role at the bottom |
| 6 | **Pricing tiers** | `--cream` | 3 cards + monthly/seasonal toggle | Middle card `--green-deep` (featured) with "most loved" sticker; checklist; price in `display-md` |
| 7 | **FAQ accordion** | `--cream` | Centered narrow column (max 720px) | First item open by default, sticker beside heading |
| 8 | **Sticker CTA** | white/cream | Centered headline with scattered stickers around | One pill button, stickers floating and drifting |
| 9 | **Poster footer** | `--green-deep` | 3 link columns on top, giant wordmark across the bottom | Wordmark in display font spanning full width, rotating badge, email sticker |
| 10 | **Contact desk** | `--cream` | Left: headline + contact details table; right: form card | Form fields with bottom-border only, pill submit button |
| 11 | **Founders letter** | `--cream` | Left text column, right framed photo with pink border | Signature names, "chapters" index strip underneath |
| 12 | **Standards list** | `--pink` | Left heading + photo, right numbered list 01–04 | Each item: number, title, body, one-line "Proof:" note with a left rule |

---

## 7. Imagery & Illustration

- **Photography:** real, warm, close-up product/food shots with natural light. Frame inside a rounded card with a 2px solid border. Use real video (muted, looped, 6–10s) for the hero or showcase where possible.
- **Illustrations:** flat vector, thick consistent outlines, limited palette from the tokens, characters with simple geometric faces. One illustrator style across the whole site.
- **Icons:** outline, 2px stroke, rounded caps. Use inside process cards at 64–96px.
- Always include `alt` text and `width/height` to prevent layout shift; lazy-load below the fold.

---

## 8. Motion (required)

Motion is part of the identity. Every page must feel alive but never block reading.

**Global tokens**
```css
--ease-out:    cubic-bezier(0.22, 1, 0.36, 1);
--ease-pop:    cubic-bezier(0.34, 1.56, 0.64, 1); /* overshoot for stickers */
--dur-fast:    150ms;
--dur-base:    300ms;
--dur-slow:    700ms;
```

| Element | Motion |
|---|---|
| Hero headline | Line-by-line mask reveal (translateY 100% → 0), 700ms, 80ms stagger |
| Hero mascot | Gentle float (translateY ±8px, 4s loop) + slow rotate on the badge (20s linear) |
| Sticker tags | Pop-in with `--ease-pop`, then idle wobble |
| Section headings | Fade + rise 24px on scroll into view |
| Cards | Staggered reveal (80ms delay each), hover lift -4px + hard shadow |
| Process cards | Parallax drift: odd/even cards move at slightly different scroll speeds |
| Seasonal photos | Slow zoom 1.0 → 1.06 on hover, clip-path reveal on enter |
| Avatar tiles | Hover: avatar bounces and tile rotates 2deg |
| Pricing toggle | Sliding pill indicator; prices count-roll between values |
| FAQ | Height animation 300ms, `+` rotates 45° |
| Sticker CTA | Stickers drift on a slow loop and react to cursor (small parallax) |
| Poster footer | Giant wordmark scrubs in horizontally on scroll |
| Buttons | Hover lift, arrow slides 4px right |

**Implementation:** use CSS transitions + `IntersectionObserver` for simple reveals; GSAP + ScrollTrigger (or Framer Motion) for scroll-scrubbed and staggered sequences.

**Accessibility:** wrap non-essential motion in `@media (prefers-reduced-motion: no-preference)`; with reduced motion, keep simple fades only. Never animate more than 2 things competing for attention at once in the viewport.

---

## 9. Responsive Rules

| Breakpoint | Width | Behavior |
|---|---|---|
| Mobile | < 640px | Single column, headline `display-xl` ≈ 56px, nav collapses to hamburger, stickers scale to 80% |
| Tablet | 640–1024px | 2-column grids, pricing cards stack with featured card first |
| Desktop | > 1024px | Full 12-col layout, 4-up grids |

- Minimum touch target: 48×48px.
- Pricing cards stack vertically on mobile; the featured card keeps its green background.
- Stickers must never overlap body text on small screens; reposition to a corner.

---

## 10. Accessibility Checklist

- [ ] Body text contrast ≥ 4.5:1, large text ≥ 3:1
- [ ] Visible focus outline on all interactive elements
- [ ] Accordion uses `button` with `aria-expanded` and `aria-controls`
- [ ] Decorative stickers have `aria-hidden="true"`
- [ ] Semantic heading order (one `h1` in hero)
- [ ] Forms have labels, error text, and keyboard submit
- [ ] `prefers-reduced-motion` respected

---

## 11. Do / Don't

**Do**
- Use big uppercase display headlines and plenty of whitespace around them
- Keep one background color per section
- Add one sticker per section, minimum
- Keep copy short, warm, a little witty

**Don't**
- Use gradients, blurred shadows, or glass effects
- Mix more than 3 pastel colors in one section
- Use a second display font
- Use generic stock photos of people in suits

---

## 12. Reusable Prompt (paste into an AI builder)

> Build a responsive landing page following DESIGN.md. Playful, bold, neo-brutalist-friendly style: Anton display headlines in uppercase, Inter body, flat pastel color blocks (cream, pink, yellow, blue, purple, deep green), no gradients, 8-pt spacing, 60-30-10 color rule. Sections in order: Hero (green, pill nav, mascot, stickers), Process cards, Seasonal showcase, Team avatar grid, Testimonials, Pricing tiers with toggle, FAQ accordion, Sticker CTA, Contact desk, Founders letter, Standards list, Poster footer. Add motion everywhere: masked headline reveals, floating mascot, popping and wobbling stickers, staggered card reveals, parallax, hover lifts, scroll-scrubbed footer wordmark. Respect prefers-reduced-motion. Use real images/video where possible.
