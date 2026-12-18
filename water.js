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
 // Sample the slope of intersecting travelling waves on a shared screen-space grid.
 // Compression of the projected cells concentrates light. Everything below the
 // surface uses the same interpolated offsets, including the projected land.
 const light=document.createElement('canvas'),lctx=light.getContext('2d')
 let pitch,cols,rows,dx,dy,ridge,lit
 function makeField(){
   pitch=Math.max(2.6,Math.sqrt(width*height/135000))
   cols=light.width=Math.ceil(width/pitch)+2
   rows=light.height=Math.ceil(height/pitch)+2
   dx=new Float32Array(cols*rows)
   dy=new Float32Array(cols*rows)
   ridge=new Float32Array(cols*rows)
   lit=lctx.createImageData(cols,rows)
 }
 let change=-Infinity,scrollPull=0,previousScroll=scrollY
 window.addEventListener('hashchange',()=>{change=performance.now()})
 window.addEventListener('scroll',()=>{
   scrollPull=Math.max(-1,Math.min(1,scrollPull+(scrollY-previousScroll)/210))
   previousScroll=scrollY
 },{passive:true})
 function field(t,now,fade){
   const surge=sin(PI*limit((now-change)/820))
   const lift=surge*.86+scrollPull*.56
   scrollPull*=.88
   const scale=Math.min(1,unit/750),size=.6+.4*scale
   ridge.fill(0)
   for(let j=0,n=0;j<rows;j++){
     const y=j*pitch/size
     const a=sin(y*.018+t*.77),b=cos(y*.03-t*.46)
     for(let i=0;i<cols;i++,n++){
       const x=i*pitch/size
       const swell=sin(x*.016+y*.019-1.3*t+a)
       const cross=cos(x*.026-y*.033+.98*t+swell*.83)
       const detail=sin(x*.045+y*.054-1.83*t+cross+b)
       const curl=cos(y*.074-x*.031+1.56*t+swell+a)
       dx[n]=size*(5.6*swell+3.2*cross+1.65*detail-.87*curl)
       dy[n]=size*(4.7*a+3.2*swell-3.1*cross+1.2*detail+1.45*curl+lift*(6*cross-14))
     }
   }
   // A moving pointer pulls the water along its tangent. No radial impulse.
   for(const p of trail){
     const age=limit((now-p.time)/550)
     const spread=(38+22*scale)*(1+age*.55), r=Math.ceil(1.7*spread/pitch)
     const volume=Math.min(16,Math.hypot(p.vx,p.vy))/spread*(1-age)**1.6
     const cx=p.x/pitch,cy=p.y/pitch
     for(let j=Math.max(0,Math.floor(cy)-r);j<Math.min(rows,cy+r);j++){
       for(let i=Math.max(0,Math.floor(cx)-r);i<Math.min(cols,cx+r);i++){
         const a=(i-cx)*pitch/spread,b=(j-cy)*pitch/spread
         const w=exp(-(a*a+b*b)*1.6)*volume
         const n=j*cols+i
         ridge[n]+=w
         dx[n]+=w*(.46*p.vx+22*a)
         dy[n]+=w*(.46*p.vy+22*b)
       }
     }
   }
   for(const wave of waves){
     const {x,y,radius,strength}=wave
     for(let j=0,n=0;j<rows;j++){
       const v=j*pitch-y
       for(let i=0;i<cols;i++,n++){
         const u=i*pitch-x
         const dist=Math.sqrt(u*u+v*v)||1,d=dist-radius
         if(d>58||d< -195)continue
         const slope=sin((d+18)*.075)*exp(-((d+32)**2)/6400)*strength*15/dist
         dx[n]+=u*slope
         dy[n]+=v*slope
       }
     }
   }
   const rgba=lit.data
   for(let n=0;n<dx.length-cols-1;n++){
     const xx=(dx[n+1]-dx[n])/pitch,xy=(dx[n+cols]-dx[n])/pitch
     const yx=(dy[n+1]-dy[n])/pitch,yy=(dy[n+cols]-dy[n])/pitch
     const area=Math.abs((1+1.82*xx)*(1+1.82*yy)-3.31*xy*yx)
     // Approximate an elongated sky reflection with two narrow specular lobes.
     const focus=1/(1+area*area*30)
     const crest=limit(ridge[n]),slopeX=dx[n]/size,slopeY=dy[n]/size
     const tilt=slopeX*.46-slopeY*.78+2.5*xy-1.6*yx
     const fine=sin(.55*slopeX+.34*slopeY+4*yy-t*.35)
     const shine=tilt+fine*1.8+1.4*xx
     const lobe=(shine-8.6)*(shine-8.6)
     const back=(shine+9.4)*(shine+9.4)
     // Break closed contours into glints facing the light. The wake stays luminous.
     const across=.73*slopeX+.52*slopeY+7*xy-4*xx
     const glint=.13+.87/(1+.19*across*across)
     const spec=(1/(1+lobe*1.45)+.45/(1+back*1.9))*glint
     const sheen=1/(1+.074*lobe)
     const pearl=limit(spec*(.55+.55*crest)+.31*sheen)
     rgba[n*4]=14+213*pearl
     rgba[n*4+1]=128+122*pearl
     rgba[n*4+2]=156+99*pearl
     rgba[n*4+3]=6+focus*23+sheen*12+spec*74+crest*(52+spec*86)
   }
   lctx.putImageData(lit,0,0)
   ctx.globalAlpha=.74-.44*fade
   ctx.drawImage(light,0,0,cols*pitch,rows*pitch)
 }
 // Bilinear sampling with the local Jacobian for each refracted dot.
 let ox,oy,xx,xy,yx,yy
 function sample(x,y){
   const u=limit(x/pitch,cols-1.01),v=limit(y/pitch,rows-1.01)
   const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,n=j*cols+i
   const x0=dx[n],y0=dy[n],ex=dx[n+1]-x0,ey=dy[n+1]-y0
   const fx=dx[n+cols]-x0,fy=dy[n+cols]-y0
   const tx=dx[n+cols+1]-x0-ex-fx,ty=dy[n+cols+1]-y0-ey-fy
   ox=x0+a*ex+b*(fx+a*tx)
   oy=y0+a*ey+b*(fy+a*ty)
   xx=(ex+b*tx)/pitch;xy=(fx+a*tx)/pitch
   yx=(ey+b*ty)/pitch;yy=(fy+a*ty)/pitch
 }
 const chart=document.createElement('canvas'),ink=chart.getContext('2d')
 chart.setAttribute('aria-hidden','true')
 function refractMap(t){
   const relief=document.querySelector('#main .relief')
   if(!relief||!ink)return
   if(noMotion.matches){
     relief.classList.remove('refracting')
     chart.remove()
     return
   }
   const bounds=relief.getBoundingClientRect()
   if(!bounds.width||bounds.bottom<0||bounds.top>height)return
   // The route SVG follows the animated camera, even while its path fades.
   const camera=relief.nextElementSibling.getBoundingClientRect()
   const w=Math.round(bounds.width*ratio),h=Math.round(bounds.height*ratio)
   if(chart.width!==w||chart.height!==h){chart.width=w;chart.height=h}
   if(chart.parentNode!==relief)relief.append(chart)
   ink.resetTransform()
   ink.clearRect(0,0,w,h)
   const side=camera.width*.003
   const lightX=.5+.28*sin(t*.63)
   for(const [u,v,weight] of atlasCells){
     const x=camera.left+u*camera.width,y=camera.top+v*camera.height
     if(x< -36||x>width+36||y< -36||y>height+36)continue
     sample(x,y)
     const bend=weight*Math.min(1,camera.width/840)
     const gain=limit(.54-.76*(xx+yy)*bend+.25*cos(12*(u+.29*v-lightX)))
     ink.fillStyle=gain>.78?'#74f9e4':gain>.48?'#2be5d6':'#19b2c7'
     ink.globalAlpha=.32+gain*.51
     const k=bend*.72
     ink.setTransform(ratio*(1+k*xx),ratio*k*yx,ratio*k*xy,ratio*(1+k*yy),
       ratio*(x-bounds.left+ox*bend),ratio*(y-bounds.top+oy*bend))
     ink.fillRect(-side/2,-side/2,side,side)
   }
   relief.classList.add('refracting')
 }

 // Six interlaced filaments at different depths leave a quiet opening for the count.
 const bands=[
   ['#4cb2ff','#1fdadf','#66ccff'],
   ['#1adbbd','#39ffe9','#82efff'],
   ['#24ffc6','#afffeb','#7ef8ee'],
   ['#21cfef','#6beafa','#b7fff3'],
   ['#69ffc2','#cbffe6','#6adfff'],
   ['#73f9ff','#76feee','#dbfff7']
 ]
 function stream(t,band,fade,inside){
   const depth=band/5,sign=band%2?-1:1
   const n=inside?13:width<650?17:24
   const steps=inside?66:108,colors=bands[band]
   const flow=t*(.52+.81*depth)+band*1.69
   const pts=[]
   for(let i=0;i<=steps;i++){
     const u=i/steps,z=u*2-1
     const arc=exp(-z*z*(width<650?4:6))
     const base=sign*(.18+.062*sin(flow*.61+z*4)+.042*sin(flow*.31-z*7))
     const outside=.24*sin(3.7*z+flow*.54)+.16*sin(5.6*z-flow*.39+band)+z*.18
     const y=inside?height*(band%2 ? .10:.84)+unit*(.128*sin(4*z+flow*.42)+.057*sin(8*z-flow*.51)+z*.1)
       :height*.50+unit*(base*arc+outside*(1-arc))
     const span=unit*(inside ? .11:.14)*(.23+.77*(1-arc))*(.72+.43*sin(z*6+flow*.76))
     const x=(width+64)*u-32
     sample(x,y)
     pts.push({x:x+ox,y:y+oy,span,twist:5.4*z+flow*.7})
   }
   for(let j=0;j<n;j++){
     const {phase,offset,rate,size,drift,bright}=strands[(j+band*11)%strands.length]
     const p=(flow*rate+phase/tau)%1,color=colors[j%3]
     const gradient=ctx.createLinearGradient(0,0,width,0)
     gradient.addColorStop(0,color+'30')
     gradient.addColorStop(limit(p-.27),color+'4a')
     gradient.addColorStop(p,'#d5fff6')
     gradient.addColorStop(limit(p+.10),color+'2a')
     gradient.addColorStop(1,color+'76')
     const line=new Path2D()
     let sx,sy,px,py
     for(let k=0;k<=steps;k++){
       const a=pts[k]
       const shift=sin(a.twist+offset*1.95)+.3*offset+.18*drift+.21*sin(2.1*a.twist+phase)
       const x=a.x,y=a.y+a.span*shift
       if(!k)line.moveTo(x,y)
       else line.quadraticCurveTo(px,py,(px+x)*.5,(py+y)*.5)
       if(k===Math.ceil(p*steps)){
         const mix=p*steps-k+1
         sx=k?px+(x-px)*mix:x
         sy=k?py+(y-py)*mix:y
       }
       px=x;py=y
     }
     line.lineTo(px,py)
     const power=fade*(.44+.56*depth)
     if(j%5===0){
       ctx.strokeStyle=color
       ctx.globalAlpha=power*.034
       ctx.lineWidth=unit*(.012+.024*size)
       ctx.stroke(line)
     }
     ctx.strokeStyle=gradient
     ctx.globalAlpha=power*(bright ? .84:.39)
     ctx.lineWidth=(bright?size*1.55:size*.8)*(.61+.66*depth)
     ctx.stroke(line)
     if(bright||j%2===0){
       ctx.globalAlpha=power*(bright ? .95:.55)
       glow(ctx,sx,sy,bright?13:4,color)
       ctx.fillStyle='#ebffff'
       ctx.beginPath()
       ctx.arc(sx,sy,bright?1.7:.74,0,tau)
       ctx.fill()
     }
   }
 }
 let clock=1.9,previous=launch,progress=1,ready=false
 const countLabel=document.getElementById('entryState')
 // Hand-drawn numerals in a shared slanted, variable-width brush style.
 const digits=[
   'M40 7C10 4 -6 93 23 94C54 96 71 11 42 7ZM39 10C62 11 43 92 23 91C2 90 20 9 39 10Z',
   'M5 34C17 34 36 15 43 9Q51 3 49 11C44 28 27 72 22 87C32 86 49 91 55 84Q58 82 57 86C51 96 32 91 22 92C8 92 2 99 1 95C0 92 7 88 13 87C22 69 33 38 40 16C31 25 13 39 5 37Q1 36 5 34Z',
   'M8 32C10 5 53 -6 56 20C60 47 16 67 5 86C24 75 48 98 56 78Q59 73 59 80C55 108 15 81 3 94Q-4 98 1 89C12 69 49 45 48 20C47 2 20 12 17 30C15 40 6 41 8 32Z',
   'M10 26C14 5 54 -3 54 18C54 31 41 40 28 45C69 41 51 96 15 95C-9 94 1 71 8 79C11 83 6 92 17 92C42 93 58 42 24 49Q10 54 14 48C17 44 43 42 46 18C48 4 24 9 18 26C16 34 8 33 10 26Z',
   'M51 10C39 22 9 51 5 63C15 59 29 60 55 59Q61 60 56 64C41 68 10 62 4 69Q-3 75 -1 66C3 50 33 22 48 9Q57 1 51 10ZM50 29C40 51 29 86 27 92Q24 99 18 92C22 75 38 39 47 28Q55 20 50 29Z',
   'M62 5C54 22 36 12 25 17L14 44C51 20 66 59 37 85C19 101 -3 97 0 82C2 74 10 75 9 83C7 100 42 91 42 56C42 36 23 38 12 49Q5 57 8 46L21 13C29 6 50 14 58 5Q65 0 62 5Z',
   'M59 10C30 4 11 48 11 55C21 39 47 30 49 54C52 85 6 114 3 78C0 48 28 1 58 7Q64 9 59 10ZM11 72C7 111 42 84 41 54C40 33 13 51 11 72Z',
   'M6 26C11 0 46 20 61 8Q68 4 64 12C46 35 24 62 17 89C15 99 6 98 9 87C15 62 43 32 57 16C43 23 14 11 10 25Q7 32 6 26Z',
   'M35 48C77 79 3 117 2 81C1 64 21 53 26 50C-16 17 64 -13 56 24C54 32 46 41 35 48ZM31 45C70 25 49 -1 28 17C17 27 21 37 31 45ZM29 53C-14 74 15 106 36 84C46 72 40 62 29 53Z',
   'M1 92C27 90 46 58 48 45C29 73 2 63 9 38C15 12 55 -9 56 26C57 53 28 97 3 95Q-4 94 1 92ZM48 29C51 -6 19 14 16 42C13 73 46 52 48 29Z'
 ]
 const glyphs=[...gate.querySelectorAll('path')]
 function drawNumber(number){
   const value=String(number).padStart(3,'0')
   countLabel.textContent=value
   glyphs.forEach((path,i)=>path.setAttribute('d',digits[value[i]]))
 }
 drawNumber(1)
 function tick(now){
   if(!entered&&gate.disabled){
     const elapsed=Math.max(0,now-launch)
     const value=noMotion.matches?100:1+Math.floor(elapsed/33)
     const next=Math.min(value,ready?100:99)
     if(next>progress){
       progress=next
       drawNumber(progress)
     }
     if(progress===100){
       gate.setAttribute('aria-label','加载完成，点击进入')
       gate.disabled=false
     }
   }
   const speed=entered?1.06+1.48*sin(PI*limit((now-change)/820))+.68*Math.abs(scrollPull):.36+3.06*(progress/100)**1.9
   if(!noMotion.matches)clock+=limit((now-previous)/1000,.11)*speed
   previous=now
 }
 function paint(now){
   if(!ctx)return
   const t=clock
   const fade=entered?(noMotion.matches?0:1-limit((now-departure)/950)):1
   ctx.clearRect(0,0,width,height)
   ctx.globalCompositeOperation='lighter'
   updateWater(now)
   field(t,now,fade)
   if(fade>0){
     ctx.globalAlpha=.29*fade
     glow(ctx,width*.52,height*.41,unit*.51,'#00ac91')
     ctx.globalAlpha=.21*fade
     glow(ctx,width*.16,height*.74,unit*.49,'#008ebf')
     glow(ctx,width*.89,height*.18,unit*.43,'#02b992')
     for(let band=0;band<6;band++)stream(t,band,fade,false)
     // A little absorption between the foreground strands keeps the numerals legible.
     ctx.globalCompositeOperation='source-over'
     ctx.globalAlpha=.85*fade
     glow(ctx,width/2,height/2,unit*.24,'#001724')
     ctx.globalCompositeOperation='lighter'
   }
   if(fade<1){
     stream(t,2,(1-fade)*.68,true)
     stream(t,3,(1-fade)*.42,true)
     stream(t,4,(1-fade)*.52,true)
     refractMap(t)
   }
   const count=width<660?155:stars.length
   for(let i=0;i<count;i++){
     const [u,v,m,k]=stars[i]
     const x=width*u+sin(t*.41+v*18)*22
     const y=height*((2+v-(t*(.004+.017*k))%1)%1)
     const a=(.54+.45*sin(m*46+t*(1+k)))*(.15+.82*k)*(.36+.64*fade)
     ctx.globalAlpha=a
     const size=.28+1.35*m*m
     sample(x,y)
     if(i%6===0)glow(ctx,x+ox,y+oy,size*6,glints[i%5===0?2:0])
     ctx.fillStyle=glints[i%3]
     ctx.beginPath()
     ctx.arc(x+ox,y+oy,size,0,tau)
     ctx.fill()
   }
   ctx.globalAlpha=1
 }

 // A modal is in the top layer, above the normal fixed canvas.
 const topLayer=new MutationObserver(()=>{
   const modal=document.querySelector('dialog[open]')
   const target=modal||document.body
   if(water.parentNode!==target)target.append(water)
 })
 document.querySelectorAll('dialog').forEach(dialog=>
   topLayer.observe(dialog,{attributes:true,attributeFilter:['open']}))
 const trail=[],waves=[]
 let pointer
 window.addEventListener('pointermove',e=>{
   if(noMotion.matches||e.pointerType==='touch'||!e.isPrimary)return
   const x=e.clientX,y=e.clientY,time=performance.now()
   if(!pointer||time-pointer.time>180){
     trail.length=0
     pointer={x,y,time}
     trail.push({x,y,vx:0,vy:0,time})
     return
   }
   const vx=x-pointer.x,vy=y-pointer.y
   if(Math.hypot(vx,vy)<3)return
   const steps=Math.min(14,Math.ceil(Math.hypot(vx,vy)/13))
   for(let i=1;i<=steps;i++){
     const f=i/steps
     trail.push({x:pointer.x+vx*f,y:pointer.y+vy*f,vx:vx/steps,vy:vy/steps,time:pointer.time+(time-pointer.time)*f})
   }
   if(trail.length>58)trail.splice(0,trail.length-58)
   pointer={x,y,time}
 },{passive:true})
 function press(x,y){
   if(noMotion.matches)return
   const reach=Math.hypot(Math.max(x,width-x),Math.max(y,height-y))
   waves.push({x,y,start:performance.now(),reach:reach+220})
   if(waves.length>4)waves.shift()
 }
 window.addEventListener('click',e=>{
   if(e.detail>0&&e.button===0)press(e.clientX,e.clientY)
 },true)
 function updateWater(now){
   if(noMotion.matches){
     waves.length=trail.length=0
     pointer=null
   }
   while(trail.length&&now-trail[0].time>=550)trail.shift()
   while(waves.length&&now-waves[0].start>=1580)waves.shift()
   for(const w of waves){
     const u=limit((now-w.start)/1580)
     w.radius=w.reach*(1.36*u-.36*u*u)
     w.strength=limit((1-u)*4.5)*(1-.53*u)
   }
 }
 function wake(now){
   if(!surface)return
   surface.clearRect(0,0,width,height)
   if(noMotion.matches)return
   // Draw a continuous tapered ribbon, never a series of stamped circles.
   if(trail.length){
     const head=trail[trail.length-1]
     const opacity=limit(1-(now-head.time)/550)
     surface.globalAlpha=.24*opacity
     glow(surface,head.x,head.y,29,'#8affeb')
     if(trail.length>1){
       const points=trail.map((p,i)=>{
         const len=Math.hypot(p.vx,p.vy)||1
         const age=limit((now-p.time)/550)
         const f=i/(trail.length-1)
         sample(p.x,p.y)
         const swell=sin(PI*f)*(1-age)
         const drift=(1-f)*(.4+.72*age)
         return {x:p.x+ox*drift,y:p.y+oy*drift,nx:-p.vy/len,ny:p.vx/len,
           span:(6+2*sin(12*f-clock*5))*swell}
       })
       const tail=points[0]
       const tint=surface.createLinearGradient(tail.x,tail.y,head.x,head.y)
       tint.addColorStop(0,'#76faff00')
       tint.addColorStop(.6,'#48efeb')
       tint.addColorStop(1,'#ecfffe')
       surface.lineCap='round'
       for(const [side,weight,alpha] of [[0,20,.052],[.25,9,.082],[.5,1.25,.77],[-1,.68,.26]]){
         surface.beginPath()
         let px=tail.x,py=tail.y
         surface.moveTo(px,py)
         for(const p of points){
           const x=p.x+p.nx*side*p.span,y=p.y+p.ny*side*p.span
           surface.quadraticCurveTo(px,py,(x+px)/2,(y+py)/2)
           px=x;py=y
         }
         surface.lineTo(head.x,head.y)
         surface.strokeStyle=tint
         surface.globalAlpha=opacity*alpha
         surface.lineWidth=weight
         surface.stroke()
       }
     }
   }
   for(const {x,y,radius,strength} of waves){
     for(let j=0;j<3;j++){
       const r=radius-68*j
       if(r<=0)continue
       surface.globalAlpha=strength*(.82-.23*j)
       const w=Math.min(24,r*.7)
       const light=surface.createRadialGradient(x,y,r-w,x,y,r+w)
       light.addColorStop(0,'#00355000')
       light.addColorStop(.2,'#011d3c66')
       light.addColorStop(.47,'#4bfbfe3c')
       light.addColorStop(.52,'#bcfffab0')
       light.addColorStop(.57,'#3ceee755')
       light.addColorStop(1,'#39ebdc00')
       surface.strokeStyle=light
       surface.lineWidth=w*2
       surface.beginPath()
       surface.arc(x,y,r,0,tau)
       surface.stroke()
     }
   }
   surface.globalAlpha=1
 }
 let frame=0,lastFrame=-Infinity
 function animate(time){
   frame=0
   tick(time)
   const idle=entered&&time-departure>1000&&!waves.length&&!trail.length
   if(time-lastFrame>=(idle?32:15)||noMotion.matches){
     paint(time)
     wake(time)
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
   makeField()
   resume()
 }
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',resume)
 noMotion.addEventListener('change',resume)

 // Decode first-screen assets only. Audio never blocks entry.
 async function prepare(){
   const atlas=new Image()
   const url=document.documentElement.style.getPropertyValue('--base-map')
   atlas.src=url.slice(5,-2)
   const assets=[...shell.querySelectorAll('img'),atlas].map(img=>img.decode?.())
   assets.push(document.fonts?.ready)
   await Promise.allSettled(assets)
   ready=true
   if(noMotion.matches)resume()
 }
 gate.onclick=e=>{
   if(entered||gate.disabled)return
   entered=true
   departure=performance.now()
   if(!e.detail)press(width/2,height/2)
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
