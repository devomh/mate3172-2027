/* course-map.js: turns the course map's page (mapa.qmd, map.qmd; decision 0107) into the map. Master copy in
   _design/assets/; `course_config.py scaffold` copies it to the courses with `course_map: true`.

   The page is ordinary text, written by _tools/course_map.py. This script reads it (the classes .map-unit, .map-lesson,
   .map-concept and .map-exercise), draws the map over it and leaves the text as it was. With `?texto` (or `?text`) in
   the address, or if anything here fails, the text is what the student sees.

   Four views, by the address's #: the course, a unit (#u05_identidades), a lesson (#L25), and a concept or an exercise in
   the middle (#C25_1, #L25-ex3), with what it needs above and what it serves for below. `#L25/C25_1` selects a concept.
   Formulas are set only when they come on the screen: all of them at once take 3 s more on a phone (the plan, piece 1).
   The student's marks stay in this browser (localStorage). */
(function () {
'use strict';
const root = document.documentElement, EN = (root.lang || '').slice(0, 2) === 'en', main = document.querySelector('main') || document.body;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const W = EN ? {
  map: 'Course map', leave: 'Exit', leaveTo: 'Back to the course site', asText: 'View as text', asMap: 'View the map', course: 'Course', unit: 'Unit', back: 'Back to', and: 'and',
  search: 'Search', stuck: 'Stuck on an exercise', route: 'My route', close: 'Close', details: 'Details',
  yes: 'I know this', no: 'I have doubts', doubts: n => plural(n, 'doubt', 'doubts'), lessons: n => plural(n, 'lesson', 'lessons'), concepts: n => plural(n, 'concept', 'concepts'),
  exercise: 'exercise', Exercise: 'Exercise', uses: 'uses', usesUnits: (n, l) => `Uses ${n === 1 ? 'Unit' : 'Units'} ${l}`,
  tapUnit: 'Tap a unit. Each arrow goes to a unit that uses what comes before.', tapLesson: 'Tap a lesson to see its concepts.', tapConcept: 'Each arrow goes from a concept to one that uses it.',
  needsNone: 'It needs nothing earlier in the course', explains: 'only for the explanation', needs: c => c ? 'To understand this you need' : 'For this exercise you need', explainsUses: 'The explanation uses',
  serves: 'It helps you later with', more: n => `See ${n} more`, showMore: 'See more', showLess: 'See less', read: 'Read', practise: 'Practice', see: 'See what it needs',
  wait: 'Tap a concept to see what it says, where to read it and which exercises practice it.',
  help: 'Tap each concept above and mark whether you know it. A doubt shows what that concept needs.', open: 'Open it in the lesson',
  find: 'Find a concept', word: 'Words of the concept', none: 'No concept has those words. Try with only one.', which: 'Which exercise did you get stuck on?', lesson: 'Lesson', concept: 'Concept',
  routeTitle: 'My review route', order: 'Order of the route', byTopic: 'By topic', byLesson: 'By lesson', rule: 'What another concept needs always comes first.', ruleTopic: ' You finish one topic and go on to the next.', ruleLesson: ' You follow the order of the course.',
  toReach: 'To reach ', moreConcepts: n => `${n} more concepts`, loose: n => n > 1 ? 'Separate doubts' : 'A separate doubt', checkFirst: 'Before this, also check: ',
  why: (n, l) => `You need it for ${n === 1 ? 'step' : 'steps'} ${l}`, thenTry: 'Then try', onMap: 'See it on the map', clear: 'Erase all my marks',
  empty: '<p>When you mark a concept with “I have doubts”, it appears here: what to read and which exercise to try, in order.</p><p class="soft">The map does not know what you know. If you are not sure what to mark, try the concept’s exercise. Your marks stay in this browser.</p>'
} : {
  map: 'Mapa del curso', leave: 'Salir', leaveTo: 'Volver al sitio del curso', asText: 'Ver como texto', asMap: 'Ver el mapa', course: 'Curso', unit: 'Unidad', back: 'Volver a', and: 'y',
  search: 'Buscar', stuck: 'No me salió un ejercicio', route: 'Mi ruta', close: 'Cerrar', details: 'Detalles',
  yes: 'Lo domino', no: 'Tengo dudas', doubts: n => plural(n, 'duda', 'dudas'), lessons: n => plural(n, 'lección', 'lecciones'), concepts: n => plural(n, 'concepto', 'conceptos'),
  exercise: 'ejercicio', Exercise: 'Ejercicio', uses: 'usa', usesUnits: (n, l) => `Usa ${n === 1 ? 'la Unidad' : 'las Unidades'} ${l}`,
  tapUnit: 'Toca una unidad. Cada flecha va a la unidad que usa lo anterior.', tapLesson: 'Toca una lección para ver sus conceptos.', tapConcept: 'Cada flecha va de un concepto a otro que lo usa.',
  needsNone: 'No necesita nada anterior del curso', explains: 'solo para la explicación', needs: c => c ? 'Para entender esto necesitas' : 'Para este ejercicio necesitas', explainsUses: 'La explicación usa',
  serves: 'Te sirve después para', more: n => `Ver ${n} más`, showMore: 'Ver más', showLess: 'Ver menos', read: 'Lee', practise: 'Practica', see: 'Ver lo que necesita',
  wait: 'Toca un concepto para ver qué dice, dónde leerlo y con qué ejercicios practicarlo.',
  help: 'Toca cada concepto de arriba y marca si lo dominas. Una duda muestra lo que ese concepto necesita.', open: 'Abrirlo en la lección',
  find: 'Buscar un concepto', word: 'Palabras del concepto', none: 'Ningún concepto tiene esas palabras. Prueba con una sola.', which: '¿Qué ejercicio no te salió?', lesson: 'Lección', concept: 'Concepto',
  routeTitle: 'Mi ruta de repaso', order: 'Orden de la ruta', byTopic: 'Por tema', byLesson: 'Por lección', rule: 'Lo que otro concepto necesita siempre va antes.', ruleTopic: ' Terminas un tema y pasas al otro.', ruleLesson: ' Sigues el orden del curso.',
  toReach: 'Para llegar a ', moreConcepts: n => `${n} conceptos más`, loose: n => n > 1 ? 'Dudas sueltas' : 'Una duda suelta', checkFirst: 'Antes, comprueba también: ',
  why: (n, l) => `Lo necesitas para ${n === 1 ? 'el paso' : 'los pasos'} ${l}`, thenTry: 'Después intenta', onMap: 'Verlo en el mapa', clear: 'Borrar todas mis marcas',
  empty: '<p>Cuando marques un concepto con “Tengo dudas”, aparece aquí: qué leer y qué ejercicio intentar, en orden.</p><p class="soft">El mapa no sabe qué dominas. Si no sabes qué marcar, intenta el ejercicio del concepto. Las marcas se quedan en este navegador.</p>'
};

const here = location.pathname.replace(/^.*\//, '') || './';
if (/[?&]texto?\b/.test(location.search)) {          // the text, as the page has it, and the way back
  root.classList.remove('with-map');
  const p = document.createElement('p'), a = document.createElement('a');
  a.href = here; a.textContent = W.asMap; p.append(a);
  const title = main.querySelector('#title-block-header'); if (title) title.after(p); else main.prepend(p);
  return;
}
try { start(); } catch (e) { root.classList.remove('with-map'); const m = document.getElementById('mapa'); if (m) m.remove(); throw e; }

function start() {
/* ---------------------------------------------------------------- the page's text, read */
const el = (e, s) => e.querySelector(s), links = e => e ? [...e.closest('li').querySelectorAll('a[href]')] : [], target = a => decodeURIComponent(a.getAttribute('href').split('#')[1] || '');
const html = e => { const k = e.cloneNode(true); k.querySelectorAll('.anchorjs-link').forEach(x => x.remove()); return k.innerHTML.trim(); };
const plain = e => html(e).replace(/<[^>]+>/g, '').replace(/\\operatorname\{(\w+)\}/g, '$1').replace(/[\\${}]/g, '');
main.querySelectorAll('.math').forEach(m => m.classList.replace('math', 'map-tex'));       // before KaTeX sets them all
const units = [], lessons = [], order = [], C = {}, E = {};
main.querySelectorAll('section.map-unit, section.map-lesson, .map-concept, .map-exercise').forEach(e => {
  if (e.matches('.map-unit')) { const m = el(e, 'h2').textContent.trim().match(/^\S+ (\w+): (.*)$/s); units.push({ id: e.id, r: m[1], t: m[2] }); }
  else if (e.matches('.map-lesson')) lessons.push({ L: e.id, title: el(e, 'h3').textContent.trim().replace(/^L\d+ · /, ''), unit: units.at(-1).id });
  else if (e.matches('.map-concept')) {
    const h = el(e, 'h4'), ids = c => links(el(e, '.' + c)).map(target), read = links(el(e, '.map-read'))[0];
    order.push(e.id);
    C[e.id] = { L: lessons.at(-1).L, name: html(h), plain: plain(h), text: html(el(e, 'p')), req: ids('map-needs'), weak: ids('map-weak'),
      sec: read ? { t: html(read), u: read.href } : null, ex: links(el(e, '.map-practise')).map(a => a.dataset.ex) };
  } else {
    const t = el(e, '.map-title'), a = [...e.querySelectorAll('a[href]')].filter(x => !t.contains(x));
    E[e.id] = { L: lessons.at(-1).L, n: +e.id.split('-ex')[1], v: e.dataset.level, t: html(t).replace(/\.$/, ''), u: a[0].href, needs: a.slice(1).map(target) };
  }
});
if (!order.length) throw new Error('course-map: the page has no concepts');

const host = document.createElement('div'); host.id = 'mapa';
host.innerHTML = `<div class="bar"><div class="where" id="map-where"></div><a class="leave" href="index.html" title="${W.leaveTo}" aria-label="${W.leave}: ${W.leaveTo}">${W.leave}</a>
  <div class="tools"><button id="map-search">${W.search}</button><button id="map-stuck">${W.stuck}</button><button id="map-route">${W.route}</button></div></div>
  <div id="map-scroll"><div id="map" role="main"></div></div><div id="map-panel" role="complementary" hidden aria-label="${W.details}"></div>
  <dialog id="map-dialog" aria-labelledby="map-dt"><div class="dh"><h2 id="map-dt"></h2><button id="map-dx">${W.close}</button></div><div class="db" id="map-db"></div></dialog>`;
document.body.append(host); root.classList.add('with-map');

const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
const memo = {};
function tex(e) { if (window.katex) e.querySelectorAll('.map-tex:not(.set)').forEach(m => { const t = m.textContent; m.innerHTML = memo[t] ??= window.katex.renderToString(t, { throwOnError: false }); m.classList.add('set'); }); }

const KEY = 'mapa:' + location.pathname.replace(/\.html$/, ''), stored = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* no storage here: the marks last while the page is open */ } return null; };
const pos = Object.fromEntries(order.map((i, k) => [i, k])), byPos = (a, b) => pos[a] - pos[b];
const LS = Object.fromEntries(lessons.map(l => [l.L, l])), US = Object.fromEntries(units.map((u, k) => [u.id, { ...u, k }]));
const HUE = ['#1b66bd', '#7546b8', '#0a6c7f', '#a92f74', '#4a5568', '#6d5600'];
const hueOf = u => `--u:${HUE[US[u].k % HUE.length]}`, hue = L => hueOf(LS[L].unit);
const opens = {}; for (const i of order) for (const r of C[i].req) (opens[r] ??= []).push(i);
const inL = Object.fromEntries(lessons.map(l => [l.L, order.filter(i => C[i].L === l.L)]));
let marks = {}; try { marks = JSON.parse(stored(KEY)) || {}; } catch (e) { /* not ours */ }
for (const i of Object.keys(marks)) if (!C[i]) delete marks[i];                            // a concept the course no longer has
const save = () => stored(KEY, JSON.stringify(marks));
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ` ${W.and} ` + a[a.length - 1] : a[0];
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const state = i => marks[i] === 1 ? 'ok' : marks[i] === -1 ? 'doubt' : '';
const mark = i => marks[i] ? `<span class="mk">${marks[i] === 1 ? '✓ ' + W.yes : '? ' + W.no}</span>` : '';
const doubtsIn = ids => { const n = ids.filter(i => marks[i] === -1).length; return n ? `<span class="mk no">? ${W.doubts(n)}</span>` : ''; };
const link = (u, h) => `<a href="${u}" target="_blank" rel="noopener">${h}</a>`;
const exName = k => `${E[k].L}, ${W.exercise} ${E[k].n} (${E[k].v})`;
let view = { t: 'course' }, sel = null, all = false, shut = false, lines = [];

/* ---------------------------------------------------------------- the layout */
/* Layers: each node goes below everything it needs; a line that another path already says is left out */
function layers(ids, need) {
  const set = new Set(ids), up = {}, d = {}, anc = {};
  for (const i of ids) up[i] = [...new Set(need(i))].filter(r => set.has(r) && r !== i);
  const A = i => anc[i] ??= new Set(up[i].flatMap(r => [r, ...A(r)])), P = i => d[i] ??= up[i].length ? 1 + Math.max(...up[i].map(P)) : 0;
  const rows = []; ids.forEach(i => (rows[P(i)] ??= []).push(i));
  return { rows, edges: ids.flatMap(i => up[i].filter(r => !up[i].some(o => o !== r && A(o).has(r))).map(r => [r, i])) };
}
const cols = () => { const w = $('#map-scroll').clientWidth; return w < 560 ? 2 : w < 820 ? 3 : 4; };
/* Each row ordered by its parents' place, then cut to the screen's width */
function place(rows, edges, n) {
  const x = {};
  rows.forEach(r => {
    const mean = i => { const p = edges.filter(e => e[1] === i && e[0] in x).map(e => x[e[0]]); return p.length ? p.reduce((a, b) => a + b) / p.length : .5; };
    const key = Object.fromEntries(r.map(i => [i, mean(i)])); r.sort((a, b) => key[a] - key[b]); r.forEach((i, k) => x[i] = (k + .5) / r.length);
  });
  return rows.flatMap(r => { const q = Math.ceil(r.length / n), s = Math.ceil(r.length / q); return Array.from({ length: q }, (_, k) => r.slice(k * s, k * s + s)).filter(a => a.length); });
}
const vt = i => `view-transition-name:n-${i.replace(/\W/g, '-')}`;
const node = (i, o = {}) => `<button class="n ${state(i)} ${o.weak ? 'weak' : ''} ${o.hub ? 'hub' : ''}" data-id="${i}" style="${hue(C[i].L)};${vt(i)}">${o.bare ? '' : `<span class="tag">${C[i].L}</span>`}<span>${C[i].name}</span>${o.note ? `<span class="note">${o.note}</span>` : ''}${mark(i)}</button>`;
const big = (id, style, tag, title, note, doubts) => `<button class="n big" data-to="${id}" data-id="${id}" style="${style};${vt(id)}"><span class="tag">${tag}</span><span>${title}</span><span class="note">${note}</span>${doubts}</button>`;
const grid = (rows, f) => rows.map(r => `<div class="r">${r.map(f).join('')}</div>`).join('');

/* ---------------------------------------------------------------- the four views */
function course() {
  const g = layers(units.map(u => u.id), id => order.filter(i => LS[C[i].L].unit === id).flatMap(i => C[i].req.map(r => LS[C[r].L].unit))); lines = g.edges;
  head(null, W.map, document.querySelector('meta[name=description]')?.content || '');
  return `<p class="cap">${W.tapUnit}</p><div class="rows">` + grid(place(g.rows, g.edges, 2), id => {
    const ls = lessons.filter(l => l.unit === id);
    return big(id, hueOf(id), `${W.unit} ${US[id].r}`, US[id].t, W.lessons(ls.length), doubtsIn(ls.flatMap(l => inL[l.L])));
  }) + `</div><p class="foot"><a href="?${EN ? 'text' : 'texto'}">${W.asText}</a></p>`;
}
function unit(id) {
  const ls = lessons.filter(l => l.unit === id).map(l => l.L), out = L => [...new Set(inL[L].flatMap(i => C[i].req.map(r => LS[C[r].L].unit)))].filter(u => u !== id).sort((a, b) => US[a].k - US[b].k).map(u => US[u].r);
  const g = layers(ls, L => inL[L].flatMap(i => C[i].req.map(r => C[r].L))); lines = g.edges;
  head('', `${W.unit} ${US[id].r}`, US[id].t);
  return `<p class="cap">${W.tapLesson}</p><div class="rows">` + grid(place(g.rows, g.edges, 2), L => { const o = out(L);
    return big(L, hue(L), L, LS[L].title, W.concepts(inL[L].length) + (o.length ? `. ${W.usesUnits(o.length, list(o))}` : ''), doubtsIn(inL[L])); }) + '</div>';
}
function lesson(L) {
  const g = layers(inL[L], i => C[i].req); lines = g.edges;
  const from = i => { const s = [...new Set(C[i].req.map(r => C[r].L))].filter(x => x !== L).sort(); return s.length ? `${W.uses} ${s.join(', ')}` : ''; };
  const k = lessons.findIndex(l => l.L === L), step = (l, a) => l ? `<button data-to="${l.L}">${a(`${l.L} ${l.title}`)}</button>` : '';
  head(LS[L].unit, L, LS[L].title);
  return `<p class="cap">${W.tapConcept}</p><div class="rows">` + grid(place(g.rows, g.edges, cols()), i => node(i, { note: from(i), bare: 1 })) +
    `</div><div class="step">${step(lessons[k - 1], t => '← ' + t)}${step(lessons[k + 1], t => t + ' →')}</div>`;
}
/* A concept or an exercise in the middle; a doubt brings out what it needs */
function around(c) {
  const isC = !!C[c], up = isC ? C[c].req : E[c].needs, weak = isC ? C[c].weak : [], need = i => i === c ? up : C[i].req;
  const shown = new Set([c]), add = i => need(i).forEach(r => { if (!shown.has(r)) { shown.add(r); if (marks[r] === -1) add(r); } }); add(c);
  const ids = [...shown].sort((a, b) => (a === c) - (b === c) || byPos(a, b)), g = layers(ids, i => i === c || marks[i] === -1 ? need(i) : need(i).filter(r => shown.has(r)));
  const top = g.rows.map(r => r.filter(i => i !== c)).filter(r => r.length), last = weak.filter(w => !shown.has(w));
  const out = isC ? (opens[c] || []).slice().sort(byPos) : [], few = all ? out : out.slice(0, 6), n = cols(), ups = top.length || last.length;
  lines = [...g.edges, ...last.map(w => [w, c, 'weak']), ...few.map(o => [c, o])];
  head(isC ? C[c].L : E[c].L, isC ? C[c].name : `${E[c].L}, ${W.exercise} ${E[c].n}`, isC ? '' : E[c].t);
  const hub = isC ? node(c, { hub: 1 }) : `<button class="n hub" data-id="${c}" style="${hue(E[c].L)};${vt(c)}"><span class="tag">${W.Exercise} ${E[c].n}</span><span>${E[c].t}</span></button>`;
  return (ups ? '' : `<p class="cap">${W.needsNone}</p>`) + '<div class="rows">' + grid(place(top, g.edges, n), i => node(i)) +
    (last.length ? grid(place([last], [], n), i => node(i, { weak: 1, note: W.explains })) : '') +
    (ups ? `<p class="cap mid above"><span>${top.length ? W.needs(isC) : W.explainsUses}</span></p>` : '') + `<div class="r">${hub}</div>` +
    (few.length ? `<p class="cap mid below"><span>${W.serves}</span></p>` + grid(place([few.slice()], [], n), i => node(i)) : '') + '</div>' +
    (out.length > few.length ? `<button class="more" id="map-more">${W.more(out.length - few.length)}</button>` : '');
}
function head(up, title, sub) {
  const t = up === '' ? W.course : up && US[up] ? `${W.unit} ${US[up].r}` : up;
  $('#map-where').innerHTML = (up == null ? '' : `<button class="up" data-to="${up}" aria-label="${W.back} ${t}">‹ ${t}</button>`) + `<div><h1>${title}</h1>${sub ? `<div class="soft">${sub}</div>` : ''}</div>`;
}

/* ---------------------------------------------------------------- the lines */
/* Down from a node, across in the gap between rows, down the channel that crosses the fewest nodes */
function draw() {
  const map = $('#map'), b = map.getBoundingClientRect(), R = {};
  $$('#map [data-id]').forEach(n => { const r = n.getBoundingClientRect(); R[n.dataset.id] = { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top, x: (r.left + r.right) / 2 - b.left, row: n.parentNode.getBoundingClientRect() }; });
  const box = Object.values(R), gaps = [6, b.width - 6];
  $$('#map .r').forEach(r => { const k = [...r.children].map(n => R[n.dataset.id]); for (let j = 1; j < k.length; j++) gaps.push((k[j - 1].r + k[j].l) / 2); });
  const label = k => { const e = $('#map .cap.' + k); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top - b.top, b: r.bottom - b.top }; }, over = label('above'), under = label('below');
  const focus = sel || (view.t === 'around' ? view.id : null), kind = e => focus && e[1] === focus ? 'in' : focus && e[0] === focus ? 'out' : '';
  const path = (p, q, end) => {
    const y1 = p.b, y2 = q.t - end, a = p.row.bottom - b.top + 19, z = q.row.top - b.top - 25;
    if (z - a < 8) { const h = Math.max(16, (y2 - y1) / 2); return `M${p.x},${y1}C${p.x},${y1 + h} ${q.x},${y2 - h} ${q.x},${y2}`; }
    const hits = x => box.filter(o => o.x + o.t !== p.x + p.t && o.x + o.b !== q.x + q.b && o.t < z && o.b > a && x > o.l - 3 && x < o.r + 3).length;
    const x = [p.x, q.x, ...gaps].map(v => [hits(v) * 1e4 + Math.abs(v - p.x) + Math.abs(v - q.x), v]).sort((m, k) => m[0] - k[0])[0][1];
    return `M${p.x},${y1}C${p.x},${a} ${x},${a - 14} ${x},${a + 8}L${x},${z - 8}C${x},${z + 14} ${q.x},${z} ${q.x},${y2}`;
  };
  /* the lines into the middle meet above its label; those out of it part below the other label */
  const line = e => { const p = R[e[0]], q = R[e[1]], end = kind(e) ? 13 : 10;
    if (over && e[1] === view.id) return path(p, { ...q, t: over.t, row: { top: over.t + b.top } }, 0) + `L${q.x},${q.t - end}`;
    if (under && e[0] === view.id) return `M${p.x},${p.b}L${p.x},${under.b}` + path({ ...p, b: under.b, row: { bottom: under.b + b.top - 14 } }, q, end);
    return path(p, q, end); };
  const rank = e => (kind(e) ? 2 : 0) + (e[2] ? 0 : 1);          // drawn last, so on top: coloured, then solid
  const arrow = k => `<marker id="map-${k}" viewBox="0 0 12 10" markerWidth="${k === 'line' ? 12 : 15}" markerHeight="${k === 'line' ? 10 : 12}" refX="2" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0L12,5L0,10z"/></marker>`;
  const old = $('#map svg'); if (old) old.remove();
  map.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true"><defs>${['line', 'in', 'out'].map(arrow).join('')}</defs>${lines.filter(e => R[e[0]] && R[e[1]]).sort((m, k) => rank(m) - rank(k))
    .map(e => `<path data-a="${e[0]}" data-z="${e[1]}" class="e ${e[2] || ''} ${kind(e)}" d="${line(e)}"/>`).join('')}</svg>`);
  $$('#map .n').forEach(n => { const i = n.dataset.id; n.classList.toggle('sel', i === sel); n.classList.toggle('near', lines.some(e => (e[0] === sel && e[1] === i) || (e[1] === sel && e[0] === i))); });
  map.classList.toggle('picked', !!sel && sel !== view.id);
}

/* ---------------------------------------------------------------- the panel: a sheet below the map, or a column beside it */
function panel() {
  const P = $('#map-panel'), i = sel || view.id, c = C[i], e = E[i], wait = view.t === 'lesson' && !sel && innerWidth >= 700;
  P.hidden = !c && !e && !wait; if (P.hidden) return;
  if (wait) { P.innerHTML = `<div class="body wait"><p class="soft">${W.wait}</p></div>`; return; }
  P.classList.toggle('shut', shut);
  const grip = h => `<button class="grip" id="map-grip" aria-expanded="${!shut}"><h2>${h}</h2><i>${shut ? W.showMore : W.showLess}</i></button>`, row = (u, k, t) => `<li>${link(u, `<b>${k}</b><span>${t}</span>`)}</li>`;
  P.innerHTML = c ? grip(c.name) + `<div class="body"><p class="soft">${c.L} ${LS[c.L].title}</p><p>${c.text}</p><ul class="links">${c.sec ? row(c.sec.u, W.read, `${c.L}, “${c.sec.t}”`) : ''}${c.ex.filter(k => k !== view.id).slice(0, 2).map(k => row(E[k].u, W.practise, exName(k))).join('')}</ul></div>
    <div class="say"><button class="y" data-v="1" aria-pressed="${marks[i] === 1}">${W.yes}</button><button class="d" data-v="-1" aria-pressed="${marks[i] === -1}">${W.no}</button>${i !== view.id ? `<button class="go" data-to="${i}">${W.see}</button>` : ''}</div>`
    : grip(`${e.L}, ${W.exercise} ${e.n}`) + `<div class="body"><p>${e.t} <span class="soft">(${e.v})</span></p><p>${W.help}</p><ul class="links">${row(e.u, W.Exercise, W.open)}</ul></div>`;
  tex(P); P.querySelector('.body').scrollTop = 0;
}

/* ---------------------------------------------------------------- render, keeping a node where it was on the screen */
function render(anchor) {
  const at = anchor && $(`#map [data-id="${anchor}"]`), y = at && at.getBoundingClientRect().top, sc = $('#map-scroll');
  $('#map').innerHTML = view.t === 'course' ? course() : view.t === 'unit' ? unit(view.id) : view.t === 'lesson' ? lesson(view.id) : around(view.id);
  tex($('#map')); tex($('#map-where')); panel(); draw();
  const now = anchor && $(`#map [data-id="${anchor}"]`);
  if (now && y != null) sc.scrollTop += now.getBoundingClientRect().top - y; else if (view.t === 'around') show(view.id, true); else sc.scrollTop = 0;
  const n = Object.values(marks).filter(v => v === -1).length; $('#map-route').textContent = n ? `${W.route} (${n})` : W.route; $('#map-route').classList.toggle('has', !!n);
}
function show(i, mid) {
  const n = $(`#map [data-id="${i}"]`), s = $('#map-scroll'); if (!n) return; const r = n.getBoundingClientRect(), b = s.getBoundingClientRect();
  if (mid) s.scrollTop += r.top + r.height / 2 - b.top - b.height * .55; else if (r.top < b.top + 8) s.scrollTop += r.top - b.top - 40; else if (r.bottom > b.bottom - 8) s.scrollTop += r.bottom - b.bottom + 40;
}
function route(still, at) {            // `at`: a view asked for by the checks, without touching the address
  const [h, s] = (at ?? decodeURIComponent(location.hash.slice(1))).split('/');
  view = US[h] ? { t: 'unit', id: h } : C[h] || E[h] ? { t: 'around', id: h } : LS[h] ? { t: 'lesson', id: h } : { t: 'course' };
  sel = C[s] ? s : null; all = false; if (view.t === 'around' && !sel) shut = innerWidth < 700;
  const go = () => { render(); if (sel) show(sel); };
  if (still === true || !document.startViewTransition) return go();
  const t = document.startViewTransition(go); for (const p of [t.ready, t.finished]) p.catch(() => {});       // skipped by the next one
}
function pick(i) {
  sel = i === view.id ? null : i; if (view.t === 'lesson') shut = false;
  try { history.replaceState(null, '', '#' + view.id + (sel ? '/' + sel : '')); } catch (e) { /* inside another page the address cannot change */ }
  panel(); draw(); show(i);
}

