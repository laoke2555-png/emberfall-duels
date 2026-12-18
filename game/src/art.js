/* Emberfall Duels — all art is hand-drawn inline SVG: suit skies, creature
   silhouettes, keeper portraits and the candle-lit backdrop. No images,
   no fonts, no network. */
'use strict';

const SUIT_SKY = {
  ember: ['#ffd9a0', '#f28c3c', '#8a2d12'],
  tide:  ['#c8f2f2', '#4fa8c8', '#14486e'],
  thorn: ['#eef7c0', '#8fbf5a', '#2c5c2a'],
  star:  ['#e6d4ff', '#8a63d6', '#2c1660'],
};

function skyDefs(suit, id) {
  const c = SUIT_SKY[suit];
  return `<defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/>
    <stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>
    <rect width="200" height="140" fill="url(#sky-${id})"/>`;
}
function stars(n, seed) {
  let s = '', x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    const px = x % 200, py = (x >> 3) % 90, r = 1 + (x % 3) * 0.7;
    s += `<circle cx="${px}" cy="${py}" r="${r}" fill="#fff" opacity="${0.35 + (x % 50) / 90}"/>`;
  }
  return s;
}
function hills(dark, light) {
  return `<path d="M0 108 Q50 84 104 100 T200 94 V140 H0Z" fill="${light}" opacity=".55"/>
          <path d="M0 124 Q64 104 128 118 T200 114 V140 H0Z" fill="${dark}" opacity=".8"/>`;
}

