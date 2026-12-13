// Hand-drawn SVG creature portraits. Each enemy kind gets its own
// silhouette, eyes and props, tinted by its hue. No image files.
export function creatureSvg(kind, hue) {
  const eye = (x, y, r = 5) =>
    `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#16202b"/><circle cx="${x + 2}" cy="${y - 2}" r="2" fill="#fff"/>`;
  const bodies = {
    gull: `<ellipse cx="70" cy="78" rx="42" ry="34" fill="${hue}"/>
      <path d="M28 70 Q2 40 14 22 Q40 38 52 60Z" fill="#9fc6e8"/>
      <path d="M112 70 Q138 40 126 22 Q100 38 88 60Z" fill="#9fc6e8"/>
      <circle cx="70" cy="44" r="24" fill="#eaf6ff"/>
      <path d="M86 48 L116 56 L86 64Z" fill="#ffb454"/>${eye(62, 40)}${eye(80, 40, 4)}
      <path d="M50 112 l-4 14 M90 112 l4 14" stroke="#ffb454" stroke-width="5" stroke-linecap="round"/>`,
    brute: `<rect x="26" y="34" width="88" height="82" rx="26" fill="${hue}"/>
      <circle cx="40" cy="44" r="13" fill="#6fae86"/><circle cx="102" cy="40" r="16" fill="#6fae86"/>
      <circle cx="112" cy="92" r="12" fill="#6fae86"/><circle cx="30" cy="96" r="10" fill="#6fae86"/>
      <circle cx="70" cy="30" r="12" fill="#8fd0a8"/>${eye(54, 66, 6)}${eye(88, 66, 6)}
      <path d="M52 94 Q70 84 90 94" stroke="#23402f" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M18 78 Q4 96 16 112 M122 78 Q136 96 124 112" stroke="#5d9673" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    eel: `<path d="M20 104 Q30 40 66 34 Q112 26 108 66 Q104 98 72 96 Q44 94 48 70" fill="none" stroke="${hue}" stroke-width="26" stroke-linecap="round"/>
      <path d="M20 104 Q30 40 66 34" fill="none" stroke="#8f76e8" stroke-width="8" stroke-linecap="round"/>
      <circle cx="108" cy="62" r="19" fill="${hue}"/>${eye(112, 56, 5)}
      <path d="M122 70 Q132 74 122 80" stroke="#3a2a6b" stroke-width="4" fill="none"/>
      <path d="M96 44 Q104 26 118 30 Q110 42 104 50Z" fill="#8f76e8"/>
      <circle cx="52" cy="112" r="5" fill="#4a3a8a"/><circle cx="76" cy="118" r="4" fill="#4a3a8a"/>`,
    clerk: `<path d="M38 118 L46 52 Q70 36 94 52 L102 118Z" fill="${hue}"/>
      <circle cx="70" cy="40" r="22" fill="#ffe3b3"/>
      <path d="M46 34 Q70 10 94 34 L94 26 Q70 4 46 26Z" fill="#5b7a99"/>
      ${eye(61, 40, 4)}${eye(79, 40, 4)}
      <circle cx="61" cy="40" r="10" fill="none" stroke="#8a6a3b" stroke-width="3"/>
      <circle cx="79" cy="40" r="10" fill="none" stroke="#8a6a3b" stroke-width="3"/>
      <rect x="52" y="74" width="38" height="30" rx="3" fill="#fff7e6" transform="rotate(-6 70 89)"/>
      <path d="M58 84 h26 M58 92 h20" stroke="#9db4c8" stroke-width="3"/>
      <path d="M96 66 L118 44" stroke="#3b2c1a" stroke-width="5" stroke-linecap="round"/>
      <path d="M118 44 l6-12-14 4Z" fill="#fff"/>`,
    kelp: `<path d="M44 118 Q36 70 48 34 Q58 66 56 118Z" fill="${hue}"/>
      <path d="M70 118 Q64 56 78 20 Q88 58 84 118Z" fill="#4fc98a"/>
      <path d="M96 118 Q92 74 104 42 Q112 76 106 118Z" fill="${hue}"/>
      ${eye(66, 58, 5)}${eye(88, 52, 4)}
      <path d="M64 84 Q78 76 92 84" stroke="#14532d" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M44 92 Q22 96 14 112 M104 88 Q126 90 132 104" stroke="#3da873" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="52" cy="30" r="6" fill="#b8ffd4"/><circle cx="102" cy="34" r="5" fill="#b8ffd4"/>`,
    bell: `<path d="M70 14 a10 10 0 1 1 0.1 0 M38 96 Q40 44 70 40 Q100 44 102 96 L112 108 L28 108Z" fill="${hue}"/>
      <path d="M38 96 Q40 44 70 40 L70 108 L28 108Z" fill="#d9a53a" opacity=".55"/>
      ${eye(58, 70, 5)}${eye(84, 70, 5)}
      <path d="M56 90 Q70 98 86 90" stroke="#7a5510" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="70" cy="116" r="9" fill="#8a6414"/>
      <path d="M30 60 Q12 66 10 84 M110 60 Q128 66 130 84" stroke="#c9973a" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    abbess: `<path d="M34 120 L44 58 Q70 40 96 58 L106 120Z" fill="#5b3a6e"/>
      <path d="M44 58 Q70 40 96 58 L92 120 L48 120Z" fill="${hue}" opacity=".8"/>
      <circle cx="70" cy="42" r="21" fill="#ffe9f4"/>
      <path d="M46 44 Q44 12 70 10 Q96 12 94 44 L84 44 Q86 24 70 22 Q54 24 56 44Z" fill="#3d2750"/>
      ${eye(62, 42, 4)}${eye(78, 42, 4)}
      <path d="M62 56 Q70 52 78 56" stroke="#a34d7a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="70" cy="82" r="13" fill="#ffd9ec"/><path d="M70 72 v20 M62 80 h16" stroke="#a34d7a" stroke-width="4"/>
      <path d="M40 84 Q18 92 14 110 M100 84 Q122 92 126 110" stroke="#5b3a6e" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    admiral: `<path d="M36 120 L44 62 Q70 48 96 62 L104 120Z" fill="#37455e"/>
      <path d="M44 62 Q70 48 96 62 L92 120 L48 120Z" fill="${hue}" opacity=".75"/>
      <circle cx="70" cy="44" r="21" fill="#ffd9c2"/>
      <path d="M40 36 Q70 14 100 36 L104 28 Q70 2 36 28Z" fill="#22304a"/>
      <circle cx="70" cy="24" r="6" fill="#f2c14e"/>
      ${eye(62, 44, 4)}<path d="M72 38 l14 8 M86 38 l-14 8" stroke="#22304a" stroke-width="4"/>
      <path d="M54 62 Q70 74 86 62 L82 80 Q70 88 58 80Z" fill="#e8eef4"/>
      <path d="M52 92 h36 M52 104 h36" stroke="#f2c14e" stroke-width="5"/>
      <path d="M38 84 Q16 78 10 60 M102 84 Q124 78 130 60" stroke="#37455e" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    archivist: `<path d="M30 122 L40 54 Q70 34 100 54 L110 122Z" fill="#173a4d"/>
      <path d="M40 54 Q70 34 100 54 L96 122 L44 122Z" fill="${hue}" opacity=".35"/>
      <circle cx="70" cy="40" r="24" fill="#dff6ff"/>
      <path d="M44 38 Q46 8 70 6 Q94 8 96 38 L86 38 Q84 18 70 16 Q56 18 54 38Z" fill="#0f2c3d"/>
      <circle cx="70" cy="12" r="7" fill="#ffe28a"/>
      ${eye(60, 40, 5)}${eye(80, 40, 5)}
      <path d="M58 58 Q70 66 82 58" stroke="#2a6a8a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="46" y="78" width="48" height="36" rx="4" fill="#fff7e6"/>
      <path d="M70 78 v36 M54 88 h10 M54 98 h10 M76 88 h10 M76 98 h10" stroke="#9db4c8" stroke-width="3"/>
      <path d="M36 80 Q8 84 4 106 M104 80 Q132 84 136 106" stroke="#173a4d" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="34" r="5" fill="#7ae7ff"/><circle cx="118" cy="30" r="6" fill="#7ae7ff"/><circle cx="126" cy="58" r="4" fill="#ffe28a"/>`,
  };
  return `<svg viewBox="0 0 140 132" class="creature" aria-hidden="true">${bodies[kind] || bodies.gull}</svg>`;
}

export function heroSvg(hero) {
  const extras = {
    mara: '<circle cx="70" cy="8" r="9" fill="#2c2118"/>',
    ivo: `<circle cx="62" cy="42" r="9" fill="none" stroke="#173a4d" stroke-width="3"/>
      <circle cx="78" cy="42" r="9" fill="none" stroke="#173a4d" stroke-width="3"/>
      <path d="M24 96 L8 66" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M8 66 l-3-16 13 9Z" fill="#bfeaff"/>`,
    sable: `<path d="M42 46 Q40 8 70 6 Q100 8 98 46 L88 46 Q88 18 70 16 Q52 18 52 46Z" fill="#4a2c22"/>
      <path d="M14 74 h30 v26 q-15 14-30 0Z" fill="#8a4a3a" stroke="#f2c14e" stroke-width="3"/>`,
  }[hero.id] || '';
  return `<svg viewBox="0 0 140 132" class="creature" aria-hidden="true">${extras}
    <path d="M38 122 L48 60 Q70 46 92 60 L102 122Z" fill="#243b4d"/>
    <path d="M48 60 Q70 46 92 60 L88 122 L52 122Z" fill="${hero.hue}" opacity=".55"/>
    <circle cx="70" cy="42" r="22" fill="#ffe3c2"/>
    <path d="M46 40 Q48 14 70 12 Q92 14 94 40 L84 40 Q82 22 70 20 Q58 22 56 40Z" fill="#2c2118"/>
    <circle cx="62" cy="42" r="4" fill="#16202b"/><circle cx="78" cy="42" r="4" fill="#16202b"/>
    <path d="M62 54 Q70 60 78 54" stroke="#a35b3b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="106" cy="74" r="17" fill="#ffe28a" opacity=".9"/>
    <rect x="97" y="60" width="18" height="28" rx="5" fill="none" stroke="#8a6414" stroke-width="4"/>
    <path d="M106 52 v8" stroke="#8a6414" stroke-width="4"/>
    <path d="M44 84 Q24 92 20 110 M92 84 Q100 88 104 92" stroke="#243b4d" stroke-width="12" fill="none" stroke-linecap="round"/>
  </svg>`;
}
