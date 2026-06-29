// Unbound Academy — single-file SPA + Practice Virtual Labs
const data = window.__DATA__;
window._modules = data.modules;
const labs = window.__PRACTICE_LABS__ || [];
const categories = ["All", ...Array.from(new Set(labs.map(l => l.category)))];

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

marked.setOptions({ breaks:true, gfm:true });

let state = { view:'home', moduleId:null, tab:'lessons', itemIdx:null, labId:null, practiceCat:'All' };

function renderSidebar(filter='') {
  const list = $('#moduleList');
  const f = filter.toLowerCase();
  list.innerHTML = data.modules
    .filter(m => !f || m.name.toLowerCase().includes(f) || m.num.includes(f))
    .map(m => `<a class="mod-link ${m.id===state.moduleId?'active':''}" data-id="${m.id}">
      <span class="num">${m.num}</span><span>${m.name}</span></a>`).join('');
  $$('.mod-link', list).forEach(a => a.onclick = () => loadModule(a.dataset.id));
  $('#sideHome').classList.toggle('active', state.view==='home');
  $('#sidePractice').classList.toggle('active', state.view==='practice');
}

function renderHome() {
  let lessons=0, mLabs=0;
  data.modules.forEach(m => { lessons+=m.lessons.length; mLabs+=m.labs.length; });
  $('#statMods').textContent = data.modules.length;
  $('#statLessons').textContent = lessons;
  $('#statLabs').textContent = mLabs;
  $('#statPractice').textContent = labs.length;
  $('#moduleGrid').innerHTML = data.modules.map(m => `
    <div class="card" data-id="${m.id}">
      <div class="num">MODULE ${m.num}</div>
      <h3>${m.name}</h3>
      <div class="meta"><span>${m.lessons.length} lessons</span><span>${m.labs.length} labs</span></div>
    </div>`).join('');
  $$('#moduleGrid .card').forEach(c => c.onclick = () => loadModule(c.dataset.id));

  $('#practicePreview').innerHTML = labs.slice(0,6).map(l => `
    <div class="card lab" data-id="${l.num}">
      <div class="num">LAB ${l.num} · ${l.category}</div>
      <h3>${l.name}</h3>
      <div class="meta"><span>target: ${l.target}</span><span class="diff diff-${l.difficulty}">${l.difficulty}</span></div>
    </div>`).join('');
  $$('#practicePreview .card').forEach(c => c.onclick = () => { openPractice(); openLab(c.dataset.id); });
}

function loadModule(id) {
  const m = data.modules.find(x => x.id===id);
  if(!m) return;
  state.view='module'; state.moduleId=id; state.tab='lessons'; state.itemIdx=null;
  showView(); renderModule(); renderSidebar($('#search').value);
  window.scrollTo(0,0);
  if (window.innerWidth<860) $('#sidebar').classList.remove('open');
  location.hash = id;
}

function goHome() {
  state.view='home'; state.moduleId=null; state.labId=null;
  showView(); renderSidebar($('#search').value); location.hash='';
}

function openPractice() {
  state.view='practice'; state.labId=null;
  showView(); renderPractice(); renderSidebar($('#search').value);
  window.scrollTo(0,0); location.hash='practice';
}

function showView() {
  $('#home').classList.toggle('hidden', state.view!=='home');
  $('#moduleView').classList.toggle('hidden', state.view!=='module');
  $('#practiceView').classList.toggle('hidden', state.view!=='practice');
}

