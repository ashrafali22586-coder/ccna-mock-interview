// WCAG contrast audit helper (prepended to every UI suite). audit() returns a list of problems; empty = all readable.
const _lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const _ratio = (a, b) => { const x = _lum(a), y = _lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const _parse = s => { const m = (s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
const _over = (top, base) => { const a = top[3]; return [0, 1, 2].map(i => top[i] * a + base[i] * (1 - a)).concat(1); };
function _bgs(el) { // possible background colours behind el (gradients give several)
  const chain = []; for (let e = el; e; e = e.parentElement) chain.push(e);
  let results = [[255, 255, 255, 1]];
  for (let i = chain.length - 1; i >= 0; i--) {
    const cs = getComputedStyle(chain[i]); const img = cs.backgroundImage;
    if (img && img !== 'none' && /gradient/.test(img)) { const cols = (img.match(/rgba?\([^)]+\)/g) || []).map(_parse).filter(Boolean); if (cols.length) { results = cols.flatMap(c => results.map(b => _over(c, b))); continue; } }
    const c = _parse(cs.backgroundColor); if (c && c[3] > 0) results = results.map(b => _over(c, b));
  } return results;
}
function audit(root) {
  const bad = []; const seen = new Set(); root = root || document.body;
  const els = [...root.querySelectorAll('*')].filter(e => e.getClientRects().length);
  els.forEach(el => {
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
    const isInput = el.matches('input[type=search],input[type=text],select');
    if (!own && !isInput) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden') return;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity); if (op < .9) { bad.push('opacity ' + op.toFixed(2) + ' on ' + el.tagName + '.' + el.className); return; }
    const fg = _parse(cs.color); if (!fg) return; const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700; const need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
    const worst = Math.min(..._bgs(el).map(b => _ratio(_over(fg, b), b)));
    if (worst < need) { const k = el.tagName + '.' + el.className + '|' + cs.color + '|' + worst.toFixed(1); if (!seen.has(k)) { seen.add(k); bad.push(`${el.tagName.toLowerCase()}.${el.className} "${(el.textContent || el.value || '').trim().slice(0, 25)}" ${worst.toFixed(2)}:1 (need ${need}) color ${cs.color}`); } }
  }); return bad;
}
