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

// গল্প অনুযায়ী পরিবেশ
const ground = mesh(box(120, 1, 80), '#6fbf4a', 0, -0.5, 0);
const road = mesh(box(80, 0.06, 3), '#c9a06a', 0, 0.02, 0);
const sets = {};
function set(name) { const g = new THREE.Group(); g.visible = false; scene.add(g); return sets[name] = g; }
function tree(g, x, z, i = 0) { mesh(cyl(0.2, 0.3, 2), '#7a4a28', x, 1, z, g); mesh(ball(1.1 + (i % 3) * 0.25), i % 2 ? '#2e8b47' : '#3da35d', x, 2.7, z, g); }
function house(g, x, z, i = 0) {
  mesh(box(4, 2.6, 3), ['#f2d7a6', '#f4b183', '#e9e3c9'][i % 3], x, 1.3, z, g);
  mesh(new THREE.ConeGeometry(3.3, 1.8, 4), i % 2 ? '#b0432f' : '#7d8a93', x, 3.5, z, g).rotation.y = Math.PI / 4;
  mesh(box(0.9, 1.6, 0.1), '#6b4226', x, 0.8, z + 1.52, g);
}
let g = set('village');
for (let i = 0; i < 7; i++) house(g, i * 7 - 21, -7 - (i % 2) * 2, i);
for (let i = 0; i < 24; i++) tree(g, i * 3 - 35, -14 - (i * 7) % 9, i);
g = set('forest');
for (let i = 0; i < 90; i++) tree(g, (i * 17) % 61 - 30, -3.5 - (i * 7) % 19, i);
g = set('river');
mesh(box(90, 0.05, 9), '#2f9fd6', 0, 0.03, -8, g);
mesh(box(3, 0.6, 1.2), '#8a5a32', 4, 0.35, -6, g);
mesh(new THREE.ConeGeometry(1, 2, 3), '#ffffff', 4, 1.8, -6, g);
for (let i = 0; i < 20; i++) tree(g, i * 4 - 38, -15, i);
g = set('field');
for (let i = 0; i < 300; i++) mesh(cyl(0.02, 0.12, 0.8, 5), i % 3 ? '#d9b83f' : '#8db83a', (i % 30) * 1.3 - 19, 0.4, -3 - Math.floor(i / 30) * 1.1, g);
g = set('school');
mesh(box(14, 4, 4), '#f2c14e', 0, 2, -9, g);
mesh(box(15, 0.5, 4.5), '#b0432f', 0, 4.2, -9, g);
for (let i = -5; i <= 5; i += 2.5) mesh(box(1.2, 1.3, 0.1), '#35648a', i, 2, -6.95, g);
mesh(cyl(0.07, 0.07, 6), '#888888', 9, 3, -6, g);
mesh(box(1.8, 1.1, 0.05), '#1f7a4d', 9.9, 5.4, -6, g);
g = set('market');
for (let i = 0; i < 6; i++) {
  const x = i * 5 - 12;
  mesh(box(3, 1, 1.5), '#8a5a32', x, 0.5, -5, g);
  mesh(box(3.6, 0.25, 2.2), ['#e8453c', '#ffc53d', '#3478c7'][i % 3], x, 3, -5, g);
  for (const d of [-1.5, 1.5]) mesh(box(0.15, 3, 0.15), '#6b4226', x + d, 1.5, -5, g);
  for (let k = 0; k < 6; k++) mesh(ball(0.22), k % 2 ? '#e8453c' : '#f59e0b', x - 1.1 + k * 0.44, 1.2, -4.6, g);
}
g = set('home');
mesh(box(30, 8, 0.3), '#f2d7a6', 0, 4, -4, g);
mesh(box(3, 2, 0.1), '#8fd0f4', 3, 3.5, -3.8, g);
mesh(box(3.2, 0.7, 1.8), '#3478c7', -4, 0.35, -2.5, g);
mesh(box(0.8, 0.3, 1.4), '#ffffff', -5, 0.85, -2.5, g);
mesh(box(2, 0.15, 1.2), '#8a5a32', 4, 1.1, -2.5, g);
mesh(box(0.2, 1.1, 0.2), '#6b4226', 4, 0.55, -2.5, g);
const rain = new THREE.Group(); scene.add(rain);
for (let i = 0; i < 350; i++) mesh(box(0.025, 0.5, 0.025), '#cfe8ff', (i * 37) % 41 - 20, 0, (i * 23) % 25 - 12, rain).castShadow = false;
const moon = mesh(ball(1.2), new THREE.MeshBasicMaterial({ color: '#fff6c8', fog: false }), 9, 11, -22);

