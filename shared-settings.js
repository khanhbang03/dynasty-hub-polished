/* shared-settings.js - lightweight loader used by dynasty pages */
(function(){
  const PREF_KEY = 'dh_prefs_v1';
  const prefs = JSON.parse(localStorage.getItem(PREF_KEY) || '{}') || {};
  // apply theme
  const themeMap = {
    green:'linear-gradient(135deg,#56ab2f,#a8e063)',
    cyberpunk:'linear-gradient(135deg,#ff00cc,#333399)',
    temple:'linear-gradient(135deg,#ffcc70,#ff8177)',
    space:'linear-gradient(135deg,#0f2027,#203a43)',
    secret:'linear-gradient(135deg,#ff8eb0,#7b2cff)'
  };
  document.body.style.background = themeMap[prefs.theme] || themeMap.green;

  // create particle canvas + simple particle loop (uses same asset mapping)
  const canvas = document.createElement('canvas'); canvas.id = 'sharedParticles'; canvas.style.position='fixed'; canvas.style.left=0; canvas.style.top=0; canvas.style.width='100%'; canvas.style.height='100%'; canvas.style.pointerEvents='none'; canvas.style.zIndex = 10;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
  resize(); window.addEventListener('resize', resize);

  // particles quick
  let parts = [];
  function init(){
    parts = [];
    const type = prefs.particle || 'none';
    if(type === 'none') return;
    const density = prefs.particleDensity || 40;
    for(let i=0;i<density;i++){
      parts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,dx:(Math.random()-0.5)*(prefs.particleSpeed||1.0),dy:(Math.random()*1.5+(type==='blossom'?0.3: -0.6)),size:type==='eagle'?80:24});
    }
  }
  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // basic shapes fallback (no external images required)
    const type = prefs.particle || 'none';
    if(type === 'none'){ requestAnimationFrame(step); return; }
    for(const p of parts){
      p.x += p.dx; p.y += p.dy;
      if(p.y > innerHeight+60) p.y = -60;
      if(p.x > innerWidth+120) p.x = -120;
      // draw
      if(type==='spark'){ ctx.fillStyle='rgba(255,220,120,0.9)'; ctx.fillRect(p.x,p.y,6,6); }
      else if(type==='blossom'){ ctx.fillStyle='rgba(255,182,193,0.95)'; ctx.beginPath(); ctx.ellipse(p.x,p.y,8,12,0,0,Math.PI*2); ctx.fill(); }
      else if(type==='eagle'){ ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.font='30px serif'; ctx.fillText('🦅', p.x, p.y); }
    }
    requestAnimationFrame(step);
  }
  init(); step();

  // Quick settings injection (a smaller version)
  const quick = document.createElement('div'); quick.style.position='fixed'; quick.style.right='12px'; quick.style.top='12px'; quick.style.zIndex=60;
  quick.innerHTML = `<div style="background:rgba(0,0,0,0.5);color:#fff;padding:8px;border-radius:8px;font-family:Inter,Arial;font-size:13px;">
    <div style="font-weight:800;margin-bottom:6px">Quick</div>
    <div>Theme: <select id="qTheme"><option>green</option><option>cyberpunk</option><option>temple</option><option>space</option></select></div>
    <div style="margin-top:6px">Particles: <select id="qPart"><option>none</option><option>blossom</option><option>spark</option><option>eagle</option></select></div>
    <div style="margin-top:6px">Volume: <input id="qVol" type="range" min="0" max="1" step="0.05"></div>
  </div>`;
  document.body.appendChild(quick);
  // fill values
  document.getElementById('qTheme').value = prefs.theme || 'green';
  document.getElementById('qPart').value = prefs.particle || 'none';
  document.getElementById('qVol').value = prefs.musicVolume ?? 0.5;
  // apply changes
  document.getElementById('qTheme').addEventListener('change', (e)=>{ prefs.theme = e.target.value; localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); location.reload(); });
  document.getElementById('qPart').addEventListener('change', (e)=>{ prefs.particle = e.target.value; localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); location.reload(); });
  document.getElementById('qVol').addEventListener('input', (e)=>{ prefs.musicVolume = parseFloat(e.target.value); localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); });
})();
