// Terminal Lab engine + scenarios (Node, no browser). Run: node tests/terminal.test.js
const { script, slice, run } = require('./lib/page');
const { suite, eq, ok } = require('./lib/tf');
const js = script('terminal-lab.html');
const code = slice(js, '/* ===== ENGINE', '/* ===== UI');
const { IOS, SCENARIOS } = run(code, 'return {IOS, SCENARIOS};');
const s = suite('terminal-engine'); const { t } = s;

const dev = (id, start) => { const sc = SCENARIOS.find(x => x.id === id); const d = IOS.makeDevice(Object.assign({}, sc.device, start ? { start } : {})); return d; };
const sw = () => { const d = dev('vlans'); d.cfg.hostname = 'Switch'; return d; }, rt = () => dev('router-ip');
const go = (d, ...lines) => { let out = []; lines.forEach(l => { out = IOS.exec(d, l); }); return out; };
const all = (d, lines) => lines.map(l => IOS.exec(d, l)).flat();
const priv = d => { go(d, 'enable'); return d; }, cfg = d => { go(d, 'enable', 'conf t'); return d; };
const text = o => o.join('\n');

/* ---------- scenarios ---------- */
t('18 scenarios in 3 levels, unique ids, every one has story, topology, checks, 2 hints and a solution', () => {
  eq(SCENARIOS.length, 18); eq(new Set(SCENARIOS.map(x => x.id)).size, 18);
  eq(JSON.stringify([...new Set(SCENARIOS.map(x => x.lvl))]), JSON.stringify(['Beginner', 'Intermediate', 'Advanced']));
  SCENARIOS.forEach(x => { ok(x.story.length > 40 && x.topo && x.checks.length >= 2 && x.hints.length === 2 && x.solution.length >= 3, x.id); });
});
SCENARIOS.forEach(sc => {
  t(`[${sc.id}] fresh device fails at least one check (tests are not vacuous)`, () => { const d = IOS.makeDevice(sc.device); ok(sc.checks.some(c => c.f(d) !== true), 'already solved'); });
  t(`[${sc.id}] the written solution passes ALL ${sc.checks.length} checks with no error line`, () => {
    const d = IOS.makeDevice(sc.device), errs = [];
    sc.solution.forEach(l => IOS.exec(d, l).forEach(o => { if (/^% (Invalid|Incomplete|Ambiguous|Unrecognized|Please|Login disabled)|rejected|Bad mask|^\s*\^$/.test(o)) errs.push(l + ' → ' + o); }));
    eq(errs.length, 0, errs.join(' | '));
    sc.checks.forEach(c => { eq(c.f(d), true, c.t); });
  });
  t(`[${sc.id}] a wrong answer is detected: skipping the last config line fails a check`, () => {
    const d = IOS.makeDevice(sc.device), cmds = sc.solution.filter(l => !/^(show|ping|end|exit|enable|conf)/.test(l));
    if (cmds.length < 2) return true;
    const drop = cmds[cmds.length - 1]; sc.solution.forEach(l => { if (l !== drop) IOS.exec(d, l); });
    ok(sc.checks.some(c => c.f(d) !== true), 'dropping "' + drop + '" still passed everything');
  });
});

