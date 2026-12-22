// Builds the profile SVGs that only change by hand: link buttons and the live-projects panel.
// Run from the repo root: node .github/scenes/static.mjs
import fs from "node:fs";
import { panel, C, esc } from "../scripts/svg-kit.mjs";
const out = f => ".github/assets/" + f;

function button(file, label, sub, color) {
  fs.writeFileSync(out(file), panel({ w: 380, h: 84, label: `${label}: ${sub}`, css: ".p{animation:p 2.4s ease-in-out infinite}@keyframes p{50%{opacity:.35}}@media (prefers-reduced-motion:reduce){.p{animation:none}}",
    body: `<rect x="0" y="18" width="5" height="48" rx="2" fill="${color}"/>
<text class="d7" x="30" y="40" font-size="22" fill="${C.ink}">${esc(label)}</text>
<text class="b" x="30" y="62" font-size="14" fill="${C.muted}">${esc(sub)}</text>
<circle class="p" cx="346" cy="42" r="5" fill="${color}"/>` }));
}
button("btn-portfolio.svg", "Portfolio", "y45uk3.github.io", C.red);
button("btn-linkedin.svg", "LinkedIn", "Thumula Kulajitha", "#4B8BFF");
button("btn-discord.svg", "Discord", "y45uk3", C.yellow);

const chip = (x, y, t) => { const w = 18 + t.length * 8.2; return [`<rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="28" rx="14" fill="none" stroke="${C.bar}"/><text class="b5" x="${(x + w / 2).toFixed(1)}" y="${y + 19}" font-size="13" fill="${C.text}" text-anchor="middle">${esc(t)}</text>`, x + w + 8]; };
function card(x, name, kind, lines, stack) {
  let cx = x + 32, chips = "";
  for (const t of stack) { const [s, nx] = chip(cx, 318, t); chips += s; cx = nx; }
  return `<rect x="${x}" y="96" width="546" height="270" rx="14" fill="#0D1636" stroke="${C.line}"/>
<text class="b" x="${x + 32}" y="138" font-size="14" fill="${C.muted}">${esc(kind)}</text>
<text class="d7" x="${x + 32}" y="176" font-size="32" fill="${C.ink}">${esc(name)}</text>
${lines.map((l, i) => `<text class="b" x="${x + 32}" y="${216 + i * 26}" font-size="16" fill="${C.text}">${esc(l)}</text>`).join("\n")}
${chips}`;
}
fs.writeFileSync(out("live.svg"), panel({ w: 1200, h: 400, title: "Live now", label: "Live now: ArmaLK Bot, a Discord bot for Arma 3 operation sign-ups, and Zeus Portal, a web portal where Zeus staff plan events and confirm attendance. Built with Python, discord.py, aiohttp and SQLite.",
  css: ".p{animation:p 1.6s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes p{to{transform:scale(2.6);opacity:0}}@media (prefers-reduced-motion:reduce){.p{animation:none;opacity:0}}",
  body: `<circle class="p" cx="996" cy="43" r="6" fill="${C.green}"/><circle cx="996" cy="43" r="6" fill="${C.green}"/>
<text class="b5" x="1164" y="48" font-size="14" fill="${C.text}" text-anchor="end">Testing with Zeus staff</text>
${card(36, "ArmaLK Bot", "Discord bot, ArmaLK Arma 3 community", ["One-click sign-ups for operations and events,", "with slot limits, a waitlist and reminders", "60 and 15 minutes before the start."], ["Python", "discord.py", "SQLite"])}
${card(618, "Zeus Portal", "Web portal for Zeus staff", ["Sign in with Discord to plan events and", "confirm who turned up, so mission counts", "stay honest. Includes a members leaderboard."], ["Python", "aiohttp", "Discord sign-in"])}` }));
console.log("static SVGs written");
