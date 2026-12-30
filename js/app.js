(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.append(e); return e; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t);
const key = (k, x) => { if (x <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (x < k[i][0]) return lerp(k[i-1][1], k[i][1], ease(seg(x, k[i-1][0], k[i][0]))); return k[k.length-1][1]; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CARS = window.CARS, CAPS = window.CAPS, body = document.body;
const deck = $('#deck'), tour = $('#tour'), room = $('#room'), film = $('#film'), track = $('#track'), bay = $('#bay'), bar = $('#bar');
let W = innerWidth, H = innerHeight, tall = W < H, D = 800, active = 0, busy = false, queued = null, ready = false, hand = false; // hand: a phone or tablet, moved with fingers

const mouse = { x:0, y:0, sx:0, sy:0 };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

const lenis = calm ? null : new Lenis({ lerp:.11, wheelMultiplier:1 });
const goTo = (y, d = 1.6) => lenis ? lenis.scrollTo(y, { duration:d, force:true }) : scrollTo(0, y);

/* ---------- deck ---------- */
const slides = CARS.map((c, i) => {
  const s = el('div', 'slide ' + c.look, $('#slides'));
  for (const [k, v] of [['--tone', c.tone], ['--floor', c.floor], ['--c', c.c], ['--l1', c.letters[0]], ['--l2', c.letters[1]]]) s.style.setProperty(k, v);
  el('div', 'wall ' + c.wall, s); el('div', 'floor', s);
  for (const k of ['name', 'mirror']) {
    const b = el('div', 'big', el('div', k, s)); b.setAttribute('aria-hidden', 'true');
    for (const ch of c.big) el('span', '', b).textContent = ch === ' ' ? '\u00a0' : ch;
  }
  el('div', 'badge', s).textContent = c.brand;
  const car = el('div', 'car', s);
  for (const k of ['r', 's', 'c']) { const m = el('img', k, car); m.alt = k === 'c' ? c.name : ''; m.decoding = 'async'; m.dataset.src = `img/${c.id}${k === 'c' ? '' : '-' + k}.webp`; }
  for (const [x, y] of c.lamps) { const l = el('i', 'lamp', car); l.style.left = x * 100 + '%'; l.style.top = y * 100 + '%'; }
  gsap.set($('.badge', s), { xPercent:-50, x:0 }); gsap.set(car, { xPercent:-50, x:0 }); gsap.set($('.name .big', s), { xPercent:-50, x:0 });
  gsap.set($('.mirror .big', s), { xPercent:-50, x:0, scaleY:-1 });
  return s;
});
const load = i => Promise.all($$('img[data-src]', slides[i]).map(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); return m.decode().catch(() => {}); }));

const GATE = [[22,22],[22,74],[66,22],[66,74],[110,22],[110,74],[154,74]];
const gearBtns = CARS.map((c, i) => {
  const b = el('button', '', $('#gears')); b.type = 'button'; b.textContent = c.gear; b.setAttribute('aria-label', `Gear ${c.gear}, ${c.name}`);
  b.style.left = `calc(${GATE[i][0] / 1.76}% - 22px)`; b.style.top = `calc(${GATE[i][1] / .96}% - 23px)`;
  b.onclick = () => go(i); return b;
});
const h1 = $('#info h1'), line = $('.line'), stats = $('#stats');
const setInfo = i => {
  const c = CARS[i], tl = gsap.timeline();
  const fill = () => {
    h1.textContent = c.name; line.textContent = c.line; stats.replaceChildren();
    c.stats.forEach(([v, u, k]) => { const d = el('div', '', stats); el('dt', '', d).textContent = k; const dd = el('dd', '', d), n = el('span', '', dd); el('small', '', dd).textContent = u;
      const dec = v.includes('.') ? 1 : 0, o = { v:0 }; n.textContent = v;
      if (!calm) gsap.to(o, { v:+v, duration:1.1, ease:'power3.out', onUpdate:() => n.textContent = o.v.toFixed(dec) }); });
  };
  if (calm) return fill();
  tl.to([h1, line, stats], { y:-10, opacity:0, duration:.22, stagger:.03 }).add(fill).fromTo([h1, line, stats], { y:16, opacity:0 }, { y:0, opacity:1, duration:.5, stagger:.06, ease:'power3.out' });
};
const setInk = i => deck.style.setProperty('--ink', CARS[i].look === 'dark' ? '#fff' : '#17181b');
const knob = i => {
  const [x, y] = GATE[i], k = $('#knob');
  gearBtns.forEach((b, j) => b.setAttribute('aria-current', j === i));
  gsap.killTweensOf(k);
  if (calm) return gsap.set(k, { attr:{ cx:x, cy:y } });
  gsap.timeline().to(k, { attr:{ cy:48 }, duration:.16, ease:'power2.in' }).to(k, { attr:{ cx:x }, duration:.2 }).to(k, { attr:{ cy:y }, duration:.22, ease:'back.out(2.2)' });
};
const arrive = (s, at, tl) => {
  const L = $$('.name span', s), M = $$('.mirror span', s);
  tl.fromTo(L, { yPercent:190 }, { yPercent:0, duration:.95, stagger:.05, ease:'back.out(1.15)' }, at + .42)
    .fromTo(M, { yPercent:190 }, { yPercent:0, duration:.95, stagger:.05, ease:'back.out(1.15)' }, at + .42)
    .fromTo($('.badge', s), { y:-140, opacity:0 }, { y:0, opacity:1, duration:.7, ease:'back.out(1.5)' }, at + .8)
    .fromTo($$('.lamp', s), { opacity:0 }, { keyframes:{ opacity:[0, .9, .15, .8, .4, CARS[slides.indexOf(s)].look === 'dark' ? 1 : .75] }, duration:.55 }, at + .95);
};
async function go(i, dir) {
  i = (i + 7) % 7;
  if (!ready || i === active && !busy) return;
  if (busy) { queued = i; return; }
  dir = dir || (i > active ? 1 : -1); busy = true; queued = null;
  const a = slides[active], b = slides[i]; await load(i);
  knob(i); setInfo(i); whoosh();
  gsap.delayedCall(calm ? 0 : .45, () => { setInk(i); active = i; tint(); });
  const done = () => { gsap.set(a, { visibility:'hidden', xPercent:0 }); gsap.set($('.car', a), { x:0, skewX:0 }); active = i; busy = false; load((i + 1) % 7); load((i + 6) % 7); if (queued !== null && queued !== i) go(queued); };
  gsap.set(b, { visibility:'visible', zIndex:2 }); gsap.set(a, { zIndex:1 });
  if (calm) return gsap.fromTo(b, { opacity:0 }, { opacity:1, duration:.25, onComplete:done });
  const tl = gsap.timeline({ onComplete:done }), ca = $('.car', a), cb = $('.car', b), q = 'power3.inOut';
  // cars always drive nose first: forward gears come in from the left, backwards ones reverse in from the right
  tl.fromTo(b, { xPercent:-100 * dir }, { xPercent:0, duration:1.1, ease:q }, 0)
    .to(a, { xPercent:100 * dir, duration:1.1, ease:q }, 0)
    .fromTo($('.wall', b), { x:W * .22 * dir }, { x:0, duration:1.1, ease:q }, 0)
    .to(ca, { x:W * .5 * dir, skewX:-5 * dir, duration:.95, ease:'power2.in' }, 0)
    .fromTo(cb, { x:-W * .42 * dir, skewX:-6 * dir }, { x:0, duration:1.35, ease:'power3.out' }, .25)
    .to(cb, { skewX:0, duration:.7, ease:'power2.out' }, .8)
    .fromTo($$('img.c,.lamp', cb), { rotation:0 }, { keyframes:{ rotation:[0, .75 * dir, -.18 * dir, 0] }, transformOrigin:'50% 80%', duration:.95, ease:'sine.inOut' }, .95);
  arrive(b, .3, tl);
}
$('.arrow.next').onclick = () => go(active + 1, 1);
$('.arrow.prev').onclick = () => go(active - 1, -1);
let down = null;
deck.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
addEventListener('pointerup', e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && pos < D * .3) go(active + (dx > 0 ? 1 : -1), dx > 0 ? 1 : -1); });

