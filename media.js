// ---------- Modal ----------
let modalOpen = false;
function openModal(html) { modalOpen = true; const m = $('#modal'); m.innerHTML = html; m.hidden = false; }
function closeModal() { modalOpen = false; const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

// ---------- Hammer-Sound (Web Audio, keine Datei nötig) ----------
let AC = null;
function sfxGavel() {
  if (!S.sound) return;
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  const t0 = AC.currentTime;
  [0, 0.22].forEach((d, i) => {
    const t = t0 + d, vol = i ? 0.6 : 0.9;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 0.3);
    const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * 0.06, AC.sampleRate), dd = b.getChannelData(0);
    for (let k = 0; k < dd.length; k++) dd[k] = (Math.random() * 2 - 1) * (1 - k / dd.length);
    n.buffer = b;
    const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
    const ng = AC.createGain(); ng.gain.value = vol * 0.8;
    n.connect(f).connect(ng).connect(AC.destination); n.start(t);
  });
}

// ---------- Stimmen: audio/<fall>_<f|m>.mp3, sonst Browser-Stimme ----------
let curAudio = null;
function stopVoice() { if (curAudio) { curAudio.pause(); curAudio = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
function speak(c) {
  if (!S.sound) return;
  stopVoice();
  const a = new Audio(`audio/${c.tpl}_${c.gender}.mp3`);
  curAudio = a;
  let fell = false;
  const fallback = () => { if (!fell && curAudio === a) { fell = true; tts(c.sA, c.gender, c.A); } };
  a.onerror = fallback;
  a.play().catch(fallback);
}
function tts(text, g, name) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  const fem = /katja|hedda|anna|petra|marlene|vicki|helena|seraphina|amala|elke|female|frau/i;
  const vs = speechSynthesis.getVoices().filter(v => v.lang.startsWith('de'));
  const pool = vs.filter(v => g === 'f' ? fem.test(v.name) : !fem.test(v.name));
  const h = [...name].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  u.voice = pool[h % (pool.length || 1)] || vs[0] || null;
  u.pitch = (g === 'f' ? 1.1 : 0.85) + (h % 3) * 0.05;
  speechSynthesis.speak(u);
}

// ---------- Cutscenes für Video- und Handy-Beweise ----------
function sceneType(t) {
  if (/Video|Kamera|Überwachung/i.test(t)) return 'cctv';
  if (/Nachricht|Screenshot|Foto/i.test(t)) return 'phone';
  return null;
}

function playScene(i) {
  const e = cur.evidence[i], type = sceneType(e.text);
  openModal(`<div class="card scene"><canvas id="cv" width="480" height="270"></canvas><p id="cap"></p>
    <button onclick="playScene(${i})">↺ Nochmal</button> <button class="big" onclick="closeModal()">Schließen</button></div>`);
  const cv = $('#cv'), x = cv.getContext('2d'), start = performance.now(), dur = 5000;
  const quote = (e.text.match(/„(.+?)“/) || [])[1];
  const frame = now => {
    if (!modalOpen || $('#cv') !== cv) return;
    const p = Math.min(1, (now - start) / dur);
    type === 'cctv' ? drawCctv(x, p, e) : drawPhone(x, p, e, quote);
    $('#cap').textContent = e.text.slice(0, Math.ceil(e.text.length * Math.min(1, p * 1.6)));
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function drawCctv(x, p, e) {
  x.fillStyle = '#222'; x.fillRect(0, 0, 480, 270);
  x.fillStyle = '#333'; x.fillRect(0, 190, 480, 80);
  x.fillStyle = '#2b2b2b'; for (let k = 0; k < 4; k++) x.fillRect(30 + k * 120, 60, 80, 130);
  const px = -40 + p * 560, step = Math.sin(p * 40) * 8;
  x.fillStyle = '#0c0c0c';
  x.beginPath(); x.arc(px, 120, 14, 0, 7); x.fill();
  x.fillRect(px - 14, 134, 28, 50);
  x.fillRect(px - 12 + step / 2, 184, 8, 30); x.fillRect(px + 4 - step / 2, 184, 8, 30);
  for (let k = 0; k < 300; k++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; x.fillRect(Math.random() * 480, Math.random() * 270, 2, 2); }
  x.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 270; y += 4) x.fillRect(0, y, 480, 1);
  x.font = '14px monospace'; x.fillStyle = '#ddd';
  x.fillText(`CAM 02  ${cur.date}  ${e.fake ? '25' : '23'}:14:0${Math.floor(p * 9)}`, 12, 22);
  x.fillText('REC', 410, 22);
  if (Math.floor(p * 10) % 2 === 0) { x.fillStyle = '#e22'; x.beginPath(); x.arc(455, 17, 6, 0, 7); x.fill(); }
  if (e.fake && Math.random() < 0.15) { x.fillStyle = 'rgba(255,0,80,.25)'; x.fillRect(0, Math.random() * 270, 480, 20); }
}

function wrap(x, text, w) {
  const out = []; let line = '';
  for (const word of text.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (x.measureText(t).width > w && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

function drawPhone(x, p, e, quote) {
  x.fillStyle = '#15202b'; x.fillRect(0, 0, 480, 270);
  const sh = p < 0.2 ? Math.sin(p * 120) * 2 : 0;
  x.save(); x.translate(sh, 0);
  x.fillStyle = '#000'; x.beginPath(); x.roundRect(170, 8, 140, 254, 18); x.fill();
  x.fillStyle = '#e9edf1'; x.fillRect(178, 24, 124, 222);
  x.fillStyle = '#075e54'; x.fillRect(178, 24, 124, 24);
  x.fillStyle = '#fff'; x.font = '11px sans-serif'; x.fillText(quote ? 'Chat' : 'Galerie', 186, 40);
  if (quote) {
    x.font = '11px sans-serif';
    const lines = wrap(x, quote, 96), n = Math.ceil(lines.length * Math.min(1, p * 1.5));
    x.fillStyle = '#dcf8c6'; x.beginPath(); x.roundRect(188, 64, 108, lines.length * 14 + 14, 8); x.fill();
    x.fillStyle = '#111'; lines.slice(0, n).forEach((l, k) => x.fillText(l, 195, 82 + k * 14));
    if (p > 0.7) { x.fillStyle = '#777'; x.font = '9px sans-serif'; x.fillText(`${cur.date} 21:${e.fake ? '73' : '37'} ✓✓`, 200, 96 + lines.length * 14); }
  } else {
    x.fillStyle = '#8aa'; x.fillRect(186, 60, 108, 120);
    x.fillStyle = '#577'; x.beginPath(); x.moveTo(186, 180); x.lineTo(230, 110); x.lineTo(260, 150); x.lineTo(294, 100); x.lineTo(294, 180); x.fill();
    x.fillStyle = '#ffd'; x.beginPath(); x.arc(270, 80, 10, 0, 7); x.fill();
    if (e.fake) { x.fillStyle = 'rgba(255,0,80,.35)'; x.fillRect(186, 140, 108, 6); }
    x.fillStyle = '#555'; x.font = '9px sans-serif'; x.fillText(`IMG_${cur.date.replace(/\./g, '')}.jpg`, 188, 196);
  }
  x.restore();
  if (p < 0.12) { x.fillStyle = `rgba(255,255,255,${1 - p / 0.12})`; x.fillRect(0, 0, 480, 270); }
}
