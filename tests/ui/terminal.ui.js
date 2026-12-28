// Terminal Lab UI (terminal-lab.html)
const G = id => document.getElementById(id);
const LAB = window.__LAB;
window.confirm = () => true;
const key = (k, extra = {}) => G('inp').dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, extra)));
const type = line => { G('inp').value = line; key('Enter'); };
const screen = () => G('scroll').textContent;
const chip = id => document.querySelector('.chip[data-id="' + id + '"]');
const checks = () => $$('#chk li');

await t('page loads: 18 scenario chips in 3 level groups, first scenario shown, 4 requirements unchecked', () => { eq($$('#chips .chip').length, 18); eq($$('#chips .lvl').length, 3); eq(txt('ttl'), 'First login: name and protect the switch'); eq(checks().length, 4); ok(checks().every(li => !li.classList.contains('ok') && !li.classList.contains('no'))); eq(txt('pr'), 'Switch>'); ok(txt('prog').includes('Solved 0 / 18')); });
await t('typing a command echoes "prompt + command" and the prompt follows the mode (enable → conf t)', () => { type('enable'); ok(screen().includes('Switch>enable')); eq(txt('pr'), 'Switch#'); type('conf t'); eq(txt('pr'), 'Switch(config)#'); ok(screen().includes('Enter configuration commands')); });
await t('error line is styled red and has a caret under the bad token', () => { type('hostnme X'); const e = $$('#scroll .e').map(x => x.textContent); ok(e.some(x => x.includes("% Invalid input detected")), e.join('|')); ok(e.some(x => /^\s+\^$/.test(x))); });
await t('Run checks with nothing done: 0/4 passed, every requirement ❌ and a red message', () => { LAB.runChecks(); ok(txt('result').includes('0 / 4 checks passed')); eq(checks().filter(li => li.classList.contains('no')).length, 4); ok(document.querySelector('#chk li.no small')); });
await t('partial progress: hostname only → 1/4, that requirement turns green', () => { type('hostname SW-HQ'); LAB.runChecks(); ok(txt('result').includes('1 / 4')); eq(checks()[0].classList.contains('ok'), true); eq(checks()[1].classList.contains('no'), true); });
await t('Tab completes a command, Up arrow recalls history, Down clears', () => { G('inp').value = 'enab'; key('Tab'); eq(G('inp').value, 'enable '); G('inp').value = ''; key('ArrowUp'); eq(G('inp').value, 'hostname SW-HQ'); key('ArrowUp'); ok(G('inp').value.length > 0); key('ArrowDown'); key('ArrowDown'); eq(G('inp').value, ''); });
await t('"?" shows help without running anything', () => { const before = LAB.dev.cfg.hostname; G('inp').value = 'ip '; key('?'); ok(/domain-lookup|route/.test(screen())); eq(LAB.dev.cfg.hostname, before); });
await t('Hint button reveals hints one by one, then says there are no more', () => { G('hint').click(); ok(txt('hintBox').includes('Hint 1/2')); G('hint').click(); ok(txt('hintBox').includes('Hint 2/2')); G('hint').click(); ok(txt('hintBox').includes('No more hints')); });
await t('finishing the scenario after using hints: all pass, saved as "solved with help", chip marked, Next button offered', () => { ['enable secret Cisco@123', 'no ip domain-lookup', 'banner motd #Authorized Access Only#'].forEach(type); LAB.runChecks(); ok(txt('result').includes('All 4 checks passed'), txt('result')); ok(txt('result').includes('hint')); eq(LAB.prog.hostname.st, 'help'); ok(chip('hostname').textContent.includes('☑️')); ok(G('nxt')); ok(txt('prog').includes('Solved 1 / 18')); const saved = JSON.parse(localStorage.getItem('termProg:guest')); eq(saved.hostname.st, 'help'); });
await t('Next button opens the next scenario with a fresh device (prompt reset, screen cleared)', () => { G('nxt').click(); eq(txt('ttl'), 'Secure the console and remote lines'); eq(txt('pr'), 'SW1>'); ok(!screen().includes('hostname')); eq(location.hash, '#lines'); });
await t('Solution button reveals the commands and marks the attempt "solved with solution"', () => { G('sol').click(); ok(txt('solBox').includes('line vty 0 15')); LAB.dev.cfg.hostname; const cmds = LAB.cur.solution; cmds.forEach(type); LAB.runChecks(); ok(txt('result').includes('after viewing the solution')); eq(LAB.prog.lines.st, 'sol'); });
await t('re-solving cleanly later upgrades the status (sol → solved), never downgrades', () => { G('reset').click(); LAB.cur.solution.forEach(type); LAB.runChecks(); eq(LAB.prog.lines.st, 'solved'); ok(chip('lines').textContent.includes('✅')); G('reset').click(); G('hint').click(); LAB.cur.solution.forEach(type); LAB.runChecks(); eq(LAB.prog.lines.st, 'solved', 'must keep the better status'); });
await t('Reset lab wipes the device and terminal', () => { type('enable'); type('conf t'); type('hostname ZZZ'); G('reset').click(); eq(LAB.dev.cfg.hostname, 'SW1'); eq(txt('pr'), 'SW1>'); ok(!screen().includes('ZZZ')); eq(txt('result'), ''); });
await t('switching scenario via chip loads that scenario; router scenario starts as "Router>"', () => { chip('router-ip').click(); eq(txt('ttl'), 'Give the router its IP addresses'); eq(txt('pr'), 'Router>'); ok(txt('devname').includes('Router')); chip('vlans').click(); eq(txt('devname').includes('Switch'), true); });
await t('multi-line prompts work in the UI: crypto key asks for bits, banner collects lines', () => { chip('ssh').click(); ['enable', 'conf t', 'ip domain-name netprep.local', 'crypto key generate rsa'].forEach(type); eq(txt('pr'), 'How many bits in the modulus [512]: '); type('1024'); eq(LAB.dev.cfg.rsa, 1024); eq(txt('pr'), 'SSH1(config)#'.replace('SSH1', 'SW1')); });
await t('Ctrl+Z jumps to privileged mode; Ctrl+C cancels a pending prompt; Ctrl+L clears', () => { type('line vty 0 4'); key('z', { ctrlKey: true }); eq(txt('pr'), 'SW1#'); type('configure'); ok(txt('pr').includes('Configuring from')); key('c', { ctrlKey: true }); eq(txt('pr'), 'SW1#'); key('l', { ctrlKey: true }); eq(screen(), ''); });
await t('on-screen buttons (Tab / ? / Up / Clear) work for phones without those keys', () => { G('inp').value = 'sho'; G('bTab').click(); eq(G('inp').value, 'show '); G('inp').value = 'show '; G('bQ').click(); ok(/running-config/.test(screen())); G('bUp').click(); G('bCls').click(); eq(screen(), ''); });
await t('Ctrl+Z / pending prompts do not leak between scenarios', () => { chip('hostname').click(); eq(LAB.dev.pending, null); eq(txt('pr'), 'Switch>'); });
for (const sc of LAB.SCENARIOS) {
  await t('[' + sc.id + '] solve it only by typing into the terminal UI → Run checks → all ' + sc.checks.length + ' requirements ✅', () => {
    chip(sc.id).click(); eq(txt('ttl'), sc.title); sc.solution.forEach(type); LAB.runChecks();
    eq(checks().filter(li => li.classList.contains('ok')).length, sc.checks.length, txt('result')); ok(txt('result').includes('All ' + sc.checks.length + ' checks passed'));
  });
}
await t('all 18 scenarios solved → progress shows 18 / 18 and last scenario says you finished', () => { ok(txt('prog').includes('Solved 18 / 18'), txt('prog')); ok(txt('result').includes('finished every scenario')); });
await t('progress survives a reload (stored per user key) and guest key is used without login', () => { const saved = JSON.parse(localStorage.getItem('termProg:guest')); eq(Object.keys(saved).length, 18); ok(txt('who').includes('Guest')); });
await t('page links: back to the other NetPrep pages', () => { ['index.html', 'ccna-exam.html', 'scenarios.html', 'subnetting.html'].forEach(h => ok(document.querySelector('a.pill[href="' + h + '"]'), h)); });
await t('contrast audit (WCAG AA) of the whole page incl. terminal', () => { const p = audit(document.body); eq(p.length, 0, JSON.stringify(p.slice(0, 4))); });
