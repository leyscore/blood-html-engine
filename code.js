// A small code editor: a plain textarea, with its text in colour behind it, line numbers and the line the cursor is on.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const s = (c, t) => t && `<span class="${c}">${esc(t)}</span>`
const value = t => t.replace(/(#[0-9a-f]{3,8}\b)|("[^"]*"?|'[^']*'?)|(--[\w-]+)|([\w-]+)(?=\()|(-?\d*\.?\d+(?:%|[a-z]+)?)(?![\w-])|([^#"'\-\w.]+|.)/gi, (m, hex, str, v, fn, n) =>
  hex ? `<span class="n" style="text-decoration:underline 2px ${hex};text-underline-offset:3px">${hex}</span>` : str ? s('s', str) : v ? s('v', v) : fn ? s('f', fn) : n ? s('n', n) : esc(m))
const decl = t => t.replace(/([\w-]+)(\s*:)((?:"[^"]*"|'[^']*'|[^;"'])*)|([^\w-]+|.)/g, (m, k, c, v, rest) => k ? s('p', k) + esc(c) + value(v) : esc(rest ?? m))
const css = t => t.replace(/(\/\*[\s\S]*?(?:\*\/|$))|([^{};]+)(?=\{)|([^{}]+)|([{}])/g, (m, note, sel, body, b) =>
  note ? s('c', note) : sel ? s(sel.trim()[0] === '@' ? 'k' : 'l', sel) : body ? decl(body) : esc(b))
const attrs = t => t.replace(/([\w:-]+)(\s*=\s*)("[^"]*"?|'[^']*'?|[^\s>]+)|([\w:-]+)|([^\w:-]+)/g, (m, k, eq, v, only, rest) => {
  if (only) return s('a', only)
  if (!k) return esc(rest)
  const q = /^["']/.test(v) ? v[0] : '', end = q && v.length > 1 && v.endsWith(q) ? q : ''
  return s('a', k) + esc(eq) + (k === 'style' ? esc(q) + decl(v.slice(q.length, v.length - end.length)) + esc(end) : s('s', v))
})
/** The HTML source `t`, in colour. */
export const colour = t => t.replace(/(<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>?)|(<style[^>]*>)([\s\S]*?)(?=<\/style|$)|(<\/?)([\w-]+)((?:"[^"]*"|'[^']*'|[^>"'])*)(>?)|(&[\w#]+;)|([^<&]+|[<&])/gi,
  (m, note, open, sheet, lt, tag, at, gt, ent) => note ? s('c', note) : open ? s('b', '<') + s('t', 'style') + s('b', open.slice(6)) + css(sheet)
    : lt ? s('b', lt) + s('t', tag) + attrs(at) + s('b', gt) : ent ? s('n', ent) : esc(m))

export function editor(box, where) {
  const area = box.querySelector('textarea'), ink = box.querySelector('pre'), nums = box.querySelector('.nums'), line = box.querySelector('.line')
  const H = 20, TOP = 14
  let count = 0, active = -1, last = null
  const move = () => { ink.style.transform = `translate(${-area.scrollLeft}px,${-area.scrollTop}px)`; nums.style.transform = `translateY(${-area.scrollTop}px)`; line.style.transform = `translateY(${TOP + active * H - area.scrollTop}px)` }
  const at = k => { const b = area.value.slice(0, k); return [b.split('\n').length - 1, k - b.lastIndexOf('\n') - 1] }
  const mark = (l, c) => {
    if (l !== active) { nums.children[active]?.classList.remove('on'); active = l; nums.children[l]?.classList.add('on') }
    where.textContent = `Ln ${l + 1}, Col ${c + 1}`; move()
  }
  const paint = () => {
    if (area.value === last) return
    last = area.value; ink.innerHTML = colour(last) + '\n'
    const n = last.split('\n').length
    for (; count < n; count++) { const d = document.createElement('div'); d.textContent = count + 1; nums.append(d) }
    for (; count > n; count--) nums.lastChild.remove()
    nums.children[active]?.classList.add('on')
  }
  const caret = () => { if (document.activeElement === area) mark(...at(area.selectionDirection === 'backward' ? area.selectionStart : area.selectionEnd)) }
  area.addEventListener('scroll', move, { passive: true })
  area.addEventListener('input', () => { paint(); caret() })
  document.addEventListener('selectionchange', caret); area.addEventListener('selectionchange', caret)
  area.addEventListener('keydown', e => {   // a new line starts under the one before
    if (e.key !== 'Enter' || e.isComposing || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    const b = area.value.slice(0, area.selectionStart)
    document.execCommand('insertText', false, '\n' + b.slice(b.lastIndexOf('\n') + 1).match(/^ */)[0])
  })
  return {
    /** Shows the text again after the page changed it. */
    paint,
    top() { area.scrollTop = area.scrollLeft = 0; mark(0, 0) },
    /** Brings the character `k` into view and lights its line. */
    show(k) {
      const [l, c] = at(k), y = TOP + l * H, x = c * (ink.firstElementChild ? wide() : 8)
      mark(l, c)
      area.scrollTo({ top: y > area.scrollTop + 40 && y < area.scrollTop + area.clientHeight - 60 ? area.scrollTop : y - area.clientHeight / 2, left: Math.max(0, x - area.clientWidth * .45), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
  }
  function wide() { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(area).font; return c.measureText('0').width }
}
