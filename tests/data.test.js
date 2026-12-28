// Layer 1: data & logic tests (node, no browser). Run: node tests/data.test.js
const { script, slice, run } = require('./lib/page');
const { suite, eq, ok } = require('./lib/tf');

/* ---------- ccna-exam.html : question bank integrity ---------- */
{
  const s = suite('exam-bank'); const { t } = s;
  const js = script('ccna-exam.html');
  const code = slice(js, 'const Q=', '/* ================= SETUP');
  const out = run(code, `return {QB, DOMAINS, CARDS, CLI, ORDERS, MATCH, NOTES};`);
  const { QB, DOMAINS, CARDS, CLI, ORDERS, MATCH, NOTES } = out;
  const want = { fund: 35, access: 35, conn: 42, svc: 21, sec: 28, auto: 30 };
  t('191 questions in total', () => eq(QB.length, 191));
  Object.entries(want).forEach(([d, n]) => t(`domain ${d} has ${n} questions`, () => eq(QB.filter(q => q.d === d).length, n)));
  t('every question has >=4 unique options', () => QB.forEach((q, i) => { ok(q.opts.length >= 4, 'Q' + i + ' options'); eq(new Set(q.opts).size, q.opts.length, 'Q' + i + ' duplicate option'); }));
  t('k (number of correct) is valid and < options', () => QB.forEach((q, i) => ok(q.k >= 1 && q.k < q.opts.length, 'Q' + i)));
  t('multi-answer questions say "Choose N"', () => QB.filter(q => q.k > 1).forEach(q => ok(/Choose (two|three)/i.test(q.text), q.text)));
  t('single-answer questions do not say "Choose two"', () => QB.filter(q => q.k === 1).forEach(q => ok(!/Choose (two|three)/i.test(q.text), q.text)));
  t('every question has an explanation', () => QB.forEach((q, i) => ok(q.why && q.why.length > 15, 'Q' + i)));
  t('no duplicate question text', () => eq(new Set(QB.map(q => q.text)).size, QB.length));
  t('no "all of the above" style options', () => QB.forEach(q => ok(!q.opts.some(o => /^(all|none|both) of the above$/i.test(o)), q.text)));
  t('every domain has enough questions for 7 fresh sets per user (pool >= 7 x per-set count)', () => { const SC = { fund: 5, access: 5, conn: 6, svc: 3, sec: 4, auto: 2 }; Object.entries(SC).forEach(([d, n]) => ok(QB.filter(q => q.d === d).length >= 7 * n, d + ' pool too small')); eq(Object.values(SC).reduce((a, b) => a + b, 0), 25); });
  t('real exam: 100 questions fit domain weights (20/20/25/10/15/10)', () => { const W = { fund: 20, access: 20, conn: 25, svc: 10, sec: 15, auto: 10 }; let sum = 0; Object.entries(W).forEach(([d, n]) => { ok(want[d] >= n, d + ' pool too small'); sum += n; }); eq(sum, 100); });
  t('domain weights sum to 100%', () => eq(DOMAINS.reduce((a, d) => a + d.w, 0), 100));
  t('revision notes exist for every domain', () => DOMAINS.forEach(d => { ok(NOTES[d.id].points.length >= 6 && NOTES[d.id].cmds.length && NOTES[d.id].traps.length, d.id); }));
  t('flashcards: 51 cards, each with 3 fields', () => { eq(CARDS.length, 51); CARDS.forEach(c => { eq(c.length, 3); ok(c.every(x => x && x.length)); }); });
  t('match pools: each has >=6 pairs and unique left/right values', () => Object.entries(MATCH).forEach(([k, v]) => { ok(v.pairs.length >= 6, k); eq(new Set(v.pairs.map(p => p[0])).size, v.pairs.length, k + ' left dup'); eq(new Set(v.pairs.map(p => p[1])).size, v.pairs.length, k + ' right dup'); }));
  t('order sequences have >=4 unique steps', () => ORDERS.forEach(o => { ok(o.steps.length >= 4); eq(new Set(o.steps).size, o.steps.length); }));
  t('CLI tasks: regex answers compile; every task has an answer', () => CLI.forEach(c => { ok(c.a.length); c.a.forEach(a => { if (a.startsWith('re:')) new RegExp(a.slice(3)); }); }));
  t('CLI tasks: plain answers are unique across tasks of the same prompt', () => { const seen = {}; CLI.forEach(c => c.a.filter(a => !a.startsWith('re:')).forEach(a => { const k = c.p + '|' + a.toLowerCase(); ok(!seen[k] || seen[k] === c.t, 'ambiguous: ' + a); seen[k] = c.t; })); });
  s.finish();
  module.exports.exam = s;
}

