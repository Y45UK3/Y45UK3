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
