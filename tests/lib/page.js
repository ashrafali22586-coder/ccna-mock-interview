// Helpers shared by all tests: read a page, extract its inline <script>, slice sections.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function script(file) {
  const h = read(file);
  const m = h.match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error('no inline <script> in ' + file);
  return m[1];
}
// slice(js, startMarker, endMarker) -> text between two section markers
function slice(js, a, b) {
  const i = js.indexOf(a), j = b ? js.indexOf(b) : js.length;
  if (i < 0 || j < 0) throw new Error('marker not found: ' + (i < 0 ? a : b));
  return js.slice(i, j);
}
// run(code, body): evaluate `code` (page data/logic) then `body` in one function scope
const run = (code, body) => new Function(code + '\n' + body)();
module.exports = { ROOT, read, script, slice, run };