/* One silhouette per art kind, drawn on a 200x140 stage. */
const CREATURES = {
  imp: `<circle cx="100" cy="78" r="34" fill="#5c1e08"/><path d="M74 56 L58 22 L88 44Z M126 56 L142 22 L112 44Z" fill="#5c1e08"/>
    <circle cx="86" cy="74" r="6" fill="#ffd98a"/><circle cx="114" cy="74" r="6" fill="#ffd98a"/>
    <path d="M82 96 Q100 110 118 96" stroke="#ffd98a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M100 30 q10 14 0 26 q-10-12 0-26" fill="#ffe9bb"/>`,
  fox: `<path d="M40 118 Q30 70 78 58 L150 66 Q172 70 168 92 L120 118Z" fill="#7a2d12"/>
    <path d="M138 62 L168 30 L172 74Z M118 58 L128 22 L150 54Z" fill="#7a2d12"/>
    <path d="M150 66 L196 82 L158 96Z" fill="#a84a1e"/><circle cx="152" cy="70" r="5" fill="#ffe9bb"/>
    <path d="M44 112 Q6 108 14 76 Q40 84 52 100Z" fill="#e06a1e"/><path d="M14 76 Q26 82 34 92 Q20 94 14 76" fill="#ffe9bb"/>
    <rect x="70" y="106" width="11" height="26" rx="5" fill="#5c1e08"/><rect x="128" y="106" width="11" height="26" rx="5" fill="#5c1e08"/>`,
  knight: `<path d="M100 18 L126 34 V78 Q126 104 100 118 Q74 104 74 78 V34Z" fill="#6e3410"/>
    <path d="M100 26 L118 38 V76 Q118 96 100 108 Q82 96 82 76 V38Z" fill="#c8ccd4"/>
    <rect x="88" y="52" width="24" height="7" rx="3" fill="#2c1660"/>
    <path d="M100 18 q22-14 34 2 q-18 2-28 10Z" fill="#d63c2a"/>
    <path d="M58 66 L74 60 V104 Q64 112 54 104Z" fill="#8a4d10"/><circle cx="64" cy="82" r="8" fill="#ffd98a"/>`,
  golem: `<path d="M58 132 L66 62 Q68 38 100 36 Q132 38 134 62 L142 132Z" fill="#4a2410"/>
    <path d="M66 62 L30 96 L44 112 L68 92Z M134 62 L170 96 L156 112 L132 92Z" fill="#4a2410"/>
    <path d="M78 66 L96 84 L84 104 M112 58 L104 86 L124 102" stroke="#ff9a3c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="86" cy="52" r="5" fill="#ffd98a"/><circle cx="114" cy="52" r="5" fill="#ffd98a"/>`,
  phoenix: `<path d="M88 58 Q30 14 8 58 Q44 58 66 84 Q40 78 24 96 Q58 102 86 92Z" fill="#e06a1e"/>
    <path d="M112 58 Q170 14 192 58 Q156 58 134 84 Q160 78 176 96 Q142 102 114 92Z" fill="#e06a1e"/>
    <path d="M100 40 Q124 66 114 106 Q108 122 100 122 Q92 122 86 106 Q76 66 100 40Z" fill="#a82d12"/>
    <path d="M100 62 Q112 82 106 108 Q100 116 94 108 Q88 82 100 62Z" fill="#f0a63e"/>
    <path d="M90 114 Q70 134 50 138 Q78 142 94 126 M110 114 Q130 134 150 138 Q122 142 106 126" fill="#f0a63e"/>
    <circle cx="100" cy="38" r="14" fill="#c8431a"/><path d="M111 38 L132 45 L111 52Z" fill="#ffd98a"/>
    <path d="M90 28 q-6-18 6-28 q4 16 10 22 q8-12 18-14 q-4 14-14 20Z" fill="#ffd98a"/><circle cx="104" cy="36" r="3.4" fill="#fff3d0"/>`,
  flame: `<path d="M100 12 Q138 58 126 96 Q116 126 100 126 Q84 126 74 96 Q62 58 100 12Z" fill="#e06a1e"/>
    <path d="M100 52 Q120 78 112 102 Q106 118 100 118 Q94 118 88 102 Q80 78 100 52Z" fill="#ffd98a"/>`,
  storm: `<path d="M20 128 Q60 60 104 84 Q140 40 182 78 L168 128Z" fill="#8a2d12" opacity=".85"/>
    <path d="M44 128 Q84 74 122 96 Q152 64 184 96 L176 128Z" fill="#e06a1e"/>
    <circle cx="60" cy="52" r="7" fill="#ffd98a"/><circle cx="104" cy="34" r="5" fill="#ffe9bb"/><circle cx="148" cy="54" r="8" fill="#f0a63e"/>`,
  sprite: `<circle cx="100" cy="76" r="40" fill="rgba(230,250,255,.5)"/><circle cx="100" cy="76" r="40" fill="none" stroke="#eafcff" stroke-width="3"/>
    <circle cx="84" cy="58" r="11" fill="rgba(255,255,255,.75)"/>
    <circle cx="88" cy="78" r="5" fill="#14486e"/><circle cx="112" cy="78" r="5" fill="#14486e"/>
    <path d="M90 94 Q100 102 110 94" stroke="#14486e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="46" cy="44" r="10" fill="rgba(230,250,255,.45)"/><circle cx="158" cy="104" r="13" fill="rgba(230,250,255,.4)"/>`,
  owl: `<ellipse cx="100" cy="82" rx="42" ry="48" fill="#2c5c7a"/>
    <path d="M64 48 L58 20 L86 38Z M136 48 L142 20 L114 38Z" fill="#2c5c7a"/>
    <circle cx="82" cy="70" r="15" fill="#eafcff"/><circle cx="118" cy="70" r="15" fill="#eafcff"/>
    <circle cx="82" cy="70" r="7" fill="#10283c"/><circle cx="118" cy="70" r="7" fill="#10283c"/>
    <path d="M94 86 L106 86 L100 98Z" fill="#f0a63e"/>
    <path d="M74 112 Q100 124 126 112" stroke="#9fd4e8" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  coral: `<path d="M100 132 V66 M100 92 L66 60 M100 80 L136 48 M66 60 L52 34 M136 48 L150 24 M100 66 L84 36" stroke="#d65c7a" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="32" r="10" fill="#f28cae"/><circle cx="150" cy="22" r="10" fill="#f28cae"/><circle cx="84" cy="34" r="9" fill="#f28cae"/>
    <circle cx="90" cy="104" r="5" fill="#fff"/><circle cx="112" cy="104" r="5" fill="#fff"/>
    <path d="M60 132 Q100 118 140 132 L140 140 L60 140Z" fill="#8a3d54"/>`,
  serpent: `<path d="M16 112 Q52 62 92 92 Q128 118 158 74 Q172 52 190 56" stroke="#1c6e7a" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M16 112 Q52 62 92 92 Q128 118 158 74" stroke="#4fc8c0" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M172 40 L196 52 L174 68Z" fill="#1c6e7a"/><circle cx="178" cy="52" r="4.4" fill="#ffe9bb"/>
    <path d="M60 74 L48 46 L78 62Z M116 96 L112 66 L136 86Z" fill="#f0a63e"/>`,
  whale: `<path d="M28 84 Q40 44 104 42 Q160 44 172 78 Q160 112 100 114 Q42 112 28 84Z" fill="#2c6ea8"/>
    <path d="M36 96 Q100 122 164 92 Q150 116 100 118 Q52 116 36 96Z" fill="#c8e8f2"/>
    <path d="M160 66 L196 40 L192 84Z" fill="#2c6ea8"/><circle cx="66" cy="76" r="6" fill="#0d2c44"/>
    <path d="M96 42 q-4-20 10-30 M108 42 q4-18 18-24" stroke="#bfe9ff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  rain: `<ellipse cx="100" cy="48" rx="52" ry="26" fill="#eafcff"/><ellipse cx="66" cy="58" rx="34" ry="20" fill="#c8e8f2"/>
    <path d="M56 88 l-8 26 M92 92 l-8 26 M128 88 l-8 26 M160 84 l-8 22" stroke="#7ac8ee" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 116 q10 12 0 20 q-10-8 0-20" fill="#8df0a4"/>`,
  frost: `<g stroke="#eafcff" stroke-width="7" stroke-linecap="round">
    <path d="M100 18 V122 M52 46 L148 94 M148 46 L52 94"/>
    <path d="M100 18 l-14 16 M100 18 l14 16 M100 122 l-14-16 M100 122 l14-16"/></g>
    <circle cx="100" cy="70" r="11" fill="#bfe9ff"/>`,
  wave: `<path d="M8 128 Q30 52 96 44 Q158 38 168 84 Q174 112 148 110 Q128 108 134 88 Q138 70 118 72 Q84 76 74 128Z" fill="#1c6ea8"/>
    <path d="M30 104 Q52 60 100 54" stroke="#bfe9ff" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="176" cy="52" r="7" fill="#eafcff"/><circle cx="156" cy="32" r="5" fill="#eafcff"/>`,
  sprout: `<path d="M100 132 V78" stroke="#2c5c2a" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 84 Q62 84 48 48 Q88 44 100 74Z" fill="#5c9c3c"/>
    <path d="M100 74 Q138 70 152 34 Q112 32 100 62Z" fill="#8fbf5a"/>
    <path d="M64 134 Q100 120 136 134 L136 140 L64 140Z" fill="#4a3312"/>
    <circle cx="92" cy="104" r="4" fill="#eef7c0"/><circle cx="108" cy="104" r="4" fill="#eef7c0"/>`,
  viper: `<path d="M30 122 Q70 128 84 102 Q96 78 74 66 Q54 56 66 40" stroke="#3c7a2c" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M66 40 Q96 22 128 40 L112 62 Q88 56 66 40Z" fill="#4c9438"/>
    <circle cx="104" cy="42" r="5" fill="#ffe08a"/><path d="M126 46 l26-4 M152 42 l8-8 M152 42 l10 4" stroke="#d63c2a" stroke-width="4" stroke-linecap="round"/>
    <path d="M52 118 l10-12 M84 112 l8-14" stroke="#c8e88a" stroke-width="5" stroke-linecap="round"/>`,
  stag: `<path d="M52 118 Q48 76 92 68 L142 74 Q162 78 158 100 L116 120Z" fill="#6e4a22"/>
    <path d="M140 70 L176 52 L180 82 L150 92Z" fill="#7d5628"/><circle cx="162" cy="68" r="4.6" fill="#ffe9bb"/>
    <path d="M148 56 Q138 24 112 14 M148 56 Q160 22 186 16 M132 34 L116 34 M166 32 L184 40" stroke="#3c2c12" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="66" y="108" width="11" height="28" rx="5" fill="#54381a"/><rect x="128" y="108" width="11" height="28" rx="5" fill="#54381a"/>
    <circle cx="88" cy="88" r="6" fill="#c8e88a" opacity=".8"/><circle cx="112" cy="96" r="5" fill="#c8e88a" opacity=".8"/>`,
  bear: `<ellipse cx="100" cy="92" rx="52" ry="44" fill="#4a5c2c"/>
    <circle cx="62" cy="52" r="17" fill="#4a5c2c"/><circle cx="138" cy="52" r="17" fill="#4a5c2c"/>
    <circle cx="62" cy="52" r="8" fill="#8fbf5a"/><circle cx="138" cy="52" r="8" fill="#8fbf5a"/>
    <ellipse cx="100" cy="78" rx="34" ry="30" fill="#5c7038"/>
    <ellipse cx="100" cy="92" rx="15" ry="11" fill="#c8d89a"/><circle cx="100" cy="86" r="5.4" fill="#243012"/>
    <circle cx="84" cy="70" r="5" fill="#141f08"/><circle cx="116" cy="70" r="5" fill="#141f08"/>
    <path d="M52 70 q-14 18-4 34 M148 70 q14 18 4 34" stroke="#3c7a2c" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  treant: `<path d="M84 138 L90 74 Q92 52 100 52 Q108 52 110 74 L116 138Z" fill="#4a3312"/>
    <path d="M92 84 L48 56 M108 84 L152 52 M96 62 L70 30 M104 62 L132 28" stroke="#4a3312" stroke-width="13" stroke-linecap="round"/>
    <circle cx="62" cy="42" r="26" fill="#3c7a2c"/><circle cx="138" cy="38" r="28" fill="#4c9438"/><circle cx="100" cy="26" r="26" fill="#5c9c3c"/>
    <circle cx="92" cy="86" r="4.6" fill="#ffe08a"/><circle cx="108" cy="86" r="4.6" fill="#ffe08a"/>
    <path d="M90 104 Q100 110 110 104" stroke="#2c1e08" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  growth: `<path d="M100 134 V70" stroke="#2c5c2a" stroke-width="10" stroke-linecap="round"/>
    <path d="M100 92 Q54 92 38 52 Q86 46 100 80Z" fill="#5c9c3c"/>
    <path d="M100 76 Q146 72 162 30 Q114 28 100 62Z" fill="#8fbf5a"/>
    <circle cx="52" cy="112" r="6" fill="#ffe08a"/><circle cx="150" cy="104" r="7" fill="#ffe08a"/><circle cx="100" cy="40" r="6" fill="#fff3d0"/>`,
  wall: `<path d="M34 138 Q28 84 58 66 Q54 40 84 36 Q92 14 118 24 Q144 14 150 42 Q176 52 166 82 Q182 108 166 138Z" fill="#3c6e2c"/>
    <path d="M58 66 l-16-16 M84 36 l-8-22 M118 24 l4-20 M150 42 l18-14 M166 82 l20-6" stroke="#2c5c2a" stroke-width="8" stroke-linecap="round"/>
    <circle cx="76" cy="92" r="7" fill="#c8436e"/><circle cx="124" cy="76" r="7" fill="#c8436e"/><circle cx="104" cy="112" r="6" fill="#e06a8a"/>`,
  scribe: `<path d="M64 138 L76 74 Q80 54 100 54 Q120 54 124 74 L136 138Z" fill="#3c2c7a"/>
    <circle cx="100" cy="44" r="21" fill="#e8c8a8"/>
    <path d="M74 40 Q100 8 126 40 L118 30 Q100 20 82 30Z" fill="#241254"/>
    <path d="M128 96 L168 58 L176 66 L140 108Z" fill="#ffe9bb"/>
    <rect x="66" y="102" width="46" height="32" rx="4" fill="#f3e7cf" transform="rotate(-7 89 118)"/>
    <circle cx="100" cy="86" r="6" fill="#ffd98a"/>`,
  cat: `<ellipse cx="100" cy="96" rx="40" ry="34" fill="#241254"/>
    <circle cx="100" cy="58" r="27" fill="#2c1660"/>
    <path d="M80 42 L74 14 L98 32Z M120 42 L126 14 L102 32Z" fill="#2c1660"/>
    <circle cx="89" cy="56" r="5" fill="#ffd98a"/><circle cx="111" cy="56" r="5" fill="#ffd98a"/>
    <path d="M138 108 Q178 104 176 70" stroke="#241254" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M154 26 a17 17 0 1 0 12 30 a13 13 0 1 1-12-30" fill="#ffe9bb"/>`,
  astral: `<path d="M60 134 L68 64 Q70 40 100 38 Q130 40 132 64 L140 134Z" fill="#2c1660"/>
    <path d="M68 64 L34 98 L48 112 L70 92Z M132 64 L166 98 L152 112 L130 92Z" fill="#2c1660"/>
    <circle cx="84" cy="70" r="4" fill="#ffe9bb"/><circle cx="116" cy="58" r="3.4" fill="#ffe9bb"/>
    <circle cx="100" cy="96" r="5" fill="#ffd98a"/><circle cx="78" cy="112" r="3" fill="#d9c8ff"/><circle cx="124" cy="110" r="3.6" fill="#d9c8ff"/>
    <path d="M84 70 L100 96 L116 58 M100 96 L78 112 M100 96 L124 110" stroke="#8a63d6" stroke-width="2.4"/>
    <circle cx="88" cy="50" r="4.6" fill="#ffd98a"/><circle cx="112" cy="50" r="4.6" fill="#ffd98a"/>`,
  dragon: `<path d="M36 116 Q44 74 92 66 L146 72 Q168 76 164 98 L116 118Z" fill="#3c2c7a"/>
    <path d="M84 70 Q56 22 14 18 Q44 52 60 84Z M104 68 Q96 16 60 2 Q96 40 96 76Z" fill="#6e4ab8"/>
    <path d="M142 68 L182 44 L186 80 L152 90Z" fill="#4a3890"/><circle cx="168" cy="62" r="4.6" fill="#ffd98a"/>
    <path d="M40 112 Q10 120 8 92 Q28 98 42 104Z" fill="#6e4ab8"/>
    <path d="M182 52 q22 4 14 20 q-12-2-16-10Z" fill="#f0a63e"/>
    <rect x="70" y="106" width="11" height="28" rx="5" fill="#2c1660"/><rect x="130" y="106" width="11" height="28" rx="5" fill="#2c1660"/>`,
  wind: `<path d="M26 52 Q96 30 150 52 Q176 62 162 82 Q150 98 132 86" stroke="#d9c8ff" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M20 92 Q84 74 138 92 Q162 100 150 116 Q140 128 126 118" stroke="#a88ae0" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M120 30 q14-16 34-12 q-8 16-26 20Z" fill="#ffe9bb"/>`,
  shield: `<path d="M100 14 L148 32 V76 Q148 114 100 132 Q52 114 52 76 V32Z" fill="#8a63d6"/>
    <path d="M100 26 L136 40 V74 Q136 104 100 118 Q64 104 64 74 V40Z" fill="#c4a8ec"/>
    <path d="M100 44 L108 66 L132 66 L112 80 L120 104 L100 88 L80 104 L88 80 L68 66 L92 66Z" fill="#ffd98a"/>`,
  meteor: `<circle cx="132" cy="94" r="26" fill="#f0a63e"/><circle cx="132" cy="94" r="16" fill="#ffd98a"/>
    <path d="M116 78 L34 18 M128 72 L66 8 M106 88 L22 52" stroke="#e06a1e" stroke-width="10" stroke-linecap="round" opacity=".85"/>
    <path d="M30 132 Q84 116 140 128 T200 124 V140 H0Z" fill="#241254"/>`,
};