/* ---------- modes and prompts ---------- */
t('prompt changes with the mode: > # (config)# (config-if)# (config-line)# (config-vlan)# (config-router)# (dhcp-config)# (config-std-nacl)#', () => {
  const d = rt(); const seq = [['', 'Router>'], ['enable', 'Router#'], ['conf t', 'Router(config)#'], ['interface gi0/0', 'Router(config-if)#'], ['exit', 'Router(config)#'], ['line vty 0 4', 'Router(config-line)#'], ['exit', 'Router(config)#'], ['router ospf 1', 'Router(config-router)#'], ['exit', 'Router(config)#'], ['ip dhcp pool P', 'Router(dhcp-config)#'], ['exit', 'Router(config)#'], ['ip access-list standard A', 'Router(config-std-nacl)#'], ['end', 'Router#'], ['disable', 'Router>']];
  seq.forEach(([c, p]) => { if (c) go(d, c); eq(IOS.prompt(d), p, c); });
  const sw1 = cfg(sw()); go(sw1, 'vlan 5'); eq(IOS.prompt(sw1), 'Switch(config-vlan)#'); go(sw1, 'exit', 'interface range fa0/1 - 2'); eq(IOS.prompt(sw1), 'Switch(config-if-range)#');
  const r2 = cfg(rt()); go(r2, 'interface gi0/0.10'); eq(IOS.prompt(r2), 'Router(config-subif)#');
});
t('hostname change updates the prompt', () => { const d = cfg(sw()); go(d, 'hostname Lab-1'); eq(IOS.prompt(d), 'Lab-1(config)#'); });
t('exit/end: exit goes one level up, end jumps to #; Ctrl-Z style "end" works from deep modes', () => { const d = cfg(sw()); go(d, 'interface fa0/1', 'exit'); eq(IOS.prompt(d), 'Switch(config)#'); go(d, 'interface fa0/1', 'end'); eq(IOS.prompt(d), 'Switch#'); });
t('"do" runs privileged commands from config mode without leaving the mode', () => { const d = cfg(sw()); go(d, 'interface fa0/1'); const o = go(d, 'do show ip interface brief'); ok(text(o).includes('FastEthernet0/1')); eq(IOS.prompt(d), 'Switch(config-if)#'); });

/* ---------- command recognition ---------- */
t('abbreviations work: conf t, int fa0/1, sh ip int br, sw mo acc, no sh', () => {
  const d = priv(sw()); eq(go(d, 'conf t').length, 1); go(d, 'int fa0/1'); eq(go(d, 'sw mo acc').length, 0); eq(d.cfg.ifaces['Fa0/1'].swMode, 'access'); go(d, 'sh'); eq(d.cfg.ifaces['Fa0/1'].shut, true); go(d, 'no sh'); eq(d.cfg.ifaces['Fa0/1'].shut, false);
  go(d, 'end'); ok(text(go(d, 'sh ip int br')).includes('Interface'));
});
t('interface name forms: fa0/1, fastethernet0/1, Fa 0/1 style, gi0/1, g0/1, vlan 10, vlan10, lo0', () => { const d = cfg(sw()); ['interface fa0/1', 'interface fastethernet0/1', 'interface fa 0/1', 'interface gi0/1', 'interface g0/1', 'interface vlan 10', 'interface vlan10'].forEach(l => { const o = go(d, l); eq(o.length, 0, l + ' → ' + o.join('|')); go(d, 'exit'); }); const r = cfg(rt()); eq(go(r, 'interface lo0').length, 0); });
t('invalid command: caret under the first bad token + "% Invalid input detected"', () => {
  const d = cfg(sw()); const o = go(d, 'hostnme X'); eq(o.length, 2); eq(o[1], "% Invalid input detected at '^' marker."); eq(o[0], ' '.repeat('Switch(config)#'.length) + '^');
  const o2 = go(d, 'interface fa0/99'); eq(o2[0], ' '.repeat('Switch(config)#interface '.length) + '^');
});
t('incomplete command: "hostname", "ip route 10.0.0.0" and "show ip" say % Incomplete command.', () => { const d = cfg(sw()); eq(go(d, 'hostname')[0], '% Incomplete command.'); eq(go(d, 'ip route 10.0.0.0')[0], '% Incomplete command.'); go(d, 'end'); eq(go(d, 'show ip')[0], '% Incomplete command.'); });
t('ambiguous command is reported (e.g. "s" + "c" collisions in config-if)', () => { const d = cfg(sw()); go(d, 'interface fa0/1'); eq(go(d, 'ip a')[0].startsWith('% '), true); const o = go(d, 'swit mode acc'); eq(o.length, 0); });
t('commands from the wrong mode are rejected: show run in user mode, conf t in user mode, ip address in config mode', () => {
  const d = sw(); ok(text(go(d, 'show running-config')).includes('Invalid')); ok(text(go(d, 'configure terminal')).includes('Invalid')); go(d, 'enable', 'conf t'); ok(text(go(d, 'ip address 1.1.1.1 255.255.255.0')).includes('Invalid'));
});
t('"no" prefix: no shutdown, no ip domain-lookup, no vlan, no ip route', () => { const d = cfg(sw()); go(d, 'no ip domain-lookup'); eq(d.cfg.domainLookup, false); go(d, 'ip domain-lookup'); eq(d.cfg.domainLookup, true); go(d, 'vlan 7', 'exit', 'no vlan 7'); eq(d.cfg.vlans[7], undefined); ok(text(go(d, 'no vlan 1')).includes('may not be deleted')); });
t('blank line does nothing; unknown "no" target is invalid', () => { const d = cfg(sw()); eq(go(d, '   ').length, 0); ok(text(go(d, 'no foobar')).includes('Invalid')); });

