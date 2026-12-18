function localGet(k){try{return localStorage.getItem('yyq-'+k)}catch{return null}}
function localSet(k,v){try{localStorage.setItem('yyq-'+k,v)}catch{}}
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
 cue(ctrl.matches('[data-close],.return,.crumb a,.brand,.cityBack')?'back':ctrl.matches('#copy')?'confirm':'open')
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
 const panel=el.querySelector('#preview')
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
