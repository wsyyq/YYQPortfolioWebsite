'use strict'
const $=id=>document.getElementById(id),num=n=>String(n).padStart(2,'0')
$('classic').hash=location.hash
const draw=createField($('scene')), motion=matchMedia('(prefers-reduced-motion: reduce)')
const state={phase:'gate',ready:false,zoom:0,pos:0,progress:0,form:0,focus:0,reduce:motion.matches}
motion.onchange=()=>state.reduce=motion.matches
let selected=-1,items=[],current=0,busy=false
const done=new Set()
// History navigation can revive a frozen run, including an unfinished animation.
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const sound=createSound(),cards=[]
// Audio is optional. A blocked context must not lock navigation.
const cue=sound.cue
sound.cue=(...args)=>{
 try{cue(...args)}catch(err){console.warn('Audio unavailable',err);sound.cue=()=>{}}
}
const paths={
 audio:'M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4',
 contact:'M2 5h20v14H2z M2 6l10 8 10-8',
 guide:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M9 9a3 3 0 1 1 5 2l-2 2v1m0 2v1',
 back:'M21 12H3m8-8-8 8 8 8',start:'M12 2v20m-8-8 8 8 8-8',
 fast:'M3 5l9 7-9 7z M12 5l9 7-9 7z',close:'M4 4l16 16M4 20 20 4',
 prev:'M16 5l-8 7 8 7',next:'M8 5l8 7-8 7',more:'M4 12h16M12 4v16',
 play:'M6 4l13 8-13 8z',pause:'M8 4v16M16 4v16',enter:'M4 20 20 4M6 4h14v14',
 collect:'M3 13l6 6L21 5',again:'M4 5v6h6M4 11a8 8 0 1 1 1 6'
}
const glyph=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
function icon(id,name,kind=id){
 const el=$(id)
 el.innerHTML=glyph(kind);el.setAttribute('aria-label',name);el.title=name
}
for(const args of [['audio','声音设置'],['contact','联系我'],['guide','操作说明'],['back','返回'],['start','进入档案'],['fast','快进至总结'],['closeup','取消聚焦','close'],['closePanel','关闭','close'],['prev','上一条'],['next','下一条'],['play','自动穿行'],['collect','归档并回溯'],['finish','归档并回溯','collect'],['again','返回线索场']])icon(...args)
$('brand').title='回到入口'
document.querySelectorAll('.heading,.sheet>h2,.signature').forEach(e=>e.classList.add('wire'))
const labels=['华师 · 温影','腾讯 · 炎魂 · 网易','10 项游戏作品','战斗 · 关卡 · 系统','端游与手游 · 11 类','珠海 · 历史教学']
const questions=['我学过哪些专业？','我参与过哪些游戏的开发？','我亲手做过哪些游戏？','我如何让设计落地？','我常玩哪些类型的游戏？','我在中学教过什么课？']

