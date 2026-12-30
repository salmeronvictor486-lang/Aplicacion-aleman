/* Dibujos de Murmel en SVG: iconos, marmota, personajes y paisajes. */
const Dib = (() => {
  const P = {
    camino: '<path d="M3 20l6-11 4 6 2-3 6 8zM14 6a2 2 0 104 0 2 2 0 10-4 0"/>',
    repasar: '<path d="M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5"/>',
    palabras: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6"/>',
    suiza: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8" stroke-width="3.6"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
    voz: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 010 7M19 6a9 9 0 010 12"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>', ok: '<path d="M4 13l5 5L20 6"/>',
    cand: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    copa: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 5 4 5M17 6h3c0 3-1 5-4 5M12 14v4M8 21h8M9 18h6"/>',
    hist: '<path d="M4 5h12v8H9l-3 3v-3H4zM18 9h2v8h-2v3l-3-3h-4"/>',
    oir: '<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
    gram: '<path d="M4 9h5V7a2 2 0 114 0v2h5v5h1a2 2 0 110 4h-1v3H4v-4h1.500a2 2 0 100-4H4z"/>',
    pal: '<text x="12" y="18.500" text-anchor="middle" font-size="17" font-weight="850" stroke="none" fill="currentColor" font-family="Archivo,Arial,sans-serif">Aä</text>',
    llama: '<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-8z"/>',
    rayo: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    guia: '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',
    lapiz: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>', err: '<path d="M12 3l10 18H2zM12 10v5M12 18v.100"/>'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const bandera = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#d52b1e"/><path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" fill="#fff"/></svg>';

  /* Marmota. ánimo: normal, feliz, triste, duerme */
  function marmota(a = 'normal') {
    const ojos = a === 'feliz' ? '<path d="M43 47q5-7 10 0M67 47q5-7 10 0"/>' : a === 'duerme' ? '<path d="M43 45q5 6 10 0M67 45q5 6 10 0"/>' : '';
    const abiertos = ojos ? '' : '<circle cx="48" cy="45" r="5.500" fill="#241509"/><circle cx="72" cy="45" r="5.500" fill="#241509"/><circle cx="50" cy="43" r="1.900" fill="#fff"/><circle cx="74" cy="43" r="1.900" fill="#fff"/>';
    const cejas = a === 'triste' ? '<path d="M41 37l10-4M79 37l-10-4"/>' : '';
    const brazos = a === 'feliz' ? '<path d="M27 92C14 84 8 70 12 60c5-3 9 0 9 6 3 9 9 13 16 16zM93 92c13-8 19-22 15-32-5-3-9 0-9 6-3 9-9 13-16 16z" fill="#9a6235"/>'
      : '<path d="M27 84c-9 9-10 21-4 29 6 2 9-1 8-7 0-7 4-11 9-14zM93 84c9 9 10 21 4 29-6 2-9-1-8-7 0-7-4-11-9-14z" fill="#9a6235"/>';
    return `<svg viewBox="0 0 120 142" aria-hidden="true"><ellipse cx="60" cy="136" rx="42" ry="5" fill="#000" opacity=".13"/><path d="M86 122c14 2 24-3 27-13-10-3-22-1-29 5z" fill="#7a4a26"/><path d="M60 68c-27 0-38 20-38 41 0 19 13 27 38 27s38-8 38-27c0-21-11-41-38-41z" fill="#b4763f"/><path d="M80 73c12 8 18 22 18 36 0 19-13 27-38 27 26-9 32-36 20-63z" fill="#9a6235"/><ellipse cx="59" cy="112" rx="23" ry="21" fill="#f3dcb6"/>${brazos}<ellipse cx="43" cy="134" rx="13" ry="6" fill="#7a4a26"/><ellipse cx="77" cy="134" rx="13" ry="6" fill="#7a4a26"/><circle cx="33" cy="23" r="9" fill="#9a6235"/><circle cx="87" cy="23" r="9" fill="#9a6235"/><circle cx="33" cy="24" r="4.500" fill="#e8b48a"/><circle cx="87" cy="24" r="4.500" fill="#e8b48a"/><path d="M60 9C36 9 24 27 24 46c0 20 14 33 36 33s36-13 36-33C96 27 84 9 60 9z" fill="#b4763f"/><path d="M60 9c-9 0-14 6-14 15 0 6 6 9 14 9s14-3 14-9c0-9-5-15-14-15z" fill="#8a5429"/><path d="M60 47c-15 0-24 7-24 16 0 11 11 16 24 16s24-5 24-16c0-9-9-16-24-16z" fill="#f3dcb6"/><circle cx="35" cy="57" r="6" fill="#e88f6d" opacity=".6"/><circle cx="85" cy="57" r="6" fill="#e88f6d" opacity=".6"/>${abiertos}<g fill="none" stroke="#241509" stroke-width="3.200" stroke-linecap="round">${ojos}${cejas}<path d="${a === 'triste' ? 'M51 71q9-7 18 0' : 'M49 63q5 6 11 1 6 5 11-1'}"/></g>${a === 'triste' ? '' : '<path d="M55 66h10v8q-5 3-10 0z" fill="#fff" stroke="#c9b28d"/><path d="M60 66v8" stroke="#c9b28d"/>'}<path d="M53 52q7-5 14 0-2 8-7 8t-7-8z" fill="#241509"/><path d="M32 74c10 9 46 9 56 0l4 9c-14 12-50 12-64 0z" fill="#d52b1e"/><path d="M76 84l13-3 5 25-13 3z" fill="#b51f14"/><path d="M83.500 89l3.500-.700 1 4.200 4-.900.700 3.500-4 .900 1 4-3.500.800-1-4.200-4 .900-.700-3.300 4-1z" fill="#fff"/></svg>`;
  }

  const CARAS = {
    Luis: ['#e2aa7f', '#2b1b12', '#ffd21f', '<path d="M9 21C8 8 17 5 24 5s16 3 15 16c-3-5-5-7-8-8-6 2-14 1-17 1-3 2-4 4-5 7z" fill="H"/><path d="M15 30q9 13 18 0-1 10-9 10t-9-10z" fill="#2b1b12" opacity=".3"/>'],
    Lukas: ['#f4cfae', '#d79a2b', '#2f7a5a', '<path d="M8 23C5 8 16 4 25 4c10 0 17 7 15 19-2-4-4-7-6-8-9 1-15-1-19-3-3 3-5 6-7 11z" fill="H"/>'],
    Anna: ['#f6d2b8', '#a2431d', '#0b57a4', '<path d="M24 4C12 4 7 13 7 24c0 8-1 13-3 17h11l-3-17c3-3 8-5 11-9 3 5 8 6 13 9l-3 17h11c-2-4-3-9-3-17C41 13 36 4 24 4z" fill="H"/>'],
    Sara: ['#b97a50', '#1f1410', '#d52b1e', '<circle cx="24" cy="5" r="6" fill="H"/><path d="M8 24C6 11 15 7 24 7s18 4 16 17c-3-3-4-6-6-9-7 2-14 2-20 0-2 3-3 6-6 9z" fill="H"/>'],
    'Frau Keller': ['#f3cdb0', '#b9bcc0', '#7a3f77', '<path d="M24 5C11 5 6 14 7 32h6l-1-12c5-1 9-3 12-6 3 3 7 5 12 6l-1 12h6C42 14 37 5 24 5z" fill="H"/><g fill="none" stroke="#3a3a3a" stroke-width="1.800"><circle cx="18" cy="25" r="5"/><circle cx="30" cy="25" r="5"/><path d="M23 25h2"/></g>'],
    'Herr Meier': ['#f0c29f', '#6b5a4c', '#4b5a34', '<path d="M8 25c-1-6 0-9 2-11l2 8zM40 25c1-6 0-9-2-11l-2 8z" fill="H"/><path d="M15 32q9-6 18 0-4 4-9 2-5 2-9-2z" fill="H"/>']
  };
  function cara(n) {
    const [piel, pelo, ropa, extra] = CARAS[n] || CARAS.Luis;
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="cc"><circle cx="24" cy="24" r="24"/></clipPath></defs><g clip-path="url(#cc)"><path fill="#dfe9e4" d="M0 0h48v48H0z"/><path d="M6 50c1-9 8-12 18-12s17 3 18 12z" fill="${ropa}"/><path d="M19 33h10v8q-5 4-10 0z" fill="${piel}"/><ellipse cx="24" cy="24" rx="14" ry="16" fill="${piel}"/><circle cx="18" cy="25" r="1.900" fill="#241509"/><circle cx="30" cy="25" r="1.900" fill="#241509"/><path d="M19 33q5 4 10 0" stroke="#8a3d2a" stroke-width="2" fill="none" stroke-linecap="round"/>${extra.replace(/fill="H"/g, `fill="${pelo}"`)}</g></svg>`;
  }

  /* Elementos sueltos */
  const abeto = (x, y, s, c = '#2c6a4c', d = '#20523a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0h8v14h-8z" fill="#6d4526"/><path d="M0-70l22 34H12l17 24H16L32 4h-64l16-16h-13l17-24h-10z" fill="${c}"/><path d="M0-70l22 34H12l17 24H16L32 4H0z" fill="${d}"/></g>`;
  const chalet = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0v-34h80V0z" fill="#a8683a"/><path d="M8 0v-34h32V0z" fill="#8c5229"/><path d="M-40-12h80v12h-80z" fill="#efe6d6"/><path d="M-54-30L0-66l54 36-6 7L0-54l-48 31z" fill="#5a3a26"/><path d="M-26-30h16v14h-16zM12-30h16v14H12z" fill="#ffe9a6"/><path d="M-8 0v-20H6V0z" fill="#5a3a26"/><path d="M-28-14h20v4h-20zM10-14h20v4H10z" fill="#d52b1e"/></g>`;
  const vaca = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 0v-14h6V0zM14 0v-14h6V0z" fill="#e9e2d6"/><path d="M-30-34q26-8 52 0v18q-26 6-52 0z" fill="#fff"/><path d="M-22-35q10-3 14 3 0 8-8 9-8-3-6-12zM2-36q10-2 13 3 0 10-8 10-7-4-5-13z" fill="#6d4526"/><path d="M20-44q14-3 16 6 1 12-7 14-9-2-9-20z" fill="#6d4526"/><path d="M26-32q9-3 10 3-1 6-7 5-4-2-3-8z" fill="#f2c3a7"/><path d="M20-22h10v3H20z" fill="#d52b1e"/><circle cx="25" cy="-16" r="4" fill="#e0ad1c"/></g>`;
  const tren = (x, y, s, n = 4) => `<g transform="translate(${x} ${y}) scale(${s})">${[...Array(n)].map((_, i) => `<g transform="translate(${i * 104} 0)"><path d="${i === n - 1 ? 'M0-32h76q20 4 24 32H0z' : 'M0-32h100V0H0z'}" fill="#d52b1e"/><path d="M0-9h100v9H0z" fill="#a51c12"/><path d="M8-26h18v11H8zM32-26h18v11H32zM56-26h18v11H56z" fill="#dff1f7"/><circle cx="20" cy="2" r="5" fill="#2a2a2a"/><circle cx="80" cy="2" r="5" fill="#2a2a2a"/></g>`).join('')}</g>`;
  const gondola = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3-34h6v16h-6z" fill="#444"/><rect x="-22" y="-20" width="44" height="34" rx="7" fill="#d52b1e"/><path d="M-16-13h14v13h-14zM2-13h14v13H2z" fill="#dff1f7"/></g>`;
  const barco = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-52L30-8H0z" fill="#fff"/><path d="M-4-44L-24-8h20z" fill="#ffd21f"/><path d="M-30-4h64l-10 14h-44z" fill="#8c3b1f"/></g>`;
  const suelto = d => `<svg viewBox="-60 -80 120 100" aria-hidden="true">${d}</svg>`;
  const deco = i => suelto([abeto(-14, 0, .85) + abeto(26, 6, .6), chalet(0, 8, .9), vaca(0, 6, 1.25), gondola(0, -10, 1.3) + '<path d="M-60-58L60-38" stroke="#777" stroke-width="2"/>', barco(0, 0, 1), abeto(0, 4, 1)][i % 6]);

  function escena(n) {
    const e = [
      `<defs><linearGradient id="s0" x2="0" y2="1"><stop stop-color="#8fd0e8"/><stop offset="1" stop-color="#e6f5ef"/></linearGradient></defs><path fill="url(#s0)" d="M0 0h1200v420H0z"/><circle cx="960" cy="92" r="46" fill="#ffd21f"/>
<path d="M330 290l120-120 60 48 96-128 110 118 70-60 130 142z" fill="#8db6cd"/><path d="M606 90l110 118 70-60 130 142H700z" fill="#789fb9"/><path d="M606 90l46 50-26 8-18-14-22 18-20-10zM450 170l28 23-22 10-28-9z" fill="#fff"/>
<path d="M0 270q200-70 420-10t420-14 360 10v164H0z" fill="#9ccb7a"/><path d="M0 330q300-44 620-14t580-16v120H0z" fill="#4ea3c4"/><path d="M0 342q300-40 620-14t580-14" stroke="#bfe3ee" stroke-width="4" fill="none"/>
${chalet(180, 278, .8)}${chalet(1010, 270, .7)}${abeto(300, 282, .7)}${abeto(345, 290, .55)}${abeto(1100, 278, .8)}${abeto(880, 274, .5)}
<path d="M520 300h700v9H520zM560 309h14v40h-14zM680 309h14v40h-14zM800 309h14v40h-14zM920 309h14v40h-14zM1040 309h14v40h-14zM1160 309h14v40h-14z" fill="#c9bda5"/>${tren(560, 294, .9)}${barco(420, 366, .8)}
<path d="M0 392q240-40 520-8t680-6v42H0z" fill="#4f9148"/>${abeto(70, 392, 1.1)}${abeto(1150, 396, 1)}`,
      `<defs><linearGradient id="s1" x2="0" y2="1"><stop stop-color="#ffd37a"/><stop offset="1" stop-color="#fff1cf"/></linearGradient></defs><path fill="url(#s1)" d="M0 0h1200v420H0z"/><circle cx="800" cy="120" r="54" fill="#fff6dc"/>
<path d="M180 300l200-170 80 70 150-150 170 190 110-80 220 160z" fill="#7fa0a8"/><path d="M610 50l170 190 110-80 220 140H700z" fill="#668991"/><path d="M610 50l60 68-30 12-24-18-26 22-32-32zM380 130l38 34-28 10-34-16z" fill="#fff"/>
<path d="M0 280q180-60 420-24t420-20 360 20v164H0z" fill="#3a7a5c"/>${[60, 120, 200, 520, 590, 660, 980, 1050, 1130].map((x, i) => abeto(x, 296 - i % 3 * 8, .62, '#2f6b50', '#24553f')).join('')}
<path d="M640 128L1200 40" stroke="#5b5b5b" stroke-width="3"/>${gondola(860, 126, 1)}${gondola(1060, 95, .8)}
<path d="M0 330q280-60 600-18t600-24v132H0z" fill="#94c25c"/><path d="M0 378q340-50 700-12t500-16v70H0z" fill="#7aad46"/>${chalet(960, 338, 1.1)}${vaca(400, 356, 1.2)}${vaca(560, 384, 1.5)}${vaca(250, 392, 1.1)}`,
      `<defs><linearGradient id="s2" x2="0" y2="1"><stop stop-color="#f49a86"/><stop offset="1" stop-color="#ffe0c2"/></linearGradient><linearGradient id="h2" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bfe3ee"/></linearGradient></defs><path fill="url(#s2)" d="M0 0h1200v420H0z"/><circle cx="620" cy="190" r="60" fill="#fff0c9"/>
<path d="M0 320l160-130 90 60 150-140 140 150 120-80 160 130 130-90 250 120v80H0z" fill="#d98f8c"/>
<path d="M420 420l330-350 90 90 60-44 300 260v44z" fill="#9fb9c9"/><path d="M750 70l90 90 60-44 300 260v44H820z" fill="#7f9cb0"/><path d="M750 70l90 90 60-44 118 102-58-14-40 34-52-40-44 30-50-54-54 26-46-10z" fill="url(#h2)"/>
<path d="M0 350q220-90 520-30t680-20v120H0z" fill="url(#h2)"/><path d="M0 390q340-50 700-10t500-14v54H0z" fill="#e9f6f9"/>
<g transform="translate(900 318)"><path d="M-70 0v-46h140V0z" fill="#6d7a80"/><path d="M-78-46h156l-16-16H-62z" fill="#e9f6f9"/><path d="M-56-34h24v16h-24zM-16-34h24v16h-24zM24-34h24v16H24z" fill="#ffe9a6"/><path d="M58-62v-74" stroke="#444" stroke-width="4"/><rect x="60" y="-136" width="42" height="42" fill="#d52b1e"/><path d="M77-129h8v10h10v8H85v10h-8v-10H67v-8h10z" fill="#fff"/></g>${tren(520, 344, .9, 3)}`
    ];
    return `<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${e[n]}</svg>`;
  }
  return { ic, bandera, marmota, cara, deco, escena };
})();
