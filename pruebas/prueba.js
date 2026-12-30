/* node pruebas/prueba.js: revisa el temario y el motor. */
const assert = require('assert'), path = require('path');
global.window = {};
for (const f of ['a1', 'a2', 'b1']) require('../curso/' + f + '.js');
const M = require('../motor.js'), c = M.lee(window.CURSO), fallos = [];
const avisa = (u, m) => fallos.push(u.id + ' ' + u.titulo + ': ' + m);

/* Temario */
assert.equal(c.unidades.length, 36);
for (const u of c.unidades) {
  if (u.voc.length !== 24) avisa(u, 'palabras ' + u.voc.length);
  if (u.fra.length !== 15) avisa(u, 'frases ' + u.fra.length);
  if (u.hue.length < 9) avisa(u, 'huecos ' + u.hue.length);
  if (u.res.length !== 4 || u.res.some(r => r.ops.length !== 3)) avisa(u, 'respuestas');
  if (u.dia.lineas.length < 6 || u.dia.preg.length !== 3 || u.dia.preg.some(p => p.ops.length !== 3)) avisa(u, 'historia');
  if (!u.suiza || u.guia.length < 5) avisa(u, 'guía o nota suiza');
  const rep = (l, q) => { const v = l.filter((x, i) => l.indexOf(x) !== i); if (v.length) avisa(u, q + ' repetido: ' + v); };
  rep(u.voc.map(v => v.es), 'español'); rep(u.voc.map(v => v.de), 'alemán');
  for (const v of u.voc) if (!v.de || !v.es) avisa(u, 'palabra vacía');
  for (const f of u.fra) if (!f.es || f.de.some(d => !d)) avisa(u, 'frase vacía ' + f.de);
  for (const h of u.hue) { if (new Set(h.ops).size !== 3 || !h.es) avisa(u, 'hueco ' + h.full); }
  for (const d of u.dia.lineas) if (!d.quien || !d.de || !d.es) avisa(u, 'línea ' + JSON.stringify(d));
  for (const g of u.guia) if (g[0] === '>' && !g.includes('=')) avisa(u, 'ejemplo ' + g);
}
const todas = c.unidades.flatMap(u => u.voc.map(v => v.de)), dup = todas.filter((x, i) => todas.indexOf(x) !== i);
if (dup.length) console.log('Palabras en más de una unidad:', dup.join(', '));

/* Cada ejercicio generado se tiene que poder acertar, y su respuesta correcta ser única */
let n = 0; const tipos = {};
const resuelve = ex => {
  switch (ex.t) {
    case 'ban': { const q = ex.chips.slice(), r = []; for (const t of M.fichas(c, ex.sol[0])) { const i = q.indexOf(t); assert(i >= 0, 'falta ficha ' + t + ' en ' + ex.de); r.push(q.splice(i, 1)[0]); } return r; }
    case 'esc': case 'com': return ex.sol[0];
    case 'let': { const q = ex.chips.slice(); return [...ex.pal].map(x => { const i = q.indexOf(x); assert(i >= 0); return q.splice(i, 1)[0]; }); }
    case 'ord': return [1, 2, 3];
    default: return ex.ok;
  }
};
for (let vuelta = 0; vuelta < 6; vuelta++) for (const u of c.unidades) for (let li = 0; li < 7; li++) for (const veces of [0, 1]) {
  const l = M.leccion(c, u.n, li, veces); assert(l.length >= 8, u.id + ' lección corta ' + li);
  for (const ex of l) {
    n++; assert(M.corrige(c, ex, resuelve(ex)).ok, JSON.stringify(ex));
    if (ex.ops) { const o = ex.ops.map(x => x.de || x); assert.equal(new Set(o).size, o.length, JSON.stringify(ex)); assert(ex.ok >= 0 && (ex.t === 'preg' || o.length >= 3), JSON.stringify(ex)); assert(!M.corrige(c, ex, (ex.ok + 1) % o.length).ok); }
    if (ex.t === 'vf') { assert(!M.corrige(c, ex, !ex.ok).ok); assert.equal(ex.ve === ex.es, ex.ok); }
    if (ex.a !== undefined) assert.equal(ex.a + (ex.sol ? ex.sol[0] : ex.ops[ex.ok]) + ex.b, ex.de);
    if (ex.t === 'ord') assert.notDeepEqual(ex.orden, [1, 2, 3]);
    tipos[ex.t] = (tipos[ex.t] || 0) + 1;
    assert.deepEqual(JSON.parse(JSON.stringify(ex)), ex);
  }
}
for (const m of ['oir', 'hablar', 'gram', 'art', 'escribir', 'rayo', 'mem']) for (const ex of M.entreno(c, m, [0, 1, 2])) assert(M.corrige(c, ex, resuelve(ex)).ok);
assert.equal(M.examen(c, [0]).length, 20); assert.equal(M.examen(c, [...Array(12).keys()]).length, 20);
assert(M.repasaPalabras(c, c.unidades[3].voc.slice(0, 12).map(v => v.de)).length === 13);

