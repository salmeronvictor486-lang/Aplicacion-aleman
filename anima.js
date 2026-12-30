/* Murmel: movimiento y sonido. Bocas sincronizadas con la voz, gestos, confeti, vuelos y efectos. */
const Anima = (() => {
  const mq = matchMedia('(prefers-reduced-motion:reduce)'), quieto = () => mq.matches;
  const $$ = (s, d = document) => [...d.querySelectorAll(s)], azar = a => a[Math.floor(Math.random() * a.length)];
  let ctx = null, conSonido = () => true;

  /* ---------- Sonido: sintetizado, sin archivos ---------- */
  function despierta() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch { /* sin efectos */ } }
  function nota(f, t, d, v = .14, tipo = 'triangle', hasta) {
    const o = ctx.createOscillator(), g = ctx.createGain(), x = ctx.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, x); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, x + d);
    g.gain.setValueAtTime(.0001, x); g.gain.exponentialRampToValueAtTime(v, x + .012); g.gain.exponentialRampToValueAtTime(.0001, x + d); o.connect(g).connect(ctx.destination); o.start(x); o.stop(x + d + .03);
  }
  const campana = (f, t, v = .13) => { nota(f, t, .5, v, 'sine'); nota(f * 2.76, t, .16, v * .35, 'sine'); };
  const SON = {
    toque: () => nota(620, 0, .05, .05), ficha: () => nota(azar([740, 830, 930]), 0, .07, .07), quita: () => nota(520, 0, .07, .06, 'triangle', 380), gira: () => nota(300, 0, .1, .05, 'sine', 700),
    bien: n => { const k = Math.pow(1.0595, Math.min(n, 12)); campana(659 * k, 0); campana(988 * k, .09); }, pareja: () => { campana(784, 0, .09); campana(1175, .06, .09); },
    mal: () => { nota(233, 0, .2, .13, 'sine', 180); nota(175, .13, .26, .13, 'sine', 130); }, racha: () => [523, 659, 784, 1047, 1319].forEach((f, i) => campana(f, i * .07)),
    fin: () => { [523, 659, 784].forEach((f, i) => campana(f, i * .13)); [1047, 1319, 1568].forEach(f => campana(f, .42, .09)); nota(131, .42, .8, .12); }, triste: () => { nota(330, 0, .25, .12, 'sine'); nota(262, .2, .4, .12, 'sine'); },
    cofre: () => { nota(120, 0, .14, .16, 'square', 90); [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => campana(f, .28 + i * .06, .08)); }, moneda: () => { campana(1319, 0, .08); campana(1760, .07, .08); }, tic: () => nota(980, 0, .04, .06, 'square')
  };
  function suena(n, x) { if (!conSonido() || !ctx) return; try { SON[n](x); } catch { /* contexto cerrado */ } }
  const vibra = p => { if (conSonido()) try { navigator.vibrate?.(p); } catch { /* sin vibración */ } };

  /* ---------- Boca y palabras al ritmo de la voz ---------- */
  /* Volumen del audio cada 40 ms, de 0 a 1 */
  async function volumen(buf) {
    if (!ctx) return null;
    const a = await ctx.decodeAudioData(buf.slice(0)), d = a.getChannelData(0), n = Math.floor(a.sampleRate * .04), v = [];
    for (let i = 0; i < d.length; i += n) { let s = 0; const m = Math.min(n, d.length - i); for (let k = 0; k < m; k += 4) s += d[i + k] * d[i + k]; v.push(Math.sqrt(s / (m / 4))); }
    const max = Math.max(...v, .01); return v.map(x => Math.min(1, x / max * 1.25));
  }
  let habla = null;
  function calla() { if (!habla) return; cancelAnimationFrame(habla.r); habla.s?.classList.remove('habla'); habla.k.forEach(w => w.classList.remove('dice')); habla = null; }
  function dice(voz, svg, palabras, vol) {
    calla(); const h = habla = { s: svg, k: palabras, r: 0 };
    svg?.classList.add('habla');
    const pesos = palabras.map(w => w.textContent.length + 2), total = pesos.reduce((a, b) => a + b, 0) || 1;
    Promise.resolve(vol).then(v => {
      const paso = () => {
        if (habla !== h) return; if (voz.ended || voz.paused && voz.currentTime > 0) return calla();
        const t = voz.currentTime, b = v ? v[Math.floor(t / .04)] || 0 : .5 + .5 * Math.sin(t * 22); svg?.style.setProperty('--b', b.toFixed(2));
        if (voz.duration > 0 && palabras.length) { let x = (t - .06) / (voz.duration - .2) * total, i = 0; while (i < pesos.length - 1 && x > pesos[i]) x -= pesos[i++]; palabras.forEach((w, k) => w.classList.toggle('dice', k === i)); }
        h.r = requestAnimationFrame(paso);
      }; paso();
    }).catch(calla);
  }

  /* ---------- Gestos ---------- */
  const DURA = { salta: 700, gira: 800, saluda: 1500, niega: 700, baila: 1600, orejas: 700, mira: 1600 };
  function actua(s, acto) { if (!s || quieto()) return; delete s.dataset.acto; void s.getBoundingClientRect(); s.dataset.acto = acto; clearTimeout(s._t); s._t = setTimeout(() => delete s.dataset.acto, DURA[acto]); }
  function animo(s, m, acto) { if (!s) return; s.dataset.m = m; if (acto) actua(s, acto); }
  /* Vida propia: de vez en cuando alguien visible hace algo */
  setInterval(() => {
    if (document.hidden || quieto()) return;
    const v = $$('svg.viva').filter(s => { if (s.dataset.acto || s.classList.contains('habla') || s.dataset.m === 'duerme') return false; const r = s.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
    if (v.length) { const s = azar(v); actua(s, azar(s.classList.contains('mm') ? ['saluda', 'orejas', 'mira', 'baila', 'mira', 'salta'] : ['mira', 'mira', 'saluda'])); }
  }, 3400);
  /* Los ojos siguen al dedo o al ratón */
  let ojo = 0;
  addEventListener('pointermove', e => { if (ojo || quieto()) return; ojo = requestAnimationFrame(() => { ojo = 0; for (const s of $$('svg.viva')) { const r = s.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .33, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 90); s.style.setProperty('--ox', (x / d * k * 2.6).toFixed(2) + 'px'); s.style.setProperty('--oy', (y / d * k * 2.2).toFixed(2) + 'px'); } }); }, { passive: true });

  /* ---------- Efectos en pantalla ---------- */
  /* Lleva `el` desde el rectángulo `r` hasta su sitio */
  function vuela(r, el) { if (!el || !r || quieto()) return; const q = el.getBoundingClientRect(); el.animate([{ transform: `translate(${r.left - q.left}px,${r.top - q.top}px)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 230, easing: 'cubic-bezier(.3,1.25,.5,1)' }); }
  function cuenta(el, a, ms = 800, de = 0, f = n => n) { if (!el) return; if (quieto()) { el.textContent = f(a); return; } const t0 = performance.now(); (function p(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = f(Math.round(de + (a - de) * (1 - (1 - k) ** 3))); if (k < 1 && el.isConnected) requestAnimationFrame(p); })(t0); }
  const COL = ['#ffd21f', '#d52b1e', '#0b57a4', '#ffffff', '#6fd199'];
  let piezas = [], lienzo = null, corre = 0;
  function dibuja() {
    const g = lienzo.getContext('2d'), e = devicePixelRatio || 1; g.setTransform(e, 0, 0, e, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    piezas = piezas.filter(p => p.y < innerHeight + 30 && p.vida-- > 0);
    for (const p of piezas) { p.vy += p.g; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.w; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.min(1, p.vida / 20); g.fillStyle = p.c; if (p.f) { g.scale(1, Math.cos(p.a * 2)); g.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); } else { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? p.r * .45 : p.r; g.lineTo(q * Math.sin(i * Math.PI / 5), -q * Math.cos(i * Math.PI / 5)); } g.fill(); } g.restore(); }
    if (piezas.length) corre = requestAnimationFrame(dibuja); else { lienzo.remove(); lienzo = null; corre = 0; }
  }
  function echa(n, haz) {
    if (quieto()) return;
    if (!lienzo) { lienzo = document.createElement('canvas'); lienzo.className = 'lienzo'; lienzo.width = innerWidth * (devicePixelRatio || 1); lienzo.height = innerHeight * (devicePixelRatio || 1); ($('dialog[open]') || document.body).append(lienzo); }
    for (let i = 0; i < n; i++) piezas.push({ a: Math.random() * 6, w: (Math.random() - .5) * .3, c: azar(COL), vida: 170, g: .16, f: true, r: 4 + Math.random() * 5, ...haz(i) });
    if (!corre) corre = requestAnimationFrame(dibuja);
  }
  const $ = s => document.querySelector(s);
  const confeti = (n = 110) => echa(n, i => ({ x: i % 2 ? -10 : innerWidth + 10, y: innerHeight * .55, vx: (i % 2 ? 1 : -1) * (4 + Math.random() * innerWidth / 75), vy: -6 - Math.random() * 9 }));
  function chispas(el, n = 14) { if (!el) return; const r = el.getBoundingClientRect(); echa(n, i => { const a = i / n * 6.28; return { x: r.left + r.width / 2, y: r.top + r.height / 2, vx: Math.cos(a) * (2 + Math.random() * 3), vy: Math.sin(a) * (2 + Math.random() * 3) - 1, g: .07, vida: 34, f: false, r: 5 + Math.random() * 4, c: azar(['#ffd21f', '#ffe58a', '#fff']) }; }); }
  /* Un tren recorre la vía de una parada a otra */
  function viaja(via, tren, y0, y1, fin) {
    const p = via.querySelector('path'); if (!p || quieto()) return fin();
    const L = p.getTotalLength(), en = y => { let a = 0, b = L; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (p.getPointAtLength(m).y < y) a = m; else b = m; } return a; }, a = en(y0), b = en(y1), t0 = performance.now(), ms = 1300;
    const d = document.createElement('div'); d.className = 'viajero'; d.innerHTML = tren; via.append(d);
    (function paso(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, l = a + (b - a) * e, q = p.getPointAtLength(l), r = p.getPointAtLength(Math.min(L, l + 3)); d.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-70%) rotate(${(Math.atan2(r.y - q.y, Math.abs(r.x - q.x) + .01) * 14).toFixed(1)}deg) scaleX(${r.x < q.x ? -1 : 1})`; if (!d.isConnected) return; if (k < 1) requestAnimationFrame(paso); else { d.remove(); fin(); } })(t0);
  }

  /* ---------- Actualizar sin redibujar ----------
     Aplica el HTML nuevo tocando solo lo que cambia: así los personajes no pierden el gesto ni la animación. */
  function morf(a, b) {
    const A = [...a.childNodes], B = [...b.childNodes];
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const x = A[i], y = B[i];
      if (!y) { x.remove(); continue; } if (!x) { a.append(y); continue; }
      if (x.nodeName !== y.nodeName || (x.nodeType === 1 && (x.dataset.n !== y.dataset.n || x.id !== y.id))) { x.replaceWith(y); continue; }
      if (x.nodeType !== 1) { if (x.data !== y.data) x.data = y.data; continue; }
      if (x.classList.contains('viva')) continue;
      for (const t of [...x.attributes]) if (!y.hasAttribute(t.name)) x.removeAttribute(t.name);
      for (const t of y.attributes) if (x.getAttribute(t.name) !== t.value) x.setAttribute(t.name, t.value);
      if (x.nodeName === 'TEXTAREA') continue;
      morf(x, y);
    }
  }
  return { quieto, despierta, suena, vibra, volumen, dice, calla, actua, animo, vuela, cuenta, confeti, chispas, viaja, morf, set sonido(f) { conSonido = f; }, get ctx() { return ctx; } };
})();