/* ---------------------------------------------------------------- the dialogs */
const dlg = $('#map-dialog');
function ask(t, h) { $('#map-dt').textContent = t; $('#map-db').innerHTML = h; tex($('#map-db')); if (!dlg.open) dlg.showModal(); $('#map-db').scrollTop = 0; }
const hit = i => `<li><button class="hit" data-to="${i}" style="${hue(C[i].L)}"><span class="tag">${C[i].L}</span><span>${C[i].name}</span></button></li>`;
function search() {
  ask(W.find, `<input id="map-q" type="search" autocomplete="off" aria-label="${W.concept}" placeholder="${W.word}"><ul id="map-hits"></ul>`); $('#map-q').focus();
  $('#map-q').oninput = e => {
    const w = fold(e.target.value).trim().split(/\s+/).filter(Boolean), r = w.length ? order.filter(i => w.every(x => fold(C[i].L + ' ' + C[i].plain).includes(x))) : [];
    $('#map-hits').innerHTML = r.slice(0, 40).map(hit).join('') || (w.length ? `<li class="soft">${W.none}</li>` : ''); tex($('#map-hits'));
  };
}
function exercises(L) {
  ask(W.which, `<select id="map-el" aria-label="${W.lesson}">${lessons.map(l => `<option value="${l.L}" ${l.L === L ? 'selected' : ''}>${l.L} ${l.title}</option>`).join('')}</select><div class="nums">${Object.keys(E).filter(k => E[k].L === L).map(k => `<button data-to="${k}">${E[k].n}<small>${E[k].v}</small></button>`).join('')}</div>`);
  $('#map-el').onchange = e => exercises(e.target.value);
}

