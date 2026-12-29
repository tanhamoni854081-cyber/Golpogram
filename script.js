(async () => {
const $ = id => document.getElementById(id);
const say = m => $('status').textContent = m;
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const clock = s => bn(Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'));
let THREE, renderer;
try {
  THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (e) { say('থ্রিডি চালু হয়নি। ইন্টারনেট সংযোগ ও ব্রাউজারের WebGL দেখে পাতাটি আবার খুলুন।'); return; }

const out = $('view'), ctx = out.getContext('2d');
renderer.setSize(1280, 720, false);
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#8fd0f4');
scene.fog = new THREE.Fog('#8fd0f4', 35, 80);
const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#4d7a3a', 2));
const sun = new THREE.DirectionalLight('#fff1cf', 2);
sun.position.set(10, 20, 12);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 25, bottom: -25 });
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const mat = c => new THREE.MeshLambertMaterial({ color: c });
function mesh(geo, material, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? mat(material) : material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const ball = r => new THREE.SphereGeometry(r, 24, 16);
const cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s);

// গ্রাম: মাটি, রাস্তা, নদী, সেতু, ঘর, গাছ
mesh(box(120, 1, 80), '#6fbf4a', 0, -0.5, 0);
mesh(box(80, 0.06, 3), '#c9a06a', 0, 0.02, 0);
const river = mesh(box(5, 0.04, 80), '#2f9fd6', 6, 0.02, 0);
mesh(box(6, 0.08, 3), '#8a5a32', 6, 0.04, 0);
for (let x = 3; x <= 9; x += 1.5) for (const z of [-1.6, 1.6]) mesh(box(0.15, 0.7, 0.15), '#6b4226', x, 0.4, z);
for (const z of [-1.6, 1.6]) mesh(box(6.2, 0.12, 0.15), '#6b4226', 6, 0.75, z);
const ripples = [];
for (let i = 0; i < 24; i++) ripples.push(mesh(box(1, 0.02, 0.1), '#bfeaff', 4.5 + (i % 4), 0.06, i * 3 - 36));

[-22, -15, -8, -1, 14, 21].forEach((x, i) => {
  const z = -7 - (i % 2) * 2;
  mesh(box(4, 2.6, 3), ['#f2d7a6', '#f4b183', '#e9e3c9'][i % 3], x, 1.3, z);
  const roof = mesh(new THREE.ConeGeometry(3.3, 1.8, 4), i % 2 ? '#b0432f' : '#7d8a93', x, 3.5, z);
  roof.rotation.y = Math.PI / 4;
  mesh(box(0.9, 1.6, 0.1), '#6b4226', x, 0.8, z + 1.52);
  for (const dx of [-1.3, 1.3]) mesh(box(0.7, 0.7, 0.1), '#35648a', x + dx, 1.5, z + 1.52);
});
for (let i = 0; i < 46; i++) {
  let x = -38 + (i * 17) % 77;
  if (Math.abs(x - 6) < 4) x += 8;
  const z = i < 36 ? -13 - (i * 7) % 16 : 17 + (i % 3) * 3;
  mesh(cyl(0.2, 0.3, 2), '#7a4a28', x, 1, z);
  mesh(ball(1.1 + (i % 3) * 0.25), i % 2 ? '#2e8b47' : '#3da35d', x, 2.7, z);
}

// একটিই চরিত্র, সব দৃশ্যে একই
const hero = new THREE.Group();
scene.add(hero);
const shirt = mat($('shirt').value), skin = mat($('skin').value), hairMat = mat($('hair').value);
mesh(new THREE.CapsuleGeometry(0.42, 0.55, 6, 16), shirt, 0, 1.45, 0, hero);
const head = new THREE.Group(); head.position.y = 2.45; hero.add(head);
mesh(ball(0.5), skin, 0, 0, 0, head);
mesh(new THREE.SphereGeometry(0.53, 24, 16, 0, Math.PI * 2, 0, 1.15), hairMat, 0, 0.03, -0.03, head).rotation.x = -0.25;
const eyes = [-0.17, 0.17].map(x => {
  const e = mesh(ball(0.1), '#ffffff', x, 0.06, 0.43, head);
  mesh(ball(0.05), '#111111', 0, 0, 0.08, e);
  return e;
});
const mouth = mesh(ball(0.12), '#7a1f1f', 0, -0.2, 0.45, head);
function limb(x, y, len, material, end) {
  const g = new THREE.Group(); g.position.set(x, y, 0); hero.add(g);
  mesh(cyl(0.14, 0.12, len), material, 0, -len / 2, 0, g);
  mesh(ball(0.15), end, 0, -len, 0, g);
  return g;
}
const arms = [limb(-0.53, 1.85, 0.8, shirt, skin), limb(0.53, 1.85, 0.8, shirt, skin)];
const legs = [limb(-0.22, 1, 0.85, mat('#24476b'), '#3a2a20'), limb(0.22, 1, 0.85, mat('#24476b'), '#3a2a20')];
[['shirt', shirt], ['skin', skin], ['hair', hairMat]].forEach(([id, m]) =>
  $(id).oninput = e => { m.color.set(e.target.value); draw(); });

// দৃশ্য ও সময়রেখা
let scenes = [], t = 0, total = 90, playing = false, last = 0, spoken = -1, current = -1;
function layout() {
  total = scenes.reduce((s, c) => s + c.dur, 0);
  const share = c => c.act === 'walk' ? 1 : c.act === 'both' ? 0.5 : 0;
  const secs = scenes.reduce((s, c) => s + c.dur * share(c), 0);
  const speed = Math.min(2.2, 44 / (secs || 1));
  let start = 0, x = -22;
  for (const c of scenes) {
    Object.assign(c, { start, x, walk: c.dur * share(c), dist: c.dur * share(c) * speed });
    start += c.dur; x += c.dist;
  }
  $('seek').max = total;
}
function build() {
  const lines = $('story').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (!lines.length) return say('আগে গল্পের অন্তত একটি লাইন লিখুন।');
  halt();
  const want = Math.min(600, Math.max(10, +$('total').value || 90));
  const dur = Math.max(2, Math.round(want / lines.length * 10) / 10);
  scenes = lines.map((text, i) => ({ text, dur, act: i === lines.length - 1 || i % 2 ? 'talk' : 'both' }));
  $('timeline').replaceChildren(...scenes.map((c, i) => {
    const li = document.createElement('li');
    const go = document.createElement('button');
    go.textContent = `দৃশ্য ${bn(i + 1)}: ${c.text}`;
    go.onclick = () => { halt(); t = c.start + 0.01; draw(); };
    const num = document.createElement('input');
    Object.assign(num, { type: 'number', min: 2, max: 120, step: 0.5, value: c.dur, ariaLabel: 'দৃশ্যের সময়, সেকেন্ড' });
    num.onchange = () => { c.dur = Math.min(120, Math.max(2, +num.value || c.dur)); num.value = c.dur; halt(); t = 0; layout(); draw(); };
    const unit = document.createElement('span'); unit.textContent = 'সেকেন্ড';
    const act = document.createElement('select');
    act.ariaLabel = 'চরিত্রের কাজ';
    act.innerHTML = '<option value="both">হাঁটা ও কথা</option><option value="walk">শুধু হাঁটা</option><option value="talk">শুধু কথা</option>';
    act.value = c.act;
    act.onchange = () => { c.act = act.value; halt(); layout(); draw(); };
    li.append(go, num, unit, act);
    return li;
  }));
  t = 0; layout(); draw();
  say(`${bn(scenes.length)}টি দৃশ্য, মোট ${clock(total)} মিনিট তৈরি হয়েছে।`);
}

function subtitle(text, p) {
  ctx.font = '600 38px "Hind Siliguri", sans-serif';
  const lines = [''];
  for (const w of text.split(/\s+/)) {
    const next = (lines[lines.length - 1] + ' ' + w).trim();
    if (ctx.measureText(next).width > 1120 && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = next;
  }
  const page = Math.min(Math.ceil(lines.length / 2) - 1, Math.floor(p * Math.ceil(lines.length / 2)));
  const show = lines.slice(page * 2, page * 2 + 2);
  const top = 690 - show.length * 52;
  ctx.fillStyle = 'rgba(10,30,50,.75)';
  ctx.fillRect(50, top - 12, 1180, show.length * 52 + 24);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  show.forEach((l, i) => ctx.fillText(l, 640, top + 26 + i * 52, 1150));
}

function draw() {
  if (!scenes.length) return;
  let i = scenes.findIndex(c => t < c.start + c.dur);
  if (i < 0) i = scenes.length - 1;
  const c = scenes[i], local = t - c.start, p = Math.min(1, local / c.dur);
  const walking = local < c.walk;
  const x = c.x + (c.walk ? c.dist * Math.min(1, local / c.walk) : 0);
  const talking = !walking && local - c.walk < Math.max(2, c.text.length * 0.09);
  hero.position.set(x, walking ? Math.abs(Math.sin(t * 6)) * 0.08 : 0.04, 0);
  hero.rotation.y = walking ? Math.PI / 2 : 0;
  const swing = walking ? Math.sin(t * 6) * 0.6 : 0;
  legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
  arms[0].rotation.x = -swing; arms[1].rotation.x = swing;
  arms[0].rotation.z = -0.12;
  arms[1].rotation.z = talking ? 0.6 + Math.sin(t * 4) * 0.35 : 0.12;
  head.rotation.x = talking ? Math.sin(t * 5) * 0.06 : 0;
  mouth.scale.set(1, talking ? 0.2 + Math.abs(Math.sin(t * 11)) * 0.8 : 0.2, 0.35);
  eyes.forEach(e => e.scale.y = t % 3.5 < 0.12 ? 0.1 : 1);
  ripples.forEach((r, n) => r.position.z = ((n * 3 + t * 2) % 72) - 36);

  const mode = $('cam').value === 'auto' ? i % 4 : +$('cam').value;
  const a = Math.sin(p * Math.PI - Math.PI / 2) * 0.7;
  const pos = [
    [x + 3 - p * 6, 7, 18], [x - 5 + p * 2, 3.8, 9],
    [x + 1 - p, 2.8, 6.5 - p * 1.5], [x + Math.sin(a) * 10, 4.5, Math.cos(a) * 10]
  ][mode];
  camera.position.set(...pos);
  camera.lookAt(x, mode === 2 ? 1.9 : 1.6, 0);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  subtitle(c.text, p);

  $('seek').value = t;
  $('time').textContent = `${clock(t)} / ${clock(total)}`;
  [...$('timeline').children].forEach((li, n) => li.classList.toggle('on', n === i));
  current = i;
}

// সংগীত ও কণ্ঠ
const song = new Audio(); song.loop = true;
let audio, gain, dest, url;
function initAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!audio && AC) {
    audio = new AC();
    gain = audio.createGain();
    dest = audio.createMediaStreamDestination();
    audio.createMediaElementSource(song).connect(gain);
    gain.connect(audio.destination); gain.connect(dest);
    gain.gain.value = +$('vol').value;
  }
  audio?.resume();
}
$('music').onchange = e => {
  const file = e.target.files[0]; if (!file) return;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(file);
  initAudio(); song.src = url;
  $('nomusic').disabled = false;
  if (playing) song.play();
  say('সংগীত যোগ হয়েছে: ' + file.name);
};
song.onerror = () => { if (url) say('এই অডিও ফাইলটি চলছে না। MP3 ফাইল দিয়ে দেখুন।'); };
$('vol').oninput = () => { if (gain) gain.gain.value = +$('vol').value; else song.volume = +$('vol').value; };
$('nomusic').onclick = () => {
  song.pause(); URL.revokeObjectURL(url); url = null; song.removeAttribute('src');
  $('music').value = ''; $('nomusic').disabled = true; say('সংগীত সরানো হয়েছে।');
};
function speak(text) {
  if (!('speechSynthesis' in window)) return say('এই ব্রাউজারে কণ্ঠে পড়ার সুবিধা নেই।');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'bn-BD';
  const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('bn'));
  if (v) u.voice = v; else say('বাংলা কণ্ঠ না শোনা গেলে ফোনের টেক্সট-টু-স্পিচ সেটিংসে বাংলা যোগ করুন।');
  speechSynthesis.speak(u);
}
const hush = () => { window.speechSynthesis?.cancel(); spoken = -1; };
$('tts').onchange = hush;