// পশু-পাখি ও অন্য মানুষ
const extras = {};
function animal(name, color, size) {
  const a = new THREE.Group(); scene.add(a); a.visible = false; a.scale.setScalar(size);
  mesh(box(1.2, 0.6, 0.55), color, 0, 0.75, 0, a);
  mesh(ball(0.38), color, 0.75, 1.15, 0, a);
  for (const z of [-0.18, 0.18]) { mesh(ball(0.06), '#111111', 1.07, 1.25, z, a); mesh(new THREE.ConeGeometry(0.11, name === 'rabbit' ? 0.7 : 0.25, 8), color, 0.7, 1.55, z, a); }
  for (const x of [-0.45, 0.45]) for (const z of [-0.18, 0.18]) mesh(cyl(0.09, 0.09, 0.55), color, x, 0.27, z, a);
  mesh(cyl(0.05, 0.05, 0.7), color, -0.8, 1.05, 0, a).rotation.z = 0.8;
  if (name === 'tiger') for (const x of [-0.35, 0, 0.35]) mesh(box(0.12, 0.63, 0.58), '#222222', x, 0.75, 0, a);
  extras[name] = a;
}
animal('dog', '#a86b32', 0.9); animal('cat', '#777777', 0.6); animal('cow', '#eeeae0', 1.5); animal('tiger', '#e98a1c', 1.4); animal('rabbit', '#ffffff', 0.5);
function human(name, color, hairColor, size) {
  const a = new THREE.Group(); scene.add(a); a.visible = false; a.scale.setScalar(size);
  mesh(new THREE.CapsuleGeometry(0.42, 0.9, 6, 12), color, 0, 1.25, 0, a);
  mesh(ball(0.48), '#c98d62', 0, 2.45, 0, a);
  mesh(new THREE.SphereGeometry(0.51, 20, 12, 0, Math.PI * 2, 0, 1.2), hairColor, 0, 2.48, -0.04, a);
  for (const x of [-0.16, 0.16]) { mesh(ball(0.06), '#111111', x, 2.5, 0.45, a); mesh(cyl(0.14, 0.12, 0.6), '#333344', x, 0.3, 0, a); }
  extras[name] = a;
}
human('grandpa', '#f4f4f4', '#dddddd', 1); human('mother', '#c0367a', '#1b100b', 1); human('friend', '#3478c7', '#24150f', 0.85);
const birds = new THREE.Group(); scene.add(birds);
for (let i = 0; i < 6; i++) { const b = new THREE.Group(); birds.add(b); for (const d of [-1, 1]) mesh(box(0.6, 0.05, 0.2), '#22303c', d * 0.3, 0, 0, b).rotation.z = d * 0.4; b.position.set(i * 1.4 - 4, 4 + (i % 3) * 0.5, -3); }

