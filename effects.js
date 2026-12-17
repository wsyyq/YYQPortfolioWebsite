const markArt=[
 ['A','北辰',`<g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="32" cy="32" r="22" stroke-dasharray="29 5.56" transform="rotate(7 32 32)"/><path d="m12 12 40 40M12 52l40-40" stroke-width=".65"/></g><path d="M32 0 38 26 60 32 38 38 32 64 26 38 4 32 26 26Z"/><path fill="#05637b" d="M32 0V32L26 26ZM32 32H60L38 26ZM32 32V64L38 38ZM32 32H4L26 38Z"/><path d="m32 23 9 9-9 9-9-9Z" fill="#c8fff6"/>`],
 ['B','斜切 Z',`<path d="M4 17 13 9H61L49 21H18ZM3 55 45 20H59L29 44H61L49 55Z"/><path fill="#69ebff" d="M5 40 42 27 29 37Z"/>`],
 ['C','双峰',`<path d="M2 51 24 11 32 26 28 34 24 27 11 51ZM17 51 41 6 63 51H27l5-8h18L41 23 26 51Z"/><circle cx="15" cy="13" r="5" fill="#74f7ee"/>`],
 ['D','双翼 Y',`<path d="M2 8 23 16 32 30 41 16 62 8 39 35 32 60 25 35Z"/><path d="m3 23 15 6 6 12-14-8Zm58 0-15 6-6 12 14-8ZM32 6l5 8-5 10-5-10Z" fill="#6de6e9"/>`],
 ['E','轨道',`<g transform="rotate(-34 32 32)"><path d="M4 32C4 16 16 6 32 6S60 17 60 32L50 35C51 20 41 13 32 13S12 21 12 31ZM4 40 60 24V31L4 47ZM13 49 22 46Q39 55 50 39L60 36C57 59 28 66 13 49Z"/><circle cx="32" cy="32" r="6" fill="#60fff8"/></g>`],
 ['F','折纸鹤',`<path d="m1 30 15-8 8 6L14 8 36 26 63 9 47 35 26 53 18 29 15 26Z"/><path fill="#0486a1" d="m19 28 17-2-10 27zm17-2 11 9 16-26Z"/><path fill="#72f7e8" d="m32 50 15-13 14 4Z"/>`]
]
function localGet(k){try{return localStorage.getItem('yyq-'+k)}catch{return null}}
function localSet(k,v){try{localStorage.setItem('yyq-'+k,v)}catch{}}
function putMark(n){
 const mark=document.querySelector('#symbol')
 mark.innerHTML=logo(n)
 document.querySelectorAll('#variants button').forEach((btn,i)=>btn.setAttribute('aria-pressed',n===i))
}
function logo(n){return '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">'+markArt[n][2]+'</svg>'}
const choices=document.querySelector('#variants')
choices.innerHTML=markArt.map(([letter,name],i)=>`<button data-mark="${i}">${logo(i)}<span>${letter} · ${name}</span></button>`).join('')
choices.onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const n=+btn.dataset.mark
 putMark(n)
 localSet('mark',n)
 document.querySelector('#marks').close()
}
document.querySelector('#symbol').onclick=()=>document.querySelector('#marks').showModal()
const storedMark=Number(localGet('mark'))
putMark(markArt[storedMark]?storedMark:0)

// Quiet, short original cues. Audio starts only on user input.
let synth, lastTick=-1, enabled=localGet('sound')!=='off'
const soundControl=document.querySelector('#sound')
function setSound(){
 soundControl.setAttribute('aria-pressed',enabled)
 soundControl.setAttribute('aria-label',enabled?'关闭音效':'开启音效')
 soundControl.querySelector('i').innerHTML='<b></b><b></b><b></b><b></b><b></b>'
}
setSound()
function unlock(){
 if(!enabled||!window.AudioContext)return
 try{
   if(!synth)synth=new AudioContext()
   if(synth.state==='suspended')synth.resume().catch(()=>{})
 }catch{}
}
function cue(type='move'){
 if(!synth||!enabled)return
 const now=synth.currentTime
 if(type==='move'&&now-lastTick<.085)return
 lastTick=now
 const score={move:[880,1320],open:[523.25,784,1046.5],back:[740,493.88],confirm:[659,988,1318]}[type]
 score.forEach((hz,i)=>{
  const quick=type==='move'
  const start=now+i*(quick ? .014:.052)
  const vol=(quick ? .024:.052)/(i*.4+1)
  const osc=synth.createOscillator(),gain=synth.createGain()
  osc.frequency.setValueAtTime(hz*.985,start)
  osc.frequency.exponentialRampToValueAtTime(hz,start+.016)
  gain.gain.setValueAtTime(.00001,start)
  gain.gain.exponentialRampToValueAtTime(vol,start+.007)
  gain.gain.exponentialRampToValueAtTime(.00001,start+(quick ? .11:.42))
  osc.connect(gain).connect(synth.destination)
  osc.start(start);osc.stop(start+.45)
 })
}
soundControl.onclick=()=>{
 enabled=!enabled
 localSet('sound',enabled?'on':'off')
 setSound()
 if(enabled){unlock();cue('confirm')}
}
window.addEventListener('pointerdown',unlock)
window.addEventListener('keydown',unlock)
document.addEventListener('click',e=>{
 const ctrl=e.target.closest('button,a')
 if(!ctrl||ctrl===soundControl)return
 cue(ctrl.matches('[data-close],.return,.crumb a,.brand,.cityBack')?'back':ctrl.matches('#copy,[data-mark]')?'confirm':'open')
},true)

