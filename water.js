// The currents and pointer waves share viewport coordinates, never the map projection.
;(()=>{
 const gate=document.getElementById('gate'), shell=document.getElementById('shell')
 const canvas=document.getElementById('currents'), water=document.getElementById('ripples')
 const ctx=canvas.getContext('2d'), surface=water.getContext('2d')
 const {sin,cos,PI,exp}=Math, tau=PI*2
 let width,height,unit,ratio,entered=false,departure=0
 const launch=performance.now()
 const limit=(v,max=1)=>Math.max(0,Math.min(v,max))
 // Stable particle identities across rotations and window resizes.
 let seed=707
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const stars=Array.from({length:330},()=>[rand(),rand(),rand(),rand()])
 const strands=Array.from({length:39},(_,i)=>({
   phase:rand()*tau,drift:rand()*2-1,offset:(i-19)/19,rate:.045+rand()*.075,
   size:.32+rand()*1.05,bright:rand()>.78
 }))
 const glints=['#96fff2','#64ecff','#fff5bf']
 function glow(c,x,y,r,color){
   if(r<=0)return
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color)
   g.addColorStop(.24,color+'66')
   g.addColorStop(1,color+'00')
   c.fillStyle=g
   c.fillRect(x-r,y-r,2*r,2*r)
 }
 // Twisted sheets of light. The bundle narrows where it passes the drop.
 function stream(t,band,fade,inside){
   const n=inside?14:width<650?24:39,steps=inside?54:88
   const spread=inside ? .14:.19
   const colors=band===0?['#29ffbf','#74ffda','#54f9ff']:['#00b3ff','#43efff','#36d4bc']
   const points=[]
   const h=inside?(band ? .08:.87):.445
   for(let i=0;i<=steps;i++){
     const u=i/steps,z=u*2-1
     const bend=band?1:-1
     const core=inside
       ? .09*sin(4*z+t*.22+band*4)+.045*sin(7*z-t*.3)+z*.105
       : (.27*z+.072*sin(z*5.4+t*.51)*Math.abs(z)+.045*sin(7*z-t*.42)*z)*bend
     const depth=inside ? .58:.12+.98*Math.abs(z)
     points.push({x:u*width,y:height*h+core*unit,depth,twist:5*z+t*.44+band*3,
       span:unit*spread*depth*(.58+.39*cos(z*6-t*.41+band))})
   }
   ctx.globalCompositeOperation='lighter'
   for(let j=0;j<n;j++){
     const {phase,offset,rate,size,drift,bright}=strands[j]
     const p=(t*rate+phase/tau)%1
     const color=colors[j%3]
     const gradient=ctx.createLinearGradient(0,0,width,0)
     gradient.addColorStop(0,color+'30')
     gradient.addColorStop(limit(p-.22),color+'48')
     gradient.addColorStop(p,'#d5fff6')
     gradient.addColorStop(limit(p+.11),color+'22')
     gradient.addColorStop(1,color+'70')
     const line=new Path2D()
     const sx=p*width
     let sy,previousY
     for(let k=0;k<=steps;k++){
       const a=points[k]
       const shift=a.span*(sin(a.twist+offset*2.4)+.26*offset+.26*drift)
       const y=a.y+shift+unit*a.depth*(.033*sin(1.7*a.twist+phase+t*.24)+.023*offset)
       if(!k)line.moveTo(a.x,y)
       else line.lineTo(a.x,y)
       if(k===Math.ceil(p*steps)){
         sy=k?previousY+(y-previousY)*(p*steps-k+1):y
       }
       previousY=y
     }
     const power=fade*(band ? .57:1)
     if(j%4===0){
       ctx.strokeStyle=color
       ctx.globalAlpha=power*.027
       ctx.lineWidth=unit*(.016+.02*size)
       ctx.stroke(line)
     }
     ctx.strokeStyle=gradient
     ctx.globalAlpha=power*(bright ? .74:.32)
     ctx.lineWidth=bright?size*1.6:size*.78
     ctx.stroke(line)
     if(!inside||bright){
       ctx.globalAlpha=power*(bright ? .96:.53)
       glow(ctx,sx,sy,bright?10:4,color)
       ctx.fillStyle='#ebffff'
       ctx.beginPath()
       ctx.arc(sx,sy,bright?1.5:.72,0,tau)
       ctx.fill()
     }
   }
 }
 function pool(t,opacity){
   ctx.save()
   ctx.translate(width*.5,height*.445)
   ctx.scale(1,.17)
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=.65*opacity
   glow(ctx,0,0,unit*.23,'#00ffd0')
   for(let j=0;j<12;j++){
     const d=(t*.18+j/12)%1
     const r=unit*(.016+.30*d)
     const angle=t*.31+j*3
     ctx.lineWidth=(j%3?1.2:3.8)*(1-d)+.6
     ctx.strokeStyle=j%3?'#46ffc8':'#edffff'
     ctx.globalAlpha=opacity*.64*(1-d)**2
     ctx.beginPath()
     ctx.ellipse(0,0,r,r*.92,0,angle,angle+PI*1.86)
     ctx.stroke()
   }
   ctx.restore()
 }
 function paint(now){
   if(!ctx)return
   const t=noMotion.matches?2.3:Math.max(0,now-launch)/1000
   const fade=entered?(noMotion.matches?0:1-limit((now-departure)/950)):1
   ctx.clearRect(0,0,width,height)
   ctx.globalCompositeOperation='lighter'
   if(fade>0){
     const arrival=1-(1-limit(t/1.45))**3
     ctx.globalAlpha=.26*fade
     glow(ctx,width*.5,height*.39,unit*.47,'#00ac91')
     ctx.globalAlpha=.17*fade
     glow(ctx,width*.16,height*.74,unit*.49,'#008ebf')
     glow(ctx,width*.89,height*.18,unit*.43,'#02b992')
     stream(t,1,fade*arrival,false)
     stream(t,0,fade*arrival,false)
     pool(t,fade*arrival)
   }
   if(fade<1){
     stream(t*.69,0,(1-fade)*.43,true)
     stream(t*.69,1,(1-fade)*.45,true)
   }
   const count=width<660?155:stars.length
   for(let i=0;i<count;i++){
     const [u,v,m,k]=stars[i]
     const x=width*u+sin(t*.41+v*18)*22
     const y=height*((2+v-(t*(.004+.017*k))%1)%1)
     const a=(.54+.45*sin(m*46+t*(1+k)))*(.15+.82*k)*(.36+.64*fade)
     ctx.globalAlpha=a
     const size=.28+1.35*m*m
     if(i%6===0)glow(ctx,x,y,size*6,glints[i%5===0?2:0])
     ctx.fillStyle=glints[i%3]
     ctx.beginPath()
     ctx.arc(x,y,size,0,tau)
     ctx.fill()
   }
   ctx.globalAlpha=1
 }

 // Concentric pressure fronts with a shaded trough, bright rim and broken reflections.
 // A modal is in the top layer, above the normal fixed canvas.
 const topLayer=new MutationObserver(()=>{
   const modal=document.querySelector('dialog[open]')
   const target=modal||document.body
   if(water.parentNode!==target)target.append(water)
 })
 document.querySelectorAll('dialog').forEach(dialog=>
   topLayer.observe(dialog,{attributes:true,attributeFilter:['open']}))
 const waves=[]
 let lastMove=0,lastX=0,lastY=0,waveFrame=0
 function disturb(x,y,press){
   if(noMotion.matches||!surface)return
   const time=performance.now()
   if(!press){
     if(time-lastMove<66||Math.hypot(x-lastX,y-lastY)<11)return
     lastMove=time;lastX=x;lastY=y
   }
   waves.push({x,y,press,time,life:press?1450:790,reach:press?Math.min(250,unit*.32):52})
   if(waves.length>22)waves.shift()
   if(!waveFrame)waveFrame=requestAnimationFrame(ripple)
 }
 function ripple(now){
   waveFrame=0
   surface.clearRect(0,0,width,height)
   if(noMotion.matches){waves.length=0;return}
   for(let i=waves.length-1;i>=0;i--){
     const {x,y,time,life,press,reach}=waves[i]
     const u=limit((now-time)/life)
     if(u>=1){waves.splice(i,1);continue}
     const power=(press ? .94:.47)*(1-u)**1.55
     surface.globalAlpha=power*.43
     glow(surface,x,y,press?65:18,'#6bfdeb')
     for(let j=0;j<(press?4:2);j++){
       const v=u-j*(press ? .096:.14)
       if(v<=0)continue
       const r=3+reach*(1-(1-v)**2)
       const w=press?7:3
       const light=surface.createRadialGradient(x,y,Math.max(0,r-w*2),x,y,r+w)
       light.addColorStop(0,'#43ffe400')
       light.addColorStop(.33,'#001b3688')
       light.addColorStop(.54,'#21becc54')
       light.addColorStop(.65,'#cbfffac9')
       light.addColorStop(.73,'#07899666')
       light.addColorStop(1,'#6bffea00')
       surface.globalAlpha=power*(1-.16*j)
       surface.fillStyle=light
       surface.fillRect(x-r-w,y-r-w,2*(r+w),2*(r+w))
       surface.strokeStyle='#deffff'
       surface.lineWidth=press?1.45:.8
       surface.beginPath()
       const angle=3.6+.25*sin(time+j+u*6)
       surface.arc(x,y,r,angle,angle+.83)
       surface.stroke()
       surface.beginPath()
       surface.arc(x,y,r,angle+PI,angle+PI+.64)
       surface.stroke()
     }
   }
   surface.globalAlpha=1
   if(waves.length)waveFrame=requestAnimationFrame(ripple)
 }
 window.addEventListener('pointermove',e=>{
   if(e.pointerType!=='touch')disturb(e.clientX,e.clientY,false)
 },{passive:true})
 window.addEventListener('pointerdown',e=>{
   if(e.isPrimary&&e.button===0)disturb(e.clientX,e.clientY,true)
 },{passive:true})

 let frame=0,lastFrame=-Infinity
 function animate(time){
   frame=0
   const idle=entered&&time-departure>1000
   if(time-lastFrame>=(idle?50:30)||noMotion.matches){
     paint(time)
     lastFrame=time
   }
   if(!document.hidden&&!noMotion.matches)frame=requestAnimationFrame(animate)
 }
 function resume(){
   cancelAnimationFrame(frame)
   lastFrame=-Infinity
   if(!document.hidden)animate(performance.now())
 }
 function resize(){
   width=innerWidth;height=innerHeight
   unit=Math.min(height,width*1.18)
   ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(3000000/(width*height)))
   for(const layer of [canvas,water]){
     layer.width=Math.round(width*ratio)
     layer.height=Math.round(height*ratio)
     layer.getContext('2d')?.setTransform(ratio,0,0,ratio,0,0)
   }
   resume()
 }
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',resume)
 noMotion.addEventListener('change',resume)

 // Decode first-screen assets only. Audio never blocks entry.
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 async function prepare(){
   const atlas=new Image()
   const url=document.documentElement.style.getPropertyValue('--base-map')
   atlas.src=url.slice(5,-2)
   const assets=[...shell.querySelectorAll('img'),atlas].map(img=>img.decode?.())
   assets.push(document.fonts?.ready)
   await Promise.all([
     Promise.allSettled(assets),
     delay(noMotion.matches?0:1650)
   ])
   document.getElementById('entryState').textContent='点击进入'
   gate.disabled=false
 }
 gate.onclick=e=>{
   if(entered||gate.disabled)return
   entered=true
   departure=performance.now()
   if(!e.detail)disturb(width/2,height*.445,true)
   document.body.classList.replace('waiting','arriving')
   document.dispatchEvent(new Event('enterPortfolio'))
   gate.disabled=true
   if(noMotion.matches)resume()
   function finish(){
     gate.remove()
     document.body.classList.remove('arriving')
     shell.inert=false
     if(['#contact','#profile'].includes(location.hash))document.getElementById('mail').showModal()
   }
   if(noMotion.matches)finish()
   else setTimeout(finish,780)
 }
 window.addEventListener('keydown',e=>{
   if(!entered&&!gate.disabled&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&
     ['Enter',' '].includes(e.key)){
     e.preventDefault()
     gate.click()
   }
 })
 prepare()
 resize()
})()
