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
 const caustic=document.createElement('canvas'),reflection=caustic.getContext('2d')
 let pitch,cols,rows,dx,dy,ambientX,ambientY,ridge,trough,ripple,lit,film
 function makeField(){
   pitch=Math.max(2.6,Math.sqrt(width*height/110000))
   cols=light.width=Math.ceil(width/pitch)+2
   rows=light.height=Math.ceil(height/pitch)+2
   dx=new Float32Array(cols*rows)
   dy=new Float32Array(cols*rows)
   ambientX=new Float32Array(cols*rows)
   ambientY=new Float32Array(cols*rows)
   ridge=new Float32Array(cols*rows)
   trough=new Float32Array(cols*rows)
   ripple=new Float32Array(cols*rows)
   lit=lctx.createImageData(cols,rows)
   caustic.width=cols
   caustic.height=rows
   film=reflection.createImageData(cols,rows)
 }
 let change=-Infinity,scrollPull=0,previousScroll=scrollY
 window.addEventListener('hashchange',()=>{change=performance.now()})
 window.addEventListener('scroll',()=>{
   scrollPull=Math.max(-1,Math.min(1,scrollPull+(scrollY-previousScroll)/210))
   previousScroll=scrollY
 },{passive:true})
 // Integrate a swept fingertip, in screen space. Along-track falloff joins
 // segments smoothly, while the two banks widen and roll back into the trough.
 const lifetime=630
 function displace(now,scale){
   const span=11+5*scale
   for(const p of trail){
     const age=limit((now-p.time)/lifetime)
     const bank=span*(.61+1.22*age),half=span*(.53+.32*age)
     const length=span*(.76+age*.52)
     const force=.78*p.mass*(1-age)**1.65/length
     const reach=bank+half*2.4
     // Carry the older banks sideways with the underlying surface.
     const k=limit(Math.round(p.y/pitch),rows-1)*cols+limit(Math.round(p.x/pitch),cols-1)
     const drift=.24+age*.92
     const cx=p.x+p.tx*age*24+ambientX[k]*drift,cy=p.y+p.ty*age*24+ambientY[k]*drift
     const top=Math.max(0,Math.floor((cy-reach)/pitch)),bottom=Math.min(rows,(cy+reach)/pitch)
     const left=Math.max(0,Math.floor((cx-reach)/pitch)),right=Math.min(cols,(cx+reach)/pitch)
     for(let j=top;j<bottom;j++){
       const y=j*pitch-cy
       for(let i=left;i<right;i++){
         const x=i*pitch-cx
         const u=(x*p.tx+y*p.ty)/length
         if(Math.abs(u)>2.2)continue
         const n=j*cols+i
         const v=y*p.tx-x*p.ty+.43*(p.ty*ambientX[n]-p.tx*ambientY[n])
         const d=(Math.abs(v)-bank)/half
         if(d>2.2)continue
         const w=force*exp(-u*u)
         const crest=w*exp(-d*d*1.5)
         const pull=w*exp(-v*v/(bank*bank*.8))
         const side=(v<0?-1:1)*crest*(1-1.8*d)
         dx[n]+=span*(.34*p.tx*pull-.29*p.ty*side)
         dy[n]+=span*(.34*p.ty*pull+.29*p.tx*side)
         ridge[n]+=crest*(.72-.28*Math.sign(v)*(p.tx+.5*p.ty))
         trough[n]+=pull
       }
     }
   }
 }
 function field(t,now,fade){
   const surge=sin(PI*limit((now-change)/820))
   const lift=surge*.39+scrollPull*.27
   scrollPull*=.88
   const scale=Math.min(1,unit/750),size=.6+.4*scale,amplitude=size*(.55+.45*fade)
   ridge.fill(0)
   trough.fill(0)
   for(let j=0,n=0;j<rows;j++){
     const y=j*pitch/size
     const a=sin(y*.018+t*.77),b=cos(y*.03-t*.46)
     for(let i=0;i<cols;i++,n++){
       const x=i*pitch/size
       const swell=sin(x*.016+y*.019-1.3*t+a)
       const cross=cos(x*.026-y*.033+.98*t+swell*.83)
       const detail=sin(x*.045+y*.054-1.83*t+cross+b)
       const curl=cos(y*.074-x*.031+1.56*t+swell+a)
       dx[n]=amplitude*(5.6*swell+3.2*cross+1.65*detail-.87*curl)
       dy[n]=amplitude*(4.7*a+3.2*swell-3.1*cross+1.2*detail+1.45*curl+lift*(6*cross-14))
     }
   }
   ripple.fill(0)
   if(trail.length||waves.length){
     ambientX.set(dx)
     ambientY.set(dy)
     displace(now,scale)
   }
   for(const wave of waves){
     const {x,y,radius,strength}=wave
     for(let j=0,n=0;j<rows;j++){
       const v=j*pitch-y
       for(let i=0;i<cols;i++,n++){
         const u=i*pitch-x
         const dist=Math.sqrt(u*u+v*v)||1
         if(dist-radius>34||dist-radius< -134)continue
         // Bend the front with the current. Reflection, refraction and button
         // glints all follow this phase, including the two diminishing echoes.
         const drift=(u*ambientX[n]+v*ambientY[n])/dist
         const d=dist-radius-.86*drift*limit(radius/95)
         const phase=d*tau/45
         const envelope=exp(-((d+14)**2)/3550)*strength*limit((26-d)/23)*limit((d+125)/40)
         const slope=sin(phase+.85)*envelope*5.6/dist
         dx[n]+=u*slope
         dy[n]+=v*slope
         const peak=.5+.5*cos(phase)
         const sun=.67+.25*sin(drift*.32+phase)+.15*(u-v)/dist
         ripple[n]+=.66*envelope*(sun*(.46*peak**3+.88*peak**24)-.45*sin(phase+.38))
       }
     }
   }
   // Bound overlapping strokes before differentiating the optical surface.
   if(trail.length||waves.length>1){
     for(let n=0;n<dx.length;n++){
       const d2=dx[n]*dx[n]+dy[n]*dy[n]
       if(d2<100)continue
       const d=Math.sqrt(d2),k=(10+5*(d-10)/(d-5))/d
       dx[n]*=k
       dy[n]*=k
     }
   }
   const rgba=lit.data,skin=film.data
   if(trail.length||waves.length)skin.fill(0)
   for(let n=0;n<dx.length-cols-1;n++){
     const xx=(dx[n+1]-dx[n])/pitch,xy=(dx[n+cols]-dx[n])/pitch
     const yx=(dy[n+1]-dy[n])/pitch,yy=(dy[n+cols]-dy[n])/pitch
     const area=Math.abs((1+1.82*xx)*(1+1.82*yy)-3.31*xy*yx)
     // Approximate an elongated sky reflection with two narrow specular lobes.
     const focus=1/(1+area*area*30)
     const crest=limit(ridge[n]),slopeX=dx[n]/amplitude,slopeY=dy[n]/amplitude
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
     // Refract a broad band of skylight along with the atlas and filaments.
     const shaft=sin(((n%cols+.31*Math.floor(n/cols))*pitch-1.6*dx[n]-.55*dy[n])*.029+t*.45)
     rgba[n*4+3]=5+8*shaft*shaft*shaft*shaft+focus*23+sheen*12+spec*74+crest*(25+spec*70)
     if(ridge[n]+trough[n]+Math.abs(ripple[n])>.005){
       // Reflected sky and a darker channel on the near face of the wake.
       const light=crest*(.13+.42*sheen+1.12*focus+.9*glint+.24*sin(ambientX[n]*.58+ambientY[n]*.4))
       const shade=limit(trough[n])*.5+Math.max(0,-ripple[n])
       const high=limit(light-shade*.24+Math.max(0,ripple[n]))
       skin[n*4]=4+182*high
       skin[n*4+1]=23+232*high
       skin[n*4+2]=38+217*high
       skin[n*4+3]=Math.min(158,high*138+shade*72)
     }
   }
   lctx.putImageData(lit,0,0)
   if(trail.length||waves.length)reflection.putImageData(film,0,0)
   ctx.globalAlpha=.74-.44*fade
   ctx.drawImage(light,0,0,cols*pitch,rows*pitch)
 }
 // Bilinear sampling with the local Jacobian for each refracted dot.
 let ox,oy,xx,xy,yx,yy,energy
 function sample(x,y){
   const u=limit(x/pitch,cols-1.01),v=limit(y/pitch,rows-1.01)
   const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,n=j*cols+i
   const x0=dx[n],y0=dy[n],ex=dx[n+1]-x0,ey=dy[n+1]-y0
   const fx=dx[n+cols]-x0,fy=dy[n+cols]-y0
   const tx=dx[n+cols+1]-x0-ex-fx,ty=dy[n+cols+1]-y0-ey-fy
   energy=limit(ridge[n]+.56*trough[n]+Math.abs(ripple[n]))
   ox=x0+a*ex+b*(fx+a*tx)
   oy=y0+a*ey+b*(fy+a*ty)
   xx=(ex+b*tx)/pitch;xy=(fx+a*tx)/pitch
   yx=(ey+b*ty)/pitch;yy=(fy+a*ty)/pitch
 }
 // All origins stay in projected coordinates. Never feed a translated pin
 // back into the field, even during camera movement or a quick reversal.
 const cities=places.map(project)
 const offsets=new WeakMap()
 function move(el,x,y){
   const px=x.toFixed(2)+'px',py=y.toFixed(2)+'px'
   if(el.matches('.option'))el.style.setProperty('--drift',px+' '+py)
   else if(el.matches('dialog')){
     // A transformed dialog would turn the fixed water overlay into a local one.
     el.style.setProperty('--bob-x',px)
     el.style.setProperty('--bob-y',py)
     el.style.setProperty('--bob-r',(-x).toFixed(2)+'px')
     el.style.setProperty('--bob-b',(-y).toFixed(2)+'px')
   }else el.style.translate=px+' '+py
   offsets.set(el,{x,y})
 }
 // Cache the unbent curve. Only its interior bends locally; the existing
 // affine transform still attaches both ends to the projected city markers.
 const routes=new WeakMap()
 function bendRoute(route,camera){
   const first=route.firstElementChild
   let base=routes.get(first)
   if(!base){
     const length=first.getTotalLength()
     base={d:first.getAttribute('d'),points:Array.from({length:65},(_,i)=>first.getPointAtLength(i*length/64))}
     routes.set(first,base)
   }
   let d=''
   base.points.forEach(({x,y},i)=>{
     sample(camera.left+x*camera.width/100,camera.top+y*camera.height/100)
     const factor=sin(PI*i/64)*(.28+.24*energy)
     d+=(i?'L':'M')+(x+ox*factor*100/camera.width).toFixed(5)+' '+(y+oy*factor*100/camera.height).toFixed(5)
   })
   for(const path of route.children)path.setAttribute('d',d)
 }
 function markers(relief,route,camera){
   const pins=relief.parentElement.querySelectorAll('.pin')
   const gain=.36+.25*limit(camera.width/1050)
   const shifts=cities.map(([u,v],i)=>{
     const x=camera.left+u*camera.width/100,y=camera.top+v*camera.height/100
     sample(x,y)
     let mx=ox*gain,my=oy*gain
     // A stroke across a caption also tugs its leader and the pin underneath.
     const label=pins[i].querySelector('span')
     const box=label.getBoundingClientRect()
     const old=offsets.get(pins[i])
     sample(box.left+box.width/2-(old?.x||0),box.top+box.height/2-(old?.y||0))
     const mix=.17+.31*energy
     mx+=mix*(ox*gain-mx)
     my+=mix*(oy*gain-my)
     const k=Math.min(1,(width<740?2.2:4.2)/(Math.hypot(mx,my)||1))
     return {x:mx*k,y:my*k}
   })
   pins.forEach((pin,i)=>move(pin,shifts[i].x,shifts[i].y))
   if(route.firstElementChild){
     // Interpolate the two screen offsets along the original Bézier chord.
     // The path data and the camera transform are independent of the water.
     const [a,b]=route.dataset.ends.split(',').map(Number)
     const [x,y]=cities[a],vx=cities[b][0]-x,vy=cities[b][1]-y
     const k=1/(vx*vx+vy*vy)
     const sx=100/camera.width,sy=100/camera.height
     const du=(shifts[b].x-shifts[a].x)*sx*k,dv=(shifts[b].y-shifts[a].y)*sy*k
     const origin=vx*x+vy*y
     const matrix=[1+du*vx,dv*vx,du*vy,1+dv*vy,shifts[a].x*sx-du*origin,shifts[a].y*sy-dv*origin]
     bendRoute(route,camera)
     for(const path of route.children)path.setAttribute('transform','matrix('+matrix.join(' ')+')')
   }
   return shifts
 }

 // Keep each run of type intact, but sample separate blocks as a wave passes.
 const floating=[
   '#symbol','.brand','#switchPage','.inscription','.contact>*','#hint','#keys',
   '.identity>h1','.identity>p','.cityBack','.near>*','.areaLinks a','.chart>.mapTip',
   '.crumb>*','.heading>*','.option','#find','.result','.building h1',
   '.detail','.preview',':is(.detail,.summary)>:is(.turn,.eyeline,h1,h2,.english,p,.tags,.actions)',
   '.preview>.illustration','.detailsBody .media','.detailsBody h3',
   '.detail dl>div','.gamelist>div','.levels>div','.related a',
   'dialog[open]','.dialogbar','.letter>*','.playRow','#tracks button','#progress','#sheet'
 ].join(',')
 const tilts=new WeakMap()
 const planes='.illustration,#sheetStage'
 function clearMotion(){
   for(const el of document.querySelectorAll('.pin,dialog,.liquidCount,#terrain,'+floating)){
     if(!offsets.has(el))continue
     for(const name of ['translate','--drift','--bob-x','--bob-y','--bob-r','--bob-b'])el.style.removeProperty(name)
     offsets.delete(el)
   }
   for(const route of main.querySelectorAll('.path')){
     const base=routes.get(route.firstElementChild)
     for(const path of route.children){
       path.removeAttribute('transform')
       if(base)path.setAttribute('d',base.d)
     }
   }
   for(const plane of document.querySelectorAll('.artPlane,#sheet')){
     tilts.delete(plane)
     for(const key of ['transform','--light-x','--light-y','--shine'])plane.style.removeProperty(key)
   }
 }
 // The untransformed crop or sheet stage defines the interaction rectangle.
 // Normalise against the actual image inside object-fit letterboxing.
 function tiltImages(now,scope){
   const dt=limit(now-lastFrame,90)
   for(const stage of scope.querySelectorAll(planes)){
     const sheet=stage.id==='sheetStage'
     const plane=stage.firstElementChild
     const zoomed=sheet&&stage.parentElement.classList.contains('large')
     const r=stage.getBoundingClientRect()
     const state=tilts.get(plane)||{x:0,y:0}
     let aimX=0,aimY=0
     if(contact&&r.width&&r.height&&(!sheet||plane.naturalWidth)){
       const fit=sheet?Math.min(r.width/plane.naturalWidth,r.height/plane.naturalHeight):1
       const w=sheet?fit*plane.naturalWidth:r.width,h=sheet?fit*plane.naturalHeight:r.height
       const u=(contact.x-r.left-r.width/2)*2/w
       const v=(contact.y-r.top-r.height/2)*2/h
       const clip=sheet?stage.parentElement.getBoundingClientRect():r
       const inside=contact.x>=clip.left&&contact.x<=clip.right&&contact.y>=clip.top&&contact.y<=clip.bottom
       // Ease into the preview near its edge instead of snapping to a full tilt.
       const dx=Math.max(0,Math.abs(u)-1)*w/2,dy=Math.max(0,Math.abs(v)-1)*h/2
       const reach=limit(1-Math.hypot(dx,dy)/96)
       const proximity=reach*reach*(3-2*reach)
       const finger=contact.kind==='touch'
       const power=finger?(touching&&inside ? .7 : 0):sheet?Number(inside):proximity
       aimX=Math.max(-1,Math.min(1,u))*power
       aimY=Math.max(-1,Math.min(1,v))*power
     }
     const follow=1-exp(-dt/(aimX||aimY?94:158))
     state.x+=(aimX-state.x)*follow
     state.y+=(aimY-state.y)*follow
     const strength=Math.hypot(state.x,state.y)
     if(strength<.004&&!aimX&&!aimY){
       if(tilts.delete(plane)){
         plane.style.removeProperty('transform')
         plane.style.removeProperty('--shine')
       }
       continue
     }
     tilts.set(plane,state)
     const angle=zoomed ? .24:sheet?1.35:2.65
     const depth=Math.max(950,r.width*1.85)
     const scale=sheet?1-Math.min(strength,1)*(zoomed ? .003:.014):1
     plane.style.transform='perspective('+depth.toFixed(1)+'px) rotateX('+(-state.y*angle).toFixed(3)+'deg) rotateY('+(state.x*angle).toFixed(3)+'deg) scale('+scale.toFixed(4)+')'
     if(!sheet){
       plane.style.setProperty('--light-x',((state.x+1)*50).toFixed(1)+'%')
       plane.style.setProperty('--light-y',((state.y+1)*50).toFixed(1)+'%')
       plane.style.setProperty('--shine',(.09*limit(strength)).toFixed(3))
     }
   }
 }
 // Select the most disturbed part of a visible block. Use a damped translation
 // so glyphs remain legible and large panels can't amplify their children's motion.
 function carryContent(now){
   if(noMotion.matches){clearMotion();return}
   const modal=document.querySelector('dialog[open]')
   const next=[]
   const follow=1-exp(-limit(now-lastFrame,90)/62)
   const nodes=entered?[...shell.querySelectorAll(floating)]:[]
   if(gate.isConnected)nodes.push(gate.querySelector('.liquidCount'))
   if(entered&&!document.body.classList.contains('mapOpen'))nodes.push(document.getElementById('terrain'))
   if(modal)nodes.push(modal,...modal.querySelectorAll(floating))
   for(const el of nodes){
     const r=el.getBoundingClientRect()
     if(!r.width||r.bottom<0||r.top>height||r.right<0||r.left>width)continue
     const old=offsets.get(el)||{x:0,y:0}
     const frame=el.matches('.detail,.preview,dialog,#terrain')
     const nested=!frame&&el.closest('.detail,.preview,dialog')
     const fixed=el.matches('.option')
     const left=r.left-(fixed?0:old.x),top=r.top-(fixed?0:old.y)
     const x0=Math.max(0,left),y0=Math.max(0,top)
     const w=Math.min(width,left+r.width)-x0,h=Math.min(height,top+r.height)-y0
     sample(x0+(frame?w*.5:Math.min(80,w*.5)),y0+h*.5)
     let mx=ox,my=oy,best=energy
     if(trail.length||waves.length){
       const nx=Math.ceil(w/24),ny=Math.ceil(h/24)
       let sum=0,vx=0,vy=0
       for(let j=0;j<ny;j++){
         for(let i=0;i<nx;i++){
           sample(x0+(i+.5)*w/nx,y0+(j+.5)*h/ny)
           if(energy<.02)continue
           const weight=energy*energy
           sum+=weight
           vx+=weight*ox
           vy+=weight*oy
           best=Math.max(best,energy)
         }
       }
       // Average simultaneous wave fronts so adjacent samples cannot swap
       // the winning direction and make a long line of text flicker.
       if(sum){
         const mix=limit(best*2.4)
         mx+=(vx/sum-mx)*mix
         my+=(vy/sum-my)*mix
       }
     }
     const gain=frame ? .087+.14*best:.18+.26*best
     const cap=frame ? .85:nested?1.65:2.5
     const k=Math.min(gain,cap/(Math.hypot(mx,my)||1))
     next.push([el,old.x+(mx*k-old.x)*follow,old.y+(my*k-old.y)*follow])
   }
   tiltImages(now,modal||main)
   for(const entry of next)move(...entry)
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
   const route=relief.nextElementSibling
   const camera=route.getBoundingClientRect()
   if(!camera.width||!camera.height)return
   const shifts=markers(relief,route,camera)
   const w=Math.round(bounds.width*ratio),h=Math.round(bounds.height*ratio)
   if(chart.width!==w||chart.height!==h){chart.width=w;chart.height=h}
   if(chart.parentNode!==relief)relief.append(chart)
   ink.resetTransform()
   ink.clearRect(0,0,w,h)
   const side=camera.width*.003
   const lightX=.5+.28*sin(t*.63)
   for(const [u,v,weight,nearest] of atlasCells){
     const x=camera.left+u*camera.width,y=camera.top+v*camera.height
     if(x< -36||x>width+36||y< -36||y>height+36)continue
     sample(x,y)
     const bend=weight*Math.min(1,camera.width/970+.36*energy)
     const shift=shifts[nearest]
     const gain=limit(.54-.76*(xx+yy)*bend+.25*cos(12*(u+.29*v-lightX)))
     ink.fillStyle=gain>.78?'#74f9e4':gain>.48?'#2be5d6':'#19b2c7'
     ink.globalAlpha=.32+gain*.51
     const k=bend*.72/(1+.23*energy*Math.max(Math.abs(xx),Math.abs(xy),Math.abs(yx),Math.abs(yy)))
     ink.setTransform(ratio*(1+k*xx),ratio*k*yx,ratio*k*xy,ratio*(1+k*yy),
       ratio*(x-bounds.left+ox*bend+shift.x*(1-weight)),
       ratio*(y-bounds.top+oy*bend+shift.y*(1-weight)))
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
   const speed=entered ? .78+.81*sin(PI*limit((now-change)/820))+.39*Math.abs(scrollPull):.36+3.06*(progress/100)**1.9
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
 let pointer,contact,lastPress,glide,demo,swiped=false
 const coarse=matchMedia('(hover: none) and (pointer: coarse)')
 function stroke(x,y,time,kind){
   if(noMotion.matches)return
   if(pointer&&pointer.kind===kind&&time-pointer.time<220){
     const vx=x-pointer.x,vy=y-pointer.y,dist=Math.hypot(vx,vy)
     if(dist<1.5)return
     const speed=dist/Math.max(8,time-pointer.time)
     const steps=Math.min(36,Math.ceil(dist/10))
     const mass=Math.min(13,dist/steps)*(.48+.52*limit(speed/1.25))*(kind==='demo' ? .72 : 1)
     const tx=vx/dist,ty=vy/dist
     for(let i=0;i<steps;i++){
       const f=(i+.5)/steps
       trail.push({x:pointer.x+vx*f,y:pointer.y+vy*f,tx,ty,mass,time:pointer.time+(time-pointer.time)*f})
     }
     if(trail.length>92)trail.splice(0,trail.length-92)
     if(kind==='touch'){
       swiped=true
       glide={x,y,tx,ty,time,speed:limit(speed,1.35)}
     }
   }
   pointer={x,y,time,kind}
 }
 function steer(e,kind){
   if(noMotion.matches)return
   const x=e.clientX,y=e.clientY,time=performance.now()
   demo=null
   contact={x,y,time,kind}
   stroke(x,y,time,kind)
 }
 function depress(e){
   if(noMotion.matches)return
   lastPress={x:e.clientX,y:e.clientY,time:performance.now()}
 }
 const passive={passive:true,capture:true}
 window.addEventListener('pointermove',e=>{
   if(e.pointerType!=='touch'&&e.isPrimary)steer(e,'mouse')
 },passive)
 window.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'&&e.isPrimary){steer(e,'mouse');depress(e)}
 },passive)
 window.addEventListener('pointerout',e=>{
   if(!e.relatedTarget&&e.pointerType!=='touch'){contact=null;pointer=null}
 },passive)
 // Passive touch events continue to arrive after native scrolling cancels
 // pointermove. Never capture the gesture or cancel pan, tap or pinch.
 let touching=false
 function release(){
   touching=false
   if(contact?.kind==='touch')contact.time=performance.now()
 }
 window.addEventListener('touchstart',e=>{
   glide=null
   pointer=null
   touching=e.touches.length===1
   if(!touching){contact=null;return}
   steer(e.touches[0],'touch')
   depress(e.touches[0])
 },passive)
 window.addEventListener('touchmove',e=>{
   if(touching&&e.touches.length===1)steer(e.touches[0],'touch')
 },passive)
 window.addEventListener('touchend',release,passive)
 window.addEventListener('touchcancel',()=>{glide=null;release()},passive)
 window.addEventListener('blur',()=>{contact=pointer=glide=null;touching=false})
 function drift(now){
   if(!touching&&glide){
     const t=now-glide.time
     if(t<300&&pointer?.kind!=='mouse'){
       const d=glide.speed*44*(1-exp(-t/83))
       stroke(glide.x+glide.tx*d,glide.y+glide.ty*d,now,'glide')
     }else glide=null
   }
   // One quiet sweep across the land introduces the interaction on touch screens.
   if(!demo||swiped||touching||now<demo.start)return
   const f=limit((now-demo.start)/1280)
   const map=document.querySelector('.home:not(.byCity) .relief')
   if(!map||scrollY>12||document.querySelector('dialog[open]')){demo=null;return}
   const r=map.getBoundingClientRect()
   const q=.5-.5*cos(f*PI)
   stroke(r.left+r.width*(.32+.39*q),r.top+r.height*(.67-.37*q-.13*sin(q*PI)),now,'demo')
   if(f===1)demo=null
 }
 function press(x,y){
   if(noMotion.matches)return
   const reach=Math.hypot(Math.max(x,width-x),Math.max(y,height-y))
   waves.push({x,y,start:performance.now(),reach:reach+140})
   if(waves.length>3)waves.shift()
 }
 window.addEventListener('click',e=>{
   if(e.detail>0&&e.button===0)press(e.clientX,e.clientY)
   else if(!e.detail&&entered&&e.target.closest('a,button,summary')){
     const r=e.target.getBoundingClientRect()
     const x=r.left+r.width/2,y=r.top+r.height/2
     depress({clientX:x,clientY:y})
     press(x,y)
   }
 },true)
 function updateWater(now){
   if(noMotion.matches){
     waves.length=trail.length=0
     contact=pointer=glide=demo=lastPress=null
   }else drift(now)
   if(contact?.kind==='touch'&&!touching&&now-contact.time>520)contact=null
   if(lastPress&&now-lastPress.time>430)lastPress=null
   while(trail.length&&now-trail[0].time>=lifetime)trail.shift()
   while(waves.length&&now-waves[0].start>=1460)waves.shift()
   for(const w of waves){
     const u=limit((now-w.start)/1460)
     w.radius=w.reach*(1.36*u-.36*u*u)
     w.strength=limit((1-u)*4.5)*(1-.53*u)
   }
 }
 // A single, movable SVG lens bends only the painted pixels of the control.
 // R/G store inverse sampling offsets, zero at the centre and outside the rim.
 const lens=document.getElementById('meniscus')
 const lensImage=document.getElementById('lensMap')
 const displacement=lens.querySelector('feDisplacementMap')
 let focused,lensX,lensY,lensPower=0
 function makeLens(){
   const c=document.createElement('canvas')
   c.width=c.height=136
   const g=c.getContext('2d'),pixels=g.createImageData(136,136)
   for(let y=0,k=0;y<136;y++){
     for(let x=0;x<136;x++,k+=4){
       const u=(x-67.5)/68,v=(y-67.5)/68
       const curve=372*limit(1-u*u-v*v)**2
       pixels.data[k]=128-u*curve
       pixels.data[k+1]=128-v*curve
       pixels.data[k+3]=255
     }
   }
   g.putImageData(pixels,0,0)
   lensImage.setAttribute('href',c.toDataURL())
 }
 makeLens()
 const controls='button:not(#gate,.illustration),a:not(.pin),.pin .plate,.pin i,summary'
 function attribute(node,name,value){
   if(node.getAttribute(name)!==String(value))node.setAttribute(name,value)
 }
 function setLens(target,r,now){
   if(focused!==target){
     focused?.classList.remove('immersed')
     if(focused)for(const child of focused.children)child.style.removeProperty('--bulge')
     focused=target
     lensPower=0
     if(!target)return
     focused.classList.add('immersed')
     lensX=contact.x-r.left
     lensY=contact.y-r.top
   }
   if(!target)return
   const linger=contact.kind==='touch'&&!touching?limit(1-(now-contact.time)/520):1
   const push=lastPress?limit(1-(now-lastPress.time)/430):0
   lensPower+=(linger*(8+push*6)-lensPower)*.32
   lensX+=(contact.x-r.left-lensX)*.46
   lensY+=(contact.y-r.top-lensY)*.46
   // Preserve the outlines of small glyphs. Magnify their vector layer instead.
   const labels=[]
   for(const child of target.children){
     if(!child.matches('b,.icon,.org,strong,span,small,i'))continue
     const box=child.getBoundingClientRect()
     if(!box.width)continue
     const dist=Math.abs(box.left+box.width*.5-r.left-lensX)
     const magnification=1+.054*limit(lensPower/8)*exp(-dist*dist/3800)
     labels.push([child,magnification.toFixed(3)])
   }
   for(const [child,k] of labels){
     if(child.style.getPropertyValue('--bulge')!==k)child.style.setProperty('--bulge',k)
   }
   attribute(lens,'width',Math.ceil(r.width)+96)
   attribute(lens,'height',Math.ceil(r.height)+96)
   attribute(lensImage,'x',Math.round(lensX)-68)
   attribute(lensImage,'y',Math.round(lensY)-68)
   attribute(displacement,'scale',lensPower.toFixed(1))
 }
 function reflections(now){
   if(!entered||shell.inert||noMotion.matches){setLens(null);return}
   const scope=document.querySelector('dialog[open]')||shell
   const hit=contact&&document.elementFromPoint(contact.x,contact.y)
   const target=hit?.closest(controls)
   let rect=null
   const boxes=[]
   for(const el of scope.querySelectorAll(controls)){
     if(el.closest('[inert],.away'))continue
     const r=el.getBoundingClientRect()
     if(!r.width||r.bottom<0||r.top>height||r.right<0||r.left>width)continue
     if(el===target)rect=r
     const pane=el.matches('.option,.plate,.action,#tracks button,.near a,#switchPage,#contact,.return')
     boxes.push({r,el,pane})
   }
   setLens(rect?target:null,rect,now)
   for(const {r,el,pane} of boxes){
     const {left:x,top:y,width:w,height:h}=r
     const active=el===focused
     const cy=y+h/2
     const press=lastPress&&lastPress.x>=x&&lastPress.x<=x+w&&lastPress.y>=y&&lastPress.y<=y+h
       ?limit(1-(now-lastPress.time)/430):0
     const tilt=el.matches('.option,.action,#switchPage,#contact')?h*.08:0
     const inset=el.id==='switchPage'?4:0
     const hot=el.closest('.pin.hot')
     const tint=hot?'255,232,163':'119,255,234'
     // Sample across each control. Even a wave originating outside the button
     // moves the reflection through it, without moving the click target.
     const count=Math.max(3,Math.ceil(w/14))
     let power=0,spot=x+w/2
     const rim=surface.createLinearGradient(x,0,x+w,0)
     for(let i=0;i<=count;i++){
       const px=x+w*i/count
       sample(px,cy)
       let a=.74*energy
       if(contact){
         const d=(px-contact.x)**2+(cy-contact.y)**2
         const near=active?limit(lensPower/8):.36*limit(1-(now-contact.time)/650)
         a+=near*exp(-d/3300)
       }
       if(a>power){power=a;spot=px}
       const sky=limit(.32-.5*yy+.28*xx+.038*oy)
       rim.addColorStop(i/count,'rgba('+tint+','+limit(.041*sky+.165*a,.3).toFixed(3)+')')
     }
     if(!pane&&power<.04&&!press)continue
     surface.save()
     surface.globalAlpha=1
     surface.beginPath()
     surface.moveTo(x+tilt,y+inset)
     surface.lineTo(x+w+tilt,y+inset)
     surface.lineTo(x+w-tilt,y+h-inset)
     surface.lineTo(x-tilt,y+h-inset)
     surface.closePath()
     surface.clip()
     surface.fillStyle=rim
     surface.fillRect(x-tilt,y,w+2*tilt,h)
     surface.fillRect(x-tilt,y+inset,w+2*tilt,1.2)
     surface.fillRect(x-tilt,y+h-inset-1.5,w+2*tilt,1.5)
     if(power>.07||press){
       sample(spot,cy)
       const hx=spot+ox*.52,hy=cy+oy*.45
       const glimmer=surface.createRadialGradient(hx,hy,0,hx,hy,62)
       glimmer.addColorStop(0,'#00152318')
       glimmer.addColorStop(.46,'#02263615')
       glimmer.addColorStop(.7,'rgba('+tint+',.14)')
       glimmer.addColorStop(1,'rgba('+tint+',0)')
       surface.globalAlpha=limit(power*.76+press)
       surface.fillStyle=glimmer
       surface.fillRect(x-tilt,y,w+2*tilt,h)
       surface.globalAlpha=limit(power*.65+press)
       glow(surface,hx,y+inset,10+press*17,hot?'#fff5d4':'#dcffff')
       glow(surface,hx+oy,y+h-inset,7+press*8,'#dbfffb')
     }
     surface.restore()
   }
 }
 // Flexible rules share the same optical samples as the text on either side.
 function rules(){
   const visible=entered&&!shell.inert&&!noMotion.matches&&!document.querySelector('dialog[open]')
   document.body.classList.toggle('surfaceRules',visible)
   if(!visible)return
   for(const el of shell.querySelectorAll('header,footer,.detailsBody')){
     const r=el.getBoundingClientRect()
     const y=el.matches('header')?r.bottom-.5:r.top+.5
     if(!r.width||y< -4||y>height+4)continue
     const stops=Math.ceil(r.width/14)
     const line=surface.createLinearGradient(r.left,0,r.right,0)
     surface.beginPath()
     for(let i=0;i<=stops;i++){
       const t=i/stops,x=r.left+r.width*t
       sample(x,y)
       const lift=oy*(.21+.29*energy)
       const a=limit(.22+.43*energy+(el.tagName==='DIV'?0:.63*limit(1-t*8)))
       line.addColorStop(t,'rgba(154,245,236,'+a.toFixed(3)+')')
       surface.lineTo(x,y+lift)
     }
     surface.strokeStyle=line
     surface.globalAlpha=1
     surface.lineWidth=1
     surface.stroke()
   }
 }
 function wake(now){
   if(!surface)return
   surface.clearRect(0,0,width,height)
   rules()
   reflections(now)
   if(noMotion.matches)return
   if(trail.length||waves.length){
     surface.globalAlpha=focused ? .40 : .57
     surface.drawImage(caustic,0,0,cols*pitch,rows*pitch)
   }
   if(contact){
     const age=limit((now-contact.time)/480)
     surface.globalAlpha=.12*(1-age)
     glow(surface,contact.x,contact.y,23,'#8affeb')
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
     carryContent(time)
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
   if(coarse.matches&&!swiped&&!noMotion.matches)demo={start:departure+1740}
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
 // Returning from the archive restores the route without another loading gate.
 const address=new URL(location.href)
 const fromDesk = address.searchParams.get('from')==='desk'
 if(fromDesk||address.searchParams.get('from')==='archive'){
   if(!fromDesk){
     address.searchParams.delete('from')
     history.replaceState(history.state,'',address)
   }
   entered=true
   departure=performance.now()-1000
   gate.remove()
   document.body.classList.remove('waiting')
   shell.inert=false
   if(!fromDesk)document.dispatchEvent(new Event('enterPortfolio'))
 }else prepare()
 resize()
})()
