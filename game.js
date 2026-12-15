const SAVE = 'richter_v1';
const SENT = ['Verwarnung', 'Geldstrafe', 'Bewährung', 'Haft'];
const DEF = { money: 0, rep: 0, inv: { lupe: 0, detektor: 0 }, owned: {}, solved: 0, correct: 0, theme: 'klassisch', themes: ['klassisch'], sound: true, done: [], last: -1 };
const $ = s => document.querySelector(s);
const fresh = () => JSON.parse(JSON.stringify(DEF));

let S = load(), cur = null, phase = 'idle', tLeft = 0, tMax = 0, tab = 'court';

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE));
    const s = d ? Object.assign(fresh(), d) : fresh();
    if (s.owned.robe && !s.themes.includes('samt')) s.themes.push('samt'); // alte Samtrobe -> Design
    return s;
  } catch (e) { return fresh(); }
}
const save = () => localStorage.setItem(SAVE, JSON.stringify(S));
const lvl = () => 1 + Math.floor(S.rep / 40);
const tierOf = l => l >= 7 ? 2 : l >= 4 ? 1 : 0;
const has = id => !!S.owned[id];

function applyCosmetics() {
  document.body.className = 'theme-' + S.theme + (has('hammer') ? ' gold' : '');
  $('#snd').textContent = S.sound ? '🔊' : '🔇';
}

function renderStats() {
  const l = lvl();
  $('#stats').innerHTML = `<span>💰 ${S.money} €</span><span>⭐ Ruf ${S.rep}</span><span>Level ${l}</span><button class="tierlink" onclick="showRoad()" title="Road to Oberstes Gericht">🏛 ${TIERS[tierOf(l)].name} ▸</button><span>✔ ${S.correct}/${S.solved}</span>`;
}

function showRoad() {
  const l = lvl(), ct = TIERS[tierOf(l)];
  const rows = [...TIERS, FUTURE].map(t => {
    const need = (t.minLevel - 1) * 40 - S.rep, now = t === ct;
    const st = t.soon ? '🔒 demnächst' : need > 0 ? `🔒 noch ${need} Ruf` : now ? '▶ aktuell' : '✔ erreicht';
    const info = t.soon ? '' : ` · ${t.pay} € pro Fall · ${t.time} s Bedenkzeit`;
    return `<li class="${now ? 'now' : need > 0 || t.soon ? 'lock' : 'done'}"><div><b>${t.name}</b> <span>ab Level ${t.minLevel}</span></div><em>${st}</em><small>${t.desc}${info}</small></li>`;
  }).join('');
  openModal(`<div class="card road"><h2>Road to Oberstes Gericht</h2>
    <p>Level ${l} · Ruf ${S.rep} · noch <b>${l * 40 - S.rep}</b> Ruf bis Level ${l + 1}</p>
    <div class="timer"><div class="fill" style="width:${(S.rep % 40) / 40 * 100}%"></div></div>
    <ol class="ladder">${rows}</ol><button class="big" onclick="closeModal()">Schließen</button></div>`);
}

function setTab(t) {
  tab = t;
  $('#court').hidden = t !== 'court';
  $('#shop').hidden = t !== 'shop';
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  t === 'shop' ? renderShop() : renderCourt();
}

function newCase() {
  const t = tierOf(lvl());
  cur = generateCase(t, S.done, S.last);
  tMax = TIERS[t].time + (has('uhr') ? 20 : 0);
  tLeft = tMax;
  phase = 'read';
  renderCourt();
}

function toolBtn(id, label, used) {
  const n = S.inv[id] || 0;
  return `<button data-tool="${id}" onclick="useTool('${id}')" ${n < 1 || used ? 'disabled' : ''}>${label} (${n})</button>`;
}