function renderModule() {
  const m = data.modules.find(x => x.id===state.moduleId);
  const items = m[state.tab];
  const view = $('#moduleView');
  const disclaimer = (state.tab==='labs') ? `<div class="disclaimer"><b>AUTHORIZED TARGETS ONLY //</b> Detonate in isolated VMs / lab ranges you own or have explicit written permission to test.</div>` : '';

  let body;
  if (state.itemIdx===null) {
    body = `<div class="markdown">${marked.parse(m.readme || '# '+m.name)}</div>
      ${disclaimer}
      <h3 style="margin-top:30px;color:var(--muted);font-size:13px;text-transform:uppercase;letter-spacing:1px">${state.tab}</h3>
      <div class="item-list">
        ${items.map((it,i) => `<div class="item ${state.tab==='labs'?'lab':''}" data-idx="${i}">
          <span class="title">${firstHeading(it.content) || it.file}</span>
          <span class="badge">${state.tab==='labs'?'LAB':'LESSON'} ${i+1}</span></div>`).join('')}
      </div>`;
  } else {
    const it = items[state.itemIdx];
    const prev = state.itemIdx>0 ? state.itemIdx-1 : null;
    const next = state.itemIdx<items.length-1 ? state.itemIdx+1 : null;
    body = `${disclaimer}<div class="markdown">${marked.parse(it.content)}</div>
      <div class="nav-row">
        <button class="btn" ${prev===null?'disabled style=opacity:.4':''} onclick="openItem(${prev})">← prev</button>
        <button class="btn" onclick="state.itemIdx=null;renderModule()">↑ ${state.tab}</button>
        <button class="btn primary" ${next===null?'disabled style=opacity:.4':''} onclick="openItem(${next})">next →</button>
      </div>`;
  }

  view.innerHTML = `
    <div class="mod-header">
      <div class="crumb">root@fsociety:~/modules/<b>${m.num}</b>$ cat README</div>
      <h1>// ${m.name}</h1>
      <div class="sub">${m.lessons.length} lessons · ${m.labs.length} labs · status: <span style="color:var(--red)">ARMED</span></div>
    </div>
    <div class="tabs">
      <button class="tab ${state.tab==='lessons'?'active':''}" onclick="setTab('lessons')">[ lessons ]</button>
      <button class="tab ${state.tab==='labs'?'active':''}" onclick="setTab('labs')">[ labs ]</button>
      <button class="tab" onclick="goHome()">[ ~ home ]</button>
    </div>
    ${body}`;

  $$('.item', view).forEach(el => el.onclick = () => openItem(parseInt(el.dataset.idx)));
}

function renderPractice() {
  const view = $('#practiceView');
  if (state.labId) { renderLabRunner(); return; }
  const list = state.practiceCat==='All' ? labs : labs.filter(l => l.category===state.practiceCat);
  view.innerHTML = `
    <div class="mod-header">
      <div class="crumb">root@fsociety:~/practice$ ls -al</div>
      <h1>// PRACTICE :: VIRTUAL LABS</h1>
      <div class="sub">${labs.length} interactive labs · in-browser terminal · status: <span style="color:var(--red)">ARMED</span></div>
    </div>
    <div class="disclaimer"><b>SIMULATED RANGE //</b> These targets are fake. Commands return scripted output to teach tradecraft. Never run real attack tooling against systems you don't own.</div>
    <div class="practice-cats">
      ${categories.map(c => `<button class="tab ${state.practiceCat===c?'active':''}" data-cat="${c}">[ ${c.toLowerCase()} ]</button>`).join('')}
    </div>
    <section class="grid">
      ${list.map(l => `
        <div class="card lab" data-id="${l.num}">
          <div class="num">LAB ${l.num} · ${l.category}</div>
          <h3>${l.name}</h3>
          <p style="color:var(--muted);font-size:12px;margin:6px 0 8px">${l.brief}</p>
          <div class="meta">
            <span>target: <code>${l.target}</code></span>
            <span class="diff diff-${l.difficulty}">${l.difficulty}</span>
          </div>
          <div style="margin-top:8px;font-size:11px;color:var(--muted)">objectives: ${l.objectives.length} · ▶ click to open terminal</div>
        </div>`).join('')}
    </section>`;
  $$('.practice-cats .tab').forEach(b => b.onclick = () => { state.practiceCat=b.dataset.cat; renderPractice(); });
  $$('.card.lab', view).forEach(c => c.onclick = () => openLab(c.dataset.id));
}

