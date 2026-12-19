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

## 2026-12-19: 3D version (branch `profile-3d`)

- Replaced the header, text and table with looping 3D scenes rendered from three.js to animated WebP, about 6.5 MB in total. GitHub does not run scripts in a README.
- Text content moved into image descriptions. Visitors who ask for reduced motion get still images of the top two scenes; GitHub cannot combine that with a link, so linked images always animate.
- Scene source is in `.github/scenes`.
- Discord status report: the card did change, with a delay. The card service caches for 60 seconds and an open tab does not reload images.