function renderCourt() {
  const el = $('#court');
  if (!cur) {
    el.innerHTML = `<div class="card intro"><h2>Willkommen, Euer Ehren</h2>
      <p>Lies die Akte, prüfe die Beweise und fälle dein Urteil, bevor die Zeit abläuft. Richtige Urteile bringen Geld und Ruf.
      Mit mehr Ruf steigst du an höhere Gerichte auf: Dort gibt es mehr Geld, aber Beweise widersprechen sich oder sind gefälscht.</p>
      <button class="big" id="start" onclick="newCase()">Ersten Fall aufrufen</button></div>`;
    return;
  }
  const c = cur, done = phase === 'result';
  const ev = c.evidence.map((e, i) => {
    const sf = e.fake && (c.marked || done);
    const tag = has('assistent') ? `<span class="tag ${e.side}">${e.side === 'g' ? 'belastend' : 'entlastend'}</span>` : '';
    const play = sceneType(e.text) ? `<button class="play" onclick="playScene(${i})">▶ ${sceneType(e.text) === 'cctv' ? 'Video' : 'Handy'}</button>` : '';
    return `<li class="${sf ? 'fake' : ''}">${tag}${e.text}${sf ? ' <b class="fk">GEFÄLSCHT</b>' : ''} ${play}</li>`;
  }).join('');
  const msgs = c.msgs.map(m => `<p class="msg">${m}</p>`).join('');
  let act;
  if (phase === 'read') {
    act = `<div class="tools">${toolBtn('lupe', '🔍 Lupe', c.marked)}${toolBtn('detektor', '📟 Lügendetektor', c.detect)}</div>${msgs}
      <div class="verdict"><button class="big g" id="vg" onclick="choose()">Schuldig</button><button class="big i" id="vi" onclick="judge(false)">Nicht schuldig</button></div>`;
  } else if (phase === 'sentence') {
    act = `${msgs}<p>Strafmaß wählen:</p><div class="verdict">${SENT.map((s, i) => `<button class="big" data-s="${i + 1}" onclick="judge(true,${i + 1})">${s}</button>`).join('')}</div>
      <button class="link" onclick="phase='read';renderCourt()">← zurück</button>`;
  } else {
    const r = c.res;
    act = `<div class="result ${r.ok ? 'ok' : 'bad'}"><h3>${r.title}</h3>
      <p>Wahrheit: <b>${c.guilty ? 'schuldig' : 'unschuldig'}</b>${c.guilty ? ` · angemessen: <b>${SENT[c.sev - 1]}</b>` : ''}</p>
      <ul>${r.notes.map(n => `<li>${n}</li>`).join('')}</ul>
      <p class="sum">${r.pay > 0 ? '+' : ''}${r.pay} € · Ruf ${r.rep >= 0 ? '+' : ''}${r.rep}</p>
      ${r.up ? `<p class="up">Beförderung! Level ${lvl()} – ${TIERS[tierOf(lvl())].name}</p>` : ''}
      <button class="big" id="next" onclick="newCase()">Nächster Fall</button></div>`;
  }
  el.innerHTML = `<div class="card case">
    <div class="head"><span>${c.az} · ${TIERS[c.tier].name}</span><span>Tattag: ${c.date}</span></div>
    <h2>${c.charge}</h2><p class="story">${c.story}</p>
    <div class="st"><p><b>Anklage:</b> „${c.sK}“</p><p><b>Verteidigung (${c.A}):</b> „${c.sA}“ <button class="play" onclick="speak(cur)">🔊 Anhören</button></p></div>
    <h3>Beweismittel</h3><ul class="ev">${ev}</ul>
    ${done ? '' : '<div class="timer"><div id="tbar"></div><span id="ttxt"></span></div>'}
    ${act}</div>`;
  updTimer();
}

function useTool(id) {
  const c = cur;
  if (!(S.inv[id] > 0) || phase !== 'read') return;
  S.inv[id]--;
  if (id === 'lupe') { c.marked = true; c.msgs.push(c.evidence.some(e => e.fake) ? '🔍 Die Lupe deckt Fälschungen auf.' : '🔍 Keine Fälschung gefunden.'); }
  else { c.detect = true; c.msgs.push(c.guilty ? '📟 Der Angeklagte lügt.' : '📟 Der Angeklagte sagt die Wahrheit.'); }
  save(); renderCourt();
}

function choose() { phase = 'sentence'; renderCourt(); }

