import type { Lesson } from "../../../../curriculum/schema";

/** Gyan Chaupar geometry: 6×6, square 0 bottom-left, rows alternate direction (boustrophedon). */
export const cellPos = (n: number) => {
  const r = Math.floor(n / 6);
  const c = r % 2 === 0 ? n % 6 : 5 - (n % 6);
  return { col: c, row: 5 - r, cx: c * 100 + 50, cy: (5 - r) * 100 + 50 };
};
export const deva = (n: number) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]!);
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const href = (l: Pick<Lesson, "n" | "slug">) => `/lesson/${l.n}-${l.slug}`;

/** Grid order: top row first, left to right. */
export const gridOrder = (): number[] => {
  const out: number[] = [];
  for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
    const r = 5 - row;
    out.push(r % 2 === 0 ? r * 6 + col : r * 6 + (5 - col));
  }
  return out;
};

function ladder(a: number, b: number): string {
  const p = cellPos(a), q = cellPos(b);
  const dx = q.cx - p.cx, dy = q.cy - p.cy, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 10, ny = (dx / len) * 10;
  const s = 0.12; // inset from centres
  const x1 = p.cx + dx * s, y1 = p.cy + dy * s, x2 = q.cx - dx * s, y2 = q.cy - dy * s;
  let rungs = "";
  const count = Math.max(2, Math.round((len * (1 - 2 * s)) / 30));
  for (let i = 1; i < count; i++) {
    const t = i / count, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    rungs += `M${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}L${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`;
  }
  return `<g stroke="#7A4E1E" stroke-linecap="round" fill="none" data-ladder="${a}" data-to="${b}">
<path d="M${(x1 - nx).toFixed(1)} ${(y1 - ny).toFixed(1)}L${(x2 - nx).toFixed(1)} ${(y2 - ny).toFixed(1)}M${(x1 + nx).toFixed(1)} ${(y1 + ny).toFixed(1)}L${(x2 + nx).toFixed(1)} ${(y2 + ny).toFixed(1)}" stroke-width="5"/>
<path d="${rungs}" stroke-width="4"/></g>`;
}

const SNAKE_COLORS = ["#3E7D4F", "#C8372D", "#2B3A67", "#D98B3A", "#8E2A21"];
function snake(from: number, to: number, i: number): string {
  const p = cellPos(from), q = cellPos(to);
  const dx = q.cx - p.cx, dy = q.cy - p.cy, len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len, w = Math.min(60, len * 0.28);
  const c1x = p.cx + dx * 0.33 + nx * w, c1y = p.cy + dy * 0.33 + ny * w;
  const c2x = p.cx + dx * 0.66 - nx * w, c2y = p.cy + dy * 0.66 - ny * w;
  const d = `M${p.cx} ${p.cy}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${q.cx} ${q.cy}`;
  const col = SNAKE_COLORS[i % SNAKE_COLORS.length]!;
  const ang = (Math.atan2(c1y - p.cy, c1x - p.cx) * 180) / Math.PI;
  return `<g stroke-linecap="round" fill="none">
<path d="${d}" stroke="#1E1A17" stroke-width="17" data-snake="${from}" data-to="${to}"/><path d="${d}" stroke="${col}" stroke-width="12"/>
<path d="${d}" stroke="#E6B422" stroke-width="3" stroke-dasharray="4 9"/></g>
<g transform="translate(${p.cx} ${p.cy}) rotate(${ang.toFixed(0)})"><ellipse rx="16" ry="11" fill="${col}" stroke="#1E1A17" stroke-width="2.5"/>
<circle cx="5" cy="-4" r="2.4" fill="#F1E8D2"/><path d="M-15 0l-9 -3M-15 0l-9 3" stroke="#C8372D" stroke-width="2"/></g>`;
}