sections.forEach((s,i)=>{
 const c=document.createElement('button')
 c.className='clue'
 c.innerHTML='<span class="mark">'+num(i+1)+'.</span><strong>待揭示</strong><i aria-hidden="true"></i><small></small><em>'+glyph('enter')+'</em>'
 c.onclick=()=>{if(!busy)selected===i?enter():focusCard(i)}
 $('clues').append(c);cards.push(c)
})
function layout(){
 const mobile=innerWidth<700,focus=selected>=0
 $('board').classList.toggle('focusing',focus)
 $('closeup').hidden=!focus
 let k=0
 cards.forEach((c,i)=>{
   const known=done.has(sections[i].id),on=i===selected
   const coords=mobile?[[24,24],[76,24],[22,39],[78,39],[24,76],[76,76]]:[[24,28],[76,28],[17,50],[83,50],[24,72],[76,72]]
   const sides=mobile?[[18,24],[50,24],[82,24],[30,76],[70,76]]:[[19,27],[81,36],[16,50],[81,66],[19,73]]
   const [x,y]=focus?on?[50,50]:sides[k++]:coords[i]
   c.style.setProperty('--x',x+'%');c.style.setProperty('--y',y+'%')
   c.classList.toggle('chosen',on);c.classList.toggle('done',known)
   const title=known||on?sections[i].title:'待揭示'
   c.setAttribute('aria-pressed',on);c.title=on?'进入'+title:num(i+1)+'. '+title
   c.querySelector('strong').textContent=title
   c.querySelector('i').textContent=known?'✓':''
   c.querySelector('small').textContent=on?(known?sections[i].brief:questions[i]):known?labels[i]:''
 })
}
state.points=()=>cards.filter(c=>!c.classList.contains('chosen')).map(c=>{
 const box=c.getBoundingClientRect(),side=box.left+box.width/2<innerWidth/2?-1:1
 return {x:side<0?box.right:box.left,y:box.top+box.height/2,side,hot:c.matches(':hover,:focus-visible'),done:c.classList.contains('done')}
})
function focusCard(i){
 const letters=[selected,i].filter(n=>n>=0&&!done.has(sections[n].id)).map(n=>cards[n].querySelector('strong'))
 draw.morph(letters,'switch',state.reduce)
 selected=i;layout()
 sound.cue(i<0?'return':'focus',i%2?.52:-.52)
}
function show(name){
 state.phase=document.body.dataset.phase=name
 document.querySelectorAll('main section').forEach(s=>s.hidden=s.id!==name)
 $('meter').hidden=$('back').hidden=name==='gate';$('folio').hidden=name!=='gate'
 $('percent').textContent=Math.round(done.size/sections.length*100)+'%'
 $('pips').innerHTML=sections.map(s=>'<i class="'+(done.has(s.id)?'on':'')+'"></i>').join('')
 $('seal').disabled=name!=='board'||done.size!==sections.length
 $('seal').title=$('seal').disabled?'':'查看个人总结'
 $('seal').setAttribute('aria-label',$('seal').disabled?'线索':'线索，查看个人总结')
 $('hint').textContent=''
 if(name==='board')layout()
}
const ease=x=>x*x*(3-2*x)
// Nonzero launch speed, strictly increasing velocity right up to the cut.
const accelerate=k=>.1*k+.9*k**2.6
function animate(ms,step,curve=ease){
 return new Promise(resolve=>{
   const start=performance.now()
   function tick(t){
     const k=Math.min(1,Math.max(0,(t-start)/(state.reduce?80:ms)))
     step(curve(k))
     if(k<1)requestAnimationFrame(tick);else resolve()
   }
   requestAnimationFrame(tick)
 })
}
function fade(el,k){
 el.style.opacity=k
 el.style.clipPath=k>=1?'none':'inset('+((1-k)*50)+'% 0)'
}
async function begin(){
 if(busy||!state.ready)return
 done.clear()
 busy=true;sound.cue('dive');syncSound()
 draw.morph(document.querySelectorAll('h1 span,.signature'),'sink',state.reduce)
 selected=-1;state.focus=0
 await animate(1380,k=>{
   state.form=ease(clamp((k-.35)/.65))
   state.pull=state.reduce?0:Math.sin(Math.PI*k)**2
   state.zoom=state.reduce?0:3.4*state.pull**2
   $('gate').style.opacity=clamp(1-2*k)
 })
 state.zoom=state.pull=0
 show('board');await animate(300,k=>fade($('board'),k))
 busy=false
}
$('signature').onclick=$('start').onclick=$('eye').onclick=begin
$('closeup').onclick=()=>{if(!busy)focusCard(-1)}
// A single timeline owns the board, its canvas strands and the title handoff.
async function openReward(first){
 if(done.size!==sections.length||state.phase!=='board')return
 busy=true
 const board=$('board'),seal=$('seal'),title=$('resolution')
 board.inert=true
 if(first&&!state.reduce){
   // Let the last archived label settle before reading all six glyphs.
   await animate(360,()=>{})
   state.merge=draw.gather(cards,seal)
   await animate(1260,k=>{
     state.merge.k=k
     $('scene').style.opacity=1-clamp((k-.91)/.09)
     board.style.opacity=1-clamp(k*4)
   })
   const [word,caption]=title.children
   const bounds=seal.getBoundingClientRect()
   const dx=bounds.left+bounds.width/2-innerWidth/2
   const dy=bounds.top+bounds.height/2-innerHeight/2
   const scale=parseFloat(getComputedStyle(seal).fontSize)/parseFloat(getComputedStyle(word).fontSize)
   title.hidden=false
   $('meter').style.opacity=0
   await animate(1440,k=>{
     const move=ease(clamp(k/.62)),blur=ease(clamp((k-.27)/.36))
     word.style.transform='translate('+dx*(1-move)+'px,'+dy*(1-move)+'px) scale('+(scale+(1.25-scale)*move)+')'
     word.style.filter='blur('+blur*19+'px)'
     word.style.opacity=1-blur
     const reveal=ease(clamp((k-.48)/.32))
     caption.style.opacity=reveal
     caption.style.filter='blur('+(1-reveal)*14+'px)'
     caption.style.letterSpacing=(.38-.25*reveal)+'em'
   })
   await animate(400,k=>{title.style.opacity=1-k})
   title.hidden=true;title.style.opacity=''
   $('meter').style.opacity=''
   state.merge=null
 }
 show('reward')
 board.inert=false;board.style.opacity=''
 $('reward').firstElementChild.scrollTop=0
 await animate(460,k=>{state.form=1+k*2;if(first)$('scene').style.opacity=clamp((k-.38)/.45);fade($('reward'),clamp((k-.45)/.55))})
 $('scene').style.opacity=''
 busy=false
 $('again').focus({preventScroll:true})
}
$('seal').onclick=()=>{if(!busy)openReward(false)}
$('again').onclick=()=>back()
Promise.all([document.fonts.ready,new Promise(r=>setTimeout(r,680))]).then(()=>{
 state.ready=true;$('signature').disabled=$('start').disabled=$('eye').disabled=false
})

