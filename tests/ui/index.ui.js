// Mock-interview page (index.html)
$('ttsToggle').checked = false;
const mixSum = () => $$('#mixChips .chip').reduce((a, c) => a + (+c.textContent.split('×')[1] || 0), 0);
const card = id => document.querySelector(`.tcard[data-t="${id}"]`);

await t('home visible; interview & result hidden', () => { ok(vis('home')); ok(!vis('iv')); ok(!vis('res')); });
await t('3 interviewer dolls are rendered (home, interview, result)', () => eq($$('svg.doll').length, 3));
await t('doll bubble greets on the home page', async () => { await sleep(1500); ok(txt('dollHome').includes('Priya')); });
await t('28 topic cards (12 networking + 16 tech skills), default selection of 8 networking topics', () => { eq($$('#topicGrid .tcard').length, 12); eq($$('#skillGrid .tcard').length, 16); eq($$('.tcard.on').length, 8); });
await t('default mix totals exactly 25 questions', () => eq(mixSum(), 25));
await t('start button reads "Start 25-question interview"', () => ok(txt('startBtn').includes('25-question')));
await t('toggling a topic card updates selection and mix', () => { card('wl').click(); ok(card('wl').classList.contains('on')); ok(txt('mixChips').includes('Wireless')); eq(mixSum(), 25); card('wl').click(); ok(!card('wl').classList.contains('on')); ok(!txt('mixChips').includes('Wireless')); });
await t('Clear disables Start; Select all gives all 28 topics and 25 questions', () => { $('clearBtn').click(); ok($('startBtn').disabled, 'start should be disabled'); $('allBtn').click(); eq($$('.tcard.on').length, 28); eq(mixSum(), 25); ok(!$('startBtn').disabled); });
await t('Basics pack selects 5 topics', () => { $('basicBtn').click(); eq($$('.tcard.on').length, 5); eq(mixSum(), 25); });
await t('single small topic is topped up to 25 and a note explains it', () => { $('clearBtn').click(); card('auto').click(); eq(mixSum(), 25); ok(txt('mixNote').includes('add pannirukken'), txt('mixNote')); });
await t('tabs: "Choose topics" shows the grid, "Auto from JD" shows the textarea', () => { document.querySelector('.tab[data-tab="topics"]').click(); ok(!$('tabTopics').classList.contains('hidden')); ok($('tabJd').classList.contains('hidden')); document.querySelector('.tab[data-tab="jd"]').click(); ok(!$('tabJd').classList.contains('hidden')); });
await t('JD + company (Airtel, NOC role): detects telecom style, keywords, routing-heavy plan', () => {
  $('company').value = 'Airtel'; $('role').value = 'noc'; $('company').dispatchEvent(new Event('input'));
  $('jd').value = 'We need a network engineer with OSPF, BGP, VLAN, IPv6 and strong troubleshooting for our NOC. Good communication, shifts.';
  $('buildBtn').click(); ok(vis('whyBox')); const w = txt('whyBox'); ok(w.includes('Airtel') && w.includes('Telecom'), w); ok(/ospf/i.test(w) && /bgp/i.test(w), 'keywords: ' + w);
  ok(S.sel.has('rt') && S.sel.has('ts') && S.sel.has('v6') && S.sel.has('hr'), [...S.sel].join());
  eq(mixSum(), 25); const p = plan(); ok((p.cnt.rt||0) > (p.cnt.wl||0), 'routing should outweigh wireless');
});
await t('JD for a security company (Palo Alto) makes Security the biggest topic', () => {
  $('company').value = 'Palo Alto Networks'; $('role').value = 'sec'; $('jd').value = 'Firewall policy, IPsec VPN, ACL, threat prevention, AAA, RADIUS'; $('buildBtn').click();
  const p = plan(); const top = Object.entries(p.cnt).sort((a, b) => b[1] - a[1])[0][0]; eq(top, 'sec'); eq(mixSum(), 25);
});
await t('building with an empty JD still works (company/role only)', () => { $('company').value = 'TCS'; $('role').value = 'ne'; $('jd').value = ''; $('buildBtn').click(); eq(mixSum(), 25); ok(txt('whyBox').includes('IT services')); });
await t('Start interview: switches to interview screen with 25 progress segments', () => { $('company').value = 'TCS'; $('startBtn').click(); ok(vis('iv')); ok(!vis('home')); eq($$('#prog i').length, 25); eq(txt('qCount'), 'Question 1 / 25'); ok(txt('qText').length > 5); });
await t('session starts with the HR intro question', () => ok(/tell me about yourself/i.test(txt('qText')), txt('qText')));
await t('doll types the question into its speech bubble', async () => { await sleep(2500); ok(txt('dollIv').includes('tell me about yourself') || /Welcome/.test(txt('dollIv')), txt('dollIv').slice(0, 80)); });
await t('company name appears on the doll badge', () => ok(txt('dollIv').includes('TCS')));
await t('empty submit is blocked with a message', async () => { await submitAnswer(false); ok(txt('recStatus').includes('empty')); ok(vis('askPanel')); ok(!vis('fbPanel')); });
await t('short answer → feedback panel with low score, red chips, model answer', async () => { $('answerBox').value = 'I am a fresher'; await submitAnswer(false); ok(vis('fbPanel')); ok(!vis('askPanel')); ok(parseFloat(txt('fbRing')) <= 2, txt('fbRing')); ok($$('#fbChips .chip.no').length > 0); ok(txt('fbModel').length > 50); ok(txt('fbBad').includes('romba short')); });
await t('Retry returns to the same question with an empty answer box', () => { $('retryBtn').click(); ok(vis('askPanel')); eq($('answerBox').value, ''); eq(txt('qCount'), 'Question 1 / 25'); });
await t('full run: answer all 25 questions with model answers → result screen', async () => {
  let scores = [];
  for (let i = 0; i < 25; i++) {
    eq(S.cur, i); $('answerBox').value = tx(BANK[S.items[S.cur]].model); await submitAnswer(false);
    ok(vis('fbPanel'), 'feedback q' + (i + 1)); scores.push(parseFloat(txt('fbRing'))); $('nextBtn').click();
  }
  ok(vis('res'), 'result visible'); ok(!vis('iv')); const avg = scores.reduce((a, b) => a + b, 0) / 25; ok(avg >= 8.5, 'avg ' + avg);
});
await t('result: ring shows points, grade shows percentage, 25 review entries', () => { ok(/out of 250/.test(txt('resRing')), txt('resRing')); ok(/%/.test(txt('resGrade'))); eq($$('#resReview details').length, 25); ok($$('#resTopics tr').length >= 5); });
await t('best score is stored and shown in the header pill', () => { ok(+localStorage.getItem('netprepBest') >= 80); ok(txt('bestPill').includes('Best:') && !txt('bestPill').includes('–')); });
await t('"New interview" returns to the home screen', () => { $('againBtn').click(); ok(vis('home')); ok(!vis('res')); });
await t('skip flow: 3 skips score 0 and are listed', async () => {
  $('basicBtn').click(); $('startBtn').click(); for (let i = 0; i < 3; i++) { await submitAnswer(true); ok(vis('fbPanel')); eq(parseFloat(txt('fbRing')), 0); ok(txt('fbSay').includes('skipped')); $('nextBtn').click(); }
  eq(S.results.filter(r => r && r.skipped).length, 3);
});
await t('"End interview" needs a second click, then shows the result for answered questions', () => {
  $('endBtn').click(); ok(txt('endBtn').includes('Sure')); $('endBtn').click(); ok(vis('res')); ok(txt('resMsg').includes('3/25'), txt('resMsg')); ok($$('#resReview details').length === 3);
});
await t('"Practice weak topics" starts a new interview limited to the weak topics', () => { ok(!$('weakBtn').classList.contains('hidden')); const weak = [...S.weak]; ok(weak.length > 0); $('weakBtn').click(); ok(vis('iv')); eq(S.items.length, 25); const topics = new Set(S.items.map(i => BANK[i].t)); weak.forEach(w => ok(topics.has(w), 'missing ' + w)); });
await t('ending with no answers goes back home', () => { $('endBtn').click(); $('endBtn').click(); ok(vis('home')); });
await t('mic button without speech support shows a typed fallback hint (no crash)', () => { $('startBtn').click(); const hadSR = !!SR, hadDict = !!dict; if (!hadSR && !hadDict) { $('recBtn').click(); ok(txt('recStatus').includes('type')); } return true; });