const fitNames = () => slides.forEach(s => {
  const c = $('.car', s), nh = $('.name', s).offsetHeight, top = c.offsetTop, big = $('.name .big', s), mir = $('.mirror .big', s);
  const maxW = W * (tall ? .93 : .84); let fs = tall ? H * .2 : H * .37;
  const wide = n => { big.style.fontStretch = n + '%'; return big.offsetWidth; };
  big.style.fontSize = fs + 'px';
  const w1 = wide(62), w2 = wide(125); let st = 62 + 63 * clamp((maxW - w1) / (w2 - w1));
  const w = wide(st); if (w > maxW) fs *= maxW / w;
  const base = Math.min(nh - fs * .06, Math.max(top + fs * .24, H * (tall ? .2 : .17) + fs * .75));
  for (const b of [big, mir]) { b.style.fontSize = fs + 'px'; b.style.fontStretch = st + '%'; }
  big.style.bottom = nh - base - fs * .1 + 'px'; mir.style.top = (nh - base) * .5 + 'px';
  $('.badge', s).style.top = Math.max(H * .085, base - fs * .72 - $('.badge', s).offsetHeight - H * .03) + 'px';
});

/* ---------- film ---------- */
const PARTS = [['a',0,384],['b',384,768],['c',768,1152],['d',1152,1564]], LAST = 1563;
const small = Math.min(W, H) < 640 || document.documentElement.classList.contains('tv') || navigator.connection?.saveData, still = $('#still'), wait = $('#wait');
const vids = PARTS.map(([n, s, e]) => { const v = document.createElement('video'); v.muted = v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; film.append(v); return { v, n, s, e, pct:0, ok:false }; });
let shown = null;
// phones get the first film ready and wait for the visitor to start the tour before fetching the rest: it saves their data
const touring = new Promise(ok => { const t = setInterval(() => { if (!small || pos > D * .4) { clearInterval(t); ok(); } }, 200); });
let fetching = false;
async function fetchFilm() {
  if (fetching) return; fetching = true;
  for (const p of vids) for (let tries = 0; tries < 3 && !p.ok; tries++) try {
    if (p !== vids[0]) await touring;
    p.off = 0;
    const r = await fetch(`media/${p.n}${window.tvRatio ? '-t' : small ? '-m' : ''}.mp4`); if (!r.ok) throw 0;
    const size = +r.headers.get('content-length') || 0, rd = r.body.getReader(), out = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); got += value.length; p.pct = size ? Math.min(99, got / size * 100 | 0) : 0; }
    p.v.src = URL.createObjectURL(new Blob(out, { type:'video/mp4' }));
    await new Promise((ok, no) => { p.v.onloadeddata = ok; p.v.onerror = no; setTimeout(ok, 6000); p.v.load(); });
    p.ok = true;
  } catch { for (const q of vids) if (!q.ok) q.off = 1; await new Promise(r => setTimeout(r, 1500)); }
  fetching = false;
}
addEventListener('online', () => fetchFilm()); // a film missed while offline: the still pictures stand in until then
// iPhone only paints a seeked video after it has played once from a touch
addEventListener('touchend', function prime() { const l = vids.filter(p => p.ok && !p.primed); l.forEach(p => { p.primed = 1; p.v.play().then(() => p.v.pause()).catch(() => {}); }); if (vids.every(p => p.primed)) removeEventListener('touchend', prime); }, { passive:true });
const seek = (p, f) => { const t = (clamp(f, p.s, p.e - 1) - p.s + .5) / 24; if (p.ok && !p.v.seeking && Math.abs(p.v.currentTime - t) > .02) p.v.currentTime = t; return Math.abs(p.v.currentTime - t); };
function showFrame(f) {
  f = Math.round(f); const k = Math.max(0, PARTS.findIndex(p => f < p[2])), p = vids[k];
  const off = seek(p, f);
  if (k > 0) seek(vids[k-1], vids[k-1].e - 1); if (k < 3) seek(vids[k+1], vids[k+1].s);
  if (p.ok && p.v.readyState >= 2 && (off < .4 || shown === p)) { if (shown !== p) { if (shown) shown.v.style.visibility = 'hidden'; p.v.style.visibility = 'visible'; shown = p; } wait.classList.remove('on'); }
  else if (!p.ok) { if (shown) { shown.v.style.visibility = 'hidden'; shown = null; } const src = `media/${p.n}.webp`; if (still.getAttribute('src') !== src) still.src = src; wait.textContent = `Loading the tour ${p.pct}%`; wait.classList.toggle('on', !p.off && pos > D * .9); }
}
// where to look when a tall phone shows only part of the wide picture
const FOCUS = window.FOCUS || [[0,.6]];

/* ---------- captions ---------- */
const caps = CAPS.map(c => {
  const e = el('div', 'cap', $('#caps')), h = el('h2', '', e);
  c.h.split(' ').forEach((w, i, a) => { el('span', '', h).textContent = w; if (i < a.length - 1) h.append(' '); });
  el('p', '', e).textContent = c.p;
  if (c.n) { const u = el('ul', '', e); c.n.forEach(([b, t]) => { const l = el('li', '', u); el('b', '', l).textContent = b; l.append(t); }); }
  return { ...c, e, on:false };
});
const revBtn = $('#rev'), scrim = $('.scrim');
function showCaps(f, live) {
  let any = false;
  for (const c of caps) {
    const on = live && f >= c.a && f <= c.b; any = any || on;
    if (on !== c.on) {
      c.on = on; const parts = [$$('h2 span', c.e), $$('p,li', c.e)]; gsap.killTweensOf([c.e, ...parts.flat()]);
      if (on) { gsap.set(c.e, { visibility:'visible', opacity:1 }); gsap.fromTo(parts[0], { yPercent:calm ? 0 : 115 }, { yPercent:0, duration:.8, stagger:.06, ease:'power4.out' }); gsap.fromTo(parts[1], { opacity:0, y:calm ? 0 : 18 }, { opacity:1, y:0, duration:.6, stagger:.08, delay:.2, ease:'power3.out' }); }
      else gsap.to(c.e, { opacity:0, duration:.25, onComplete:() => gsap.set(c.e, { visibility:'hidden' }) });
      if (c.rev) { gsap.to(revBtn, { autoAlpha:on ? 1 : 0, duration:.4, delay:on ? .4 : 0 }); if (!on) press(false); }
    }
    if (on && !tall && !calm) c.e.style.translate = `0 ${(.5 - (f - c.a) / (c.b - c.a)) * 46}px`;
  }
  if (any !== scrim._on) { scrim._on = any; gsap.to(scrim, { opacity:any ? 1 : 0, duration:.5 }); }
}

/* ---------- rev counter ---------- */
const tach = $('#tach'), tx = tach.getContext('2d'), eng = { rpm:.75, kmh:0, press:false, last:'' };
const press = on => { if (eng.press === on) return; eng.press = on; revBtn.classList.toggle('on', on); if (on) { audio(); navigator.vibrate?.(30); } };
revBtn.addEventListener('pointerdown', e => { e.preventDefault(); press(true); });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => press(false));
revBtn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } });
revBtn.addEventListener('keyup', () => press(false));
revBtn.addEventListener('contextmenu', e => e.preventDefault());
const SPEED = [[985,0],[1070,48],[1200,86],[1330,60],[1430,22],[1500,0]];
function engine(f, dt) {
  eng.kmh = key(SPEED, f);
  const cruise = eng.kmh < 1 ? .75 : 1.2 + (eng.kmh % 30) / 30 * 1.5, want = eng.press ? 4.55 : cruise;
  eng.rpm += (want - eng.rpm) * (1 - Math.exp(-dt * (eng.press ? 7 : 3.4)));
  const r = eng.rpm + (eng.rpm > .6 ? Math.sin(performance.now() / 45) * (eng.press ? .05 : .012) : 0);
  if (!calm) film.style.translate = eng.press ? `${Math.sin(performance.now() / 17) * 2.2}px ${Math.cos(performance.now() / 23) * 1.6}px` : 'none';
  const id = r.toFixed(2) + eng.kmh.toFixed(0); if (id === eng.last) return; eng.last = id;
  const c = tx, A = v => Math.PI * (.75 + v / 6 * 1.5); c.clearRect(0, 0, 300, 300); c.lineCap = 'butt';
  c.fillStyle = '#0009'; c.beginPath(); c.arc(150, 150, 148, 0, 7); c.fill();
  c.lineWidth = 4; c.strokeStyle = '#fff5'; c.beginPath(); c.arc(150, 150, 132, A(0), A(4.6)); c.stroke();
  c.strokeStyle = '#ff5a3c'; c.beginPath(); c.arc(150, 150, 132, A(4.6), A(6)); c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i <= 12; i++) { const a = A(i / 2), l = i % 2 ? 10 : 20; c.lineWidth = i % 2 ? 2 : 4; c.strokeStyle = i > 9 ? '#ff5a3c' : '#fff'; c.beginPath(); c.moveTo(150 + Math.cos(a) * 130, 150 + Math.sin(a) * 130); c.lineTo(150 + Math.cos(a) * (130 - l), 150 + Math.sin(a) * (130 - l)); c.stroke(); if (!(i % 2)) { c.font = '600 22px Archivo'; c.fillText(i / 2, 150 + Math.cos(a) * 93, 150 + Math.sin(a) * 93); } }
  c.font = '700 48px Archivo'; c.fillText(Math.round(eng.kmh), 150, 208); c.font = '500 19px Archivo'; c.fillStyle = '#fffc'; c.fillText('km/h', 150, 244);
  const a = A(r); c.strokeStyle = '#ffbd72'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(150 - Math.cos(a) * 18, 150 - Math.sin(a) * 18); c.lineTo(150 + Math.cos(a) * 116, 150 + Math.sin(a) * 116); c.stroke();
  c.fillStyle = '#ffbd72'; c.beginPath(); c.arc(150, 150, 10, 0, 7); c.fill();
}

