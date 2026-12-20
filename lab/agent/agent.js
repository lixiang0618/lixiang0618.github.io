(() => {
const zh = document.documentElement.lang.startsWith('zh')
const L = (cn, en) => zh ? cn : en
document.querySelectorAll('.gem-scene').forEach((r,i)=>{
const q = s => r.querySelector(s), svg=q('svg'), slider=q('input')
const ink='#252446',indigo='#5946be',red='#b63b32',green='#26705a',paper='#fff',line='#bfc1df',mint='#dcece1',pink='#f9dfd6'
let t=0,run=!matchMedia("(prefers-reduced-motion: reduce)").matches,last=0,minutes=8,wide=false,W,H,fs
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
const txt=(x,y,s,c=ink,z=fs,b=500)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" fill="'+c+'" font-size="'+z+'" font-weight="'+b+'">'+s+'</text>'
const box=(x,y,w,h,f=paper,c=line,d=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+d+'" fill="'+f+'" stroke="'+c+'"/>'
const path=(d,c=line,w=2,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+dash+'" fill="none"/>'
function bot(x,y,c=indigo){
return '<g transform="translate('+x+' '+(y+2*Math.sin(t*6))+')">'+path('M0 -15V-23',c)+'<circle cy="-24" r="3" fill="'+c+'"/>'+box(-23,-15,46,32,c,c,12)+box(-17,-9,34,18,ink,ink,8)+[-7,7].map(a=>box(a-2,-3,4,6,paper,paper,2)).join('')+path('M-13 21h6 M7 21h6',c,4)+'</g>'
}
function draw(){
const w=Math.max(260,Math.min(900,svg.clientWidth||600))
W=w;wide=w>480;fs=wide?15:12;H=322
let a='',phase='',cap='',c=indigo
const mid=W/2
if(i===1){
const alt=t>=7,u=Math.min(5,alt?t-7:t),limit=minutes/3.2,end=limit+.625,done=u>=5,idx=!alt||u<limit?0:u<end?1:2
const names=['Hard','Easy','Medium'],X=j=>W*(.18+.32*j),bw=W*.295
phase=alt?L('第二轮  ·  动态预算', 'Round 2 · Adaptive budget'):L('第一轮  ·  不设单题上限', 'Round 1 · No task limit')
c=done?alt?green:red:indigo
a+=txt(mid,36,(5-u).toFixed(2)+' s',c,36,650)
a+=txt(mid,68,done?alt?L('两题完成', 'Two tasks solved'):L('总预算耗尽', 'Time is up'):names[idx]+'  ·  '+[L('搜索文件', 'Search files'),L('读取代码', 'Read code'),L('编辑补丁', 'Edit patch'),L('运行测试', 'Run tests')][Math.floor(u*5)%4],c)
let bx=X(0)+(X(1)-X(0))*(alt?ease((u-limit)/.24)+ease((u-end)/.24):0)
a+=bot(bx+(done?0:4*Math.sin(u*17)),110,c)
for(let j=0;j<3;j++){
const out=j===0&&(alt?u>=limit:done),ok=alt&&(j===1&&u>=end||j===2&&done),live=idx===j&&!out&&!ok
const color=out?red:ok?green:live?indigo:'#646682',x=X(j)
a+=box(x-bw/2,143,bw,58,out?pink:ok?mint:live?'#e5dfff':paper,live||ok||out?color:line)+txt(x,161,names[j],color,fs+1,650)+txt(x,184,out?L('× 超时', '× Timeout'):ok?L('✓ 完成', '✓ Solved'):live?L('处理中', 'Working'):done?L('未开始', 'Not started'):L('等待', 'Waiting'),color)
}
for(let j=0;j<2;j++){
const y=237+54*j,v=j?alt?u:0:Math.min(t,5),l=W*.06,b=W*.88/5
a+=txt(W*.21,y-14,j?L('动态预算', 'Adaptive'):L('无单题上限', 'Uncapped'),ink,fs,600)+txt(W*.8,y-14,j?done&&alt?L('2 / 3 完成', '2 / 3 solved'):alt?L('预留后续时间', 'Reserved'):L('待运行', 'Waiting'):t>=5?L('0 / 3 完成', '0 / 3 solved'):L('执行中', 'Running'),j?green:red,fs)
a+=box(l,y,b*5,15,'#e3e3f2','none',5)
const marks=j?[0,limit,end,5]:[0,5]
marks.slice(1).forEach((stop,k)=>{
const start=marks[k],len=Math.max(0,Math.min(v,stop)-start)
if(len)a+=box(l+start*b,y,Math.max(0,len*b-1),15,[red,'#69a389',green][k],'none',4)
if(j&&k===0)a+=path('M'+(l+stop*b)+' '+(y-3)+'v21',ink,1.5)
})
}
cap=!alt?t<5?L('Hard 一直重试。只要总时间还有剩余，它就继续。', 'Hard keeps retrying as long as there is time left.'):L('5 秒全部耗在 Hard 上，Easy 和 Medium 都没能开始。', 'Hard used all five seconds. Easy and Medium never started.'):u<limit?L('同样 5 秒。根据上次运行记录，Hard 最多用 ', 'Same five seconds. Past runs set a cap of ')+limit.toFixed(2)+L(' 秒，剩余时间留给后两题。', ' s for Hard, leaving time for both remaining tasks.'):u<end?L('Hard 到限，立即停止。Easy 接手。', 'Hard hits its limit. Easy starts immediately.'):done?L('Hard 依然没解出。及时停止，让 Easy 和 Medium 都完成了。', 'Hard still timed out. Stopping early let the agent solve both remaining tasks.'):L('Easy 提前完成，省下的时间交给 Medium。', 'Easy finished early. Medium gets the spare time.')
}else if(i===0){
const n=Math.min(6,Math.floor(t/.8)),scan=t>=6&&t<9.5,hit=t>=9.5,ok=t>=12
const x=W*.48,b=W*.52,left=x-b/2,yy=j=>81+49*j
phase=t<6?L('同一文件反复失败', 'Repeated edits to the same file'):ok?L('对照运行 · 找到匹配规则', 'A second run finds the matching rule'):L('策略示意  ·  从问题描述提取检索词', 'Search strategy · Extract terms from the issue')
c=ok?green:t<6?red:indigo
a+=txt(mid,30,t<6?'rich/':t<7.6?L('网址高亮截断  →  URL', 'Broken URL highlighting → URL'):L('搜索  URL  +  highlighter', 'Search for URL + highlighter'),ink,fs+2,600)
a+=path('M'+(left-13)+' 57V'+yy(3),line)
const focus=hit?2:scan?Math.min(2,Math.floor((t-6)/1.17)):1
;['console.py','markup.py','highlighter.py','text.py'].forEach((name,j)=>{
let y=yy(j),active=j===focus,err=j===1&&n>0
a+=path('M'+(left-13)+' '+y+'h13',line)+box(left,y-19,b,38,active?ok?mint:err?pink:'#e5dfff':paper,active?c:line,7)+txt(x,y,name,active?c:ink,fs+1,active?650:400)
if(err)a+=txt(W*.86,y,'× '+n,red,fs+2,650)
if(j===2&&hit)a+=txt(W*.86,y,ok?'✓':L('命中', 'Match'),c,fs+1,650)
})
a+=bot(W*.098+(t<5?2*Math.sin(t*15):0),yy(1)+49*(ease((t-7.17)/.4)+ease((t-8.34)/.4)-ease((t-6)/.4)),c)
a+=txt(mid,284,ok?L('✓  82 项测试通过', '✓ 82 tests passed'):hit?'ReprHighlighter  →  URL':scan?L('跨文件检索匹配规则', 'Search across files'):n===6?L('超时 · 没有补丁', 'Timeout · No patch'):t%.8<.4?L('读取 markup.py', 'Reading markup.py'):L('替换失败 · 原文不存在', 'Edit failed · Text not found'),c,fs+1,600)
cap=t<6?L('连续找不到要替换的原文，Agent 仍在同一个文件里重试。', 'The text to replace is missing, yet the agent keeps retrying the same file.'):scan?L('换个思路，搜索负责识别网址的规则，缩小候选范围。', 'Look for the code that recognizes URLs to narrow the search.'):ok?L('另一轮运行修改了高亮器中的网址匹配规则，82 项测试通过。', 'In a separate run, the agent changed the URL rule in the highlighter. All 82 tests passed.'):L('命中 ReprHighlighter，转向检查网址匹配规则。', 'ReprHighlighter contains the URL matching rule.')
}else{
const x=W*.14,g=mid,z=W*.86,y=153,fail=t>=5&&t<8,pass=t>=10.7,done=t>=12.8
phase=L('本地原型  ·  由宿主控制提交', 'Local prototype · Host-controlled submission')
c=pass?green:fail||t<2.5?red:indigo
const open=ease((t-10.7)/.85)
a+=txt(mid,26,'pytest   ·   assert value == 2',ink,fs+2,600)
a+=txt(mid,55,pass?L('✓ 实际值 2', '✓ Actual value 2'):fail?L('× 实际值 −1', '× Actual value −1'):t<2.5?L('未运行测试', 'No test result'):t<8?L('运行第一次检查', 'First test run'):L('重新运行测试', 'Running tests again'),c)
a+=box(x-15,y-18,z-x+30,36,'#e3e3f2','none',18)
for(let j=0;j<12;j++)a+=path('M'+(x+(z-x)*j/12)+' '+(y-4)+'l4 4 -4 4',line,1.5)
a+=bot(x,99)+box(z-23,y-21,46,42,done?mint:paper,done?green:line)+txt(z,y,done?'✓':'↓',done?green:ink,22)
a+='<g transform="translate('+g+' 193) rotate('+(open*88)+')">'+box(-6,-82,12,82,c,c,3)
for(let j=0;j<5;j++)a+=path('M-5 '+(-75+j*15)+'l10 5',paper,4)
a+='</g>'+box(g-13,180,26,28,ink,ink,5)+box(g-5,189,10,10,c,c,5)
const stop=g-31
let px=t<2.5?x+(stop-x)*ease(t):t<5?x+(stop-x)*ease((t-2.5)/1.4):t<8?stop-(stop-x)*ease((t-5.5)/1.7):x+(stop-x)*ease((t-8)/1.6)+(z-stop)*ease((t-11.55)/1.25)
if(!done)a+=box(px-18,y-14,36,28,c,c,5)+txt(px,y,t<2.5?'1':t<8?'−1':'2',paper,15,650)
a+=txt(x,228,'Agent')+txt(g,228,pass?L('放行', 'Open'):L('闸门关闭', 'Closed'),c,fs,600)+txt(z,228,done?L('已导出', 'Exported'):L('待导出', 'Pending'))
a+=txt(mid,278,done?L('✓ 两次验证 · 一次导出', '✓ Two checks · One export'):pass?L('测试通过 → 导出补丁', 'Tests passed → Export patch'):fail?L('← 返回失败信息', '← Send failure back'):t<2.5?L('直接提交被拦截', 'Submission blocked'):L('宿主执行测试', 'Host runs tests'),c,fs+1,600)
cap=t<2.5?L('Agent 请求直接提交。宿主没有当前版本的测试结果，拒绝放行。', 'The agent asks to submit. The host blocks the untested patch.'):t<5?L('测试只规定结果应为 2。Agent 自己决定怎么改，第一次改成了 −1。', 'The test specifies the expected result, 2. The first edit gives −1.'):fail?L('实际值与预期不符，宿主把失败信息交回 Agent。', 'The host sends the mismatch back to the agent for another edit.'):pass?L('当前补丁通过了测试，宿主打开闸门并导出。', 'The current patch passes. The host opens the gate and exports it.'):L('Agent 修改代码后，旧结果失效，宿主重新执行测试。', 'Editing the code invalidates the earlier result. The host runs the test again.')
}
svg.setAttribute('viewBox','0 0 '+W+' '+H)
svg.innerHTML=a
q('.phase').style.color=c
for(const [key,v] of [['.phase',phase],['.caption',cap],['.pause',run?L('暂停', 'Pause'):t>=14?L('重播', 'Replay'):L('播放', 'Play')]])if(q(key).textContent!==v)q(key).textContent=v
slider.value=t
}

let visible=false, frameId
function play(){
  cancelAnimationFrame(frameId)
  draw()
  last=performance.now()
  if(run && visible) frameId=requestAnimationFrame(frame)
}
function frame(now){
  if(now-last>=32){
    t=Math.min(14,t+Math.min(.1,(now-last)/1000))
    last=now
    if(t>=14)run=false
    draw()
  }
  if(run && visible) frameId=requestAnimationFrame(frame)
}
q('.pause').onclick=()=>{if(t>=14)t=0;run=!run;play()}
q('.again').onclick=()=>{t=0;run=true;play()}
slider.oninput=()=>{t=+slider.value;run=false;play()}
const choice=q('select')
if(choice)choice.onchange=()=>{minutes=+choice.value;t=7;run=true;play()}
new ResizeObserver(draw).observe(svg)
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.45
  play()
},{threshold:[0,.45]}).observe(svg)
play()
})
})()
