// Shared look for the profile SVGs. Tiles are drawn at the size GitHub shows them
// (README column is about 810px wide), so a font-size here is the real pixel size.
import { chakra600, chakra700, inter400, inter500 } from "./fonts.mjs";
import { icons } from "./icons.mjs";

export const C = { red: "#E30118", yellow: "#FFC906", green: "#3DDC84", ink: "#FFFFFF", text: "#DCE4FF", muted: "#A9B8E3", line: "#26366A", bar: "#3A4C86", tile: "#0D1636" };
export const TILE = 396; // two tiles fit side by side on desktop and stack on phones
export const GUT = 4; // transparent margin left and right, so tiles placed with no space between sit 8px apart

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const fontCss = `@font-face{font-family:D;font-weight:600;src:url(data:font/woff2;base64,${chakra600})}
@font-face{font-family:D;font-weight:700;src:url(data:font/woff2;base64,${chakra700})}
@font-face{font-family:B;font-weight:400;src:url(data:font/woff2;base64,${inter400})}
@font-face{font-family:B;font-weight:500;src:url(data:font/woff2;base64,${inter500})}
.d{font-family:D,sans-serif;font-weight:600}.d7{font-family:D,sans-serif;font-weight:700}.b{font-family:B,sans-serif}.b5{font-family:B,sans-serif;font-weight:500}`;

