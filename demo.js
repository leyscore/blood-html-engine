// The live page: what you type goes to the engine, and its pixels to the canvas.
import { load } from './page.js'
import { samples } from './samples.js?v=3'
import { editor } from './code.js?v=3'
const $ = i => document.getElementById(i), canvas = $('canvas'), view = $('view'), source = $('source'), edit = $('edit'), mark = $('mark'), frame = $('frame')
const fontFiles = ['inter.woff2', 'inter-symbols.woff2', 'gelasio-400.woff2', 'gelasio-500.woff2', 'gelasio-700.woff2'], files = new Map()
const bytes = async u => new Uint8Array(await (await fetch(u)).arrayBuffer())
const data = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return 'data:font/woff2;base64,' + btoa(s) }
const code = editor($('code'), $('at'))
let page, now, ratio = 1, turn = 0, timer, target = 0, late

const say = t => { $('say').textContent = t }
const where = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / ratio, (e.clientY - r.top) / ratio] }
const put = (el, b) => { el.style.left = b.x * ratio + 'px'; el.style.top = b.y * ratio + 'px' }

async function draw(change) {
  const mine = ++turn
  ratio = view.clientWidth / now.width
  const a = performance.now()
  change?.()
  await page.ready()
  if (mine !== turn) return
  const b = performance.now()
  const im = page.paint({ scale: Math.min(ratio * devicePixelRatio, 2), full: true })
  const c = performance.now()
  canvas.width = im.width; canvas.height = im.height
  canvas.getContext('2d').putImageData(im, 0, 0)
  say(`Laid out in ${(b - a).toFixed(1)} ms, drawn in ${(c - b).toFixed(1)} ms. ${im.width} × ${im.height} pixels.`)
  clearTimeout(late); late = setTimeout(showBrowser, shown ? 90 : 0)
}
// The same page in a frame of this browser. Each new source gets a new frame, which takes the place of the last one once it is
// loaded; frames are never hidden with `display`, which can leave them white when they come back.
let shown = null, coming = null
function showBrowser() {
  let h = source.value
  for (const [f, b] of files) h = h.replaceAll(`url(${f})`, `url(${b.data ??= data(b.raw)})`)
  const fit = f => { f.style.width = now.width + 'px'; f.style.height = canvas.clientHeight / ratio + 'px'; f.style.transform = `scale(${ratio})` }
  if (shown?.html === h) { coming?.remove(); coming = null; return fit(shown) }
  if (coming?.html === h) return fit(coming)
  coming?.remove()
  const f = coming = document.createElement('iframe')
  f.html = h; f.title = 'The same page, drawn by your browser'; f.tabIndex = -1
  f.setAttribute('sandbox', 'allow-same-origin')   // no scripts
  f.onload = async () => { await f.contentDocument?.fonts.ready; if (f !== coming) return; f.classList.add('on'); shown?.remove(); shown = f; coming = null }
  f.srcdoc = h; fit(f); frame.append(f)
}
function pick(s) {
  now = s; source.value = s.html; code.paint(); code.top(); close()
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.id === s.id)
  return draw(() => { page.load(s.html); page.resize(s.width, s.height) })
}
// The bar: the engine's pixels on its left, the browser's on its right.
const bar = $('bar')
function cut(k) {
  k = Math.max(0, Math.min(100, k))
  view.style.setProperty('--cut', k + '%'); bar.setAttribute('aria-valuenow', Math.round(k))
  const w = view.clientWidth * k / 100
  view.classList.toggle('left', w < 122); view.classList.toggle('right', view.clientWidth - w < 130)
}
bar.addEventListener('pointerdown', e => { bar.setPointerCapture(e.pointerId); close(); mark.hidden = true })
bar.addEventListener('pointermove', e => { if (!bar.hasPointerCapture(e.pointerId)) return; const r = view.getBoundingClientRect(); cut((e.clientX - r.left) / r.width * 100) })
bar.addEventListener('keydown', e => {
  const k = +bar.getAttribute('aria-valuenow'), to = { ArrowLeft: k - 4, ArrowRight: k + 4, Home: 0, End: 100 }[e.key]
  if (to != null) { e.preventDefault(); cut(to) }
})
function close() { edit.hidden = true; target = 0 }

// The place in the source of a text seen on the page: the same words may be there several times.
function place(node) {
  const t = page.text(node), at = []
  let k = 0
  for (let n = 1; n < node; n++) if (page.text(n) === t) k++
  for (let i = source.value.indexOf('>' + t + '<'); i >= 0; i = source.value.indexOf('>' + t + '<', i + 1)) at.push(i + 1)
  return k < at.length ? [at[k], at[k] + t.length] : null
}
let span = null
canvas.addEventListener('pointermove', e => {
  if (!page || target) return
  const n = page.textAt(...where(e)), b = n && page.box(n)
  mark.hidden = !b; canvas.style.cursor = b ? 'text' : 'default'
  if (b) { put(mark, b); mark.style.width = b.width * ratio + 'px'; mark.style.height = b.height * ratio + 'px' }
})
canvas.addEventListener('pointerleave', () => { if (!target) mark.hidden = true })
let around = ['', '']   // the spaces beside a text stay when it is retyped
canvas.addEventListener('click', e => {
  const n = page?.textAt(...where(e)), b = n && page.box(n)
  close(); mark.hidden = true
  if (!b || !(span = place(n))) return
  const text = page.text(n); around = [text.match(/^\s*/)[0], text.match(/\s*$/)[0]]
  target = n; edit.value = text.trim(); edit.hidden = false
  const w = Math.min(Math.max(b.width * ratio + 40, 180), view.clientWidth)
  edit.style.width = w + 'px'
  put(edit, { x: Math.max(0, Math.min(b.x, (view.clientWidth - w) / ratio)), y: b.y + b.height + 46 / ratio < view.clientHeight / ratio ? b.y + b.height + 6 / ratio : Math.max(0, b.y - 50 / ratio) })
  edit.focus({ preventScroll: true }); edit.select(); code.show(span[0])
})
edit.addEventListener('input', () => {
  const t = (around[0] + edit.value + around[1]).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  source.value = source.value.slice(0, span[0]) + t + source.value.slice(span[1]); span[1] = span[0] + t.length; code.paint(); code.show(span[1])
  draw(() => page.become(source.value))
})
edit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') close() })
edit.addEventListener('blur', close)
source.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => draw(() => page.become(source.value)), 60) })
for (const s of samples) { const b = document.createElement('button'); b.textContent = s.name; b.dataset.id = s.id; b.onclick = () => pick(s); $('tabs').append(b) }

try {
  const [engine, sans, serif] = await Promise.all([load('./engine.wasm'), bytes('./LiberationSans-Regular.ttf'), bytes('./LiberationSerif-Regular.ttf'),
    ...fontFiles.map(async f => files.set(f, { raw: await bytes('./' + f) }))])
  page = engine.open('<p>', { fetch: async u => files.get(u.split('/').pop())?.raw ?? null })
  page.font('sans', sans); page.font('serif', serif)
  let last
  await pick(samples[0])
  new ResizeObserver(() => { const w = view.clientWidth; if (last && w !== last) draw(); last = w }).observe(view)
} catch (e) { say('The engine could not start here: ' + e.message) }