// চালানো, থামানো
function start() {
  if (t >= total) t = 0;
  initAudio();
  playing = true; last = performance.now();
  if (url) { if (song.duration) song.currentTime = t % song.duration; song.play().catch(() => say('সংগীত চালানো যায়নি।')); }
  $('play').textContent = 'বিরতি';
}
function halt() {
  playing = false; song.pause(); hush();
  $('play').textContent = 'চালান';
}
function loop(now) {
  if (playing) {
    t = Math.min(total, t + Math.max(0, now - last) / 1000); last = now;
    draw();
    if ($('tts').checked && spoken !== current) { spoken = current; speak(scenes[current].text); }
    if (t >= total) { halt(); if (recorder) recorder.stop(); }
  }
  requestAnimationFrame(loop);
}
$('play').onclick = () => playing ? halt() : start();
$('stop').onclick = () => { halt(); t = 0; draw(); };
$('seek').oninput = e => { halt(); t = +e.target.value; draw(); };
$('cam').onchange = draw;
$('build').onclick = build;

// ভিডিও রেকর্ডিং
let recorder = null, cancelled = false, videoUrl;
const lock = on => {
  document.querySelectorAll('#panel input,#panel select,#panel textarea,#panel button,#play,#stop,#seek').forEach(el => el.disabled = on);
  $('nomusic').disabled = on || !url;
};
$('exportBtn').onclick = () => {
  if (recorder) { cancelled = true; halt(); recorder.stop(); return; }
  if (!out.captureStream || !window.MediaRecorder) return say('এই ব্রাউজারে রেকর্ড করা যায় না। Chrome ব্যবহার করুন।');
  halt(); t = 0; initAudio(); draw();
  const stream = out.captureStream(30);
  if (url && dest) stream.addTrack(dest.stream.getAudioTracks()[0].clone());
  const type = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m));
  const chunks = [];
  try { recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5e6 }); }
  catch (e) { return say('রেকর্ডার চালু হয়নি: ' + e.message); }
  cancelled = false;
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    stream.getTracks().forEach(track => track.stop());
    recorder = null; lock(false);
    $('exportBtn').textContent = 'ভিডিও এক্সপোর্ট করুন';
    if (cancelled) return say('রেকর্ডিং বাতিল হয়েছে।');
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const blob = new Blob(chunks, { type });
    videoUrl = URL.createObjectURL(blob);
    $('dl').href = videoUrl;
    $('dl').download = 'golpogram.' + (type.includes('mp4') ? 'mp4' : 'webm');
    $('dl').hidden = false;
    say(`ভিডিও তৈরি (${bn((blob.size / 1e6).toFixed(1))} MB)। ডাউনলোড বোতাম চাপুন।`);
  };
  $('dl').hidden = true;
  lock(true);
  $('exportBtn').textContent = 'রেকর্ডিং বাতিল করুন';
  recorder.start(1000);
  start();
  say(`রেকর্ড হচ্ছে, ${clock(total)} মিনিট লাগবে। এই পাতা খোলা রাখুন ও স্ক্রিন চালু রাখুন।`);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (recorder?.state === 'recording') recorder.pause();
    if (playing) halt();
  } else if (recorder?.state === 'paused') { recorder.resume(); start(); }
});