/* ---------- sound, all made in the browser ---------- */
let ac, S = null, soundOn = false;
function audio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC();
    const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.5; lp.connect(out);
    const sh = ac.createWaveShaper(), cv = new Float32Array(257); for (let i = 0; i < 257; i++) cv[i] = Math.tanh((i / 128 - 1) * 2.6); sh.curve = cv; sh.connect(lp);
    const osc = [[1, 'sawtooth', .42], [.5, 'triangle', .6], [2, 'square', .1], [1.013, 'sawtooth', .25]].map(([m, type, g]) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; a.gain.value = g; o.connect(a).connect(sh); o.start(); return [o, m]; });
    const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .7; const ng = ac.createGain(); n.connect(bp).connect(ng).connect(out); n.start();
    S = { noise, out, lp, osc, bp, ng };
  }
  if (ac.state === 'suspended') ac.resume();
}
function mixer(f, live) {
  if (!S) return; const t = ac.currentTime, hz = eng.rpm * 1000 / 60 * 3;
  const vol = eng.press ? .3 : soundOn && live && !body.classList.contains('bay') ? (f > 925 ? .1 : .03) : 0;
  S.out.gain.setTargetAtTime(vol, t, .09); for (const [o, m] of S.osc) o.frequency.setTargetAtTime(hz * m, t, .03);
  S.lp.frequency.setTargetAtTime(180 + eng.rpm * 330, t, .05); S.bp.frequency.setTargetAtTime(300 + eng.rpm * 420, t, .05); S.ng.gain.setTargetAtTime(.05 + eng.rpm * .035, t, .05);
}
function whoosh() {
  if (!soundOn || !ac) return; const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = S.noise; b.type = 'bandpass'; b.Q.value = .9;
  b.frequency.setValueAtTime(220, t); b.frequency.exponentialRampToValueAtTime(1500, t + .45); b.frequency.exponentialRampToValueAtTime(200, t + 1.1);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .4); g.gain.exponentialRampToValueAtTime(.0001, t + 1.15); n.connect(b).connect(g).connect(ac.destination); n.start(t); n.stop(t + 1.2);
  const o = ac.createOscillator(), k = ac.createGain(); o.frequency.setValueAtTime(170, t + .3); o.frequency.exponentialRampToValueAtTime(60, t + .38); k.gain.setValueAtTime(.0001, t); k.gain.setValueAtTime(.25, t + .3); k.gain.exponentialRampToValueAtTime(.0001, t + .42); o.connect(k).connect(ac.destination); o.start(t); o.stop(t + .45);
}
const snd = $('#snd'); snd.onclick = () => { soundOn = !soundOn; snd.setAttribute('aria-pressed', soundOn); if (soundOn) { audio(); whoosh(); } };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

/* ---------- showroom ---------- */
const world = $('#world'), pan = { x:0, t:0, drag:null, moved:0 }; let ww = 0, wh = 0;
const rcs = CARS.map((c, i) => {
  const [cx, by, w, flip] = c.room, b = el('button', 'rc' + (flip ? ' flip' : ''), $('#cars')); b.type = 'button';
  b.style.left = (cx - w / 2) * 100 + '%'; b.style.width = w * 100 + '%'; b.style.top = (by - w * 16 / 9 * (860 / 1500) * .845) * 100 + '%'; b.style.zIndex = Math.round(by * 100);
  const sp = el('span', '', b); for (const k of ['r', 's', 'c']) { const m = el('img', k, sp); m.alt = ''; m.loading = 'lazy'; m.dataset.src = `img/${c.id}${k === 'c' ? '' : '-' + k}.webp`; }
  el('b', '', b).textContent = c.name; b.onclick = () => { if (pan.moved < 8) openBay(i); }; gsap.set(b, { opacity:0 }); return b;
});
// phones see one car at a time in the room, so all seven also stand in a row to tap
['Land Cruiser', 'Sorento', 'Range Rover', 'RAV4', 'G-Class', 'X5', 'Hilux'].forEach((n, i) => { const b = el('button', '', $('#strip')); b.type = 'button'; const m = el('img', '', b); m.alt = ''; m.loading = 'lazy'; m.dataset.src = `img/${CARS[i].id}.webp`; el('span', '', b).textContent = n; b.onclick = () => openBay(i); });
let roomLoaded = false, carsIn = false;
const loadRoom = () => { if (roomLoaded) return; roomLoaded = true; $('#world>img').loading = 'eager'; [...rcs, $('#strip')].forEach(b => $$('img', b).forEach(m => { m.loading = 'eager'; m.src = m.dataset.src; })); };
room.addEventListener('pointerdown', e => { pan.moved = 0; if (bay.hidden && !e.target.closest('#strip')) { pan.drag = [e.clientX, pan.t]; pan.v = 0; pan.last = [e.clientX, e.timeStamp]; } });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; }
  if (pan.drag) { const dx = e.clientX - pan.drag[0]; pan.moved = Math.max(pan.moved, Math.abs(dx)); if (pan.moved > 6) room.classList.add('drag'); const dt = e.timeStamp - pan.last[1]; if (dt > 8) { pan.v = (e.clientX - pan.last[0]) / dt; pan.last = [e.clientX, e.timeStamp]; } pan.t = clamp(pan.drag[1] - dx / Math.max(60, (ww * 1.15 - W) / 2), -1, 1); }
}, { passive:true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (pan.drag && hand && e.timeStamp - pan.last[1] < 80) pan.t = clamp(pan.t - pan.v * 260 / Math.max(60, (ww * 1.15 - W) / 2), -1, 1); pan.drag = null; room.classList.remove('drag'); });
function drawRoom(q) {
  const want = pan.drag || tall ? pan.t : clamp(pan.t * .6 + mouse.x * .8, -1, 1); pan.x += (want - pan.x) * (hand && pan.drag ? .4 : .08);
  const z = calm ? 1.06 : lerp(1, 1.15, ease(q)), ox = Math.max(0, (ww * z - W) / 2 - 2) * (tall ? 1 : ease(q)), oy = Math.max(0, (wh * z - H) / 2 - 2) * ease(q);
  world.style.transform = `translate(-50%,-50%) translate(${-pan.x * ox}px,${-mouse.sy * oy * .7}px) scale(${z})`;
  rcs.forEach((b, i) => { const d = (CARS[i].room[1] - .66) / .25; b.style.translate = `${calm ? 0 : -pan.x * d * W * .012}px 0`; });
  if (q > .12 && !carsIn) { carsIn = true; gsap.killTweensOf(rcs); gsap.fromTo([1,5,0,6,3,2,4].map(i => rcs[i]), { opacity:0, x:calm ? 0 : i => i % 2 ? 40 : -40 }, { opacity:1, x:0, duration:.8, stagger:.1, ease:'power3.out' }); gsap.fromTo('.pick>*', { opacity:0, y:calm ? 0 : 26 }, { opacity:1, y:0, duration:.7, stagger:.1, delay:.3 }); }
  if (q < .02 && carsIn) { carsIn = false; gsap.killTweensOf(rcs); gsap.set([...rcs, ...$$('.pick>*')], { opacity:0 }); }
}