/* ---------- help and tab ---------- */
t('"?" lists next keywords; "sh?" lists completions; "ip ?" shows route/ssh/dhcp', () => {
  const d = priv(sw()); const o = text(go(d, 'show ?')); ok(/running-config/.test(o) && /vlan/.test(o) && /ip/.test(o));
  ok(text(go(d, 'sh?')).includes('show')); const c = cfg(sw()); const o2 = text(go(c, 'ip ?')); ok(/route/.test(o2) && /ssh/.test(o2) && /dhcp/.test(o2));
});
t('Tab completes unique prefixes and common prefixes', () => { const d = cfg(sw()); eq(IOS.tab(d, 'hostn'), 'hostname '); eq(IOS.tab(d, 'interf'), 'interface '); eq(IOS.tab(d, 'ip dom'), 'ip domain'); eq(IOS.tab(d, 'zzz'), null); go(d, 'end'); eq(IOS.tab(d, 'sh ru'), 'sh running-config '); });

/* ---------- switch behaviour ---------- */
t('switchport access vlan auto-creates a missing VLAN with a message (like real IOS)', () => { const d = cfg(sw()); go(d, 'interface fa0/1'); const o = go(d, 'switchport access vlan 77'); ok(text(o).includes('Creating vlan 77')); ok(d.cfg.vlans[77]); eq(d.cfg.vlans[77].name, 'VLAN0077'); });
t('interface range: fa0/1 - 4, fa0/1-4, "fa0/1 , fa0/3" and out-of-range rejected', () => { const d = cfg(sw()); go(d, 'interface range fa0/1 - 4', 'switchport mode access'); [1, 2, 3, 4].forEach(i => eq(d.cfg.ifaces['Fa0/' + i].swMode, 'access')); eq(d.cfg.ifaces['Fa0/5'].swMode, ''); go(d, 'exit'); eq(go(d, 'interface range fa0/6-7').length, 0); go(d, 'exit'); eq(go(d, 'interface range fa0/9 , fa0/11').length, 0); go(d, 'exit'); ok(text(go(d, 'interface range fa0/20 - 40')).includes('Invalid')); });
t('trunk allowed vlan: set, add, remove, all, none and compressed ranges in running-config', () => { const d = cfg(sw()); go(d, 'interface gi0/1', 'switchport mode trunk', 'switchport trunk allowed vlan 10,20,30-32'); eq(d.cfg.ifaces['Gi0/1'].trunkAllowed.join(), '10,20,30,31,32'); go(d, 'switchport trunk allowed vlan add 40'); ok(d.cfg.ifaces['Gi0/1'].trunkAllowed.includes(40)); go(d, 'switchport trunk allowed vlan remove 20'); ok(!d.cfg.ifaces['Gi0/1'].trunkAllowed.includes(20)); go(d, 'end'); ok(text(go(d, 'show running-config')).includes('allowed vlan 10,30-32,40')); go(d, 'conf t', 'interface gi0/1', 'switchport trunk allowed vlan all'); eq(d.cfg.ifaces['Gi0/1'].trunkAllowed, null); });
t('port-security needs access/trunk mode first: "Command rejected … dynamic port"', () => { const d = cfg(sw()); go(d, 'interface fa0/2'); ok(text(go(d, 'switchport port-security')).includes('dynamic port')); eq(d.cfg.ifaces['Fa0/2'].ps.on, false); go(d, 'switchport mode access'); eq(go(d, 'switchport port-security').length, 0); eq(d.cfg.ifaces['Fa0/2'].ps.on, true); });
t('physical switch port refuses "ip address" (L2 port) but SVI accepts it', () => { const d = cfg(sw()); go(d, 'interface fa0/1'); ok(text(go(d, 'ip address 10.0.0.1 255.255.255.0')).includes('Invalid')); go(d, 'exit', 'interface vlan 1'); eq(go(d, 'ip address 10.0.0.2 255.255.255.0').length, 0); });
t('router port refuses switchport commands', () => { const d = cfg(rt()); go(d, 'interface gi0/0'); ok(text(go(d, 'switchport mode access')).includes('Invalid')); });
t('show vlan brief lists VLANs with their ports; trunk ports are not listed under access VLANs', () => { const d = cfg(sw()); go(d, 'vlan 10', 'name Sales', 'exit', 'interface fa0/1', 'switchport mode access', 'switchport access vlan 10', 'exit', 'interface fa0/2', 'switchport mode trunk', 'end'); const o = text(go(d, 'show vlan brief')); ok(/^10\s+Sales\s+active\s+Fa0\/1\b/m.test(o), o); ok(!/Fa0\/2,|Fa0\/2$/m.test(o.split('\n').filter(l => /^1\s/.test(l)).join('\n'))); });
t('show interfaces trunk prints mode, native VLAN and allowed list', () => { const d = IOS.makeDevice(Object.assign({}, SCENARIOS.find(x => x.id === 'vlans').device, { cabled: 'all' })); cfg(d); go(d, 'vlan 99', 'exit', 'interface gi0/1', 'switchport mode trunk', 'switchport trunk native vlan 99', 'switchport trunk allowed vlan 10,99', 'end'); const o = text(go(d, 'show interfaces trunk')); ok(/Gi0\/1\s+on\s+802.1q\s+trunking\s+99/.test(o), o); ok(/Gi0\/1\s+10,99/.test(o), o); });