export function tile({ w = TILE, h, label, css = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-GUT} 0 ${w + 2 * GUT} ${h}" width="${w + 2 * GUT}" height="${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${fontCss}${css}</style>
<rect width="${w}" height="${h}" rx="14" fill="${C.tile}"/>
${body}
</svg>
`;
}

const t = (x, y, s, cls, size, fill, extra = "") => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" fill="${fill}"${extra}>${esc(s)}</text>`;
const label = (x, y, s) => t(x, y, s, "b5", 13, C.muted);

export function logoTile(name, x, y, size = 28) {
  const ic = icons[name], k = (size * 0.62) / 24, pad = (size - 24 * k) / 2;
  // Dark logo on light brand colours (JavaScript yellow), white on the rest.
  const lum = ic ? [1, 3, 5].map(i => parseInt(ic.hex.slice(i, i + 2), 16)).reduce((a, v, i) => a + v * [0.299, 0.587, 0.114][i], 0) : 0;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.24}" fill="${ic ? ic.hex : C.bar}"/>` +
    (ic ? `<path transform="translate(${x + pad} ${y + pad}) scale(${k.toFixed(4)})" fill="${lum > 170 ? C.tile : "#fff"}" d="${ic.path}"/>` : "");
}

const chips = (x, y, list) => list.map(s => { const w = 20 + s.length * 7.6, r = `<rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="26" rx="13" fill="none" stroke="${C.bar}"/>` + t((x + w / 2).toFixed(1), y + 17.5, s, "b5", 13, C.text, ' text-anchor="middle"'); x += w + 8; return r; }).join("");
const fact = (x, y, value, name, color = C.ink, anchor = "start") => { const a = ` text-anchor="${anchor}"`; return t(x, y, value, "d7", 24, color, a) + t(x, y + 20, name, "b", 13, C.muted, a); };

// One project. Facts are real numbers from the repo; repo stats are refreshed by the workflow.
export function projectSvg({ name, kind, lines, facts, stack, live = false }) {
  const h = 232;
  return tile({ h, label: `${name}: ${kind}. ${lines.join(" ")} ${facts.map(f => f[0] + " " + f[1]).join(", ")}.`,
    css: ".p{animation:p 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes p{to{transform:scale(2.4);opacity:0}}@media (prefers-reduced-motion:reduce){.p{animation:none;opacity:0}}",
    body: `${label(24, 36, kind)}
${live ? `<circle class="p" cx="364" cy="31" r="5" fill="${C.green}"/><circle cx="364" cy="31" r="5" fill="${C.green}"/>` : ""}
${t(24, 72, name, "d7", 30, C.ink)}
${lines.map((l, i) => t(24, 104 + i * 22, l, "b", 15, C.text)).join("\n")}
<path d="M24 160.5H372" stroke="${C.line}"/>
${facts.map((f, i) => fact([24, 198, 372][i], 202, f[0], f[1], f[2], ["start", "middle", "end"][i])).join("\n")}` });
}

// Contributions: one big number, three supporting numbers and a 12-month trend line.
export function activitySvg(c) {
  const m = c.months, max = Math.max(1, ...m.map(x => x.count)), best = m.reduce((a, b) => (b.count > a.count ? b : a));
  const x0 = 24, x1 = 372, y0 = 214, y1 = 134, step = (x1 - x0) / (m.length - 1);
  const pts = m.map((v, i) => [x0 + i * step, y0 - (y0 - y1) * v.count / max]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
  const last = pts[pts.length - 1];
  return tile({ h: 270, label: `${c.total} GitHub contributions in the last 12 months, ${c.activeDays} active days, best month ${best.label} with ${best.count}, ${c.currentMonth} this month.`,
    body: `${label(24, 36, "GitHub activity, last 12 months")}
${t(24, 86, String(c.total), "d7", 48, C.ink)}${t(24, 108, "contributions", "b", 14, C.muted)}
${fact(200, 70, String(c.activeDays), "active days")}${fact(296, 70, String(best.count), "best, " + best.label)}
<path d="${line}L${x1} ${y0}L${x0} ${y0}Z" fill="${C.red}" fill-opacity=".14"/>
<path d="${line}" fill="none" stroke="${C.red}" stroke-width="2.5" stroke-linejoin="round"/>
<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.5" fill="${C.yellow}"/>
<path d="M${x0} ${y0 + .5}H${x1}" stroke="${C.line}"/>
${t(x0, 240, m[0].label, "b", 13, C.muted)}${t(x1, 240, m[m.length - 1].label + ": " + c.currentMonth, "b5", 13, C.text, ' text-anchor="end"')}` });
}

// Share of code by language across all repositories, no repository names.
export function languagesSvg(bytes) {
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  const rows = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [k, v * 100 / total]);
  const shown = rows.reduce((a, r) => a + r[1], 0), bw = 348;
  let x = 24;
  const strip = rows.map(([k, p]) => { const ww = bw * p / shown, r = `<rect x="${x.toFixed(1)}" y="56" width="${Math.max(ww - 2, 1).toFixed(1)}" height="8" fill="${icons[k]?.hex || C.bar}"/>`; x += ww; return r; }).join("");
  const list = rows.map(([k, p], i) => { const cx = 24 + (i % 2) * 180, cy = 84 + Math.floor(i / 2) * 58;
    return logoTile(k, cx, cy, 32) + t(cx + 44, cy + 14, k, "b5", 15, C.text) + t(cx + 44, cy + 32, p.toFixed(1) + "%", "d", 14, C.muted); }).join("\n");
  return tile({ h: 270, label: "Languages across all repositories: " + rows.map(([k, p]) => `${k} ${p.toFixed(0)}%`).join(", "),
    body: `${label(24, 36, "Languages, all repositories")}
<clipPath id="s"><rect x="24" y="56" width="${bw}" height="8" rx="4"/></clipPath><g clip-path="url(#s)">${strip}</g>
${list}` });
}

// Facts about the bot repo, used by both project tiles.
export function projectTiles(st) {
  const date = new Date(st.lastCommit).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Colombo" });
  return {
    "project-armalk.svg": projectSvg({ name: "ArmaLK Bot", kind: "Discord bot, live", live: true,
      lines: ["Sign-ups for ArmaLK Arma 3 operations", "with slot limits, a waitlist and reminders."],
      facts: [["v" + st.version, "version"], [String(st.commands), "slash commands"], [String(st.tests), "automated tests"]],
      stack: ["Python", "discord.py", "SQLite"] }),
    "project-zeus.svg": projectSvg({ name: "Zeus Portal", kind: "Web portal, testing with Zeus staff", live: true,
      lines: ["Zeus staff plan events and confirm who", "turned up, so mission counts stay honest."],
      facts: [[date, "last update"], [String(st.commits30), "commits, 30 days"], ["Zeus", "role-only sign-in", C.yellow]],
      stack: ["Python", "aiohttp", "Discord sign-in"] }),
  };
}