let target=0,auto=false,drag=null,moved=false,drive=null
const clamp=(n,max=1)=>Math.max(0,Math.min(max,n))
function play(on){
 auto=on;icon('play',auto?'暂停':'自动穿行',auto?'pause':'play')
 $('play').setAttribute('aria-pressed',auto)
}
function prepare(){
 const s=sections[selected]
 items=s.items===works?[0,3,1,2,4,5,6,7,8,9].map(i=>works[i]):s.items
 $('chapter').textContent=num(selected+1)+' / '+s.en.toUpperCase();$('sectionName').textContent=s.title
 $('layers').replaceChildren();$('stations').replaceChildren()
 $('scrub').max=items.length
 items.forEach((item,i)=>{
   const node=document.createElement('button'),station=document.createElement('button')
   node.className='record'
   const meta=(selected===2&&i>3?'补充记录 · ':'')+item.meta
   node.innerHTML='<span class="meta">'+meta+'</span><strong>'+item.title+'</strong><article>'+item.role+'<p>'+item.brief+'</p>'+glyph('more')+'</article>'
   node.onclick=e=>{if(!busy&&(!moved||!e.detail))i===current?details(item):travel(i)}
   station.style.left=i/items.length*100+'%';station.title=item.title;station.setAttribute('aria-label',item.title);station.onclick=()=>travel(i)
   $('layers').append(node);$('stations').append(station)
 })
 current=-1;target=0;drive=drag=null;moved=false;play(false)
}
function project(pos){
 state.pos=pos;state.progress=clamp(pos/items.length)
 const nearest=clamp(Math.round(pos),items.length-1)
 if(nearest!==current){
   if(current>=0&&!busy)sound.cue('tick',nearest%2?.44:-.44)
   current=nearest
   Array.from($('stations').children).forEach((el,i)=>el.setAttribute('aria-current',i===current))
   $('order').textContent=num(current+1)+' / '+num(items.length)
   icon('next',current===items.length-1?'线索总结':'下一条')
 }
 $('prev').disabled=pos<.001
 $('scrub').value=clamp(pos,items.length)
 $('control').style.setProperty('--progress',clamp(pos/items.length)*100+'%')
 Array.from($('layers').children).forEach((node,i)=>{
   const z=i===items.length-1&&pos>i?(i-pos)*.32:i-pos,on=i===nearest,near=Math.abs(z)
   node.classList.toggle('active',on);node.tabIndex=on?0:-1
   node.hidden=z<-.84||z>2.35
   if(node.hidden)return
   const d=ease(clamp((near-.12)/.7)),scale=z>0?1-.54*d-.19*clamp(z-1):1+.25*d
   const y=z>0?.491-.222*d-.08*clamp(z-1):.491+.385*d
   const opacity=z>0?1-.39*d-.61*clamp((z-1)/1.34):1-ease(clamp((near-.32)/.46))
   node.style.transform='translateY('+y*innerHeight+'px) scale('+scale+')'
   node.style.opacity=opacity;node.style.zIndex=items.length-i
   node.style.pointerEvents=opacity>.22?'auto':'none'
   node.style.setProperty('--reveal',1-ease(clamp((near-.31)/.24)))
 })
}
function stop(){
 if(auto)play(false)
 drive=null;target=state.pos
}
async function enter(){
 busy=true;prepare();sound.cue('dive')
 draw.morph([cards[selected].querySelector('strong')],'burst',state.reduce)
 await animate(900,k=>{
   state.form=1+k;state.pos=-1.86+k
   fade($('board'),Math.max(0,1-k*2.1))
 })
 show('flight');project(-.86)
 await animate(440,k=>{project(-.86*(1-k));fade($('flight'),k)})
 busy=false;play(!state.reduce)
}
function travel(to,fast=false){
 if(busy||state.phase!=='flight')return
 stop();drag=null;to=clamp(to,items.length)
 const dist=Math.abs(to-state.pos)
 drive={start:performance.now(),from:state.pos,to,ms:state.reduce?75:fast?430+dist*62:320+dist*55}
}
function advance(t,dt){
 if(busy||state.phase!=='flight'||$('panel').open||drag)return
 if(drive){
   const k=clamp((t-drive.start)/drive.ms)
   target=k===1?drive.to:drive.from+(drive.to-drive.from)*ease(k)
   project(target)
   if(k===1)drive=null
 }else if(auto){
   target=clamp(state.pos+dt/(Math.abs(state.pos-Math.round(state.pos))<.27?7100:2200),items.length)
   project(target)
 }else if(target!==state.pos){
   const gap=target-state.pos
   project(Math.abs(gap)<.0006||state.reduce?target:state.pos+gap*(1-Math.exp(-dt/78)))
 }
 if(state.pos>=items.length&&!drive)summary()
}
$('play').onclick=()=>{if(!busy){stopDrive();play(!auto)}}
function stopDrive(){drive=null;target=state.pos}
$('prev').onclick=()=>travel(Math.ceil(state.pos-.001)-1)
$('next').onclick=()=>travel(Math.floor(state.pos+.001)+1)
$('fast').onclick=()=>travel(items.length,true)
$('scrub').onpointerdown=stop
$('scrub').oninput=e=>{if(!busy){stop();target=+e.target.value}}
$('flight').addEventListener('wheel',e=>{
 if(busy||$('panel').open||e.ctrlKey||drag)return
 e.preventDefault()
 if(auto||drive)stop()
 const delta=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX
 target=clamp(target+delta*(e.deltaMode===1?18:e.deltaMode===2?480:1)/460,items.length)
},{passive:false})
$('layers').onpointerdown=e=>{
 if(busy||!e.isPrimary)return
 stop();moved=false
 drag={x:e.clientX,y:e.clientY,start:state.pos,id:e.pointerId}
}
$('layers').onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||busy)return
 const dx=drag.x-e.clientX,dy=drag.y-e.clientY
 if(Math.max(Math.abs(dx),Math.abs(dy))<6&&!moved)return
 if(!moved)$('layers').setPointerCapture(e.pointerId)
 moved=true
 target=clamp(drag.start+(Math.abs(dy)>Math.abs(dx)?dy:dx)/Math.min(365,innerHeight*.42),items.length)
 project(target)
}
function release(e){if(drag&&drag.id===e.pointerId)drag=null}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
addEventListener('resize',()=>{layout();if(state.phase==='flight')project(state.pos)})
async function summary(){
 if(busy)return
 busy=true;stop();sound.cue('found')
 await animate(460,k=>{state.form=2+k;fade($('flight'),1-k)})
 const s=sections[selected]
 $('summary').querySelector('h2').textContent=s.title
 $('summary').querySelector('p').textContent=s.brief
 $('conclusion').replaceChildren(...items.map((it,i)=>{
   let b=document.createElement('button');b.className='row'
   b.innerHTML='<span>'+num(i+1)+'</span>'+it.title+'<b>＋</b>'
   b.onclick=()=>details(it);return b
 }))
 show('summary');$('summary').firstElementChild.scrollTop=0;busy=false
}