function judge(v, s) {
  if (phase !== 'read' && phase !== 'sentence') return;
  const c = cur, T = TIERS[c.tier], before = lvl();
  let pay = 0, rep = 0, ok = false, title;
  const notes = [];
  if (v === null) { rep = -3; title = 'Vertagt'; notes.push('Die Zeit ist abgelaufen, der Fall wurde vertagt.'); }
  else if (v === c.guilty) {
    ok = true; title = 'Richtiges Urteil'; pay = T.pay; rep = 5 + c.tier * 2;
    if (v) {
      const d = Math.abs(s - c.sev);
      if (d === 0) { pay *= 1.5; notes.push('Strafmaß perfekt: +50 %'); }
      else if (d >= 2) { pay *= 0.7; notes.push('Strafmaß unangemessen: −30 %'); }
      else notes.push('Strafmaß vertretbar.');
    }
    const tb = tLeft / tMax * 0.3;
    pay *= 1 + tb; notes.push(`Zeitbonus: +${Math.round(tb * 100)} %`);
    S.correct++;
  } else { rep = -8; title = 'Fehlurteil'; notes.push('Das Urteil wird in der Berufung aufgehoben. Kein Honorar.'); }
  pay = Math.round(pay);
  S.money += pay; S.rep = Math.max(0, S.rep + rep); S.solved++;
  if (!S.done.includes(c.tpl)) S.done.push(c.tpl);
  S.last = c.tpl;
  c.res = { ok, title, pay, rep, notes, up: lvl() > before };
  phase = 'result';
  stopVoice();
  save(); renderStats(); renderCourt();
  if (v !== null) sfxGavel();
  if (has('hammer') && v !== null) { const g = $('#gavel'); g.classList.remove('hit'); void g.offsetWidth; g.classList.add('hit'); }
}

function updTimer() {
  const b = $('#tbar');
  if (!b) return;
  b.style.width = (tLeft / tMax * 100) + '%';
  b.classList.toggle('low', tLeft <= 10);
  $('#ttxt').textContent = tLeft + ' s';
}

setInterval(() => {
  if (tab !== 'court' || modalOpen || (phase !== 'read' && phase !== 'sentence')) return;
  tLeft--;
  if (tLeft <= 0) judge(null); else updTimer();
}, 1000);

function renderShop() {
  $('#shop').innerHTML = `<div class="grid">${ITEMS.map(it => {
    const own = it.type !== 'use' && has(it.id);
    const cnt = it.type === 'use' ? ` · Vorrat: ${S.inv[it.id] || 0}` : '';
    return `<div class="card item"><div class="ic">${it.icon}</div><h3>${it.name}</h3><p>${it.desc}</p>
      <p class="price">${it.price} €${cnt}</p>
      <button data-buy="${it.id}" onclick="buy('${it.id}')" ${own || S.money < it.price ? 'disabled' : ''}>${own ? 'Gekauft' : 'Kaufen'}</button></div>`;
  }).join('')}</div>
  <h2 class="sec">Designs</h2><div class="grid">${THEMES.map(t => {
    const own = S.themes.includes(t.id), act = S.theme === t.id;
    const btn = act ? '<button disabled>Aktiv</button>' : own ? `<button onclick="setTheme('${t.id}')">Auswählen</button>`
      : `<button onclick="setTheme('${t.id}')" ${S.money < t.price ? 'disabled' : ''}>Kaufen · ${t.price} €</button>`;
    return `<div class="card item"><div class="sw">${t.sw.map(c => `<i style="background:${c}"></i>`).join('')}</div><h3>${t.name}</h3>${btn}</div>`;
  }).join('')}</div>
  <p class="hint">Der Spielstand wird im Browser gespeichert. <button class="link" onclick="resetGame()">Neu beginnen</button></p>`;
}

function buy(id) {
  const it = ITEMS.find(i => i.id === id);
  if (S.money < it.price || (it.type !== 'use' && has(id))) return;
  S.money -= it.price;
  if (it.type === 'use') S.inv[id] = (S.inv[id] || 0) + it.qty; else S.owned[id] = true;
  save(); renderStats(); renderShop(); applyCosmetics();
}

function setTheme(id) {
  const t = THEMES.find(x => x.id === id);
  if (!S.themes.includes(id)) {
    if (S.money < t.price) return;
    S.money -= t.price; S.themes.push(id);
  }
  S.theme = id;
  save(); renderStats(); renderShop(); applyCosmetics();
}

function toggleSound() { S.sound = !S.sound; if (!S.sound) stopVoice(); save(); applyCosmetics(); }

function resetGame() {
  if (!confirm('Spielstand wirklich löschen?')) return;
  S = fresh(); save(); cur = null; phase = 'idle';
  renderStats(); applyCosmetics(); setTab('court');
}

document.querySelectorAll('nav button[data-tab]').forEach(b => b.onclick = () => setTab(b.dataset.tab));
$('#snd').onclick = toggleSound;
renderStats(); applyCosmetics(); setTab('court');