await document.fonts.load('600 38px "Hind Siliguri"', 'অআ').catch(() => {});
build();
['play', 'stop', 'seek', 'build', 'exportBtn'].forEach(id => $(id).disabled = false);
requestAnimationFrame(loop);
})();function layout() {
  total = scenes.reduce((s, c) => s + c.dur, 0);
  const share = c => c.act === 'walk' ? 1 : c.act === 'both' ? 0.5 : 0;
  const secs = scenes.reduce((s, c) => s + c.dur * share(c), 0);
  const speed = Math.min(2.2, 44 / (secs || 1));
  let start = 0, x = -22;
  for (const c of scenes) {
    Object.assign(c, { start, x, walk: c.dur * share(c), dist: c.dur * share(c) * speed });
    start += c.dur;
    x += c.dist;
  }
  $('seek').max = total;
}

function build() {
  const lines = $('story').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (!lines.length) return say('আগে গল্পের অন্তত একটি লাইন লিখুন।');
  halt();
  const want = Math.min(600, Math.max(10, +$('total').value || 90));
  const dur = Math.max(2, Math.round(want / lines.length * 10) / 10);
  scenes = lines.map((text, i) => ({
    text,
    dur,
    kind: detectScene(text),
    act: i === lines.length - 1 || i % 2 ? 'talk' : 'both'
  }));

  $('timeline').replaceChildren(...scenes.map((c, i) => {
    const li = document.createElement('li');
    const go = document.createElement('button');
    go.textContent = `দৃশ্য ${bn(i + 1)}: ${c.text}`;
    go.onclick = () => { halt(); t = c.start + 0.01; draw(); };

    const num = document.createElement('input');
    Object.assign(num, {
      type: 'number', min: 2, max: 120, step: 0.5,
      value: c.dur, ariaLabel: 'দৃশ্যের সময়'
    });
    num.onchange = () => {
      c.dur = Math.min(120, Math.max(2, +num.value || c.dur));
      num.value = c.dur;
      halt(); t = 0; layout(); draw();
    };

    const unit = document.createElement('span');
    unit.textContent = 'সেকেন্ড';

    const act = document.createElement('select');
    act.ariaLabel = 'চরিত্রের কাজ';
    act.innerHTML = '<option value="both">হাঁটা ও কথা</option><option value="walk">শুধু হাঁটা</option><option value="talk">শুধু কথা</option>';
    act.value = c.act;
    act.onchange = () => { c.act = act.value; halt(); layout(); draw(); };

    li.append(go, num, unit, act);
    return li;
  }));

  t = 0;
  layout();
  draw();
  say(`${bn(scenes.length)}টি দৃশ্য তৈরি হয়েছে। মোট সময় ${clock(total)}।`);
}

