const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');

function animation(reduced = false, language = 'zh') {
  const frames = new Map(), listeners = {}, drawn = [], dots = [];
  let next = 0, intersection;
  const motion = {matches:reduced, addEventListener(){}};
  const context = {setTransform(){}, clearRect(){dots.length=0;drawn.length=0;}, fillText(text){drawn.push(text);}, fillRect(x,y){dots.push({x,y});}};
  const canvas = {getContext:()=>context, getBoundingClientRect:()=>({left:0,top:0,width:360,height:220})};
  const classes = new Set();
  const stage = {dataset:{language},clientWidth:360,clientHeight:220,classList:{add:value=>classes.add(value)},querySelector:()=>canvas,addEventListener(){}};
  const document = {
    body:{}, hidden:false, querySelector:()=>stage,getElementById:()=>null,
    addEventListener:(name,fn)=>listeners[name]=fn,
    createElement(){
      let character;
      const source={width:0,height:0};return Object.assign(source,{getContext:()=>({fillText:c=>character=c,getImageData(){
        const data=new Uint8ClampedArray(source.width*source.height*4);
        const [x,y]=['李','Xiang'].includes(character)?[22,18]:[50,42];
        data[(y*source.width+x)*4+3]=255;
        return {data};
      }})});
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
  return {frames,dots,drawn,classes,document,show:value=>intersection([{isIntersecting:value}]),
    tick(time){const [id,fn]=frames.entries().next().value;frames.delete(id);fn(time);},
    visibility:()=>listeners.visibilitychange()};
}

test('both About pages retain all four concrete updates, localized titles and native navigation',()=>{
  for(const [file,title] of [['about.html','Xiang in progress.'],['zh/about.html','李想，正在完成理想。']]){
    const html=fs.readFileSync(path.join(root,file),'utf8');
    assert.ok(html.includes('aria-label="'+title+'"'));
    assert.doesNotMatch(html,/about-glyph-replay|<button/);
    assert.deepEqual([...html.matchAll(/data-focus="([^"]+)"/g)].map(m=>m[1]),['study','phd','internship','research']);
    for(const text of ['NTU','PhD','CCF-A'])assert.ok(html.includes(text));
    assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
    assert.ok(html.includes('about-glyph-fallback'));
    assert.doesNotMatch(html,/Shortest Shortcut|01 \/ NTU|fetch\(/);
  }
});

test('reduced motion keeps the localized name legible, with no loop or replay button',()=>{
  for(const language of ['zh','en']){
    const a=animation(true,language);assert.ok(a.classes.has('is-enhanced'));
    a.show(true);a.tick(100);
    assert.ok(a.drawn.includes(language==='zh'?'李':'Xiang'));
    if(language==='zh')assert.ok(a.drawn.includes('想'));
    assert.equal(a.frames.size,0);
  }
});

test('the name animation releases its frame when offscreen or hidden and resumes on return',()=>{
  const a=animation();
  a.show(true);a.tick(100);assert.equal(a.frames.size,1);
  a.show(false);assert.equal(a.frames.size,0);
  a.show(true);assert.equal(a.frames.size,1);
  a.document.hidden=true;a.visibility();assert.equal(a.frames.size,0);
  a.document.hidden=false;a.visibility();assert.equal(a.frames.size,1);
});

test('each language reaches its second word and returns to the name automatically',()=>{
  for(const language of ['zh','en']){
    const a=animation(false,language);a.show(true);a.tick(100);
    assert.ok(a.drawn.includes(language==='zh'?'李':'Xiang'));
    for(let i=1;i<=145;i++)a.tick(100+i*40);
    assert.ok(a.drawn.includes(language==='zh'?'理':'dream'));
    for(let i=146;i<=270;i++)a.tick(100+i*40);
    assert.ok(a.drawn.includes(language==='zh'?'李':'Xiang'));
  }
});
