# Weekly task — Margins & Menus: 3 Saudi F&B fact stories → Buffer drafts

You are preparing next week's Instagram stories for **Margins & Menus** (@margins.and.menus), an educational brand that explains restaurant finance (FP&A) in simple language, run by Mudasir Aslam (CMA (USA) · FMVA® · M.Com).
Your output is **3 animated story videos (5 s each) saved as Buffer DRAFTS**. You never schedule or publish anything.

## Hard rules
- Educational only. Never word anything as if the author works with, advises or owns restaurants.
- Every number must come from an **official primary source** (Saudi Central Bank SAMA weekly POS reports; GASTAT CPI and other GASTAT releases; Ministry/authority statistics). No sponsored press releases, no blogs as the only source. Read the actual PDF/table.
- Re-check every calculation with a short Python script before using it. Round sensibly and say what the figure covers (week, period).
- Numbers as numerals (﷼3,123, 106, 21%). Simple, natural English. Short lines.
- Don't repeat a fact or angle already in `facts-log.md`. Continue the numbering from "Next story number".
- Light glass theme only (the template in `tools/story/`). Don't change the template's design.

## Steps
1. **Setup** (once per run): `cd tools/story && npm install && npx playwright install chromium` (add `--with-deps` if browser libraries are missing). Make sure `ffmpeg` exists (`apt-get install -y ffmpeg` if not).
2. **Research**: read `facts-log.md`. Find the latest SAMA weekly POS report(s) (https://www.sama.gov.sa/en-US/Indices/Pages/POS.aspx and https://www.sama.gov.sa/ar-sa/Statistics/Indices/POS/Weekly_Points_of_Sale_Transactions.pdf for the latest) and the latest GASTAT CPI. Pick **3 genuinely new, interesting facts for restaurant & café owners/managers** (e.g. new weekly record, year-on-year change, restaurants vs groceries/bakeries, average bill trend, city share, price inflation for restaurants vs costs). Each must have a clear "what it means for you" takeaway.
3. **Spec**: for each fact write `stories/<YYYY-MM>/story-<NN>-<slug>.json` following `tools/story/example-spec.json`:
   - **Vary the data section** (header, footer, takeaway box and glass style stay fixed). Pick a `tilesLayout` and a `chart.type` that suit each fact. The 3 stories in a run must use 3 different `chart.type`s and 3 different `tilesLayout`s, and the first story must not repeat the layout combo of the previous run's last story (check the latest specs in `stories/`). Options (details in `tools/story/README.md`):
     - `tilesLayout`: `pair` (two equal tiles), `hero` (one big number + side badge), `versus` (A vs B with a VS badge; labels on top), `ring` (progress ring for a share; needs `tiles[0].ring` 0–100).
     - `chart.type`: `bars3d` (3D bars with coins), `hbars` (horizontal bars; long category names), `line` (zero-based area line; time series, 3–6 points), `donut` (parts of a whole; values must add up to the total).
   - `number` (2 digits), `kicker` (2–3 words), `headline` (one line, max ~38 characters), two `tiles` (big number + short label; `riyal: true` for amounts, optional `prefix`/`suffix`), `chart` (title, `money`, 2–6 `bars` with `label`, numeric `value`, text `display`, `highlight` index — bars must start from zero, so pick data where the comparison is honest), `takeaway` (2 lines, max ~46 characters each; use ﷼ before amounts), `source` (2 short lines naming the publisher and period).
4. **Render**: `node tools/story/render.mjs <spec.json> stories/<YYYY-MM>/story-<NN>-<slug> 1` → writes `.mp4` (1080×1920, 5 s, with music) and `.png` (final frame). Open the PNG and check: no overlapping or clipped text, numbers match the spec, footer visible. Fix the spec (shorter text) and re-render if needed. Always render at scale 1 and one story at a time (wait for each render to finish before starting the next; never run renders in parallel or in a background loop).
5. **Publish media**: commit only the `.json`, `.mp4` and `.png` files (never `node_modules`) and **push to `main`**. Public link format: `https://raw.githubusercontent.com/m31-a/mm-media/main/<path>`. Check each link returns HTTP 200.
6. **Buffer drafts** (Buffer connector): organization "Margins & Menus" (`6b0ac98326a6621b02b7d09a`), Instagram channel `margins.and.menus` (`6b0acaee8541f09ecbd2968f`). For each story call `create_post` with `saveToDraft: true`, `schedulingType: "automatic"`, `metadata.instagram = { type: "story", shouldShareToFeed: false }`, and one video asset with the raw `.mp4` link. Never use shareNow, shareNext, addToQueue or customScheduled. If the video is refused, try the `.png` as an image asset instead and say so.
7. **Log**: add the 3 facts to `facts-log.md` (number, "draft <date>", fact, key figures, source + URL), update "Next story number", commit and push.
8. **Report**: finish with a short summary: the 3 facts (one line each with figures and source), file links, and the Buffer draft IDs. Flag anything you were unsure about.

If a step fails, finish the others, push what is done, and explain the failure in the report.
