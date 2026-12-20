// Tiny test framework: t(name, fn); writes results/<suite>.json
const fs = require('fs'), path = require('path');
function suite(name) {
  const results = [];
  const t = (title, fn) => {
    const rec = e => results.push(e ? { name: title, ok: false, err: String(e && e.message || e) } : { name: title, ok: true });
    try { const r = fn(); if (r && typeof r.then === 'function') return r.then(v => { if (v === false) throw new Error('returned false'); rec(); }, rec); if (r === false) throw new Error('returned false'); rec(); }
    catch (e) { rec(e); }
  };
  const finish = () => {
    fs.mkdirSync(path.join(__dirname, '..', 'results'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, '..', 'results', name + '.json'), JSON.stringify({ suite: name, results }, null, 2));
    const bad = results.filter(r => !r.ok);
    console.log(`\n[${name}] ${results.length - bad.length}/${results.length} passed`);
    bad.forEach(b => console.log('  ✗', b.name, '→', b.err));
    if (bad.length) process.exitCode = 1;
    return bad.length;
  };
  return { t, finish, results };
}
const eq = (a, b, m) => { if (a !== b) throw new Error((m ? m + ': ' : '') + 'expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); };
const ok = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
module.exports = { suite, eq, ok };