function openLab(num) {
  state.labId = num; renderPractice(); window.scrollTo(0,0);
  location.hash = 'practice/' + num;
}

let termState = null;

function renderLabRunner() {
  const view = $('#practiceView');
  const lab = labs.find(l => l.num===state.labId);
  if (!lab) { state.labId=null; renderPractice(); return; }

  view.innerHTML = `
    <div class="mod-header">
      <div class="crumb">root@fsociety:~/practice/${lab.num}$ ./start_lab.sh</div>
      <h1>// LAB ${lab.num} :: ${lab.name}</h1>
      <div class="sub">target: <code>${lab.target}</code> · category: ${lab.category} · diff: <span class="diff-${lab.difficulty}">${lab.difficulty}</span></div>
    </div>
    <div class="disclaimer">
      <b>OBJECTIVES //</b>
      <ol style="margin:6px 0 0 20px">
        ${lab.objectives.map(o => `<li id="obj-${o.id}">${o.text}</li>`).join('')}
      </ol>
    </div>
    <div class="vt-wrap">
      <div class="vt-titlebar">
        <span class="vt-dot red"></span><span class="vt-dot yellow"></span><span class="vt-dot green"></span>
        <span class="vt-title">lab-${lab.num} :: ${lab.name} — ${lab.target}</span>
        <button class="vt-x" id="vtClose">× close</button>
      </div>
      <div class="vt-screen" id="vtScreen">
        <div class="vt-inputline">
          <span class="vt-prompt" id="vtPrompt">root@fsociety:/loot# </span>
          <input class="vt-input" id="vtInput" spellcheck="false" autocomplete="off" autocapitalize="off" />
          <span class="vt-caret">▌</span>
        </div>
      </div>
      <div class="vt-statusbar">
        <span>objectives: <b id="vtProgress">0/${lab.objectives.length}</b></span>
        <span>diff: <b class="vt-diff-${lab.difficulty}">${lab.difficulty}</b></span>
        <span>category: ${lab.category}</span>
        <span>type <b>help</b> · <b>objectives</b> · <b>exit</b></span>
      </div>
    </div>
    <div class="nav-row">
      <button class="btn" id="vtBack">← back to lab list</button>
      <button class="btn primary" id="vtNext">next lab →</button>
    </div>`;

  termState = { lab, completed:new Set(), history:[], histIdx:-1, lines:[] };
  printBoot();
  const inp = $('#vtInput'); inp.focus();
  inp.addEventListener('keydown', onTermKey);
  $('#vtClose').onclick = $('#vtBack').onclick = () => { state.labId=null; renderPractice(); };
  $('#vtNext').onclick = () => {
    const i = labs.findIndex(l => l.num===lab.num);
    openLab(labs[(i+1) % labs.length].num);
  };
  $('#vtScreen').addEventListener('click', () => $('#vtInput').focus());
}

function printBoot() {
  const l = termState.lab;
  pushLines([
    ['system', '[ booting Unbound Academy lab container ]'],
    ['system', `[ image: kali-rolling | net: lab-bridge0 | target: ${l.target} ]`],
    ['system', '[ tunnel established. payloads loaded. ]'],
    ['ok',     `// LAB ${l.num} — ${l.name}`],
    ['stdout', l.brief],
    ['stdout', ''],
    ['stdout', 'Type `objectives` to see goals. Type `help` for commands.'],
    ['stdout', ''],
  ]);
}

function pushLines(arr) {
  const screen = $('#vtScreen');
  const inputLine = screen.querySelector('.vt-inputline');
  arr.forEach(([kind,text]) => {
    const d = document.createElement('div');
    d.className = `vt-line vt-${kind}`;
    d.textContent = text || '\u00A0';
    screen.insertBefore(d, inputLine);
  });
  screen.scrollTop = screen.scrollHeight;
}

