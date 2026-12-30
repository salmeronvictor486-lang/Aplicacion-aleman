/* node pruebas/navegador.js [carpeta-capturas]: recorre la app en un navegador real (necesita playwright). */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const raiz = path.join(__dirname, '..'), capt = process.argv[2];
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url === '/' ? 'index.html' : decodeURI(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
global.window = {}; for (const f of ['a1', 'a2', 'b1']) require('../curso/' + f + '.js');
const M = require('../motor.js'), C = M.lee(window.CURSO), errores = [];
const foto = (p, n) => capt && p.screenshot({ path: path.join(capt, n + '.png') });

/* `mic`: imita el reconocimiento de voz (dice la frase pedida); sin él, como en un navegador que no lo tiene. */
async function nueva(b, op, antes, mic) {
  const cx = await b.newContext({ locale: 'es-ES', reducedMotion: 'reduce', ...op }), p = await cx.newPage(); p.setDefaultTimeout(6000);
  p.on('pageerror', e => errores.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errores.push(m.text()));
  await p.addInitScript(() => { window.__son = []; const f = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__son.push(this.src.slice(0, 5)); return f.call(this); }; });
  await p.addInitScript(mic => {
    delete window.SpeechRecognition; Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, writable: true, value: undefined });
    if (mic) window.webkitSpeechRecognition = class { start() { const s = JSON.parse(localStorage.getItem('murmel-ses')).ses; setTimeout(() => { this.onresult({ results: [[{ transcript: s.cola[s.i].de }]] }); this.onend(); }, 20); } stop() {} abort() {} };
  }, !!mic);
  if (antes) await antes(cx, p);
  await p.goto('http://localhost:8123/'); return p;
}
async function alta(p, nombre = 'Ana') { await p.click('[data-a=alta]'); await p.fill('#nom', nombre); await p.click('#alta .b'); await p.waitForSelector('.cartel'); }
const ses = p => p.evaluate(() => JSON.parse(localStorage.getItem('murmel-ses'))?.ses);
/* Resuelve la lección abierta; falla a propósito los índices de `fallos`. Devuelve los tipos vistos. */
async function resuelve(p, fallos = [], alVer = {}) {
  const tipos = [];
  for (let k = 0; k < 90; k++) {
    const s = await ses(p); if (!s || s.i >= s.cola.length || await p.$('.fin')) break;
    const ex = s.cola[s.i], mal = fallos.includes(s.i); tipos.push(ex.t);
    if (alVer[ex.t]) { await alVer[ex.t](); delete alVer[ex.t]; }
    if (ex.t === 'guia') { await p.click('#pie .b'); continue; }
    if (ex.t === 'hist') { while (await p.$('[data-a=mas-hist]')) await p.click('#pie .b'); continue; }
    if (ex.t === 'par') { for (let i = 0; i < ex.pares.length; i++) { await p.click(`[data-a=par][data-x="0,${i}"]`); await p.click(`[data-a=par][data-x="1,${i}"]`); } }
    else if (ex.t === 'hab') { if (await p.$('#mic')) { await p.click('#mic'); await p.waitForSelector('#sig'); } else await p.click('[data-a=dicho]'); }
    else if (mal) await p.click('[data-a=nose]');
    else {
      if (ex.t === 'ban') { const u = new Set(); for (const t of M.fichas(C, ex.sol[0])) { const i = ex.chips.findIndex((c, i) => c === t && !u.has(i)); u.add(i); await p.click(`[data-a=ficha][data-x="${i}"]`); } }
      else if (ex.t === 'esc') await p.fill('#resp', ex.sol[0].replace(/ß/g, 'ss'));
      else await p.click(`[data-a=op][data-x="${ex.ok}"]`);
      await p.click('[data-a=comprueba]');
    }
    assert.equal(await p.getAttribute('#pie', 'class'), mal ? 'ko' : 'ok', JSON.stringify(ex));
    if (alVer['r-' + ex.t]) { await alVer['r-' + ex.t](); delete alVer['r-' + ex.t]; }
    await p.click('#sig');
  }
  return tipos;
}
const desborda = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const abreLec = async (p, x) => { await p.click(`[data-a=nodo][data-x="${x}"]`); await p.click('[data-a=lec]'); await p.waitForSelector('#lec'); };

