// Builds the profile SVGs that only change by hand. Run from the repo root: node .github/scenes/static.mjs
// The workflow redraws the project, activity and languages tiles from live data.
import fs from "node:fs";
import { tile, C, esc, logoTile, projectTiles } from "../scripts/svg-kit.mjs";
const out = f => ".github/assets/" + f;

function link(file, name, sub, icon) {
  fs.writeFileSync(out(file), tile({ w: 261, h: 72, label: `${name}: ${sub}`,
    body: `${icon(18, 18)}<text class="d7" x="68" y="35" font-size="18" fill="${C.ink}">${esc(name)}</text><text class="b" x="68" y="54" font-size="13" fill="${C.muted}">${esc(sub)}</text>` }));
}
const square = (fill, inner) => (x, y) => `<rect x="${x}" y="${y}" width="36" height="36" rx="9" fill="${fill}"/>${inner(x, y)}`;
link("link-portfolio.svg", "Portfolio", "y45uk3.github.io", square(C.red, (x, y) => `<text class="d7" x="${x + 18}" y="${y + 25}" font-size="17" fill="#fff" text-anchor="middle">Y</text>`));
link("link-linkedin.svg", "LinkedIn", "Thumula Kulajitha", square("#0A66C2", (x, y) => `<text class="d7" x="${x + 18}" y="${y + 25}" font-size="18" fill="#fff" text-anchor="middle">in</text>`));
link("link-discord.svg", "Discord", "y45uk3", (x, y) => logoTile("Discord", x, y, 36));

// Snapshot of PROJECT-ARMALK-BOT on 2026-12-23: README lists 11 slash commands, tests/ has 62 tests.
for (const [f, svg] of Object.entries(projectTiles({ version: "1.0.0", lastCommit: "2026-12-22T13:46:00Z", commits30: 44, commands: 11, tests: 62 }))) fs.writeFileSync(out(f), svg);

// Same size as the Discord card at 396px wide, so the two sit side by side.
fs.writeFileSync(out("offtrack.svg"), tile({ h: 88, label: "Off track: PUBG Mobile, and building Arma 3 missions for the ArmaLK community.",
  body: `<text class="b5" x="20" y="27" font-size="13" fill="${C.muted}">Off track</text>
${logoTile("PUBG", 20, 40, 30)}<text class="b5" x="58" y="60" font-size="15" fill="${C.text}">PUBG Mobile</text>
<rect x="180" y="40" width="30" height="30" rx="7" fill="#2F3B2A"/><text class="d7" x="195" y="60" font-size="13" fill="#C9D6A3" text-anchor="middle">A3</text>
<text class="b5" x="218" y="53" font-size="15" fill="${C.text}">Arma 3 missions</text><text class="b" x="218" y="70" font-size="12" fill="${C.muted}">for ArmaLK</text>` }));

const sq = 10; let cells = "";
for (let c = 0; c < 808 / sq; c++) for (let r = 0; r < 2; r++) if ((c + r) % 2 === 0) cells += `<rect x="${c * sq}" y="${r * sq}" width="${sq}" height="${sq}"/>`;
fs.writeFileSync(out("flag.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 816 20" width="808" height="20" role="img" aria-label="Chequered flag"><clipPath id="r"><rect width="808" height="20" rx="6"/></clipPath><g clip-path="url(#r)"><rect width="808" height="20" fill="#DCE4FF"/><g fill="${C.tile}">${cells}</g></g></svg>\n`);
console.log("static SVGs written");
fs.writeFileSync(out("gap.svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="4" height="1" viewBox="0 0 4 1"/>\n`);