/* Corrección de texto */
const T = (d, s) => M.corrigeTexto(c, d, [].concat(s));
assert(T('ich heisse anna', 'Ich heiße Anna.').ok && !T('ich heisse anna', 'Ich heiße Anna.').nota);
assert(T('Ich mochte einen Kaffe bitte', 'Ich möchte einen Kaffee, bitte.').nota);
assert(T('Ich moechte einen Kaffee, bitte', 'Ich möchte einen Kaffee, bitte.').ok);
assert(!T('Wir sind auf den Berg', 'Wir sind auf dem Berg.').ok);
assert(!T('Ich bin schon', 'Ich bin schön').ok);
assert(!T('', 'Ja').ok);
assert(T('Morgen kaufe ich ein', c.unidades[6].fra.find(f => f.es.startsWith('Mañana hago')).de).ok);
assert(M.corrigeVoz('Es ist acht Uhr.', ['es ist 8 Uhr']).ok); assert(!M.corrigeVoz('Wo ist der Bahnhof, bitte?', ['ich bin hier']).ok);

/* Repaso, racha y fusión */
const S = M.nuevo(), h = M.numDia('2026-12-30');
M.repasa(S, 'x', true, h); assert.deepEqual(S.pal.x, [1, h + 1, h]);
M.repasa(S, 'x', true, h); assert.equal(S.pal.x[0], 1); M.repasa(S, 'x', true, h + 1); assert.equal(S.pal.x[0], 2);
M.repasa(S, 'x', false, h + 3); assert.deepEqual(S.pal.x, [1, h + 3, h + 3]); assert.deepEqual(M.pendientes(S, h + 3), ['x']);
const dias = (...l) => { const s = M.nuevo(); l.forEach(k => s.dias[M.deNum(h - k)] = [10, 1, 60]); return s; };
assert.equal(M.racha(dias(), h), 0); assert.equal(M.racha(dias(0, 1, 2), h), 3); assert.equal(M.racha(dias(1, 2), h), 2);
assert.equal(M.racha(dias(2, 3), h), 0); assert.equal(M.racha(dias(0, 1, 3, 4), h), 4); assert.equal(M.racha(dias(0, 2, 4, 5), h), 2);
const a = dias(0), b = dias(1); a.lec['a1-01'] = [1, 0, 0, 0, 0, 0, 0]; b.lec['a1-01'] = [0, 2, 0, 0, 0, 0, 0]; a.pal.y = [1, h, h]; b.pal.y = [3, h, h + 1];
a.perfil = { nombre: 'A', mod: 1 }; b.perfil = { nombre: 'B', mod: 2 };
const f = M.fusiona(a, b); assert.deepEqual(f.lec['a1-01'], [1, 2, 0, 0, 0, 0, 0]); assert.equal(f.pal.y[0], 3); assert.equal(M.racha(f, h), 2); assert.equal(f.perfil.nombre, 'B');
assert.deepEqual(M.fusiona(f, a), f); assert.deepEqual(M.fusiona(b, a), M.fusiona(a, b));
const borrado = M.nuevo(); borrado.ep = 1; assert.equal(M.fusiona(f, borrado), borrado);
assert(M.valida(f)); assert(!M.valida({ v: 1 })); assert(!M.valida(null)); assert(!M.valida({ ...f, lec: { a: 'x' } }));
assert.deepEqual(M.siguiente(c, a), [0, 1]);

/* Misiones, cofres y monedas */
const Z = M.nuevo(); Z.perfil = { nombre: 'Z', meta: 40, mod: 1 }; for (let k = 0; k < 400; k++) { const l = M.misiones(Z, M.deNum(h + k)); assert.equal(new Set(l.map(x => x.k)).size, 3); }
M.cuentaMision(Z, '2026-12-30', 'oido', 3); M.cuentaMision(Z, '2026-12-30', 'oido', 2); M.cuentaMision(Z, '2026-12-30', 'combo', 7, true); M.cuentaMision(Z, '2026-12-30', 'combo', 4, true); assert.deepEqual(Z.mis.c, { oido: 5, combo: 7 });
Z.lec['a1-01'] = [1, 3, 0, 0, 0, 0, 0]; Z.cof['c:a1-01'] = 25; assert.equal(M.flores(c, Z, {}), 35); Z.arm.lana = 1; assert.equal(M.flores(c, Z, { lana: 30 }), 5);
assert.deepEqual(M.fusiona(Z, Z), M.fusiona(M.fusiona(Z, Z), Z)); assert.equal(M.flores(c, M.fusiona(Z, Z), { lana: 30 }), 5);
const vieja = M.nuevo(); for (const k of ['cof', 'arm', 'tra', 'mis']) delete vieja[k]; vieja.perfil = { nombre: 'V' }; assert(M.valida(vieja)); assert.deepEqual(M.fusiona(vieja, vieja).cof, {}); assert.deepEqual(M.fusiona(vieja, Z).cof, Z.cof);
for (const g of M.GENTE) assert(M.textosVoz(c).flat().filter(x => x[2] === g).length > 250);

const voz = M.textosVoz(c); console.log(Object.entries(tipos).map(x => x.join(' ')).join(' · ')); console.log(n + ' ejercicios comprobados ·', c.pal.size, 'palabras ·', voz.flat().length, 'audios');
/* Cada texto tiene su audio, y cada audio empieza donde dice el índice */
{
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../audio'), mp3 = {}; global.window = global.window || {}; require('../audio/indice.js');
  for (const [k] of voz.flat()) {
    const a = window.AUDIO[k]; if (!a) { fallos.push('sin audio: ' + k); continue; }
    const f = mp3[a[0]] ||= fs.readFileSync(path.join(dir, `u${String(a[0]).padStart(2, '0')}.mp3`)); if (a[1] + a[2] > f.length || f[a[1]] !== 0xff) fallos.push('audio mal cortado: ' + k);
  }
}
if (fallos.length) { console.log(fallos.join('\n')); process.exit(1); }
console.log('Todo correcto');