function subtitle(text, p) {
  ctx.font = '600 38px "Hind Siliguri", sans-serif';
  const lines = [''];
  for (const w of text.split(/\s+/)) {
    const next = (lines[lines.length - 1] + ' ' + w).trim();
    if (ctx.measureText(next).width > 1120 && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = next;
  }
  const page = Math.min(Math.ceil(lines.length / 2) - 1, Math.floor(p * Math.ceil(lines.length / 2)));
  const show = lines.slice(page * 2, page * 2 + 2);
  const top = 690 - show.length * 52;
  ctx.fillStyle = 'rgba(10,30,50,.75)';
  ctx.fillRect(50, top - 12, 1180, show.length * 52 + 24);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  show.forEach((l, i) => ctx.fillText(l, 640, top + 26 + i * 52, 1150));
}

function draw() {
  if (!scenes.length) return;
  let i = scenes.findIndex(c => t < c.start + c.dur);
  if (i < 0) i = scenes.length - 1;
  const c = scenes[i];
  const local = t - c.start;
  const p = Math.min(1, local / c.dur);

  applySceneLook(c.kind);

  const walking = local < c.walk;
  const x = c.x + (c.walk ? c.dist * Math.min(1, local / c.walk) : 0);
  const talking = !walking && local - c.walk < Math.max(2, c.text.length * 0.09);

  hero.position.set(x, walking ? Math.abs(Math.sin(t * 6)) * 0.08 : 0.04, 0);
  hero.rotation.y = walking ? Math.PI / 2 : 0;

  const swing = walking ? Math.sin(t * 6) * 0.6 : 0;
  legs[0].rotation.x = swing;
  legs[1].rotation.x = -swing;
  arms[0].rotation.x = -swing;
  arms[1].rotation.x = swing;
  arms[0].rotation.z = -0.12;
  arms[1].rotation.z = talking ? 0.6 + Math.sin(t * 4) * 0.35 : 0.12;
  head.rotation.x = talking ? Math.sin(t * 5) * 0.06 : 0;
  mouth.scale.set(1, talking ? 0.2 + Math.abs(Math.sin(t * 11)) * 0.8 : 0.2, 0.35);
  eyes.forEach(e => e.scale.y = t % 3.5 < 0.12 ? 0.1 : 1);
  ripples.forEach((r, n) => r.position.z = ((n * 3 + t * 2) % 72) - 36);

  const mode = $('cam').value === 'auto' ? i % 4 : +$('cam').value;
  const a = Math.sin(p * Math.PI - Math.PI / 2) * 0.7;
  const pos = [
    [x + 3 - p * 6, 7, 18],
    [x - 5 + p * 2, 3.8, 9],
    [x + 1 - p, 2.8, 6.5 - p * 1.5],
    [x + Math.sin(a) * 10, 4.5, Math.cos(a) * 10]
  ][mode];

  camera.position.set(...pos);
  camera.lookAt(x, mode === 2 ? 1.9 : 1.6, 0);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  subtitle(c.text, p);

  $('seek').value = t;
  $('time').textContent = `${clock(t)} / ${clock(total)}`;
  [...$('timeline').children].forEach((li, n) => li.classList.toggle('on', n === i));
  current = i;
}const song = new Audio();
song.loop = true;
let audio, gain, dest, url;

function initAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!audio && AC) {
    audio = new AC();
    gain = audio.createGain();
    dest = audio.createMediaStreamDestination();
    audio.createMediaElementSource(song).connect(gain);
    gain.connect(audio.destination);
    gain.connect(dest);
    gain.gain.value = +$('vol').value;
  }
  audio?.resume();
}