const HELP_LINES = [
  'built-in commands:',
  '  help                 show this help',
  '  objectives           show current lab objectives and progress',
  '  target               show the lab target',
  '  clear                clear the screen',
  '  exit                 close the terminal',
  '  ls / pwd / whoami / date / echo / cat <file>   basic shell',
  '',
  'available offensive tools (simulated):',
  '  nmap, whois, dig, nslookup, ping, curl, wget, theHarvester, sublist3r, amass,',
  '  gobuster, ffuf, sqlmap, hydra, john, hashcat, hashid, cewl, msfconsole,',
  '  searchsploit, smbclient, crackmapexec, netexec, evil-winrm, impacket-*,',
  '  bloodhound, mimikatz, responder, kerbrute, GetUserSPNs, GetNPUsers,',
  '  ticketer, secretsdump, aws, az, kubectl, docker, binwalk, apktool,',
  '  radare2, ghidra, strings, vol.py, tshark, airodump-ng, aircrack-ng, ...',
];

const KNOWN_TOOLS = /^(nmap|whois|dig|nslookup|host|curl|wget|ping|traceroute|theHarvester|sublist3r|amass|gobuster|ffuf|nikto|whatweb|wpscan|hydra|john|hashcat|sqlmap|msfconsole|searchsploit|enum4linux|smbclient|rpcclient|crackmapexec|netexec|impacket-secretsdump|secretsdump|kerbrute|bloodhound|mimikatz|responder|evil-winrm|ldapsearch|ssh|ftp|telnet|nc|ncat|socat|tcpdump|tshark|wireshark|aircrack-ng|airodump-ng|airmon-ng|hostapd|hcxdumptool|hashid|cewl|crunch|base64|openssl|gdb|radare2|r2|ghidra|strings|file|ltrace|strace|objdump|readelf|checksec|aws|az|kubectl|docker|binwalk|apktool|vol|vol\.py|GetUserSPNs|GetNPUsers|ticketer|SharpHound|trufflehog|printspoofer|juicypotato)$/i;