/* ---------- interfaces and addressing ---------- */
t('router interfaces start administratively down; no shutdown brings them up/up and prints %LINK / %LINEPROTO', () => { const d = cfg(rt()); ok(text(go(d, 'do show ip interface brief')).match(/GigabitEthernet0\/0\s+unassigned\s+YES unset\s+administratively down\s+down/)); go(d, 'interface gi0/0'); const o = go(d, 'no shutdown'); ok(/changed state to up/.test(text(o)) && /LINEPROTO/.test(text(o))); eq(IOS.isUp(d, 'Gi0/0'), true); });
t('ip address validation: bad mask, network/broadcast address ("Bad mask /24 for address …"), garbage', () => { const d = cfg(rt()); go(d, 'interface gi0/0'); ok(text(go(d, 'ip address 300.1.1.1 255.255.255.0')).includes('Invalid')); ok(text(go(d, 'ip address 10.0.0.1 255.0.255.0')).includes('Invalid')); ok(text(go(d, 'ip address 192.168.1.0 255.255.255.0')).includes('Bad mask /24')); ok(text(go(d, 'ip address 192.168.1.255 255.255.255.0')).includes('Bad mask')); eq(d.cfg.ifaces['Gi0/0'].ip, ''); eq(go(d, 'ip address 192.168.1.1 255.255.255.0').length, 0); eq(d.cfg.ifaces['Gi0/0'].ip, '192.168.1.1'); });
t('/30 and /31 and /32 style masks are accepted for host addresses', () => { const d = cfg(rt()); go(d, 'interface gi0/1'); eq(go(d, 'ip address 10.0.0.1 255.255.255.252').length, 0); eq(go(d, 'ip address 10.0.0.1 255.255.255.255').length, 0); });
t('show ip interface brief reflects IP, method and status; Vlan1 is administratively down by default', () => { const d = cfg(sw()); const o = text(go(d, 'do show ip interface brief')); ok(/Vlan1\s+unassigned\s+YES unset\s+administratively down\s+down/.test(o), o); });
t('an uncabled switch port shows down/down; a cabled port up/up; shutdown makes it administratively down', () => { const d = dev('trunk'); go(d, 'enable'); let o = text(go(d, 'show ip interface brief')); ok(/GigabitEthernet0\/1\s+unassigned\s+YES unset\s+up\s+up/.test(o)); ok(/FastEthernet0\/3\s+unassigned\s+YES unset\s+down\s+down/.test(o)); go(d, 'conf t', 'interface gi0/1', 'shutdown', 'end'); ok(/GigabitEthernet0\/1\s+unassigned\s+YES unset\s+administratively down\s+down/.test(text(go(d, 'show ip interface brief')))); });
t('SVI comes up only when its VLAN exists and has an up port', () => { const d = dev('svi'); go(d, 'enable', 'conf t', 'interface vlan 1', 'no shutdown', 'end'); eq(IOS.isUp(d, 'Vlan1'), true); go(d, 'conf t', 'interface vlan 50', 'no shutdown', 'end'); eq(IOS.isUp(d, 'Vlan50'), false); });
t('subinterfaces: created only on routers with an existing parent; encapsulation only on subinterfaces', () => { const d = cfg(rt()); go(d, 'interface gi0/0.10'); eq(IOS.prompt(d), 'Router(config-subif)#'); eq(go(d, 'encapsulation dot1q 10').length, 0); go(d, 'exit', 'interface gi0/0'); ok(text(go(d, 'encapsulation dot1q 10')).includes('Invalid')); go(d, 'exit'); ok(text(go(d, 'interface gi0/5.10')).includes('Invalid')); });