let bi = 0, tab = 0;
const nice = n => n.replace('G-', 'G-\u2060'); // never break "G-Class" in two
const MORE = window.MORE, fit = $('.fit'), swing = $('.swing'), doorBtn = $('#door'), cabin = $('#cabin'), shop = $('#shop'), pc = v => v * 100 + '%';
const list = (node, src, end) => { node.textContent = 'Numbers from '; for (let k = 0; k < src.length; k += 2) { if (k) node.append(k + 2 < src.length ? ', ' : ' and '); const a = el('a', '', node); a.href = src[k+1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = src[k]; } node.append(end); };
function fillFacts() {
  const c = CARS[bi], m = MORE[bi], tb = $('tbody', bay); tb.replaceChildren();
  (tab ? m.rows : c.facts).forEach(([k, v]) => { const r = el('tr', '', tb); el('td', '', r).textContent = k; el('td', '', r).textContent = v; });
  list($('.src', bay), tab ? m.src : c.src, '. Versions differ, so check with the seller.');
  $$('.tabs button').forEach((b, i) => b.setAttribute('aria-pressed', i === tab));
  if (!calm) gsap.fromTo(tb.children, { opacity:0, y:10 }, { opacity:1, y:0, duration:.4, stagger:.03, ease:'power3.out' });
}
$$('.tabs button').forEach((b, i) => b.onclick = () => { tab = i; fillFacts(); });
function resetDoor() {
  gsap.killTweensOf([fit, swing, doorBtn, '.fit .o', '.fit .ds']); gsap.set([fit, swing], { clearProps:'transform,opacity' }); gsap.set(['.fit .o', '.fit .ds', swing], { opacity:0 }); gsap.set(doorBtn, { autoAlpha:1 });
}
function fillBay(i, dir = 1) {
  if (inside.busy) return;
  i = (i + 7) % 7; bi = i; const c = CARS[i], d = MORE[i]; bay.style.setProperty('--c', c.c); bay.setAttribute('aria-label', c.name + ', facts and prices');
  const s = $('.fit .s'), m = $('.fit .c'), [w, h] = d.size, k = Math.min(1, (950 / 1500) / (h / w));
  fit.style.width = pc(k); fit.style.left = pc((1 - k) / 2); fit.style.height = pc(k * h / w * 1500 / 950); fit.style.top = pc((1 - k * h / w * 1500 / 950) / 2);
  s.src = `img/${c.close}-s.webp`; m.src = `img/${c.close}.webp`; m.alt = c.name; resetDoor();
  doorBtn.style.left = pc(d.hot[0]); doorBtn.style.top = pc(d.hot[1]); fit.style.transformOrigin = `${pc(d.eye[0])} ${pc(d.eye[1])}`;
  if (d.door) { const n = c.close.replace('p', 'd'); $('.fit .o').src = $('img', swing).src = `img/${n}.webp`; $('.fit .ds').src = `img/${n}-s.webp`; } else for (const q of ['.fit .o', '.fit .ds', '.swing img']) $(q).removeAttribute('src');
  swing.style.clipPath = Array.isArray(d.door) ? `polygon(${d.door.map(p => p.map(pc).join(' ')).join(',')})` : 'none';
  $('.facts h2').textContent = nice(c.name); $('.tag').textContent = c.line; fillFacts();
  for (const n of [1, 6]) new Image().src = `img/${CARS[(i + n) % 7].close}.webp`;
  if (calm) return;
  gsap.killTweensOf(['.shot', '.ring']);
  m.decode().catch(() => {}).then(() => gsap.fromTo('.shot', { x:-W * .5 * dir, opacity:0 }, { x:0, opacity:1, duration:1.05, ease:'power3.out' }));
  gsap.fromTo(doorBtn, { autoAlpha:0 }, { autoAlpha:1, duration:.5, delay:1 });
  gsap.fromTo('.ring', { opacity:.25 }, { opacity:1, duration:.9, delay:.35 });
  gsap.fromTo([$('.facts h2'), $('.tag'), $('.tabs'), $('#ask'), $('.src')], { opacity:0, y:14 }, { opacity:1, y:0, duration:.5, stagger:.05, delay:.15, ease:'power3.out' }); whoosh();
}
// each open layer is one step in the browser's history, so "back" closes it instead of leaving the site
let depth = 0; if (history.state?.ma) history.replaceState(null, '');
function level(n) { if (n > depth) { depth = n; history.pushState({ ma:n }, ''); } else if (n < depth) { const k = depth - n; if (history.state?.ma === depth) history.go(-k); depth = n; } }
addEventListener('popstate', e => { const d = e.state?.ma || 0; if (d >= depth) return; depth = d; if (!d) closeBay(); else { closeShop(); leave(inside.busy); } });
let holdY = 0; // the page behind an open car must stay where it is, whatever gets focus
addEventListener('scroll', () => { if (body.classList.contains('bay') && Math.abs(scrollY - holdY) > 1) scrollTo(0, holdY); });
// the big zoom through the door must never leave the page shifted sideways
for (const n of [bay, bay.parentNode]) n.addEventListener('scroll', () => { if (n.scrollLeft) n.scrollLeft = 0; if (n !== bay && n.scrollTop) n.scrollTop = 0; });
function openBay(i) { if (!bay.hidden) return; level(1); holdY = scrollY; bay.hidden = false; body.classList.add('bay'); lenis ? lenis.stop() : body.style.overflow = 'hidden'; bay.scrollTop = 0; tab = 0; fillBay(i); gsap.fromTo(bay, { clipPath:calm ? 'none' : 'inset(0 0 0 100%)' }, { clipPath:'inset(0 0 0 0%)', duration:calm ? 0 : .7, ease:'power4.inOut', clearProps:'clipPath' }); $('#back').focus({ preventScroll:true }); }
function closeBay() { if (bay.hidden) return; level(0); closeShop(true); leave(true); body.classList.remove('bay'); lenis ? lenis.start() : body.style.overflow = ''; gsap.to(bay, { clipPath:'inset(0 0 0 100%)', startAt:{ clipPath:'inset(0 0 0 0%)' }, duration:calm ? 0 : .5, ease:'power3.inOut', onComplete:() => { bay.hidden = true; bay.style.clipPath = ''; } }); rcs[bi].focus({ preventScroll:true }); }
$('#back').onclick = closeBay; $('.step .next').onclick = () => fillBay(bi + 1, 1); $('.step .prev').onclick = () => fillBay(bi - 1, -1);

/* ---------- open the door, look inside ---------- */
const inside = { busy:false, side:0, x:0, y:0, t:0, drag:null, tl:null }, views = $$('#cabin .view img');
const lookBtns = $$('.look button').slice(0, 2), hush = on => [$('.facts'), $('.step')].forEach(e => e.inert = on);
function latch() {
  if (!soundOn || !ac) return; const t = ac.currentTime;
  for (const [at, f, v] of [[0, 900, .16], [.05, 160, .4]]) { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = S.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.4; g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + .12); n.connect(b).connect(g).connect(ac.destination); n.start(t + at); n.stop(t + at + .15); }
}
async function enter() {
  if (inside.busy || !cabin.hidden) return; inside.busy = true; hush(true); const run = inside.run = {}, d = MORE[bi], n = CARS[bi].close[1], q = navigator.connection?.saveData ? '-m' : '';
  $$('.th img').forEach((m, i) => m.src = `img/in/${'ns'[i]}${n}-m.webp`); if (bay.scrollTop) bay.scrollTo({ top:0, behavior:calm ? 'auto' : 'smooth' });
  views[0].src = `img/in/n${n}${q}.webp`; views[0].alt = `Dashboard and front seats of the ${CARS[bi].name}`; views[1].src = `img/in/s${n}${q}.webp`; views[1].alt = `Back seats of the ${CARS[bi].name}`;
  const pics = [views[0], ...(d.door ? [$('.fit .o'), $('.swing img'), $('.fit .ds')] : [])].map(m => m.decode().catch(() => {}));
  doorBtn.classList.add('wait'); await Promise.race([Promise.all(pics), new Promise(r => setTimeout(r, 8000))]); doorBtn.classList.remove('wait'); if (inside.run !== run) return;
  Object.assign(inside, { side:0, x:0, y:0, t:0 }); $('.seat h2').textContent = nice(CARS[bi].name); sideTo(0, true); Object.assign(eye, { u:.8, v:.5, z:1, ut:.42, k:calm ? 1 : .035 });
  const show = () => { level(2); cabin.hidden = false; $('#shut').focus({ preventScroll:true }); }, done = () => { inside.busy = false; };
  if (calm) { show(); gsap.fromTo(cabin, { opacity:0 }, { opacity:1, duration:.25, onComplete:done }); return; }
  latch(); const tl = inside.tl = gsap.timeline({ onComplete:done }); let at = .1;
  tl.to(doorBtn, { autoAlpha:0, duration:.2 }, 0);
  if (Array.isArray(d.door)) {
    // the door swings on its hinge while the inside lights up behind it
    swing.style.transformOrigin = `${pc(d.door[0][0])} ${pc(d.door[0][1])}`;
    tl.fromTo(swing, { scaleX:.42, skewY:-9 }, { scaleX:1, skewY:0, duration:.95, ease:'power2.out' }, .1).fromTo(swing, { opacity:0 }, { opacity:1, duration:.22 }, .1)
      .to('.fit .ds', { opacity:1, duration:.8 }, .15).to('.fit .o', { opacity:1, duration:.4 }, .72); at = 1.2;
  } else if (d.door) { tl.to(['.fit .o', '.fit .ds'], { opacity:1, duration:.6, ease:'power1.inOut' }, .1); at = 1; }
  tl.to(fit, { scale:tall ? 6 : 5, duration:1.05, ease:'power3.in' }, at).to(['.facts', '.step'], { opacity:0, duration:.35 }, at)
    .add(show, at + .62).fromTo(cabin, { opacity:0 }, { opacity:1, duration:.42, ease:'power1.in' }, at + .63)
    .fromTo('.view', { scale:1.35 }, { scale:1, duration:1.3, ease:'power3.out' }, at + .7)
    .fromTo('.seat>*,#spots,.look>*', { opacity:0, y:18 }, { opacity:1, y:0, duration:.5, stagger:.08, ease:'power3.out' }, at + 1.3);
}
function leave(now) {
  if (cabin.hidden && !inside.busy) return; if (inside.busy && !now) return; if (depth > 1) level(1);
  inside.run = null; inside.tl?.kill(); hush(false); gsap.killTweensOf([cabin, '.view', '.facts', '.step']); doorBtn.classList.remove('wait');
  const end = () => { cabin.hidden = true; inside.busy = false; resetDoor(); gsap.set(['.facts', '.step', '.view'], { clearProps:'opacity,transform' }); };
  if (now || calm) { end(); if (!now) doorBtn.focus({ preventScroll:true }); return; }
  inside.busy = true; const d = MORE[bi].door;
  inside.tl = gsap.timeline({ onComplete:() => { end(); latch(); doorBtn.focus({ preventScroll:true }); } }).to('.view', { scale:1.2, duration:.45, ease:'power2.in' }, 0).to(cabin, { opacity:0, duration:.4 }, .1)
    .fromTo(fit, { scale:3.4 }, { scale:1, duration:.95, ease:'power3.out' }, .15).to(['.facts', '.step'], { opacity:1, duration:.5 }, .6);
  if (Array.isArray(d)) inside.tl.to('.fit .o', { opacity:0, duration:.3 }, .8).to(swing, { scaleX:.42, skewY:-9, duration:.6, ease:'power2.in' }, .85).to([swing, '.fit .ds'], { opacity:0, duration:.18 }, 1.32);
  else if (d) inside.tl.to(['.fit .o', '.fit .ds'], { opacity:0, duration:.45 }, .9);
}
function sideTo(k, now, way) {
  if (!now && (inside.busy || inside.slide?.isActive() || k === inside.side)) return; const a = views[inside.side], b = views[k], dir = way || (k ? 1 : -1); inside.side = k; inside.t = 0;
  eye.ut = k ? .5 : .42; eye.vt = .5; eye.zt = tall ? 1 : 1.2; eye.k = .13; setSpots(k);
  lookBtns.forEach((e, i) => e.setAttribute('aria-pressed', i === k));
  if (now || calm) { gsap.killTweensOf(views); views.forEach((v, i) => gsap.set(v, { visibility:i === k ? 'visible' : 'hidden', xPercent:0, filter:'none' })); return; }
  whoosh(); gsap.set(b, { visibility:'visible' });
  inside.slide = gsap.timeline({ onComplete:() => gsap.set(a, { visibility:'hidden', xPercent:0 }) })
    .to(a, { xPercent:-100 * dir, duration:.9, ease:'power3.inOut' }, 0).fromTo(b, { xPercent:100 * dir }, { xPercent:0, duration:.9, ease:'power3.inOut' }, 0)
    .fromTo(views, { filter:'blur(0px)' }, { keyframes:{ filter:['blur(0px)', 'blur(9px)', 'blur(0px)'] }, duration:.9 }, 0);
}
doorBtn.onclick = enter; $('.fit .c').onclick = enter; $('#shut').onclick = () => leave(); lookBtns.forEach((b, i) => b.onclick = () => sideTo(i));
$('#peek').onclick = enter;
/* with a mouse the picture follows the cursor (drawInside); with fingers it works like a photo: drag, pinch, double tap (drawHand) */
const eye = { u:.5, v:.5, z:1, ut:.5, vt:.5, zt:1, k:.13, min:1, w:1, h:1 }, tips = new Map(), frames = $$('.th i'); let hold = null, tapped = null;
const SPOTS = [[['Whole view'], ['Wheel', .3, .5], ['Screen', .51, .45], ['Passenger side', .76, .5]], [['Whole view'], ['Left seat', .33, .55], ['Middle', .5, .55], ['Right seat', .67, .55]]];
function setSpots(k) { const box = $('#spots'); box.replaceChildren(); for (const [n, u, v] of SPOTS[k]) { const b = el('button', '', box); b.type = 'button'; b.textContent = n; b.onclick = () => Object.assign(eye, u ? { ut:u, vt:v, zt:tall ? 1 : 1.7, k:.13 } : { ut:.5, vt:.5, zt:eye.min, k:.13 }); } }
const within = (t, size, screen) => size <= screen ? .5 : clamp(t, screen / 2 / size, 1 - screen / 2 / size);
const grab = () => { // remember which point of the picture is under the finger(s)
  const p = [...tips.values()], x = p.reduce((s, q) => s + q[0], 0) / p.length - W / 2, y = p.reduce((s, q) => s + q[1], 0) / p.length - H / 2, w = eye.w * eye.zt, h = eye.h * eye.zt;
  return { n:p.length, d:p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0, z:eye.zt, u:eye.ut + x / w, v:eye.vt + y / h };
};
cabin.addEventListener('pointerdown', e => {
  if (e.target.closest('button') || inside.busy && cabin.hidden) return;
  if (!hand) { inside.drag = [e.clientX, inside.t]; cabin.classList.add('drag'); return; }
  if (tips.size > 1) return; if (!tips.size) { eye.ut = eye.u; eye.vt = eye.v; eye.zt = eye.z; }
  tips.set(e.pointerId, [e.clientX, e.clientY]); const was = hold; hold = { ...grab(), x0:e.clientX, y0:e.clientY, t0:e.timeStamp, many:tips.size > 1 || was?.many, atEdge:[-1, 1].filter(s => Math.abs(within(eye.ut + s, eye.w * eye.zt, W) - eye.ut) * eye.w * eye.zt < 12), vx:0, vy:0, last:[e.clientX, e.clientY, e.timeStamp] }; eye.k = calm ? 1 : .5;
});
addEventListener('pointermove', e => {
  if (inside.drag) inside.t = clamp(inside.drag[1] - (e.clientX - inside.drag[0]) / (W * .35), -1, 1);
  if (!hold || !tips.has(e.pointerId)) return; tips.set(e.pointerId, [e.clientX, e.clientY]);
  const p = [...tips.values()], x = p.reduce((s, q) => s + q[0], 0) / p.length - W / 2, y = p.reduce((s, q) => s + q[1], 0) / p.length - H / 2;
  if (hold.d) eye.zt = clamp(hold.z * Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) / hold.d, eye.min, 3);
  eye.ut = hold.u - x / (eye.w * eye.zt); eye.vt = hold.v - y / (eye.h * eye.zt);
  const l = hold.last, dt = e.timeStamp - l[2]; if (dt > 8) { hold.vx = (e.clientX - l[0]) / dt; hold.vy = (e.clientY - l[1]) / dt; hold.last = [e.clientX, e.clientY, e.timeStamp]; }
}, { passive:true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => {
  inside.drag = null; cabin.classList.remove('drag'); if (!hold || !tips.delete(e.pointerId)) return;
  if (tips.size) { hold = { ...hold, ...grab() }; return; } const g = hold; hold = null; eye.k = calm ? 1 : .13;
  const w = eye.w * eye.zt, h = eye.h * eye.zt, over = (eye.ut - within(eye.ut, w, W)) * w, far = Math.hypot(e.clientX - g.x0, e.clientY - g.y0);
  if (!g.many && n === 'pointerup') {
    if (Math.abs(over) > (g.atEdge?.includes(Math.sign(over)) ? 60 : 170) && Math.abs(e.clientX - g.x0) > Math.abs(e.clientY - g.y0)) { sideTo(1 - inside.side, false, Math.sign(over)); return; } // pushed past the edge: on to the other seats
    if (far < 12 && e.timeStamp - g.t0 < 260) {
      if (tapped && e.timeStamp - tapped[2] < 320 && Math.hypot(e.clientX - tapped[0], e.clientY - tapped[1]) < 40) { tapped = null; const z = eye.zt > 1.2 || eye.zt < .98 ? 1 : 2, u = eye.ut + (e.clientX - W / 2) / w, v = eye.vt + (e.clientY - H / 2) / h; Object.assign(eye, { zt:z, ut:u - (e.clientX - W / 2) / (eye.w * z), vt:v - (e.clientY - H / 2) / (eye.h * z) }); }
      else tapped = [e.clientX, e.clientY, e.timeStamp];
    } else if (e.timeStamp - g.last[2] < 80) { eye.ut -= g.vx * 220 / w; eye.vt -= g.vy * 220 / h; }
  }
  eye.ut = within(eye.ut, eye.w * eye.zt, W); eye.vt = within(eye.vt, eye.h * eye.zt, H);
});
cabin.addEventListener('touchmove', e => e.preventDefault(), { passive:false }); cabin.addEventListener('gesturestart', e => e.preventDefault()); // iPhone: no page zoom or bounce in here
// a finger on the small picture moves the view to that place
lookBtns.forEach((b, i) => { const t = $('.th', b), at = e => { const r = t.getBoundingClientRect(); eye.ut = (e.clientX - r.left) / r.width; eye.vt = (e.clientY - r.top) / r.height; eye.k = .2; }; t.addEventListener('pointerdown', e => { if (i === inside.side) { t.setPointerCapture(e.pointerId); at(e); } }); t.addEventListener('pointermove', e => { if (t.hasPointerCapture(e.pointerId)) at(e); }); });
function drawHand() {
  const p = $('.pan'); eye.h = Math.max(H, W * 9 / 16) * 1.02; eye.w = eye.h * 16 / 9; eye.min = Math.min(1, W / eye.w);
  if (!hold) { eye.ut = within(eye.ut, eye.w * eye.zt, W); eye.vt = within(eye.vt, eye.h * eye.zt, H); }
  // past the edge the picture follows only a little, so you feel where it ends
  const soft = (t, size, S) => { const e = within(t, size, S); return e + (t - e) * .35; };
  eye.z += (eye.zt - eye.z) * eye.k; eye.u += (soft(eye.ut, eye.w * eye.zt, W) - eye.u) * eye.k; eye.v += (soft(eye.vt, eye.h * eye.zt, H) - eye.v) * eye.k;
  const w = eye.w * eye.z, h = eye.h * eye.z;
  p.style.width = eye.w + 'px'; p.style.height = eye.h + 'px'; p.style.transform = `translate(-50%,-50%) translate(${(.5 - eye.u) * w}px,${(.5 - eye.v) * h}px) scale(${eye.z})`;
  const f = frames[inside.side].style, x0 = clamp(eye.u - W / 2 / w), x1 = clamp(eye.u + W / 2 / w), y0 = clamp(eye.v - H / 2 / h), y1 = clamp(eye.v + H / 2 / h); f.left = pc(x0); f.right = pc(1 - x1); f.top = pc(y0); f.bottom = pc(1 - y1);
}
/* swipe the car on its page: it drives off and the next one arrives */
{ const s = $('.shot'); let g = null, swiped = 0;
  s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !inside.busy) g = [e.clientX, e.clientY, 0]; });
  addEventListener('pointermove', e => { if (!g) return; g[2] = e.clientX - g[0]; if (Math.abs(g[2]) > 8) { gsap.killTweensOf(s); gsap.set(s, { x:g[2] * .6, opacity:1 }); } }, { passive:true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (!g) return; const dx = g[2]; g = null; if (Math.abs(dx) > 8) swiped = performance.now(); if (n === 'pointerup' && Math.abs(dx) > 50) fillBay(bi + (dx > 0 ? 1 : -1), dx > 0 ? 1 : -1); else if (Math.abs(dx) > 8) gsap.to(s, { x:0, duration:.4, ease:'power3.out' }); });
  s.addEventListener('click', e => { if (performance.now() - swiped < 400) { e.stopPropagation(); e.preventDefault(); } }, true); }
