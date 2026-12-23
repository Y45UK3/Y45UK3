# Development report: GitHub profile

## 2026-12-19: profile rebuild (branch `profile-rebuild`)

**Objective:** replace the old profile page, which was hard to read and showed wrong data.

**Problems found**
- Contributions chart was a static file showing 0 for 11 of 12 months. The real 12-month total was 416.
- Stats and languages cards were static snapshots. Nothing in the workflow updated them.
- Discord card was a static picture with no status.
- Two large cards only said that activity was hidden.
- The invoice button linked to a private repository, so visitors got a 404.
- The tagline was white text, invisible in GitHub's light theme.

**Decisions**
- Body content is real text, so it can be read on phones, in both themes and by screen readers.
- No stats cards: GitHub already shows an accurate contribution graph below the README.
- Discord status comes from Lanyard through `lanyard.cnrad.dev`. Scheduled Actions run hours apart, too slow for presence.
- The Discord card shows status only (`hideActivity=true`).
- `.github/assets/portfolio-activity.json` is kept. The portfolio site loads it live, so its path and schema must not change.

- PROJECT PACKET is not listed: it is paused and will be rethought from scratch.

**Dependencies**
- The Discord card needs the account to stay in the Lanyard Discord server, and the `lanyard.cnrad.dev` service to be up.

**Rollback:** revert the merge commit.

## 2026-12-23: timing-screen redesign (branch `profile-pitwall`)

- Style: F1 timing screen in navy, red and yellow, modelled on the level of detail in yanukadeneth99's profile.
- New SVGs: header (lapping car), link buttons, Live now panel (ArmaLK Bot, Zeus Portal), monthly contributions, languages. Fonts are embedded subsets of Chakra Petch and Inter.
- `update-activity.mjs` now redraws `contributions.svg` every two hours. `languages.svg` is redrawn only when the `PROFILE_TOKEN` secret is set, because without it the workflow sees public repos only. The committed chart was computed from all repos on 2026-12-23.
- Static SVGs: `node .github/scenes/static.mjs`. Header: `python3 .github/scenes/header.py`.

## 2026-12-23: polish (branch `profile-polish`)

- Link buttons: one row that lines up with the panels, brand logo tiles instead of side bars and dots.
- Live now: sign-up and attendance pictures fill the cards; a stats strip shows version, last update and 30-day commits from PROJECT-ARMALK-BOT.
- Languages: brand logos from Simple Icons (`icons.mjs`, CC0).
- Discord card now sits beside an Off track panel; a chequered strip ends the page.
- Auto-update of Live now and Languages needs the `PROFILE_TOKEN` secret (read access to all repos). Without it the committed snapshots stay.

## 2026-12-23 — v3: audit fixes

- Problem (audit): panels were drawn at 1200px and shrunk to ~808px, so text was ~9px on desktop and ~4px on phones; fake placeholder bars; identical cards; a mostly empty chart; thin Off track panel; low-contrast S labels.
- Fix: every tile is drawn at its real display size (808 hero/flag, 396 tiles, 264 links). Tiles wrap to one column on phones. A separate 396px phone header (`hero-phone.svg`) via `<picture>`.
- Project tiles show real facts from PROJECT-ARMALK-BOT: version, slash commands (11, from the README), automated tests (62, `def test_` in tests/), last update, 30-day commits.
- Activity tile: total, active days, best month and a 12-month trend line.
- Asset files renamed (hero, link-*, project-*, activity, stack, offtrack, flag) so GitHub's image cache can't serve old versions.
- `update-activity.mjs` and the workflow write the new names. Languages and project tiles still refresh only when the PROFILE_TOKEN secret is set.
- Checked: local render at 808px and 358px (Playwright); command and test counts checked against the bot repo via the API.

## 2026-12-23 — v4: alignment and declutter

- Every row is now exactly 808px: hero 808, links 3 x 269, tiles 2 x 404. Each SVG carries a 4px transparent side margin, and the README puts all images on one line with no spaces, so the gap between tiles is a steady 8px and rows line up on both edges.
- The Discord card sits between two 4px `gap.svg` spacers so it lines up with the other tiles. Tile borders were removed to match it.
- Project tiles: tech chips removed, tile shorter (232px). Activity and languages tiles shortened to 270px.
- Image URLs carry `?v=4` so GitHub's cache serves the new files.

## 2026-12-23 — project fact row alignment

- The three facts on each project tile now line up with the divider above them: the first sits on the left edge, the second in the centre, the third on the right edge. Before, they sat at fixed steps and stopped short of the right edge. Image URLs moved to `?v=5`.

## 2026-12-23 — cache fix

- Renamed the project tile files to `tile-armalk.svg` / `tile-zeus.svg`. GitHub image servers seemed to ignore the `?v=` tag and kept serving the old tiles; a new file name cannot match an old saved copy.

## 2026-12-23 — project tile spacing

- Even padding in the project tiles: the fact labels no longer sit tight to the bottom edge. Divider at 150, facts at 190, height 236. Files renamed to `card-armalk.svg` / `card-zeus.svg` to get past the image cache.

## 2026-12-23 — audit fixes

- Without the PROFILE_TOKEN secret the Zeus card no longer shows dated facts (last update, 30-day commits), which would go stale. It shows Discord sign-in / Live for Zeus staff / Zeus role-only access. With the token the workflow draws the live dated facts. File renamed to `zeus-portal.svg` to get past the image cache.
- The workflow runs `git pull --rebase` before pushing, so a merge during a run no longer fails it.
- Project tiles are kept unchanged if the version, command count or test count can't be read (no more fake "v1.0.0" or "0 commands").
- `header.py` uses repo-relative paths. Fonts come from `.github/scenes/package.json` (`npm install` in that folder).
- Removed dead chip code and the `?v=5` query tags, which GitHub ignored.
