/* One centered title: 李 / 理 and Xiang / dream share a changing place. */
(() => {
  'use strict';
  const stage = document.querySelector('.about-glyph');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  if (!stage) return;
  const canvas = stage.querySelector('canvas'), context = canvas?.getContext('2d');
  if (!context) return;
  const english = stage.dataset.language === 'en';
  const width = english ? 340 : 240, height = 150;
  const sourceText = english ? 'Xiang' : '李', targetText = english ? 'dream' : '理';
  const font = english ? '700 102px "Segoe UI", Arial, sans-serif' : '700 112px "Microsoft YaHei", "PingFang SC", sans-serif';
  const textX = english ? 170 : 60, baseline = 118;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let points = [], frame = 0, elapsed = 0, last = 0, visible = false;
  let color = '#ac5934', ink = '#402a21';
  const random = n => { const v=Math.sin(n*127.1+43.7)*43758.5453; return v-Math.floor(v); };
  function sample(text) {
    const source=document.createElement('canvas'); source.width=width; source.height=height;
    const c=source.getContext('2d',{willReadFrequently:true});
    c.font=font;c.fillStyle='#000';c.textAlign='center';c.fillText(text,textX,baseline);
    const pixels=c.getImageData(0,0,width,height).data,result=[];
    for(let y=8;y<height-5;y+=2)for(let x=2;x<width-2;x+=2)if(pixels[(y*width+x)*4+3]>120)result.push({x,y});
    return result;
  }
  function measure() {
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(stage.clientWidth*ratio);canvas.height=Math.round(stage.clientHeight*ratio);
    const styles=getComputedStyle(document.body);
    color=styles.getPropertyValue('--about-clay').trim()||color;ink=styles.getPropertyValue('--about-ink').trim()||ink;
  }
  function build() {
    const a=sample(sourceText),b=sample(targetText);if(!a.length||!b.length)return;
    const count=Math.min(2200,Math.max(a.length,b.length));
    points=Array.from({length:count},(_,i)=>({a:a[Math.floor(i*a.length/count)],b:b[Math.floor(i*b.length/count)],seed:random(i)}));
    measure();stage.classList.add('is-enhanced');resume();
  }
  const ease=u=>u*u*(3-2*u);
  function paint(now) {
    frame=0;const dt=Math.min((now-(last||now))/1000,.04);last=now;
    if(!motion.matches)elapsed+=dt;
    const cycle=elapsed%10;
    let u=cycle<2.7?0:cycle<4.7?ease((cycle-2.7)/2):cycle<7.5?1:ease(1-(cycle-7.5)/2.5);
    if(motion.matches)u=0;
    const stir=Math.sin(u*Math.PI),solid=1-Math.min(1,stir*5);
    context.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);context.clearRect(0,0,width,height);
    context.font=font;context.textAlign='center';
    if(!english){context.fillStyle=ink;context.fillText('想',180,baseline);}
    if(solid>0){context.globalAlpha=solid;context.fillStyle=color;context.fillText(u<.5?sourceText:targetText,textX,baseline);}
    if(solid<1)for(const p of points){
      const angle=p.seed*Math.PI*2;
      const x=p.a.x+(p.b.x-p.a.x)*u+Math.cos(angle+elapsed*.25)*stir*(7+p.seed*14);
      const y=p.a.y+(p.b.y-p.a.y)*u+Math.sin(angle+elapsed*.25)*stir*(6+p.seed*12);
      context.globalAlpha=(1-solid)*(.8+p.seed*.2);context.fillStyle=color;
      context.fillRect(x,y,1.9+p.seed*.4,1.9+p.seed*.4);
    }
    context.globalAlpha=1;
    if(visible&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(paint);
  }
  function resume(){cancelAnimationFrame(frame);last=0;if(points.length&&visible&&!document.hidden)frame=requestAnimationFrame(paint);}
  new ResizeObserver(()=>{measure();resume();}).observe(stage);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume();},{threshold:.05}).observe(stage);
  document.addEventListener('visibilitychange',resume);motion.addEventListener('change',resume);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));window.addEventListener('pageshow',resume);
  build();document.fonts?.ready.then(build);
})();