/* ---------- global config, lines, SSH ---------- */
t('enable secret is stored hashed in running-config; enable password shows plain until service password-encryption', () => { const d = cfg(sw()); go(d, 'enable secret Cisco@123', 'enable password plain1'); let o = text(go(d, 'do show running-config')); ok(/enable secret 5 \$1\$/.test(o) && !o.includes('Cisco@123')); ok(o.includes('enable password plain1')); go(d, 'service password-encryption'); o = text(go(d, 'do show running-config')); ok(/enable password 7 /.test(o) && !o.includes('plain1')); });
t('login before password prints the real IOS warning; with a password it does not', () => { const d = cfg(sw()); go(d, 'line console 0'); ok(text(go(d, 'login')).includes("% Login disabled on line 0, until 'password' is set")); go(d, 'password x'); eq(go(d, 'login').length, 0); });
t('line vty ranges: 0 4 and 5 15 are separate blocks; invalid range rejected', () => { const d = cfg(sw()); go(d, 'line vty 0 4', 'password a', 'login', 'exit', 'line vty 5 15', 'password b', 'login', 'exit'); eq(Object.keys(d.cfg.lines.vty).join('|'), '0 4|5 15'); eq(IOS.vtyCovers(d, 15).length, 1); ok(text(go(d, 'line vty 0 99')).includes('Invalid')); });
t('banner motd: one-line form and multi-line form with delimiter', () => { const d = cfg(sw()); go(d, 'banner motd #Authorized only#'); eq(d.cfg.banner, 'Authorized only'); const o = go(d, 'banner motd $Line one'); ok(text(o).includes("End with the character '$'")); eq(IOS.prompt(d), ''); go(d, 'second line$'); eq(d.cfg.banner, 'Line one\nsecond line'); eq(IOS.prompt(d), 'Switch(config)#'); });
t('crypto key generate rsa needs a domain name; asks for modulus bits; SSH v2 needs >= 768 bits', () => {
  const d = cfg(sw()); ok(text(go(d, 'crypto key generate rsa')).includes('define a domain-name')); go(d, 'ip domain-name x.local'); const o = go(d, 'crypto key generate rsa'); ok(text(o).includes('The name for the keys will be: Switch.x.local')); eq(IOS.prompt(d), 'How many bits in the modulus [512]: '); go(d, ''); eq(d.cfg.rsa, 512); ok(text(go(d, 'ip ssh version 2')).includes('768')); eq(d.cfg.sshVer, 1);
  go(d, 'crypto key generate rsa modulus 2048'); eq(d.cfg.rsa, 2048); eq(go(d, 'ip ssh version 2').length, 0); eq(d.cfg.sshVer, 2); ok(text(go(d, 'do show ip ssh')).includes('version 2.0'));
});
t('usernames: secret is hashed, password plain; "no username" removes it', () => { const d = cfg(sw()); go(d, 'username a secret S1', 'username b password P1'); const o = text(go(d, 'do show running-config')); ok(/username a secret 5/.test(o) && /username b password P1/.test(o) && !o.includes('S1')); go(d, 'no username a'); eq(d.cfg.users.a, undefined); });

