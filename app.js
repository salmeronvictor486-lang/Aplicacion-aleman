/* Murmel: pantallas, lección, audio y guardado. Las reglas de aprendizaje están en motor.js. */
{
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], M = Motor, An = Anima, { ic, marmota, cara } = Dib;
const C = M.lee(window.CURSO), AUD = window.AUDIO || {};
const E = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let S = M.nuevo(), vista = 'camino', nivel = 0, SES = null, R = null, fase = 'resp', previo = null;
/* Alemán en pantalla: con ortografía suiza, ß se escribe ss */
const D = s => S.aj.suizo ? E(s).replace(/ß/g, 'ss') : E(s);
const md = s => D(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const hoy = () => M.numDia(M.dia());
const f0 = n => n.toLocaleString('es-ES');

/* ================= Guardado ================= */
const CLAVE = 'murmel';
let nube = { estado: window.claude?.use ? 'conectando' : 'local', ref: null, id: null, lista: false };
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const escribe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento local */ } };
let reloj = 0, volando = false, otra = false;
function guarda() {
  escribe(CLAVE, { id: nube.id, S });
  if (!nube.lista) return;
  nube.estado = 'guardando'; clearTimeout(reloj); reloj = setTimeout(sube, 700); pintaEstado();
}
async function sube(intento = 0) {
  clearTimeout(reloj);
  if (volando) { otra = true; return; }
  volando = true;
  try { await nube.ref.set({ v: 1, datos: JSON.stringify(S) }); nube.estado = 'guardado'; intento = 0; }
  catch (e) {
    const fijo = ['invalid_argument', 'revoked', 'not_granted', 'quota_exceeded', 'capability_disabled', 'capability_removed', 'transform_error'].includes(e?.code);
    nube.estado = 'error';
    if (!fijo && intento < 5) reloj = setTimeout(() => sube(intento + 1), 2000 * (intento + 1) + Math.random() * 800);
  }
  volando = false; pintaEstado();
  if (otra) { otra = false; sube(); }
}
addEventListener('visibilitychange', () => { if (document.hidden && nube.estado === 'guardando' && nube.lista) sube(); });
async function conecta() {
  if (!window.claude?.use) return;
  let user = null, db = null;
  try { [user, db] = await Promise.all([window.claude.use('user'), window.claude.use('db')]); } catch { /* sin nube */ }
  const id = user && db ? await user.id() : null;
  if (!id) { nube.estado = 'local'; if (!S.perfil) pinta(); else pintaEstado(); return; }
  const l = lee(CLAVE);
  if (l?.id && l.id !== id) { S = M.nuevo(); SES = null; }          // en este navegador había otra persona
  nube.id = id; nube.ref = db.doc(`data/users/${id}/progreso`);
  nube.ref.onSnapshot(snap => {
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    let remoto = null;
    try { const d = snap.exists && snap.data(); remoto = d && d.datos ? JSON.parse(d.datos) : null; } catch { /* dato ilegible */ }
    const primera = !nube.lista, antes = JSON.stringify(S), teniaPerfil = !!S.perfil;
    if (remoto) S = M.fusiona(S, remoto);
    nube.lista = true; nube.estado = 'guardado';
    escribe(CLAVE, { id, S });
    if (primera && S.perfil && (!remoto || JSON.stringify(M.fusiona(remoto, remoto)) !== JSON.stringify(M.fusiona(S, S)))) sube();
    if (primera && !teniaPerfil && S.perfil) nivel = nivelActual();
    if (!SES && (primera || antes !== JSON.stringify(S))) pinta(); else pintaEstado();
  }, () => { nube.lista = false; nube.estado = 'error'; if (!S.perfil && !SES) pinta(); else pintaEstado(); });
}
const ESTADOS = { local: 'Guardado solo en este navegador', conectando: 'Conectando con tu cuenta…', guardando: 'Guardando…', guardado: 'Guardado en tu cuenta', error: 'Sin conexión con la nube: se guarda en este navegador' };
function pintaEstado() { const e = $('#est'); if (e) e.textContent = ESTADOS[nube.estado]; }

