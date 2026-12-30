/* Motor de Murmel: lee el curso, crea ejercicios, corrige, programa repasos y fusiona progreso.
   No toca la pantalla, así que se puede probar con Node (ver pruebas/). */
const Motor = (() => {
  const NIVELES = ['A1', 'A2', 'B1'];
  const LECCIONES = ['Palabras 1', 'Palabras 2', 'Palabras 3', 'Gramática', 'Escucha y habla', 'Historia', 'Examen'];
  const SOLO_PLURAL = ['die Eltern', 'die Pommes', 'die Nudeln', 'die Möbel', 'die Nebenkosten', 'die Schulden'];

  const azar = n => Math.floor(Math.random() * n);
  const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const saca = (a, n) => mezcla(a).slice(0, n);
  const unicos = a => [...new Set(a)];

  /* ---------- Lectura del curso ---------- */
  function lee(textos) {
    const unidades = [];
    for (const texto of textos) for (const trozo of ('\n' + texto).split('\n# ').slice(1)) {
      const lineas = trozo.split('\n');
      const [nivel, titulo, sub] = lineas.shift().split('|').map(s => s.trim());
      const u = { nivel, titulo, sub, voc: [], fra: [], guia: [], hue: [], res: [], dia: { titulo: '', lineas: [], preg: [] }, suiza: '' };
      let sec = '';
      for (const cruda of lineas) {
        const l = cruda.trim();
        if (!l) continue;
        if (l[0] === '@') { sec = l[1]; if (sec === 'd') u.dia.titulo = l.slice(2).trim(); continue; }
        if (sec === 'v') u.voc.push(palabra(l));
        else if (sec === 'f') u.fra.push(frase(l));
        else if (sec === 'g') u.guia.push(l);
        else if (sec === 'h') u.hue.push(hueco(l));
        else if (sec === 'r') { const [q, ...ops] = l.split('|'); u.res.push({ q, ops }); }
        else if (sec === 'd') {
          if (l[0] === '?') { const [q, ...ops] = l.slice(1).split('|'); u.dia.preg.push({ q, ops }); }
          else { const i = l.indexOf(': '), k = l.indexOf('='); u.dia.lineas.push({ quien: l.slice(0, i), de: l.slice(i + 2, k), es: l.slice(k + 1) }); }
        }
        else if (sec === 's') u.suiza += (u.suiza ? ' ' : '') + l;
      }
      const n = unidades.filter(x => x.nivel === nivel).length + 1;
      u.id = nivel.toLowerCase() + '-' + String(n).padStart(2, '0');
      u.n = unidades.length;
      u.voc.forEach(v => v.u = u.n);
      unidades.push(u);
    }
    const c = { unidades, pal: new Map(), lex: new Set(), medio: new Set(), formas: new Map() };
    for (const u of unidades) {
      for (const v of u.voc) if (!c.pal.has(v.de)) c.pal.set(v.de, v);
      const frases = [...u.fra.flatMap(f => [...f.de, f.es]), ...u.hue.flatMap(h => [h.full, h.es]), ...u.dia.lineas.flatMap(d => [d.de, d.es])];
      for (const f of frases) {
        trocea(f).forEach(t => c.lex.add(norma(t)));
        /* palabras que no abren frase: así sabemos cuáles llevan mayúscula de verdad */
        const r = sinPar(f).split(/\s+/); r.forEach((t, i) => { if (i && !/[.!?:…]$/.test(r[i - 1]) && !/^[¿¡«]/.test(t) && limpia(t)) c.medio.add(limpia(t)); });
      }
      /* formas alemanas tal como se escriben, para buscar palabras que suenan parecido */
      for (const f of u.fra) trocea(f.de[0]).forEach((t, i) => { if (i && t.length > 2) c.formas.set(norma(t), t); });
      for (const v of u.voc) { trocea(v.de).forEach(t => { c.lex.add(norma(t)); c.medio.add(t); if (t.length > 2) c.formas.set(norma(t), t); }); trocea(v.es).forEach(t => c.medio.add(t)); }
      for (const h of u.hue) h.ops.forEach(o => trocea(o).forEach(t => c.lex.add(norma(t))));
    }
    return c;
  }
  function palabra(l) {
    let em = ''; const a = l.indexOf(' @'); if (a > 0) { em = l.slice(a + 2); l = l.slice(0, a); }
    const i = l.indexOf('='), es = l.slice(i + 1).trim(); let de = l.slice(0, i).trim(), pl = '';
    const m = de.match(/^(.*) \((.+)\)$/); if (m) { de = m[1]; pl = 'die ' + m[2]; }
    const g = de.match(/^(der|die|das) [A-ZÄÖÜ]/);
    return { de, es, pl, em, art: g && !SOLO_PLURAL.includes(de) ? g[1] : '' };
  }
  const frase = l => { const i = l.indexOf('='); return { de: l.slice(0, i).split(' / '), es: l.slice(i + 1) }; };
  function hueco(l) {
    const i = l.indexOf('='), de = l.slice(0, i), m = de.match(/^(.*?)\[(.+?)\](.*)$/), ops = m[2].split('|');
    return { a: m[1], b: m[3], ops, es: l.slice(i + 1), full: m[1] + ops[0] + m[3] };
  }

  /* ---------- Texto ---------- */
  const sinPar = s => s.replace(/\s*\([^)]*\)/g, '').trim();
  const limpia = t => t.replace(/^[¿¡«"(…]+|[.,;:!?»")…]+$/g, '');
  const trocea = s => sinPar(s).split(/\s+/).map(limpia).filter(Boolean);
  const norma = s => trocea(s).join(' ').toLowerCase().replace(/ß/g, 'ss').replace(/[’']/g, '');
  const pliega = s => s.replace(/ae|ä/g, 'a').replace(/oe|ö/g, 'o').replace(/ue|ü/g, 'u');
  /* Quita la mayúscula inicial de frase para no regalar cuál es la primera palabra. */
  function fichas(c, s) {
    const t = trocea(s);
    if (t.length) { const b = t[0][0].toLowerCase() + t[0].slice(1); if (b !== t[0] && c.medio.has(b) && !c.medio.has(t[0])) t[0] = b; }
    return t;
  }
  function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
    return p[b.length];
  }

  /* ---------- Corrección ---------- */
  /* Devuelve {ok, nota}. Perdona una errata pequeña salvo que lo escrito sea otra palabra real (dem / den). */
  function corrigeTexto(c, dado, soluciones) {
    const x = norma(dado);
    if (!x) return { ok: false };
    for (const s of soluciones) if (norma(s) === x) return { ok: true };
    for (const s of soluciones) {
      const a = x.split(' '), b = norma(s).split(' ');
      if (a.length !== b.length) continue;
      let dieresis = false, errata = false, mal = false;
      a.forEach((t, i) => {
        if (t === b[i]) return;
        if (c.lex.has(t)) mal = true;
        else if (pliega(t) === pliega(b[i])) dieresis = true;
        else if (!errata && b[i].length > 3 && distancia(t, b[i]) === 1) errata = true;
        else mal = true;
      });
      if (!mal) return { ok: true, nota: errata ? 'Tienes una errata, fíjate:' : 'Cuidado con la diéresis:' };
    }
    return { ok: false };
  }
  function corrige(c, ex, r) {
    switch (ex.t) {
      case 'ban': {
        const x = norma(r.join(' '));
        if (ex.sol.some(s => norma(s) === x)) return { ok: true };
        if (ex.dir === 'de-es' && x.split(' ').sort().join(' ') === norma(ex.sol[0]).split(' ').sort().join(' ')) return { ok: true, nota: 'Vale. Lo más natural es:' };
        return { ok: false };
      }
      case 'esc': case 'com': return corrigeTexto(c, r, ex.sol);
      case 'let': return { ok: norma(r.join('')) === norma(ex.pal) };
      case 'ord': return { ok: r.every((x, i) => x === i + 1) && r.length === ex.orden.length };
      case 'par': case 'mem': case 'ray': case 'guia': case 'hist': return { ok: true };
      default: return { ok: r === ex.ok };
    }
  }
  const CIFRAS = 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split(' ');
  /* Compara lo que ha entendido el micrófono con la frase. Devuelve qué palabras se han reconocido. */
  function corrigeVoz(frase, oidos) {
    const meta = norma(frase).split(' ');
    let mejor = null;
    for (const o of oidos) {
      const bolsa = norma(o).split(' ').map(t => /^\d+$/.test(t) && CIFRAS[+t] ? CIFRAS[+t] : t);
      const bien = meta.map(m => { const i = bolsa.findIndex(t => t === m || (m.length > 3 && distancia(pliega(t), pliega(m)) <= 1)); if (i < 0) return false; bolsa.splice(i, 1); return true; });
      const p = bien.filter(Boolean).length / meta.length;
      if (!mejor || p > mejor.p) mejor = { p, bien };
    }
    return { ok: !!mejor && mejor.p >= 0.65, bien: mejor ? mejor.bien : [] };
  }

  /* ---------- Creación de ejercicios (objetos planos) ---------- */
  const tipo = v => v.art ? 's' : /^[A-ZÄÖÜ]/.test(v.de) ? 'n' : 'o';
  function ruido(pool, v, n, campo) {
    const vale = pool.filter(x => x.de !== v.de && x.es !== v.es);
    const elegidos = [], vistos = new Set([v[campo]]);
    for (const x of [...mezcla(vale.filter(x => tipo(x) === tipo(v))), ...mezcla(vale)]) {
      if (elegidos.length === n) break;
      if (!vistos.has(x[campo])) { vistos.add(x[campo]); elegidos.push(x); }
    }
    return elegidos;
  }
  /* Elige una palabra de la frase según `nota` y la separa: [antes, palabra, después]. */
  function parte(s, nota) {
    const re = /[^\s.,;:!?»«"„“…]+/g, l = []; let m;
    while ((m = re.exec(s))) l.push([m.index, m[0], nota(m[0])]);
    const [i, t] = l.sort((a, b) => b[2] - a[2])[0];
    return [s.slice(0, i), t, s.slice(i + t.length)];
  }
  function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
  /* Las palabras del curso que más se parecen: [palabra, distancia] */
  /* Clave de cómo suena, para no enfrentar palabras que se oyen igual (ist / isst, das / dass, seit / seid) */
  const suena = t => norma(t).replace(/dt/g, 't').replace(/(.)\1/g, '$1').replace(/v/g, 'f').replace(/ä/g, 'e').replace(/ie/g, 'i').replace(/([aeiouöü])h/g, '$1').replace(/([aeiouöü])\1/g, '$1').replace(/d$/, 't').replace(/b$/, 'p').replace(/g$/, 'k');
  function parecidas(c, t) {
    const x = norma(t), may = t[0] !== t[0].toLowerCase(), l = [], son = suena(t), lejos = x.length > 11 ? 99 : 4;
    for (const [k, f] of c.formas) if (k !== x && suena(k) !== son && Math.abs(k.length - x.length) < lejos && (f[0] !== f[0].toLowerCase()) === may) l.push([f, lev(k, x) + (k[0] === x[0] ? 0 : .5) + Math.random() * .4]);
    return l.sort((a, b) => a[1] - b[1]).slice(0, 4);
  }
  function opciones(bien, mal) { const ops = mezcla([bien, ...mal]); return { ops, ok: ops.indexOf(bien) }; }
  const G = {
    img(c, pool, v) {
      const otros = saca(pool.filter(x => x.em && x.em !== v.em && x.de !== v.de && x.es !== v.es), 3);
      const o = opciones(v, otros);
      return { t: 'img', es: v.es, de: v.de, ops: o.ops.map(x => ({ de: x.de, em: x.em })), ok: o.ok, w: [v.de] };
    },
    trad(c, pool, v) { return { t: 'trad', de: v.de, es: v.es, ...opciones(v.es, ruido(pool, v, 3, 'es').map(x => x.es)), w: [v.de] }; },
    inv(c, pool, v) { return { t: 'inv', de: v.de, es: v.es, ...opciones(v.de, ruido(pool, v, 3, 'de').map(x => x.de)), w: [v.de] }; },
    oye(c, pool, v) { return { t: 'oye', de: v.de, es: v.es, ...opciones(v.de, ruido(pool, v, 2, 'de').map(x => x.de)), w: [v.de] }; },
    par(c, vs, audio) {
      const izq = mezcla(vs.map((_, i) => i)), giro = 1 + azar(vs.length - 1);          // ninguna pareja queda ya alineada
      return { t: 'par', audio: !!audio, pares: vs.map(v => [v.de, v.es]), izq, der: izq.map((_, k) => izq[(k + giro) % izq.length]), w: vs.map(v => v.de) };
    },
    art(v) { return { t: 'art', de: v.de, es: v.es, nom: v.de.slice(4), ops: ['der', 'die', 'das'], ok: ['der', 'die', 'das'].indexOf(v.art), w: [v.de] }; },
    pal(v) { return { t: 'esc', dir: 'es-de', es: v.es, sol: [v.de], w: [v.de], corta: true }; },
    ban(c, u, f, dir) {
      const idioma = dir === 'de-es' ? 'es' : 'de';
      const texto = x => idioma === 'es' ? x.es : x.de[0];
      const sol = dir === 'de-es' ? [f.es] : f.de;
      const bien = fichas(c, texto(f)), tengo = new Set(bien.map(norma));
      const extra = unicos(u.fra.filter(x => x !== f).flatMap(x => fichas(c, texto(x)))).filter(t => !tengo.has(norma(t)));
      return { t: 'ban', dir, de: f.de[0], es: f.es, sol, chips: mezcla([...bien, ...saca(extra, bien.length > 6 ? 3 : 4)]) };
    },
    esc(f, dir) { return { t: 'esc', dir, de: f.de[0], es: f.es, sol: dir === 'oir' ? [f.de[0]] : f.de }; },
    hue(h) { return { t: 'hue', a: h.a, b: h.b, es: h.es, de: h.full, ...opciones(h.ops[0], h.ops.slice(1)) }; },
    hab(f) { return { t: 'hab', de: f.de[0], es: f.es, ok: true }; },
    res(r) { return { t: 'res', q: r.q, de: r.ops[0], ...opciones(r.ops[0], r.ops.slice(1)) }; },
    /* Escucha y toca el dibujo */
    fot(c, pool, v) { return { ...G.img(c, pool, v), t: 'fot' }; },
    /* ¿Está bien traducido? Tarjeta que se desliza a un lado u otro */
    vf(c, pool, v) { const bien = Math.random() < .5, x = bien ? v : ruido(pool, v, 1, 'es')[0]; return { t: 'vf', de: v.de, es: v.es, ve: x.es, ok: bien, w: [v.de] }; },
    /* Parejas boca abajo */
    mem(vs) { return { t: 'mem', pares: vs.map(v => [v.de, v.es]), orden: mezcla(vs.flatMap((_, i) => [[0, i], [1, i]])), w: vs.map(v => v.de) }; },
    /* Monta la palabra letra a letra */
    let(v) { const pal = v.art ? v.de.slice(4) : v.de; let ch = mezcla([...pal]); for (let k = 0; k < 9 && ch.join('') === pal; k++) ch = mezcla(ch); return { t: 'let', de: v.de, es: v.es, art: v.art, pal, chips: ch, w: [v.de] }; },
    /* Frase con una palabra que falta: escribirla (com) o reconocerla de oído entre otras parecidas (oih) */
    com(f) { const [a, t, b] = parte(f.de[0], x => (x.length > 3 ? 2 : 0) + Math.random()); return { t: 'com', a, b, de: f.de[0], es: f.es, sol: [t] }; },
    oih(c, f) {
      const cerca = new Map(), [a, t, b] = parte(f.de[0], x => { if (x.length < 3) return -9; const l = parecidas(c, x); cerca.set(x, l); return -(l[0][1] + l[1][1]) / x.length + Math.random() * .3; });
      return { t: 'oih', a, b, de: f.de[0], es: f.es, ...opciones(t, (cerca.get(t) || parecidas(c, t)).slice(0, 2).map(x => x[0])) };
    },
    /* Ordena el diálogo: la primera línea se da hecha */
    ord(u) { let o = mezcla([1, 2, 3]); if (o[0] === 1 && o[1] === 2) o = [3, 1, 2]; return { t: 'ord', u: u.n, orden: o }; },
    preg(p) { return { t: 'preg', q: p.q, ...opciones(p.ops[0], p.ops.slice(1)) }; }
  };

  const letrable = v => { const p = v.art ? v.de.slice(4) : v.de; return /^[A-Za-zÄÖÜäöüß]{4,10}$/.test(p); };
  /* Crea la lección `li` (0-6) de la unidad `ui`. `veces` = cuántas veces se ha hecho ya: al repetir es más difícil. */
  function leccion(c, ui, li, veces = 0) {
    const u = c.unidades[ui], cerca = c.unidades.slice(Math.max(0, ui - 2), ui + 1).flatMap(x => x.voc);
    const conFoto = c.unidades.slice(0, Math.max(ui + 1, 3)).flatMap(x => x.voc).filter(v => v.em);
    if (li < 3) {
      const vs = u.voc.slice(li * 8, li * 8 + 8), fs = mezcla(u.fra.slice(li * 5, li * 5 + 5)), ex = [];
      const nueva = (v, i) => veces ? [G.pal, () => G.oye(c, cerca, v), () => letrable(v) ? G.let(v) : G.inv(c, cerca, v)][i % 3](v)
        : v.em && i % 3 !== 2 ? (i % 2 ? G.fot : G.img)(c, conFoto, v) : i % 2 ? G.inv(c, u.voc, v) : G.trad(c, u.voc, v);
      const dirs = veces ? ['es-de', 'oir', 'com', 'esc', 'oir2'] : ui < 2 ? ['de-es', 'es-de', 'oih', 'oir', 'es-de'] : [['de-es', 'es-de', 'oih', 'com', 'esc'], ['de-es', 'oih', 'es-de', 'oir', 'com'], ['oih', 'de-es', 'com', 'es-de', 'esc']][li];
      const hazF = i => dirs[i] === 'esc' ? G.esc(fs[i], 'es-de') : dirs[i] === 'oir2' ? G.esc(fs[i], 'oir') : dirs[i] === 'com' ? G.com(fs[i]) : dirs[i] === 'oih' ? G.oih(c, fs[i]) : G.ban(c, u, fs[i], dirs[i]);
      vs.slice(0, 4).forEach((v, i) => ex.push(nueva(v, i)));
      ex.push(G.par(c, vs.slice(0, 4)), hazF(0), G.vf(c, vs, vs[azar(4)]));
      vs.slice(4).forEach((v, i) => ex.push(nueva(v, i + 4)));
      ex.push(hazF(1));
      const nom = vs.filter(v => v.art); if (nom.length) ex.push(G.art(nom[azar(nom.length)]));
      const cor = vs.filter(letrable); if (cor.length) ex.push(G.let(cor[azar(cor.length)]));
      ex.push(hazF(2), li === 1 ? G.mem(saca(vs, 4)) : G.par(c, saca(vs, 5), true), hazF(3), G.vf(c, vs, vs[4 + azar(4)]), hazF(4));
      return ex;
    }
    if (li === 3) {
      const hs = mezcla(u.hue), fs = saca(u.fra.slice(5), 3), ex = veces ? [] : [{ t: 'guia', u: ui }];
      hs.forEach((h, i) => { ex.push(G.hue(h)); if (i % 3 === 2 && fs.length) { const f = fs.pop(); ex.push(veces ? G.esc(f, 'es-de') : fs.length === 1 ? G.com(f) : G.ban(c, u, f, 'es-de')); } });
      return ex;
    }
    if (li === 4) {
      const fs = mezcla(u.fra), vs = mezcla(u.voc);
      const foto = u.voc.find(v => v.em && v !== vs[0]);
      return [G.oye(c, u.voc, vs[0]), G.oih(c, fs[0]), G.hab(fs[1]), G.par(c, vs.slice(1, 6), true), G.ban(c, u, fs[2], 'oir'), G.hab(fs[3]), foto ? G.fot(c, conFoto, foto) : G.oye(c, u.voc, vs[7]), G.oih(c, fs[4]),
        G.esc(fs[10], 'oir'), G.hab(fs[5]), G.oih(c, fs[6]), G.ban(c, u, fs[7], 'oir'), G.hab(fs[8]), G.esc(fs[9], 'oir')];
    }
    if (li === 5) return [{ t: 'hist', u: ui }, G.ord(u), ...u.dia.preg.map(G.preg), ...mezcla(u.res).map(G.res)];
    return examen(c, [ui]);
  }
  function examen(c, uis) {
    const us = uis.map(i => c.unidades[i]), una = () => us[azar(us.length)];
    const reparte = (n, campo) => { const v = [], usados = new Set(); for (let k = 0; v.length < n && k < 300; k++) { const u = us.length <= n && k < us.length ? us[k] : una(), x = u[campo][azar(u[campo].length)]; if (!usados.has(x)) { usados.add(x); v.push([u, x]); } } return v; };
    const vs = reparte(5, 'voc'), fs = reparte(8, 'fra');
    return mezcla([
      ...reparte(5, 'hue').map(([, h]) => G.hue(h)), ...reparte(2, 'res').map(([, r]) => G.res(r)),
      ...vs.map(([u, v], i) => i < 2 ? G.pal(v) : i < 4 ? G.trad(c, u.voc, v) : G.oye(c, u.voc, v)),
      ...fs.map(([u, f], i) => i < 2 ? G.ban(c, u, f, 'es-de') : i < 3 ? G.com(f) : i < 5 ? G.esc(f, 'es-de') : i < 7 ? G.esc(f, 'oir') : G.oih(c, f))
    ]);
  }
  const S1 = v => v.de.length % 2;
  function repasaPalabras(c, claves) {
    const vs = claves.map(k => c.pal.get(k)).filter(Boolean), todo = [...c.pal.values()], ex = [];
    vs.forEach((v, i) => { const pool = todo.filter(x => Math.abs(x.u - v.u) < 4); ex.push([() => G.trad(c, pool, v), () => G.inv(c, pool, v), () => letrable(v) && S1(v) ? G.let(v) : G.pal(v), () => G.oye(c, pool, v), () => G.vf(c, pool, v)][i % 5]()); });
    if (vs.length >= 5) ex.push(G.par(c, vs.slice(0, 5), true));
    return ex;
  }
  /* Entrenamientos sueltos sobre las unidades ya empezadas. */
  function entreno(c, modo, uis) {
    const us = uis.map(i => c.unidades[i]), fs = saca(us.flatMap(u => u.fra.map(f => [u, f])), 10);
    if (modo === 'oir') return fs.map(([u, f], i) => i % 3 === 0 ? G.oih(c, f) : i % 3 === 1 ? G.ban(c, u, f, 'oir') : G.esc(f, 'oir'));
    /* Relámpago: parejas contra el reloj. Memoria: tres tableros. Sin dos palabras con la misma traducción. */
    if (modo === 'rayo' || modo === 'mem') {
      const es = new Set(), l = mezcla(us.flatMap(u => u.voc)).filter(v => !es.has(v.es) && es.add(v.es));
      return modo === 'rayo' ? [{ t: 'ray', seg: 60, pares: l.slice(0, 60).map(v => [v.de, v.es]) }] : [0, 1, 2].map(i => G.mem(l.slice(i * 6, i * 6 + 6)));
    }
    if (modo === 'hablar') return fs.map(([, f]) => G.hab(f));
    if (modo === 'gram') return saca(us.flatMap(u => u.hue), 14).map(G.hue);
    if (modo === 'art') return saca(us.flatMap(u => u.voc).filter(v => v.art), 20).map(G.art);
    return fs.map(([, f], i) => i % 3 ? G.esc(f, 'es-de') : G.com(f));
  }

  /* ---------- Progreso ---------- */
  const ESPERA = [0, 1, 2, 4, 8, 16, 35, 80];
  const dia = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const numDia = s => { const [a, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
  const deNum = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const nuevo = () => ({ v: 1, ep: 0, perfil: null, aj: { suizo: true, hablar: true, sonido: true, mod: 0 }, lec: {}, pal: {}, dias: {}, err: { mod: 0, l: [] }, cof: {}, arm: {}, tra: { mod: 0 }, mis: { d: '', c: {} } });
  /* Palabra repasada: [caja, díaDeRepaso, últimoDía]. Acertar la aleja; fallar la acerca. */
  function repasa(S, clave, bien, hoy) {
    const p = S.pal[clave] || [0, 0, 0];
    let caja = bien ? (p[2] === hoy && p[0] > 0 ? p[0] : Math.min(p[0] + 1, 7)) : Math.max(1, p[0] - 2);
    S.pal[clave] = [caja, hoy + (bien ? ESPERA[caja] : 0), hoy];
  }
  const pendientes = (S, hoy) => Object.keys(S.pal).filter(k => S.pal[k][1] <= hoy).sort((a, b) => S.pal[a][0] - S.pal[b][0] || S.pal[a][1] - S.pal[b][1]);
  /* Racha: días seguidos con XP. Se perdona un día suelto de cada siete. */
  function racha(S, hoy) {
    const hay = n => { const d = S.dias[deNum(n)]; return !!d && d[0] > 0; };
    let n = hay(hoy) ? hoy : hoy - 1, total = 0, desde = 7;
    for (;;) {
      if (hay(n)) { total++; desde++; }
      else if (desde >= 6 && total > 0 && hay(n - 1)) desde = 0;
      else break;
      n--;
    }
    return total;
  }
  const xpTotal = S => Object.values(S.dias).reduce((t, d) => t + d[0], 0);
  const hechas = (S, id) => S.lec[id] || [0, 0, 0, 0, 0, 0, 0];
  const completa = (S, id) => hechas(S, id).every(n => n > 0);
  /* Primera lección pendiente en todo el curso: [unidad, lección] o null si está acabado. */
  function siguiente(c, S) { for (const u of c.unidades) { const i = hechas(S, u.id).findIndex(n => !n); if (i >= 0) return [u.n, i]; } return null; }

  /* Edelweiss: no se guarda el saldo, se calcula. Así nunca se duplica al juntar dos dispositivos. */
  const PRECIO = 5;
  function flores(c, S, precios) {
    const lec = c.unidades.reduce((t, u) => t + hechas(S, u.id).filter(n => n).length, 0) * PRECIO, cof = Object.values(S.cof).reduce((t, n) => t + n, 0);
    return Math.max(0, lec + cof - Object.keys(S.arm).reduce((t, k) => t + (precios[k] || 0), 0));
  }
  /* Tres misiones al día. La fecha decide cuáles, así son las mismas en todos los dispositivos. */
  const MISIONES = [['lec', 'Termina 2 lecciones', 2, 'camino'], ['seg', 'Estudia 10 minutos', 10, 'crono'], ['oido', 'Acierta 8 ejercicios de oído', 8, 'oir'], ['combo', 'Encadena 10 aciertos seguidos', 10, 'llama'], ['perf', 'Termina una lección sin fallos', 1, 'diana'], ['rep', 'Haz un repaso o un entrenamiento', 1, 'repasar'], ['esc', 'Escribe bien 5 frases o palabras', 5, 'lapiz'], ['hab', 'Di 4 frases en voz alta', 4, 'mic']];
  function misiones(S, d) {
    const n = numDia(d), l = MISIONES.filter(m => m[0] !== 'hab' || S.aj.hablar), x = S.dias[d] || [0, 0, 0], c = S.mis.d === d ? S.mis.c : {};
    const i = n % l.length, j = (i + 1 + (n * 7 >>> 2) % (l.length - 1)) % l.length;
    return [['xp', `Consigue ${S.perfil ? S.perfil.meta : 40} XP`, S.perfil ? S.perfil.meta : 40, 'rayo'], l[i], l[j]].map(([k, t, meta, ico]) => {
      const va = Math.min(meta, k === 'xp' ? x[0] : k === 'lec' ? x[1] : k === 'seg' ? Math.floor(x[2] / 60) : c[k] || 0);
      return { k, t, meta, ico, va, lista: va >= meta, id: 'm:' + d + ':' + k, cobrada: !!S.cof['m:' + d + ':' + k] };
    });
  }
  function cuentaMision(S, d, k, n, max) { if (S.mis.d !== d) S.mis = { d, c: {} }; S.mis.c[k] = max ? Math.max(S.mis.c[k] || 0, n) : (S.mis.c[k] || 0) + n; }

  /* Une dos copias del progreso sin perder nada, para cuando se usan móvil y ordenador. */
  function fusiona(a, b) {
    if (!a) return b; if (!b) return a;
    if ((a.ep || 0) !== (b.ep || 0)) return (a.ep || 0) > (b.ep || 0) ? a : b;
    const r = nuevo(), ult = (x, y) => !x ? y : !y ? x : (y.mod || 0) > (x.mod || 0) ? y : x;
    r.ep = a.ep || 0; r.perfil = ult(a.perfil, b.perfil); r.aj = ult(a.aj, b.aj); r.err = ult(a.err, b.err); r.tra = ult(a.tra, b.tra) || r.tra;
    for (const k of ['cof', 'arm']) for (const x of [a[k], b[k]]) for (const [n, v] of Object.entries(x || {}).sort()) r[k][n] = Math.max(r[k][n] || 0, +v || 0);
    { const x = a.mis || r.mis, y = b.mis || r.mis, m = x.d >= y.d ? x : y; r.mis = { d: m.d, c: { ...m.c } }; if (x.d === y.d) for (const k of Object.keys(y.c).sort()) r.mis.c[k] = Math.max(x.c[k] || 0, y.c[k] || 0); }
    for (const k of unicos([...Object.keys(a.lec), ...Object.keys(b.lec)]).sort()) { const x = hechas(a, k), y = hechas(b, k); r.lec[k] = x.map((n, i) => Math.max(n, y[i])); }
    for (const k of unicos([...Object.keys(a.pal), ...Object.keys(b.pal)]).sort()) { const x = a.pal[k], y = b.pal[k]; r.pal[k] = !x ? y : !y ? x : y[2] > x[2] || (y[2] === x[2] && y[0] > x[0]) ? y : x; }
    for (const k of unicos([...Object.keys(a.dias), ...Object.keys(b.dias)]).sort()) { const x = a.dias[k] || [0, 0, 0], y = b.dias[k] || [0, 0, 0]; r.dias[k] = x.map((n, i) => Math.max(n, y[i])); }
    return r;
  }
  /* Comprueba que un texto importado es de verdad una copia de Murmel. */
  function valida(o) {
    const obj = x => x && typeof x === 'object' && !Array.isArray(x);
    const nums = (x, n) => Array.isArray(x) && x.length === n && x.every(Number.isFinite);
    if (!obj(o) || o.v !== 1 || !obj(o.perfil) || typeof o.perfil.nombre !== 'string' || !obj(o.lec) || !obj(o.pal) || !obj(o.dias)) return false;
    for (const k of ['cof', 'arm', 'tra', 'mis']) if (o[k] !== undefined && !obj(o[k])) return false;
    if (o.mis && (typeof o.mis.d !== 'string' || !obj(o.mis.c) || !Object.values(o.mis.c).every(Number.isFinite))) return false;
    return Object.values(o.lec).every(x => nums(x, 7)) && Object.values(o.pal).every(x => nums(x, 3)) && Object.values(o.dias).every(x => nums(x, 3));
  }

  /* Cada frase la dice siempre el mismo personaje: así la cara que se ve coincide con la voz que suena. */
  const GENTE = ['Anna', 'Lukas', 'Sara', 'Luis', 'Frau Keller', 'Herr Meier'];
  function quien(t) { let h = 7; for (const x of t) h = (h * 31 + x.codePointAt(0)) >>> 0; return GENTE[((h ^ h >>> 9) >>> 0) % 6]; }
  /* Lo que dice Murmel. La clave empieza por «!». */
  const ANIMOS = { bien: ['Super!', 'Genau!', 'Sehr gut!', 'Toll!', 'Perfekt!', 'Richtig!'], racha: ['Weiter so!', 'Wahnsinn!', 'Du bist spitze!'], mal: ['Fast!', 'Noch einmal!', 'Kein Problem!'], hola: ['Hallo!', 'Grüezi!', 'Los geht’s!', 'Juhu!'], fin: ['Geschafft!', 'Bis bald!', 'Gute Nacht!'] };

  /* Todos los textos que necesitan voz, por unidad y al final los de Murmel. Lo usa herramientas/ para grabar. */
  function textosVoz(c) {
    const vistos = new Set();
    return c.unidades.map(u => {
      const l = [], pon = (clave, de, voz) => { if (!vistos.has(clave)) { vistos.add(clave); l.push([clave, de, voz || quien(de)]); } };
      u.dia.lineas.forEach(d => pon(d.quien + ':' + d.de, d.de, d.quien));
      u.voc.forEach(v => pon(v.de, v.de));
      u.fra.forEach(f => f.de.forEach(d => pon(d, d)));
      u.hue.forEach(h => pon(h.full, h.full));
      u.res.forEach(r => { pon(r.q, r.q); pon(r.ops[0], r.ops[0]); });
      u.guia.filter(g => g[0] === '>').forEach(g => { const d = g.slice(1).split('=')[0].trim(); pon(d, d); });
      u.fra.forEach(f => f.de.forEach(d => trocea(d).forEach(t => pon('~' + t.toLowerCase(), t, 'Murmel'))));
      return l;
    }).concat([Object.values(ANIMOS).flat().map(t => ['!' + t, t, 'Marmota'])]);
  }

  return { NIVELES, LECCIONES, lee, trocea, norma, fichas, corrige, corrigeTexto, corrigeVoz, leccion, examen, repasaPalabras, entreno, dia, numDia, deNum, nuevo, repasa, pendientes, racha, xpTotal, hechas, completa, siguiente, fusiona, valida, textosVoz, mezcla, parecidas, quien, GENTE, ANIMOS, flores, misiones, cuentaMision };
})();
if (typeof module !== 'undefined') module.exports = Motor;