function drawInside() {
  if (hand) return drawHand();
  const wx = inside.drag ? inside.t : clamp(inside.t * .7 + mouse.x * .75, -1, 1), wy = mouse.y;
  inside.x += (wx - inside.x) * .09; inside.y += (wy - inside.y) * .09;
  const h = Math.max(H, W * 9 / 16) * 1.14, w = h * 16 / 9, ox = (w - W) / 2, oy = (h - H) / 2 * .8;
  const tr = `translate(-50%,-50%) translate(${-inside.x * ox * .96}px,${-inside.y * oy * .8}px)${calm ? '' : ` rotate(${-inside.x * .5}deg)`}`;
  const p = $('.pan'); p.style.width = w + 'px'; p.style.height = h + 'px'; p.style.transform = tr;
}

/* ---------- prices and the request ---------- */
const R = window.RATES, num = v => Math.round(v).toLocaleString('en-US'), near = v => Math.round(v / 100) * 100, mil = v => (v / 1e6).toFixed(1) + ' million';
let oi = 0;
const ask = o => o.aed ? `AED ${num(o.aed)}` : o.usd ? `US$${num(o.usd)}` : `RWF ${num(o.rwf)}`;
const price = o => o.usd || (o.aed ? o.aed / R.aed : o.rwf / R.rwf);
function landed(o) {
  const p = price(o), sea = o.place === 'China' ? R.seaChina : R.seaDubai, ins = p * R.insurance, cif = p + sea + ins;
  const duty = o.hybrid ? 0 : .25 * cif, excise = (o.hybrid || o.cc < 1500 ? .05 : o.cc <= 2500 ? .1 : .15) * cif, vat = .18 * (cif + duty + excise), levy = .017 * cif, reg = (o.cc > 3000 ? 748000 : 445000) / R.rwf;
  return { p, ship:sea + ins + R.road + R.port, duty, excise, vat, rest:levy + reg, total:cif + R.road + R.port + duty + excise + vat + levy + reg };
}
function pickOffer(k) {
  toForm(); oi = k; const o = MORE[bi].offers[k], box = $('#cost'); $$('#offers input').forEach((n, i) => n.checked = i === k); box.replaceChildren();
  if (o.rwf) { const p = el('p', '', box); p.textContent = `${ask(o)} is a guide price for a car sold in Rwanda. Ask the seller which taxes, plates and papers are included.`; return; }
  const L = landed(o), t = el('table', '', box), tb = el('tbody', '', t);
  [['Asking price', L.p], ['Ship, insurance, port, road to Kigali', L.ship], [o.hybrid ? 'Import duty, 0% for hybrids' : 'Import duty, 25%', L.duty], ['Excise duty', L.excise], ['VAT, 18%', L.vat], ['Small levies and number plates', L.rest]].forEach(([n, v]) => { const r = el('tr', '', tb); el('td', '', r).textContent = n; el('td', '', r).textContent = 'US$' + num(near(v)); });
  const r = el('tr', 'sum', tb); el('td', '', r).textContent = 'About'; el('td', '', r).textContent = `US$${num(near(L.total))}, RWF ${mil(L.total * R.rwf)}`;
  const s = el('p', 'small', box); s.textContent = `Our own estimate, not a quote. `; if (bi === 6) s.append('Pick-ups can be taxed differently. '); if (o.place === 'China' && o.what.startsWith('Used')) s.append('Used cars are valued by age, so tax may change. ');
  s.append('Rates read on 23 Dec 2026 from '); [['LandedCar', 'https://landedcar.com/landed/en/rw'], ['Automag.rw', 'https://automag.rw/2026/03/21/car-import-rules-rwanda-2026-taxes-age-limits/'], ['Al Hamd Motors', 'https://alhamdmotors.com/cost-of-importing-cars-dubai-to-africa/'], ['MotoIntell', 'https://motointell.com/ship-car-from-china-cost-by-region/']].forEach(([n, u], i) => { if (i) s.append(i < 3 ? ', ' : ' and '); const a = el('a', '', s); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; }); s.append(`. US$1 = RWF ${num(R.rwf)}. Ask the Rwanda Revenue Authority before you pay anyone.`);
}
function openShop() {
  if (inside.busy) return; const c = CARS[bi], box = $('#offers'); $('#shopT').textContent = nice(c.name); box.replaceChildren();
  MORE[bi].offers.forEach((o, i) => { const w = el('div', 'offer', box), l = el('label', '', w), n = el('input', '', l); n.type = 'radio'; n.name = 'offer'; n.onchange = () => pickOffer(i);
    const t = el('span', 'txt', l); el('b', '', t).textContent = `${o.place}. ${o.seller}`; el('span', '', t).textContent = o.what + '.';
    const p = el('span', 'price', l); el('b', '', p).textContent = ask(o); el('small', '', p).textContent = o.usd ? `about RWF ${mil(o.usd * R.rwf)}` : `about US$${num(near(price(o)))}`;
    const f = el('p', 'small', w); f.append(`Read on ${o.checked}. `); const a = el('a', '', f); a.href = o.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'See the source'; });
  level(2); pickOffer(0); shop.hidden = false; shop.scrollTop = 0; hush(true); $('#shopX').focus({ preventScroll:true });
  if (!calm) { gsap.fromTo(shop, { clipPath:'inset(100% 0 0 0)' }, { clipPath:'inset(0% 0 0 0)', duration:.65, ease:'power4.inOut', clearProps:'clipPath' }); gsap.fromTo('#shopT,.lead,.offer,.right>*', { opacity:0, y:22 }, { opacity:1, y:0, duration:.5, stagger:.06, delay:.35, ease:'power3.out' }); }
}
function closeShop(now) { if (shop.hidden) return; if (!now) level(1); hush(false); const end = () => { shop.hidden = true; shop.style.clipPath = ''; }; if (now || calm) end(); else gsap.to(shop, { clipPath:'inset(100% 0 0 0)', startAt:{ clipPath:'inset(0% 0 0 0)' }, duration:.45, ease:'power3.inOut', onComplete:end }); if (!now) $('#ask').focus({ preventScroll:true }); }
$('#ask').onclick = openShop; $('#shopX').onclick = () => closeShop();
// 1. the form makes the message and a number  2. the visitor reads it  3. WhatsApp opens; the text is also copied in case the chat opens empty
const slip = $('#ready'), say = t => $('#sent').textContent = t; let reqNo = '';
const newNo = () => { const d = new Date(Date.now() + 72e5).toISOString(), set = '23456789ACDEFGHJKMNPQRTVWXYZ'; return `MA-${d.slice(5, 7)}${d.slice(8, 10)}-${[...crypto.getRandomValues(new Uint8Array(4))].map(v => set[v % set.length]).join('')}`; }; // Kigali date
function toForm() { slip.hidden = true; $('#req').hidden = false; }
async function copyRequest() {
  const text = $('#reqText').textContent;
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = el('textarea', '', slip), back = document.activeElement; t.value = text; t.readOnly = true; t.style.position = 'fixed'; t.style.opacity = 0; t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); back?.focus({ preventScroll:true }); return ok;
  }
}
$('#req').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target), o = MORE[bi].offers[oi], get = k => String(f.get(k) || '').trim(); if (!get('name')) { e.target.elements.name.value = ''; e.target.reportValidity(); return; }
  reqNo = reqNo || newNo();
  const text = [`Request ${reqNo}, MAISON ARNAN`, `Hello Arnan, my name is ${get('name')}.`, `Car: ${CARS[bi].name}`, `Option: ${o.place}, ${o.seller}. ${o.what}.`, `Price on the site: ${ask(o)} (read ${o.checked})`, o.url, `When: ${get('when')}`, get('note') && `Note: ${get('note')}`, 'Is it available, and what is the real price?'].filter(Boolean).join('\n');
  $('#reqNo').textContent = reqNo; $('#reqText').textContent = text; $('#wa').href = `https://wa.me/${window.WHATSAPP}?text=${encodeURIComponent(text)}`; say('');
  $('#req').hidden = true; slip.hidden = false; const h = $('h3', slip); h.focus({ preventScroll:true }); h.scrollIntoView({ block:'start', behavior:calm ? 'auto' : 'smooth' });
  if (!calm) gsap.fromTo(slip.children, { opacity:0, y:16 }, { opacity:1, y:0, duration:.45, stagger:.06, ease:'power3.out' });
};
$('#wa').onclick = () => { reqNo = ''; copyRequest().then(ok => say(ok ? 'WhatsApp is opening and your message is copied. Press Send there, then wait for the answer in the same chat.' : 'WhatsApp is opening. Press Send there, then wait for the answer in the same chat.')); };
$('#copy').onclick = () => copyRequest().then(ok => say(ok ? 'Copied. You can paste it in WhatsApp.' : 'Copying is blocked here. Hold the text above to select it.'));
$('#edit').onclick = () => { toForm(); $('#req').elements.name.focus(); };

