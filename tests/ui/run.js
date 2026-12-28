// Layer 2: real-browser UI tests. Loads each page in headless Chrome, injects a test suite that drives the DOM
// like a user (click / type / keyboard), and reads the results back with --dump-dom.
// Usage: node tests/ui/run.js   (set CHROME=/path/to/chrome if not on macOS default)
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(CHROME)) { console.error('Chrome not found. Set CHROME=...'); process.exit(2); }
const version = spawnSync(CHROME, ['--version']).stdout.toString().trim();
const SUITES = [
  { name: 'ui-index', page: 'index.html', file: 'index.ui.js' },
  { name: 'ui-subnetting', page: 'subnetting.html', file: 'subnetting.ui.js' },
  { name: 'ui-exam', page: 'ccna-exam.html', file: 'exam.ui.js' },
  { name: 'ui-scenarios', page: 'scenarios.html', file: 'scenarios.ui.js' },
  { name: 'ui-terminal', page: 'terminal-lab.html', file: 'terminal.ui.js' },
  { name: 'ui-notes-html', page: 'study/CCNA-Networking-Notes.html', file: 'notes.ui.js' },
  { name: 'ui-notes-html-dark', page: 'study/CCNA-Networking-Notes.html', file: 'notes.ui.js', dark: true },
  { name: 'ui-flashcards', page: 'study/CCNA-Flashcards.html', file: 'flash.ui.js' },
  { name: 'ui-flashcards-dark', page: 'study/CCNA-Flashcards.html', file: 'flash.ui.js', dark: true }
];
const EARLY = d => `<script>window.__DARK=${d};window.__ERR=[];addEventListener('error',function(e){__ERR.push(String(e.message))});addEventListener('unhandledrejection',function(e){__ERR.push(String(e.reason))});</script>`;
const harness = suite => `<script>
(async()=>{
  window.__R=[];
  const t=async(name,fn)=>{ try{ const r=await fn(); if(r===false) throw new Error('returned false'); __R.push({name,ok:true}); }catch(e){ __R.push({name,ok:false,err:String(e&&e.message||e)}); } };
  const eq=(a,b,m)=>{ if(a!==b) throw new Error((m?m+': ':'')+'expected '+JSON.stringify(b)+' got '+JSON.stringify(a)); };
  const ok=(c,m)=>{ if(!c) throw new Error(m||'assertion failed'); };
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const $$=s=>[...document.querySelectorAll(s)];
  const vis=id=>!document.getElementById(id).classList.contains('hidden');
  const txt=id=>document.getElementById(id).textContent;
  try{ await (async()=>{ ${suite}
  })(); }catch(e){ __R.push({name:'SUITE CRASHED',ok:false,err:String(e&&e.stack||e)}); }
  await t('no uncaught JavaScript errors during the run', ()=>{ if(__ERR.length) throw new Error(__ERR.slice(0,3).join(' | ')); });
  document.body.innerHTML='<pre id="__RESULT__">'+JSON.stringify(__R).replace(/</g,'\\\\u003c')+'</pre>';
})();
<\/script>`;
let failed = 0; const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'netprep-ui-'));
const only = process.argv[2];
for (const s of SUITES) {
  if (only && !s.name.includes(only)) continue;
  if (!fs.existsSync(path.join(ROOT, s.page))) { console.log(`\n[${s.name}] SKIPPED (${s.page} is not in this checkout)`); continue; }
  let html = fs.readFileSync(path.join(ROOT, s.page), 'utf8');
  const suiteCode = fs.readFileSync(path.join(__dirname, '_contrast.js'), 'utf8') + fs.readFileSync(path.join(__dirname, s.file), 'utf8');
  if (/study\//.test(s.page)) html = html.replace(/@media\s*\(prefers-color-scheme:\s*dark\)/g, s.dark ? '@media all' : '@media not all'); // force the scheme under test
  html = html.replace('<head>', () => '<head>' + EARLY(!!s.dark)).replace(/<\/body>\s*<\/html>\s*$/, () => harness(suiteCode) + '</body></html>');
  const f = path.join(tmp, path.basename(s.page)); fs.writeFileSync(f, html);
  const t0 = Date.now();
  const r = spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + path.join(tmp, 'profile-' + s.name), '--virtual-time-budget=240000', '--dump-dom', 'file://' + f], { maxBuffer: 1 << 28, timeout: 280000 });
  const out = r.stdout.toString(); const m = out.match(/<pre id="__RESULT__">([\s\S]*?)<\/pre>/);
  if (!m) { console.log(`\n[${s.name}] NO RESULT (chrome exit ${r.status}) ${r.stderr.toString().slice(0, 300)}`); failed++; continue; }
  const txt = m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  const results = JSON.parse(txt); const bad = results.filter(x => !x.ok);
  fs.writeFileSync(path.join(ROOT, 'tests', 'results', s.name + '.json'), JSON.stringify({ suite: s.name, chrome: version, seconds: Math.round((Date.now() - t0) / 1000), results }, null, 2));
  console.log(`\n[${s.name}] ${results.length - bad.length}/${results.length} passed  (${Math.round((Date.now() - t0) / 1000)}s)`);
  bad.forEach(b => console.log('  ✗', b.name, '→', b.err)); failed += bad.length;
}
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