$('music').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(file);
  initAudio();
  song.src = url;
  $('nomusic').disabled = false;
  if (playing) song.play();
  say('সংগীত যোগ হয়েছে: ' + file.name);
};

song.onerror = () => {
  if (url) say('এই অডিও ফাইলটি চলছে না। MP3 ফাইল ব্যবহার করুন।');
};

$('vol').oninput = () => {
  if (gain) gain.gain.value = +$('vol').value;
  else song.volume = +$('vol').value;
};

$('nomusic').onclick = () => {
  song.pause();
  if (url) URL.revokeObjectURL(url);
  url = null;
  song.removeAttribute('src');
  $('music').value = '';
  $('nomusic').disabled = true;
  say('সংগীত সরানো হয়েছে।');
};

function speak(text) {
  if (!('speechSynthesis' in window)) return say('এই ব্রাউজারে কণ্ঠে পড়ার সুবিধা নেই।');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'bn-BD';
  const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('bn'));
  if (v) u.voice = v;
  else say('বাংলা কণ্ঠ না শোনা গেলে ফোনের টেক্সট-টু-স্পিচ সেটিংসে বাংলা যোগ করুন।');
  speechSynthesis.speak(u);
}

const hush = () => {
  window.speechSynthesis?.cancel();
  spoken = -1;
};

