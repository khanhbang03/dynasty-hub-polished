/* app.js — Polished Global Release
   - Handles settings UI, particle engine, music, transitions, mascot, persistence
*/

// ---------- Constants & LocalStorage Keys ----------
const PREF_KEY = 'dh_prefs_v1';

// ---------- Default preferences ----------
const DEFAULT_PREFS = {
  theme: 'green',
  transition: 'zoom',
  particle: 'blossom',
  particleDensity: 40,
  particleSpeed: 1,
  musicTrack: 'epic',
  musicVolume: 0.5,
  sfxVolume: 0.7,
  shuffleTracks: false,
  dayNight: false,
  mascot: true
};

// ---------- Utility ----------
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// ---------- Load / Save prefs ----------
function loadPrefs(){
  const raw = localStorage.getItem(PREF_KEY);
  if(!raw) { localStorage.setItem(PREF_KEY, JSON.stringify(DEFAULT_PREFS)); return {...DEFAULT_PREFS}; }
  try { return {...DEFAULT_PREFS, ...JSON.parse(raw)} } catch(e){ return {...DEFAULT_PREFS}; }
}
function savePrefs(prefs){ localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); }

// ---------- Setup music library ----------
const TRACKS = {
  epic: {title: 'Epic', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'},
  calm: {title: 'Calm', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'},
  ambient: {title: 'Ambient', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'}
};

const audio = new Audio();
audio.loop = true;
let currentTrackKey = null;

// small SFX map
const SFX = {
  click: new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'),
  hover: new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3')
};

// ---------- Particle engine ----------
const particleCanvas = document.getElementById('particleCanvas');
const pctx = particleCanvas.getContext('2d');
particleCanvas.width = innerWidth; particleCanvas.height = innerHeight;
let particles = [], particleImg = new Image();

function initParticles(type, density, speed){
  particles = [];
  if(type === 'none') return;
  const count = Math.max(0, Math.round(density));
  for(let i=0;i<count;i++){
    particles.push({
      x: Math.random()*innerWidth,
      y: Math.random()*innerHeight,
      dx: (Math.random()-0.5) * 1.5 * speed,
      dy: (type==='blossom' ? Math.random()*1.2*speed + 0.3 : (Math.random()-0.5)*1.8*speed),
      size: type==='eagle' ? 80 : 22
    });
  }
  const map = {blossom:'assets/images/blossom.png', spark:'assets/images/spark.png', eagle:'assets/images/eagle.png', cucquang:'assets/images/cucquang.png', gregorianchant:'assets/images/gregorian chant.png', itsiken:'assets/images/itsiken.jpg', museum:'assets/images/museum.jpg', 'simon-kessler':'assets/images/simon-kessler.jpg'};
  if(map[type]) particleImg.src = map[type];
}

function animateParticles(){
  particleCanvas.width = innerWidth; particleCanvas.height = innerHeight;
  pctx.clearRect(0,0,particleCanvas.width,particleCanvas.height);
  if(!particleImg.complete && particleImg.src) { requestAnimationFrame(animateParticles); return; }
  const type = prefs.particle;
  if(type === 'none') { requestAnimationFrame(animateParticles); return; }
  for(const p of particles){
    p.x += p.dx; p.y += p.dy;
    if(p.y > innerHeight+60) p.y = -60;
    if(p.x > innerWidth+120) p.x = -120;
    if(p.x < -120) p.x = innerWidth+120;
    if(particleImg && particleImg.complete) pctx.drawImage(particleImg, p.x, p.y, p.size, p.size);
  }
  requestAnimationFrame(animateParticles);
}

// ---------- Mascot ----------
const mascotEl = document.getElementById('mascot');
function animateMascot(){
  mascotEl.style.transition = 'none';
  const startX = -120;
  const endX = innerWidth + 80;
  mascotEl.style.left = startX + 'px';
  mascotEl.style.top = `${20 + Math.random()*60}px`;
  mascotEl.style.opacity = 1;
  // glide across
  setTimeout(()=> {
    mascotEl.style.transition = 'transform 8s linear, left 8s linear';
    mascotEl.style.left = endX + 'px';
    // fade after finished
    setTimeout(()=> { mascotEl.style.opacity = 0; mascotEl.style.left = '-120px'; }, 8200);
  }, 80);
}

// occasionally trigger mascot
let mascotTimer = null;
function scheduleMascot(){
  if(!prefs.mascot) { mascotEl.style.opacity = 0; return; }
  clearTimeout(mascotTimer);
  mascotTimer = setTimeout(()=>{
    animateMascot();
    scheduleMascot();
  }, 7000 + Math.random()*14000);
}

// ---------- Warp Transition ----------
const warpCanvas = document.getElementById('warpCanvas');
const wctx = warpCanvas.getContext('2d');
warpCanvas.width = innerWidth; warpCanvas.height = innerHeight;
function doWarp(callback){
  let r = 0;
  const cx = innerWidth/2, cy = innerHeight/2;
  function frame(){
    wctx.clearRect(0,0,warpCanvas.width,warpCanvas.height);
    wctx.fillStyle = 'rgba(255,255,255,0.06)';
    wctx.beginPath(); wctx.arc(cx, cy, r, 0, Math.PI*2); wctx.fill();
    r += Math.max(30, innerWidth/30);
    if(r < innerWidth*1.5) requestAnimationFrame(frame);
    else { wctx.clearRect(0,0,warpCanvas.width,warpCanvas.height); callback(); }
  }
  frame();
}

// ---------- Page navigation with visit stats ----------
const visited = JSON.parse(localStorage.getItem('dh_visits')||'{}');
function logVisit(key){
  visited[key] = (visited[key]||0) + 1;
  localStorage.setItem('dh_visits', JSON.stringify(visited));
  refreshVisitsUI();
}
function refreshVisitsUI(){
  $('#v-nam').innerText = visited['nam']||0;
  $('#v-quach').innerText = visited['quach']||0;
  $('#v-tung').innerText = visited['tung']||0;
  $('#v-hanoi').innerText = visited['hanoi']||0;
}

// ---------- Settings UI wiring ----------
let prefs = loadPrefsSimple();
function loadPrefsSimple(){ return loadPrefsJS(); } // placeholder for shared loader

function applyAllPrefs(){
  // theme mapping
  const m = {green:'linear-gradient(135deg,#56ab2f,#a8e063)', cyberpunk:'linear-gradient(135deg,#ff00cc,#333399)', temple:'linear-gradient(135deg,#ffcc70,#ff8177)', space:'linear-gradient(135deg,#0f2027,#203a43)'}
  document.body.style.background = m[prefs.theme] || m.green;

  // particles
  initParticles(prefs.particle, prefs.particleDensity, prefs.particleSpeed);
  // music
  if(currentTrackKey !== prefs.musicTrack){ audio.src = TRACKS[prefs.musicTrack].url; currentTrackKey = prefs.musicTrack; try{ audio.play(); }catch(e){} }
  audio.volume = prefs.musicVolume;
  // schedule mascot
  scheduleMascot();
}

// ---------- Shortcut: load/save helpers used in this single-file context ----------
function loadPrefsJS(){
  let p = localStorage.getItem(PREF_KEY);
  if(!p) { localStorage.setItem(PREF_KEY, JSON.stringify(DEFAULT_PREFS)); return {...DEFAULT_PREFS}; }
  return {...DEFAULT_PREFS, ...JSON.parse(p)};
}
function savePrefsJS(){ localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); }

// ---------- Build UI controls: tracks, settings, quick-panel etc. ----------
function populateTrackList(){
  const trackList = $('#trackList');
  const trackSelect = $('#trackSelect');
  for(const k in TRACKS){
    const opt = document.createElement('option'); opt.value = k; opt.innerText = TRACKS[k].title;
    trackList.appendChild(opt);
    const opt2 = opt.cloneNode(true);
    trackSelect.appendChild(opt2);
  }
  $('#trackList').value = prefs.musicTrack;
  $('#trackSelect').value = prefs.musicTrack;
}
function wireSettingsModal(){
  // open/close
  $('#settingsBtn').addEventListener('click', ()=> $('#settingsModal').style.display = 'flex');
  $('#modalClose').addEventListener('click', ()=> $('#settingsModal').style.display = 'none');
  $('#cancelSettings').addEventListener('click', ()=> $('#settingsModal').style.display = 'none');

  // tabs
  $$('.tab').forEach(tb => tb.addEventListener('click', (e)=>{
    $$('.tab').forEach(t=>t.classList.remove('active'));
    $$('.tab-panel').forEach(p=>p.classList.remove('active'));
    tb.classList.add('active');
    $(`#tab-${tb.dataset.tab}`).classList.add('active');
  }));

  // populate UI with prefs
  $('#themeSelect').value = prefs.theme;
  $('#transitionSelect').value = prefs.transition;
  $('#particleSelect').value = prefs.particle;
  $('#particleDensity').value = prefs.particleDensity;
  $('#particleSpeed').value = prefs.particleSpeed;
  $('#musicVolume').value = prefs.musicVolume;
  $('#sfxVolume').value = prefs.sfxVolume;
  $('#trackList').value = prefs.musicTrack;
  $('#shuffleToggle').checked = prefs.shuffleTracks;
  $('#dayNightToggle').checked = prefs.dayNight;
  $('#mascotToggle').checked = prefs.mascot;

  // event listeners for save
  $('#saveSettings').addEventListener('click', ()=>{
    prefs.theme = $('#themeSelect').value;
    prefs.transition = $('#transitionSelect').value;
    prefs.particle = $('#particleSelect').value;
    prefs.particleDensity = parseInt($('#particleDensity').value,10);
    prefs.particleSpeed = parseFloat($('#particleSpeed').value);
    prefs.musicTrack = $('#trackList').value;
    prefs.musicVolume = parseFloat($('#musicVolume').value);
    prefs.sfxVolume = parseFloat($('#sfxVolume').value);
    prefs.shuffleTracks = $('#shuffleToggle').checked;
    prefs.dayNight = $('#dayNightToggle').checked;
    prefs.mascot = $('#mascotToggle').checked;
    savePrefsJS();
    applyAllPrefs();
    $('#settingsModal').style.display = 'none';
  });

  // quick-panel wiring
  $('#qpTheme').value = prefs.theme;
  $('#qpParticles').value = prefs.particle;
  $('#qpVolume').value = prefs.musicVolume;
  $('#qpToggle').addEventListener('click', ()=> {
    const b = $('#qpBody'); b.style.display = (b.style.display === 'none') ? 'block' : 'none';
  });
  // drag quick panel
  const qp = $('#quickPanel'); const handle = $('#qpHead');
  let drag=false, ox=0, oy=0;
  handle.addEventListener('mousedown', (e)=>{ drag=true; ox=e.clientX-qp.offsetLeft; oy=e.clientY-qp.offsetTop; });
  window.addEventListener('mousemove', (e)=>{ if(!drag) return; qp.style.left = (e.clientX - ox)+'px'; qp.style.top = (e.clientY - oy)+'px'; qp.style.right = 'auto'; qp.style.bottom='auto'; });
  window.addEventListener('mouseup', ()=> drag=false);

  // quick panel direct changes apply immediately
  $('#qpTheme').addEventListener('change', (e)=>{ prefs.theme = e.target.value; savePrefsJS(); applyAllPrefs(); });
  $('#qpParticles').addEventListener('change', (e)=>{ prefs.particle = e.target.value; savePrefsJS(); applyAllPrefs(); });
  $('#qpVolume').addEventListener('input', (e)=>{ prefs.musicVolume = parseFloat(e.target.value); savePrefsJS(); applyAllPrefs(); });

  // track selects
  $('#trackList').addEventListener('change', (e)=>{ prefs.musicTrack = e.target.value; savePrefsJS(); applyAllPrefs(); $('#trackSelect').value = prefs.musicTrack; });
  $('#trackSelect').addEventListener('change', (e)=>{ prefs.musicTrack = e.target.value; savePrefsJS(); applyAllPrefs(); $('#trackList').value = prefs.musicTrack; });

  // mute button
  $('#muteBtn').addEventListener('click', ()=>{
    audio.muted = !audio.muted;
    $('#muteBtn').innerText = audio.muted ? '🔈' : '🔊';
  });

  // reset preferences
  $('#resetPrefs').addEventListener('click', ()=>{
    prefs = {...DEFAULT_PREFS}; savePrefsJS(); applyAllPrefs(); $('#settingsModal').style.display='none';
  });

  // shuffle toggle
  $('#shuffleToggle').addEventListener('change', (e)=>{ prefs.shuffleTracks = e.target.checked; savePrefsJS(); });
}

function wirePortals(){
  $$('.portal').forEach(p => {
    p.addEventListener('mouseenter', ()=> SFX.hover.play().catch(()=>{}));
    p.addEventListener('click', (ev)=>{
      SFX.click.volume = prefs.sfxVolume; SFX.click.play().catch(()=>{});
      const target = p.dataset.target;
      // increment visit key
      if(target.includes('tran-hoang-nam')) localStorage.setItem('dh_visits', JSON.stringify({...JSON.parse(localStorage.getItem('dh_visits')||'{}'), nam: (JSON.parse(localStorage.getItem('dh_visits')||'{}').nam||0)+1}));
      if(target.includes('quach-duy-truong')) localStorage.setItem('dh_visits', JSON.stringify({...JSON.parse(localStorage.getItem('dh_visits')||'{}'), quach: (JSON.parse(localStorage.getItem('dh_visits')||'{}').quach||0)+1}));
      if(target.includes('nguyen-minh-tung')) localStorage.setItem('dh_visits', JSON.stringify({...JSON.parse(localStorage.getItem('dh_visits')||'{}'), tung: (JSON.parse(localStorage.getItem('dh_visits')||'{}').tung||0)+1}));
      if(target.includes('hanoi-university')) localStorage.setItem('dh_visits', JSON.stringify({...JSON.parse(localStorage.getItem('dh_visits')||'{}'), hanoi: (JSON.parse(localStorage.getItem('dh_visits')||'{}').hanoi||0)+1}));

      doWarp(()=> window.location.href = target);
    });
  });
}

// ---------- Easter egg: simple sequence U D U D L R L R (arrow keys)
const secretSeq = ['ArrowUp','ArrowDown','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight'];
let secretPos = 0;
window.addEventListener('keydown', (e) => {
  if(e.key === secretSeq[secretPos]) { secretPos++; if(secretPos === secretSeq.length){ secretPos = 0; prefs.theme = 'secret'; savePrefsJS(); applyAllPrefs(); alert('Secret theme unlocked!'); } }
  else secretPos = 0;
});

// ---------- Day/night cycle (simple) ----------
function applyDayNight(){
  if(!prefs.dayNight) return;
  const h = new Date().getHours();
  if(h >= 6 && h < 18) document.body.style.filter = 'brightness(1)';
  else document.body.style.filter = 'brightness(0.7) saturate(0.9)'; // nightish
}

// ---------- init on load ----------
function start(){
  // load prefs
  prefs = loadPrefsJS();
  // initial UI wiring
  populateTrackList();
  wireSettingsModal();
  wirePortals();
  // apply prefs
  applyAllPrefs();
  applyDayNight();
  animateParticles();
  scheduleMascot();
  refreshVisitsUI();
}

// ---------- Expose small API for dynasty pages (shared-settings.js will use this)
window.DH = {
  getPrefs: ()=> { return JSON.parse(localStorage.getItem(PREF_KEY) || JSON.stringify(DEFAULT_PREFS)); },
  setPrefs: (p)=> { localStorage.setItem(PREF_KEY, JSON.stringify(p)); prefs = {...p}; applyAllPrefs(); },
  playSFX: (k)=> { if(SFX[k]) { SFX[k].volume = prefs.sfxVolume; SFX[k].play().catch(()=>{}); } }
};

start();

// Adjust canvases on resize
window.addEventListener('resize', ()=> { particleCanvas.width = innerWidth; particleCanvas.height = innerHeight; warpCanvas.width = innerWidth; warpCanvas.height = innerHeight; });

