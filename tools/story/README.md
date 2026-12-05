Animated glass-style story template (5 s, 1080×1920 at scale 1; 2160×3840 at scale 2). Weekly task uses scale 1, one render at a time: `node render.mjs spec.json out 1` → out.mp4 + out.png. See example-spec.json and ../../WEEKLY-TASK.md.

## Data-section variants
Header, footer, takeaway box and glass style are fixed. The tiles and chart change with two spec fields:

`tilesLayout` (top-level, default `pair`)
- `pair`: two equal tiles side by side.
- `hero`: `tiles[0]` as one large number with its label, `tiles[1]` as a smaller side badge. Good for a single headline figure.
- `versus`: two tiles around a round VS badge, label on top (keep labels short, e.g. category names). Good for A vs B.
- `ring`: `tiles[0]` drawn with a progress ring (set `tiles[0].ring` to 0–100), `tiles[1]` as a normal tile. Good for shares.

`chart.type` (default `bars3d`)
- `bars3d`: 3D bars with coins dropping on the highlight.
- `hbars`: horizontal bars from zero; category names up to ~14 characters.
- `line`: zero-based area line for a time series (3–6 points, in time order).
- `donut`: parts of a whole; `bars` values must add up to the total; legend on the right, highlight value in the middle.

All chart types use `bars` (`label`, `value`, `display`), `highlight`, `money` and optional `suffix`.