/* ---------- keys and full view ---------- */
const clean = on => { body.classList.toggle('clean', on); };
const fullView = () => { const on = !body.classList.contains('clean'); clean(on); if (on) document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) clean(false); });
$('#full').onclick = fullView;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if (!typing && (k === 'f' || k === 'F')) return fullView();
  if (!bay.hidden) { const top = !shop.hidden ? shop : !cabin.hidden ? cabin : null;
    if (k === 'Escape') return !shop.hidden ? closeShop() : !cabin.hidden ? leave() : inside.busy ? 0 : closeBay();
    if (k === 'Tab') { const f = $$('button,a,input,select,textarea', top || bay).filter(n => n.type !== 'radio' || n.checked).filter(n => n.checkVisibility({ visibilityProperty:true }) && !n.closest('[inert]') && (top || !n.closest('#shop,#cabin'))), a = document.activeElement; if (f.length) { if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } } return; }
    if (top === shop) return; if (top === cabin) { if (k === 'ArrowRight' || k === 'ArrowLeft') { eye.ut += k === 'ArrowRight' ? .12 : -.12; eye.k = .13; } if (k === 'ArrowRight' || k === 'ArrowLeft') inside.t = clamp(inside.t + (k === 'ArrowRight' ? .35 : -.35), -1, 1); return; }
    if (inside.busy) return; if (k === 'ArrowRight') fillBay(bi + 1, 1); else if (k === 'ArrowLeft') fillBay(bi - 1, -1); return; }
  if (k === 'Escape') return clean(false);
  if (pos < D * .4) { if (k === 'ArrowRight') go(active + 1, 1); else if (k === 'ArrowLeft') go(active - 1, -1); else { const i = CARS.findIndex(c => c.gear.toLowerCase() === k.toLowerCase()); if (i >= 0) go(i); } }
  else if (pos > roomAt && (k === 'ArrowRight' || k === 'ArrowLeft')) pan.t = clamp(pan.t + (k === 'ArrowRight' ? .3 : -.3), -1, 1);
});
// on a TV (js/tv.js): left and right change the car, Back closes the car page
window.tvKeys = (dir, on) => {
  if (dir === 'back') return !bay.hidden || body.classList.contains('clean') ? 'esc' : 0;
  if ((dir === 'left' || dir === 'right') && bay.hidden && pos < D * .4 && !(on && !on.classList.contains('arrow'))) return 'site';
};

