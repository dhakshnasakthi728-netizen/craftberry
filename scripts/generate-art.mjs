/**
 * CRAFTBERRY original craft illustration generator.
 * Produces free, original SVG product art & decorative elements — no stock images,
 * no paid assets. Run with: node scripts/generate-art.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'art');
mkdirSync(outDir, { recursive: true });

const defs = `
  <defs>
    <filter id="paper" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="noise"/>
      <feColorMatrix type="saturate" values="0" in="noise" result="mono"/>
      <feComponentTransfer in="mono" result="soft"><feFuncA type="linear" slope="0.06"/></feComponentTransfer>
      <feBlend in="SourceGraphic" in2="soft" mode="multiply"/>
    </filter>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#8A674E" flood-opacity="0.16"/>
    </filter>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFDF8"/><stop offset="100%" stop-color="#FDF1F4"/>
    </linearGradient>
  </defs>`;

const flower = (x, y, r = 22, petal = '#F5C3D1', center = '#E8B66B', petals = 6) => {
  let out = `<g transform="translate(${x} ${y})">`;
  for (let i = 0; i < petals; i++) {
    const a = (360 / petals) * i;
    out += `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.42}" ry="${r * 0.66}" fill="${petal}" transform="rotate(${a})" opacity="0.95"/>`;
  }
  out += `<circle r="${r * 0.34}" fill="${center}"/><circle r="${r * 0.14}" fill="#FFFDF8" opacity="0.7"/></g>`;
  return out;
};

const leaf = (x, y, rot = 0, scale = 1, color = '#B7C9A8') =>
  `<path d="M0 0 C18 -22 44 -18 52 0 C40 20 16 22 0 0 Z" fill="${color}" transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})"/>`;

const sparkle = (x, y, s = 1, color = '#E99BB2') =>
  `<path d="M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10 Z" fill="${color}" opacity="0.8" transform="translate(${x} ${y}) scale(${s})"/>`;

const scallops = (color = '#F5C3D1') => {
  let d = '';
  for (let x = 40; x <= 760; x += 60) d += `<circle cx="${x}" cy="40" r="30" fill="${color}" opacity="0.55"/>`;
  return `<g>${d}<rect x="0" y="40" width="800" height="720" fill="${color}" opacity="0.18"/></g>`;
};

const frame = (bgTint, scallopColor, body, cornerPetal) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img">
  ${defs}
  <rect width="800" height="800" rx="56" fill="url(#bg)"/>
  ${scallops(scallopColor)}
  <rect x="46" y="46" width="708" height="708" rx="44" fill="${bgTint}" opacity="0.55" stroke="#EDE1D5" stroke-width="3"/>
  <g opacity="0.75">
    ${flower(96, 112, 20, cornerPetal, '#E8B66B', 5)}
    ${flower(710, 686, 22, cornerPetal, '#E8B66B', 5)}
    ${leaf(116, 700, -30, 0.7)}
    ${leaf(640, 90, 150, 0.7)}
    ${sparkle(700, 140, 1.2, '#C5AEE5')}
    ${sparkle(110, 620, 1, '#E99BB2')}
  </g>
  <g filter="url(#shadow)">${body}</g>
  <rect width="800" height="800" rx="56" fill="transparent" filter="url(#paper)"/>
  <text x="400" y="742" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="26" fill="#8A674E" opacity="0.72">handmade with love · craftberry</text>
</svg>`;

const yarnTexture = (cx, cy, r, color) => {
  let lines = '';
  for (let i = -r + 14; i < r; i += 16) {
    const half = Math.sqrt(Math.max(0, r * r - i * i));
    lines += `<path d="M ${cx - half} ${cy + i} Q ${cx} ${cy + i - 11} ${cx + half} ${cy + i}" fill="none" stroke="#FFFDF8" stroke-width="2" opacity="0.35"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>${lines}`;
};

const bouquet = (wrap = '#EDE1D5', petals = ['#E99BB2', '#F5C3D1', '#C5AEE5', '#F7B893']) => `
  ${leaf(300, 380, -125, 1.2)}${leaf(460, 390, -55, 1.2, '#CFD9C2')}
  <path d="M330 420 L470 420 L430 630 Q400 660 370 630 Z" fill="${wrap}" stroke="#DCC7B2" stroke-width="4"/>
  <path d="M340 450 Q400 480 460 450" fill="none" stroke="#C75478" stroke-width="5" stroke-dasharray="8 8"/>
  <path d="M400 420 L400 250 M340 420 L315 280 M460 420 L485 285" stroke="#8A674E" stroke-width="7" stroke-linecap="round"/>
  ${flower(400, 235, 56, petals[0], '#E8B66B', 7)}
  ${flower(300, 300, 46, petals[1], '#E8B66B', 6)}
  ${flower(500, 305, 46, petals[2], '#E8B66B', 6)}
  ${flower(355, 345, 38, petals[3], '#E8B66B', 6)}
  ${flower(455, 350, 38, petals[0], '#E8B66B', 6)}
  ${flower(400, 315, 32, '#FFFDF8', '#E8B66B', 5)}`;

const bear = () => `
  ${yarnTexture(400, 420, 150, '#C5AEE5')}
  <circle cx="290" cy="300" r="52" fill="#C5AEE5"/><circle cx="510" cy="300" r="52" fill="#C5AEE5"/>
  <circle cx="290" cy="300" r="28" fill="#FBE0E8"/><circle cx="510" cy="300" r="28" fill="#FBE0E8"/>
  <circle cx="400" cy="430" r="118" fill="#DDD0F0"/>
  <ellipse cx="400" cy="455" rx="62" ry="52" fill="#FDF7EE"/>
  <circle cx="360" cy="408" r="9" fill="#503A2B"/><circle cx="440" cy="408" r="9" fill="#503A2B"/>
  <ellipse cx="400" cy="435" rx="14" ry="10" fill="#8A674E"/>
  <path d="M385 452 Q400 466 415 452" fill="none" stroke="#8A674E" stroke-width="4" stroke-linecap="round"/>
  ${flower(400, 560, 30, '#F5C3D1', '#E8B66B', 5)}
  <path d="M280 560 Q255 635 315 635 M520 560 Q545 635 485 635" fill="none" stroke="#C5AEE5" stroke-width="38" stroke-linecap="round"/>`;

const coasters = () => `
  <g transform="rotate(-14 310 430)"><circle cx="310" cy="430" r="110" fill="#FDF7EE" stroke="#DCC7B2" stroke-width="8"/>
    ${flower(310, 430, 44, '#E99BB2', '#E8B66B', 6)}${leaf(320, 470, 20, 0.65)}</g>
  <g transform="rotate(12 490 430)"><circle cx="490" cy="430" r="110" fill="#FFFDF8" stroke="#EDE1D5" stroke-width="8"/>
    ${flower(490, 430, 42, '#C5AEE5', '#E8B66B', 7)}${leaf(495, 470, -20, 0.6)}</g>
  <circle cx="400" cy="350" r="98" fill="#FBE0E8" stroke="#F5C3D1" stroke-width="7" opacity="0.96"/>
  ${flower(400, 350, 40, '#F7B893', '#C75478', 6)}
  ${sparkle(270, 290, 1.3, '#C5AEE5')}${sparkle(540, 290, 1.1, '#E99BB2')}`;

const jewellery = () => `
  <path d="M290 270 Q400 205 510 270" fill="none" stroke="#C68B59" stroke-width="12" stroke-linecap="round"/>
  <path d="M290 270 Q400 440 510 270" fill="none" stroke="#C68B59" stroke-width="10"/>
  ${flower(400, 420, 46, '#E8A87C', '#FDF7EE', 6)}
  ${leaf(360, 450, -35, 0.7)}${leaf(440, 450, -145, 0.7)}
  <circle cx="400" cy="420" r="12" fill="#FFFDF8"/>
  <g transform="translate(285 545)"><circle r="14" fill="#FFFDF8" stroke="#DCC7B2" stroke-width="3"/>
    <path d="M0 14 L0 68" stroke="#C68B59" stroke-width="4"/><ellipse cy="92" rx="26" ry="34" fill="#E8A87C"/>
    <circle cy="86" r="10" fill="#FFFDF8"/></g>
  <g transform="translate(515 545)"><circle r="14" fill="#FFFDF8" stroke="#DCC7B2" stroke-width="3"/>
    <path d="M0 14 L0 68" stroke="#C68B59" stroke-width="4"/><ellipse cy="92" rx="26" ry="34" fill="#E8A87C"/>
    <circle cy="86" r="10" fill="#FFFDF8"/></g>`;

const wallHanging = () => `
  <path d="M170 250 Q400 210 630 250" fill="none" stroke="#8A674E" stroke-width="9" stroke-linecap="round"/>
  <rect x="250" y="265" width="300" height="95" rx="20" fill="#FDF7EE" stroke="#DCC7B2" stroke-width="4"/>
  <text x="400" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="52" fill="#C75478">Craftberry</text>
  ${[210, 260, 310, 360, 410, 460, 510, 560, 590].map((x, i) => `<path d="M${x} 355 Q${x + (i % 2 ? 12 : -12)} 480 ${x} ${580 + (i % 3) * 22}" fill="none" stroke="${['#E99BB2', '#C5AEE5', '#F7B893', '#DDD0F0'][i % 4]}" stroke-width="13" stroke-linecap="round"/>`).join('')}
  ${flower(210, 560, 24, '#F5C3D1', '#E8B66B', 5)}${flower(590, 585, 24, '#C5AEE5', '#E8B66B', 5)}`;

const wildflowers = () => `
  <path d="M360 630 Q380 430 340 260 M400 630 Q410 420 410 220 M440 630 Q430 430 480 265" fill="none" stroke="#8FA77D" stroke-width="7" stroke-linecap="round"/>
  ${leaf(375, 500, -150, 0.8)}${leaf(430, 470, -25, 0.8)}
  ${flower(340, 250, 42, '#FFFDF8', '#E8B66B', 8)}
  ${flower(410, 215, 48, '#F7B893', '#8A674E', 7)}
  ${flower(480, 260, 40, '#C5AEE5', '#E8B66B', 6)}
  ${flower(310, 350, 30, '#E99BB2', '#E8B66B', 6)}
  ${flower(500, 360, 30, '#FFFDF8', '#E8B66B', 6)}
  <path d="M320 560 Q400 600 480 560 L455 660 Q400 685 345 660 Z" fill="#EDE1D5" stroke="#DCC7B2" stroke-width="4"/>
  <path d="M345 580 Q400 605 455 580" fill="none" stroke="#C75478" stroke-width="5"/>`;

const crochetCoasters = () => `
  ${[0, 1, 2].map((i) => {
    const x = 290 + i * 110; const y = 400 + (i === 1 ? -55 : 45); const c = ['#F5C3D1', '#C5AEE5', '#FCD4BC'][i];
    return `<g transform="translate(${x} ${y})"><circle r="98" fill="${c}" stroke="#FFFDF8" stroke-width="5" stroke-dasharray="10 7"/>
      <circle r="72" fill="none" stroke="#FFFDF8" stroke-width="4" stroke-dasharray="8 6" opacity="0.8"/>
      <circle r="44" fill="none" stroke="#FFFDF8" stroke-width="4" stroke-dasharray="6 6" opacity="0.8"/>
      ${flower(0, 0, 24, '#FFFDF8', '#E8B66B', 6)}</g>`;
  }).join('')}`;

const keychain = () => `
  <circle cx="400" cy="240" r="46" fill="none" stroke="#C68B59" stroke-width="11"/>
  <path d="M400 286 L400 330" stroke="#C68B59" stroke-width="7"/>
  <circle cx="400" cy="450" r="132" fill="#FBE0E8" stroke="#F5C3D1" stroke-width="10"/>
  <circle cx="400" cy="450" r="110" fill="#FFFDF8" opacity="0.75"/>
  ${flower(400, 445, 56, '#E99BB2', '#E8B66B', 7)}
  ${leaf(430, 495, -20, 0.8)}${sparkle(320, 380, 1.2, '#C5AEE5')}${sparkle(485, 510, 1, '#F7B893')}`;

const earrings = () => `
  <g transform="translate(305 300)"><circle r="18" fill="none" stroke="#C68B59" stroke-width="6"/>
    <path d="M0 18 L0 95" stroke="#C68B59" stroke-width="5"/>
    <circle cy="150" r="54" fill="#F5C3D1" stroke="#E99BB2" stroke-width="4"/>
    <circle cy="150" r="22" fill="#FFFDF8"/><circle cy="150" r="10" fill="#E8B66B"/></g>
  <g transform="translate(495 300)"><circle r="18" fill="none" stroke="#C68B59" stroke-width="6"/>
    <path d="M0 18 L0 95" stroke="#C68B59" stroke-width="5"/>
    <circle cy="150" r="54" fill="#DDD0F0" stroke="#C5AEE5" stroke-width="4"/>
    <circle cy="150" r="22" fill="#FFFDF8"/><circle cy="150" r="10" fill="#E8B66B"/></g>
  ${sparkle(400, 420, 1.4, '#E99BB2')}`;

const macrame = () => `
  <path d="M240 230 L560 230" stroke="#8A674E" stroke-width="12" stroke-linecap="round"/>
  ${[270, 330, 390, 450, 510].map((x, i) => `<path d="M${x} 235 Q${x - 45} 380 ${400 + (i - 2) * 18} 500 Q${x + 45} 380 ${x} 235" fill="none" stroke="#EDE1D5" stroke-width="9"/>`).join('')}
  <circle cx="400" cy="495" r="48" fill="#E88C5D" opacity="0.85"/>
  ${leaf(400, 480, -120, 0.8)}${leaf(400, 480, -60, 0.8)}${leaf(400, 480, -15, 0.7, '#A8BE96')}
  <path d="M240 290 Q400 330 560 290" fill="none" stroke="#DCC7B2" stroke-width="6"/>`;

const cards = () => `
  <g transform="rotate(-10 340 410)"><rect x="225" y="265" width="240" height="300" rx="18" fill="#FFFDF8" stroke="#EDE1D5" stroke-width="4"/>
    ${flower(345, 395, 50, '#E99BB2', '#E8B66B', 6)}${leaf(360, 440, -25, 0.7)}
    <text x="345" y="515" text-anchor="middle" font-family="Caveat, cursive" font-size="30" fill="#8A674E">for you ♡</text></g>
  <g transform="rotate(9 475 420)"><rect x="365" y="285" width="240" height="300" rx="18" fill="#F7F4FB" stroke="#DDD0F0" stroke-width="4"/>
    ${flower(485, 410, 45, '#C5AEE5', '#E8B66B', 7)}
    <text x="485" y="525" text-anchor="middle" font-family="Caveat, cursive" font-size="30" fill="#6B5196">with love</text></g>`;

const trinket = () => `
  <path d="M235 430 Q400 355 565 430 Q545 610 400 620 Q255 610 235 430 Z" fill="#FBE0E8" stroke="#F5C3D1" stroke-width="8"/>
  <ellipse cx="400" cy="430" rx="165" ry="55" fill="#FFFDF8" opacity="0.75"/>
  <text x="400" y="515" text-anchor="middle" font-family="Georgia, serif" font-size="86" fill="#C75478">C</text>
  ${flower(300, 470, 26, '#E99BB2', '#E8B66B', 5)}${flower(500, 470, 26, '#C5AEE5', '#E8B66B', 5)}
  ${sparkle(400, 355, 1.4, '#E8B66B')}`;

const giftBox = () => `
  <rect x="250" y="370" width="300" height="250" rx="24" fill="#F5C3D1" stroke="#E99BB2" stroke-width="5"/>
  <rect x="230" y="325" width="340" height="70" rx="18" fill="#FBE0E8" stroke="#E99BB2" stroke-width="5"/>
  <rect x="380" y="325" width="40" height="295" fill="#C75478" opacity="0.85"/>
  <path d="M400 325 C330 240 270 290 400 325 C530 290 470 240 400 325 Z" fill="#C75478"/>
  ${flower(320, 500, 30, '#FFFDF8', '#E8B66B', 6)}${flower(480, 500, 30, '#FFFDF8', '#E8B66B', 6)}
  ${sparkle(600, 290, 1.3, '#C5AEE5')}`;

const candle = () => `
  <rect x="280" y="355" width="240" height="265" rx="26" fill="#FFF1E4" stroke="#FCD4BC" stroke-width="6"/>
  <ellipse cx="400" cy="355" rx="120" ry="28" fill="#FDF7EE" stroke="#FCD4BC" stroke-width="5"/>
  <path d="M400 350 Q375 300 400 255 Q425 300 400 350 Z" fill="#F7B893"/>
  <path d="M400 340 Q388 310 400 282 Q412 310 400 340 Z" fill="#FFF4C2"/>
  ${flower(345, 490, 34, '#E99BB2', '#E8B66B', 6)}${flower(455, 520, 28, '#C5AEE5', '#E8B66B', 6)}
  ${leaf(370, 535, -20, 0.7)}`;

const popupCard = () => `
  <rect x="220" y="380" width="360" height="220" rx="20" fill="#FFFDF8" stroke="#EDE1D5" stroke-width="5"/>
  <path d="M310 380 Q310 250 400 250 Q490 250 490 380" fill="#FBE0E8" stroke="#E99BB2" stroke-width="5"/>
  ${flower(400, 330, 44, '#E99BB2', '#E8B66B', 6)}
  ${flower(310, 420, 26, '#C5AEE5', '#E8B66B', 5)}${flower(490, 420, 26, '#F7B893', '#E8B66B', 5)}
  <text x="400" y="555" text-anchor="middle" font-family="Caveat, cursive" font-size="32" fill="#8A674E">a little note for you</text>`;

const bunny = () => `
  <ellipse cx="350" cy="250" rx="42" ry="115" fill="#FDF7EE" stroke="#DCC7B2" stroke-width="5" transform="rotate(-12 350 250)"/>
  <ellipse cx="450" cy="250" rx="42" ry="115" fill="#FDF7EE" stroke="#DCC7B2" stroke-width="5" transform="rotate(12 450 250)"/>
  <ellipse cx="350" cy="250" rx="20" ry="78" fill="#FBE0E8" transform="rotate(-12 350 250)"/>
  <ellipse cx="450" cy="250" rx="20" ry="78" fill="#FBE0E8" transform="rotate(12 450 250)"/>
  <circle cx="400" cy="430" r="125" fill="#FDF7EE" stroke="#DCC7B2" stroke-width="5"/>
  <circle cx="360" cy="415" r="9" fill="#503A2B"/><circle cx="440" cy="415" r="9" fill="#503A2B"/>
  <ellipse cx="400" cy="445" rx="13" ry="10" fill="#DB7292"/>
  <path d="M385 460 Q400 474 415 460" fill="none" stroke="#8A674E" stroke-width="4" stroke-linecap="round"/>
  <path d="M280 555 Q400 600 520 555 L500 650 Q400 680 300 650 Z" fill="#F5C3D1" stroke="#E99BB2" stroke-width="5"/>
  ${flower(400, 610, 30, '#FFFDF8', '#E8B66B', 6)}`;

const artworks = [
  { bg: '#FDF1F4', scallop: '#F5C3D1', petal: '#E99BB2', body: bouquet('#EDE1D5', ['#E99BB2', '#F5C3D1', '#C5AEE5', '#F7B893']) },
  { bg: '#F7F4FB', scallop: '#DDD0F0', petal: '#C5AEE5', body: bear() },
  { bg: '#FFF6F0', scallop: '#FCD4BC', petal: '#F7B893', body: coasters() },
  { bg: '#FFF6F0', scallop: '#FCD4BC', petal: '#E8A87C', body: jewellery() },
  { bg: '#FDF1F4', scallop: '#F5C3D1', petal: '#E99BB2', body: wallHanging() },
  { bg: '#FFF6F0', scallop: '#FCD4BC', petal: '#F7B893', body: wildflowers() },
  { bg: '#F7F4FB', scallop: '#DDD0F0', petal: '#C5AEE5', body: crochetCoasters() },
  { bg: '#FDF1F4', scallop: '#F5C3D1', petal: '#E99BB2', body: keychain() },
  { bg: '#F7F4FB', scallop: '#DDD0F0', petal: '#C5AEE5', body: earrings() },
  { bg: '#F7F1EB', scallop: '#EDE1D5', petal: '#DCC7B2', body: macrame() },
  { bg: '#FDF1F4', scallop: '#F5C3D1', petal: '#E99BB2', body: cards() },
  { bg: '#FDF1F4', scallop: '#F5C3D1', petal: '#E99BB2', body: trinket() },
  { bg: '#FFF6F0', scallop: '#FCD4BC', petal: '#F7B893', body: giftBox() },
  { bg: '#FFF6F0', scallop: '#FCD4BC', petal: '#F7B893', body: candle() },
  { bg: '#F7F4FB', scallop: '#DDD0F0', petal: '#C5AEE5', body: popupCard() },
  { bg: '#FDF1F4', scallop: '#F5C3D1', petal: '#E99BB2', body: bunny() },
];

artworks.forEach((art, index) => {
  const name = `product-${String(index + 1).padStart(2, '0')}.svg`;
  writeFileSync(join(outDir, name), frame(art.bg, art.scallop, art.body, art.petal), 'utf8');
});

const favicon = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="32" fill="#FDF1F4"/>
  <circle cx="64" cy="64" r="52" fill="#FBE0E8"/>
  ${flower(64, 64, 34, '#E99BB2', '#E8B66B', 6)}
</svg>`;
writeFileSync(join(root, 'public', 'favicon.svg'), favicon, 'utf8');

console.log(`Generated ${artworks.length} product illustrations + favicon in public/art`);