// বাংলা ও ইংরেজি শব্দ থেকে দৃশ্য বোঝা। "=" মানে হুবহু শব্দ
const norm = x => x.normalize('NFC').toLowerCase();
const rules = {
  place: { forest: 'জঙ্গল অরণ্য =বন =বনে =বনের forest jungle', river: 'নদী পুকুর river pond', school: 'স্কুল বিদ্যালয় পাঠশালা school', market: 'বাজার =হাট =হাটে মেলা market', field: 'মাঠ ক্ষেত খেত field farm', home: '=ঘরে বিছানা রান্নাঘর room bed', village: 'গ্রাম পাড়া বাড়ি পথ রাস্তা village road' },
  time: { night: 'রাত চাঁদ অন্ধকার night moon', evening: 'সন্ধ্যা বিকেল বিকাল evening', day: 'সকাল ভোর দুপুর দিন morning day' },
  act: { sleep: 'ঘুমাল ঘুমিয়ে ঘুমায় ঘুমালো শুয়ে sleep', dance: 'নাচ dance', jump: 'লাফ jump', run: 'দৌড় ছুট run', sit: '=বসে বসল বসলো বসলেন sit', walk: 'হাঁট চলল যাচ্ছ গেল বের walk' },
  who: { dog: 'কুকুর dog', cat: 'বিড়াল cat', cow: 'গরু =গাই cow', tiger: 'বাঘ সিংহ tiger lion', rabbit: 'খরগোশ rabbit', birds: 'পাখি bird', grandpa: 'দাদু দাদা নানা grandpa', mother: '=মা =মাকে =মায়ের আম্মু mother', friend: 'বন্ধু friend' }
};
const hit = (words, keys) => norm(keys).split(' ').some(k => words.some(w => k[0] === '=' ? w === k.slice(1) : w.startsWith(k)));
function parse(text, prev) {
  const words = norm(text).split(/[\s,.।!?;:"'“”‘’\-]+/);
  const find = (group, fallback) => Object.keys(rules[group]).find(k => hit(words, rules[group][k])) || fallback;
  const rainy = hit(words, 'বৃষ্টি বর্ষা rain') ? true : hit(words, 'রোদ sunny') ? false : prev.rainy;
  return { place: find('place', prev.place), time: find('time', prev.time), act: find('act', 'talk'), rainy, who: Object.keys(rules.who).filter(k => hit(words, rules.who[k])) };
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
  const share = c => c.act === 'walk' || c.act === 'run' ? 0.7 : 0;
  let start = 0;
  for (const c of scenes) {
    if (c.voice) c.dur = Math.max(c.dur, Math.ceil((c.voice.duration + 0.5) * 10) / 10);
    const walk = c.dur * share(c), dist = Math.min(14, walk * (c.act === 'run' ? 3 : 1.4));
    Object.assign(c, { start, walk, dist, x: -dist / 2 });
    start += c.dur;
  }
  $('seek').max = total;
}
function build() {
  const lines = $('story').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (!lines.length) return say('আগে গল্পের অন্তত একটি লাইন লিখুন।');
  halt();
  const want = Math.min(600, Math.max(10, +$('total').value || 90));
  const dur = Math.max(2, Math.round(want / lines.length * 10) / 10);
  let prev = { place: 'village', time: 'day', rainy: false };
  scenes = lines.map(text => { prev = parse(text, prev); return { text, dur, ...prev }; });
  $('timeline').replaceChildren(...scenes.map((c, i) => {
    const li = document.createElement('li');
    const go = document.createElement('button');
    go.textContent = `দৃশ্য ${bn(i + 1)}: ${c.text}`;
    go.onclick = () => { halt(); t = c.start + 0.01; draw(); };
    const num = document.createElement('input');
    Object.assign(num, { type: 'number', min: 2, max: 120, step: 0.5, value: c.dur, ariaLabel: 'দৃশ্যের সময়, সেকেন্ড' });
    num.onchange = () => { c.dur = Math.min(120, Math.max(2, +num.value || c.dur)); num.value = c.dur; halt(); t = 0; layout(); num.value = c.dur; draw(); };
    const unit = document.createElement('span'); unit.textContent = 'সেকেন্ড';
    const choose = (key, label, options) => {
      const el = document.createElement('select');
      el.ariaLabel = label;
      el.innerHTML = Object.entries(options).map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
      el.value = c[key];
      el.onchange = () => { c[key] = el.value; halt(); layout(); draw(); };
      return el;
    };
    li.append(go, num, unit,
      choose('act', 'কাজ', { talk: 'কথা', walk: 'হাঁটা', run: 'দৌড়', jump: 'লাফ', sit: 'বসা', sleep: 'ঘুম', dance: 'নাচ' }),
      choose('place', 'জায়গা', { village: 'গ্রাম', river: 'নদী', forest: 'বন', field: 'মাঠ', school: 'স্কুল', market: 'বাজার', home: 'ঘরের ভেতর' }),
      choose('time', 'সময়', { day: 'দিন', evening: 'সন্ধ্যা', night: 'রাত' }));
    const mic = document.createElement('button'), pick = document.createElement('input');
    mic.textContent = '🎙️ আমার গলা রেকর্ড';
    mic.style.cssText = 'grid-column:1/-1;background:#c73e2c;color:#fff;text-align:center';
    mic.onclick = () => record(c, mic);
    Object.assign(pick, { type: 'file', accept: 'audio/*', ariaLabel: 'এই দৃশ্যের অডিও ফাইল' });
    pick.style.gridColumn = '1/-1';
    pick.onchange = () => pick.files[0] && useAudio(c, pick.files[0]);
    li.append(mic, pick);
    return li;
  }));
  t = 0; layout(); draw();
  say(`${bn(scenes.length)}টি দৃশ্য, মোট ${clock(total)} মিনিট তৈরি হয়েছে।`);
  makeVoices();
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
  const talking = c.act !== 'sleep' && !!c.voice && local < c.voice.duration;
  hero.position.set(x, walking ? Math.abs(Math.sin(t * 6)) * 0.08 : 0.04, 0);
  hero.rotation.y = walking ? Math.PI / 2 : 0;
  const swing = walking ? Math.sin(t * (c.act === 'run' ? 11 : 6)) * (c.act === 'run' ? 1 : 0.6) : 0;
  legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
  arms[0].rotation.x = -swing; arms[1].rotation.x = swing;
  arms[0].rotation.z = -0.12;
  arms[1].rotation.z = talking ? 0.6 + Math.sin(t * 4) * 0.35 : 0.12;
  head.rotation.x = talking ? Math.sin(t * 5) * 0.06 : 0;
  mouth.scale.set(1, talking ? 0.2 + Math.abs(Math.sin(t * 11)) * 0.8 : 0.2, 0.35);
  eyes.forEach(e => e.scale.y = t % 3.5 < 0.12 ? 0.1 : 1);
  hero.rotation.z = 0;
  if (c.act === 'jump') hero.position.y = Math.abs(Math.sin(t * 4)) * 1.2;
  if (c.act === 'dance') { hero.rotation.y = Math.sin(t * 3); arms[0].rotation.z = -2 - Math.sin(t * 6) * 0.4; arms[1].rotation.z = 2 - Math.sin(t * 6) * 0.4; }
  if (c.act === 'sit') { hero.position.y = -0.55; legs[0].rotation.x = legs[1].rotation.x = -1.5; }
  if (c.act === 'sleep') { hero.rotation.set(0, 0, Math.PI / 2); hero.position.set(1.5, c.place === 'home' ? 1.1 : 0.55, c.place === 'home' ? -2.3 : 0); eyes.forEach(e => e.scale.y = 0.1); if (c.place === 'home') hero.position.x = -2.5; }
  Object.entries(sets).forEach(([k, v]) => v.visible = k === c.place);
  road.visible = c.place !== 'home';
  ground.material.color.set({ forest: '#3f7f35', home: '#a9784f', market: '#c2a579' }[c.place] || '#6fbf4a');
  const sky = { day: '#8fd0f4', evening: '#f4a261', night: '#101c3d' }[c.time];
  const color = c.rainy && c.time === 'day' ? '#8696a5' : sky;
  scene.background.set(color); scene.fog.color.set(color);
  sun.intensity = c.time === 'night' ? 0.35 : c.rainy ? 0.8 : 2;
  sun.color.set(c.time === 'evening' ? '#ff9b54' : c.time === 'night' ? '#9db7ff' : '#fff1cf');
  moon.visible = c.time === 'night' && c.place !== 'home';
  rain.visible = c.rainy && c.place !== 'home';
  rain.children.forEach((d, n) => d.position.y = 12 - ((t * 14 + n * 0.7) % 12));
  let slot = 0;
  Object.entries(extras).forEach(([k, a]) => {
    a.visible = c.who.includes(k);
    if (!a.visible) return;
    const person = ['grandpa', 'mother', 'friend'].includes(k);
    a.position.set(x + (slot % 2 ? -1 : 1) * (2 + Math.floor(slot / 2) * 1.8), Math.abs(Math.sin(t * 3 + slot)) * 0.08, -0.6);
    a.rotation.y = person ? 0 : slot % 2 ? 0 : Math.PI;
    slot++;
  });
  birds.visible = c.who.includes('birds');
  birds.position.x = (t * 2 % 16) - 8;
  birds.children.forEach((b, n) => b.scale.y = 1 + Math.sin(t * 12 + n) * 0.8);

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
// গল্পের কণ্ঠ: eSpeak NG ব্রাউজারেই অডিও বানায়, তাই ভিডিওতে রেকর্ড হয়
const TTS = 'https://cdn.jsdelivr.net/npm/espeak-ng@1.0.2/dist/';
let engine, wasm, voiceNode, job = 0;
const cache = new Map();
async function synthesize(text) {
  const voice = 'bn+' + $('voice').value, key = voice + text;
  if (cache.has(key)) return cache.get(key);
  engine ||= (await import(TTS + 'espeak-ng.js')).default;
  if (!wasm) {
    const res = await fetch(TTS + 'espeak-ng.wasm');
    if (!res.ok) throw new Error(res.status);
    wasm = await res.arrayBuffer();
  }
  const m = await engine({ wasmBinary: wasm, arguments: ['-v', voice, '-s', '128', '-w', 'o.wav', text] });
  const buffer = await audio.decodeAudioData(m.FS.readFile('o.wav').slice().buffer);
  cache.set(key, buffer);
  return buffer;
}
const busy = on => ['play', 'stop', 'seek', 'build', 'exportBtn'].forEach(id => $(id).disabled = on);
async function makeVoices() {
  const mine = ++job, list = scenes;
  await 0;
  busy(true);
  try {
    initAudio();
    for (let i = 0; i < list.length; i++) {
      say(`কণ্ঠ তৈরি হচ্ছে ${bn(i + 1)}/${bn(list.length)}। প্রথমবার প্রায় ১৮ MB নামবে।`);
      list[i].voice = own.get(list[i].text) || await synthesize(list[i].text);
      if (mine !== job) return;
    }
    layout();
    [...$('timeline').children].forEach((li, i) => li.querySelector('input').value = list[i].dur);
    draw();
    say(`কণ্ঠসহ ${bn(list.length)}টি দৃশ্য তৈরি। মোট ${clock(total)} মিনিট।`);
  } catch (e) { say('কণ্ঠ তৈরি হয়নি। ইন্টারনেট দেখে "দৃশ্য তৈরি করুন" আবার চাপুন। (' + e.message + ')'); }
  if (mine === job) busy(false);
}
function stopVoice() { try { voiceNode?.stop(); } catch (e) {} voiceNode = null; }
function playVoice(i, offset = 0) {
  stopVoice();
  const buffer = scenes[i]?.voice;
  if (!buffer || !audio || offset >= buffer.duration) return;
  voiceNode = audio.createBufferSource();
  voiceNode.buffer = buffer;
  voiceNode.connect(audio.destination); voiceNode.connect(dest);
  voiceNode.start(0, Math.max(0, offset));
}
const hush = () => { stopVoice(); spoken = -1; beat = -1; };
$('tts').checked = true;
$('tts').onchange = hush;
$('tts').closest('label').lastChild.textContent = ' গল্পের কণ্ঠ (ভিডিওতেও থাকবে)';

// নিজের গলা
const own = new Map();
let micRec = null;
async function useAudio(c, blob) {
  try {
    initAudio();
    const buffer = await audio.decodeAudioData(await blob.arrayBuffer());
    halt(); own.set(c.text, buffer); c.voice = buffer; $('tts').checked = true;
    layout();
    [...$('timeline').children].forEach((li, i) => li.querySelector('input').value = scenes[i].dur);
    t = c.start; draw(); say('আপনার অডিও এই দৃশ্যে যোগ হয়েছে। শুনতে "চালান" চাপুন।');
  } catch (e) { say('অডিওটি পড়া যায়নি। অন্য ফাইল দিন বা আবার রেকর্ড করুন।'); }
}
async function record(c, button) {
  if (micRec) return micRec.stop();
  halt();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    micRec = new MediaRecorder(stream);
    micRec.ondataavailable = e => chunks.push(e.data);
    micRec.onstop = () => {
      stream.getTracks().forEach(x => x.stop()); micRec = null; busy(false);
      button.textContent = '🎙️ আবার রেকর্ড';
      useAudio(c, new Blob(chunks));
    };
    micRec.start(); busy(true);
    button.textContent = '⏹️ রেকর্ড শেষ করুন';
    say('বলুন: ' + c.text);
  } catch (e) { micRec = null; say('মাইক্রোফোন চালু হয়নি। ব্রাউজারে মাইকের অনুমতি দিন।'); }
}

// সাউন্ড ইফেক্ট ও অটো মিউজিক
$('tts').closest('label').insertAdjacentHTML('afterend', '<label>ভয়েসের ধরন<select id="voice"><option value="f3">নারী কণ্ঠ</option><option value="f5">ছোট মেয়ে</option><option value="m3">পুরুষ কণ্ঠ</option></select></label><label class="check"><input type="checkbox" id="fx" checked> সাউন্ড ইফেক্ট</label><label class="check"><input type="checkbox" id="auto" checked> দৃশ্য অনুযায়ী অটো মিউজিক</label>');
$('voice').onchange = () => { halt(); makeVoices(); };
let beat = -1, noise;
function envelope(vol, dur, when) {
  const g = audio.createGain(), at = audio.currentTime + when;
  g.gain.setValueAtTime(0.001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  g.connect(audio.destination); g.connect(dest);
  return [g, at];
}
function tone(from, to, dur, vol = 0.1, type = 'sine', when = 0) {
  const [g, at] = envelope(vol, dur, when), o = audio.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur);
  o.connect(g); o.start(at); o.stop(at + dur);
}
function hiss(freq, dur, vol) {
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const [g, at] = envelope(vol, dur, 0), src = audio.createBufferSource(), f = audio.createBiquadFilter();
  src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq;
  src.connect(f); f.connect(g); src.start(at); src.stop(at + dur);
}
function soundscape(c, time) {
  if (!audio || !c) return;
  const n = Math.floor(time * 4);
  if (n === beat) return;
  beat = n;
  if ($('auto').checked && !url) {
    const fast = c.act === 'run' || c.act === 'dance' || c.act === 'jump';
    const calm = c.time === 'night' || c.act === 'sleep' || c.rainy;
    const notes = c.who.includes('tiger') ? [110, 117, 110, 104] : calm ? [220, 262, 330, 262] : fast ? [392, 494, 587, 659] : [262, 330, 392, 440];
    if (fast || n % (calm ? 4 : 2) === 0) {
      const note = notes[(fast ? n : Math.floor(n / (calm ? 4 : 2))) % 4];
      tone(note, note, fast ? 0.22 : calm ? 0.9 : 0.45, 0.05, 'triangle');
    }
  }
  if (!$('fx').checked) return;
  const local = time - c.start;
  if (c.rainy) hiss(c.place === 'home' ? 700 : 3000, 0.35, 0.05);
  if (c.place === 'river' && n % 3 === 0) hiss(500, 0.8, 0.07);
  if (local < c.walk && n % (c.act === 'run' ? 1 : 2) === 0) hiss(250, 0.09, 0.25);
  if (c.act === 'jump' && n % 3 === 0) tone(200, 700, 0.3);
  if (c.time === 'night' && n % 3 === 0) for (let i = 0; i < 3; i++) tone(4200, 4200, 0.04, 0.02, 'sine', i * 0.07);
  if (n % 12 === 1) {
    if (c.who.includes('birds') || (c.time === 'day' && !c.rainy && c.place !== 'home')) for (let i = 0; i < 3; i++) tone(2200, 3400, 0.09, 0.04, 'sine', i * 0.13);
    if (c.who.includes('dog')) { tone(500, 220, 0.14, 0.12, 'sawtooth'); tone(500, 220, 0.14, 0.12, 'sawtooth', 0.25); }
    if (c.who.includes('cat')) tone(750, 500, 0.6, 0.07, 'triangle');
    if (c.who.includes('cow')) tone(160, 110, 1.3, 0.12, 'sawtooth');
    if (c.who.includes('tiger')) { tone(130, 55, 1.2, 0.18, 'sawtooth'); hiss(200, 1.2, 0.2); }
  }
}

// চালানো, থামানো
function start() {
  if (t >= total) t = 0;
  initAudio();
  playing = true; last = performance.now();
  if (url) { if (song.duration) song.currentTime = t % song.duration; song.play().catch(() => say('সংগীত চালানো যায়নি।')); }
  $('play').textContent = 'বিরতি';
  if ($('tts').checked) { draw(); spoken = current; playVoice(current, t - scenes[current].start); }
}
function halt() {
  playing = false; song.pause(); hush();
  $('play').textContent = 'চালান';
}
function loop(now) {
  if (playing) {
    const dt = Math.max(0, now - last) / 1000; last = now;
    let next = Math.min(total, t + dt);
    t = next;
    draw();
    soundscape(scenes[current], t);
    if ($('tts').checked && spoken !== current) { spoken = current; playVoice(current, t - scenes[current].start); }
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
  if (dest) stream.addTrack(dest.stream.getAudioTracks()[0].clone());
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
})();