/* ---------- one scroll drives it all ---------- */
let pos = 0, frame = 0, MAP = [], roomAt = 0, base = null, tinted = '';
const tint = () => { const c = pos < D * .55 ? CARS[active].look === 'dark' ? '#fff' : '#17181b' : '#fff'; if (c !== tinted) bar.style.setProperty('--ink', tinted = c); };
function layout() {
  W = innerWidth; H = $('#stage').clientHeight; tall = W < H; hand = tall || (matchMedia('(pointer:coarse)').matches && !document.documentElement.classList.contains('tv')); body.classList.toggle('hand', hand); D = Math.max(520, H * .95);
  const u = tall ? 5.6 : 7.2, a = D, b = a + 960 * u, c = b + H * .55; roomAt = c + (LAST - 966) * u; MAP = [[a, 0], [b, 960], [c, 966], [roomAt, LAST]];
  track.style.height = roomAt + H * 1.05 + H + 'px';
  const s = Math.max(W / 16, H / 9); ww = s * 16; wh = s * 9; world.style.width = ww + 'px'; world.style.height = wh + 'px';
  const car = $('.car', slides[0]); base = { x:car.offsetLeft - car.offsetWidth / 2, y:car.offsetTop, w:car.offsetWidth, h:car.offsetHeight };
  const filmR = tall ? { w:film.offsetWidth, h:film.offsetHeight, y:film.offsetTop, x:clamp(W / 2 - key(FOCUS, 0) * film.offsetWidth, W - film.offsetWidth, 0) } : { w:ww, h:wh, x:(W - ww) / 2, y:(H - wh) / 2 };
  const m = window.MATCH, sc = m[2] * filmR.w / base.w; base.t = { s:sc, x:filmR.x + m[0] * filmR.w - (base.x + base.w / 2), y:filmR.y + m[1] * filmR.h - (base.y + base.h / 2) };
  gsap.set(caps.map(c => c.e), { yPercent:tall ? 0 : -50 }); fitNames();
}
const toFrame = p => { if (p <= MAP[0][0]) return 0; for (let i = 1; i < 4; i++) if (p < MAP[i][0]) return lerp(MAP[i-1][1], MAP[i][1], seg(p, MAP[i-1][0], MAP[i][0])); return LAST; };
const vis = (e, on) => { const v = on ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; };
let prev = performance.now();
function tick() {
  const now = performance.now(), dt = Math.min(.1, (now - prev) / 1000); prev = now;
  pos = lenis ? lenis.scroll : scrollY; const off = pos > track.offsetHeight + 5;
  const k = 1 - Math.exp(-dt * 6); mouse.sx += (mouse.x - mouse.sx) * k; mouse.sy += (mouse.y - mouse.sy) * k;
  const t = clamp(pos / D), inDeck = t < 1;
  vis(deck, inDeck); vis(tour, t > .2); tint();
  if (inDeck && ready) {
    if (t > .03 && active !== 0 && !busy) go(0, -1);
    const s = slides[active], car = $('.car', s), m = calm ? 0 : 1, z = ease(seg(t, 0, .62));
    $('.wall', s).style.translate = `${-mouse.sx * 10 * m}px ${-mouse.sy * 6 * m}px`;
    $('.name', s).style.translate = `${-mouse.sx * 20 * m}px ${-z * H * .05}px`; if (!busy) $('.badge', s).style.opacity = 1 - seg(t, .08, .3); $('.badge', s).style.translate = `${-mouse.sx * 26 * m}px ${-z * H * .2}px`;
    if (active === 0) { car.style.translate = `${mouse.sx * 14 * m * (1 - z) + base.t.x * z}px ${mouse.sy * 5 * m * (1 - z) + base.t.y * z}px`; car.style.scale = lerp(1, base.t.s, z); }
    else car.style.translate = `${mouse.sx * 14 * m}px ${mouse.sy * 5 * m}px`;
    const o = 1 - seg(t, .06, .3); $('#info').style.opacity = o; $('#info').style.translate = `0 ${(1 - o) * 30}px`; vis($('#info'), o > 0); $$('.arrow', deck).forEach(a => { a.style.opacity = o; vis(a, o > 0); });
  }
  const r = ease(seg(t, .3, .97)), edge = $('#edge');
  tour.style.clipPath = t < 1 ? `inset(0 0 0 ${(1 - r) * 100}%)` : 'none'; edge.style.left = (1 - r) * 100 + '%'; edge.style.opacity = r > 0 && r < 1 ? 1 : 0;
  const want = toFrame(pos); frame += (want - frame) * (calm ? 1 : 1 - Math.exp(-dt * 13)); if (Math.abs(want - frame) < .4) frame = want;
  const q = clamp((pos - roomAt) / (H * .6)), live = t > .75 && frame < LAST - 2;
  if (t > .15) { showFrame(frame); if (tall) film.style.transform = `translateX(${clamp(W / 2 - key(FOCUS, frame) * film.offsetWidth, W - film.offsetWidth, 0)}px)`; }
  showCaps(frame, live && t > .98); if (t > .2) engine(frame, dt); mixer(frame, live);
  tach.style.opacity = live ? seg(t, .8, 1) * (1 - seg(frame, 1450, 1500)) : 0;
  if (frame > 1000) loadRoom();
  const inRoom = frame >= LAST - 1 && pos >= roomAt - 60; if (inRoom !== room._on) { room._on = inRoom; vis(room, inRoom); if (tall && inRoom) gsap.fromTo(room, { opacity:0 }, { opacity:1, duration:.6 }); }
  if (!cabin.hidden) drawInside(); else if (inRoom && !off) drawRoom(q); else if (carsIn && !inRoom) drawRoom(0);
}
$('#toRoom').onclick = () => { closeBay(); loadRoom(); const far = Math.abs(roomAt - pos) > H * 3; if (!far || calm) return goTo(roomAt + H * .7); curtain(() => { jump(roomAt + H * .7); }); };
$('#again').onclick = $('.logo').onclick = e => { e.preventDefault(); closeBay(); if (pos < 5) return go(0); curtain(() => { jump(0); }); };
const jump = y => { holdY = y; lenis ? lenis.scrollTo(y, { immediate:true, force:true }) : scrollTo(0, y); frame = toFrame(y); };
function curtain(fn) {
  if (calm) return fn(); const i = $('#intro'); i.style.visibility = 'visible'; i.style.opacity = 1; $('#intro p').style.opacity = 0;
  gsap.timeline({ onComplete:() => i.style.visibility = 'hidden' }).fromTo(i, { clipPath:'inset(0 100% 0 0)' }, { clipPath:'inset(0 0% 0 0)', duration:.5, ease:'power3.inOut' }).set('#intro path', { strokeDashoffset:0 }, 0).add(fn).to(i, { clipPath:'inset(0 0 0 100%)', duration:.6, ease:'power3.inOut' }, '+=.35');
}
if (!calm) new IntersectionObserver(es => es.forEach(e => e.isIntersecting && gsap.fromTo('footer>*', { y:40, opacity:0 }, { y:0, opacity:1, duration:.8, stagger:.1, ease:'power3.out' })), { threshold:.2 }).observe($('footer'));