async function rewind(collect){
 if(busy)return
 busy=true;stop();drag=null
 const from=state.pos,origin=state.phase,id=sections[selected].id,newRecord=collect&&!done.has(id)
 sound.cue('return')
 if(origin==='summary'){
   await animate(185,k=>{state.form=3-k;fade($('summary'),1-k)})
   show('flight');fade($('flight'),1);fade($('summary'),1)
 }
 $('control').hidden=$('fast').hidden=true
 await animate(490+from*18,k=>{
   project(from-(from+.94)*k)
   state.form=2-clamp((k-.35)/.65)
   fade($('flight'),clamp((1-k)*2))
 },accelerate)
 $('control').hidden=$('fast').hidden=false
 if(newRecord)done.add(id)
 state.pos=state.progress=0;selected=-1;state.focus=0;show('board')
 await animate(130,k=>fade($('board'),k))
 if(newRecord){
   sound.cue('found')
   if(done.size===sections.length)return openReward(true)
 }
 busy=false
}
$('collect').onclick=$('finish').onclick=()=>rewind(true)
async function back(){
 if(busy)return
 if(state.phase==='summary'||state.phase==='flight')return rewind(state.phase==='summary')
 if(state.phase==='reward'){
   busy=true;await animate(350,k=>{state.form=3-2*k;fade($('reward'),1-k)})
   show('board');busy=false;$('seal').focus({preventScroll:true});return
 }
 if(selected!==-1)return focusCard(-1)
 if(state.phase==='gate')return
 busy=true;await animate(470,k=>{state.form=1-k;fade($('board'),1-k)})
 show('gate');fade($('gate'),1);busy=false
}
$('back').onclick=back
$('brand').onclick=async()=>{
 if(busy)return
 if(['summary','flight','reward'].includes(state.phase))await back()
 selected=-1;back()
}
addEventListener('keydown',e=>{
 if($('panel').open||busy||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape')back()
 if(state.phase==='flight'&&e.target!==$('scrub')){
   if(['ArrowRight','ArrowDown'].includes(e.key))$('next').click()
   if(['ArrowLeft','ArrowUp'].includes(e.key))$('prev').click()
   if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('play').click()}
 }
 if(e.key==='Enter'&&!e.target.closest('button,a,input')){
   if(state.phase==='gate')begin()
   else if(state.phase==='board')selected<0?focusCard(0):enter()
   else if(state.phase==='flight')details(items[current])
   else if(state.phase==='summary')rewind(true)
 }
})
function panel(title,html){
 if(busy)return
 if(state.phase==='flight')stop()
 sound.cue('open')
 $('caption').textContent=title;$('body').innerHTML=html
 if(!$('panel').open)$('panel').showModal()
 $('panel').scrollTop=0
}
$('closePanel').onclick=()=>$('panel').close()
$('panel').onclick=e=>{
 if(e.target!==$('panel'))return
 let r=$('panel').getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('panel').close()
}
function details(it){
 const li=xs=>'<ul>'+xs.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
 let html='<div class="micro">'+it.meta+'　/　'+it.role+'</div><h2>'+(it.company||it.title)+'</h2><p>'+it.tags.join('　·　')+'</p><br>'
 if(it.entries)html+=li(it.entries)
 else{
   html+='<p>'+it.brief+'</p>'
   if(it.page){
     const url=window.plates?.[it.page]||'../art/'+it.page+'.webp'
     const [x,y,w,h]=it.crop
     html+='<div style="position:relative;aspect-ratio:2.6;overflow:hidden;margin-top:16px"><img alt="'+it.title+'" src="'+url+'" style="position:absolute;margin:0;width:'+50000/w+'%;left:'+(-100*x/w)+'%;top:'+((1-h/w*2.6)*50-y/w*260)+'%"></div><details><summary>作品原页　↗</summary><img alt="作品集原页" src="'+url+'"></details>'
   }
   if(it.levels)html+=li(it.levels)
   for(let [title,desc] of it.list)html+='<h3>'+title+'</h3><p>'+desc+'</p>'
   if(it.related)html+='<h3>关联作品</h3>'+it.related.map(i=>'<button class="row" data-art="'+i+'">'+works[i].title+'　↗</button>').join('')
 }
 panel('档案详情　/　'+it.en,html)
 $('body').querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>details(works[b.dataset.art]))
}
$('resume').innerHTML=sections.map((s,i)=>'<div class="row"><span>'+s.title+'</span>'+[
 '华南师范大学 · 历史学 2027 届 / 上海大学温哥华电影学院 · 游戏设计',
 '腾讯《Raid》AI NPC 与进攻型 AI 设计 · 炎魂《忍者必须死 3》 · 网易《萤火突击》',
 '《赛博蛹生》《灵单猎人》《喵力全开》等 10 项',
 'Unreal Engine 蓝图、Unity C#、状态机与行为树',
 '端游与手游共 11 类，含 JRPG、策略与互动叙事',
 '珠海市实验中学 · 高一历史实习教师'
][i]+'</div>').join('')
$('contact').onclick=()=>panel('CONTACT　/　联系我','<h2>杨远秋</h2><p>游戏策划 · 寻找工作机会</p><p>战斗 AI、关卡设计、系统原型</p><br>'+document.querySelector('#reward a').outerHTML)