function runCommand(raw) {
  const cmd = raw.trim();
  pushLines([['stdin', `root@fsociety:/loot# ${cmd}`]]);
  if (!cmd) return;
  termState.history.push(cmd); termState.histIdx = -1;

  if (cmd === 'clear') { resetScreen(); return; }
  if (cmd === 'exit') { state.labId=null; renderPractice(); return; }
  if (cmd === 'help') { pushLines(HELP_LINES.map(t => ['stdout', t])); return; }
  if (cmd === 'target') { pushLines([['ok', `target: ${termState.lab.target}`]]); return; }
  if (cmd === 'pwd') { pushLines([['stdout', '/loot']]); return; }
  if (cmd === 'whoami') { pushLines([['stdout', 'root']]); return; }
  if (cmd === 'date') { pushLines([['stdout', new Date().toString()]]); return; }
  if (cmd === 'objectives') { showObjectives(); return; }
  if (cmd === 'ls' || cmd.startsWith('ls ')) {
    pushLines([['stdout', 'recon.txt  creds.txt  notes.md']]); return;
  }
  if (cmd.startsWith('echo ')) { pushLines([['stdout', cmd.slice(5).replace(/^['"]|['"]$/g,'')]]); return; }
  if (cmd.startsWith('cat ')) {
    const f = cmd.slice(4).trim();
    if (f === '/etc/passwd') pushLines([['stdout', 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33::/var/www:/usr/sbin/nologin']]);
    else if (f === 'recon.txt') pushLines([['stdout', `target: ${termState.lab.target}\nobjectives: ${termState.lab.objectives.length}\nnotes: keep stealth budget low.`]]);
    else pushLines([['stdout', `cat: ${f}: No such file or directory`]]);
    return;
  }

  let matched = false;
  for (const c of termState.lab.commands) {
    const re = typeof c.match === 'string' ? new RegExp('^'+c.match.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')) : c.match;
    if (re.test(cmd)) {
      matched = true;
      const out = Array.isArray(c.output) ? c.output : [c.output];
      pushLines(out.map(t => ['stdout', t]));
      if (c.completes && !termState.completed.has(c.completes)) {
        termState.completed.add(c.completes);
        const o = termState.lab.objectives.find(x => x.id===c.completes);
        pushLines([['ok', `[✓ objective complete] ${o.text}`]]);
        const liEl = document.getElementById('obj-'+c.completes);
        if (liEl) { liEl.style.textDecoration='line-through'; liEl.style.color='#58e07a'; }
        if (termState.completed.size === termState.lab.objectives.length) {
          pushLines([
            ['ok',''],
            ['ok','╔══════════════════════════════════════════════╗'],
            ['ok','║   LAB COMPLETE  // all objectives cleared    ║'],
            ['ok','╚══════════════════════════════════════════════╝'],
          ]);
        }
        $('#vtProgress').textContent = `${termState.completed.size}/${termState.lab.objectives.length}`;
      }
      break;
    }
  }
  if (!matched && !cmd.startsWith('echo') && !cmd.startsWith('cat')) {
    const tool = cmd.split(/\s+/)[0];
    if (KNOWN_TOOLS.test(tool)) {
      pushLines([
        ['stdout', `${tool}: command ran, but produced no useful output for this lab.`],
        ['system', 'hint: type `objectives` to see what the lab expects, then re-run the tool against the lab target.'],
      ]);
    } else {
      pushLines([['stdout', `${tool}: command not found`]]);
    }
  }
}

function showObjectives() {
  const l = termState.lab;
  pushLines([['ok', `Objectives for LAB ${l.num}:`]]);
  l.objectives.forEach((o,i) => {
    const done = termState.completed.has(o.id);
    pushLines([['stdout', `  [${done?'x':' '}] ${i+1}. ${o.text}`]]);
  });
  const pct = Math.round(termState.completed.size / l.objectives.length * 100);
  pushLines([['system', `progress: ${termState.completed.size}/${l.objectives.length} (${pct}%)`]]);
}

function resetScreen() {
  const screen = $('#vtScreen');
  const inputLine = screen.querySelector('.vt-inputline');
  screen.innerHTML = '';
  screen.appendChild(inputLine);
}

function onTermKey(e) {
  const inp = e.target;
  if (e.key === 'Enter') { e.preventDefault(); runCommand(inp.value); inp.value=''; }
  else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (!termState.history.length) return;
    const next = termState.histIdx<0 ? termState.history.length-1 : Math.max(0, termState.histIdx-1);
    termState.histIdx = next; inp.value = termState.history[next] || '';
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (termState.histIdx<0) return;
    const next = termState.histIdx+1;
    if (next >= termState.history.length) { termState.histIdx=-1; inp.value=''; }
    else { termState.histIdx=next; inp.value=termState.history[next]; }
  } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); resetScreen(); }
}

function firstHeading(md) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].replace(/^(Lesson|Lab)\s*\d+:\s*/i,'') : null;
}

window.openItem = (i) => { state.itemIdx = i; renderModule(); window.scrollTo(0,0); };
window.setTab = (t) => { state.tab=t; state.itemIdx=null; renderModule(); };
window.goHome = goHome;
window.loadModule = loadModule;
window.openPractice = openPractice;
window.state = state;
window.renderModule = renderModule;

$('#search').addEventListener('input', e => renderSidebar(e.target.value));
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#sideHome').addEventListener('click', goHome);
$('#sidePractice').addEventListener('click', openPractice);

renderHome();
renderSidebar();

// Route from hash
if (location.hash) {
  const h = location.hash.slice(1);
  if (h === 'practice') openPractice();
  else if (h.startsWith('practice/')) { openPractice(); openLab(h.slice(9)); }
  else if (data.modules.find(m => m.id===h)) loadModule(h);
}