const PARTES = {
  async movil(b) {
    const p = await nueva(b, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await p.waitForSelector('[data-a=alta]'); await foto(p, 'm0-bienvenida'); await alta(p); await foto(p, 'm1-camino'); assert(await desborda(p) <= 0);
    await p.click('[data-a=nodo][data-x="0,3"]'); assert.equal(await p.$('[data-a=lec]'), null, 'lección bloqueada'); await p.keyboard.press('Escape');
    await abreLec(p, '0,0');
    const vistos = new Set(await resuelve(p, [1], { img: () => foto(p, 'm2-imagen'), par: () => foto(p, 'm3-parejas'), ban: () => foto(p, 'm4-frase'), 'r-inv': () => foto(p, 'm4b-ok') }));
    await p.waitForSelector('.fin'); await foto(p, 'm5-final'); await p.click('[data-a=fin]');
    assert((await p.evaluate(() => window.__son.filter(x => x === 'blob:').length)) > 5, 'suena el audio');
    for (let l = 1; l < 7; l++) { await abreLec(p, '0,' + l); (await resuelve(p, l === 6 ? [0, 1] : [], { guia: () => foto(p, 'm6-guia'), hue: () => foto(p, 'm7-hueco'), hist: async () => { await p.click('#pie .b'); await p.click('#pie .b'); await p.click('[data-a=linea]'); await foto(p, 'm8-historia'); }, esc: () => foto(p, 'm9-dictado'), hab: () => foto(p, 'm10-hablar') })).forEach(t => vistos.add(t)); await p.waitForSelector('.fin'); if (l === 6) await foto(p, 'm11-unidad'); await p.click('[data-a=fin]'); }
    console.log('tipos vistos:', [...vistos].join(' '));
    const S = await p.evaluate(() => JSON.parse(localStorage.getItem('murmel')).S); assert.deepEqual(S.lec['a1-01'], [1, 1, 1, 1, 1, 1, 1]); assert.equal(Object.keys(S.pal).length, 24);
    await foto(p, 'm12-camino2');
    for (const v of ['repasar', 'palabras', 'suiza', 'perfil']) { await p.click(`nav [data-x=${v}]`); await foto(p, 'm13-' + v); assert(await desborda(p) <= 0, v); }
    await p.reload(); await p.waitForSelector('nav'); assert((await p.textContent('.tope')).includes('1'));
    /* salir a medias y retomar */
    await p.click('nav [data-x=camino]'); await abreLec(p, '1,0'); await resuelve(p, []).catch(() => {}); 
  },
  async escritorio(b) {
    const p = await nueva(b, { viewport: { width: 1280, height: 860 } }, null, true); await p.waitForSelector('[data-a=alta]'); await foto(p, 'd0-bienvenida'); await alta(p); await foto(p, 'd1-camino');
    await p.click('[data-a=nivel][data-x="1"]'); await foto(p, 'd2-a2'); await p.click('[data-a=nivel][data-x="2"]'); await foto(p, 'd3-b1');
    /* examen para saltar: fallar cinco no pasa, luego sí */
    await p.click('[data-a=nivel][data-x="0"]'); await p.click('[data-a=saltar][data-x="3"]'); await p.click('[data-a=salta]'); await resuelve(p, [0, 1, 2, 3, 4]); assert((await p.textContent('.fin h1')).includes('Por poco')); await p.click('[data-a=fin]');
    await p.click('[data-a=saltar][data-x="3"]'); await p.click('[data-a=salta]'); await resuelve(p, [2]); assert((await p.textContent('.fin h1')).includes('saltado')); await p.click('[data-a=fin]');
    /* teclado, recarga a medias y texto libre validado */
    await abreLec(p, '3,0'); await p.keyboard.press('1'); await p.keyboard.press('Enter'); assert(await p.$('#sig')); await foto(p, 'd4-leccion'); await p.keyboard.press('Enter');
    const i = (await ses(p)).i; assert.equal(i, 1); await p.reload(); await p.waitForSelector('#lec'); assert.equal((await ses(p)).i, 1, 'retoma'); await resuelve(p); await p.click('[data-a=fin]');
    await p.click('nav [data-x=repasar]'); for (const m of ['errores', 'gram', 'art', 'oir', 'escribir', 'hablar']) { await p.click(`[data-a=entreno][data-x=${m}]`); await resuelve(p); await p.click('[data-a=fin]'); }
    await p.click('[data-a=entreno][data-x=escribir]'); await p.fill('#resp', 'Quatsch hier'); await p.click('[data-a=comprueba]'); await foto(p, 'd5-fallo'); await p.click('[data-a=valida]'); assert.equal((await ses(p)).mal, 0); assert.equal((await ses(p)).cola.length, 10);
    await p.click('[data-a=cerrar]'); await p.click('[data-a=sal]'); await p.click('[data-a=repasa]'); await resuelve(p); await p.click('[data-a=fin]');
    await p.click('nav [data-x=palabras]'); await p.fill('#busca', 'bahnhof'); assert((await p.textContent('#lista')).includes('la estación')); await p.click('nav [data-x=perfil]'); await foto(p, 'd6-perfil');
    await p.click('[data-a=exporta]'); const copia = await p.inputValue('#copia'); await p.keyboard.press('Escape');
    await p.click('[data-a=borra]'); await p.click('[data-a=borrasi]'); await p.waitForSelector('[data-a=alta]'); await p.click('[data-a=importa]'); await p.fill('#pega', 'hola'); await p.click('[data-a=pega]'); assert((await p.textContent('#aviso')).includes('no es una copia'));
    await p.fill('#pega', copia); await p.click('[data-a=pega]'); await p.waitForSelector('nav'); assert((await p.evaluate(() => JSON.parse(localStorage.getItem('murmel')).S.lec['a1-02'][0])) === 1);
  },
  async oscuro(b) {
    const p = await nueva(b, { viewport: { width: 390, height: 844 }, colorScheme: 'dark' }); await p.waitForSelector('[data-a=alta]'); await alta(p, '<b>x</b>'); await foto(p, 'o1-camino'); await p.click('nav [data-x=perfil]'); assert.equal(await p.textContent('.gran h1'), '<b>x</b>'); await foto(p, 'o2-perfil'); await p.click('nav [data-x=camino]'); await abreLec(p, '0,0'); await foto(p, 'o3-leccion');
    const q = await nueva(b, { viewport: { width: 340, height: 640 } }); await q.waitForSelector('[data-a=alta]'); await alta(q); for (const v of ['camino', 'repasar', 'palabras', 'suiza', 'perfil']) { await q.click(`nav [data-x=${v}]`); assert(await desborda(q) <= 0, '340 ' + v); }
  },
  /* Dos dispositivos con la misma cuenta sobre una base de datos simulada */
  async nube(b) {
    const datos = {}, oyen = [];
    const falso = async (cx, p) => {
      await cx.exposeFunction('__pon', (k, v) => { datos[k] = v; oyen.forEach(f => f(k)); }); await cx.exposeFunction('__lee', k => datos[k] ?? null);
      oyen.push(k => p.evaluate(([k, v]) => window.__cb?.[k]?.(v), [k, datos[k] ?? null]).catch(() => {}));
      await p.addInitScript(() => { window.__cb = {}; window.claude = { use: async n => n === 'user' ? { id: async () => 'u1' } : n === 'db' ? { doc: k => ({ set: async d => window.__pon(k, d), onSnapshot: cb => { const s = v => cb({ exists: !!v, data: () => Object.freeze(v), metadata: { fromCache: false, hasPendingWrites: false } }); window.__cb[k] = s; setTimeout(async () => s(await window.__lee(k)), 150); } }) } : null }; });
    };
    const v = { viewport: { width: 390, height: 844 } }, a = await nueva(b, v, falso); await a.waitForSelector('[data-a=alta]'); await alta(a, 'Nube'); await abreLec(a, '0,0'); await resuelve(a); await a.click('[data-a=fin]'); await a.waitForTimeout(1200);
    const k = 'data/users/u1/progreso'; assert(datos[k], 'se ha guardado'); assert.equal(JSON.parse(datos[k].datos).lec['a1-01'][0], 1);
    const c = await nueva(b, v, falso); await c.waitForSelector('nav'); assert.equal(await c.$('[data-a=alta]'), null, 'el segundo dispositivo entra directo'); await abreLec(c, '0,1'); await resuelve(c); await c.click('[data-a=fin]'); await c.waitForTimeout(1200);
    assert.deepEqual(JSON.parse(datos[k].datos).lec['a1-01'].slice(0, 3), [1, 1, 0]); await a.waitForTimeout(300); assert.deepEqual((await a.evaluate(() => JSON.parse(localStorage.getItem('murmel')).S.lec['a1-01'])).slice(0, 2), [1, 1], 'el primero se entera');
    await a.click('nav [data-x=perfil]'); assert.equal(await a.textContent('#est'), 'Guardado en tu cuenta');
    await a.click('[data-a=borra]'); await a.click('[data-a=borrasi]'); await a.waitForTimeout(1200); assert.equal(JSON.parse(datos[k].datos).perfil, null); await c.waitForSelector('[data-a=alta]');
  }
};
(async () => {
  await new Promise(r => srv.listen(8123, r)); const b = await chromium.launch(), solo = process.argv[3];
  const r = await Promise.allSettled(Object.entries(PARTES).filter(([k]) => !solo || solo === k).map(async ([k, f]) => { const t = Date.now(); try { await f(b); console.log('OK', k, ((Date.now() - t) / 1000).toFixed(0) + ' s'); } catch (e) { console.log('FALLO', k, e.stack.slice(0, 900)); throw e; } }));
  await b.close(); srv.close(); if (errores.length) console.log('Errores en la página:', [...new Set(errores)].join('\n'));
  process.exit(errores.length || r.some(x => x.status === 'rejected') ? 1 : 0);
})();
