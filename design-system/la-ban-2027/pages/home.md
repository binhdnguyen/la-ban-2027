# Home — Editorial override

This page overrides `../MASTER.md` where noted.

## Subject and single job

**Subject:** a Vietnamese student entering university in 2027, using verified research to choose among HUST, NEU, and FTU.

**Audience:** the student and family, reading together on laptop and mobile.

**Single job:** turn a dense research archive into one understandable decision journey: profile → options → admission reality → recommendation → roadmap → evidence limits.

## Visual direction

**Name:** *Anime field guide / decision dossier*.

Use the composition language of a premium anime art book rather than character-merch styling: cropped cel-shaded silhouettes, hard editorial frames, speed-line geometry, halftone fields, handwritten-looking annotation strokes rendered as SVG, and restrained scene transitions. The research remains the protagonist.

### Palette

- **Midnight ink** `#11131F` — primary text and dark scenes
- **Moon paper** `#F7F8F2` — default page plane
- **Mist blue** `#E9EDF7` — secondary surface
- **Electric iris** `#5B5FEF` — HUST / primary action
- **Signal rose** `#D63C76` — NEU / emphasis
- **Solar ochre** `#C47A00` — FTU / cautionary warmth
- **Field teal** `#149FA6` — supporting diagrams only, not a school identity
- **Critical** `#C93645`, **Good** `#137A4E`, **Warning** `#A35D00` — status roles; always pair with icon and text

Dark chart slots: HUST `#6B72E8`, NEU `#D55181`, FTU `#C98500` on `#11131F`.

The three-school categorical palettes pass the data-viz validator in light and dark modes with all-pairs checking. Keep their order fixed: HUST → NEU → FTU. Never recolor a school based on rank.

### Typography

- **Display:** Be Vietnam Pro, 800–900, tight tracking; oversized only for thesis lines and chapter titles.
- **Body:** Noto Sans, 400–600, 16–18px, 1.65 line height.
- **Data / labels:** IBM Plex Mono, tabular figures, uppercase sparingly.

### Geometry

Use 0–4px radii for editorial panels, 999px only for chips and compact controls. Borders are 1px hairlines or 2px structural rules. Avoid soft floating card grids and generic glassmorphism.

### Signature element

**The Decision Compass:** a large interactive radial diagram in the hero, drawn like an anime navigation HUD. Five spokes represent the family's equally weighted criteria. As the reader selects a candidate program, the compass changes shape and the adjacent dossier text updates. On reduced motion it changes instantly. A grouped-bar/table view provides precise and accessible comparison.

## Layout concept

Desktop:

```text
┌────────────────────────────────────────────────────────────────────┐
│ fixed chapter rail │ HERO THESIS + decision compass + dossier      │
├────────────────────┼───────────────────────────────────────────────┤
│ profile markers    │ asymmetric evidence panels / one insight each │
├────────────────────┼───────────────────────────────────────────────┤
│ program selector   │ comparison plot + exact table                 │
├────────────────────┼───────────────────────────────────────────────┤
│ admission zones    │ diagonal route map: Stretch → Target → Likely │
├────────────────────┼───────────────────────────────────────────────┤
│ roadmap index      │ eight-semester vertical storyboard            │
└────────────────────┴───────────────────────────────────────────────┘
```

Mobile:

```text
┌──────────────────────────────┐
│ compact sticky chapter menu  │
│ thesis                       │
│ compass / selected dossier   │
│ profile evidence cards       │
│ swipeable candidate tabs     │
│ comparison bars + table      │
│ admission zone stack         │
│ semester storyboard          │
│ caveats + sources            │
└──────────────────────────────┘
```

No page-level horizontal scrolling. Desktop-only side rails collapse into a compact sticky progress/navigation control.

## Motion

Spend motion on one orchestrated opening: chapter marks draw in, the compass resolves, and the recommendation dossier slides into alignment over 600–900ms total. Afterwards use only 180–280ms feedback and scroll reveals for major sections. Never animate every card. Avoid scroll-jacking and forced parallax. Respect `prefers-reduced-motion`.

## Data visualization forms

- Five criteria × selected programs: grouped horizontal bars for precision; the compass/radar is an overview only.
- Twelve-program decision matrix: sortable/filterable table with school identity chips and exact score labels.
- Admission probability zones: labeled lane diagram, not a probability gauge; the evidence is one historical reference, not a forecast.
- Eight-semester plan: vertical milestone storyboard with gate markers.
- Sensitivity: scenario tabs + rank-change cards; do not imply statistical uncertainty.

Every multi-series chart has direct labels or a legend, hover/focus tooltips, and an accessible table view.

## Self-critique and revision

The generated master suggested accent-pink kinetic brutalism and a horizontal-scroll journey. That could describe many culture sites and risks obscuring long-form evidence. This override keeps the high-contrast editorial energy but grounds it in this project: the exact five-criteria decision compass, verified-school identity colors, dossier annotations, and a vertical evidence narrative. It removes page-level horizontal scroll and soft rounded cards so the site reads as a specific research field guide rather than a generic dashboard.
