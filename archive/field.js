// A single set of closed filaments, parameterized by angle and depth.
// 0: aperture · 1: evidence knot · 2: passage · 3: reading margin
function createField(canvas){
 const g=canvas.getContext('2d',{alpha:false}),{sin,cos,min,max,PI}=Math,tau=PI*2
 let w,h,u,t,pointerX=.5,pointerY=.5,x=.5,y=.5,light=0
 const rand=n=>Math.abs(sin(n*23.57+1)*2345.74)%1
 const mix=(a,b,k)=>a+(b-a)*k
 addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return
   pointerX=e.clientX/innerWidth;pointerY=e.clientY/innerHeight;light=1
 })
 function line(a,b,c,d,alpha=.5,width=.75){
   g.beginPath();g.moveTo(a,b);g.lineTo(c,d);stroke(alpha,width)
 }
 function stroke(alpha,width=.75){
   g.lineWidth=width;g.strokeStyle='rgba(246,246,246,'+alpha+')';g.stroke()
 }
 function dot(a,b,r,alpha=1){
   g.fillStyle='rgba(255,255,255,'+alpha+')';g.beginPath();g.arc(a,b,r,0,tau);g.fill()
 }
 function shine(a,b,r,alpha){
   const fill=g.createRadialGradient(a,b,0,a,b,r)
   fill.addColorStop(0,'rgba(255,255,255,'+alpha+')')
   fill.addColorStop(.2,'rgba(255,255,255,'+alpha*.32+')')
   fill.addColorStop(1,'rgba(255,255,255,0)')
   g.fillStyle=fill;g.fillRect(a-r,b-r,2*r,2*r)
 }
 const angles=Array.from({length:145},(_,j)=>{
   const a=tau*j/144
   return [a,cos(a),sin(a),sin(3*a),cos(2*a)]
 })
 function shape(s){
   const m=s.form,open=min(1,m),dive=max(0,min(1,m-1)),end=max(0,m-2)
   const small=w<700,focus=s.focus,travel=s.pos,side=small?-.093:.023
   const centerX=w*mix(.5,side,end),centerY=h*mix(mix(.477,small?.555:.505,open),.5,end)
   const eye=min(w*(small?.416:.206),h*.4),orb=min(w*(small?.19:.205),h*.323)
   const scroll=(travel*.167%1+1)%1,dx=(x-.5)*u,dy=(y-.5)*u
   const count=small?72:108
   for(let i=0;i<count;i++){
     const f=i/count,k=f*tau,v=f*2-1
     const depth=(f+scroll)%1,twist=.13*t+.25*travel+depth*2.2
     const radius=u*.105*Math.exp(depth*2.46)
     const spin=k*.65+t*.22,tilt=sin(k+t*.3)
     const alpha=mix(mix(.15+.55*(1-f)**2,.28+.37*Math.abs(v),open),sin(PI*depth)**.6*.57,dive)
     const offset=sin(t*.37+k*1.4)*.048
     g.beginPath()
     for(const [a,c,b,b3,c2] of angles){
       let ax=0,ay=0
       if(open<1){
         // The outer lashes bloom into an asymmetric folded ribbon.
         const lift=sin(t*.35+4*f+a*2)
         ax=eye*(c*(.9+.47*f)+b*.18*f*lift)
         ay=eye*(b*(.39+.52*f-.115*c2)+.23*f*sin(3*a+t*.3+f*3)+.065*c*f)
       }
       if(open>0&&(dive<1||end)){
         const wave=sin(3*a+spin*1.63),r=orb*(.81+.13*wave+.09*c2+.08*tilt)
         const hx=r*(c*(.79+.21*cos(spin))+b3*.13+v*.18)+dx*.14*v
         const hy=r*(b*(.78+.26*tilt)+.26*c*sin(spin)+.17*sin(2*a+k+t*.3))+dy*.13*v
         ax=mix(ax,hx,open);ay=mix(ay,hy,open)
       }
       if(dive){
         const r=radius*(1+.102*sin(4*a+twist*2)+.095*cos(3*a+twist*4))
         const hx=r*c*(1.14+.09*sin(twist))+dx*(.18-.32*depth)
         const hy=r*b+u*(offset*.6-.245*(1-depth)**2)+dy*(.12-.26*depth)
         const amount=dive*(1-end)
         ax=mix(ax,hx,amount);ay=mix(ay,hy,amount)
       }
       g.lineTo(centerX+ax,centerY+ay)
     }
     g.closePath()
     stroke(alpha*(1-focus*.78)*(1-end*.3),i%13===0?1.05:.64)
   }
   if(open<1)iris(centerX,centerY,eye,s,1-open)
   if(dive>0&&end<1){
     g.save();g.globalAlpha=dive*(1-end)
     const holeX=w*.5+dx*.18,holeY=h*.255+dy*.12
     shine(holeX,holeY,75,.24)
     for(let j=0;j<3;j++){
       g.beginPath();g.moveTo(holeX,holeY)
       g.bezierCurveTo(w*.52,h*.47,w*.37+j*60,h*.6,w*.5+(j-1)*w*.18,h*1.2)
       stroke(.5-j*.11,.82)
     }
     g.restore()
   }
 }
 function iris(cx,cy,size,s,alpha){
   g.save();g.globalAlpha=alpha;g.translate(cx,cy)
   const r=size*.405
   g.translate((x-.5)*r*.19,(y-.5)*r*.16)
   const shineLevel=s.ready?1:.23
   g.globalAlpha=alpha*shineLevel
   for(let i=0;i<810;i++){
     const a=i*tau/810,inner=r*(.365+.15*rand(i)),outer=r*(.68+.32*rand(i+22))
     const b=a+.06*sin(13*a+t*.46)+.065*sin(34*a-t*.2)
     g.beginPath();g.moveTo(inner*cos(a),inner*sin(a))
     g.quadraticCurveTo(r*.68*cos(b),r*.68*sin(b),outer*cos(a),outer*sin(a))
     stroke(.18+.65*rand(i+6),.3+rand(i+16)*.78)
   }
   for(let i=0;i<8;i++){g.beginPath();g.arc(0,0,r*(.35+.013*i),0,tau);stroke(.52-i*.05)}
   shine(0,0,r*.98,.31);g.fillStyle='#030303';g.beginPath();g.arc(0,0,.345*r,0,tau);g.fill()
   shine(-r*.39,-r*.4,r*.27,.86)
   if(s.ready){
     const a=1+.12*sin(t*1.8)
     shine(0,0,r*.33,.77);dot(0,0,r*.026*a)
     line(-r*.17,0,r*.17,0,.9);line(0,-r*.17,0,r*.17,.9)
   }
   g.restore()
 }

 function connections(s){
   const points=s.points(),known=points.filter(p=>p.done)
   for(let i=1;i<known.length;i++){
     const a=known[i-1],b=known[i]
     g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(w*.5,h*.5,b.x,b.y);stroke(.65)
   }
   points.forEach(({x:a,y:b,hot,done,side},i)=>{
     const level=hot?1:done?.68:.32
     const cx=w*.5,cy=h*(w<700?.555:.505)
     const width=hot?15:6
     for(let j=0;j<width;j++){
       const amp=u*.115*sin(t*.54+i+j/width*2.6)
       g.beginPath();g.moveTo(a,b)
       g.bezierCurveTo(a-side*w*.115,b,cx+side*u*.185,cy+amp*2,cx,cy)
       stroke(level*(j===0?1:.46),.77)
     }
     dot(a,b,hot?3:2);if(hot||done)shine(a,b,20,.55)
   })
 }
 function edge(s){
   // Extend real text baselines; measure after layout so nodes never detach.
   const spans=document.querySelectorAll('section:not([hidden]) .wire,header .wire')
   for(let el of spans){
     const b=el.getBoundingClientRect()
     if(!b.width||b.top<0||b.bottom>h)continue
     const sign=b.left+b.width/2<w/2?-1:1,a=sign<0?b.left:b.right
     for(let j=0;j<5;j++){
       g.beginPath();g.moveTo(a,b.bottom)
       g.bezierCurveTo(a+sign*60,b.bottom,a+sign*130,b.bottom+sin(t*.55+j*.3)*h*.18,sign<0?-20:w+20,b.bottom+cos(t*.5+j*.4)*80)
       stroke(.22)
     }
   }
 }
 return (s,now)=>{
   t=s.reduce?0:now/1000
   w=innerWidth;h=innerHeight;u=min(w,h)
   const ratio=min(1.65,devicePixelRatio)
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   }
   g.setTransform(ratio,0,0,ratio,0,0)
   g.fillStyle='#050505';g.fillRect(0,0,w,h)
   x=s.reduce?.5:mix(x,pointerX,.073);y=s.reduce?.5:mix(y,pointerY,.073)
   for(let i=0;i<260;i++)dot(w*rand(i),h*rand(i+366),.25+rand(100+i)*.72,.26+.19*sin(i+t*.66))
   g.save()
   if(s.zoom){g.translate(w/2,h*.477);g.scale(1+s.zoom,1+s.zoom);g.translate(-w/2,-h*.477)}
   shape(s);g.restore()
   if(s.phase==='board'){g.save();g.globalAlpha=max(0,1-Math.abs(s.form-1)*2)*(1-s.focus*.64);connections(s);g.restore()}
   if(s.phase==='gate'&&w>=700){
     const left=document.querySelector('h1 span').getBoundingClientRect()
     const right=document.querySelector('h1 span:last-child').getBoundingClientRect()
     for(const [a,b,sign] of [[left.right,left.bottom-12,1],[right.left,right.bottom-12,-1]]){
       for(let j=0;j<8;j++){
         g.beginPath();g.moveTo(a,b)
         g.bezierCurveTo(a+sign*82,b,w/2-sign*90,h*(.55+.08*sin(t*.43+j*.28)),w/2,h*.66)
         stroke(.17*(1-s.form))
       }
     }
   }
   edge(s)
   if(light&&!s.reduce){
     shine(x*w,y*h,u*.21,.08)
     line(x*w-7,y*h,x*w+7,y*h,.7);line(x*w,y*h-7,x*w,y*h+7,.7)
   }
 }
}
