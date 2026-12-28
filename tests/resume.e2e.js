// Opt-in: real PDF resume -> text (pdf.js from CDN, needs internet) -> topics. node tests/resume.e2e.js
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..'); const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8778);
const ch = spawn(CHROME, ['--headless=new', '--disable-gpu', '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'res-e2e-')), '--remote-debugging-port=9335', 'about:blank'], { stdio: 'ignore' });
const get = u => new Promise(r => http.get(u, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(JSON.parse(b))); }).on('error', () => r(null)));
const done = c => { try { ch.kill(); srv.close(); } catch (_) { } process.exit(c); };
(async () => {
  let t; for (let i = 0; i < 40; i++) { t = await get('http://127.0.0.1:9335/json'); if (t && t.length) break; await new Promise(r => setTimeout(r, 500)); }
  const ws = new WebSocket(t.find(x => x.type === 'page').webSocketDebuggerUrl); let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
  await new Promise(r => ws.onopen = r); const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const m = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (m.result.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails).slice(0, 300)); return m.result.result.value; };
  await send('Page.enable'); await send('Page.navigate', { url: 'http://127.0.0.1:8778/' }); await new Promise(r => setTimeout(r, 2500));
  const out = await ev(`(async()=>{ const b=await (await fetch('/tests/fixtures/resume-sample.pdf')).blob(); const f=new File([b],'resume.pdf',{type:'application/pdf'}); const dt=new DataTransfer(); dt.items.add(f); $('resFile').files=dt.files; document.querySelector('.tab[data-tab="res"]').click(); $('resFile').dispatchEvent(new Event('change')); for(let i=0;i<60&&!$('resTxt').value;i++) await new Promise(r=>setTimeout(r,500)); $('resBtn').click(); return JSON.stringify({text:$('resTxt').value.slice(0,120), msg:$('resMsg').textContent, topics:[...S.sel].sort()}); })()`);
  console.log(out); const o = JSON.parse(out);
  const need = ['py', 'ml', 'llm', 'sql', 'dock', 'cloud', 'git', 'api'].filter(x => !o.topics.includes(x));
  console.log(need.length ? 'FAIL – missing topics: ' + need.join(',') : 'PASS – PDF read and skills detected'); done(need.length ? 1 : 0);
})().catch(e => { console.error('ERROR', e.message); done(2); });