/* ================= Audio ================= */
const voz = new Audio(), packs = {}; let turno = 0, urlVieja = '', avisoAudio = false;
voz.preservesPitch = true;
/* En la web cada archivo lleva ?v=versión, para que nunca se mezcle el audio viejo con el índice nuevo */
const VER = (document.currentScript?.src.match(/\?v=\w+$/) || [''])[0];
const pack = n => packs[n] ||= fetch(`audio/u${String(n).padStart(2, '0')}.mp3${VER}`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(e => { delete packs[n]; throw e; });
/* Quién mueve la boca y qué palabras se iluminan */
function hablante(clave, texto) {
  if (/^[~!]/.test(clave)) return [$('.inter .mm') || $('#dlg[open] .mm') || $('#pie .mm') || $('#ej .mm') || (SES ? null : $('.guia-m .mm') || $('.dib .mm') || $('.gran .mm')), []];
  const m = clave.match(/^([^:]{3,12}):/), nom = m && M.GENTE.includes(m[1]) ? m[1] : M.quien(texto), zona = m ? $$('#ej .dl').findLast(d => d.dataset.x === clave) : $('#dlg[open]') ? null : $('#ej');
  if (!zona) return [null, []];
  const k = $$('[data-kar]', zona).find(x => x.dataset.kar === texto);
  return [$$('.cc', zona).find(c => c.dataset.n === nom) || null, k ? $$('.p', k) : []];
}
const anima = q => di('!' + azar(M.ANIMOS[q]), '');
const azar = a => a[Math.floor(Math.random() * a.length)];
async function di(clave, texto = clave, lento = false) {
  const yo = ++turno, a = AUD[clave] || AUD[texto];
  voz.pause(); An.calla();
  try {
    if (!a) throw 0;
    const buf = await pack(a[0]); if (yo !== turno) return;
    const trozo = buf.slice(a[1], a[1] + a[2]), u = URL.createObjectURL(new Blob([trozo], { type: 'audio/mpeg' })), vol = An.quieto() ? null : An.volumen(trozo).catch(() => null);
    voz.src = u; if (urlVieja) URL.revokeObjectURL(urlVieja); urlVieja = u;
    voz.playbackRate = lento ? .68 : 1;
    await voz.play();
    if (yo === turno && !An.quieto()) An.dice(voz, ...hablante(clave, texto), vol);
  } catch (e) {
    if (yo !== turno || e?.name === 'AbortError' || e?.name === 'NotAllowedError') return;
    const syn = window.speechSynthesis;                                // plan B: la voz del dispositivo
    if (syn) { syn.cancel(); const l = new SpeechSynthesisUtterance(texto); l.lang = 'de-DE'; l.rate = lento ? .6 : .9; const v = syn.getVoices().find(x => x.lang.startsWith('de')); if (v) l.voice = v; syn.speak(l); }
    else if (!avisoAudio) { avisoAudio = true; avisa('No se ha podido cargar el audio. Revisa la conexión.'); }
  }
}
/* iOS solo deja sonar después de un toque: desbloqueamos el reproductor en el primero. */
addEventListener('pointerdown', () => {
  if (!voz.src) { voz.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; voz.play().catch(() => {}); }
  An.despierta();
}, { once: true, capture: true });
An.sonido = () => S.aj.sonido;
/* Tras volver a la app, iOS deja el sonido dormido: se despierta con el siguiente toque */
addEventListener('pointerdown', () => An.ctx && An.despierta(), { capture: true, passive: true });
const bVoz = (clave, cl = '', lento) => `<button class="al ${cl}" data-a="di" data-x="${E(clave)}"${lento ? ' data-l="1"' : ''} aria-label="${lento ? 'Escuchar despacio' : 'Escuchar'}">${lento ? ic('caracol') : ic('voz')}</button>`;

/* ================= Utilidades de pantalla ================= */
let tAviso = 0;
function avisa(t) { const a = $('#aviso'); a.textContent = t; clearTimeout(tAviso); tAviso = setTimeout(() => a.textContent = '', 3800); }
function abre(html) { const d = $('#dlg'); d.innerHTML = `<div class="cu">${html}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; An.suena('toque'); }
const cierra = () => $('#dlg').open && $('#dlg').close();
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') cierra(); });
const nivelActual = () => { const s = M.siguiente(C, S); return s ? M.NIVELES.indexOf(C.unidades[s[0]].nivel) : 2; };
const xpHoy = () => (S.dias[M.dia()] || [0])[0];
const altura = n => Math.round(408 + 3046 * n / 35);
const nLec = () => C.unidades.reduce((t, u) => t + M.hechas(S, u.id).filter(n => n).length, 0), TOTAL = C.unidades.length * 7;
const empezadas = () => C.unidades.filter(u => M.hechas(S, u.id).some(n => n)).map(u => u.n);
const abierta = (u, l) => { if (M.hechas(S, C.unidades[u].id)[l]) return true; const s = M.siguiente(C, S); return !!s && s[0] === u && s[1] === l; };

/* ================= Vistas ================= */
const TABS = [['camino', 'Camino'], ['repasar', 'Repasar'], ['palabras', 'Palabras'], ['suiza', 'Suiza'], ['perfil', 'Perfil']];
function pinta(arriba) {
  const app = $('#app');
  if (!S.perfil) { app.className = ''; app.innerHTML = ''; pintaBienvenida(); return; }
  const y = scrollY; Dib.viste(S.tra);
  app.className = (vista === 'camino' ? 'con' : '') + (arriba ? ' nueva' : '');
  app.style.display = '';
  app.innerHTML = `<nav aria-label="Secciones"><div class="logo">${marmota()}Murmel</div>${TABS.map(([k, t]) => `<button data-a="ve" data-x="${k}"${vista === k ? ' aria-current="page"' : ''}>${ic(k)}${t}</button>`).join('')}</nav>
<main><div class="tope"><span class="marca">Murmel</span><button class="ficha-t fu${xpHoy() ? '' : ' ap'}" data-a="verracha" aria-label="Racha: ${M.racha(S, hoy())} días">${ic('llama')}${M.racha(S, hoy())}</button><button class="ficha-t fl" data-a="tienda" aria-label="Edelweiss: ${flores()}. Abrir el armario de Murmel">${Dib.flor}<span id="saldo">${flores()}</span></button><span title="XP de hoy" class="xp">${ic('rayo')}${xpHoy()} / ${S.perfil.meta} XP</span></div>${V[vista]()}</main>${vista === 'camino' ? `<aside>${lado()}</aside>` : ''}`;
  if (arriba) scrollTo(0, 0); else scrollTo(0, y);
}
const PRE = Object.fromEntries(Object.entries(Dib.ROPA).map(([k, v]) => [k, v[2]])), flores = () => M.flores(C, S, PRE);
const V = {
  camino() {
    const us = C.unidades.filter(u => u.nivel === M.NIVELES[nivel]), sig = M.siguiente(C, S);
    const NOM = ['El valle', 'Los prados', 'La cumbre'], TXT = ['De cero a presentarte, comprar, moverte y hablar de tu día.', 'Pasado, trabajo, piso, médico y papeleo.', 'Entrevistas, opiniones, hipótesis y vida real.'];
    return `<div class="niv">${M.NIVELES.map((n, i) => { const x = C.unidades.filter(u => u.nivel === n), h = x.reduce((t, u) => t + M.hechas(S, u.id).filter(k => k).length, 0); return `<button data-a="nivel" data-x="${i}" aria-pressed="${i === nivel}">${n} <small>${Math.floor(h / x.length / 7 * 100)} %</small></button>`; }).join('')}</div>
<div class="escena">${Dib.escena(nivel)}<div><h1>${NOM[nivel]}</h1></div></div><p class="lema">${TXT[nivel]}</p><div class="solo-m">${tarjMis()}</div>${us.map(u => unidad(u, sig)).join('')}`;
  },
  repasar() {
    const p = M.pendientes(S, hoy()), hay = empezadas().length > 0, n = S.err.l.length;
    const f = (modo, icono, t, d, ok = hay) => `<button class="fila" data-a="entreno" data-x="${modo}"${ok ? '' : ' disabled'}>${ic(icono)}<div><b>${t}</b><span class="sua">${d}</span></div></button>`;
    return `<div class="vis"><h1>Repasar</h1><div class="gran"><div><h2>${p.length ? `${p.length} ${p.length === 1 ? 'palabra' : 'palabras'} para hoy` : hay ? 'Todo al día' : 'Aún no hay nada que repasar'}</h2>
<p>${p.length ? 'Cada palabra vuelve justo antes de que la olvides.' : hay ? 'Puedes adelantar un repaso con tus palabras más flojas.' : 'Haz tu primera lección y tus palabras aparecerán aquí.'}</p>
<button class="b" data-a="${hay ? 'repasa' : 've'}" data-x="camino">${p.length ? 'Repasar ahora' : hay ? 'Practicar igualmente' : 'Ir al camino'}</button></div>${marmota(p.length || !hay ? 'normal' : 'duerme')}</div>
<h2>Juegos</h2><div class="dos jue"><button class="juego ra" data-a="entreno" data-x="rayo"${hay ? '' : ' disabled'}>${ic('crono')}<b>Relámpago</b><span>Un minuto de parejas${S.tra.rec ? `. Récord: ${+S.tra.rec}` : ''}</span></button><button class="juego me" data-a="entreno" data-x="mem"${hay ? '' : ' disabled'}>${ic('cartas')}<b>Memoria</b><span>Encuentra las parejas</span></button></div>
<h2>Entrena lo que quieras</h2>${f('errores', 'err', 'Mis errores', n ? `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} por corregir` : 'No tienes errores pendientes', n > 0)}${f('oir', 'oir', 'Oído', 'Diez frases: completa, ordena y escribe')}${f('hablar', 'mic', 'Pronunciación', 'Diez frases en voz alta')}${f('escribir', 'lapiz', 'Escritura', 'Traduce al alemán sin pistas')}${f('gram', 'gram', 'Gramática', 'Catorce huecos de lo que ya has visto')}${f('art', 'pal', 'Der, die, das', 'Veinte artículos seguidos')}</div>`;
  },
  palabras() {
    const e = Object.keys(S.pal).length;
    return `<div class="vis"><h1>Palabras</h1><p class="sua">Has aprendido ${e} de ${C.pal.size}. Los colores marcan el género: <b class="der">der</b>, <b class="die">die</b>, <b class="das">das</b>.</p>
<input class="cam" id="busca" type="search" placeholder="Busca en alemán o en español" aria-label="Buscar palabra" value="${E(filtro.q)}">
<select class="cam" id="filt" aria-label="Unidad"><option value="mias"${filtro.u === 'mias' ? ' selected' : ''}>Mis palabras</option>${C.unidades.map(u => `<option value="${u.n}"${filtro.u === String(u.n) ? ' selected' : ''}>${u.nivel} · ${E(u.titulo)}</option>`).join('')}</select><div id="lista">${lista()}</div></div>`;
  },
  suiza() {
    return `<div class="vis"><h1>Vivir en Suiza</h1>${cuenta()}<h2>Tu kit de dialecto</h2><p class="sua">El curso enseña alemán estándar, que es el que se escribe y el que todos entienden. En la calle oirás esto:</p>
<div class="scroll gu"><table><tr><th>Dialecto (Zúrich)</th><th>Estándar</th><th>Español</th></tr>${[['Grüezi', 'Guten Tag', 'Buenos días (formal)'], ['Hoi zäme', 'Hallo zusammen', 'Hola a todos'], ['Merci vilmal', 'Vielen Dank', 'Muchas gracias'], ['Uf Widerluege', 'Auf Wiedersehen', 'Adiós'], ['Ich ha gern es Kafi', 'Ich hätte gern einen Kaffee', 'Querría un café'], ['Wie gahts?', 'Wie geht’s?', '¿Qué tal?'], ['Ich verstah s nöd', 'Ich verstehe es nicht', 'No lo entiendo'], ['Chasch das nomal säge?', 'Kannst du das noch einmal sagen?', '¿Puedes repetirlo?'], ['Zmorge, Zmittag, Znacht', 'Frühstück, Mittagessen, Abendessen', 'Desayuno, comida, cena'], ['En Guete!', 'Guten Appetit!', '¡Buen provecho!']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
<h2>Lo que nadie te cuenta</h2><p class="sua pq">Plazos, precios y normas pueden cambiar o variar según el cantón: confírmalos en ch.ch antes de mudarte.</p>${C.unidades.map(u => `<div class="ch-s">${Dib.bandera}<div><h3>${E(u.titulo)}</h3><p>${md(u.suiza)}</p></div></div>`).join('')}</div>`;
  },
  perfil() {
    const xp = M.xpTotal(S), t = Object.values(S.dias).reduce((a, d) => a + d[2], 0), h = hoy();
    const lunes = h - (new Date(h * 864e5).getUTCDay() + 6) % 7, ini = lunes - 7 * 15, dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], x = n => (S.dias[M.deNum(n)] || [0])[0];
    const max = Math.max(S.perfil.meta, ...[...Array(7)].map((_, i) => x(lunes + i)));
    return `<div class="vis"><div class="gran">${marmota('feliz')}<div><h1>${E(S.perfil.nombre)}</h1><p>${f0(xp)} XP · ${nLec()} de ${TOTAL} lecciones</p></div></div>
<div class="tri"><div><b>${M.racha(S, h)}</b>días de racha</div><div><b>${Object.keys(S.pal).length}</b>palabras</div><div><b>${t < 3600 ? Math.round(t / 60) + ' min' : (t / 3600).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' h'}</b>de estudio</div></div>
<h2>Esta semana</h2><div class="x7">${dias.map((d, i) => `<div><span>${d}</span><span class="barra"><i style="width:${x(lunes + i) / max * 100}%"></i></span><span>${x(lunes + i)}</span></div>`).join('')}</div><p class="sua pq">Tu meta diaria son ${S.perfil.meta} XP. Puedes fallar un día suelto por semana sin perder la racha.</p>
<h2>Últimos cuatro meses</h2><div class="cal" role="img" aria-label="Días practicados en las últimas 16 semanas">${[...Array(112)].map((_, i) => { const n = ini + i, v = x(n); return `<i class="${n > h ? 'x' : !v ? '' : v < S.perfil.meta ? 'a' : v < S.perfil.meta * 2 ? 'b2' : 'c'}"></i>`; }).join('')}</div>
<button class="fila" data-a="tienda">${ic('percha')}<div><b>El armario de Murmel</b><span class="sua">Gorros, gafas y bufandas con tus edelweiss</span></div></button>
<h2>Logros</h2><div class="log">${LOGROS.map(([i, n, d, f]) => `<div class="${f() ? 'si' : ''}">${ic(i)}<b>${n}</b>${d}</div>`).join('')}</div>
<h2>Ajustes</h2><div>${[['suizo', 'Ortografía suiza (ss en vez de ß)'], ['hablar', 'Ejercicios de hablar'], ['sonido', 'Efectos de sonido']].map(([k, n]) => `<label class="aj">${n}<input type="checkbox" id="aj-${k}" data-aj="${k}"${S.aj[k] ? ' checked' : ''}></label>`).join('')}</div>
<button class="fila" data-a="editar">${ic('perfil')}<div><b>Nombre, meta y fecha de llegada</b><span class="sua">Cámbialos cuando quieras</span></div></button>
<h2>Tu cuenta</h2><p id="est">${ESTADOS[nube.estado]}</p><p class="sua">${nube.id ? 'Tu progreso va unido a tu cuenta de Claude: entra con ella desde cualquier móvil u ordenador y seguirás donde lo dejaste.' : 'Haz una copia de vez en cuando para no perder tu progreso si borras los datos del navegador.'}</p>
<div class="dos"><button class="b cl" data-a="exporta">Hacer copia</button><button class="b cl" data-a="importa">Recuperar copia</button></div><button class="lk" data-a="borra" style="color:var(--rojo);justify-self:start">Borrar todo mi progreso</button></div>`;
  }
};
const filtro = { q: '', u: 'mias', max: 60 };
function lista() {
  const q = M.norma(filtro.q);
  let l = q ? [...C.pal.values()].filter(v => M.norma(v.de).includes(q) || M.norma(v.es).includes(q)) : filtro.u === 'mias' ? [...C.pal.values()].filter(v => S.pal[v.de]) : C.unidades[+filtro.u].voc;
  if (!l.length) return `<p class="caja">${q ? 'No hay ninguna palabra así en el curso.' : 'Todavía no has aprendido palabras. Empieza por el camino o elige una unidad para curiosear.'}</p>`;
  return l.slice(0, filtro.max).map(v => { const c = (S.pal[v.de] || [0])[0], de = v.art ? `<i class="${v.art}">${D(v.de)}</i>` : D(v.de); return `<div class="pal">${bVoz(v.de, 'm')}<span><b>${de}</b>${v.pl ? `<small>${D(v.pl)}</small>` : ''}</span><span>${E(v.es)}</span><span class="fz" role="img" aria-label="Dominio ${c} de 7">${[2, 4, 6].map(n => `<i class="${c >= n - 1 && c ? 's' : ''}"></i>`).join('')}</span></div>`; }).join('') + (l.length > filtro.max ? `<button class="b cl an" style="margin-top:14px" data-a="mas">Ver más (${l.length - filtro.max})</button>` : '');
}

/* Vía de tren con las siete paradas de una unidad */
const DX = [150, 208, 232, 196, 132, 78, 118], IC = ['pal', 'pal', 'pal', 'gram', 'oir', 'hist', 'copa'];
function unidad(u, sig) {
  const h = M.hechas(S, u.id), ab = h.some(n => n) || (sig && sig[0] === u.n), pt = DX.map((x, i) => [x, 74 + i * 92]);
  const via = pt.map(([x, y], i) => i ? `C${pt[i - 1][0]} ${y - 46} ${x} ${y - 46} ${x} ${y}` : `M${x} ${y}`).join(''), lado = u.n % 2;
  const nodos = pt.map(([x, y], i) => { const n = h[i], ya = sig && sig[0] === u.n && sig[1] === i; return `<button class="nodo ${n ? 'he' : ya ? 'ya' : ''}" style="left:${x}px;top:${y}px" data-a="nodo" data-x="${u.n},${i}"${ya ? ' id="aqui"' : ''} aria-label="${M.LECCIONES[i]}${n ? ', hecha' : ya ? ', siguiente' : ', bloqueada'}">${ic(IC[i])}${n > 1 ? `<em>×${n}</em>` : ''}</button>${ya ? `<span class="glo" style="left:${x}px;top:${y - 46}px">${nLec() ? 'Continúa aquí' : 'Empieza aquí'}</span><div class="guia-m" data-a="mimo" style="left:${x > 150 ? x - 148 : x + 54}px;top:${y - 62}px">${marmota('feliz')}</div>` : ''}`; }).join('');
  return `<section aria-label="${E(u.titulo)}"><div class="cartel${ab ? '' : ' cer'}"><div><span class="alt">${u.nivel} · ${f0(altura(u.n))} m</span><h2>${E(u.titulo)}</h2><p>${E(u.sub)}</p></div>${ab ? `<button data-a="guia" data-x="${u.n}">${ic('guia')}Guía</button>` : `<button data-a="saltar" data-x="${u.n}">Saltar aquí</button>`}</div>
<div class="via"><svg viewBox="0 0 300 690" fill="none"><path d="${via}" stroke="light-dark(#cbb58f,#4c4335)" stroke-width="26" stroke-dasharray="6 13"/><path d="${via}" stroke="light-dark(#8f8a80,#77817f)" stroke-width="16"/><path d="${via}" stroke="var(--bg)" stroke-width="9"/><path d="${via}" stroke="light-dark(#cbb58f,#4c4335)" stroke-width="9" stroke-dasharray="6 13"/></svg>
<div class="deco" style="width:104px;top:236px;${lado ? 'left:-6px' : 'left:-14px'}">${Dib.deco(u.n)}</div><div class="deco" style="width:96px;top:470px;right:-14px">${Dib.deco(u.n + 3)}</div>${nodos}${(() => { const ab2 = S.cof['c:' + u.id], li = !ab2 && h[3] > 0; return `<button class="cof" style="left:${lado ? 30 : 34}px;top:384px" data-a="cofre" data-x="${u.n}" aria-label="Cofre${ab2 ? ' abierto' : li ? ', listo para abrir' : ', cerrado'}">${Dib.cofre(ab2, li)}</button>`; })()}</div></section>`;
}
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function cuenta() {
  const [a, m] = S.perfil.llegada.split('-').map(Number), dias = M.numDia(S.perfil.llegada + '-01') - hoy(), quedan = TOTAL - nLec();
  if (dias <= 0) return `<div class="gran"><div><h2>¡Ya deberías estar en Suiza!</h2><p>Puedes cambiar la fecha en tu perfil.</p></div>${marmota('feliz')}</div>`;
  const nec = Math.max(1, Math.ceil(quedan / (dias / 7))), h = hoy();
  let rec = 0; for (let i = 0; i < 14; i++) rec += (S.dias[M.deNum(h - i)] || [0, 0])[1];
  const fin = rec ? new Date(Date.now() + quedan / (rec / 14) * 864e5) : null;
  return `<div class="gran"><div><h2>${f0(dias)} días para Suiza</h2><p>Llegas en ${MES[m - 1]} de ${a}. ${quedan ? `Te bastan <b>${nec} ${nec === 1 ? 'lección' : 'lecciones'} por semana</b> para acabar el B1 antes.` : 'Curso terminado: a mantenerlo con repasos.'}${fin && quedan ? ` A tu ritmo, acabas en ${MES[fin.getMonth()]} de ${fin.getFullYear()}.` : ''}</p></div></div>`;
}
function tarjMis() {
  const l = M.misiones(S, M.dia());
  return `<div class="caja mis"><h3>Misiones de hoy</h3>${l.map(m => `<div class="mi${m.lista ? ' si' : ''}">${ic(m.lista ? 'ok' : m.ico)}<div><span>${m.t}</span><div class="barra"><i style="width:${m.va / m.meta * 100}%"></i></div></div><small>${m.va}/${m.meta}</small></div>`).join('')}</div>`;
}
function lado() {
  const x = xpHoy(), p = M.pendientes(S, hoy()).length;
  return `${tarjMis()}<div class="caja"><h3 style="margin-bottom:10px">Meta de hoy</h3><div class="barra"><i style="width:${Math.min(100, x / S.perfil.meta * 100)}%"></i></div><p class="sua" style="margin-top:8px">${x >= S.perfil.meta ? 'Conseguida. ¡Bien hecho!' : `Te faltan ${S.perfil.meta - x} XP`}</p></div>${cuenta()}<div class="caja" style="margin-top:16px"><h3>Repaso</h3><p class="sua" style="margin:6px 0 12px">${p ? `Tienes ${p} ${p === 1 ? 'palabra' : 'palabras'} para hoy.` : 'Nada pendiente por ahora.'}</p>${p ? '<button class="b cl an" data-a="repasa">Repasar</button>' : ''}</div>`;
}
const LOGROS = [
  ['camino', 'Primer paso', 'Termina una lección', () => nLec() >= 1], ['llama', 'Una semana', 'Racha de 7 días', () => M.racha(S, hoy()) >= 7], ['llama', 'Un mes', 'Racha de 30 días', () => M.racha(S, hoy()) >= 30],
  ['llama', 'Cien días', 'Racha de 100 días', () => M.racha(S, hoy()) >= 100], ['palabras', '100 palabras', 'Aprende 100 palabras', () => Object.keys(S.pal).length >= 100], ['palabras', '500 palabras', 'Aprende 500 palabras', () => Object.keys(S.pal).length >= 500],
  ['rayo', '1.000 XP', 'Suma 1.000 XP', () => M.xpTotal(S) >= 1000], ['rayo', '10.000 XP', 'Suma 10.000 XP', () => M.xpTotal(S) >= 10000],
  ...M.NIVELES.map((n, i) => ['copa', `Nivel ${n}`, ['Sal del valle', 'Cruza los prados', 'Llega a la cumbre'][i], () => C.unidades.filter(u => u.nivel === n).every(u => M.completa(S, u.id))])
];
function guia(u) {
  let h = '', t = [];
  const vuelca = () => { if (!t.length) return; const n = Math.max(...t.map(f => f.length)); h += `<div class="scroll"><table>${t.map((f, i) => `<tr>${[...Array(n)].map((_, k) => i ? `<td>${md(f[k] || '')}</td>` : `<th>${md(f[k] || '')}</th>`).join('')}</tr>`).join('')}</table></div>`; t = []; };
  for (const l of u.guia) {
    if (l[0] === '|') { t.push(l.slice(1).split('|')); continue; }
    vuelca();
    if (l[0] === '>') { const i = l.indexOf('='), de = l.slice(1, i).trim(); h += `<div class="eje">${bVoz(de)}<div><b lang="de">${D(de)}</b><small>${E(l.slice(i + 1))}</small></div></div>`; }
    else h += `<p>${md(l)}</p>`;
  }
  vuelca();
  return `<div class="gu">${h}</div>`;
}

/* ================= Bienvenida ================= */
function camposPerfil(p) {
  const [a, m] = p.llegada.split('-').map(Number), A = new Date().getFullYear();
  return `<label class="eti" for="nom">Tu nombre<input class="cam" id="nom" maxlength="24" autocomplete="given-name" required value="${E(p.nombre)}"></label>
<fieldset><legend>¿Cuándo te vas a Suiza?</legend><div class="dos"><select class="cam" id="mes" aria-label="Mes">${MES.map((x, i) => `<option value="${i + 1}"${i + 1 === m ? ' selected' : ''}>${x}</option>`).join('')}</select><select class="cam" id="anyo" aria-label="Año">${[...Array(8)].map((_, i) => `<option${A + i === a ? ' selected' : ''}>${A + i}</option>`).join('')}</select></div></fieldset>
<fieldset class="rad"><legend>Tu meta diaria</legend>${[[20, 'Tranquila', '1 o 2 lecciones, unos 8 min'], [40, 'Constante', '3 lecciones, unos 15 min'], [70, 'Intensa', '5 lecciones, unos 25 min']].map(([v, n, d]) => `<label><input type="radio" name="meta" id="meta${v}" value="${v}"${v === p.meta ? ' checked' : ''}>${n}<small>${d}</small></label>`).join('')}</fieldset>`;
}
const leePerfil = () => ({ nombre: $('#nom').value.trim(), llegada: $('#anyo').value + '-' + String($('#mes').value).padStart(2, '0'), meta: +$('input[name=meta]:checked').value, mod: Date.now() });
const perfilBase = () => { const d = new Date(); return { nombre: '', llegada: d.getFullYear() + 3 + '-' + String(d.getMonth() + 1).padStart(2, '0'), meta: 40 }; };
let paso = 0;
function pintaBienvenida() {
  const app = $('#app'); app.style.display = 'block';
  const espera = nube.estado === 'conectando' && !tardon;
  const pan = espera ? `<div><h1>Murmel</h1><p>Buscando tu progreso…</p></div>`
    : paso ? `<form id="alta"><h1>Crea tu cuenta</h1>${camposPerfil(perfilBase())}<fieldset class="rad"><legend>Tu alemán</legend><label><input type="radio" name="base" id="base0" value="0" checked>Empiezo de cero</label><label><input type="radio" name="base" id="base1" value="1">Ya sé algo</label></fieldset><button class="b an">Crear cuenta</button></form>`
      : `<div><h1>Aprende alemán para vivir en Suiza</h1><p>De cero a B1 en lecciones de cinco minutos, con audio, gramática explicada en español e historias. Sin vidas, sin anuncios y sin límites.</p><button class="b an" data-a="alta">Crear mi cuenta</button><button class="lk" data-a="importa">Tengo una copia de mi progreso</button><p class="sua pq" id="est">${ESTADOS[nube.estado]}</p></div>`;
  app.innerHTML = `<div class="bien"><div class="dib">${Dib.escena(0)}${espera ? '' : `<div class="globo" lang="de">${paso ? 'Wie heisst du?<small>¿Cómo te llamas?</small>' : 'Grüezi! Ich bin Murmel.<small>¡Hola! Soy Murmel.</small>'}</div>`}${marmota(paso ? 'normal' : 'feliz')}</div><div class="pan">${pan}</div></div>`;
}
let tardon = false;

/* ================= Lección ================= */
const ESCR = t => t === 'esc' || t === 'com';
function empieza(ses) {
  if (!S.aj.hablar) ses.cola = ses.cola.filter(e => e.t !== 'hab' || ses.modo === 'hablar');
  SES = { i: 0, bien: 0, mal: 0, pal: {}, seg: 0, n: ses.cola.length, ...ses }; previo = LOGROS.map(l => l[3]());
  SES.com = 0; cierra(); reanuda();
  const u = SES.u; if (u != null) pack(u + 1).catch(() => {});
}
function reanuda() { $('#app').inert = true; document.body.style.overflow = 'hidden'; $('#capa').innerHTML = '<div id="lec" role="dialog" aria-label="Lección"><header></header><div id="ej"></div><div id="pie"></div></div>'; pon(); }
function sal() { SES = null; turno++; voz.pause(); An.calla(); clearInterval(crono); window.speechSynthesis?.cancel(); paraMic(); $('#app').inert = false; document.body.style.overflow = ''; $('#capa').innerHTML = ''; escribe(CLAVE + '-ses', null); pinta(); }
let t0 = 0, crono = 0;
function pon() {
  const ex = SES.cola[SES.i];
  escribe(CLAVE + '-ses', { ses: SES, cuando: Date.now() });
  if (!ex) return acaba();
  clearInterval(crono);
  R = ['ban', 'let', 'ord'].includes(ex.t) ? [] : ESCR(ex.t) ? '' : ex.t === 'mem' ? { ab: [], he: [] } : ex.t === 'ray' ? { izq: M.mezcla([0, 1, 2, 3, 4]), der: M.mezcla([0, 1, 2, 3, 4]), sig: 5, sel: null, he: 0, com: 0, mal: null, t: ex.seg } : ex.t === 'par' ? { sel: null, he: [], fallo: false } : ex.t === 'hist' ? 1 : null;
  fase = 'resp'; t0 = Date.now(); pintaEj(true); auto(ex);
}
function auto(ex) {
  if (['trad', 'oye', 'hab', 'oih', 'fot', 'vf'].includes(ex.t) || (ex.t === 'ban' && ex.dir !== 'es-de') || (ex.t === 'esc' && ex.dir === 'oir')) di(ex.de);
  else if (ex.t === 'res') di(ex.q);
  else if (ex.t === 'hist') linea(0);
  else if (ex.t === 'ray') crono = setInterval(() => { if (document.hidden || $('#dlg').open) return; R.t--; if (R.t <= 5 && R.t > 0) An.suena('tic'); if (R.t <= 0) acabaRayo(); else pintaEj(); }, 1000);
}
function acabaRayo() { clearInterval(crono); SES.xp = Math.min(25, 5 + Math.floor(R.he / 2)); SES.rayo = R.he; comprueba({ ok: true }); }
const linea = i => { const l = C.unidades[SES.cola[SES.i].u].dia.lineas[i]; if (l) di(l.quien + ':' + l.de, l.de); };
/* Traducción al tocar una palabra */
const GLOSA = new Map(); for (const v of C.pal.values()) { const k = M.norma(v.art ? v.de.slice(4) : v.de); if (!GLOSA.has(k)) GLOSA.set(k, v.es); }
/* Formas frecuentes que no salen tal cual en el vocabulario */
(`bin=soy, estoy|bist=eres, estás|ist=es, está|sind=son, somos, están|seid=sois, estáis|war=era, estaba|waren=eran, estaban|habe=tengo, he|hast=tienes, has|hat=tiene, ha|habt=tenéis, habéis|hatte=tenía, había|hatten=tenían, teníamos|heiße=me llamo|heißt=te llamas, se llama
komme=vengo|kommst=vienes|kommt=viene|wohne=vivo|wohnst=vives|wohnt=vive|spreche=hablo|sprichst=hablas|spricht=habla|lerne=aprendo|lernst=aprendes|trinke=bebo|trinkt=bebe|esse=como|isst=come, comes|nehme=tomo|nimmt=toma|möchte=querría|möchten=querría (usted), querríamos|möchtest=querrías|kann=puedo, puede, sé|kannst=puedes, sabes|muss=tengo que, tiene que|musst=tienes que|will=quiero, quiere|willst=quieres|soll=debo, debe|sollst=debes
gehe=voy|geht=va|fahre=voy (en vehículo)|fährt=va, circula|arbeite=trabajo|arbeitest=trabajas|arbeitet=trabaja|mache=hago|machst=haces|macht=hace|werde=voy a, seré|wird=va a, será|wirst=vas a, serás|gibt=da / hay|weiß=sé, sabe / blanco|weißt=sabes|brauche=necesito|brauchst=necesitas|suche=busco|finde=encuentro, me parece|findest=encuentras, te parece|rufe=llamo|stehst=estás de pie / (aufstehen) te levantas
würde=(condicional) haría|würdest=(condicional) harías|wäre=sería, fuera|wären=serían, fueran|hätte=tendría, tuviera|hätten=tendrían, tuvieran|könnte=podría|könnten=podrían, podría usted|könntest=podrías|wurde=fue (pasiva)|solltest=deberías
der=el (que)|die=la, los (que)|das=el, lo, eso|den=el, al|dem=al, el (dativo)|des=del|ein=un|eine=una|einen=un, a un|einem=un (dativo)|einer=una (dativo)|er=él|sie=ella, ellos / usted|wir=nosotros|ihr=vosotros / a ella / su|es=ello, lo|mich=me, a mí|mir=me, a mí|dich=te, a ti|dir=te, a ti|uns=nos|ihn=lo, a él|ihm=le, a él|ihnen=les / le (a usted)|sich=se|man=se, uno|meine=mi, mis|meinen=mi, a mis|deine=tu, tus|keine=ninguna, no|keinen=ningún, no
im=en el|am=en el, al, el (día)|um=a las / alrededor|zu=a, demasiado|zum=al|zur=a la|auf=sobre, en|an=en, a|bei=en casa de, con|für=para, por|von=de, desde|über=sobre, acerca de|unter=debajo de|vor=delante de, hace|durch=a través de|noch=todavía|nur=solo|so=así, tan|da=ahí|dort=allí|viel=mucho|viele=muchos|alles=todo|alle=todos|dann=entonces, luego|denn=pues|also=entonces|wieder=otra vez|mal=(suaviza) a ver|doch=(insiste) pero si, sí que|etwa=más o menos|jeden=cada|dieser=este|diese=esta, estos|wirklich=de verdad|natürlich=claro|vielen=muchas (gracias)|klar=claro|bisschen=poco|sehr=muy|gern=con gusto`)
  .split(/[|\n]/).forEach(l => { const [k, v] = l.split('='); if (!GLOSA.has(M.norma(k)) || ['der', 'die', 'das', 'vor', 'dann'].includes(k)) GLOSA.set(M.norma(k), v); });
/* Texto alemán palabra a palabra: se ilumina al ritmo de la voz y, si `g`, se puede tocar para ver qué significa */
const frase = (s, g = false) => `<span lang="de" data-kar="${E(s)}">${s.split(' ').map((w, i, t) => { const k = M.norma(w); return g && GLOSA.has(k) && !/^(Frau|Herrn?)$/.test(t[i - 1]) ? `<button class="w p" data-a="glosa" data-x="${E(k)}">${D(w)}</button>` : `<span class="p">${D(w)}</span>`; }).join(' ')}</span>`;
/* Quien dice la frase es quien sale dibujado */
const bocadillo = (dentro, de) => `<div class="bur">${de ? cara(M.quien(de)) : marmota()}<div>${dentro}</div></div>`;
const clase = (i, ex) => fase === 'resp' ? (R === i ? ' s' : '') : i === ex.ok ? ' si' : R === i ? ' no' : '';
const opcs = (ex, f = D) => `<div class="ops">${ex.ops.map((o, i) => `<button class="op${clase(i, ex)}" style="--i:${i}" data-a="op" data-x="${i}"${fase === 'visto' ? ' disabled' : ''} aria-pressed="${R === i}"><kbd>${i + 1}</kbd>${f(o)}</button>`).join('')}</div>`;
const grandes = de => `<div class="bur oyen">${cara(M.quien(de))}<div class="sue">${bVoz(de, 'g')}${bVoz(de, 'l', true)}</div></div>`;
const linea2 = (ex, dentro) => `<p class="fra" lang="de">${D(ex.a)}${dentro}${D(ex.b)}</p>`;
const TEC = `<div class="tec" aria-label="Letras alemanas">${['ä', 'ö', 'ü', 'ß'].map(c => `<button data-a="letra" data-x="${c}">${c}</button>`).join('')}</div>`;
const EJ = {
  img: ex => `<h2>¿Cuál es «${E(ex.es)}»?</h2><div class="ops f">${ex.ops.map((o, i) => `<button class="op fo${clase(i, ex)}" style="--i:${i}" data-a="op" data-x="${i}"${fase === 'visto' ? ' disabled' : ''} aria-pressed="${R === i}"><span aria-hidden="true">${o.em}</span>${D(o.de)}</button>`).join('')}</div>`,
  fot: ex => `<h2>Escucha y toca el dibujo</h2>${grandes(ex.de)}<div class="ops f">${ex.ops.map((o, i) => `<button class="op fo${clase(i, ex)}" style="--i:${i}" data-a="op" data-x="${i}"${fase === 'visto' ? ' disabled' : ''} aria-pressed="${R === i}" aria-label="Dibujo ${i + 1}"><span aria-hidden="true">${o.em}</span>${fase === 'visto' ? D(o.de) : ''}</button>`).join('')}</div>`,
  oih: ex => `<h2>Escucha y completa</h2>${grandes(ex.de)}<div>${linea2(ex, `<u>${R == null ? '&nbsp;' : D(ex.ops[fase === 'visto' ? ex.ok : R])}</u>`)}${fase === 'visto' ? `<p class="sua">${E(ex.es)}</p>` : ''}</div>${opcs(ex)}`,
  com: ex => `<h2>Escribe la palabra que falta</h2>${bocadillo(E(ex.es), ex.de)}<p class="fra" lang="de">${D(ex.a)}<input class="hueco" id="resp" lang="de" style="width:${Math.max(4, ex.sol[0].length + 2)}ch" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Palabra que falta"${fase === 'visto' ? ' disabled' : ''}>${D(ex.b)}</p>${fase === 'visto' ? '' : TEC}`,
  let(ex) {
    const q = fase === 'visto' ? ' disabled' : '';
    return `<h2>Monta la palabra</h2>${bocadillo(E(ex.es), ex.de)}<div class="lin le" aria-label="Tu respuesta">${ex.art ? `<b class="${ex.art}">${ex.art}</b>` : ''}${[...ex.pal].map((_, i) => R[i] != null ? `<button class="ch" data-a="quita" data-x="${i}"${q}>${E(ex.chips[R[i]])}</button>` : '<i></i>').join('')}</div><div class="chs le">${ex.chips.map((c, i) => `<button class="ch${R.includes(i) ? ' hu' : ''}" style="--i:${i}" data-a="ficha" data-x="${i}"${R.includes(i) ? ' disabled' : q}>${E(c)}</button>`).join('')}</div>`;
  },
  vf: ex => `<h2>¿Está bien traducido?</h2><div class="vf"><div class="carta${fase === 'visto' ? (R === false || (R == null && !ex.ok) ? ' iz' : ' de') : ''}" id="carta">${cara(M.quien(ex.de))}<div>${bVoz(ex.de)}<b lang="de">${D(ex.de)}</b></div><p>${E(ex.ve)}</p><span class="sello si">Sí</span><span class="sello no">No</span></div></div>${fase === 'visto' ? '' : `<div class="dos vfb"><button class="b ko" data-a="vf" data-x="0">${ic('x')}No</button><button class="b ok" data-a="vf" data-x="1">${ic('ok')}Sí</button></div>`}`,
  mem: ex => `<h2>Encuentra las parejas</h2><div class="mem m${ex.orden.length}">${ex.orden.map(([l, i], k) => { const v = R.ab.includes(k), he = R.he.includes(i); return `<button class="cartita${v || he ? ' vu' : ''}${he ? ' he' : ''}" style="--i:${k}" data-a="carta" data-x="${k}" aria-label="${v || he ? E(ex.pares[i][l]) : 'Carta ' + (k + 1)}"${he ? ' disabled' : ''}><span class="dor">${Dib.flor}</span><span class="del${l ? '' : ' ale'}">${v || he ? (l ? E : D)(ex.pares[i][l]) : ''}</span></button>`; }).join('')}</div>`,
  ray(ex) {
    const b = (l, i, k) => `<button class="op${R.sel && R.sel[0] === l && R.sel[1] === i ? ' s' : R.mal && R.mal[l] === i ? ' no' : ''}" style="--i:${k}" data-n="${l}-${i}" data-a="ray" data-x="${l},${i}"${i < 0 || fase === 'visto' ? ' disabled' : ''}>${i < 0 ? '' : (l ? E : D)(ex.pares[i][l])}</button>`;
    return `<div class="rel${R.t <= 10 ? ' ya' : ''}">${ic('crono')}<b>${R.t}</b><div class="barra"><i style="width:${R.t / ex.seg * 100}%"></i></div><span>${R.he}${R.com > 2 ? ` · x${R.com}` : ''}</span></div><div class="par">${R.izq.map((i, k) => b(0, i, k * 2) + b(1, R.der[k], k * 2 + 1)).join('')}</div>`;
  },
  ord(ex) {
    const l = C.unidades[ex.u].dia.lineas, ver = fase === 'visto', b = (k, n) => `<button class="dl or${ver ? '' : n ? ' pu' : ''}" data-n="o${k}" data-a="ord" data-x="${k}"${ver ? ' disabled' : ''}>${cara(l[k].quien)}<div>${n ? `<em>${n}</em>` : ''}<span lang="de">${D(l[k].de)}</span>${ver ? `<small>${E(l[k].es)}</small>` : ''}</div></button>`;
    return `<h2>Ordena la conversación</h2><div class="orden"><div class="dl or fi">${cara(l[0].quien)}<div><em>1</em><span lang="de">${D(l[0].de)}</span></div></div>${(ver ? [1, 2, 3] : ex.orden).map(k => b(k, ver ? k + 1 : R.includes(k) ? R.indexOf(k) + 2 : 0)).join('')}</div>`;
  },
  trad: ex => `<h2>¿Qué significa?</h2>${bocadillo(bVoz(ex.de) + frase(ex.de), ex.de)}${opcs(ex, E)}`,
  inv: ex => `<h2>¿Cómo se dice «${E(ex.es)}»?</h2>${opcs(ex)}`,
  oye: ex => `<h2>¿Qué has oído?</h2>${grandes(ex.de)}${opcs(ex)}`,
  hue: ex => `<h2>Completa la frase</h2><div><p class="fra" lang="de">${D(ex.a)}<u>${R == null ? '&nbsp;' : D(ex.ops[fase === 'visto' ? ex.ok : R])}</u>${D(ex.b)}</p><p class="sua">${E(ex.es)}</p></div>${opcs(ex)}`,
  art: ex => `<h2>¿Der, die o das?</h2><div><p class="fra" lang="de"><u class="${fase === 'visto' ? ex.ops[ex.ok] : ''}">${fase === 'visto' ? ex.ops[ex.ok] : R == null ? '&nbsp;' : ex.ops[R]}</u> ${D(ex.nom)}</p><p class="sua">${E(ex.es)}</p></div>${opcs(ex)}`,
  res: ex => `<h2>¿Qué respondes?</h2>${bocadillo(bVoz(ex.q) + frase(ex.q, true), ex.q)}${opcs(ex)}`,
  preg: ex => `<h2>${E(ex.q)}</h2>${opcs(ex, E)}`,
  ban(ex) {
    const cab = ex.dir === 'de-es' ? `<h2>Traduce esta frase</h2>${bocadillo(bVoz(ex.de) + frase(ex.de, true), ex.de)}` : ex.dir === 'oir' ? `<h2>Toca lo que oyes</h2>${grandes(ex.de)}` : `<h2>Escríbelo en alemán</h2>${bocadillo(E(ex.es), ex.de)}`;
    const L = ex.dir === 'de-es' ? E : D, q = fase === 'visto' ? ' disabled' : '';
    return `${cab}<div class="lin" aria-label="Tu respuesta">${R.map((k, i) => `<button class="ch" data-a="quita" data-x="${i}"${q}>${L(ex.chips[k])}</button>`).join('')}</div><div class="chs">${ex.chips.map((c, i) => `<button class="ch${R.includes(i) ? ' hu' : ''}" style="--i:${i}" data-a="ficha" data-x="${i}"${R.includes(i) ? ' disabled' : q}>${L(c)}</button>`).join('')}</div>`;
  },
  esc: ex => `${ex.dir === 'oir' ? `<h2>Escribe lo que oyes</h2>${grandes(ex.de)}` : `<h2>Escríbelo en alemán</h2>${bocadillo(E(ex.es) + (ex.corta && /^(der|die|das) /.test(ex.sol[0]) ? ' <span class="sua pq">con artículo</span>' : ''), ex.sol[0])}`}<textarea class="esc" id="resp" lang="de" rows="2" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Tu respuesta en alemán" placeholder="Escribe aquí"${fase === 'visto' ? ' disabled' : ''}>${E(R)}</textarea>${fase === 'visto' ? '' : TEC}`,
  par(ex) {
    const b = (lado, i) => { const he = R.he.includes(i), s = R.sel && R.sel[0] === lado && R.sel[1] === i, m = R.mal && R.mal[lado] === i; return `<button class="op${he ? ' si' : s ? ' s' : m ? ' no' : ''}" data-a="par" data-x="${lado},${i}"${he ? ' disabled' : ''}${ex.audio && !lado ? ' aria-label="Audio"' : ''}>${lado ? E(ex.pares[i][1]) : ex.audio && !he ? ic('voz') : D(ex.pares[i][0])}</button>`; };
    return `<h2>${ex.audio ? 'Escucha y une las parejas' : 'Une las parejas'}</h2><div class="par">${ex.izq.map((_, k) => b(0, ex.izq[k]) + b(1, ex.der[k])).join('')}</div>`;
  },
  hab(ex) {
    const v = R && R.bien, ps = M.trocea(ex.de);
    return `<h2>Di esta frase</h2>${bocadillo(bVoz(ex.de) + (v ? `<span lang="de">${ps.map((p, i) => `<span class="${v[i] ? 'das' : 'die'}">${D(p)}</span>`).join(' ')}</span>` : frase(ex.de, true)), ex.de)}<p class="sua">${E(ex.es)}</p>${fase === 'visto' ? '' : hayMic() ? `<button class="mic" id="mic" data-a="mic" aria-label="Hablar">${ic('mic')}</button><p class="sua" id="oido" style="text-align:center" role="status">Toca el micrófono y habla</p>` : `<p>Escucha la frase, repítela en voz alta y compárate. ${bVoz(ex.de, 'l', true)}</p>`}`;
  },
  guia: ex => { const u = C.unidades[ex.u]; return `<h2>${E(u.titulo)}: ${E(u.sub)}</h2>${guia(u)}`; },
  hist(ex) {
    const u = C.unidades[ex.u], yo = u.dia.lineas.some(l => l.quien === 'Luis') ? 'Luis' : u.dia.lineas[0].quien;
    return `<h2>${E(u.dia.titulo)}</h2>${u.dia.lineas.slice(0, R).map((l, i) => `<div class="dl${l.quien === yo ? ' yo' : ''}${i === R - 1 ? ' entra' : ''}" data-x="${E(l.quien + ':' + l.de)}">${cara(l.quien)}<div><b>${E(l.quien)}</b><div class="de">${frase(l.de, true)}<button class="al m" data-a="linea" data-x="${i}" aria-label="Escuchar">${ic('voz')}</button></div>${SES.tr ? `<span class="sua">${E(l.es)}</span>` : ''}</div></div>`).join('')}`;
  }
};
function pintaEj(nuevo) {
  const ex = SES.cola[SES.i], ej = $('#ej'), cab = $('#lec header'), t = document.createElement('template');
  t.innerHTML = `<button data-a="cerrar" aria-label="Salir de la lección">${ic('x')}</button><div class="barra" role="progressbar" aria-label="Progreso" aria-valuenow="${Math.round(SES.bien / SES.n * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3, (SES.examen ? SES.i : SES.bien) / SES.n * 100)}%"></i></div>${SES.examen ? `<span class="pq sua">${SES.mal} de ${SES.max} fallos</span>` : SES.com > 2 ? `<span class="combo" data-n="${SES.com}" aria-label="${SES.com} aciertos seguidos">${ic('llama')}<b>${SES.com}</b></span>` : ''}`;
  An.morf(cab, t.content);
  const h = `<div class="${nuevo ? 'ent' : ''}">${EJ[ex.t](ex)}</div>`;
  if (nuevo) { ej.innerHTML = h; ej.scrollTop = 0; if (ESCR(ex.t) && matchMedia('(hover:hover)').matches) $('#resp').focus({ preventScroll: true }); if (ex.t === 'vf') arrastra(); }
  else { t.innerHTML = h; t.content.firstChild.className = ej.firstChild.className; An.morf(ej, t.content); }
  if (ex.t === 'hist' && R > 1) ej.scrollTo({ top: 1e6, behavior: 'smooth' });
  if (fase === 'resp') pie(ex);
}
/* Tarjeta de sí o no: se lleva con el dedo a un lado */
function arrastra() {
  const c = $('#carta'); let x0 = null, dx = 0;
  c.onpointerdown = e => { if (fase !== 'resp' || e.target.closest('button')) return; x0 = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; };
  c.onpointermove = e => { if (x0 == null) return; dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; c.style.setProperty('--si', Math.max(0, Math.min(1, dx / 90))); c.style.setProperty('--no', Math.max(0, Math.min(1, -dx / 90))); };
  c.onpointerup = c.onpointercancel = e => { if (x0 == null) return; x0 = null; c.style.transition = ''; c.style.transform = ''; c.style.removeProperty('--si'); c.style.removeProperty('--no'); if (e.type === 'pointerup' && Math.abs(dx) > 80) A.vf(dx > 0 ? '1' : '0'); dx = 0; };
}
function pie(ex) {
  const p = $('#pie'); p.className = '';
  const listo = ex.t === 'ban' ? R.length : ex.t === 'let' ? R.length === ex.chips.length : ex.t === 'ord' ? R.length === 3 : ESCR(ex.t) ? R.trim() : R != null;
  const mm = t => `<span class="sua">${t}</span>`;
  p.innerHTML = `<div>${ex.t === 'mem' ? mm('Toca dos cartas') : ex.t === 'ray' ? mm('Todas las que puedas en un minuto') : ex.t === 'vf' ? '<button class="lk" data-a="nose">No lo sé</button>' + mm('Toca o desliza la tarjeta') : ex.t === 'guia' ? '<span></span><button class="b" data-a="sigue">Vamos a practicar</button>'
    : ex.t === 'hist' ? `<button class="lk" data-a="tr">${SES.tr ? 'Ocultar traducción' : 'Ver traducción'}</button><button class="b" data-a="mas-hist">${R < C.unidades[ex.u].dia.lineas.length ? 'Seguir' : 'Ir a las preguntas'}</button>`
    : ex.t === 'par' ? '<span class="sua">Toca una de cada columna</span>'
    : ex.t === 'hab' ? `<button class="lk" data-a="nohablo">Ahora no puedo hablar</button>${hayMic() ? '' : '<button class="b" data-a="dicho">Ya la he dicho</button>'}`
    : `<button class="lk" data-a="nose">No lo sé</button><button class="b" data-a="comprueba"${listo ? '' : ' disabled'}>Comprobar</button>`}</div>`;
}
const BRAVO = ['¡Muy bien!', '¡Correcto!', '¡Genial!', '¡Eso es!', '¡Perfecto!', 'Super!', 'Genau!', 'Sehr gut!'];
function comprueba(forzado) {
  if (fase !== 'resp') return;
  const ex = SES.cola[SES.i], r = forzado || M.corrige(C, ex, ex.t === 'ban' || ex.t === 'let' ? R.map(i => ex.chips[i]) : R);
  fase = 'visto'; clearInterval(crono); SES.seg += Math.min(90, (Date.now() - t0) / 1000);
  ultimo = r.ok; apunta(ex, r.ok);
  pintaEj();
  An.suena(r.ok ? 'bien' : 'mal', SES.com); An.vibra(r.ok ? 12 : [30, 40, 30]);
  $$('#ej .viva').forEach(v => An.animo(v, r.ok ? 'feliz' : 'triste', r.ok ? 'salta' : 'niega'));
  const hito = r.ok && !SES.examen && [5, 10, 15, 20].includes(SES.com) && !['par', 'mem', 'ray'].includes(ex.t);
  if (!hito && (['hue', 'art', 'res', 'inv', 'img', 'com', 'let', 'oih'].includes(ex.t) || ex.dir === 'es-de')) di(ex.de || ex.sol[0]);
  else if (!hito && (['par', 'mem', 'ray'].includes(ex.t) || (!r.ok && ex.t === 'preg'))) anima(r.ok ? 'bien' : 'mal');
  const de = ex.de || (ex.sol && ex.sol[0]), sol = ex.t === 'ban' && ex.dir === 'de-es' ? E(ex.es) : ex.t === 'trad' ? E(ex.es) : ex.t === 'vf' ? `${D(ex.de)} = ${E(ex.es)}` : ex.t === 'ord' ? 'así es la conversación' : ex.t === 'preg' ? E(ex.ops[ex.ok]) : de ? D(ex.sol ? ex.sol[0] : de) : '';
  const trad = ['oye', 'res', 'fot'].includes(ex.t) || ex.dir === 'oir' ? (ex.es ? E(ex.es) : '') : '';
  const dudosa = !r.ok && (ex.t === 'com' || (ex.t === 'esc' && ex.dir === 'es-de')) && R.trim() && !SES.examen;
  const p = $('#pie'); p.className = r.ok ? 'ok' : 'ko';
  p.innerHTML = `<div><div class="asoma">${marmota(r.ok ? 'feliz' : 'triste')}</div><div class="msg" role="status"><b class="t">${r.ok ? (r.nota ? 'Casi perfecto' : BRAVO[Math.floor(Math.random() * BRAVO.length)]) : 'No es correcto'}</b>${!r.ok ? `Respuesta: <b style="display:inline;font-size:17px">${sol}</b>` : r.nota ? `${r.nota} <b style="display:inline;font-size:17px">${sol}</b>` : ''}${trad ? `<div>${trad}</div>` : ''}
${!r.ok && ex.t === 'hue' && SES.u != null ? '<button class="lk" data-a="verguia">Ver la explicación</button>' : ''}${dudosa ? '<button class="lk" data-a="valida">Mi respuesta también vale</button>' : ''}</div><button class="b ${r.ok ? 'ok' : 'ko'}" id="sig" data-a="sigue">Continuar</button></div>`;
  $('#sig').focus({ preventScroll: true }); An.actua($('#pie .mm'), r.ok ? 'salta' : 'niega');
  if (r.ok) An.chispas($('#lec header .barra i'), 7);
  if (hito) interludio(SES.com);
}
/* Cada cinco aciertos seguidos, Murmel cruza la pantalla. No bloquea: se puede seguir tocando. */
function interludio(n) {
  $('.inter')?.remove(); if (An.quieto()) { anima('racha'); return; }
  const d = document.createElement('div'); d.className = 'inter'; d.innerHTML = `${marmota('feliz')}<h2>¡${n} seguidas!</h2>`; $('#lec').append(d);
  An.suena('racha'); setTimeout(() => { An.actua(d.querySelector('.mm'), n % 2 ? 'gira' : 'baila'); if (fase === 'visto') anima('racha'); }, 350); setTimeout(() => d.remove(), 1900);
}
let ultimo = true;
const huella = ex => ex.t + '|' + (ex.de || ex.q || (ex.sol || [ex.t === 'ord' ? ex.u : ''])[0]);
const cuentaM = (k, n, max) => M.cuentaMision(S, M.dia(), k, n, max);
function apunta(ex, ok) {
  if (ok) { SES.bien++; SES.com++; cuentaM('combo', SES.com, true); if (['oye', 'oih', 'fot'].includes(ex.t) || ex.dir === 'oir' || ex.audio) cuentaM('oido', 1); if (['esc', 'com', 'let'].includes(ex.t)) cuentaM('esc', 1); if (ex.t === 'hab') cuentaM('hab', 1); } else { SES.mal++; SES.com = 0; }
  if (!['par', 'mem', 'ray'].includes(ex.t)) for (const w of ex.w || []) SES.pal[w] = ok && SES.pal[w] !== false; else for (const w of ex.w || []) if (!(w in SES.pal)) SES.pal[w] = true;
  if (!ok) { if (!SES.examen) SES.cola.push({ ...ex, rep: 1 }); }
  const k = huella(ex), l = S.err.l.filter(x => huella(x) !== k), quita = SES.modo === 'errores' && ok;
  if (!ok && !['preg', 'par', 'mem', 'ray', 'ord'].includes(ex.t)) { const { rep, ...limpio } = ex; S.err = { mod: Date.now(), l: [limpio, ...l].slice(0, 40) }; }
  else if (quita) S.err = { mod: Date.now(), l };
}
function sigue() {
  const ex = SES.cola[SES.i];
  if (fase === 'resp') SES.bien++;                                       // guía e historia: se leen, no se corrigen
  if (SES.examen && SES.mal > SES.max) return acaba();
  SES.i++; if (ex.t === 'guia') SES.seg += Math.min(180, (Date.now() - t0) / 1000);
  An.suena('toque');
  if (An.quieto() || !SES.cola[SES.i]) return pon();
  /* La tarjeta sale por la izquierda y entra la siguiente */
  const s = SES; fase = 'pasa'; $('#ej').classList.add('sale'); setTimeout(() => { if (SES !== s) return; $('#ej').classList.remove('sale'); pon(); }, 150);
}
function acaba() {
  const s = SES, pasa = !s.examen || s.mal <= s.max, resp = s.bien + s.mal, d = M.dia(), h = M.numDia(d);
  for (const [w, ok] of Object.entries(s.pal)) M.repasa(S, w, ok, h);
  const primera = !xpHoy(), rachaAntes = M.racha(S, h), misAntes = M.misiones(S, d), nivAntes = nLec();
  if (s.tipo !== 'lec' && s.tipo !== 'salto') cuentaM('rep', 1); if (pasa && s.mal === 0 && s.n >= 8) cuentaM('perf', 1);
  if (s.rayo > (+S.tra.rec || 0)) { S.tra = { ...S.tra, rec: s.rayo, mod: Date.now() }; s.record = true; }
  let xp = s.xp ? s.xp : pasa ? (s.examen ? 20 : 10) + (s.mal === 0 ? 5 : 0) : 5;
  if (pasa && s.tipo === 'lec') { const id = C.unidades[s.u].id, l = M.hechas(S, id).slice(); l[s.l]++; S.lec[id] = l; }
  if (pasa && s.tipo === 'salto') for (const n of s.uis) { const u = C.unidades[n]; S.lec[u.id] = M.hechas(S, u.id).map(x => x || 1); u.voc.forEach(v => { if (!S.pal[v.de]) S.pal[v.de] = [3, h + 2 + v.u % 6, h]; }); }
  const metaAntes = xpHoy() >= S.perfil.meta, x = (S.dias[d] || [0, 0, 0]).slice(); x[0] += xp; x[1] += pasa && s.tipo === 'lec' ? 1 : 0; x[2] += Math.round(s.seg); S.dias[d] = x;
  const mis = M.misiones(S, d), nuevas = mis.filter(m => m.lista && !m.cobrada); nuevas.forEach(m => S.cof[m.id] = 10);
  escribe(CLAVE + '-ses', null); guarda(); voz.pause(); turno++; An.calla();
  s.pant = [...(primera ? [() => pantRacha(rachaAntes)] : []), ...(nuevas.length || primera ? [() => pantMis(misAntes, mis, nuevas)] : [])];
  const nuevos = LOGROS.filter((l, i) => !(previo || [])[i] && l[3]()), pct = Math.round(s.bien / Math.max(1, resp) * 100), min = Math.floor(s.seg / 60), seg = Math.round(s.seg % 60), y = xpHoy();
  An.suena(pasa ? 'fin' : 'triste');
  const finU = s.tipo === 'lec' && s.l === 6 && pasa;
  $('#lec header').innerHTML = '';
  $('#ej').innerHTML = `<div class="fin ent">${marmota(pasa ? 'feliz' : 'triste')}<h1>${s.rayo != null ? `¡${s.rayo} parejas!` : !pasa ? 'Por poco' : s.tipo === 'salto' ? '¡Te lo has saltado!' : finU ? '¡Unidad superada!' : s.mal === 0 ? '¡Sin un solo fallo!' : '¡Terminado!'}</h1>
<p>${s.record ? '¡Es tu nuevo récord!' : s.rayo != null ? `Tu récord son ${+S.tra.rec || 0}.` : !pasa ? `Se permiten ${s.max} fallos. Repasa la guía y vuelve a intentarlo cuando quieras: no hay límite.` : finU ? `Has subido hasta los <b id="alti">${f0(altura(Math.min(s.u + 1, 35)))}</b> metros.` : s.tipo === 'salto' ? 'Hemos marcado esas unidades como hechas. Sus palabras irán saliendo en tus repasos.' : `Llevas ${M.racha(S, h)} ${M.racha(S, h) === 1 ? 'día' : 'días'} de racha.`}</p>
<div class="tri"><div><b id="nxp">+${xp}</b>XP</div><div><b id="npc">${pct} %</b>aciertos</div><div><b>${min}:${String(seg).padStart(2, '0')}</b>tiempo</div></div>
<div style="width:100%;text-align:left"><p style="font-weight:700;margin-bottom:6px">${y >= S.perfil.meta ? (metaAntes ? 'Meta de hoy cumplida' : '¡Has cumplido la meta de hoy!') : `Meta de hoy: ${y} de ${S.perfil.meta} XP`}</p><div class="barra"><i style="width:${Math.min(100, y / S.perfil.meta * 100)}%"></i></div></div>
${nuevos.map(l => `<div class="fila" style="background:var(--ama);color:#241d00">${ic(l[0])}<div><b>Logro: ${l[1]}</b>${l[2]}</div></div>`).join('')}</div>`;
  An.cuenta($('#nxp'), xp, 900, 0, n => '+' + n); An.cuenta($('#npc'), pct, 900, 0, n => n + ' %'); if (finU) An.cuenta($('#alti'), altura(Math.min(s.u + 1, 35)), 1500, altura(s.u), f0);
  if (pasa) { An.confeti(finU || s.mal === 0 ? 160 : 90); setTimeout(() => { const mm = $('#ej .fin .mm'); if (mm) { An.actua(mm, finU ? 'gira' : 'salta'); anima('fin'); } }, 450); }
  $('#pie').className = ''; $('#pie').innerHTML = `<div><span></span><button class="b an" id="sig" data-a="fin">Continuar</button></div>`; $('#sig').focus({ preventScroll: true });
  nivel = s.tipo === 'lec' || s.tipo === 'salto' ? nivelActual() : nivel; SES.fin = true;
}
const LLAMA = '<svg class="gfue" viewBox="0 0 100 116" aria-hidden="true"><path d="M52 4c4 22 36 32 36 66a38 38 0 01-76 0c0-20 12-26 14-44 10 6 14 14 14 24 8-12 14-28 12-46z" fill="#ff8a1f"/><path d="M52 40c2 14 20 20 20 40a22 22 0 01-44 0c0-10 6-14 8-24 6 4 8 8 8 14 4-8 8-18 8-30z" fill="#ffc21f"/><path d="M50 72c1 8 10 10 10 20a10 10 0 01-20 0c0-8 8-10 10-20z" fill="#fff3b0"/></svg>';
function semana(h) { const l = h - (new Date(h * 864e5).getUTCDay() + 6) % 7; return `<div class="sem">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => { const n = l + i, si = (S.dias[M.deNum(n)] || [0])[0] > 0; return `<div class="${si ? 'si' : ''}${n === h ? ' hoy' : ''}"><i>${si ? ic('ok') : ''}</i>${d}</div>`; }).join('')}</div>`; }
function pantalla(html, boton = 'Continuar') { $('#ej').innerHTML = html; $('#ej').scrollTop = 0; $('#pie').innerHTML = `<div><span></span><button class="b an" id="sig" data-a="fin">${boton}</button></div>`; $('#sig').focus({ preventScroll: true }); }
function pantRacha(antes) {
  const h = hoy(), n = M.racha(S, h);
  pantalla(`<div class="fin">${LLAMA}<h1><span id="nra">${n}</span> ${n === 1 ? 'día' : 'días'} de racha</h1><p>${n === 1 ? 'Hoy empieza. Vuelve mañana y serán dos.' : 'Unos minutos al día valen más que una tarde entera el domingo.'}</p>${semana(h)}</div>`);
  An.suena('racha'); An.cuenta($('#nra'), n, 700, antes); setTimeout(() => An.chispas($('.gfue'), 18), 350);
}
function pantMis(antes, mis, nuevas) {
  const f = flores(), g = nuevas.length * 10;
  pantalla(`<div class="fin">${Dib.cofre(nuevas.length > 0, false).replace('class="cofre', 'class="cofre nu')}<h1>${nuevas.length ? (nuevas.length > 1 ? '¡Misiones cumplidas!' : '¡Misión cumplida!') : 'Misiones de hoy'}</h1>${g ? `<p class="gana">${Dib.flor}<b id="ngo">+${g}</b> edelweiss</p>` : '<p>Cada una te da 10 edelweiss para vestir a Murmel.</p>'}<div class="caja mis">${mis.map((m, i) => `<div class="mi${m.lista ? ' si' : ''}">${ic(m.lista ? 'ok' : m.ico)}<div><span>${m.t}</span><div class="barra"><i data-w="${m.va / m.meta * 100}" style="width:${antes[i].va / m.meta * 100}%"></i></div></div><small>${m.va}/${m.meta}</small></div>`).join('')}</div></div>`);
  setTimeout(() => $$('.fin [data-w]').forEach(b => b.style.width = b.dataset.w + '%'), 350);
  if (g) { An.suena('cofre'); setTimeout(() => An.chispas($('.fin .cofre'), 22), 300); An.cuenta($('#ngo'), g, 900, 0, n => '+' + n); }
}
const lanzaLec = (u, l) => empieza({ tipo: 'lec', u, l, cola: M.leccion(C, u, l, M.hechas(S, C.unidades[u].id)[l]), examen: l === 6, max: 4 });

/* ================= Micrófono ================= */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, micMal = false;
const hayMic = () => !!SR && !micMal;
function paraMic() { if (rec) { const r = rec; rec = null; try { r.abort(); } catch { /* ya parado */ } } }
function habla() {
  if (rec) { try { rec.stop(); } catch { /* ya parado */ } return; }
  voz.pause(); turno++;
  const ex = SES.cola[SES.i], r = rec = new SR(), sigueAqui = () => rec === r && SES && SES.cola[SES.i] === ex && fase === 'resp', nota = t => { const o = $('#oido'); if (o) o.textContent = t; };
  let oido = false;
  r.lang = 'de-DE'; r.maxAlternatives = 5; r.interimResults = false;
  r.onresult = e => {
    if (!sigueAqui()) return; oido = true;
    const v = M.corrigeVoz(ex.de, [...e.results[e.results.length - 1]].map(a => a.transcript)); rec = null; SES.int = (SES.int || 0) + 1; $('#mic')?.classList.remove('on');
    if (v.ok || SES.int >= 3) { SES.int = 0; R = v; comprueba({ ok: true, nota: v.ok ? '' : 'Sigue practicándola:' }); } else { R = v; pintaEj(); nota('No te he entendido del todo. Prueba otra vez, más despacio.'); }
  };
  r.onerror = e => {
    if (!sigueAqui()) return; rec = null; $('#mic')?.classList.remove('on');
    if (['not-allowed', 'audio-capture', 'service-not-allowed', 'language-not-supported', 'network'].includes(e.error)) { micMal = true; pintaEj(); avisa('Aquí no se puede usar el micrófono. Repite la frase en voz alta y sigue.'); }
    else nota('No he oído nada. Toca y vuelve a probar.');
  };
  r.onend = () => { if (sigueAqui() && !oido) { rec = null; $('#mic')?.classList.remove('on'); nota('No he oído nada. Toca y vuelve a probar.'); } };
  try { r.start(); $('#mic').classList.add('on'); nota('Te escucho…'); } catch { rec = null; micMal = true; pintaEj(); }
}

/* ================= Acciones ================= */
const A = {
  ve(x) { An.suena('toque'); vista = x; if (x === 'camino') nivel = nivelActual(); pinta(true); if (x === 'camino') irAqui(); },
  nivel(x) { nivel = +x; pinta(true); },
  di(x, b) { di(x, x, !!b.dataset.l); }, linea(x) { linea(+x); },
  guia(x) { const u = C.unidades[x]; abre(`<h2 id="dt">${E(u.titulo)}</h2>${guia(u)}<div class="ch-s">${Dib.bandera}<div><h3>En Suiza</h3><p>${md(u.suiza)}</p></div></div><button class="b an" data-a="cierra">Entendido</button>`); },
  verguia() { A.guia(SES.u); }, cierra,
  nodo(x) {
    const [u, l] = x.split(',').map(Number), U = C.unidades[u], n = M.hechas(S, U.id)[l], ok = abierta(u, l);
    const d = ['Ocho palabras nuevas y cinco frases.', 'Ocho palabras nuevas y cinco frases.', 'Ocho palabras nuevas y cinco frases.', 'La regla explicada y ejercicios para fijarla.', 'Dictados, comprensión y pronunciación.', `«${U.dia.titulo}»: una conversación y preguntas.`, 'Veinte ejercicios. Puedes fallar cuatro.'][l];
    abre(`<h2 id="dt">${M.LECCIONES[l]}</h2><p class="sua">${E(U.titulo)}</p><p>${E(d)}${n && l < 5 ? ' Al repetirla es más difícil: hay menos pistas y escribes más.' : ''}</p>${ok ? `<button class="b an${n ? ' am' : ''}" data-a="lec" data-x="${x}">${n ? 'Repetir' : 'Empezar'} · +${l === 6 ? 20 : 10} XP</button>` : `<p class="caja">Para abrirla, termina antes las lecciones anteriores.</p>${u ? `<button class="b cl an" data-a="saltar" data-x="${u}">Saltar hasta esta unidad</button>` : ''}`}`);
  },
  mimo(x, b) { const m = b.querySelector('.mm') || b; An.actua(m, azar(['salta', 'gira', 'baila', 'saluda'])); An.chispas(m, 8); anima('hola'); },
  verracha() { const n = M.racha(S, hoy()); abre(`<div class="fin">${LLAMA}<h2 id="dt">${n} ${n === 1 ? 'día' : 'días'} de racha</h2>${semana(hoy())}<p class="sua">${xpHoy() ? 'Hoy ya has cumplido. ' : 'Haz una lección hoy para sumar otro día. '}Se te perdona un día suelto por semana.</p></div><button class="b an" data-a="cierra">Vale</button>`); },
  cofre(x) {
    const u = C.unidades[x], k = 'c:' + u.id, li = M.hechas(S, u.id)[3] > 0;
    if (S.cof[k]) return avisa('Este cofre ya lo has abierto.');
    if (!li) { An.suena('mal'); return avisa('Se abre al terminar la lección de Gramática de esta unidad.'); }
    S.cof[k] = 25; guarda(); pinta();
    abre(`<div class="fin">${Dib.cofre(false, true).replace('class="cofre', 'class="cofre nu')}<h2 id="dt">¡Un cofre!</h2><p class="gana">${Dib.flor}<b id="ngo">+25</b> edelweiss</p></div><button class="b an" data-a="cierra">Guardarlos</button><button class="lk" data-a="tienda">Ver el armario de Murmel</button>`);
    const c = $('#dlg .cofre'); setTimeout(() => { c.classList.remove('li'); c.classList.add('ab'); An.suena('cofre'); An.vibra(30); An.chispas(c, 24); An.cuenta($('#ngo'), 25, 900, 0, n => '+' + n); }, An.quieto() ? 0 : 650);
  },
  tienda() {
    const f = flores(), Z = [['cabeza', 'Cabeza'], ['cara', 'Gafas'], ['cuello', 'Bufanda'], ['mano', 'En la mano']];
    abre(`<div class="tie-c"><button data-a="mimo" aria-label="Murmel">${marmota('feliz')}</button><div><h2 id="dt">El armario de Murmel</h2><p class="gana">${Dib.flor}<b>${f}</b> edelweiss</p><p class="sua pq">Ganas 5 por lección, 10 por misión y 25 por cofre.</p></div></div>${Z.map(([z, t]) => `<h3>${t}</h3><div class="tie">${Object.entries(Dib.ROPA).filter(([, v]) => v[0] === z).map(([k, v]) => { const m = S.arm[k], p = S.tra[z] === k; return `<button class="pren${p ? ' pu' : ''}" data-a="${m ? 'viste' : 'compra'}" data-x="${k}"${!m && f < v[2] ? ' aria-disabled="true"' : ''}>${marmota('normal', { [z]: k })}<b>${v[1]}</b><span>${p ? 'Puesto' : m ? 'Poner' : `${Dib.flor}${v[2]}`}</span></button>`; }).join('')}</div>`).join('')}`);
  },
  compra(x) { const v = Dib.ROPA[x], f = flores(); if (f < v[2]) { An.suena('mal'); return avisa(`Te faltan ${v[2] - f} edelweiss.`); } S.arm[x] = 1; An.suena('moneda'); A.viste(x, true); },
  viste(x, nuevo) { const z = Dib.ROPA[x][0], y = $('#dlg').scrollTop; S.tra = { ...S.tra, [z]: nuevo !== true && S.tra[z] === x ? '' : x, mod: Date.now() }; guarda(); pinta(); A.tienda(); $('#dlg').scrollTop = y; const m = $('.tie-c .mm'); An.actua(m, 'gira'); if (nuevo === true) { An.chispas(m, 20); anima('bien'); } },
  vf(x) { if (fase !== 'resp') return; R = x === '1'; comprueba(); },
  carta(x) {
    const k = +x, ex = SES.cola[SES.i]; if (fase !== 'resp' || R.ab.includes(k) || R.ab.length > 1) return;
    An.suena('gira'); const [l, i] = ex.orden[k]; if (!l) di(ex.pares[i][0]); R.ab.push(k); pintaEj(); if (R.ab.length < 2) return;
    const r = R, par = ex.orden[R.ab[0]][1] === i, seg = () => { if (!SES || R !== r) return; if (par) { r.he.push(i); An.suena('pareja'); $$('#ej .cartita').filter((_, n) => r.ab.includes(n)).forEach(c => An.chispas(c, 6)); } r.ab = []; if (r.he.length === ex.pares.length) comprueba({ ok: true }); else pintaEj(); };
    if (An.quieto() && par) seg(); else setTimeout(seg, par ? 380 : 950);
  },
  ray(x) {
    if (fase !== 'resp') return; const [l, i] = x.split(',').map(Number), ex = SES.cola[SES.i]; R.mal = null;
    if (!l) di(ex.pares[i][0]);
    if (!R.sel || R.sel[0] === l) { R.sel = [l, i]; return pintaEj(); }
    if (R.sel[1] !== i) { R.mal = { [l]: i, [R.sel[0]]: R.sel[1] }; R.sel = null; R.com = 0; SES.pal[ex.pares[i][0]] = false; An.suena('mal'); return pintaEj(); }
    An.chispas($(`[data-a=ray][data-x="${x}"]`), 6); R.he++; R.com++; R.sel = null; An.suena('bien', R.com); if (S.pal[ex.pares[i][0]] && !(ex.pares[i][0] in SES.pal)) SES.pal[ex.pares[i][0]] = true;
    /* La pareja nueva entra en los dos huecos; cada cierto tiempo se cruza con otra fila para que no queden juntas */
    const n = R.sig < ex.pares.length ? R.sig++ : -1, a = R.izq.indexOf(i), b = R.der.indexOf(i), o = (b + 1 + Math.floor(Math.random() * 4)) % 5; R.izq[a] = n; R.der[b] = n; if (n >= 0 && a === b) { R.der[b] = R.der[o]; R.der[o] = n; }
    if (R.izq.every(k => k < 0)) acabaRayo(); else pintaEj();
  },
  ord(x) { if (fase !== 'resp') return; const k = +x, i = R.indexOf(k); if (i >= 0) { R.splice(i); An.suena('quita'); } else { R.push(k); An.suena('ficha'); const l = C.unidades[SES.cola[SES.i].u].dia.lineas[k]; di(l.quien + ':' + l.de, l.de); } pintaEj(); },
  lec(x) { lanzaLec(...x.split(',').map(Number)); },
  saltar(x) { const u = C.unidades[x]; abre(`<h2 id="dt">Saltar hasta «${E(u.titulo)}»</h2><p>Haz un examen de 20 ejercicios sobre todo lo anterior. Con cuatro fallos o menos, se marcan como hechas las unidades previas. Si no lo pasas, no pierdes nada.</p><button class="b an" data-a="salta" data-x="${x}">Empezar examen</button><button class="b cl an" data-a="cierra">Mejor no</button>`); },
  salta(x) { const uis = C.unidades.slice(0, +x).filter(u => !M.completa(S, u.id)).map(u => u.n); if (uis.length) empieza({ tipo: 'salto', uis, cola: M.examen(C, uis), examen: true, max: 4 }); },
  repasa() { const h = hoy(); let k = M.pendientes(S, h).slice(0, 16); if (!k.length) k = Object.keys(S.pal).sort((a, b) => S.pal[a][0] - S.pal[b][0] || S.pal[a][2] - S.pal[b][2]).slice(0, 12); if (k.length) empieza({ tipo: 'rep', cola: M.repasaPalabras(C, M.mezcla(k)) }); },
  entreno(x) { const cola = x === 'errores' ? S.err.l.slice(0, 15).map(e => ({ ...e })) : M.entreno(C, x, empezadas()); if (cola.length) empieza({ tipo: 'ent', modo: x, cola }); },
  mas() { filtro.max += 100; $('#lista').innerHTML = lista(); },
  cerrar() { if (!SES.i || SES.fin) return sal(); abre(`<h2 id="dt">¿Salir de la lección?</h2><p>Perderás lo que llevas de esta lección. El resto de tu progreso está guardado.</p><button class="b an" data-a="cierra">Seguir aprendiendo</button><button class="b cl an" data-a="sal">Salir</button>`); },
  sal() { cierra(); sal(); }, fin() {
    if (SES.pant?.length) return SES.pant.shift()();
    const s = SES, lec = s.tipo === 'lec' || s.tipo === 'salto'; sal(); if (!lec || vista !== 'camino') return; irAqui();
    /* Tras una lección nueva, el tren lleva a Murmel a la siguiente parada */
    const a = $('#aqui'), via = a?.closest('.via'), [u, l] = a ? a.dataset.x.split(',').map(Number) : [];
    if (s.tipo === 'lec' && u === s.u && l === s.l + 1 && M.hechas(S, C.unidades[u].id)[s.l] === 1) { via.classList.add('viaje'); An.viaja(via, Dib.trenito, 74 + (l - 1) * 92, 74 + l * 92, () => { via.classList.remove('viaje'); An.chispas(a, 14); An.suena('pareja'); An.actua($('.guia-m .mm'), 'salta'); }); }
  },
  op(x) { if (fase !== 'resp') return; R = +x; const ex = SES.cola[SES.i], o = ex.ops[R]; pintaEj(); if (ex.t === 'img') di(o.de); else if (ex.t === 'inv') di(o); else An.suena('ficha'); $(`#ej [data-a=op][data-x="${x}"]`)?.focus({ preventScroll: true }); },
  ficha(x) { if (fase !== 'resp') return; const de = $(`.chs [data-x="${x}"]`)?.getBoundingClientRect(), ex = SES.cola[SES.i], t = ex.chips[+x]; R.push(+x); An.suena('ficha'); if (ex.t === 'ban' && ex.dir !== 'de-es') di('~' + t.toLowerCase(), t); pintaEj(); An.vuela(de, $$('.lin .ch')[R.length - 1]); },
  quita(x) { if (fase !== 'resp') return; const de = $$('.lin .ch')[+x]?.getBoundingClientRect(), k = R[+x]; R.splice(+x, 1); An.suena('quita'); pintaEj(); An.vuela(de, $(`.chs [data-x="${k}"]`)); },
  letra(x) { const t = $('#resp'); t.setRangeText(x, t.selectionStart, t.selectionEnd, 'end'); R = t.value; t.focus(); pie(SES.cola[SES.i]); },
  par(x) {
    if (fase !== 'resp') return;
    const [l, i] = x.split(',').map(Number), ex = SES.cola[SES.i]; R.mal = null;
    if (!l) di(ex.pares[i][0]);
    if (!R.sel || R.sel[0] === l) R.sel = [l, i];
    else if (R.sel[1] === i) { R.he.push(i); R.sel = null; An.suena('pareja'); An.chispas($(`[data-a=par][data-x="${x}"]`), 6); }
    else { R.mal = { [l]: i, [R.sel[0]]: R.sel[1] }; SES.pal[ex.pares[i][0]] = false; R.sel = null; An.suena('mal'); }
    if (R.he.length === ex.pares.length) comprueba({ ok: true }); else pintaEj();
  },
  comprueba() { comprueba(); }, nose() { if (fase !== 'resp') return; if (typeof R === 'number') R = null; if (Array.isArray(R)) R = []; comprueba({ ok: false }); },
  sigue() { sigue(); }, tr() { SES.tr = !SES.tr; pintaEj(); },
  'mas-hist'() { const n = C.unidades[SES.cola[SES.i].u].dia.lineas.length; if (R < n) { R++; An.suena('ficha'); pintaEj(); linea(R - 1); } else sigue(); },
  mic() { habla(); }, dicho() { comprueba({ ok: true }); },
  nohablo() { paraMic(); const ex = SES.cola[SES.i], antes = SES.cola.length; SES.cola = SES.cola.filter((e, i) => i < SES.i || e.t !== 'hab'); SES.n = Math.max(1, SES.n - (antes - SES.cola.length)); if (!SES.cola.length) { sal(); return avisa('Pronunciación, mejor en otro momento.'); } pon(); },
  valida() { const ex = SES.cola[SES.i]; SES.mal--; SES.bien++; const j = SES.cola.findLastIndex((e, i) => i > SES.i && huella(e) === huella(ex)); if (j > 0) SES.cola.splice(j, 1); for (const w of ex.w || []) SES.pal[w] = true; S.err = { mod: Date.now(), l: S.err.l.filter(e => huella(e) !== huella(ex)) }; SES.i++; pon(); },
  glosa(x, b) { $('.pis')?.remove(); const r = b.getBoundingClientRect(), p = document.createElement('div'); p.className = 'pis'; p.textContent = GLOSA.get(x); An.suena('toque'); p.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + 'px'; p.style.top = r.top + 'px'; document.body.append(p); setTimeout(() => p.remove(), 1800); di('~' + x, b.textContent); },
  alta() { paso = 1; pintaBienvenida(); scrollTo(0, 0); $('#nom').focus({ preventScroll: true }); di('Wie heißt du?'); An.actua($('.dib .mm'), 'saluda'); },
  editar() { abre(`<form id="edita" class="cu"><h2 id="dt">Tus datos</h2>${camposPerfil(S.perfil)}<button class="b an">Guardar</button></form>`); },
  async exporta() { const t = JSON.stringify(S); abre(`<h2 id="dt">Copia de tu progreso</h2><p>Copia este texto y guárdalo en una nota o en un correo.</p><textarea class="esc" id="copia" readonly aria-label="Copia">${E(t)}</textarea><button class="b an" data-a="copia">Copiar</button>`); },
  async copia() { const t = $('#copia'); t.select(); try { await navigator.clipboard.writeText(t.value); avisa('Copiado'); } catch { avisa('Selecciona el texto y cópialo a mano'); } },
  importa() { abre(`<h2 id="dt">Recuperar una copia</h2><p>Pega aquí el texto de tu copia. Se suma a lo que ya tengas.</p><textarea class="esc" id="pega" aria-label="Texto de la copia"></textarea><button class="b an" data-a="pega">Recuperar</button>`); },
  pega() { let o = null; try { o = JSON.parse($('#pega').value); } catch { /* no es JSON */ } if (!M.valida(o)) return avisa('Ese texto no es una copia de Murmel.'); const b = M.nuevo(); S = M.fusiona(S, { ...b, ...o, ep: S.ep, aj: { ...b.aj, ...o.aj }, err: o.err && Array.isArray(o.err.l) ? o.err : b.err, tra: { ...b.tra, ...o.tra } }); guarda(); cierra(); nivel = nivelActual(); pinta(true); avisa('Progreso recuperado'); },
  borra() { abre(`<h2 id="dt">¿Borrar todo tu progreso?</h2><p>Se borran la racha, las palabras y las lecciones, también en tus otros dispositivos. No se puede deshacer.</p><button class="b an" data-a="cierra">No, conservarlo</button><button class="b ko an" data-a="borrasi">Sí, borrarlo todo</button>`); },
  borrasi() { const ep = S.ep + 1; S = M.nuevo(); S.ep = ep; guarda(); cierra(); paso = 0; vista = 'camino'; nivel = 0; pinta(true); }
};
const irAqui = () => { const a = $('#aqui'); if (a && nLec()) a.scrollIntoView({ block: 'center' }); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.x, b); });
document.addEventListener('submit', e => {
  e.preventDefault(); const p = leePerfil(); if (!p.nombre) return;
  const alta = e.target.id === 'alta', sabe = alta && $('#base1').checked; S.perfil = p; guarda(); cierra(); pinta(alta);
  if (alta) { An.confeti(); An.suena('fin'); setTimeout(() => anima('hola'), 500); }
  if (sabe) abre(`<h2 id="dt">Encuentra tu nivel, ${E(p.nombre)}</h2><p>En el camino, cada unidad cerrada tiene el botón <b>Saltar aquí</b>. Haz el examen de la que creas que te toca: si lo pasas, todo lo anterior queda hecho.</p><button class="b an" data-a="cierra">Ver el camino</button>`);
});
document.addEventListener('input', e => {
  if (e.target.id === 'resp') { R = e.target.value; const b = $('[data-a=comprueba]'); if (b) b.disabled = !R.trim(); }
  if (e.target.id === 'busca') { filtro.q = e.target.value; filtro.max = 60; $('#lista').innerHTML = lista(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'filt') { filtro.u = e.target.value; filtro.q = $('#busca').value = ''; filtro.max = 60; $('#lista').innerHTML = lista(); }
  const k = e.target.dataset?.aj; if (k) { S.aj = { ...S.aj, [k]: e.target.checked, mod: Date.now() }; guarda(); }
});
document.addEventListener('keydown', e => {
  if (!SES || $('#dlg').open || e.ctrlKey || e.metaKey || e.altKey) return;
  const ex = SES.cola[SES.i];
  if (e.key === 'Enter') {
    if (e.target.matches?.('button') && e.target.dataset.a !== 'op') return;    // el botón ya hace su acción
    if (fase === 'pasa') return e.preventDefault();
    e.preventDefault(); const b = $('#pie .b:not(:disabled)'); if (b && !e.repeat) b.click();
  } else if (ex?.t === 'vf' && fase === 'resp' && /^Arrow(Left|Right)$/.test(e.key)) A.vf(e.key === 'ArrowRight' ? '1' : '0');
  else if (/^[1-9]$/.test(e.key) && e.target.id !== 'resp' && fase === 'resp' && ex?.ops) $(`#ej [data-a=op][data-x="${e.key - 1}"]`)?.click();
});

/* ================= Arranque ================= */
function arranca(d) {
  const l = lee(CLAVE); if (l?.S?.v === 1) { S = M.fusiona(l.S, l.S); nube.id = l.id; }
  nivel = nivelActual(); if (d?.vista && V[d.vista]) vista = d.vista;
  pinta(); if (S.perfil && vista === 'camino') irAqui();
  const g = d?.ses ? d : lee(CLAVE + '-ses');                             // lección a medias: se retoma
  if (S.perfil && g?.ses && !g.ses.fin && (d?.ses || Date.now() - g.cuando < 36e5)) { SES = g.ses; previo = LOGROS.map(x => x[3]()); reanuda(); }
  conecta(); if (!window.claude) navigator.storage?.persist?.().catch(() => {});   // que el navegador no borre el progreso
  setTimeout(() => { if (nube.estado === 'conectando') { tardon = true; if (!S.perfil) pinta(); } }, 10000);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ vista, ses: SES && !SES.fin ? SES : null }));
if (hot?.ready) hot.ready(arranca); else arranca(hot?.data);
}
