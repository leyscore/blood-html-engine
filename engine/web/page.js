// Runs the engine in a browser, a worker or Node. The module imports nothing; this file only moves bytes in and out.
const enc = new TextEncoder(), dec = new TextDecoder()

export async function load(source) {
  const r = source instanceof URL || typeof source === 'string' ? await fetch(source) : source
  const { instance } = r instanceof Response ? await WebAssembly.instantiate(await r.arrayBuffer()) : await WebAssembly.instantiate(r)
  instance.exports.__wasm_call_ctors?.()
  return new Engine(instance.exports)
}

class Engine {
  constructor(x) { this.x = x }

  /** Calls `f` with each of `all` (a string or bytes) as an address and a length. */
  lend(all, f) {
    const args = [], held = []
    for (const a of all) {
      const b = typeof a === 'string' ? enc.encode(a) : a
      if (!b.length) { args.push(0, 0); continue }
      const p = this.x.blood_alloc(b.length, 16) >>> 0
      if (!p) throw new Error('out of memory')
      new Uint8Array(this.x.memory.buffer, p, b.length).set(b)
      held.push([p, b.length])
      args.push(p, b.length)
    }
    const r = f(...args)
    for (const [p, n] of held) this.x.blood_free(p, n)
    return r
  }

  /** Opens a page. `fetch(address)` gives the bytes of what it asks for, or nothing. */
  open(html, { base = 'about:blank', width = 1280, height = 800, fetch: get = fetchBytes } = {}) {
    const h = this.lend([html, base], (a, n, b, m) => this.x.page_open(a, n, b, m, width, height))
    if (!h) throw new Error('the page could not be opened')
    return new Page(this, h, get)
  }
}

class Page {
  constructor(e, h, get) { this.e = e; this.x = e.x; this.h = h; this.get = get; this.fonts = new Map() }

  /** Lists an installed font. `data` stays on this side until a text needs it. */
  font(name, data) {
    this.fonts.set(name, data)
    return this.e.lend([name, data], (...a) => this.x.page_font(this.h, ...a))
  }
  /** Another document, with the same fonts. */
  load(html, base = 'about:blank') { this.e.lend([html, base], (...a) => this.x.page_load(this.h, ...a)) }
  /** Another text of the same document: only what changed is done again. */
  become(html) { this.e.lend([html], (...a) => this.x.page_become(this.h, ...a)) }

  /** Brings what is missing and lays the page out. */
  async ready() {
    for (let turn = 0; turn < 200; turn++) {
      const n = this.x.page_advance(this.h) >>> 0
      if (!n) return
      const urls = dec.decode(this.read(n)).split('\n').filter(Boolean)
      const all = await Promise.all(urls.map(u => this.bring(u)))
      urls.forEach((u, i) => this.e.lend([u, all[i] ?? new Uint8Array()], (...a) => this.x.page_provide(this.h, ...a)))
    }
    throw new Error('the page keeps asking')
  }
  async bring(u) {
    const key = u.replace(/^(font|img):/, '')
    const own = this.fonts.get(key) ?? this.fonts.get(key.replace(/#\d+$/, ''))
    if (own && u.startsWith('font:')) return own
    try { return await this.get(key) } catch { return null }
  }

  /** The picture of the page: its window, or all of it. */
  paint({ scale = 1, full = false } = {}) {
    const n = this.x.page_paint(this.h, scale, full ? 1 : 0) >>> 0
    const px = this.read(n)
    return new ImageData(new Uint8ClampedArray(px.buffer), this.x.page_width(this.h), this.x.page_height(this.h))
  }
  read(n) {
    const p = this.x.blood_alloc(n, 16) >>> 0
    if (!p) throw new Error('out of memory')
    const got = this.x.page_read(this.h, p, n) >>> 0
    const out = new Uint8Array(this.x.memory.buffer, p, got).slice()
    this.x.blood_free(p, n)
    return out
  }

  // After a change, call `ready` again, then `paint`.
  resize(width, height) { this.x.page_resize(this.h, width, height) }
  setText(node, text) { this.e.lend([text], (...a) => this.x.page_set_text(this.h, node, ...a)) }
  setAttribute(node, name, value) { this.e.lend([name, value], (...a) => this.x.page_set_attribute(this.h, node, ...a)) }

  /** The node seen at a place, 0 when there is none. */
  at(x, y) { return this.x.page_hit(this.h, x, y) >>> 0 }
  /** The text written at a place, 0 when there is none, and its words. */
  textAt(x, y) { return this.x.page_hit_text(this.h, x, y) >>> 0 }
  text(node) { const n = this.x.page_text(this.h, node) >>> 0; return n ? dec.decode(this.read(n)) : '' }
  box(node) {
    const p = this.x.blood_alloc(32, 16) >>> 0
    const ok = this.x.page_box(this.h, node, p, 4)
    const [x, y, width, height] = new Float64Array(this.x.memory.buffer, p, 4)
    this.x.blood_free(p, 32)
    return ok ? { x, y, width, height } : null
  }
  close() { this.x.page_close(this.h); this.h = 0n }
}

async function fetchBytes(u) {
  const r = await fetch(u)
  return r.ok ? new Uint8Array(await r.arrayBuffer()) : null
}
