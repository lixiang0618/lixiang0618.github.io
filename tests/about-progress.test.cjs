const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');

function animation(reduced = false) {
  const frames = new Map(), listeners = {}, buttonEvents = {}, dots = [];
  let next = 0, intersection;
  const motion = {matches:reduced, addEventListener(){}};
  const context = {setTransform(){}, clearRect(){dots.length=0;}, fillText(){}, fillRect(x,y){dots.push({x,y});}};
  const canvas = {getContext:()=>context, getBoundingClientRect:()=>({left:0,top:0,width:360,height:220})};
  const button = {hidden:true, addEventListener:(name,fn)=>buttonEvents[name]=fn};
  const classes = new Set();
  const stage = {clientWidth:360,clientHeight:220,classList:{add:value=>classes.add(value)},querySelector:s=>s==='canvas'?canvas:button,addEventListener(){}};
  const document = {
    body:{}, hidden:false, querySelector:()=>stage,getElementById:()=>null,
    addEventListener:(name,fn)=>listeners[name]=fn,
    createElement(){
      let character;
      return {getContext:()=>({fillText:c=>character=c,getImageData(){
        const data=new Uint8ClampedArray(180*180*4);
        const [x,y]=character==='李'?[22,17]:[50,41];
        data[(y*180+x)*4+3]=255;
        return {data};
      }})};
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(root,'js/about-progress.js'),'utf8'), {
    document,window:{addEventListener(){}},matchMedia:()=>motion,devicePixelRatio:1,
    getComputedStyle:()=>({getPropertyValue:()=>''}),
    ResizeObserver:class{observe(){}},
    IntersectionObserver:class{constructor(fn){intersection=fn;}observe(){}},
    requestAnimationFrame:fn=>{const id=++next;frames.set(id,fn);return id;},
    cancelAnimationFrame:id=>frames.delete(id)
  });
  return {frames,dots,button,classes,document,show:value=>intersection([{isIntersecting:value}]),
    tick(time){const [id,fn]=frames.entries().next().value;frames.delete(id);fn(time);},
    replay:()=>buttonEvents.click(),visibility:()=>listeners.visibilitychange()};
}

test('both About pages retain all four concrete updates, localized titles and native navigation',()=>{
  for(const [file,title] of [['about.html','Xiang <em>in progress.</em>'],['zh/about.html','李想，<em>正在完成理想。</em>']]){
    const html=fs.readFileSync(path.join(root,file),'utf8');
    assert.ok(html.includes(title));
    assert.deepEqual([...html.matchAll(/data-focus="([^"]+)"/g)].map(m=>m[1]),['study','phd','internship','research']);
    for(const text of ['NTU','PhD','CCF-A'])assert.ok(html.includes(text));
    assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
    assert.ok(html.includes('about-glyph-fallback'));
    assert.doesNotMatch(html,/Shortest Shortcut|01 \/ NTU|fetch\(/);
  }
});

test('reduced motion draws a stable completed glyph without a perpetual animation loop',()=>{
  const a=animation(true);
  assert.ok(a.classes.has('is-enhanced'));
  assert.equal(a.button.hidden,false);
  a.show(true);a.tick(100);
  assert.deepEqual(a.dots,[{x:62,y:54}]);
  assert.equal(a.frames.size,0);
  a.replay();a.tick(200);
  assert.deepEqual(a.dots,[{x:34,y:30}]);
  assert.equal(a.frames.size,0);
});

test('the name animation releases its frame when offscreen or hidden and resumes on return',()=>{
  const a=animation();
  a.show(true);a.tick(100);assert.equal(a.frames.size,1);
  a.show(false);assert.equal(a.frames.size,0);
  a.show(true);assert.equal(a.frames.size,1);
  a.document.hidden=true;a.visibility();assert.equal(a.frames.size,0);
  a.document.hidden=false;a.visibility();assert.equal(a.frames.size,1);
});
