// Shared look for the profile SVGs: navy panel, red and yellow accents, embedded fonts.
import { chakra600, chakra700, inter400, inter500 } from "./fonts.mjs";
import { icons } from "./icons.mjs";

export const C = { red: "#E30118", yellow: "#FFC906", purple: "#A27BFF", green: "#3DDC84", ink: "#FFFFFF", text: "#DCE4FF", muted: "#9FB0DE", line: "#24335F", bar: "#3A4C86" };

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const fontCss = `@font-face{font-family:D;font-weight:600;src:url(data:font/woff2;base64,${chakra600})}
@font-face{font-family:D;font-weight:700;src:url(data:font/woff2;base64,${chakra700})}
@font-face{font-family:B;font-weight:400;src:url(data:font/woff2;base64,${inter400})}
@font-face{font-family:B;font-weight:500;src:url(data:font/woff2;base64,${inter500})}
.d{font-family:D,sans-serif;font-weight:600}.d7{font-family:D,sans-serif;font-weight:700}.b{font-family:B,sans-serif}.b5{font-family:B,sans-serif;font-weight:500}`;

// A panel with a title and the red-yellow underline used in the header.
export function panel({ w, h, title, aside = "", label, css = "", body, frame = [0, w] }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0D1636"/><stop offset="1" stop-color="#14204A"/></linearGradient></defs>
<style>${fontCss}${css}</style>
<rect x="${frame[0]}" width="${frame[1] - frame[0]}" height="${h}" rx="18" fill="url(#bg)"/>
${title ? `<text class="d" x="36" y="50" font-size="22" fill="${C.text}">${esc(title)}</text>
<rect x="36" y="62" width="30" height="3" fill="${C.red}"/><rect x="69" y="62" width="9" height="3" fill="${C.yellow}"/>` : ""}
${aside ? `<text class="b" x="${w - 36}" y="48" font-size="14" fill="${C.muted}" text-anchor="end">${esc(aside)}</text>` : ""}
${body}
</svg>
`;
}

// Monthly contributions as a bar chart; the current month is red.
export function contributionsSvg(c) {
  const w = 1200, h = 340, months = c.months, max = Math.max(1, ...months.map(m => m.count));
  const left = 36, right = w - 36, top = 110, base = 290, step = (right - left) / months.length, bw = step * 0.56;
  const bars = months.map((m, i) => {
    const bh = m.count ? Math.max(4, (base - top) * m.count / max) : 2, x = left + i * step + (step - bw) / 2, last = i === months.length - 1;
    return `<rect x="${x.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${last ? C.red : m.count ? C.bar : C.line}"/>
${m.count ? `<text class="b5" x="${(x + bw / 2).toFixed(1)}" y="${(base - bh - 8).toFixed(1)}" font-size="13" fill="${last ? C.ink : C.text}" text-anchor="middle">${m.count}</text>` : ""}
<text class="b" x="${(x + bw / 2).toFixed(1)}" y="${base + 24}" font-size="13" fill="${C.muted}" text-anchor="middle">${esc(m.label)}</text>`;
  }).join("\n");
  return panel({
    w, h, title: `${c.total} contributions in the last 12 months`, aside: `${c.activeDays} active days`,
    label: `${c.total} GitHub contributions in the last 12 months, ${c.currentMonth} this month`,
    body: `<path d="M${left} ${base + .5}H${right}" stroke="${C.line}"/>\n${bars}`,
  });
}

// A logo on a rounded tile in the brand colour; plain tile if the logo is unknown.
export function logoTile(name, x, y, size = 28) {
  const ic = icons[name], k = (size * 0.62) / 24, pad = (size - 24 * k) / 2;
  // Dark logo on light brand colours (JavaScript yellow), white on the rest.
  const lum = ic ? [1, 3, 5].map(i => parseInt(ic.hex.slice(i, i + 2), 16)).reduce((a, v, i) => a + v * [0.299, 0.587, 0.114][i], 0) : 0;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.24}" fill="${ic ? ic.hex : C.bar}"/>` +
    (ic ? `<path transform="translate(${x + pad} ${y + pad}) scale(${k.toFixed(4)})" fill="${lum > 170 ? "#0D1636" : "#fff"}" d="${ic.path}"/>` : "");
}

// Share of code by language across all repositories, no repository names.
export function languagesSvg(bytes) {
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  const rows = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [k, v * 100 / total]);
  const w = 1200, h = 230, x0 = 36, bw = w - 72;
  let x = x0;
  const shown = rows.reduce((a, r) => a + r[1], 0);
  const strip = rows.map(([k, p]) => { const ww = bw * p / shown, r = `<rect x="${x.toFixed(1)}" y="92" width="${Math.max(ww - 2, 1).toFixed(1)}" height="10" fill="${icons[k]?.hex || C.bar}"/>`; x += ww; return r; }).join("");
  const list = rows.map(([k, p], i) => {
    const cx = x0 + (i % 3) * 384, cy = 128 + Math.floor(i / 3) * 46;
    return `${logoTile(k, cx, cy)}<text class="b5" x="${cx + 42}" y="${cy + 19}" font-size="16" fill="${C.text}">${esc(k)}</text><text class="d" x="${cx + 330}" y="${cy + 19}" font-size="16" fill="${C.muted}" text-anchor="end">${p.toFixed(1)}%</text>`;
  }).join("\n");
  return panel({ w, h, title: "Languages", aside: "All repositories", label: "Languages: " + rows.map(([k, p]) => `${k} ${p.toFixed(0)}%`).join(", "),
    body: `<clipPath id="s"><rect x="${x0}" y="92" width="${bw}" height="10" rx="5"/></clipPath><g clip-path="url(#s)">${strip}</g>\n${list}` });
}