export function boardSvg(lessons: Lesson[]): string {
  let ladders = "", snakes = "", i = 0;
  for (const l of lessons) {
    if (l.ladder) ladders += ladder(l.n, l.ladder.to);
    if (l.snake) snakes += snake(l.n, l.snake.to, i++);
  }
  return `<svg class="overlay" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
<filter id="brush"><feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
<g filter="url(#brush)" opacity="0.95">${ladders}${snakes}</g></svg>`;
}

export function boardHtml(lessons: Lesson[], selected: number): string {
  const byN = new Map(lessons.map((l) => [l.n, l]));
  const cells = gridOrder()
    .map((n) => {
      const l = byN.get(n)!;
      const tilt = [-4, 2, -1, 3, -3, 1, 4, -2][(n * 5) % 8];
      return `<a class="cell p${l.part}${n === selected ? " sel" : ""}" href="${href(l)}" data-n="${n}"><span class="sr-only">Square ${n}: ${esc(l.title)}</span><span class="num" aria-hidden="true" style="transform:rotate(${tilt}deg)">${deva(n)}</span><span class="t" aria-hidden="true">${esc(l.title)}</span></a>`;
    })
    .join("");
  const bgs = gridOrder().map((n) => `<span class="bg p${byN.get(n)!.part}${n === selected ? " sel" : ""}" data-n="${n}"></span>`).join("");
  // Three layers like a painted board: coloured squares, then snakes and ladders, then the lettering on top.
  return `<div class="board-frame"><div><div class="board" id="board"><div class="board-grid board-bg" aria-hidden="true">${bgs}</div>${boardSvg(lessons)}<div class="board-grid board-text">${cells}</div>${DIYA}</div></div></div>`;
}

