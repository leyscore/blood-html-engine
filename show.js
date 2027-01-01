// The rest of the page: the race, the walls of pages and the blood.
const RACE = {"This engine": [48.3, 63.4, 48.2, 52.0, 59.1, 55.7, 90.0, 30.7, 51.5, 38.7, 75.8, 40.7], "Blitz": [58.9, 69.5, 66.0, 71.8, 69.5, 81.8, 73.9, 56.8, 73.2, 58.8, 71.9, 77.2], "Servo": [174.6, 366.8, 249.0, 199.3, 254.9, 288.9, 344.4, 188.0, 271.4, 205.7, 282.9, 196.8], "Chromium": [260.5, 275.3, 274.2, 224.4, 278.0, 260.7, 468.2, 239.2, 269.0, 261.9, 253.2, 234.0]}
const LIKE = {"This engine": 57, "Blitz": 20, "Servo": 4}
const $ = i => document.getElementById(i), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- the race, in real time
const lanes = Object.entries(RACE).map(([name, ms], i) => {
  const row = el('div', i ? 'lane' : 'lane us'), cells = el('div', 'cells'), time = el('b', 'time', '0.0 s')
  for (const _ of ms) cells.append(el('i'))
  row.append(el('span', 'name', name), cells, time); $('race').append(row)
  const ends = []; let t = 0; for (const m of ms) ends.push(t += m)
  return { cells: [...cells.children], time, ends, total: t }
})
let start = 0
const show = t => lanes.forEach(l => { l.cells.forEach((c, i) => c.classList.toggle('on', l.ends[i] <= t)); l.time.textContent = (Math.min(t, l.total) / 1000).toFixed(1) + ' s'; l.time.classList.toggle('done', t >= l.total) })
const tick = now => { start ||= now; show(now - start); if (now - start < 3600) requestAnimationFrame(tick) }
const run = () => { start = 0; still ? show(1e6) : requestAnimationFrame(tick) }
$('again').onclick = run
const once = (e, f, m = '-25% 0px') => { const o = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { o.disconnect(); f() } }, { rootMargin: m }); o.observe(e) }
once($('race'), run)

// ---- one square for each page
for (const [name, n] of Object.entries(LIKE)) {
  const w = el('div', name === 'This engine' ? 'wall us' : 'wall'), g = el('div', 'grid')
  for (let i = 0; i < 57; i++) { const c = el('i', i < n ? 'on' : ''); c.style.transitionDelay = i * 14 + 'ms'; g.append(c) }
  const h = el('div', 'num'); h.append(el('b', '', n), ' of 57'); w.append(el('span', 'name', name), h, g); $('walls').append(w)
}
once($('walls'), () => $('walls').classList.add('in'))

// ---- the code
for (const b of document.querySelectorAll('[data-code]')) b.onclick = () => { for (const c of document.querySelectorAll('[data-code]')) { const on = c === b; c.setAttribute('aria-pressed', on); $(c.dataset.code).hidden = !on } }
$('copy').onclick = async () => { const p = $('web').hidden ? $('cli') : $('web'); try { await navigator.clipboard.writeText(p.textContent); $('copy').textContent = 'Copied' } catch { $('copy').textContent = 'Select it by hand' } setTimeout(() => { $('copy').textContent = 'Copy' }, 1500) }

// ---- blood in big pixels: a string of columns, hit by drops and by the pointer
const P = 8, C = ['#5c0408', '#8a0a0f', '#b30f14', '#e2232a', '#ff6b6e']
const DROP = ['....11....', '....11....', '...1111...', '...1111...', '..111111..', '.11111111.', '.11o11o11.', '.11111111.', '.11111111.', '..111111..', '...1..1...']
function blood(cv, { base, rain, who }) {
  const x = cv.getContext('2d'); let W, H, h, v, drops = [], seen = false, n = 0, at = .8, last = 0
  const size = () => { W = Math.ceil(cv.clientWidth / P); H = Math.ceil(cv.clientHeight / P); cv.width = W; cv.height = H; h = new Float32Array(W); v = new Float32Array(W); at = W < 90 ? .72 : .82; draw() }
  const hit = (i, p) => { i = Math.round(i); for (let k = -2; k <= 2; k++) if (i + k >= 0 && i + k < W) v[i + k] += p * (1 - Math.abs(k) / 3) }
  const top = i => Math.round(H * base - h[i] - 1.3 * Math.sin(i * .07 + n * .018) - .9 * Math.sin(i * .17 - n * .011))
  const px = (a, b, w, k, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, k) }
  function step() {
    n++
    for (let i = 0; i < W; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(W - 1, i + 1)]; v[i] = (v[i] + (l + r - 2 * h[i]) * .22 - h[i] * .006) * .985 }
    for (let i = 0; i < W; i++) h[i] = Math.max(-7, Math.min(7, h[i] + v[i]))
    if (Math.random() < rain * W / 170) drops.push({ x: Math.random() * W, y: -3, v: .15 })
    drops = drops.filter(d => { d.v += .045; d.y += d.v; if (d.y < top(Math.min(W - 1, Math.floor(d.x)))) return true; hit(d.x, -.9); return false })
  }
  function draw() {
    x.clearRect(0, 0, W, H)
    for (const d of drops) { const l = 1 + Math.round(d.v * 1.6); px(d.x, d.y - l, 1, l, C[1]); px(d.x, d.y, 1, 1, C[4]) }
    for (let i = 0; i < W; i++) { const y = top(i); px(i, y, 1, H - y, C[2]); px(i, y, 1, 1, C[4]); px(i, y + 1, 1, 2, C[3]) }
    if (who) { const a = Math.round(W * at), y = top(a) + 1, blink = n % 160 < 8; DROP.forEach((r, j) => [...r].forEach((p, i) => { if (p !== '.') px(a - 5 + i, y - DROP.length + j, 1, 1, p === 'o' && !blink ? '#5c0408' : '#f4efef') })) }
  }
  const loop = now => { if (!seen) return; if (now - last > 15) { last = now; step(); draw() } requestAnimationFrame(loop) }
  new ResizeObserver(size).observe(cv)
  if (still) return
  new IntersectionObserver(e => { const s = e.at(-1).isIntersecting; if (s && !seen) { seen = true; requestAnimationFrame(loop) } seen = s }).observe(cv)
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); if (e.clientY > r.top && e.clientY < r.bottom) hit((e.clientX - r.left) / P, -.22) }, { passive: true })
}
blood($('pool'), { base: .62, rain: .09, who: true })
blood($('pool2'), { base: .5, rain: .06, who: false })
