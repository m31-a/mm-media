# Story template — style v2 (from 6 Dec 2026)

Same look as the reels from #8 onwards and the new covers: beige → light brown gradient, frosted-glass panels, navy / orange / blue, Manrope, 3D icons, new profile photo. Reference: `reference-story.png` and `reference-story.mp4`.

- Render: `node tools/story/render.mjs <spec.json> <out-basename> 1` → 1080×1920 .mp4 (10 s, music from `story-audio-10s.m4a`) + .png. Everything builds up in the first ~5 s, then the finished frame holds to 10 s with the icons still floating. Scale 2 gives 4K but is slower.
- The spec format is unchanged, with two optional additions:
  - `tiles[i].icon` — icon path from `icons/INDEX.md` without `.png`, e.g. `"restaurant/card-terminal"`, `"finance/chart-up"`, `"food/latte"`. Pick one that fits the number. Default: card terminal (tile 1) and chart-up (tile 2).
  - `takeaway_icon` — default `"extras/light-bulb"`.
- `tiles[i].color`: `"copper"`/`"orange"` → orange-outline tile, `"green"`/`"navy"` → navy hero tile, `"blue"` → blue-outline tile. Make the most important number the navy tile.
- Chart: narrow 3D bars (front, top and side faces); the `highlight` bar is navy, the others light orange. Bars always start from zero.
- Headline: one line ideally (max ~38 characters); a second line is fine but avoid a single orphan word.
- Content rules: no piggy bank, no wine glasses, no green or blue backgrounds, numbers as numerals, ﷼ before amounts (drawn as the SVG sign automatically).
- Do not change story.html's design; only write specs.
