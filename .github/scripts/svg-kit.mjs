// Shared look for the profile SVGs: navy panel, red and yellow accents, embedded fonts.
import { chakra600, chakra700, inter400, inter500 } from "./fonts.mjs";

export const C = { red: "#E30118", yellow: "#FFC906", purple: "#A27BFF", green: "#3DDC84", ink: "#FFFFFF", text: "#DCE4FF", muted: "#9FB0DE", line: "#24335F", bar: "#3A4C86" };

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const fontCss = `@font-face{font-family:D;font-weight:600;src:url(data:font/woff2;base64,${chakra600})}
@font-face{font-family:D;font-weight:700;src:url(data:font/woff2;base64,${chakra700})}
@font-face{font-family:B;font-weight:400;src:url(data:font/woff2;base64,${inter400})}
@font-face{font-family:B;font-weight:500;src:url(data:font/woff2;base64,${inter500})}
.d{font-family:D,sans-serif;font-weight:600}.d7{font-family:D,sans-serif;font-weight:700}.b{font-family:B,sans-serif}.b5{font-family:B,sans-serif;font-weight:500}`;

// A panel with a title and the red-yellow underline used in the header.
export function panel({ w, h, title, aside = "", label, css = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0D1636"/><stop offset="1" stop-color="#14204A"/></linearGradient></defs>
<style>${fontCss}${css}</style>
<rect width="${w}" height="${h}" rx="18" fill="url(#bg)"/>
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
    return `<rect class="bar" style="animation-delay:${(i * 0.04).toFixed(2)}s" x="${x.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${last ? C.red : m.count ? C.bar : C.line}"/>
${m.count ? `<text class="b5" x="${(x + bw / 2).toFixed(1)}" y="${(base - bh - 8).toFixed(1)}" font-size="13" fill="${last ? C.ink : C.text}" text-anchor="middle">${m.count}</text>` : ""}
<text class="b" x="${(x + bw / 2).toFixed(1)}" y="${base + 24}" font-size="13" fill="${C.muted}" text-anchor="middle">${esc(m.label)}</text>`;
  }).join("\n");
  return panel({
    w, h, title: `${c.total} contributions in the last 12 months`, aside: `${c.activeDays} active days`,
    label: `${c.total} GitHub contributions in the last 12 months, ${c.currentMonth} this month`,
    css: ".bar{transform-box:fill-box;transform-origin:bottom;animation:g .8s cubic-bezier(.2,.8,.2,1) backwards}@keyframes g{from{transform:scaleY(0)}}@media (prefers-reduced-motion:reduce){.bar{animation:none}}",
    body: `<path d="M${left} ${base + .5}H${right}" stroke="${C.line}"/>\n${bars}`,
  });
}

// Share of code by language across all repositories, no repository names.
export function languagesSvg(bytes) {
  const palette = { Python: "#4B8BFF", JavaScript: C.yellow, TypeScript: "#2F74C0", CSS: C.purple, HTML: C.red, GDScript: "#5FD3C6", PowerShell: "#7FA6FF", Shell: C.green };
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  const rows = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [k, v * 100 / total]);
  const w = 590, h = 300, x0 = 36, bw = w - 72;
  let x = x0;
  const strip = rows.map(([k, p]) => { const ww = bw * p / 100, r = `<rect x="${x.toFixed(1)}" y="92" width="${Math.max(ww - 2, 1).toFixed(1)}" height="12" fill="${palette[k] || C.bar}"/>`; x += ww; return r; }).join("");
  const list = rows.map(([k, p], i) => {
    const cx = x0 + (i % 2) * 270, cy = 150 + Math.floor(i / 2) * 44;
    return `<circle cx="${cx + 6}" cy="${cy - 5}" r="6" fill="${palette[k] || C.bar}"/><text class="b5" x="${cx + 22}" y="${cy}" font-size="16" fill="${C.text}">${esc(k)}</text><text class="d" x="${cx + 230}" y="${cy}" font-size="16" fill="${C.muted}" text-anchor="end">${p.toFixed(1)}%</text>`;
  }).join("\n");
  return panel({ w, h, title: "Languages", aside: "All repositories", label: "Languages: " + rows.map(([k, p]) => `${k} ${p.toFixed(0)}%`).join(", "),
    body: `<clipPath id="s"><rect x="${x0}" y="92" width="${bw}" height="12" rx="6"/></clipPath><g clip-path="url(#s)">${strip}</g>\n${list}` });
}