/* ---------- routing, DHCP, ACL, OSPF ---------- */
t('static routes appear in show ip route only when the next hop is reachable; default route sets the gateway of last resort', () => { const d = dev('static'); go(d, 'enable'); ok(text(go(d, 'show ip route')).includes('Gateway of last resort is not set')); go(d, 'conf t', 'ip route 172.16.0.0 255.255.0.0 10.0.0.2', 'ip route 0.0.0.0 0.0.0.0 10.0.0.2', 'ip route 8.8.8.0 255.255.255.0 99.9.9.9', 'end'); const o = text(go(d, 'show ip route')); ok(/S\s+172\.16\.0\.0\/16 \[1\/0\] via 10\.0\.0\.2/.test(o), o); ok(/S\*\s+0\.0\.0\.0\/0 \[1\/0\] via 10\.0\.0\.2/.test(o), o); ok(!o.includes('8.8.8.0'), 'unreachable next hop must not be installed'); ok(o.includes('Gateway of last resort is 10.0.0.2')); ok(/C\s+192\.168\.1\.0\/24 is directly connected, GigabitEthernet0\/0/.test(o)); });
t('ip route validation: bad mask / next hop rejected; "no ip route" removes it', () => { const d = cfg(rt()); ok(text(go(d, 'ip route 10.0.0.0 255.0.255.0 1.1.1.1')).includes('Invalid')); ok(text(go(d, 'ip route 10.0.0.0 255.0.0.0 !!')).includes('Invalid')); go(d, 'ip route 10.0.0.0 255.0.0.0 1.1.1.1'); eq(d.cfg.routes.length, 1); go(d, 'no ip route 10.0.0.0 255.0.0.0 1.1.1.1'); eq(d.cfg.routes.length, 0); });
t('ping: replies for own interface IP and for scenario hosts that are routable; times out otherwise', () => { const d = dev('static'); go(d, 'enable'); ok(text(go(d, 'ping 192.168.1.1')).includes('!!!!!')); ok(text(go(d, 'ping 10.0.0.2')).includes('!!!!!')); ok(text(go(d, 'ping 172.16.5.5')).includes('Success rate is 0')); go(d, 'conf t', 'ip route 172.16.0.0 255.255.0.0 10.0.0.2', 'end'); ok(text(go(d, 'ping 172.16.5.5')).includes('Success rate is 100')); ok(text(go(d, 'ping 8.8.8.8')).includes('Success rate is 0')); });
t('DHCP: excluded-address (one and two arguments), pool sub-mode, show ip dhcp pool', () => { const d = cfg(rt()); go(d, 'ip dhcp excluded-address 10.0.0.1', 'ip dhcp excluded-address 10.0.0.2 10.0.0.9'); eq(d.cfg.dhcp.excluded.length, 2); go(d, 'ip dhcp pool P', 'network 10.0.0.0 255.255.255.0', 'default-router 10.0.0.1', 'dns-server 8.8.8.8 1.1.1.1', 'end'); eq(d.cfg.dhcp.pools.P.dns.length, 2); ok(text(go(d, 'show ip dhcp pool')).includes('Pool P')); go(d, 'conf t', 'ip dhcp pool P'); ok(text(go(d, 'dns-server nope')).includes('Invalid')); });
t('ACLs: named standard/extended, numbered, rule normalisation (eq www = eq 80), sequence numbers, show access-lists', () => { const d = cfg(rt()); go(d, 'ip access-list extended WEB', 'deny tcp any host 1.1.1.1 eq www', '20 permit ip any any', 'end'); eq(d.cfg.acls.WEB.rules.join('|'), 'deny tcp any host 1.1.1.1 eq 80|permit ip any any'); go(d, 'conf t', 'access-list 10 deny host 2.2.2.2', 'access-list 10 permit any'); eq(d.cfg.acls['10'].rules.length, 2); go(d, 'end'); const o = text(go(d, 'show access-lists')); ok(o.includes('Extended IP access list WEB') && o.includes('Standard IP access list 10') && /10 deny tcp any host 1.1.1.1 eq 80/.test(o), o); });
t('ACL errors: rule must start with permit/deny; extended rule needs a protocol; bad ACL number', () => { const d = cfg(rt()); ok(text(go(d, 'access-list 10 allow any')).includes('Invalid')); ok(text(go(d, 'access-list 110 permit any any')).includes('Invalid')); ok(text(go(d, 'access-list 500 permit any')).includes('Invalid')); });
t('ip access-group on an interface (in/out) shows in running-config', () => { const d = cfg(rt()); go(d, 'interface gi0/1', 'ip access-group A in', 'ip access-group B out', 'end'); const o = text(go(d, 'show running-config')); ok(/ip access-group A in/.test(o) && /ip access-group B out/.test(o)); });
t('OSPF: router-id, network statements (wildcard validated), passive-interface, show ip protocols', () => { const d = cfg(rt()); go(d, 'router ospf 1', 'router-id 1.1.1.1', 'network 10.0.0.0 0.0.0.3 area 0'); ok(text(go(d, 'network 10.0.0.0 255.255.255.252 area 0')).includes('Invalid')); ok(text(go(d, 'network 10.0.0.0 0.0.255.0 area 0')).includes('Invalid')); go(d, 'passive-interface gi0/1', 'end'); const o = text(go(d, 'show ip protocols')); ok(o.includes('Router ID 1.1.1.1') && o.includes('10.0.0.0 0.0.0.3 area 0') && o.includes('GigabitEthernet0/1'), o); });