/* ---------- start ---------- */
async function start() {
  const o = { v:0 }, pct = $('#pct'), show = () => pct.textContent = Math.round(o.v);
  const drawn = gsap.to('#intro path', { strokeDashoffset:0, duration:calm ? .01 : 1.3, stagger:calm ? 0 : .09, ease:'power2.inOut' });
  gsap.to(o, { v:88, duration:1.5, onUpdate:show }); lenis?.stop();
  setInk(0); tint(); setInfo(0); knob(0);
  await Promise.race([Promise.all([load(0), document.fonts.load('850 100px Archivo'), document.fonts.ready, drawn]), new Promise(r => setTimeout(r, 9000))]);
  gsap.killTweensOf(o); layout(); o.v = 100; show(); const s = slides[0]; gsap.set(s, { visibility:'visible' });
  const tl = gsap.timeline({ onComplete:() => { ready = true; lenis?.start(); } }), i = $('#intro');
  if (calm) { i.style.visibility = 'hidden'; ready = true; }
  else {
    tl.to('#intro p', { opacity:0, duration:.2 }).to('#intro svg', { scale:9, opacity:0, duration:.9, ease:'power3.in' }, 0).to(i, { opacity:0, duration:.45 }, .5).set(i, { visibility:'hidden' })
      .fromTo($('.car', s), { x:-W }, { x:0, duration:1.5, ease:'power3.out' }, .55).fromTo($$('img.c', s), { rotation:0 }, { keyframes:{ rotation:[0, .8, -.2, 0] }, transformOrigin:'50% 80%', duration:.9 }, 1.35);
    arrive(s, .55, tl);
  }
  gsap.ticker.add(tm => { lenis?.raf(tm * 1000); tick(); }); gsap.ticker.lagSmoothing(0);
  fetchFilm(); setTimeout(() => { load(1); load(6); }, 900);
}
let rz; addEventListener('resize', () => { if (tall && innerWidth === W) return; clearTimeout(rz); rz = setTimeout(() => { if (!roomAt || pos <= 0) { layout(); lenis?.resize(); return; } const f = pos > D ? frame : -1, r = pos >= roomAt; layout(); if (r) jump(roomAt + H * .7); else if (f >= 0) { for (let i = 1; i < 4; i++) if (f <= MAP[i][1]) { jump(lerp(MAP[i-1][0], MAP[i][0], seg(f, MAP[i-1][1], MAP[i][1]))); break; } } lenis?.resize(); }, 160); });
start();
})();