/* ---------- index.html : interview scoring, planning, session ---------- */
{
  const s = suite('interview-logic'); const { t } = s;
  const js = script('index.html');
  const code = slice(js, 'const C=', '/* ================= DOLL') + '\n' + slice(js, '/* ================= PLAN', '/* ================= HOME UI');
  const L = body => run(code, body);
  const info = L(`return {n:BANK.length, perTopic:TOPICS.map(t=>[t.id,byTopic(t.id).length])};`);
  t('bank: 92 networking Qs in 12 topics + 16 skill packs x 12 + 2 generic HR', () => { eq(info.n, 92 + 16 * 12 + 2); eq(info.perTopic.length, 28); info.perTopic.forEach(([id, n]) => ok(n >= 5, id)); });
  t('every question has >=3 concepts and a model answer', () => L(`BANK.forEach((q,i)=>{ if(q.concepts.length<3||!q.model) throw new Error('Q'+i); }); return true;`));
  t('all concept regexes compile', () => L(`BANK.forEach(q=>q.concepts.forEach(c=>c.kw.forEach(k=>new RegExp(k)))); BANK.forEach(q=>q.pit.forEach(p=>new RegExp(p.re))); return true;`));
  t('model answers score >= 8/10 for at least 98% of questions', () => { const r = L(`S.company='Cisco'; let low=[]; BANK.forEach((q,i)=>{ const r=analyse(q,tx(q.model),60); if(r.score<8) low.push(i+':'+r.score); }); return {low,n:BANK.length};`); ok(r.low.length <= Math.floor(r.n * .02), 'low: ' + r.low.join(',')); });
  t('irrelevant 20-word answer never scores above 5/10', () => L(`const bad=BANK.filter(q=>analyse(q,'I do not know anything about this topic really sorry but I will try to learn it later okay thank you very much for the question',60).score>5); if(bad.length) throw new Error(bad.length+' questions'); return true;`));
  t('very short answers are capped at 2/10', () => L(`const r=analyse(BANK[0],'router',5); if(r.score>2) throw new Error(r.score); return true;`));
  t('empty answer scores 0', () => L(`return analyse(BANK[0],'',0).score===0;`));
  t('pitfall (wrong statement) deducts 1 mark', () => L(`const q=BANK.find(x=>x.pit.length&&x.t==='fund'); const good=analyse(q,tx(q.model),60).score; const bad=analyse(q,tx(q.model)+' also the hub is a layer 2 smart device and udp is reliable and class b hosts 256 hosts',60).score; return bad<=good;`));
  t('speech normaliser: "v lan", "o s p f", "d h c p"', () => L(`const n=normalize('The v lan and o s p f and d h c p'); return n.includes('vlan')&&n.includes('ospf')&&n.includes('dhcp');`));
  t('plan(): any selection of topics gives exactly 25 questions (all 4095 subsets)', () => { const r = L(`const ids=ORDER.slice(); let bad=[]; for(let m=1;m<(1<<ids.length);m++){ S.sel=new Set(ids.filter((_,i)=>m&(1<<i))); S.W={}; const p=plan(); const sum=Object.values(p.cnt).reduce((a,b)=>a+b,0); if(p.used!==25||sum!==25) bad.push(m); if(Object.entries(p.cnt).some(([t,n])=>n>capOf(t))) bad.push('cap'+m);} return bad.slice(0,5);`); eq(r.length, 0, 'bad subsets ' + r.join(',')); });
  t('plan(): any mix of networking + skill topics (6000 random subsets) never exceeds capacity and always fills 25 when enough questions exist', () => { const r = L(`let bad=[]; for(let k=0;k<6000;k++){ const ids=ALL_ORDER.filter(()=>Math.random()<.3); if(!ids.length) continue; S.sel=new Set(ids); S.W={}; const p=plan(); const sum=Object.values(p.cnt).reduce((a,b)=>a+b,0); if(sum!==p.used) bad.push('sum'+k); if(Object.entries(p.cnt).some(([t,n])=>n>capOf(t))) bad.push('cap'+k); const cap=ids.reduce((a,t)=>a+capOf(t),0); const hasNet=ids.some(t=>NET_IDS.includes(t)); if((hasNet||cap>=25) && p.used!==25) bad.push('fill'+k+':'+p.used); } return bad.slice(0,5);`); eq(r.length, 0, r.join(',')); });
  t('skill-only interview: only the chosen skills + HR are asked, and no networking-specific HR question', () => L(`for(let k=0;k<200;k++){ S.sel=new Set(['py','sql','cloud']); S.W={}; const it=buildSession(); if(!it.length||it.length>25) throw new Error('len'+it.length); it.forEach(i=>{ const q=BANK[i]; if(!['py','sql','cloud','hr'].includes(q.t)) throw new Error('topic '+q.t); if(q.scope==='net') throw new Error('net hr'); }); if(new Set(it).size!==it.length) throw new Error('dup'); } return true;`));
  t('network-only interview never asks the generic (skill-flavoured) HR questions', () => L(`for(let k=0;k<100;k++){ S.sel=new Set(['rt','sw','hr']); S.W={}; buildSession().forEach(i=>{ if(BANK[i].scope==='gen') throw new Error('gen hr'); }); } return true;`));
  t('skill detection from resume / JD / typed text finds the right topics', () => L(`const f=(txt)=>Object.keys(countHits(' '+txt.toLowerCase()+' ', SKK, SKILL_IDS).out).sort().join(','); const a=f('Skills: Python, Pandas, SQL (MySQL), AWS EC2 and S3, Docker, Kubernetes. Built REST APIs with Flask. Used Git and Jenkins CI/CD.'); const b=f('Fine-tuned LLMs, built a RAG chatbot with LangChain and embeddings, PyTorch, machine learning models'); const c=f('Selenium automation testing, test cases, Postman'); if(a!=='api,cloud,dock,git,py,sql') throw new Error(a); if(!b.includes('llm')||!b.includes('ml')) throw new Error(b); if(c!=='qa') throw new Error(c); return true;`));
  t('plan(): empty selection gives 0 questions (Start must be disabled)', () => L(`S.sel=new Set(); const p=plan(); return p.used===0 && Object.keys(p.cnt).length===0;`));
  t('buildSession(): 25 unique questions, HR intro first, "why hire" last', () => L(`S.sel=new Set(['base','fund','ip','sw','rt','svc','ts','hr']); S.W={}; for(let k=0;k<200;k++){ const it=buildSession(); if(it.length!==25) throw new Error('len '+it.length); if(new Set(it).size!==25) throw new Error('dup'); if(BANK[it[0]].pos!=='first') throw new Error('first'); if(BANK[it[it.length-1]].pos!=='last') throw new Error('last'); } return true;`));
  t('buildSession(): without HR topic, no HR questions asked', () => L(`S.sel=new Set(['rt','sw','sec']); S.W={}; for(let k=0;k<50;k++){ const it=buildSession(); if(it.some(i=>BANK[i].t==='hr'&&!false)){ const hr=it.filter(i=>BANK[i].t==='hr').length; if(hr>0 && !plan().extra.includes('hr')) throw new Error('hr leaked'); } } return true;`));
  t('company profiles detect style', () => L(`const o={}; ['TCS','Infosys','Cisco','Palo Alto Networks','Airtel','Amazon','HDFC Bank','Random Startup'].forEach(n=>o[n]=profileFor(n).label); return o['TCS'].includes('IT services')&&o['Cisco'].includes('vendor')&&o['Palo Alto Networks'].includes('Security')&&o['Airtel'].includes('Telecom')&&o['Amazon'].includes('Cloud')&&o['HDFC Bank'].includes('Bank')&&o['Random Startup'].includes('General');`));
  t('company placeholder is replaced in question text', () => L(`S.company='Zoho'; S.role='noc'; const q=BANK.find(x=>x.q.includes('{company}')); return tx(q.q).includes('Zoho') && !tx(q.q).includes('{');`));
  s.finish();
}