export function miniBoard(lessons: Lesson[], current: number): string {
  const byN = new Map(lessons.map((l) => [l.n, l]));
  const colors = ["#E6B422", "#C8372D", "#3E7D4F", "#2B3A67", "#D98B3A", "#CDBB90"];
  return `<nav class="mini" aria-label="Board overview">${gridOrder()
    .map((n) => {
      const l = byN.get(n)!;
      return `<a href="${href(l)}" title="${n}. ${esc(l.title)}" aria-label="Square ${n}: ${esc(l.title)}"${n === current ? ' class="sel" aria-current="page"' : ""} style="background:${n === current ? "#F1E8D2" : colors[l.part]}"></a>`;
    })
    .join("")}</nav>`;
}

/** The guru and shishya under the peepal tree, in the flat side-on miniature style. */
export const SCENE = `<svg class="scene" viewBox="0 0 358 96" role="img" aria-label="A rishi teaches his shishya under a peepal tree, a lamp burning between them">
<filter id="ink"><feTurbulence type="turbulence" baseFrequency="0.04" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
<g filter="url(#ink)" stroke="#2A201A" stroke-width="1" stroke-linejoin="round">
<path d="M110 92 Q150 64 192 92 Z M164 92 Q214 58 266 92 Z" fill="#CDBB90" stroke="none"/>
<path d="M22 92 Q27 60 21 20" fill="none" stroke="#5E3A1A" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="26" cy="14" rx="30" ry="15" fill="#3E7D4F"/><ellipse cx="50" cy="9" rx="19" ry="9" fill="#2F6440"/><ellipse cx="8" cy="26" rx="15" ry="11" fill="#2F6440"/>
<path d="M14 12 q4 -5 8 0 q-4 5 -8 0 Z M34 18 q4 -5 8 0 q-4 5 -8 0 Z M48 7 q4 -5 8 0 q-4 5 -8 0 Z M2 26 q4 -5 8 0 q-4 5 -8 0 Z" fill="#7FB069" stroke="none"/>
<ellipse cx="62" cy="90" rx="38" ry="5" fill="#C49A5A"/>
<path d="M32 90 Q36 58 58 51 Q78 53 88 67 Q93 80 92 90 Z" fill="#D98B3A"/>
<path d="M50 56 Q62 74 88 80" fill="none" stroke="#C8372D" stroke-width="4"/>
<path d="M76 58 Q86 56 90 45" fill="none" stroke="#A86A42" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="43" r="3.6" fill="#A86A42"/>
<path d="M54 30 Q50 44 56 50" fill="none" stroke="#EDE6D6" stroke-width="4"/>
<circle cx="64" cy="38" r="10" fill="#A86A42"/><path d="M73 35 l4 3.5 l-4 1" fill="#A86A42"/>
<ellipse cx="59" cy="26" rx="7.5" ry="5.5" fill="#EDE6D6"/>
<path d="M57 41 Q55 58 64 62 Q73 55 73 43 Q66 47 57 41 Z" fill="#EDE6D6"/>
<ellipse cx="69" cy="35.5" rx="2.2" ry="1" fill="#2A201A" stroke="none"/><path d="M71.5 28 v4" stroke="#C8372D" stroke-width="1.6"/>
<path d="M58 50 Q66 58 74 50" fill="none" stroke="#8E2A21" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 3.4"/>
<path d="M172 86 Q179 92 186 86 Z" fill="#7A4E1E"/><path d="M179 85 Q175 78 179 72 Q183 78 179 85 Z" fill="#E6B422" stroke="#C8372D"/>
<ellipse cx="300" cy="90" rx="30" ry="4" fill="#C49A5A"/>
<path d="M280 90 Q278 70 294 63 Q311 65 316 79 Q319 86 320 90 Z" fill="#F1E8D2"/>
<path d="M287 66 L313 86" stroke="#D98B3A" stroke-width="5" stroke-linecap="round"/>
<circle cx="294" cy="52" r="8.5" fill="#B98058"/><path d="M286 50 l-3.6 2.6 l3.6 1" fill="#B98058"/>
<path d="M299 44 q5 -5 8.5 1" fill="none" stroke="#2A201A" stroke-width="1.8"/>
<ellipse cx="290" cy="50.5" rx="1.9" ry="0.9" fill="#2A201A" stroke="none"/><path d="M287.5 44 v3" stroke="#C8372D" stroke-width="1.4"/>
<rect x="264" y="72" width="26" height="6" rx="1" fill="#E6B422" transform="rotate(-8 277 75)"/>
<path d="M268 74 h18" stroke="#8E2A21" stroke-width="0.6" transform="rotate(-8 277 75)"/>
<circle cx="266" cy="77" r="3" fill="#B98058"/><circle cx="289" cy="74" r="3" fill="#B98058"/>
<path d="M0 92 Q90 88 179 92 T358 91" fill="none" stroke="#7A4E1E" stroke-width="1.5"/>
<path d="M120 92 l-2 -5 M124 92 l1 -5 M230 92 l-2 -5 M234 92 l1 -5 M336 92 l-2 -5 M340 92 l1 -5" stroke="#3E7D4F" stroke-width="1.2"/>
</g></svg>`;

/** The player's piece: a clay diya with a flickering flame. */
export const DIYA = `<div class="diya" id="diya" aria-hidden="true" hidden><svg viewBox="0 0 60 60"><ellipse cx="30" cy="52" rx="16" ry="3.5" fill="#1E1A17" opacity=".35"/>
<path class="flame" d="M30 8 C35 18 37 24 30 31 C23 24 25 18 30 8Z" fill="#E6B422" stroke="#C8372D" stroke-width="1.6"/>
<path d="M30 17 C32 22 32 25 30 28 C28 25 28 22 30 17Z" fill="#F1E8D2"/>
<path d="M8 34 Q30 30 52 34 Q49 49 30 50 Q11 49 8 34Z" fill="#B5542C" stroke="#2A201A" stroke-width="2"/>
<path d="M12 37 Q30 40 48 37" stroke="#E6B422" stroke-width="2" fill="none"/><path d="M18 43 h4 M28 44 h4 M38 43 h4" stroke="#2A201A" stroke-width="1.6"/></svg></div>`;
