// Layer 3: "backend" checks. The site is static (no server code), so the only backend is the static host.
// Checks status codes, content-types, 404 behaviour, and that the deployed bytes equal the local files.
// Usage: node tests/deploy.test.js [baseUrl]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { suite } = require('./lib/tf');
const BASE = (process.argv[2] || 'https://ccna-mock-interview.onrender.com').replace(/\/$/, '');
const ROOT = path.resolve(__dirname, '..');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const PAGES = [['/', 'index.html', 'NetPrep'], ['/index.html', 'index.html', 'NetPrep'], ['/notes.html', 'notes.html', 'Notes'], ['/flashcards.html', 'flashcards.html', 'Flashcards'], ['/ccna-exam.html', 'ccna-exam.html', 'CCNA'], ['/scenarios.html', 'scenarios.html', 'Scenario Lab'], ['/terminal-lab.html', 'terminal-lab.html', 'Terminal Lab']];
(async () => {
  const { t, finish } = suite('deployed-site');
  const get = async (p, o) => { const t0 = Date.now(); const r = await fetch(BASE + p, o); const body = Buffer.from(await r.arrayBuffer()); return { r, body, ms: Date.now() - t0 }; };
  for (const [url, file, marker] of PAGES) {
    await t(`GET ${url} → 200 text/html`, async () => { const { r } = await get(url); if (r.status !== 200) throw new Error('status ' + r.status); if (!/text\/html/.test(r.headers.get('content-type') || '')) throw new Error(r.headers.get('content-type')); });
    await t(`GET ${url} body is identical to local ${file} (deployed = committed)`, async () => { const { body } = await get(url); const local = fs.readFileSync(path.join(ROOT, file)); if (sha(body) !== sha(local)) throw new Error(`deployed ${body.length}B ≠ local ${local.length}B (host may be serving an older commit, or local changes are not pushed yet)`); });
    await t(`GET ${url} contains page marker "${marker}" and a <title>`, async () => { const { body } = await get(url); const h = body.toString(); if (!h.includes(marker) || !/<title>[^<]+<\/title>/.test(h)) throw new Error('marker/title missing'); });
  }
  await t('unknown path returns 404 (not a soft 200)', async () => { const { r } = await get('/no-such-page-' + Date.now() + '.html'); if (r.status !== 404) throw new Error('status ' + r.status); });
  await t('HEAD request works', async () => { const { r } = await get('/', { method: 'HEAD' }); if (r.status !== 200) throw new Error('status ' + r.status); });
  await t('served over HTTPS', () => { if (!BASE.startsWith('https://')) throw new Error(BASE); });
  await t('response time under 5 s for each page (warm)', async () => { for (const [u] of PAGES) { const { ms } = await get(u); if (ms > 5000) throw new Error(u + ' ' + ms + 'ms'); } });
  await t('every relative link between pages resolves to a 200', async () => { const links = new Set(); for (const [, f] of PAGES) (fs.readFileSync(path.join(ROOT, f), 'utf8').match(/href="([^"#:]+\.html)"/g) || []).forEach(m => links.add(m.slice(6, -1))); for (const l of links) { const { r } = await get('/' + l); if (r.status !== 200) throw new Error(l + ' → ' + r.status); } if (links.size < 3) throw new Error('only ' + links.size + ' links found'); });
  await t('no server API exists: /api, /api/questions return 404 (documented as static-only)', async () => { for (const p of ['/api', '/api/questions']) { const { r } = await get(p); if (r.status !== 404) throw new Error(p + ' → ' + r.status); } });
  await t('only external dependency is Google Fonts (soft: falls back to system fonts); no external scripts/CSS/APIs', () => { for (const [, f] of PAGES) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); const ext = (h.match(/(?:src|href)="https?:\/\/[^"]+"/g) || []).filter(x => !/fonts\.(googleapis|gstatic)\.com|github\.com/.test(x)); if (ext.length || /<script[^>]+src=/.test(h)) throw new Error(f + ': ' + ext.join(',')); } });
  finish();
})().catch(e => { console.error(e); process.exit(1); });