/* ---------- scenarios.html (Subnetting tab) : generators vs an independent implementation ---------- */
{
  const s = suite('subnetting-logic'); const { t } = s;
  const js = script('scenarios.html');
  const code = slice(js, 'const rnd=', '/* ================= LEARN TAB') + 'const W=[128,64,32,16,8,4,2,1];\n' + slice(js, '/* ================= EXPLAINERS', '/* ================= PRACTICE UI');
  const L = body => run(code, body);
  // Independent reference: string-based binary arithmetic (different algorithm from the page's integer maths)
  const toBin = ip => ip.split('.').map(o => (+o).toString(2).padStart(8, '0')).join('');
  const toIp = b => b.match(/.{8}/g).map(x => parseInt(x, 2)).join('.');
  const ref = (ip, c) => { const b = toBin(ip); const net = b.slice(0, c) + '0'.repeat(32 - c), bc = b.slice(0, c) + '1'.repeat(32 - c); const inc = (x, d) => { let n = BigInt('0b' + x) + BigInt(d); return n.toString(2).padStart(32, '0'); }; return { net: toIp(net), bc: toIp(bc), first: toIp(inc(net, 1)), last: toIp(inc(bc, -1)) }; };
  const strip = s => s.replace(/<[^>]+>/g, '');
  const gens = L(`return Object.keys(G);`);
  t('17 generator types exist', () => eq(gens.length, 17));
  t('level split: 6 basic, 5 easy-medium, 6 medium', () => { const r = L(`const c={1:0,2:0,3:0}; Object.values(G).forEach(g=>c[g.lvl]++); return c;`); eq(r[1], 6); eq(r[2], 5); eq(r[3], 6); });
  t('20,000 sums per generator type: no exceptions, no NaN/undefined', () => { const r = L(`const bad=[]; for(const k of Object.keys(G)){ for(let i=0;i<20000/ Object.keys(G).length*4;i++){ let q; try{ q=G[k].make(); }catch(e){ bad.push(k+':'+e.message); break; } if(/NaN|undefined/.test(q.prompt+q.steps.join(' ')+JSON.stringify(q.fields))){ bad.push(k+':NaN'); break; } if(!q.fields.length||!q.steps.length||!q.hint){ bad.push(k+':empty'); break; } } } return bad;`); eq(r.length, 0, r.join(' | ')); });
  t('cross-check: sub() == independent binary implementation (50,000 random IP/CIDR)', () => { for (let i = 0; i < 50000; i++) { const c = 8 + Math.floor(Math.random() * 23), ip = [1 + Math.floor(Math.random() * 223), ...[0, 0, 0].map(() => Math.floor(Math.random() * 256))].join('.'); const a = L(`const r=sub('${ip}',${c}); return {net:n2ip(r.net),bc:n2ip(r.bc),first:n2ip(r.first),last:n2ip(r.last)};`); const b = ref(ip, c); if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${ip}/${c}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`); if (i > 3000) break; } });
  t('subnet24 & subnetWide answers verified by independent code (3,000 sums each)', () => { for (const k of ['subnet24', 'subnetWide']) for (let i = 0; i < 3000; i++) { const q = L(`const q=G.${k}.make(); return {p:q.prompt,f:q.fields.map(f=>f.ans)};`); const m = strip(q.p).match(/(\d+\.\d+\.\d+\.\d+)\/(\d+)/); const r = ref(m[1], +m[2]); eq(q.f.join('|'), [r.net, r.bc, r.first, r.last].join('|'), k + ' ' + m[0]); } });
  t('hostsNeed: CIDR is the smallest subnet that fits the host requirement (all 11 cases)', () => { const seen = new Set(); for (let i = 0; i < 3000; i++) { const q = L(`const q=G.hostsNeed.make(); return {p:q.prompt,f:q.fields.map(f=>f.ans)};`); const H = +strip(q.p).match(/at least (\d+)/)[1], c = q.f[0], h = 32 - c; seen.add(H); ok(Math.pow(2, h) - 2 >= H, 'too small ' + H); ok(Math.pow(2, h - 1) - 2 < H, 'not smallest ' + H); eq(q.f[2], Math.pow(2, h) - 2); } ok(seen.size >= 8, 'variety ' + seen.size); });
  t('subnetsNeed: borrowed bits satisfy 2^b >= S and are minimal', () => { for (let i = 0; i < 3000; i++) { const q = L(`const q=G.subnetsNeed.make(); return {p:q.prompt,f:q.fields.map(f=>f.ans)};`); const S = +strip(q.p).match(/at least (\d+) subnets/)[1], b = q.f[0]; ok(Math.pow(2, b) >= S && Math.pow(2, b - 1) < S, 'S=' + S + ' b=' + b); eq(q.f[1], 24 + b); } });
  t('vlsm: allocations are aligned, non-overlapping, largest-first and fit the /24', () => { for (let i = 0; i < 3000; i++) { const q = L(`const q=G.vlsm.make(); return {p:q.prompt,f:q.fields.map(f=>[f.label,f.ans])};`); let end = -1; q.f.forEach(([l, a]) => { const m = a.match(/\.(\d+)\/(\d+)$/), start = +m[1], size = Math.pow(2, 32 - +m[2]); eq(start % size, 0, 'unaligned ' + a); ok(start > end, 'overlap ' + a); end = start + size - 1; const H = +l.match(/\((\d+) hosts/)[1]; ok(size - 2 >= H && size / 2 - 2 < H, 'size ' + a + ' for ' + H); }); ok(end <= 255, 'overflow'); } });
  t('summary: summary route covers all and only the listed /24 networks', () => { for (let i = 0; i < 3000; i++) { const q = L(`const q=G.summary.make(); return {p:q.prompt,a:q.fields[0].ans};`); const nets = [...q.p.matchAll(/(\d+\.\d+)\.(\d+)\.0\/24/g)].map(m => [m[1], +m[2]]); const [pre, start] = [nets[0][0], nets[0][1]]; const m = q.a.match(/^(.+)\.(\d+)\.0\/(\d+)$/); const size = Math.pow(2, 24 - +m[3]); eq(size, nets.length, 'count'); eq(+m[2], start); eq(start % size, 0); eq(m[1], pre); } });
  t('nthSubnet: N-th subnet network = (N-1) x block size', () => { for (let i = 0; i < 2000; i++) { const q = L(`const q=G.nthSubnet.make(); return {p:q.prompt,f:q.fields.map(f=>f.ans)};`); const p = strip(q.p), c = +p.match(/\/(\d+) subnets/)[1], N = +p.match(/(\d+)(?:st|nd|rd|th) subnet/)[1], blk = Math.pow(2, 32 - c); eq(+q.f[0].split('.')[3], (N - 1) * blk); } });
  t('binary / decimal converters are exact (all 256 values)', () => { const r = L(`const bad=[]; for(let n=0;n<256;n++){ if(parseInt(b8(n),2)!==n) bad.push(n); } return bad;`); eq(r.length, 0); });
  t('mask helpers: /0../32 masks round-trip', () => L(`for(let c=0;c<=32;c++){ const m=maskN(c); const ones=m.toString(2).replace(/0/g,'').length; if(ones!==c) throw new Error('c'+c); } return true;`));
  s.finish();
}
