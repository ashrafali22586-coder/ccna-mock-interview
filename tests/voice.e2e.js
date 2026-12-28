// Opt-in end-to-end voice test (needs internet for the first Whisper model download, ~80 MB, then cached in the temp profile):
//   node tests/voice.e2e.js
// getUserMedia is replaced by a stream that plays tests/fixtures/voice-networking.wav (Chrome's fake-file mic is silent on macOS),
// the real interview page records it with MediaRecorder, decodes + transcribes it with Whisper and must hear the right technical words.
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..'), WAV = path.join(__dirname, 'fixtures', 'voice-networking.wav');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8777);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-e2e-'));
const ch = spawn(CHROME, ['--headless=new', '--disable-gpu', '--user-data-dir=' + prof, '--remote-debugging-port=9334', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const get = u => new Promise(r => http.get(u, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(JSON.parse(b))); }).on('error', () => r(null)));
const done = code => { try { ch.kill(); srv.close(); } catch (_) { } process.exit(code); };
(async () => {
  let t; for (let i = 0; i < 40; i++) { t = await get('http://127.0.0.1:9334/json'); if (t && t.length) break; await new Promise(r => setTimeout(r, 500)); }
  const ws = new WebSocket(t.find(x => x.type === 'page').webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
  await new Promise(r => ws.onopen = r);
  const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const ev = async expr => { const m = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (m.result.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails).slice(0, 300)); return m.result.result.value; };
  await send('Page.enable'); await send('Page.navigate', { url: 'http://127.0.0.1:8777/' }); await new Promise(r => setTimeout(r, 2500));
  const dur = (fs.statSync(WAV).size - 44) / 32000;
  console.log('voice engine:', await ev('window.__VOICE.key'), '| clip', dur.toFixed(1) + 's');
  await ev(`(async()=>{ const buf=await (await fetch('/tests/fixtures/voice-networking.wav')).arrayBuffer(); const ac=new AudioContext(); await ac.resume(); const ab=await ac.decodeAudioData(buf); navigator.mediaDevices.getUserMedia=async()=>{ const d=ac.createMediaStreamDestination(); const src=ac.createBufferSource(); src.buffer=ab; src.connect(d); src.start(); return d.stream; }; return ab.duration; })()`);
  await ev(`(async()=>{ $('ttsToggle').checked=false; S.sel=new Set(['rt','sw','hr']); renderMix(); $('startBtn').click(); await new Promise(r=>setTimeout(r,500)); $('recBtn').click(); await new Promise(r=>setTimeout(r,${Math.ceil(dur * 1000) + 1500})); $('recBtn').click(); return 'stopped'; })()`);
  let ans = ''; const t0 = Date.now();
  for (let i = 0; i < 180; i++) { await new Promise(r => setTimeout(r, 1000)); ans = await ev(`$('answerBox').value`); const st = await ev(`$('recStatus').textContent`); if (ans || /❌|fail/i.test(st)) { console.log('status:', st); break; } }
  console.log('transcript (' + Math.round((Date.now() - t0) / 1000) + 's incl. model download):', JSON.stringify(ans));
  const low = ans.toLowerCase(); const need = ['vlan', 'trunk', 'ospf', 'link state'].filter(k => !low.includes(k));
  console.log(need.length ? 'FAIL – missing: ' + need.join(', ') : 'PASS – all key terms heard (vlan, trunk, ospf, link state)');
  done(need.length ? 1 : 0);
})().catch(e => { console.error('ERROR', e.message); done(2); });
