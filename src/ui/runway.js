/**
 * The runway picture: a lit back wall, a glossy catwalk in perspective with LED edges,
 * and an audience along both sides (heads and shoulders, some holding up a phone).
 * One SVG, viewBox 0 0 1000 600, so the crowd and the floor line up. The walker is HTML
 * on top. Pure strings, so it can be tested without a DOM.
 */

export const RUNWAY = { w: 1000, h: 600, top: 300, topL: 440, topR: 560, botL: 150, botR: 850 };

function hash01(i, salt = 1) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

const f = (n) => Math.round(n * 10) / 10;

/** Left and right edge of the catwalk at svg y. */
export function edgeAt(y) {
  const k = Math.max(0, Math.min(1, (y - RUNWAY.top) / (RUNWAY.h - RUNWAY.top)));
  return {
    left: RUNWAY.topL + (RUNWAY.botL - RUNWAY.topL) * k,
    right: RUNWAY.topR + (RUNWAY.botR - RUNWAY.topR) * k,
  };
}

/** The people: rows from the back (small, dim) to the front (large, dark), kept clear of the catwalk. */
export function crowdPeople(seed = 1) {
  const people = [];
  const rows = [
    { y: 392, step: 30, r: 8.5, tone: 0 },
    { y: 440, step: 38, r: 11.5, tone: 1 },
    { y: 494, step: 48, r: 15, tone: 2 },
    { y: 556, step: 62, r: 19.5, tone: 3 },
  ];
  rows.forEach((row, ri) => {
    const edge = edgeAt(row.y);
    const gap = 14 + ri * 10;
    for (let x = -10 + hash01(ri, seed) * row.step; x < RUNWAY.w + 10; x += row.step * (0.85 + hash01(x, seed + ri) * 0.3)) {
      if (x > edge.left - gap && x < edge.right + gap) continue;
      const n = people.length;
      people.push({
        x: f(x + (hash01(n, seed + 2) - 0.5) * 8),
        y: f(row.y + (hash01(n, seed + 3) - 0.5) * 8),
        r: f(row.r * (0.9 + hash01(n, seed + 4) * 0.22)),
        tone: row.tone,
        phone: hash01(n, seed + 5) < 0.2,
        delay: f(hash01(n, seed + 6) * 3),
      });
    }
  });
  return people;
}

const TONES = ["#3a2450", "#2c1a3f", "#21122f", "#170c23"];

export function runwaySvg(seed = 1) {
  const { w, h, top, topL, topR, botL, botR } = RUNWAY;
  const people = crowdPeople(seed).map((p) => {
    const body = `<path d="M${f(p.x - p.r * 1.5)} ${f(p.y + p.r * 2.6)} Q${f(p.x - p.r * 1.4)} ${f(p.y + p.r * 0.7)} ${p.x} ${f(p.y + p.r * 0.8)} Q${f(p.x + p.r * 1.4)} ${f(p.y + p.r * 0.7)} ${f(p.x + p.r * 1.5)} ${f(p.y + p.r * 2.6)} Z"/>`;
    const head = `<circle cx="${p.x}" cy="${p.y}" r="${p.r}"/>`;
    const phone = p.phone
      ? `<rect x="${f(p.x + p.r * 0.5)}" y="${f(p.y - p.r * 2.1)}" width="${f(p.r * 0.7)}" height="${f(p.r * 1.1)}" rx="${f(p.r * 0.12)}" fill="#bfe4ff" class="phone" style="animation-delay:${p.delay}s"/>`
      : "";
    return `<g fill="${TONES[p.tone]}">${body}${head}</g>${phone}`;
  }).join("");
  return `<svg class="runway-art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="rw-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0511"/><stop offset=".7" stop-color="#150a22"/><stop offset="1" style="stop-color:var(--b, #5b2a6e)" stop-opacity=".28"/></linearGradient>
      <linearGradient id="rw-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a, #7a3a8e)"/><stop offset="1" style="stop-color:var(--b, #5b2a6e)"/></linearGradient>
      <linearGradient id="rw-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1740"/><stop offset=".55" stop-color="#150b24"/><stop offset="1" stop-color="#0d0618"/></linearGradient>
      <radialGradient id="rw-pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9c4" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9c4" stop-opacity="0"/></radialGradient>
      <filter id="rw-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <rect x="0" y="0" width="${w}" height="${top + 10}" fill="url(#rw-wall)"/>
    <rect x="${topL - 120}" y="${top - 150}" width="${topR - topL + 240}" height="140" rx="6" fill="url(#rw-screen)" opacity=".5"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${topL - 120 + 12 + i * 33}" y="${top - 142}" width="3" height="124" fill="#fff" opacity="${i % 2 ? 0.05 : 0.1}"/>`).join("")}
    <rect x="${topL - 120}" y="${top - 150}" width="${topR - topL + 240}" height="140" rx="6" fill="none" stroke="#ffffff" stroke-opacity=".25"/>
    <rect x="0" y="${top}" width="${w}" height="${h - top}" fill="#0d0618"/>
    <polygon points="${topL},${top} ${topR},${top} ${botR},${h} ${botL},${h}" fill="url(#rw-floor)"/>
    <ellipse cx="${w / 2}" cy="${h - 120}" rx="300" ry="60" fill="url(#rw-pool)"/>
    <polygon points="${topL},${top} ${topR},${top} ${botR},${h} ${botL},${h}" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>
    <g filter="url(#rw-glow)" opacity=".9">
      <line x1="${topL}" y1="${top}" x2="${botL}" y2="${h}" stroke="#ff9ed2" stroke-width="5"/>
      <line x1="${topR}" y1="${top}" x2="${botR}" y2="${h}" stroke="#ff9ed2" stroke-width="5"/>
    </g>
    <line x1="${topL}" y1="${top}" x2="${botL}" y2="${h}" stroke="#ffe3f2" stroke-width="2"/>
    <line x1="${topR}" y1="${top}" x2="${botR}" y2="${h}" stroke="#ffe3f2" stroke-width="2"/>
    <line x1="${w / 2}" y1="${top + 10}" x2="${w / 2}" y2="${h}" stroke="#fff" stroke-opacity=".16" stroke-width="3" stroke-dasharray="14 18"/>
    ${people}
  </svg>`;
}
