/* Dibujos de Murmel en SVG: iconos, marmota, personajes y paisajes. */
const Dib = (() => {
  const E = t => String(t).replace(/[&<>"]/g, '');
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
    flor: '<path d="M12 3l2 5 5-2-2 5 5 3-5.500 1 .500 5.500-5-3-5 3 .500-5.500L2 14l5-3-2-5 5 2z"/><circle cx="12" cy="13" r="2.200"/>',
    caracol: '<path d="M3 19h14a4 4 0 004-4V9M21 9l-2-3M21 9l1.500-3M17 19a6.500 6.500 0 10-8.500-6.200A4 4 0 0012.500 16a2.500 2.500 0 002-4"/>',
    percha: '<path d="M12 9V8a2.500 2.500 0 10-2.500-2.500M12 9l9 6.500c1 1 .500 2.500-1 2.500H4c-1.500 0-2-1.500-1-2.500z"/>',
    crono: '<circle cx="12" cy="14" r="7.500"/><path d="M12 10v4l2.500 2M9 2.500h6M18 6l2 2"/>',
    cartas: '<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M9 3h9a3 3 0 013 3v11"/>',
    diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12v.100"/>',
    lapiz: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>', err: '<path d="M12 3l10 18H2zM12 10v5M12 18v.100"/>'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const bandera = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#d52b1e"/><path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" fill="#fff"/></svg>';

  /* ================= Murmel =================
     Marioneta por piezas: la hoja anima.css mueve cada grupo. El gesto va en data-m (normal, feliz, triste, duerme,
     sorpresa) y se puede cambiar sin volver a dibujar. */
  let puesto = {};
  const viste = r => { puesto = r || {}; };
  const TINTA = 'fill="none" stroke="#241509" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"';
  const FLOR = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-9l2.500 5.500L8-6 5.500-.500 10 3 4 3.500 3 9 0 5l-3 4-1-5.500L-10 3l4.500-3.500L-8-6l5.500 2.500z" fill="#fff" stroke="#d9d3c0" stroke-width=".8"/><circle r="2.800" fill="#ffd21f"/></g>`;
  const ROPA = {
    lana: ['cabeza', 'Gorro de lana', 40, '<path d="M27 30C27 10 42 1 60 1s33 9 33 29z" fill="#0b57a4"/><path d="M34 14l6 6 6-6 7 6 7-6 7 6 7-6 6 6 6-6" fill="none" stroke="#fff" stroke-width="3"/><rect x="23" y="25" width="74" height="12" rx="6" fill="#e9f2fb"/><circle class="m-pom" cx="60" cy="0" r="8" fill="#e9f2fb"/>'],
    tirol: ['cabeza', 'Sombrero alpino', 60, '<path d="M32 26l8-24q20-8 40 0l8 24z" fill="#3f6b45"/><path d="M33 20h54l2 7H31z" fill="#263f2a"/><ellipse cx="60" cy="27" rx="44" ry="7" fill="#4b7d52"/><path class="m-pom" d="M80 20C96 8 96-8 90-16 82-6 78 6 80 20z" fill="#d52b1e"/>'],
    casco: ['cabeza', 'Casco de esquí', 90, '<path d="M23 34C22 10 40-1 60-1s38 11 37 35z" fill="#d52b1e"/><path d="M60-1v26" stroke="#fff" stroke-width="8"/><rect x="26" y="18" width="68" height="18" rx="9" fill="#2a2f33"/><rect x="31" y="21" width="58" height="12" rx="6" fill="#ffb84d"/><path d="M38 31l10-9h8l-10 9z" fill="#fff" opacity=".6"/>'],
    flores: ['cabeza', 'Corona de edelweiss', 120, `<path d="M28 26q32-16 64 0" fill="none" stroke="#5c8a4a" stroke-width="5" stroke-linecap="round"/>${FLOR(31, 25, 1)}${FLOR(45, 18, 1.1)}${FLOR(60, 16, 1.25)}${FLOR(75, 18, 1.1)}${FLOR(89, 25, 1)}`],
    sol: ['cara', 'Gafas de sol', 50, '<path d="M33 38h23q2 14-11 14T33 38zM64 38h23q1 14-12 14T64 38z" fill="#1c2226"/><path d="M27 41l8-2M85 39l8 2M55 41q5-3 10 0" fill="none" stroke="#1c2226" stroke-width="3"/><path d="M37 41l7 7M68 41l7 7" stroke="#6b7b85" stroke-width="2"/>'],
    lentes: ['cara', 'Gafas de estudiar', 30, '<g fill="none" stroke="#0b57a4" stroke-width="2.800"><circle cx="48" cy="45" r="10.500"/><circle cx="72" cy="45" r="10.500"/><path d="M58.500 44q1.500-2 3 0"/></g>'],
    azul: ['cuello', 'Bufanda azul', 20, ['#0b57a4', '#083f78']], ama: ['cuello', 'Bufanda PostAuto', 20, ['#ffc400', '#d99e00']], pino: ['cuello', 'Bufanda verde', 20, ['#2c7a4b', '#1d5533']],
    cruz: ['mano', 'Bandera suiza', 45, '<path d="M17 118V74" stroke="#7a4a26" stroke-width="3.500" stroke-linecap="round"/><path class="m-tela" d="M17 74h-26v22h26z" fill="#d52b1e"/><path d="M1 78h6v4.500h4.500v5H7V92H1v-4.500h-4.500v-5H1z" fill="#fff"/>'],
    choco: ['mano', 'Tableta de chocolate', 35, '<g transform="rotate(-14 17 108)"><rect x="7" y="92" width="20" height="28" rx="2" fill="#5a3018"/><path d="M7 101h20M7 110h20M17 92v18" stroke="#3d1f0e" stroke-width="1.500"/><path d="M5 107h24v15H5z" fill="#0b57a4"/><path d="M5 107l4-3 4 3 4-3 4 3 4-3 4 3z" fill="#e6ecf0"/></g>'],
    helado: ['mano', 'Helado', 25, '<path d="M9 104h15l-7.500 18z" fill="#e0a550"/><circle cx="16.500" cy="99" r="8.500" fill="#f7b6c2"/><circle cx="16.500" cy="89" r="7" fill="#fff3d6"/><circle cx="18" cy="82" r="2.600" fill="#d52b1e"/>']
  };
  function marmota(a = 'normal', r = puesto) {
    const pon = h => { const x = ROPA[r[h]]; return x && x[0] === h ? x[3] : ''; }, [b1, b2] = pon('cuello') || ['#d52b1e', '#b51f14'];
    return `<svg class="mm viva" data-m="${a}" viewBox="0 0 120 142" aria-hidden="true"><ellipse class="m-som" cx="60" cy="136" rx="42" ry="5" fill="#000" opacity=".13"/><g class="m-todo">
<g class="m-cola"><path d="M84 122c14 4 28-2 32-16-11-4-26-1-34 7z" fill="#7a4a26"/><path d="M98 118c8-1 14-5 16-11-6-1-12 0-17 2z" fill="#5f3818"/></g>
<ellipse cx="43" cy="134" rx="14" ry="6.500" fill="#7a4a26"/><ellipse cx="77" cy="134" rx="14" ry="6.500" fill="#7a4a26"/>
<g class="m-cuerpo"><path d="M60 68c-27 0-38 20-38 41 0 19 13 27 38 27s38-8 38-27c0-21-11-41-38-41z" fill="#b4763f"/><path d="M80 73c12 8 18 22 18 36 0 19-13 27-38 27 26-9 32-36 20-63z" fill="#9a6235"/><ellipse cx="59" cy="112" rx="23" ry="21" fill="#f3dcb6"/><path d="M50 104q3 3 6 0M61 110q3 3 6 0M51 118q3 3 6 0" fill="none" stroke="#dfc093" stroke-width="2" stroke-linecap="round"/></g>
<g class="m-bi${r.mano ? ' con' : ''}">${pon('mano')}<path d="M36 82c-13 6-20 18-16 30 5 4 10 1 10-6 1-6 6-10 13-13z" fill="#9a6235"/><path d="M20 108q-1 5 3 6M25 108q0 5 3 5" fill="none" stroke="#7a4a26" stroke-width="1.600" stroke-linecap="round"/></g>
<g class="m-bd"><path d="M84 82c13 6 20 18 16 30-5 4-10 1-10-6-1-6-6-10-13-13z" fill="#8a5429"/><path d="M100 108q1 5-3 6M95 108q0 5-3 5" fill="none" stroke="#6d4220" stroke-width="1.600" stroke-linecap="round"/></g>
<g class="m-cabeza"><g class="m-oi"><circle cx="33" cy="23" r="9" fill="#9a6235"/><circle cx="33" cy="24" r="4.500" fill="#e8b48a"/></g><g class="m-od"><circle cx="87" cy="23" r="9" fill="#9a6235"/><circle cx="87" cy="24" r="4.500" fill="#e8b48a"/></g>
<path d="M60 9C36 9 24 27 24 46c0 20 14 33 36 33s36-13 36-33C96 27 84 9 60 9z" fill="#b4763f"/><path d="M60 9c-9 0-14 6-14 15 0 6 6 9 14 9s14-3 14-9c0-9-5-15-14-15z" fill="#8a5429"/><path d="M60 47c-15 0-24 7-24 16 0 11 11 16 24 16s24-5 24-16c0-9-9-16-24-16z" fill="#f3dcb6"/>
<circle cx="35" cy="57" r="6" fill="#e88f6d" opacity=".6"/><circle cx="85" cy="57" r="6" fill="#e88f6d" opacity=".6"/>
<g class="o-abi"><g class="m-par"><circle cx="48" cy="45" r="6" fill="#241509"/><circle cx="72" cy="45" r="6" fill="#241509"/><g class="m-pup"><circle cx="50" cy="43" r="2.200" fill="#fff"/><circle cx="74" cy="43" r="2.200" fill="#fff"/><circle cx="46.500" cy="47.500" r="1" fill="#fff" opacity=".7"/><circle cx="70.500" cy="47.500" r="1" fill="#fff" opacity=".7"/></g></g></g>
<path class="o-fel" d="M42 47q6-8 12 0M66 47q6-8 12 0" ${TINTA}/><path class="o-due" d="M42 45q6 6 12 0M66 45q6 6 12 0" ${TINTA}/><path class="o-ceja" d="M41 38l10-4M79 38l-10-4" ${TINTA}/>
${pon('cara')}
<g class="b-nor"><path d="M55 66h10v7q-5 3-10 0z" fill="#fff" stroke="#c9b28d"/><path d="M60 66v7" stroke="#c9b28d"/><path d="M49 63q5 6 11 1 6 5 11-1" ${TINTA}/></g>
<g class="b-abi"><path d="M47 62q13 5 26 0-1 14-13 14T47 62z" fill="#5b1d16"/><path d="M52 72q8-5 16 0-3 4-8 4t-8-4z" fill="#e5726b"/><path d="M54 63.500q6 1.500 12 0v5q-6 2.500-12 0z" fill="#fff"/></g>
<path class="b-tri" d="M51 71q9-7 18 0" ${TINTA}/><ellipse class="b-oh" cx="60" cy="69" rx="5" ry="6" fill="#5b1d16"/><path class="lagr" d="M80 52q6 8 0 11-6-3 0-11z" fill="#6fc0ea"/>
<path d="M53 52q7-5 14 0-2 8-7 8t-7-8z" fill="#241509"/><path d="M56 52.500q3-1.500 6 0" stroke="#7a5a44" stroke-width="1.500" fill="none" stroke-linecap="round"/>${pon('cabeza')}</g>
<g class="m-buf"><g class="m-punta"><path d="M76 84l13-3 5 25-13 3z" fill="${b2}"/>${r.cuello ? '<path d="M79 98l13-3" stroke="#fff" stroke-width="3" opacity=".75"/>' : '<path d="M83.500 89l3.500-.700 1 4.200 4-.900.700 3.500-4 .900 1 4-3.500.800-1-4.200-4 .900-.700-3.300 4-1z" fill="#fff"/>'}</g><path d="M32 74c10 9 46 9 56 0l4 9c-14 12-50 12-64 0z" fill="${b1}"/><path d="M44 82q16 5 32 0" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/></g>
</g><g class="m-zz" fill="#0b57a4" font-family="Archivo,Arial,sans-serif" font-weight="850"><text x="92" y="22" font-size="16">z</text><text x="102" y="8" font-size="12">z</text></g></svg>`;
  }

  /* ================= Personajes =================
     [piel, sombra, pelo, ropa, ropa2, detrás, delante, ropa por encima] */
  const GENTE = {
    Luis: ['#e2aa7f', '#c98d62', '#2b1b12', '#ffd21f', '#0b57a4', '',
      '<path d="M33 46C28 24 42 11 62 12c19 0 30 12 25 34-3-3-4-9-5-13-7 3-15 1-21-3-6 6-15 6-21 5-3 3-5 7-7 11z" fill="H"/><path d="M46 20q8-7 18-5" stroke="#4a3323" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M36 58c0 17 11 25 24 25s24-8 24-25c-3 5-6 7-9 7-5-3-9-3-15-3s-10 0-15 3c-3 0-6-2-9-7z" fill="H" opacity=".34"/>',
      '<path d="M14 134c1-24 12-32 32-36l6 36zM106 134c-1-24-12-32-32-36l-6 36z" fill="#0b57a4"/><path d="M46 97l-7 6 11 14 2-16zM74 97l7 6-11 14-2-16z" fill="#083f78"/>'],
    Lukas: ['#f6d3b3', '#e0b48f', '#dba03a', '#2f7a5a', '#225c43', '',
      '<path d="M34 44c-3-8-3-20 6-25C46 9 74 7 83 19c6 6 5 17 3 25-3-3-4-8-6-12-8 2-20 1-28-4-4 6-10 8-14 8-2 2-3 5-4 8z" fill="H"/><path d="M44 19c8 1 20 7 34 4" stroke="#f0c066" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
      '<path d="M38 100c4 10 12 14 22 14s18-4 22-14l6 5c-5 13-15 19-28 19s-23-6-28-19z" fill="#225c43"/><path d="M52 118v14M68 118v14" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>'],
    Anna: ['#f8d8c0', '#e6b596', '#b14a20', '#0b57a4', '#083f78', '<path d="M60 8C36 8 26 26 28 48c1 16 0 28-7 42 12 6 25 2 28-4h22c3 6 16 10 28 4-7-14-8-26-7-42C94 26 84 8 60 8z" fill="H"/>',
      '<path d="M33 48c-3-22 10-35 27-35s30 13 27 35c-3-4-5-8-6-14-10 1-22-3-29-11-3 9-10 15-16 17-1 3-2 5-3 8z" fill="H"/><path d="M52 23c-3 8-8 13-14 16" stroke="#d1682f" stroke-width="2.500" fill="none" stroke-linecap="round"/><g fill="#d98d63"><circle cx="45" cy="59" r="1.100"/><circle cx="49" cy="61" r="1.100"/><circle cx="71" cy="61" r="1.100"/><circle cx="75" cy="59" r="1.100"/></g>',
      '<path d="M44 96l16 16 16-16 7 5-15 21h-16l-15-21z" fill="#fff"/><path d="M60 112v22" stroke="#083f78" stroke-width="2"/><circle cx="66" cy="124" r="2" fill="#ffd21f"/>'],
    Sara: ['#b97a50', '#9c6039', '#1f1410', '#d52b1e', '#a51c12', '<circle cx="60" cy="10" r="13" fill="H"/><path d="M50 4q5-6 12-4" stroke="#463028" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M32 52C24 26 40 13 60 13s36 13 28 39z" fill="H"/>',
      '<path d="M34 46C30 26 42 16 60 16s30 10 26 30c-4-4-6-9-9-15-11 3-23 3-34 0-3 6-5 11-9 15z" fill="H"/><path d="M40 27q20-9 40 0" stroke="#ffd21f" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="33" cy="66" r="4.500" fill="none" stroke="#e8b730" stroke-width="2.200"/><circle cx="87" cy="66" r="4.500" fill="none" stroke="#e8b730" stroke-width="2.200"/>',
      '<path d="M44 90q16 9 32 0v13q-16 9-32 0z" fill="#a51c12"/><path d="M44 95q16 9 32 0" stroke="#d52b1e" stroke-width="1.600" fill="none"/>'],
    'Frau Keller': ['#f4d0b5', '#ddae8e', '#b9bec3', '#7a3f77', '#5c2c5a', '<path d="M60 9C36 9 27 26 28 50c0 10 0 18 3 24h58c3-6 3-14 3-24C93 26 84 9 60 9z" fill="H"/>',
      '<path d="M33 52C28 26 42 14 62 14c18 0 29 13 25 38-4-5-6-12-7-18-12 0-22-4-28-10-2 9-9 14-14 16-2 4-3 8-5 12z" fill="H"/><path d="M53 22c-3 7-8 11-13 13" stroke="#dfe3e6" stroke-width="2.500" fill="none" stroke-linecap="round"/><g fill="#fff" fill-opacity=".25" stroke="#7a3f77" stroke-width="2.600"><circle cx="49" cy="50" r="9"/><circle cx="71" cy="50" r="9"/><path d="M58 49q2-2 4 0M40 48l-6-2M80 48l6-2" fill="none"/></g>',
      '<path d="M48 97l12 18 12-18 9 4-12 33H51l-12-33z" fill="#fff"/><path d="M46 97l-9 4 9 14 4 4zM74 97l9 4-9 14-4 4z" fill="#5c2c5a"/><path d="M48 98q12 13 24 0" fill="none" stroke="#e8b730" stroke-width="2.400" stroke-dasharray=".1 4" stroke-linecap="round"/>'],
    'Herr Meier': ['#f0c29f', '#d8a27c', '#7a685a', '#f4efe2', '#4b5a34', '',
      '<path d="M33 56c-3-8-2-14 1-17l4 14zM87 56c3-8 2-14-1-17l-4 14z" fill="H"/><path d="M45 67q15-10 30 0-6 7-15 2.500Q51 74 45 67z" fill="H"/><path d="M34 30l6-24q20-9 40 0l6 24z" fill="#4b5a34"/><path d="M34 24h52l2 8H32z" fill="#2f3a20"/><ellipse cx="60" cy="32" rx="38" ry="6" fill="#5d7040"/><path d="M78 24C92 14 92 2 87-5c-7 9-11 18-9 29z" fill="#d52b1e"/>',
      '<path d="M14 134c1-24 12-33 32-36l14 36zM106 134c-1-24-12-33-32-36l-14 36z" fill="#4b5a34"/><path d="M60 102l-11-6v13zM60 102l11-6v13z" fill="#d52b1e"/><circle cx="60" cy="102" r="3.200" fill="#a51c12"/>']
  };
  function cara(n) {
    const [piel, som, pelo, ropa, , detras, delante, encima] = GENTE[n] || GENTE.Luis, H = s => s.replace(/fill="H"/g, `fill="${pelo}"`), bigote = n === 'Herr Meier', T = `fill="none" stroke="#2b1a12" stroke-width="3" stroke-linecap="round"`;
    return `<svg class="cc viva" data-n="${E(n)}" data-m="normal" viewBox="0 -10 120 144" aria-hidden="true"><g class="c-todo"><g class="c-cab c-det">${H(detras)}</g><path d="M14 142v-6c1-26 15-38 46-38s45 12 46 38v6z" fill="${ropa}"/><path d="M50 74h20v24q-10 10-20 0z" fill="${som}"/>${encima}
<g class="c-cab"><circle cx="34" cy="54" r="6" fill="${som}"/><circle cx="86" cy="54" r="6" fill="${som}"/><path d="M35 48c0-19 10-29 25-29s25 10 25 29c0 21-10 35-25 35S35 69 35 48z" fill="${piel}"/><circle cx="43" cy="62" r="5" fill="#e8755a" opacity=".28"/><circle cx="77" cy="62" r="5" fill="#e8755a" opacity=".28"/>
<g class="o-abi"><g class="m-par"><circle cx="49" cy="51" r="3.800" fill="#241509"/><circle cx="71" cy="51" r="3.800" fill="#241509"/><g class="m-pup"><circle cx="50.300" cy="49.600" r="1.300" fill="#fff"/><circle cx="72.300" cy="49.600" r="1.300" fill="#fff"/></g></g></g><path class="o-fel" d="M44 52q5-6 10 0M66 52q5-6 10 0" ${T}/>
<g class="c-cej" fill="none" stroke="${n === 'Frau Keller' ? '#8d9297' : pelo}" stroke-width="2.600" stroke-linecap="round"><path d="M44 42q5-3 9-1"/><path d="M76 42q-5-3-9-1"/></g><path d="M59 55q-3 6 1 6" fill="none" stroke="${som}" stroke-width="2.400" stroke-linecap="round"/>
<path class="b-nor" d="M${bigote ? '54 72q6 4 12 0' : '52 69q8 7 16 0'}" ${T}/><g class="b-abi"><ellipse cx="60" cy="${bigote ? 73 : 71}" rx="7" ry="6" fill="#5b1d16"/><path d="M55 ${bigote ? 76 : 74}q5-3 10 0-2 3-5 3t-5-3z" fill="#e5726b"/></g><path class="b-tri" d="M53 73q7-6 14 0" ${T}/>${H(delante)}</g></g></svg>`;
  }

  /* Elementos sueltos */
  const abeto = (x, y, s, c = '#2c6a4c', d = '#20523a') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="d-abe"><path d="M-4 0h8v14h-8z" fill="#6d4526"/><path d="M0-70l22 34H12l17 24H16L32 4h-64l16-16h-13l17-24h-10z" fill="${c}"/><path d="M0-70l22 34H12l17 24H16L32 4H0z" fill="${d}"/></g></g>`;
  const chalet = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M20-62h11v22H20z" fill="#8a8f92"/><g class="d-humo" fill="#fff"><circle cx="26" cy="-70" r="6"/><circle cx="30" cy="-74" r="8"/><circle cx="25" cy="-78" r="7"/></g><path d="M-40 0v-34h80V0z" fill="#a8683a"/><path d="M8 0v-34h32V0z" fill="#8c5229"/><path d="M-40-12h80v12h-80z" fill="#efe6d6"/><path d="M-54-30L0-66l54 36-6 7L0-54l-48 31z" fill="#5a3a26"/><path d="M-26-30h16v14h-16zM12-30h16v14H12z" fill="#ffe9a6"/><path d="M-8 0v-20H6V0z" fill="#5a3a26"/><path d="M-28-14h20v4h-20zM10-14h20v4H10z" fill="#d52b1e"/></g>`;
  const vaca = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 0v-14h6V0zM14 0v-14h6V0z" fill="#e9e2d6"/><path d="M-30-34q26-8 52 0v18q-26 6-52 0z" fill="#fff"/><path d="M-22-35q10-3 14 3 0 8-8 9-8-3-6-12zM2-36q10-2 13 3 0 10-8 10-7-4-5-13z" fill="#6d4526"/><g class="d-vaca"><path d="M20-44q14-3 16 6 1 12-7 14-9-2-9-20z" fill="#6d4526"/><path d="M26-32q9-3 10 3-1 6-7 5-4-2-3-8z" fill="#f2c3a7"/><path d="M20-22h10v3H20z" fill="#d52b1e"/><circle cx="25" cy="-16" r="4" fill="#e0ad1c"/></g></g>`;
  const tren = (x, y, s, n = 4) => `<g transform="translate(${x} ${y}) scale(${s})">${[...Array(n)].map((_, i) => `<g transform="translate(${i * 104} 0)"><path d="${i === n - 1 ? 'M0-32h76q20 4 24 32H0z' : 'M0-32h100V0H0z'}" fill="#d52b1e"/><path d="M0-9h100v9H0z" fill="#a51c12"/><path d="M8-26h18v11H8zM32-26h18v11H32zM56-26h18v11H56z" fill="#dff1f7"/><circle cx="20" cy="2" r="5" fill="#2a2a2a"/><circle cx="80" cy="2" r="5" fill="#2a2a2a"/></g>`).join('')}</g>`;
  const gondola = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3-34h6v16h-6z" fill="#444"/><rect x="-22" y="-20" width="44" height="34" rx="7" fill="#d52b1e"/><path d="M-16-13h14v13h-14zM2-13h14v13H2z" fill="#dff1f7"/></g>`;
  const barco = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="d-barco"><path d="M0-52L30-8H0z" fill="#fff"/><path d="M-4-44L-24-8h20z" fill="#ffd21f"/><path d="M-30-4h64l-10 14h-44z" fill="#8c3b1f"/></g></g>`;
  const nube = (x, y, s, t) => `<g class="d-nube" style="animation-duration:${t}s;animation-delay:-${t * .4}s"><path transform="translate(${x} ${y}) scale(${s})" d="M-46 0a16 16 0 012-32 24 24 0 0144-8 18 18 0 0130 10A15 15 0 0142 0z" fill="#fff" opacity=".85"/></g>`;
  const nieve = [...Array(26)].map((_, i) => `<circle class="d-nieve" cx="${i * 47 % 1200}" cy="-10" r="${3 + i % 3}" fill="#fff" style="animation-duration:${6 + i % 5}s;animation-delay:-${i * 1.7 % 9}s"/>`).join('');
  /* Cofre: al abrirse, la tapa gira y salen flores */
  const cofre = (abierto, listo) => `<svg class="cofre${abierto ? ' ab' : listo ? ' li' : ''}" viewBox="0 0 100 92" aria-hidden="true"><ellipse cx="50" cy="86" rx="40" ry="5" opacity=".13"/><g class="co-luz">${[-34, -17, 0, 17, 34].map(a => `<path d="M46 40L40-6h20L54 40z" fill="#fff3b0" opacity=".8" transform="rotate(${a} 50 44)"/>`).join('')}</g><path d="M14 42h72v36q0 6-6 6H20q-6 0-6-6z" fill="#a8683a"/><path d="M14 42h72v9H14z" fill="#6d3f1f"/><path d="M20 42h9v42h-9zM71 42h9v42h-9z" fill="#ffd21f"/><g class="co-tapa"><path d="M12 42V30q0-18 18-18h40q18 0 18 18v12z" fill="#c07b47"/><path d="M20 42V18q3-5 9-6v30zM71 12q6 1 9 6v24h-9z" fill="#ffd21f"/></g><path d="M40 36h20v14q0 8-10 10-10-2-10-10z" fill="#d52b1e"/><path d="M47.500 40h5v4.500H57v5h-4.500V54h-5v-4.500H43v-5h4.500z" fill="#fff"/></svg>`;
  const flor = `<svg class="flor" viewBox="-11 -11 22 22" aria-hidden="true">${FLOR(0, 0, 1)}</svg>`;
  const trenito = `<svg class="trenito" viewBox="0 0 64 40" aria-hidden="true"><path d="M4 6h40q12 3 16 24H4z" fill="#d52b1e"/><path d="M4 24h55l1 6H4z" fill="#a51c12"/><path d="M9 11h10v9H9zM23 11h10v9H23zM38 11h7q5 3 7 9H38z" fill="#dff1f7"/><path d="M0 28h4" stroke="#444" stroke-width="3"/><g class="t-rue" fill="#2a2a2a"><circle cx="16" cy="32" r="5"/><circle cx="46" cy="32" r="5"/></g></svg>`;
  const suelto = d => `<svg viewBox="-60 -80 120 100" aria-hidden="true">${d}</svg>`;
  const deco = i => suelto([abeto(-14, 0, .85) + abeto(26, 6, .6), chalet(0, 8, .9), vaca(0, 6, 1.25), `<g class="d-gon">${gondola(0, -10, 1.3)}</g>` + '<path d="M-60-58L60-38" stroke="#777" stroke-width="2"/>', barco(0, 0, 1), abeto(0, 4, 1)][i % 6]);

  function escena(n) {
    const e = [
      `<defs><linearGradient id="s0" x2="0" y2="1"><stop stop-color="#8fd0e8"/><stop offset="1" stop-color="#e6f5ef"/></linearGradient></defs><path fill="url(#s0)" d="M0 0h1200v420H0z"/><circle cx="960" cy="92" r="46" fill="#ffd21f" class="d-sol"/>${nube(300, 80, 1.1, 90)}${nube(760, 60, .8, 120)}${nube(1050, 130, .7, 105)}
<path d="M330 290l120-120 60 48 96-128 110 118 70-60 130 142z" fill="#8db6cd"/><path d="M606 90l110 118 70-60 130 142H700z" fill="#789fb9"/><path d="M606 90l46 50-26 8-18-14-22 18-20-10zM450 170l28 23-22 10-28-9z" fill="#fff"/>
<path d="M0 270q200-70 420-10t420-14 360 10v164H0z" fill="#9ccb7a"/><path d="M0 330q300-44 620-14t580-16v120H0z" fill="#4ea3c4"/><path d="M0 342q300-40 620-14t580-14" stroke="#bfe3ee" stroke-width="4" fill="none"/>
${chalet(180, 278, .8)}${chalet(1010, 270, .7)}${abeto(300, 282, .7)}${abeto(345, 290, .55)}${abeto(1100, 278, .8)}${abeto(880, 274, .5)}
<path d="M520 300h700v9H520zM560 309h14v40h-14zM680 309h14v40h-14zM800 309h14v40h-14zM920 309h14v40h-14zM1040 309h14v40h-14zM1160 309h14v40h-14z" fill="#c9bda5"/><defs><clipPath id="tun"><path d="M528 200h700v140H528z"/></clipPath></defs><path d="M500 312v-34q0-24 26-24h8v58z" fill="#6f6a5f"/><path d="M512 312v-28q0-16 16-16h6v44z" fill="#2b2a28"/><g clip-path="url(#tun)"><g class="d-tren">${tren(560, 294, .9)}</g></g>${barco(420, 366, .8)}
<path d="M0 392q240-40 520-8t680-6v42H0z" fill="#4f9148"/>${abeto(70, 392, 1.1)}${abeto(1150, 396, 1)}`,
      `<defs><linearGradient id="s1" x2="0" y2="1"><stop stop-color="#ffd37a"/><stop offset="1" stop-color="#fff1cf"/></linearGradient></defs><path fill="url(#s1)" d="M0 0h1200v420H0z"/><circle cx="800" cy="120" r="54" fill="#fff6dc" class="d-sol"/>${nube(240, 90, 1, 110)}${nube(980, 80, .8, 95)}
<path d="M180 300l200-170 80 70 150-150 170 190 110-80 220 160z" fill="#7fa0a8"/><path d="M610 50l170 190 110-80 220 140H700z" fill="#668991"/><path d="M610 50l60 68-30 12-24-18-26 22-32-32zM380 130l38 34-28 10-34-16z" fill="#fff"/>
<path d="M0 280q180-60 420-24t420-20 360 20v164H0z" fill="#3a7a5c"/>${[60, 120, 200, 520, 590, 660, 980, 1050, 1130].map((x, i) => abeto(x, 296 - i % 3 * 8, .62, '#2f6b50', '#24553f')).join('')}
<path d="M640 128L1200 40" stroke="#5b5b5b" stroke-width="3"/><g class="d-telef">${gondola(860, 126, 1)}</g><g class="d-telef b">${gondola(860, 126, 1)}</g>
<path d="M0 330q280-60 600-18t600-24v132H0z" fill="#94c25c"/><path d="M0 378q340-50 700-12t500-16v70H0z" fill="#7aad46"/>${chalet(960, 338, 1.1)}${vaca(400, 356, 1.2)}${vaca(560, 384, 1.5)}${vaca(250, 392, 1.1)}`,
      `<defs><linearGradient id="s2" x2="0" y2="1"><stop stop-color="#f49a86"/><stop offset="1" stop-color="#ffe0c2"/></linearGradient><linearGradient id="h2" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bfe3ee"/></linearGradient></defs><path fill="url(#s2)" d="M0 0h1200v420H0z"/><circle cx="620" cy="190" r="60" fill="#fff0c9"/>
<path d="M0 320l160-130 90 60 150-140 140 150 120-80 160 130 130-90 250 120v80H0z" fill="#d98f8c"/>
<path d="M420 420l330-350 90 90 60-44 300 260v44z" fill="#9fb9c9"/><path d="M750 70l90 90 60-44 300 260v44H820z" fill="#7f9cb0"/><path d="M750 70l90 90 60-44 118 102-58-14-40 34-52-40-44 30-50-54-54 26-46-10z" fill="url(#h2)"/>
<path d="M0 350q220-90 520-30t680-20v120H0z" fill="url(#h2)"/><path d="M0 390q340-50 700-10t500-14v54H0z" fill="#e9f6f9"/>
<g transform="translate(900 318)"><path d="M-70 0v-46h140V0z" fill="#6d7a80"/><path d="M-78-46h156l-16-16H-62z" fill="#e9f6f9"/><path d="M-56-34h24v16h-24zM-16-34h24v16h-24zM24-34h24v16H24z" fill="#ffe9a6"/><path d="M58-62v-74" stroke="#444" stroke-width="4"/><rect x="60" y="-136" width="42" height="42" fill="#d52b1e"/><path d="M77-129h8v10h10v8H85v10h-8v-10H67v-8h10z" fill="#fff"/></g><g class="d-tren">${tren(520, 344, .9, 3)}</g>${nieve}`
    ];
    return `<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${e[n]}</svg>`;
  }
  return { ic, bandera, marmota, cara, deco, escena, viste, ROPA, cofre, flor, trenito };
})();