const chip = (x, y, t) => { const w = 18 + t.length * 8.2; return [`<rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="28" rx="14" fill="none" stroke="${C.bar}"/><text class="b5" x="${(x + w / 2).toFixed(1)}" y="${y + 19}" font-size="13" fill="${C.text}" text-anchor="middle">${esc(t)}</text>`, x + w + 8]; };

function projectCard(x, name, kind, lines, stack, art) {
  let cx = x + 32, chips = "";
  for (const t of stack) { const [s, nx] = chip(cx, 300, t); chips += s; cx = nx; }
  return `<rect x="${x}" y="96" width="546" height="250" rx="14" fill="#0D1636" stroke="${C.line}"/>
<text class="b" x="${x + 32}" y="136" font-size="14" fill="${C.muted}">${esc(kind)}</text>
<text class="d7" x="${x + 32}" y="172" font-size="32" fill="${C.ink}">${esc(name)}</text>
${lines.map((l, i) => `<text class="b" x="${x + 32}" y="${210 + i * 24}" font-size="15" fill="${C.text}">${esc(l)}</text>`).join("\n")}
${chips}
${art}`;
}

// Sign-up buttons as they appear on an operation post in Discord.
function signupArt(x, y) {
  const b = (dy, label, c) => `<rect x="${x}" y="${y + dy}" width="132" height="34" rx="8" fill="${c}" fill-opacity=".16" stroke="${c}"/><text class="b5" x="${x + 66}" y="${y + dy + 22}" font-size="14" fill="${C.ink}" text-anchor="middle">${label}</text>`;
  return `<rect x="${x - 14}" y="${y - 14}" width="160" height="150" rx="10" fill="#14204A"/>` + b(0, "Accept", C.green) + b(42, "Maybe", C.muted) + b(84, "Decline", C.red);
}

// An attendance list being ticked off by a Zeus.
function attendanceArt(x, y) {
  const row = i => { const yy = y + i * 34, done = i < 3; return `<rect x="${x}" y="${yy}" width="18" height="18" rx="4" fill="${done ? C.green : "none"}" stroke="${done ? C.green : C.bar}"/>${done ? `<path d="M${x + 4} ${yy + 9}l4 4 6-8" fill="none" stroke="#0D1636" stroke-width="2.2"/>` : ""}<rect x="${x + 30}" y="${yy + 5}" width="${[90, 70, 100, 60][i]}" height="8" rx="4" fill="${C.bar}"/>`; };
  return `<rect x="${x - 14}" y="${y - 14}" width="160" height="150" rx="10" fill="#14204A"/>` + [0, 1, 2, 3].map(row).join("");
}

// Live projects with numbers from the bot repo; refreshed by the workflow when it can read the repo.
export function liveSvg(st) {
  const fmt = d => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Colombo" });
  const stats = [["Version", "v" + st.version], ["Last update", fmt(st.lastCommit)], ["Commits, last 30 days", String(st.commits30)], ["Status", "Testing with Zeus staff"]];
  const strip = stats.map(([k, v], i) => { const x = 36 + i * 282; return `<text class="b" x="${x}" y="392" font-size="13" fill="${C.muted}">${esc(k)}</text><text class="d" x="${x + (i === 3 ? 18 : 0)}" y="418" font-size="20" fill="${i === 3 ? C.green : C.ink}">${esc(v)}</text>`; }).join("\n");
  return panel({ w: 1200, h: 446, title: "Live now", aside: "Updated from the repo",
    label: `Live now: ArmaLK Bot and Zeus Portal, version ${st.version}, ${st.commits30} commits in the last 30 days, in testing with Zeus staff.`,
    css: ".p{animation:p 1.6s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes p{to{transform:scale(2.6);opacity:0}}@media (prefers-reduced-motion:reduce){.p{animation:none;opacity:0}}",
    body: `${projectCard(36, "ArmaLK Bot", "Discord bot, ArmaLK Arma 3 community", ["One-click sign-ups for operations", "and events, with slot limits, a", "waitlist and reminders."], ["Python", "discord.py", "SQLite"], signupArt(404, 126))}
${projectCard(618, "Zeus Portal", "Web portal for Zeus staff", ["Plan events and confirm who", "turned up, so mission counts", "stay honest. Discord sign-in."], ["Python", "aiohttp", "Discord sign-in"], attendanceArt(986, 126))}
<path d="M36 364.5H1164" stroke="${C.line}"/>
${strip}
<circle class="p" cx="${36 + 3 * 282 + 5}" cy="411" r="5" fill="${C.green}"/><circle cx="${36 + 3 * 282 + 5}" cy="411" r="5" fill="${C.green}"/>` });
}