/* ---------- save, startup, pipes ---------- */
t('startup-config: not present until saved; write memory / copy run start (with filename prompt) save it; later changes make it differ', () => { const d = cfg(sw()); go(d, 'hostname A', 'end'); ok(text(go(d, 'show startup-config')).includes('not present')); eq(IOS.saved(d), false); const o = go(d, 'copy running-config startup-config'); eq(IOS.prompt(d), 'Destination filename [startup-config]? '); go(d, ''); eq(IOS.saved(d), true); ok(text(go(d, 'show startup-config')).includes('hostname A')); go(d, 'conf t', 'hostname B', 'end'); eq(IOS.saved(d), false); go(d, 'wr'); eq(IOS.saved(d), true); });
t('output filters: | include, | exclude, | begin, | section work on show run', () => { const d = cfg(sw()); go(d, 'hostname H1', 'interface fa0/1', 'description UPLINK', 'end'); eq(go(d, 'show run | include hostname').join(), 'hostname H1'); ok(!text(go(d, 'show run | exclude !')).includes('!')); ok(go(d, 'show run | begin interface Fast')[0].startsWith('interface FastEthernet0/1')); const sec = go(d, 'show run | section interface FastEthernet0/1'); eq(sec[0], 'interface FastEthernet0/1'); ok(sec.includes(' description UPLINK')); ok(!sec.includes('hostname H1')); });
t('show running-config interface fa0/1 prints only that interface block', () => { const d = cfg(sw()); go(d, 'interface fa0/1', 'description X', 'end'); const o = text(go(d, 'show running-config interface fa0/1')); ok(o.includes('interface FastEthernet0/1') && o.includes('description X') && !o.includes('FastEthernet0/2')); });
t('running-config shows non-default values only and ends with "end"', () => { const d = cfg(sw()); go(d, 'interface fa0/3', 'switchport mode access', 'switchport access vlan 30', 'speed 100', 'duplex full', 'end'); const o = text(go(d, 'show running-config')); ok(/interface FastEthernet0\/3\n switchport access vlan 30\n switchport mode access\n speed 100\n duplex full/.test(o), o); ok(o.trim().endsWith('end')); });
t('pending prompts: Ctrl-C style cancel is handled by the UI (engine keeps a pending prompt object), blank answers use defaults', () => { const d = priv(sw()); go(d, 'configure'); eq(IOS.prompt(d), 'Configuring from terminal, memory, or network [terminal]? '); go(d, ''); eq(IOS.prompt(d), 'Switch(config)#'); });
t('engine robustness: 3000 random garbage/command-fragment lines never throw', () => {
  const words = ['show', 'ip', 'interface', 'no', 'vlan', 'switchport', 'mode', '10', 'fa0/1', 'gi0/0', '1.1.1.1', '255.255.255.0', 'access-list', 'permit', 'any', 'router', 'ospf', 'route', 'exit', 'end', '?', '|', 'include', 'description', 'name', 'banner', 'motd', '#x#', 'range', '-', 'area', 'host', 'eq', 'do', 'trunk', 'allowed', 'add', 'login', 'password'];
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const id of ['hostname', 'static', 'access']) { const d = dev(id); for (let i = 0; i < 1000; i++) { const n = 1 + Math.floor(rnd() * 5), l = Array.from({ length: n }, () => words[Math.floor(rnd() * words.length)]).join(' '); const o = IOS.exec(d, l); ok(Array.isArray(o), l); IOS.prompt(d); IOS.tab(d, l); if (d.pending) d.pending = null; } }
});
process.exit(s.finish() ? 1 : 0);
