/* The name is real. The ideal is still being assembled. No external assets. */
(() => {
  'use strict';
  const stage = document.querySelector('.about-glyph');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const context = canvas?.getContext('2d');
  const replay = stage.querySelector('button');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  if (!context) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const font = '700 112px "Microsoft YaHei", "PingFang SC", sans-serif';
  let points = [], frame = 0, elapsed = 0, last = 0, visible = false, staticIdeal = true;
  let color = '#ac5934', ink = '#402a21';
  const pointer = {x:0, y:0, active:false, strength:0};
  const random = n => { const v = Math.sin(n * 127.1 + 43.7) * 43758.5453; return v - Math.floor(v); };

  function sample(character) {
    const source = document.createElement('canvas');
    source.width = 180; source.height = 180;
    const c = source.getContext('2d', {willReadFrequently:true});
    c.font = font; c.fillStyle = '#000'; c.textAlign = 'center';
    c.fillText(character, 90, 132);
    const pixels = c.getImageData(0, 0, 180, 180).data, result = [];
    for (let y=15; y<155; y+=2) for (let x=22; x<157; x+=2) if (pixels[(y*180+x)*4+3]>120) result.push({x:x+12,y:y+13});
    return result;
  }
  function measure() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(stage.clientWidth * ratio);
    canvas.height = Math.round(stage.clientHeight * ratio);
    color = getComputedStyle(document.body).getPropertyValue('--about-clay').trim() || color;
    ink = getComputedStyle(document.body).getPropertyValue('--about-ink').trim() || ink;
  }
  function build() {
    const a = sample('李'), b = sample('理');
    if (!a.length || !b.length) return;
    const count = Math.min(1250, Math.max(a.length,b.length));
    points = Array.from({length:count}, (_,i) => ({a:a[Math.floor(i*a.length/count)], b:b[Math.floor(i*b.length/count)], seed:random(i)}));
    measure(); stage.classList.add('is-enhanced'); replay.hidden = false; resume();
  }
  const ease = u => u*u*(3-2*u);
  function paint(now) {
    frame = 0;
    const dt = Math.min((now-(last || now))/1000,.04); last = now;
    if (!motion.matches) elapsed += dt;
    const cycle = elapsed % 9;
    let u = cycle < 2 ? 0 : cycle < 4 ? ease((cycle-2)/2) : cycle < 6.5 ? 1 : ease(1-(cycle-6.5)/2.5);
    if (motion.matches) u = staticIdeal ? 1 : 0;
    const stir = motion.matches ? 0 : Math.sin(u*Math.PI);
    pointer.strength += ((pointer.active && !motion.matches ? 1 : 0)-pointer.strength)*.07;
    context.setTransform(canvas.width/360,0,0,canvas.height/220,0,0);
    context.clearRect(0,0,360,220);
    // 想 stays put while 李 becomes 理: one shared sound, two evolving characters.
    context.font = font; context.textAlign = 'center'; context.fillStyle = ink;
    context.fillText('想', 252, 145);
    for (let i=0; i<points.length; i++) {
      const p=points[i], angle=p.seed*Math.PI*2;
      let x=p.a.x+(p.b.x-p.a.x)*u+Math.cos(angle+elapsed*.3)*stir*(12+p.seed*25);
      let y=p.a.y+(p.b.y-p.a.y)*u+Math.sin(angle+elapsed*.3)*stir*(9+p.seed*20);
      const distance=Math.hypot(x-pointer.x,y-pointer.y), influence=Math.max(0,1-distance/65)*pointer.strength;
      x+=(x-pointer.x)*influence*.35; y+=(y-pointer.y)*influence*.35;
      context.globalAlpha=.7+p.seed*.3; context.fillStyle=color;
      context.fillRect(x,y,1.55+p.seed*.55,1.55+p.seed*.55);
    }
    context.globalAlpha=1;
    if (visible && !document.hidden && !motion.matches) frame=requestAnimationFrame(paint);
  }
  function resume() {
    cancelAnimationFrame(frame); last=0;
    if (points.length && visible && !document.hidden) frame=requestAnimationFrame(paint);
  }
  replay.addEventListener('click', () => { elapsed=0; staticIdeal=!staticIdeal; resume(); });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType==='touch') return;
    const r=canvas.getBoundingClientRect(); pointer.x=(event.clientX-r.left)/r.width*360; pointer.y=(event.clientY-r.top)/r.height*220; pointer.active=true;
  });
  stage.addEventListener('pointerleave', () => { pointer.active=false; });
  new ResizeObserver(() => { measure(); resume(); }).observe(stage);
  new IntersectionObserver(entries => { visible=entries[0].isIntersecting; resume(); }, {threshold:.05}).observe(stage);
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', resume);
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
  window.addEventListener('pageshow', resume);
  build();
  document.fonts?.ready.then(build);
})();