const noMotion=matchMedia('(prefers-reduced-motion: reduce)')
// One live panel: change its contents and height only at zero opacity.
const panelFades=new WeakMap()
function showPanel(el,markup,instant=false){
 const current=panelFades.get(el)
 if(instant||noMotion.matches||!el.animate||!el.firstElementChild||!el.getClientRects().length){
   current?.animation.cancel()
   panelFades.delete(el)
   el.inert=false
   el.innerHTML=markup
   return
 }
 if(current?.leaving){
   current.next=markup
   return
 }
 // A new selection during fade-in starts at the opacity already on screen.
 const opacity=current?Number(getComputedStyle(el).opacity):1
 current?.animation.cancel()
 const out=el.animate([{opacity},{opacity:0}],{
   duration:160*opacity,easing:'ease-in-out',fill:'both'
 })
 const state={animation:out,leaving:true,next:markup}
 panelFades.set(el,state)
 el.inert=true
 out.onfinish=()=>{
   if(!el.isConnected||panelFades.get(el)!==state)return
   el.innerHTML=state.next
   el.inert=false
   state.leaving=false
   state.animation=el.animate([{opacity:0},{opacity:1}],{
     duration:220,easing:'ease-out',fill:'backwards'
   })
   out.cancel()
   state.animation.onfinish=()=>{
     if(panelFades.get(el)===state)panelFades.delete(el)
   }
 }
}

// Whole-page navigation retains its own directional transition.
function morph(el,markup,reverse=false){
 if(noMotion.matches||!el.firstElementChild||!el.animate){el.innerHTML=markup;return}
 const old=el.cloneNode(true)
 const panel=el.querySelector('#spotlight,#preview')
 if(panel&&panelFades.has(panel))old.querySelector('#'+panel.id).style.opacity=getComputedStyle(panel).opacity
 old.removeAttribute('id')
 old.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'))
 old.inert=true
 old.setAttribute('aria-hidden','true')
 const r=el.getBoundingClientRect()
 Object.assign(old.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',zIndex:2,pointerEvents:'none',overflow:'hidden'})
 old.classList.add('leaving')
 document.body.append(old)
 const dx=reverse?-1:1
 const out=old.animate([{opacity:.88},{opacity:0,transform:'translateX('+(-dx*16)+'px) scale(.987)'}],{duration:190,easing:'ease-out',fill:'both'})
 out.onfinish=()=>old.remove()
 el.innerHTML=markup
 el.getAnimations().forEach(a=>a.cancel())
 el.animate([{opacity:0,transform:'translateX('+(dx*24)+'px)'},{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.18,.7,.19,1)',fill:'backwards'})
}

// Ornamental layers are outside the hit-test tree. No idle JS render loop.
const sky=document.createElement('div')
sky.className='starlight'
sky.setAttribute('aria-hidden','true')
sky.innerHTML='<i></i><i></i>'+Array.from({length:28},(_,n)=>
 `<b style="left:${(n*61+7)%100}%;top:${(n*n*9+11*n+13)%99}%;animation-delay:-${(n*.78).toFixed(2)}s;animation-duration:${6+n%7}s"></b>`).join('')
document.querySelector('.scene').append(sky)

// Keep a single stream alive across route changes. Sound effects are independent.
;(()=>{
 const el=id=>document.getElementById(id)
 const audio=el('bgm'),toggle=el('musicToggle'),panel=el('jukebox')
 const status=el('playState'),progress=el('progress')
 let on=localGet('music')!=='off'
 const tracks=[...el('tracks').querySelectorAll('[data-file]')]
 let current=tracks[0]
 audio.src=current.dataset.file
 audio.volume=.32
 const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function times(){
   const ready=Number.isFinite(audio.duration)
   progress.disabled=!ready
   if(ready)progress.max=audio.duration
   progress.value=audio.currentTime
   el('playTime').textContent=clock(audio.currentTime)+(ready?' / '+clock(audio.duration):'')
 }
 function update(message){
   toggle.setAttribute('aria-checked',on)
   toggle.textContent=on?'音乐 · 开':'音乐 · 关'
   el('music').classList.toggle('muted',!on)
   status.textContent=on?message:'已关闭'
 }
 async function start(){
   if(!on||!audio.paused)return
   update('正在载入…')
   try{await audio.play()}
   catch(e){
     if(e.name==='AbortError')return
     update(e.name==='NotAllowedError'?'点击曲目开始播放':'无法播放，请重试或换用支持 OGG 的浏览器')
   }
 }
 function set(value){
   on=value
   localSet('music',on?'on':'off')
   if(on)start()
   else{audio.pause();update('')}
 }
 audio.onplaying=()=>update('正在播放 · 单曲循环')
 audio.onerror=()=>update('音频不可用，请点击曲目重试')
 audio.onloadedmetadata=times
 audio.ontimeupdate=()=>{if(panel.open)times()}
 progress.oninput=()=>{audio.currentTime=Number(progress.value)}
 toggle.onclick=()=>set(!on)
 for(const track of tracks)track.onclick=()=>{
   if(current!==track||audio.error){
     current.setAttribute('aria-pressed','false')
     current=track
     current.setAttribute('aria-pressed','true')
     audio.src=current.dataset.file
     audio.load()
     times()
   }else if(!audio.paused)audio.currentTime=0
   set(true)
 }
 el('music').onclick=()=>{times();panel.showModal();start()}
 function unlockMusic(e){
   if(e.type==='keydown'&&(e.repeat||e.ctrlKey||e.metaKey||e.altKey))return
   if(panel.open||!on||audio.error)return
   start()
 }
 for(const event of ['click','keydown'])document.addEventListener(event,unlockMusic,true)
 update('待播放')
 start()
})()
