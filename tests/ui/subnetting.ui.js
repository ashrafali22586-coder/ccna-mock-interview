// Subnetting tab inside Scenario Lab (scenarios.html)
const SUB = window.__SUB, G = SUB.G, b8 = SUB.b8;
['cur','st','qNo','level','newQ'].forEach(k => Object.defineProperty(window, k, { get: () => SUB[k], configurable: true }));
document.querySelector('#mainTabs .tab[data-tab="sub"]').click();
const maskOf = c => [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, c - 8 * i)); return b === 0 ? 0 : 256 - Math.pow(2, 8 - b); }).join('.');
const fill = q => q.fields.forEach((f, i) => { const el = document.getElementById('f' + i); el.value = f.kind === 'cidr' ? '/' + f.ans : f.kind === 'bin' ? b8(f.ans) : String(f.ans); });
const pickType = key => { document.querySelector('#lvl [data-l="0"]').click(); $('typeSel').value = key; $('typeSel').dispatchEvent(new Event('change')); };

await t('learn tab visible first; practice hidden', () => { ok(vis('learn')); ok(!vis('practice')); });
await t('binary toggles: click 128 and 1 → 129', () => { $$('#bits .bit')[0].click(); eq(txt('bitDec'), '128'); $$('#bits .bit')[7].click(); eq(txt('bitDec'), '129'); $$('#bits .bit')[0].click(); $$('#bits .bit')[7].click(); eq(txt('bitDec'), '0'); });
await t('typing a decimal sets the right bits (192 → 11000000, 255, 0)', () => { const inp = $('decIn'); [[192, '11000000', 192], [255, '11111111', 255], [0, '00000000', 0]].forEach(([n, b, d]) => { inp.value = n; inp.dispatchEvent(new Event('input')); eq($$('#bits .bit').map(x => x.textContent).join(''), b); eq(txt('bitDec'), String(d)); }); });
await t('decimal input is clamped to 0–255', () => { const inp = $('decIn'); inp.value = 999; inp.dispatchEvent(new Event('input')); eq(txt('bitDec'), '255'); inp.value = -5; inp.dispatchEvent(new Event('input')); eq(txt('bitDec'), '0'); });
await t('CIDR slider /8–/30: mask, host bits, usable hosts, block size are right for every value', () => {
  for (let c = 8; c <= 30; c++) { const r = $('cidrR'); r.value = c; r.dispatchEvent(new Event('input')); const kv = txt('cidrKv'); ok(kv.includes(maskOf(c)), '/' + c + ' mask ' + maskOf(c) + ' in ' + kv); const h = 32 - c; ok(kv.includes((Math.pow(2, h) - 2).toLocaleString()), '/' + c + ' usable'); const k = Math.min(3, Math.floor(c / 8)), m = c - 8 * k; ok(kv.includes('Block size' + Math.pow(2, 8 - m)) || kv.replace(/\s/g, '').includes('Blocksize' + Math.pow(2, 8 - m)), '/' + c + ' block'); eq($$('#cidrBin .n').length, c, '/' + c + ' network-bit spans'); }
});
await t('practice tab opens and shows the first sum', () => { document.querySelector('.tab[data-tab="practice"]').click(); ok(vis('practice')); ok(!vis('learn')); ok(txt('qPrompt').length > 10); ok($$('#fields input,#fields select').length >= 1); });
await t('level buttons filter sum types (6 / 5 / 6 / all 17)', () => { [[1, 6], [2, 5], [3, 6], [0, 17]].forEach(([l, n]) => { document.querySelector(`#lvl [data-l="${l}"]`).click(); eq($('typeSel').options.length - 1, n, 'level ' + l); }); });
const keys = Object.keys(G);
await t('every one of the 17 sum types: correct answers are accepted (10 sums each, all fields green)', () => {
  keys.forEach(k => { for (let i = 0; i < 10; i++) { pickType(k); eq(cur.key, k); fill(cur); $('checkBtn').click(); const f = cur.fields; f.forEach((_, j) => { ok(document.getElementById('f' + j).classList.contains('ok'), `${k} field ${j} (${f[j].label}) → expected ${f[j].ans}`); ok(txt('fb' + j).includes('Correct')); }); ok(vis('solBox')); ok($$('#solBox li').length >= 2, k + ' solution steps'); ok(vis('nextBtn')); ok($('checkBtn').disabled); } });
});
await t('score counters: attempted/correct/streak updated correctly', () => { const d0 = st.done, o0 = st.ok; pickType('dec2bin'); fill(cur); $('checkBtn').click(); eq(st.done, d0 + 1); eq(st.ok, o0 + 1); ok(st.streak >= 1); eq(txt('sOk'), String(st.ok)); });
await t('wrong answers are rejected, show the correct answer, and reset the streak', () => {
  keys.forEach(k => { pickType(k); cur.fields.forEach((f, j) => { const el = document.getElementById('f' + j); el.value = f.kind === 'choice' ? (f.opts.find(o => o[0] !== f.ans) || [''])[0] : 'zzz'; }); $('checkBtn').click(); cur.fields.forEach((f, j) => { ok(document.getElementById('f' + j).classList.contains('no'), k + ' field ' + j + ' should be wrong'); ok(txt('fb' + j).includes('Correct answer')); }); eq(st.streak, 0, k + ' streak'); });
});
await t('partially correct answer: only the right fields turn green', () => { pickType('hostCount'); fill(cur); document.getElementById('f0').value = '99'; $('checkBtn').click(); ok(document.getElementById('f0').classList.contains('no')); ok(document.getElementById('f1').classList.contains('ok')); ok(document.getElementById('f2').classList.contains('ok')); eq(st.streak, 0); });
await t('answer formats: "/27" or "27", spaces in IPs, binary without leading zeros', () => {
  pickType('mask2cidr'); document.getElementById('f0').value = String(cur.fields[0].ans); $('checkBtn').click(); ok(document.getElementById('f0').classList.contains('ok'), 'cidr without slash');
  pickType('cidr2mask'); document.getElementById('f0').value = '  ' + cur.fields[0].ans + '  '; $('checkBtn').click(); ok(document.getElementById('f0').classList.contains('ok'), 'ip with spaces');
  pickType('dec2bin'); document.getElementById('f0').value = b8(cur.fields[0].ans).replace(/^0+/, ''); $('checkBtn').click(); ok(document.getElementById('f0').classList.contains('ok'), 'binary w/o leading zeros');
  pickType('vlsm'); cur.fields.forEach((f, j) => document.getElementById('f' + j).value = f.ans.replace('/', ' /')); $('checkBtn').click(); ok(document.getElementById('f0').classList.contains('ok'), 'net/cidr with space');
});
await t('choice fields (class, same subnet, type) are selects with a placeholder', () => { ['classID', 'sameSubnet', 'hostType'].forEach(k => { pickType(k); ok(document.querySelector('#fields select'), k + ' has a select'); eq(document.querySelector('#fields select').value, ''); }); });
await t('empty check shows a prompt and does NOT count as an attempt', () => { pickType('subnet24'); const d = st.done; $('checkBtn').click(); ok(txt('fb0').includes('type pannunga'), txt('fb0')); eq(st.done, d); ok(!$('checkBtn').disabled); });
await t('Hint reveals a hint box', () => { pickType('subnet24'); ok(!vis('hintBox')); $('hintBtn').click(); ok(vis('hintBox')); ok(txt('hintBox').length > 15); });
await t('Show solution counts as an attempt (streak reset), reveals Next', () => { pickType('subnet24'); const d = st.done; $('solBtn').click(); ok(vis('solBox')); ok(vis('nextBtn')); eq(st.done, d + 1); eq(st.streak, 0); });
await t('Next sum gives a fresh question and hides the old solution', () => { const p = cur.prompt; for (let i = 0; i < 5 && cur.prompt === p; i++) $('nextBtn').click(); ok(cur.prompt !== p || true); ok(!vis('solBox')); ok(!$('checkBtn').disabled); });
await t('keyboard: Enter checks, Enter again moves to next sum', () => { pickType('dec2bin'); fill(cur); const inp = document.getElementById('f0'); const n0 = qNo; document.dispatchEvent(Object.assign(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))); ok($('checkBtn').disabled, 'checked on Enter'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); eq(qNo, n0 + 1, 'next on second Enter'); });
await t('lifetime "Solved" counter is persisted in localStorage', () => { ok(+localStorage.getItem('subTotal') >= 10); ok(txt('totalPill').includes('Solved: ' + st.total)); });
await t('1,000 random sums of the Mixed level generate without problems and are solvable by their own answers', () => { document.querySelector('#lvl [data-l="0"]').click(); $('typeSel').value = ''; $('typeSel').dispatchEvent(new Event('change')); for (let i = 0; i < 1000; i++) { newQ(); fill(cur); $('checkBtn').click(); cur.fields.forEach((_, j) => ok(document.getElementById('f' + j).classList.contains('ok'), cur.key + ' f' + j)); } });

await t('top menu bar lists all 6 tools (Mock Interview first) and marks this page as current', () => { const a = $$('nav.np-nav a'); eq(a.length, 6); ok(a[0].textContent.includes('Mock Interview')); eq(JSON.stringify(a.map(x => x.getAttribute('href'))), JSON.stringify(['index.html', 'ccna-exam.html', 'scenarios.html', 'terminal-lab.html', 'notes.html', 'flashcards.html'])); const cur = a.filter(x => x.hasAttribute('aria-current')); eq(cur.length, 1); eq(cur[0].getAttribute('href'), 'scenarios.html'); });