const tabTo = n => document.querySelector(`.tab[data-tab="${n}"]`).click();
await t('4 input modes: JD, resume, type skills, choose topics – only the active pane is visible', () => { eq($$('.tabs .tab').length, 4); [['jd','tabJd'],['res','tabRes'],['sk','tabSk'],['topics','tabTopics']].forEach(([n,id]) => { tabTo(n); ['tabJd','tabRes','tabSk','tabTopics'].forEach(x => eq(vis(x), x === id, n + '/' + x)); }); tabTo('jd'); });
await t('typing skills "Python, SQL, AWS" selects those 3 topics + HR and builds a skill-only mix', () => { tabTo('sk'); $('skTxt').value = 'Python, SQL, AWS'; $('skBtn').click(); const on = $$('.tcard.on').map(c => c.dataset.t).sort().join(','); eq(on, 'cloud,hr,py,sql'.split(',').sort().join(',')); ok(vis('whySk')); ok(txt('mixChips').includes('Python')); ok(!txt('mixChips').includes('Routing')); ok(mixSum() >= 20 && mixSum() <= 25, 'sum ' + mixSum()); });
await t('unknown skill in the list is reported honestly (no question bank yet)', () => { tabTo('sk'); $('skTxt').value = 'Python, COBOL'; $('skBtn').click(); ok(txt('whySk').includes('COBOL'), txt('whySk')); });
await t('empty / unrecognised skills selects nothing and explains', () => { tabTo('sk'); $('skTxt').value = 'underwater basket weaving'; $('skBtn').click(); eq($$('.tcard.on').length, 0); ok($('startBtn').disabled); ok(txt('whySk').length > 20); });
await t('resume text → skills detected by frequency, networking topics not forced in', () => { tabTo('res'); $('resTxt').value = 'Software engineer with 2 years experience. Built REST APIs in Python using Flask and Django. Strong SQL and PostgreSQL. Deployed on AWS EC2 with Docker and Kubernetes. Jenkins CI/CD with Git. Worked with Python daily. Used pandas and numpy for data analysis.'; $('resBtn').click(); ok(vis('whyRes')); const on = $$('.tcard.on').map(c => c.dataset.t); ['py', 'sql', 'cloud', 'dock', 'git', 'hr'].forEach(x => ok(on.includes(x), x)); ok(!on.includes('rt') && !on.includes('sw')); });
await t('too-short resume is rejected with a message', () => { tabTo('res'); $('resTxt').value = 'hello'; $('resBtn').click(); ok(txt('whyRes').includes('kammi')); });
await t('non-network JD (Python/SQL/AWS) builds a skill interview, a network JD still builds a network one', () => { tabTo('jd'); $('jd').value = 'We need a backend developer: Python, Django, REST APIs, PostgreSQL, Docker, AWS.'; $('buildBtn').click(); let on = $$('.tcard.on').map(c => c.dataset.t); ok(on.includes('py') && on.includes('api') && !on.includes('rt'), on.join()); $('jd').value = 'Network engineer: OSPF, BGP, VLAN, firewall, troubleshooting.'; $('buildBtn').click(); on = $$('.tcard.on').map(c => c.dataset.t); ok(on.includes('rt') && on.includes('sw'), on.join()); });
await t('skill-only interview starts, asks only chosen skills, and the doll shows the topic name', async () => { tabTo('sk'); $('skTxt').value = 'Python, SQL'; $('skBtn').click(); $('startBtn').click(); await sleep(300); ok(vis('iv'), 'iv visible'); ok(S.items.length > 0, 'items ' + S.items.length); const q = BANK[S.items[0]]; ok(['py','sql','hr'].includes(q.t), 'first ' + q.t); S.items.forEach(i => ok(['py','sql','hr'].includes(BANK[i].t), 'topic ' + BANK[i].t)); ok(txt('qTopic').length > 3); $('endBtn').click(); await sleep(200); if(!vis('home')) show('home'); });
await t('voice engine selector: Whisper Base / Small / Browser, saved choice', () => { const o = [...$('voiceSel').options].map(x => x.value); eq(o.join(), 'whisper-base,whisper-small,browser'); $('voiceSel').value = 'browser'; $('voiceSel').dispatchEvent(new Event('change')); eq(localStorage.getItem('netprepVoice'), 'browser'); eq(window.__VOICE.key, 'browser'); $('voiceSel').value = 'whisper-base'; $('voiceSel').dispatchEvent(new Event('change')); });
await t('top menu bar lists all 6 tools (Mock Interview first) and marks this page as current', () => { const a = $$('nav.np-nav a'); eq(a.length, 6); ok(a[0].textContent.includes('Mock Interview')); eq(JSON.stringify(a.map(x => x.getAttribute('href'))), JSON.stringify(['index.html', 'ccna-exam.html', 'scenarios.html', 'terminal-lab.html', 'notes.html', 'flashcards.html'])); const cur = a.filter(x => x.hasAttribute('aria-current')); eq(cur.length, 1); eq(cur[0].getAttribute('href'), 'index.html'); });
