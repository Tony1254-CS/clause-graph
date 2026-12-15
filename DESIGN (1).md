# DESIGN.md: AI home rental and roommate matching

## 1. Design intent
Calm coastal editorial. Flat pastel blocks, deep navy ink, a soft heavy serif against a clean sans, and a tilted stack of listing cards as the one memorable element. Airy, friendly, trustworthy. Match the reference screenshot; do not add decoration it does not have.

## 2. Color tokens
```css
:root {
  --sky: #BDE1F5;      /* header band */
  --cream: #FDF8EC;    /* page background */
  --navy: #082738;     /* text, nav pill, circular buttons */
  --sand: #F4E5C3;     /* card 1 */
  --mint: #C7E3DE;     /* card 2 */
  --mist: #C4E0EB;     /* card 3 */
  --field: #EEEBE5;    /* search field */
  --line: #DEDBD1;     /* borders, dividers */
}
```
- Ratio 60-30-10: cream 60, pastels 30, navy 10.
- No gradients. No pure black or pure white.
- Text is always `--navy`, except on navy surfaces, where it is `--cream`.

## 3. Typography
| Role | Font | Size / line height | Weight |
|---|---|---|---|
| Hero, plain lines | Inter | 48 / 56 | 400 |
| Hero, emphasis line | Young Serif | 48 / 64 | 400 |
| Card title | Young Serif | 24 / 24 | 400 |
| Stat number | Inter | 32 / 40 | 500 |
| Body | Inter | 16 / 24 | 400 |
| Nav, meta, placeholder | Inter | 16 / 24 (meta may be 14) | 400–500 |

Both fonts are on Google Fonts and are the closest match to the reference. Young Serif is the only display font. Use sentence or title case, never all caps.

Hero copy, three lines:
1. Find Your Stay (Inter)
2. **Match With the Right** (Young Serif)
3. Roommate. (Inter)

Subtext (max width 344px): "AI-powered home rental and shared-room matching for modern travelers."

## 4. Spacing, shape, depth
- Spacing: multiples of 8 only (8, 16, 24, 32, 48, 64, 80, 96).
- Radius: cards 32, stats box 24, pills and buttons 999.
- Borders: 1px `--line` on the stats box only.
- No shadows. Depth comes from overlap and rotation.

## 5. Layout (desktop, 1280px frame)
```
┌──────────────────── sky band, 192px ─────────────────────┐
│ logo           [ Home Explore Blog Contact ]      (○)(○) │
├──────────────────── cream ───────────────────────────────┤
│                                          ╱ sand card ╲   │
│ Find Your Stay                     ╱ mint card ╲         │
│ Match With the Right                     ┌ mist card ┐   │
│ Roommate.                                │  building │   │
│ subtext                                  │   photo   │   │
│ (search........)                         └───────────┘   │
│ [ 100% | 4.89★ | 120 ]                                   │
└──────────────────────────────────────────────────────────┘
```
- Side margin 80px. Left column about 45%, right column about 45%, left aligned.
- The card stack crosses the line between sky and cream. This overlap is essential.

## 6. Components
**Nav pill**: centered, navy, height 48, padding 0 32, link gap 16, cream text.

**Logo**: simple navy building icon, 32px, top left.

**Icon buttons**: two 48px cream circles (chat, profile), navy line icons, gap 8.

**Search field**: 336×56, `--field`, fully round. A 40px navy circle with a cream search icon sits inside on the left (8px inset). Placeholder: "Search homes or roommates..."

**Stats box**: 408×80, transparent, 1px border, three equal columns with vertical dividers.
- 100% / Reply Rate
- 4.89 / five navy stars
- 120 / Reviews

**Listing card**: 344×448, radius 32, padding 16. Title, price and city at top left. A 72px navy circle with an up-right arrow at top right. Building photo anchored to the bottom center.

| Order | Color | Rotation | Title | Price | City |
|---|---|---|---|---|---|
| Back | sand | 15° | Oceanview Studio Manhattan Beach | $165/night | Los Angeles, CA |
| Middle | mint | -12° | Cozy Loft — Downtown Malibu | $102/night | Malibu, CA |
| Front | mist | 0° | Modern Seaside Apartment | $139/night | Santa Monica, CA |

## 7. Imagery
Real photos of apartment buildings with palm trees, background removed (transparent PNG/WebP), toned to a cool blue monochrome. No illustrations or 3D renders. Use licensed or free-stock photos.

## 8. Motion
One orchestrated page load, then motion only in response to the user.

| What | Motion | Timing |
|---|---|---|
| Card stack on load | Starts as one straight pile, then fans out to its angles | 800ms, 80ms stagger, `cubic-bezier(.2,.8,.2,1)` |
| Hero lines on load | Rise 16px and fade in | 560ms, 80ms stagger |
| Stats | Count up once | 960ms |
| Card hover or focus | Lift 16px, straighten to 0°, come to front | 320ms |
| Card click | Card moves to front of the stack | 480ms |
| Arrow button hover | Arrow rotates 45° | 240ms |
| Scroll | Stack fans slightly wider, photo moves slower than the card | Scroll-linked |

With `prefers-reduced-motion`, show the final state and remove movement.

## 9. Responsive
- **1024px and up**: two columns as above.
- **640–1023px**: single column, card stack below the stats, centered.
- **Below 640px**: nav becomes a menu button; hero 40/48; search and stats full width; cards 264×344 with rotations of 8°, -6°, 0°. No horizontal scroll.

## 10. Accessibility
- Visible 2px navy focus ring on every control (cream on navy surfaces).
- Touch targets at least 48px.
- Alt text on photos; aria-labels on icon-only buttons.
- Cards are real links and work from the keyboard.

## 11. Extending to other sections
Reuse the same tokens: alternate cream and one pastel block per section, Young Serif for headings, Inter for everything else, navy circle arrow as the main action. Suggested order: hero, featured stays, how roommate matching works, reviews, navy footer.

## 12. Do and don't
**Do:** keep large empty space, keep colors flat, keep the overlap and tilt.

**Don't:** use gradients, shadows, glassmorphism, extra accent colors, a second display font, or fade-in effects on every section.

## 13. Build prompt
> Build a responsive landing page that follows this DESIGN.md exactly and matches the attached screenshot. Define all colors, type and spacing as CSS variables. Build the hero first, compare it with the screenshot, then add the motion in section 8.