function cardArt(card) {
  const id = card.suit + '-' + card.art;
  const dark = { ember: '#5c1e08', tide: '#0d3a5c', thorn: '#1e421e', star: '#1a0d3c' }[card.suit];
  const light = { ember: '#a84a1e', tide: '#2c7aa8', thorn: '#4c9438', star: '#5c3ca8' }[card.suit];
  return `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${skyDefs(card.suit, id)}${stars(card.suit === 'star' ? 26 : 10, card.name.length * 137)}
    ${hills(dark, light)}${CREATURES[card.art] || ''}</svg>`;
}

/* Keeper and duellist portraits, drawn on a 120x120 stage. */
const PORTRAITS = {
  player: `<rect width="120" height="120" fill="#3a2066"/>
    <circle cx="60" cy="52" r="26" fill="#e8c8a8"/>
    <path d="M28 56 Q30 14 60 12 Q90 14 92 56 L80 44 Q60 30 40 44Z" fill="#7a2d12"/>
    <path d="M22 120 Q30 82 60 80 Q90 82 98 120Z" fill="#a84a1e"/>
    <circle cx="50" cy="52" r="3.6" fill="#2c1405"/><circle cx="70" cy="52" r="3.6" fill="#2c1405"/>
    <path d="M50 66 Q60 72 70 66" stroke="#8a4d2c" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="94" r="8" fill="#ffd98a"/>`,
  bramble: `<rect width="120" height="120" fill="#2c5c2a"/>
    <circle cx="60" cy="50" r="25" fill="#d8b890"/>
    <path d="M34 62 Q38 104 60 110 Q82 104 86 62 Q72 78 60 78 Q48 78 34 62Z" fill="#e8e4d4"/>
    <path d="M30 48 Q34 12 60 10 Q86 12 90 48 L76 36 Q60 26 44 36Z" fill="#3c7a2c"/>
    <path d="M44 22 q-10-14-24-14 M76 22 q10-14 24-14" stroke="#4a3312" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="3.4" fill="#1e2c12"/><circle cx="70" cy="50" r="3.4" fill="#1e2c12"/>
    <circle cx="88" cy="30" r="6" fill="#c8436e"/><circle cx="30" cy="38" r="5" fill="#e06a8a"/>`,
  oracle: `<rect width="120" height="120" fill="#14486e"/>
    <circle cx="60" cy="54" r="25" fill="#c8d8e8"/>
    <path d="M30 120 Q26 40 60 18 Q94 40 90 120 L76 120 Q82 58 60 40 Q38 58 44 120Z" fill="#1c6ea8"/>
    <circle cx="50" cy="54" r="3.6" fill="#0d2c44"/><circle cx="70" cy="54" r="3.6" fill="#0d2c44"/>
    <path d="M52 68 Q60 72 68 68" stroke="#4a7a9c" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="34" r="7" fill="#eafcff"/><circle cx="34" cy="86" r="5" fill="#bfe9ff"/><circle cx="86" cy="86" r="5" fill="#bfe9ff"/>
    <path d="M18 108 Q40 96 60 108 T102 108" stroke="#7ac8ee" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  sovereign: `<rect width="120" height="120" fill="#5c1e08"/>
    <circle cx="60" cy="56" r="25" fill="#e8b890"/>
    <path d="M32 44 L38 14 L52 32 L60 8 L68 32 L82 14 L88 44 Q60 32 32 44Z" fill="#f0a63e"/>
    <circle cx="60" cy="28" r="6" fill="#d63c2a"/>
    <path d="M28 120 Q34 86 60 84 Q86 86 92 120Z" fill="#8a2d12"/>
    <circle cx="50" cy="56" r="3.6" fill="#2c0d02"/><circle cx="70" cy="56" r="3.6" fill="#2c0d02"/>
    <path d="M44 46 l12 3 M76 46 l-12 3" stroke="#5c1e08" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M52 72 Q60 68 68 72" stroke="#8a3d1e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="98" r="8" fill="#ffd98a"/>`,
};
function portrait(id) {
  return `<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PORTRAITS[id] || PORTRAITS.player}</svg>`;
}