/* "Mi ruta". Both orders put a concept after everything it needs; by topic also keeps connected doubts together */
const ancMemo = {}, anc = i => ancMemo[i] ??= new Set(C[i].req.flatMap(r => [r, ...anc(r)]));
let sorted = stored(KEY + ':orden') === 'leccion' ? 'leccion' : 'tema';
function plan(mode) {
  const d = order.filter(i => marks[i] === -1), g = Object.fromEntries(d.map(i => [i, i])), f = i => g[i] === i ? i : f(g[i]);
  d.forEach(b => d.forEach(a => { if (anc(b).has(a)) g[f(a)] = f(b); }));
  const by = {}; d.forEach(i => (by[f(i)] ??= []).push(i));
  const sets = Object.values(by).sort((a, b) => pos[a[0]] - pos[b[0]]), joined = sets.filter(x => x.length > 1), alone = sets.filter(x => x.length === 1).flat();
  const groups = mode === 'leccion' ? [d] : [...joined, alone].filter(x => x.length), flat = groups.flat(), n = Object.fromEntries(flat.map((i, k) => [i, k + 1]));
  const near = (i, j) => anc(j).has(i) && !d.some(k => anc(j).has(k) && anc(k).has(i));          // no other doubt in between
  return { groups, flat, n, usedBy: i => flat.filter(j => near(i, j)).map(j => n[j]),
    gaps: j => C[j].req.filter(b => !marks[b] && d.some(i => anc(b).has(i))) };                   // unmarked, between a doubt and this one
}
function way() {
  const t = plan('tema'), l = plan('leccion'), differ = t.flat.join() !== l.flat.join(), P = sorted === 'leccion' || !differ ? l : t, byTopic = P === t;
  const title = g => { const ends = g.filter(i => !g.some(j => anc(j).has(i))).map(i => `“${C[i].name}”`); return W.toReach + list(ends.length > 2 ? [ends[0], W.moreConcepts(ends.length - 1)] : ends); };
  const joined = g => g.some(i => g.some(j => anc(j).has(i)));
  const step = i => { const u = P.usedBy(i), q = P.gaps(i), x = C[i].ex.find(k => k !== view.id);
    return `<li value="${P.n[i]}" data-step="${i}">${q.length ? `<div class="gap">${W.checkFirst}${list(q.map(b => `<button class="plain in" data-gap="${b}" data-to="${b}">${C[b].name}</button>`))}</div>` : ''}<strong>${C[i].name}</strong>` +
      (u.length ? `<div class="why">${W.why(u.length, list(u))}</div>` : '') + (C[i].sec ? `<div>${W.read} ${link(C[i].sec.u, `${C[i].L}, “${C[i].sec.t}”`)}</div>` : '') +
      (x ? `<div>${W.thenTry} ${link(E[x].u, exName(x))}</div>` : '') + `<button class="plain" data-to="${i}">${W.onMap}</button></li>`; };
  const choice = (o, on, w) => `<button data-orden="${o}" aria-pressed="${on}">${w}</button>`;
  ask(W.routeTitle, P.flat.length ? (differ ? `<div class="seg" role="group" aria-label="${W.order}">${choice('tema', byTopic, W.byTopic)}${choice('leccion', !byTopic, W.byLesson)}</div>` : '') +
    `<p class="soft">${W.rule}${differ ? (byTopic ? W.ruleTopic : W.ruleLesson) : ''}</p>` +
    P.groups.map(g => (byTopic && P.groups.length > 1 ? `<h3>${joined(g) ? title(g) : W.loose(g.length)}</h3>` : '') + `<ol class="way">${g.map(step).join('')}</ol>`).join('') + `<button class="plain" id="map-clear">${W.clear}</button>` : W.empty);
}