$('tts').onchange = hush;

function start() {
  if (t >= total) t = 0;
  initAudio();
  playing = true;
  last = performance.now();
  if (url) {
    if (song.duration) song.currentTime = t % song.duration;
    song.play().catch(() => say('সংগীত চালানো যায়নি।'));
  }
  $('play').textContent = 'বিরতি';
}

function halt() {
  playing = false;
  song.pause();
  hush();
  $('play').textContent = 'চালান';
}

function loop(now) {
  if (playing) {
    t = Math.min(total, t + Math.max(0, now - last) / 1000);
    last = now;
    draw();
    if ($('tts').checked && spoken !== current) {
      spoken = current;
      speak(scenes[current].text);
    }
    if (t >= total) {
      halt();
      if (recorder) recorder.stop();
    }
  }
  requestAnimationFrame(loop);
}

$('play').onclick = () => playing ? halt() : start();
$('stop').onclick = () => { halt(); t = 0; draw(); };
$('seek').oninput = e => { halt(); t = +e.target.value; draw(); };
$('cam').onchange = draw;
$('build').onclick = build;

// ভিডিও রেকর্ডিং
let recorder = null, cancelled = false, videoUrl;

const lock = on => {
  document.querySelectorAll('#panel input,#panel select,#panel textarea,#panel button,#play,#stop,#seek').forEach(el => el.disabled = on);
  $('nomusic').disabled = on || !url;
};