$('guide').onclick=()=>panel('01 — 03','<h2>回溯档案</h2><h3>01　选择线索</h3><p>点击「待揭示」重组标题，再点一次进入。也可以直接换选别的标题。</p><h3>02　穿行</h3><p>镜头自动前行。滚动、拖动或点击暂停，即可自由停留。点击标题看详情。用底部时间线定位，或用右上角双箭头快进。</p><h3>03　归档</h3><p>在总结页点勾或返回，沿原路收集线索。中途退出不计入进度。集齐后自动展开个人总结。返回线索场，点击顶部「线索」即可重看。</p>')
function syncSound(){
 $('audio').classList.toggle('active',sound.settings.music&&sound.active)
 for(const [id,name] of [['bg','music'],['fx','fx']]){
   if(!$(id))continue
   const on=sound.settings[name]
   $(id).setAttribute('aria-pressed',on)
   $(id).querySelector('b').textContent=on?'ON':'OFF'
 }
}
$('audio').onclick=()=>{
 if(busy)return
 panel('SOUND','<h2>Far Field</h2><p>远场　 /　 生成式环境音乐</p><button id="bg" class="row">音乐<b></b></button><button id="fx" class="row">交互音效<b></b></button>')
 $('bg').onclick=()=>{sound.toggle('music');syncSound()}
 $('fx').onclick=()=>{sound.toggle('fx');syncSound()}
 syncSound()
}
document.addEventListener('pointerover',e=>{
 if(sound.active&&e.pointerType==='mouse'&&e.target.closest('button')&&!busy&&e.target.closest('button')!==e.relatedTarget?.closest?.('button'))sound.cue('tick',e.clientX/innerWidth- .5)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.phase==='flight')stop()})
document.addEventListener('deskPresence',event=>{if(!event.detail.active&&state.phase==='flight'&&!busy)stop()})
let last=0
function frame(t){
 if(!document.hidden&&t-last>=(state.reduce&&!busy&&!drive&&!auto&&target===state.pos?100:15)){
   const dt=Math.min(66,t-last);last=t
   advance(t,dt)
   const goal=selected>=0&&state.phase==='board'?1:0
   state.focus+=(goal-state.focus)*(1-Math.exp(-dt/125))
   draw(state,t)
 }
 requestAnimationFrame(frame)
}
show('gate');requestAnimationFrame(frame)
