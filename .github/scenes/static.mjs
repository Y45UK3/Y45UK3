// Builds the profile SVGs that only change by hand: link buttons, Off track panel, footer,
// and the starting copy of the Live now panel (the workflow redraws it when it can read the bot repo).
// Run from the repo root: node .github/scenes/static.mjs
import fs from "node:fs";
import { panel, C, esc, liveSvg, logoTile } from "../scripts/svg-kit.mjs";
const out = f => ".github/assets/" + f;

// Three buttons share one 1200-wide row: outer edges line up with the panels, 12px gaps between.
function button(file, frame, label, sub, tile) {
  const x = frame[0] + 22;
  fs.writeFileSync(out(file), panel({ w: 400, h: 84, frame, label: `${label}: ${sub}`,
    body: `${tile(x, 22)}
<text class="d7" x="${x + 56}" y="41" font-size="21" fill="${C.ink}">${esc(label)}</text>
<text class="b" x="${x + 56}" y="62" font-size="14" fill="${C.muted}">${esc(sub)}</text>` }));
}
const flag = (x, y) => `<rect x="${x}" y="${y}" width="40" height="40" rx="10" fill="${C.red}"/>` +
  [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => (r + c) % 2 ? "" : `<rect x="${x + 8 + c * 6}" y="${y + 8 + r * 6}" width="6" height="6" fill="#fff"/>`).join("")).join("") +
  `<rect x="${x + 8}" y="${y + 32}" width="2" height="0" fill="#fff"/><path d="M${x + 8} ${y + 8}v26" stroke="#fff" stroke-width="2"/>`;
const linkedin = (x, y) => `<rect x="${x}" y="${y}" width="40" height="40" rx="10" fill="#0A66C2"/><text class="d7" x="${x + 20}" y="${y + 28}" font-size="21" fill="#fff" text-anchor="middle">in</text>`;
button("btn-portfolio.svg", [0, 394], "Portfolio", "y45uk3.github.io", flag);
button("btn-linkedin.svg", [6, 394], "LinkedIn", "Thumula Kulajitha", linkedin);
button("btn-discord.svg", [6, 400], "Discord", "y45uk3", (x, y) => logoTile("Discord", x, y, 40));

// Snapshot of PROJECT-ARMALK-BOT on 2026-12-23, used until the workflow can read the repo.
fs.writeFileSync(out("live.svg"), liveSvg({ version: "1.0.0", lastCommit: "2026-12-22T13:46:00Z", commits30: 44 }));

// Same shape as the Discord card (410 x 91) so the two sit side by side at equal height.
fs.writeFileSync(out("off-track.svg"), panel({ w: 820, h: 182, label: "Off track: building Arma 3 missions for the ArmaLK community and playing PUBG Mobile.",
  body: `<text class="d" x="36" y="50" font-size="22" fill="${C.text}">Off track</text>
<rect x="36" y="62" width="30" height="3" fill="${C.red}"/><rect x="69" y="62" width="9" height="3" fill="${C.yellow}"/>
<text class="b" x="36" y="108" font-size="19" fill="${C.text}">Building Arma 3 missions for the ArmaLK community.</text>
<text class="b" x="36" y="142" font-size="19" fill="${C.text}">Playing PUBG Mobile.</text>` }));

// Chequered flag strip that ends the page.
const sq = 12, cols = 1200 / sq;
let cells = "";
for (let c = 0; c < cols; c++) for (let r = 0; r < 2; r++) if ((c + r) % 2 === 0) cells += `<rect x="${c * sq}" y="${r * sq}" width="${sq}" height="${sq}"/>`;
fs.writeFileSync(out("finish.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 24" width="1200" height="24" role="img" aria-label="Chequered flag">
<clipPath id="r"><rect width="1200" height="24" rx="8"/></clipPath><g clip-path="url(#r)"><rect width="1200" height="24" fill="#DCE4FF"/><g fill="#0D1636">${cells}</g></g></svg>
`);
console.log("static SVGs written");
