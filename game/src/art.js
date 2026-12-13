// All art is drawn in code: layered SVG silhouettes over a drowned-causeway
// backdrop (moon, flooded arcade arches, lantern posts, tide lines).
export function backdrop(tide = 'high', row = 0) {
  const water = tide === 'high' ? 470 : 520;
  const arches = Array.from({ length: 7 }, (_, i) => {
    const x = 30 + i * 185, h = 300 + ((i * 53 + row * 31) % 90);
    return `<path d="M${x} 640 V${640 - h} Q${x + 62} ${560 - h} ${x + 124} ${640 - h} V640 L${x + 96} 640 V${648 - h} Q${x + 62} ${592 - h} ${x + 28} ${648 - h} V640 Z" fill="#12283d" opacity="0.85"/>`;
  }).join('');
  const lanterns = [150, 470, 800, 1120].map((x, i) => `
    <line x1="${x}" y1="640" x2="${x}" y2="${400 + i * 14}" stroke="#0b1a29" stroke-width="7"/>
    <circle cx="${x}" cy="${392 + i * 14}" r="17" fill="#ffb84d" opacity="0.28"/>
    <rect x="${x - 9}" y="${380 + i * 14}" width="18" height="24" rx="4" fill="#ffd27a" stroke="#7a4a12" stroke-width="2"/>`).join('');
  const waves = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 173) % 1260, y = water + 26 + ((i * 37) % 120);
    return `<path d="M${x} ${y} q22 -9 44 0 q22 9 44 0" stroke="#7fd4e8" stroke-width="3" fill="none" opacity="${0.25 + (i % 4) * 0.13}"/>`;
  }).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d2b45"/><stop offset="0.55" stop-color="#17506e"/><stop offset="1" stop-color="#1d6a7d"/>
    </linearGradient><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a6f86"/><stop offset="1" stop-color="#0a3049"/>
    </linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="1090" cy="105" r="52" fill="#f4ead2"/><circle cx="1068" cy="92" r="46" fill="#0d2b45" opacity="0.24"/>
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 331) % 1280}" cy="${(i * 97) % 260}" r="${1 + (i % 3)}" fill="#dff3ff" opacity="0.7"/>`).join('')}
    ${arches}
    <rect y="${water}" width="1280" height="${720 - water}" fill="url(#sea)" opacity="0.92"/>
    <path d="M0 ${water} Q320 ${water - 16} 640 ${water} T1280 ${water} V720 H0 Z" fill="#155e78" opacity="0.55"/>
    ${waves}${lanterns}
    <path d="M60 720 L430 ${water + 40} H850 L1220 720 Z" fill="#274b5e" opacity="0.8"/>
    <path d="M430 ${water + 40} H850 L880 720 H400 Z" fill="#356278" opacity="0.65"/>
  </svg>`;
}
const BODIES = {
  gull: (h) => `<ellipse cx="60" cy="66" rx="34" ry="24" fill="hsl(${h} 30% 88%)"/><path d="M30 58 Q2 30 8 66 Q24 76 34 70Z" fill="hsl(${h} 35% 70%)"/><circle cx="88" cy="46" r="15" fill="#fff"/><path d="M100 46 L126 52 L101 58Z" fill="#f59e0b"/><circle cx="92" cy="43" r="3.4" fill="#122"/><path d="M52 88 L48 108 M70 88 L72 108" stroke="#f59e0b" stroke-width="4"/><rect x="36" y="34" width="26" height="17" rx="2" fill="#f7ead0" stroke="#b3543f" transform="rotate(-14 49 42)"/>`,
  crab: (h) => `<rect x="30" y="26" width="60" height="66" rx="9" fill="#b3312c"/><path d="M30 40 Q60 18 90 40" fill="#8f2622"/><rect x="42" y="52" width="36" height="7" rx="3" fill="#2b1a17"/><circle cx="48" cy="44" r="5" fill="#fff"/><circle cx="72" cy="44" r="5" fill="#fff"/><circle cx="48" cy="44" r="2.4" fill="#122"/><circle cx="72" cy="44" r="2.4" fill="#122"/><path d="M30 70 Q4 58 10 38 Q28 40 30 56 M90 70 Q116 58 110 38 Q92 40 90 56" fill="hsl(${h} 72% 52%)"/><path d="M34 92 L18 108 M50 94 L42 110 M72 94 L80 110 M88 92 L104 108" stroke="hsl(${h} 70% 45%)" stroke-width="6" stroke-linecap="round"/>`,
  wraith: (h) => `<path d="M60 14 Q94 20 92 62 L88 104 L74 90 L60 106 L46 90 L32 104 L28 62 Q26 20 60 14Z" fill="hsl(${h} 45% 82%)" opacity="0.94"/><rect x="38" y="42" width="44" height="30" rx="3" fill="#f7ead0" stroke="#8a6d4a"/><path d="M38 44 L60 60 L82 44" stroke="#8a6d4a" fill="none" stroke-width="2.4"/><circle cx="48" cy="34" r="4" fill="#241a3d"/><circle cx="72" cy="34" r="4" fill="#241a3d"/><path d="M50 84 q10 7 20 0" stroke="#5b4a8a" stroke-width="3" fill="none"/>`,
  eel: (h) => `<path d="M18 92 Q40 40 66 66 Q92 92 104 34" stroke="hsl(${h} 62% 42%)" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M18 92 Q40 40 66 66 Q92 92 104 34" stroke="hsl(${h} 75% 58%)" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="3 13"/><circle cx="105" cy="30" r="12" fill="hsl(${h} 62% 46%)"/><circle cx="109" cy="27" r="3" fill="#0d2018"/><path d="M112 36 l10 4 l-10 4" fill="#e8f6ee"/><path d="M84 12 l6 12 l-12 0 l7 12" stroke="#ffe066" stroke-width="3.4" fill="none"/>`,
  barnacle: (h) => `<path d="M60 16 L92 30 V66 Q92 94 60 108 Q28 94 28 66 V30Z" fill="hsl(${h} 42% 52%)"/><path d="M60 24 L84 35 V64 Q84 87 60 99 Q36 87 36 64 V35Z" fill="hsl(${h} 48% 66%)"/><circle cx="46" cy="52" r="9" fill="#e8dcc4"/><circle cx="74" cy="46" r="7" fill="#e8dcc4"/><circle cx="62" cy="74" r="10" fill="#e8dcc4"/><circle cx="46" cy="52" r="3.6" fill="#5c4a33"/><circle cx="62" cy="74" r="4" fill="#5c4a33"/><path d="M92 40 L112 16 M112 16 l-3 14 M112 16 l-13 5" stroke="#c9d6dd" stroke-width="5" stroke-linecap="round"/>`,
  jelly: (h) => `<path d="M26 58 Q28 18 60 16 Q92 18 94 58 Q78 48 60 58 Q42 48 26 58Z" fill="hsl(${h} 70% 72%)" opacity="0.92"/><rect x="44" y="30" width="32" height="22" rx="3" fill="#c99a63" stroke="#8a6238"/><path d="M44 41 H76 M60 30 V52" stroke="#8a6238" stroke-width="2.4"/><path d="M36 58 q-6 26 4 44 M52 58 q-4 30 4 50 M68 58 q4 30 -4 50 M84 58 q6 26 -4 44" stroke="hsl(${h} 75% 66%)" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="48" cy="24" r="3" fill="#3d1a33"/><circle cx="72" cy="24" r="3" fill="#3d1a33"/>`,
  keeper: (h) => `<path d="M38 110 L46 52 Q60 40 74 52 L82 110Z" fill="#24404f"/><circle cx="60" cy="36" r="16" fill="#cfe6dd"/><path d="M42 30 Q60 8 78 30 L84 22 Q60 2 36 22Z" fill="#17303d"/><circle cx="54" cy="36" r="2.8" fill="#123"/><circle cx="66" cy="36" r="2.8" fill="#123"/><path d="M82 58 L102 44" stroke="#24404f" stroke-width="9" stroke-linecap="round"/><rect x="94" y="30" width="22" height="28" rx="5" fill="#ffd27a" stroke="#7a4a12" stroke-width="3"/><circle cx="105" cy="44" r="20" fill="#ffb84d" opacity="0.3"/><path d="M46 78 q14 8 28 0" stroke="#7fd4e8" stroke-width="3" fill="none"/>`,
  admiral: (h) => `<path d="M34 112 L42 54 Q60 42 78 54 L86 112Z" fill="hsl(${h} 58% 30%)"/><path d="M42 54 L60 84 L78 54" fill="#e8dcc4"/><circle cx="60" cy="34" r="17" fill="#d9e6e2"/><path d="M36 28 Q60 4 84 28 L88 18 Q60 -2 32 18Z" fill="hsl(${h} 60% 22%)"/><rect x="48" y="8" width="24" height="8" rx="3" fill="#d9a441"/><circle cx="53" cy="34" r="3" fill="#0e2233"/><circle cx="67" cy="34" r="3" fill="#0e2233"/><path d="M50 46 q10 6 20 0" stroke="#5c7a86" stroke-width="4" fill="none"/><path d="M96 20 V86 M82 70 Q84 94 96 94 Q108 94 110 70 M82 70 l-6 -8 M110 70 l6 -8" stroke="#d9a441" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="48" cy="66" r="4" fill="#d9a441"/><circle cx="72" cy="66" r="4" fill="#d9a441"/>`,
  postmaster: () => `<rect x="26" y="30" width="68" height="82" rx="12" fill="#a52a26"/><path d="M26 46 Q60 16 94 46" fill="#7e1f1c"/><rect x="40" y="58" width="40" height="9" rx="4" fill="#1d1210"/><circle cx="47" cy="50" r="6" fill="#ffe9a8"/><circle cx="73" cy="50" r="6" fill="#ffe9a8"/><circle cx="47" cy="50" r="2.6" fill="#20130a"/><circle cx="73" cy="50" r="2.6" fill="#20130a"/><path d="M42 88 q18 10 36 0" stroke="#f2c14e" stroke-width="4" fill="none"/><path d="M26 66 Q2 54 8 28 M94 66 Q118 54 112 28" stroke="#7e1f1c" stroke-width="13" fill="none" stroke-linecap="round"/><rect x="0" y="12" width="24" height="16" rx="2" fill="#f7ead0" transform="rotate(-18 12 20)"/><rect x="96" y="12" width="24" height="16" rx="2" fill="#f7ead0" transform="rotate(18 108 20)"/><path d="M40 112 q6 8 12 0 M68 112 q6 8 12 0" stroke="#7fd4e8" stroke-width="4" fill="none"/>`,
};
export function foeArt(kind, hue) {
  return `<svg viewBox="0 0 120 120" class="foe-art" aria-hidden="true">
    <ellipse cx="60" cy="112" rx="40" ry="7" fill="#06202f" opacity="0.5"/>
    ${(BODIES[kind] || BODIES.gull)(hue)}</svg>`;
}
export function maraArt() {
  return `<svg viewBox="0 0 120 120" class="foe-art" aria-hidden="true">
    <ellipse cx="60" cy="112" rx="36" ry="7" fill="#06202f" opacity="0.5"/>
    <path d="M40 112 L47 56 Q60 46 73 56 L80 112Z" fill="#c7512f"/>
    <path d="M47 56 L60 88 L73 56" fill="#f2c14e"/>
    <circle cx="60" cy="38" r="16" fill="#f2c9a4"/>
    <path d="M42 34 Q46 12 62 14 Q80 16 78 36 Q70 24 58 25 Q46 26 42 34Z" fill="#3a2a3f"/>
    <circle cx="54" cy="38" r="2.8" fill="#241722"/><circle cx="66" cy="38" r="2.8" fill="#241722"/>
    <path d="M54 47 q6 4 12 0" stroke="#8a4a3a" stroke-width="2.6" fill="none"/>
    <rect x="24" y="62" width="30" height="36" rx="5" fill="#7a4a2a" transform="rotate(-8 39 80)"/>
    <rect x="29" y="56" width="22" height="15" rx="2" fill="#f7ead0" transform="rotate(-16 40 63)"/>
    <path d="M78 62 L98 48" stroke="#c7512f" stroke-width="9" stroke-linecap="round"/>
    <rect x="92" y="34" width="20" height="25" rx="5" fill="#ffd27a" stroke="#7a4a12" stroke-width="3"/>
    <circle cx="102" cy="46" r="19" fill="#ffb84d" opacity="0.3"/>
    <path d="M84 52 L104 66" stroke="#dfe9ec" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}
export function cardArt(kind) {
  const glyph = {
    knife: '🗡️', coat: '🧥', seal: '🕯️', hook: '🪝', wave: '🌊', ink: '🖋️', mail: '✉️',
    lantern: '🏮', letter: '💌', ward: '🧂', spiral: '🌀', receipt: '🧾', horse: '🐎',
    box: '📬', crab: '🦀', storm: '⛈️', book: '📖', bell: '🔔', parcel: '📦',
    tower: '🗼', return: '↩️', crown: '👑',
  }[kind] || '✉️';
  return `<span class="card-glyph">${glyph}</span>`;
}