/* The room: a night valley, falling embers, and the long duelling table. */
function backdropSVG() {
  let embers = '', x = 4242;
  for (let i = 0; i < 90; i++) {
    x = (x * 9301 + 49297) % 233280;
    const px = x % 1280, py = (x >> 4) % 800, r = 1 + (x % 4) * 0.8;
    embers += `<circle cx="${px}" cy="${py}" r="${r}" fill="#ffb35c" opacity="${0.25 + (x % 60) / 90}"/>`;
  }
  return `<svg width="1280" height="800" viewBox="0 0 1280 800" aria-hidden="true">
    <defs>
      <linearGradient id="room" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2c1850"/><stop offset=".5" stop-color="#1d0f38"/><stop offset="1" stop-color="#120826"/>
      </linearGradient>
      <radialGradient id="tableglow" cx=".5" cy=".52" r=".62">
        <stop offset="0" stop-color="#6e3c8a" stop-opacity=".55"/><stop offset="1" stop-color="#6e3c8a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="candle" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#room)"/>
    <circle cx="1086" cy="104" r="52" fill="#f3e7cf" opacity=".9"/>
    <circle cx="1064" cy="92" r="46" fill="#2c1850" opacity=".92"/>
    <path d="M0 300 L180 150 L340 270 L520 130 L700 280 L880 160 L1060 290 L1280 180 V800 H0Z" fill="#1a0d36" opacity=".75"/>
    <path d="M0 420 L220 300 L430 410 L650 290 L880 420 L1090 320 L1280 410 V800 H0Z" fill="#140826" opacity=".9"/>
    <ellipse cx="640" cy="420" rx="640" ry="380" fill="url(#tableglow)"/>
    <ellipse cx="120" cy="700" rx="190" ry="150" fill="url(#candle)"/>
    <ellipse cx="1160" cy="700" rx="190" ry="150" fill="url(#candle)"/>
    <ellipse cx="640" cy="96" rx="330" ry="120" fill="url(#candle)" opacity=".55"/>
    ${embers}
  </svg>`;
}