/* ---------------------------------------------------------------- what the student does */
$('#map-search').onclick = search; $('#map-route').onclick = way; $('#map-dx').onclick = () => dlg.close();
$('#map-stuck').onclick = () => exercises(view.t === 'lesson' ? view.id : (C[view.id] || E[view.id] || lessons[0]).L);
host.addEventListener('click', e => {
  const to = e.target.closest('[data-to]'), n = e.target.closest('#map .n'), v = e.target.closest('[data-v]');
  if (e.target === dlg) dlg.close();
  else if (to) { if (dlg.open) dlg.close(); const h = '#' + to.dataset.to; if (location.hash === h || h === '#' && !location.hash) route(); else location.hash = h; }
  else if (v) {
    const i = sel || view.id, x = +v.dataset.v; if (marks[i] === x) delete marks[i]; else marks[i] = x;
    save(); render(i); if (view.t === 'around' && marks[i] === -1) show(i);
    const b = $(`#map-panel [data-v="${x}"]`); if (b) b.focus({ preventScroll: true });
  }
  else if (e.target.dataset.orden) { sorted = e.target.dataset.orden; stored(KEY + ':orden', sorted); way(); $(`[data-orden="${sorted}"]`).focus(); }
  else if (n) pick(n.dataset.id);
  else if (e.target.closest('#map-grip')) { if (innerWidth < 700) { shut = !shut; panel(); draw(); } }
  else if (e.target.id === 'map-more') { const s = $('#map-scroll').scrollTop; all = true; render(view.id); $('#map-scroll').scrollTop = s; }
  else if (e.target.id === 'map-clear') { marks = {}; save(); dlg.close(); render(); }
});
addEventListener('hashchange', route);
let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => render(sel || view.id), 120); });
route(true);
if (document.fonts) { document.fonts.ready.then(draw); document.fonts.addEventListener?.('loadingdone', draw); }      // a font changes the nodes' sizes
/* for the checks (_tools/tests/test_course_map_page.py) */
window.courseMap = { units, lessons, order, C, E, opens, anc, plan, way, panel, route, lines: () => lines, unfold: () => { shut = false; }, mark: m => { marks = m; save(); }, sort: o => { sorted = o; } };
}
})();