$('exportBtn').onclick = () => {
  if (recorder) {
    cancelled = true;
    halt();
    recorder.stop();
    return;
  }
  if (!out.captureStream || !window.MediaRecorder) return say('এই ব্রাউজারে রেকর্ড করা যায় না। Chrome ব্যবহার করুন।');
  halt();
  t = 0;
  initAudio();
  draw();

  const stream = out.captureStream(30);
  if (url && dest) stream.addTrack(dest.stream.getAudioTracks()[0].clone());

  const type = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4'
  ].find(m => MediaRecorder.isTypeSupported(m));

  const chunks = [];
  try {
    recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5e6 });
  } catch (e) {
    return say('রেকর্ডার চালু হয়নি: ' + e.message);
  }

  cancelled = false;
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);

  recorder.onstop = () => {
    stream.getTracks().forEach(track => track.stop());
    recorder = null;
    lock(false);
    $('exportBtn').textContent = 'ভিডিও এক্সপোর্ট করুন';
    if (cancelled) return say('রেকর্ডিং বাতিল হয়েছে।');
    if (videoUrl) URL.revokeObjectURL(videoUrl);

    const blob = new Blob(chunks, { type });
    videoUrl = URL.createObjectURL(blob);
    $('dl').href = videoUrl;
    $('dl').download = 'golpogram.' + (type.includes('mp4') ? 'mp4' : 'webm');
    $('dl').hidden = false;
    say(`ভিডিও তৈরি (${bn((blob.size / 1e6).toFixed(1))} MB)। ডাউনলোড বোতাম চাপুন।`);
  };

  $('dl').hidden = true;
  lock(true);
  $('exportBtn').textContent = 'রেকর্ডিং বাতিল করুন';
  recorder.start(1000);
  start();
  say(`রেকর্ড হচ্ছে, ${clock(total)} লাগবে। এই পাতা খোলা রাখুন।`);
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (recorder?.state === 'recording') recorder.pause();
    if (playing) halt();
  } else if (recorder?.state === 'paused') {
    recorder.resume();
    start();
  }
});

await document.fonts.load('600 38px "Hind Siliguri"', 'অআ').catch(() => {});
build();
['play', 'stop', 'seek', 'build', 'exportBtn'].forEach(id => $(id).disabled = false);
requestAnimationFrame(loop);
})();
