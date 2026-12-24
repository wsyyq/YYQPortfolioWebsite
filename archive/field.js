// A single set of closed filaments, parameterized by angle and depth.
// 0: aperture · 1: evidence knot · 2: passage · 3: suspended ink
function createField(canvas){
 const g=canvas.getContext('2d',{alpha:false}),{sin,cos,min,max,PI}=Math,tau=PI*2
 let w,h,u,t,inkLevel=246,pointerX=.5,pointerY=.5,x=.5,y=.5,light=0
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
   g.lineWidth=width;g.strokeStyle='rgba('+inkLevel+','+inkLevel+','+inkLevel+','+alpha+')';g.stroke()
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
 // Read glyphs once per change. Each opaque run becomes an independent strand.
 const mask=document.createElement('canvas'),ink=mask.getContext('2d',{willReadFrequently:true})
 const flows=new Map()
 function sample(el){
   const css=getComputedStyle(el),size=80,pad=16
   const font=css.fontStyle+' '+css.fontWeight+' '+size+'px '+css.fontFamily
   const tracking=(parseFloat(css.letterSpacing)||0)*size/parseFloat(css.fontSize)+'px'
   ink.font=font;ink.letterSpacing=tracking
   const width=Math.ceil(ink.measureText(el.textContent).width)||1
   mask.width=width+2*pad;mask.height=size+2*pad
   ink.font=font;ink.letterSpacing=tracking;ink.textBaseline='middle'
   ink.fillText(el.textContent,pad,mask.height/2)
   const {data}=ink.getImageData(0,0,mask.width,mask.height),runs=[]
   for(let row=1;row<mask.height;row+=2){
     let start=-1
     for(let col=0;col<=mask.width;col++){
       if(col<mask.width&&data[(row*mask.width+col)*4+3]>70){
         if(start<0)start=col
       }else if(start>=0){
         runs.push([(start+col-2*pad)/2/width-.5,(row-pad)/size-.5,(col-start)/width])
         start=-1
       }
     }
   }
   return runs
 }
 function box(el){
   const r=el.getBoundingClientRect(),css=getComputedStyle(el)
   return [r.left+r.width/2,r.top+(r.height-parseFloat(css.paddingBottom))/2,r.width,parseFloat(css.fontSize)]
 }
 function morph(nodes,mode,reduce){
   for(const el of nodes){
     if(reduce)continue
     flows.set(el,{mode,start:performance.now(),from:sample(el),rect:box(el)})
     el.style.opacity=0
   }
 }
 // Split all six labels where they actually sit, then trace the same
 // quadratic curves on both sides of each moving stroke for curved tails.
 function gather(cards,seal){
   const groups=cards.map(card=>{
     const el=card.querySelector('strong')
     return {el,runs:sample(el)}
   })
   return {k:0,seal,groups}
 }
 function confluence({k,seal,groups}){
   const [tx,ty]=box(seal)
   const bez=(a,b,c,q)=>mix(mix(a,b,q),mix(b,c,q),q)
   groups.forEach(({el,runs},n)=>{
     const [cx,cy,width,size]=box(el)
     const side=cx<tx?-1:1
     g.beginPath()
     runs.forEach(([rx,ry,rw],i)=>{
       const seed=rand(i+n*321)
       const q=min(1,max(0,(k-seed*.31)/.64))
       if(q>=1)return
       const x0=cx+width*rx,y0=cy+size*ry
       const x1=tx+side*(.08+.12*(n>>1)+seed*.05)*w+ry*size
       const y1=ty+(cy-ty)*(.07+.28*seed)
       const tail=max(0,q-(.025+.15*rand(i))*sin(PI*q))
       const r=rw*width/2*(1-q)
       g.moveTo(bez(x0,x1,tx,tail)-r,bez(y0,y1,ty,tail))
       g.lineTo(bez(x0,x1,tx,q)+r,bez(y0,y1,ty,q))
     })
     stroke(.85-.54*sin(PI*k),max(.52,size/46))
   })
   shine(tx,ty,u*.16,k*k*.9)
 }
 function lettering(now,s){
   for(const [el,flow] of flows){
     const {mode,start,from,rect}=flow,swap=mode==='switch',sink=mode==='sink'
     const p=max(0,(now-start)/(swap?760:sink?930:850))
     if(p>=1||s.reduce||!from.length||!el.getClientRects().length){
       el.style.opacity='';flows.delete(el);continue
     }
     if(swap&&!flow.to&&p>.36)flow.to=sample(el)
     const out=swap&&p>.5&&flow.to?.length,points=out?flow.to:from
     const dest=swap?box(el):rect
     const fade=swap?min(1,(1-p)*6):min(1,(1-p)*4)
     if(swap)el.style.opacity=1-fade
     g.save();g.globalAlpha=fade;g.beginPath()
     for(let i=0;i<points.length;i++){
       const [rx,ry,rw]=points[i],seed=rand(i),q=min(1,max(0,p*1.12-.12*seed))
       let X=rect[0]+rx*rect[2],Y=rect[1]+ry*rect[3],L=rect[2]*rw/2,A=0
       if(swap){
         const bend=sin(PI*p)**2,src=out?dest:rect
         X=mix(src[0]+rx*src[2],dest[0]+rx*dest[2]*1.6,bend)
         Y=mix(src[1]+ry*src[3],dest[1]+sin(rx*7+seed*.7+p*4)*dest[3]*.43+ry*16,bend)
         L=rw*src[2]/2+bend*(4+seed*19)
         A=bend*.34*cos(rx*7+seed*.7+p*4)
       }else if(sink){
         const dx=X-w/2,dy=Y-h*.477
         const r=Math.hypot(dx,dy),k=min(1,q*q*(1.9-.85*r/Math.hypot(w,h)))
         A=k*(4.5-2*r/w)+k*ry*.6
         X=w/2+(dx*cos(A)-dy*sin(A))*(1-k)
         Y=h*.477+(dy*cos(A)+dx*sin(A))*(1-k)
         L=(L+sin(PI*k)*(9+seed*24))*(1-k)
       }else{
         const theta=i*2.399963
         const distance=Math.hypot(w,h)*q*q*(.6+seed)
         A=theta*min(1,q*4)
         X+=distance*cos(theta);Y+=distance*sin(theta)
         L+=sin(PI*q)**2*(10+seed*83)
       }
       const a=cos(A)*L,b=sin(A)*L
       g.moveTo(X-a,Y-b);g.lineTo(X+a,Y+b)
     }
     const thickness=max(.72,(out?dest:rect)[3]/44)
     stroke(.92,sink?mix(thickness,.55,min(1,p*3)):thickness);g.restore()
   }
 }
 function shape(s,loss){
   const m=s.form,open=min(1,m),dive=max(0,min(1,m-1)),end=max(0,m-2)
   const small=w<700,focus=s.focus,travel=s.pos
   const centerX=w*.5,centerY=h*mix(mix(.477,small?.555:.505,open),.5,end)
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
     let j=0,release=0,tx,ty,vx,vy
     for(const [a,c,b,b3,c2] of angles){
       let ax=0,ay=0
       if(open<1){
         // The outer lashes bloom into an asymmetric folded ribbon.
         const lift=sin(t*.35+4*f+a*2)
         ax=eye*(c*(.9+.47*f)+b*.18*f*lift)
         ay=eye*(b*(.39+.52*f-.115*c2)+.23*f*sin(3*a+t*.3+f*3)+.065*c*f)
       }
       if(open>0&&dive<1){
         const wave=sin(3*a+spin*1.63),r=orb*(.81+.13*wave+.09*c2+.08*tilt)
         const hx=r*(c*(.79+.21*cos(spin))+b3*.13+v*.18)+dx*.14*v
         const hy=r*(b*(.78+.26*tilt)+.26*c*sin(spin)+.17*sin(2*a+k+t*.3))+dy*.13*v
         ax=mix(ax,hx,open);ay=mix(ay,hy,open)
       }
       if(dive){
         const r=radius*(1+.102*sin(4*a+twist*2)+.095*cos(3*a+twist*4))
         const hx=r*c*(1.14+.09*sin(twist))+dx*(.18-.32*depth)
         const hy=r*b+u*(offset*.6-.245*(1-depth)**2)+dy*(.12-.26*depth)
         const amount=dive
         ax=mix(ax,hx,amount);ay=mix(ay,hy,amount)
       }
       if(s.pull){
         const bend=s.pull*(3.8-2.5*Math.hypot(ax,ay)/eye+.25*sin(a*4+k))
         const scale=1-s.pull*.42
         ;[ax,ay]=[scale*(ax*cos(bend)-ay*sin(bend)),scale*(ay*cos(bend)+ax*sin(bend))]
       }
       // Split the ring into short arcs. Keep a stable destination per arc so
       // reversing the scrubber reassembles the same fibres, without popping.
       if(loss>0){
         const part=j%12
         if(j&&part===0&&!release)g.lineTo(centerX+ax,centerY+ay)
         if(!part){
           const id=i*37+j/12
           release=min(1,max(0,(loss-.68*rand(id))/.32))
           release=release*release*(3-2*release)
           const theta=rand(id+401)*tau+t*.09*sin(id)
           const length=(.009+.061*rand(id+173))*u
           vx=cos(theta)*length;vy=sin(theta)*length
           tx=w*(rand(id+381)-.5)+u*.04*sin(t*.42+id)
           ty=h*(rand(id+283)-.5)+u*.055*cos(t*.31+id)
         }
         ax=mix(ax,tx+vx*(part/11-.5),release)
         ay=mix(ay,ty+vy*(part/11-.5),release)
         if(!part)g.moveTo(centerX+ax,centerY+ay)
       }
       g.lineTo(centerX+ax,centerY+ay);j++
     }
     if(!loss)g.closePath()
     stroke(mix(alpha*(1-focus*.78),.105+.29*rand(i),loss),i%13===0?1.05:.64)
   }
   if(open<1)iris(centerX,centerY,eye,s,1-open)
   if(dive>0&&end<1){
     g.save();g.globalAlpha=dive*(1-end)*(1-loss)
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
   const pull=s.pull||0
   const r=size*.405*(1+.6*pull)
   g.translate((x-.5)*r*.19,(y-.5)*r*.16)
   const shineLevel=s.ready?1:.23
   g.globalAlpha=alpha*shineLevel
   for(let i=0;i<810;i++){
     const a=i*tau/810,inner=r*(.365+.15*rand(i)),outer=r*(.68+.32*rand(i+22))
     const b=a+pull*.91+.06*sin(13*a+t*.46)+.065*sin(34*a-t*.2)
     g.beginPath();g.moveTo(inner*cos(a+pull*1.45),inner*sin(a+pull*1.45))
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
 function draw(s,now){
   t=s.reduce?0:now/1000
   w=innerWidth;h=innerHeight;u=min(w,h)
   const ratio=min(1.65,devicePixelRatio)
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   }
   g.setTransform(ratio,0,0,ratio,0,0)
   const end=max(0,s.form-2)
   const loss=s.progress*.86+(1-s.progress*.86)*end
   if(loss){
     const sky=g.createRadialGradient(w*.5,h*.26,0,w*.5,h*.26,Math.hypot(w,h)*.75)
     const gray=v=>'hsl(0 0% '+mix(2+v*s.progress,97,end)+'%)'
     sky.addColorStop(0,gray(96));sky.addColorStop(.27,gray(53));sky.addColorStop(1,gray(9))
     g.fillStyle=sky
   }else g.fillStyle='#050505'
   g.fillRect(0,0,w,h)
   // Separate foreground ink from the background exposure.
   const dark=end>.48
   document.body.classList.toggle('paper',dark)
   inkLevel=Math.round(mix(246,14,end))
   x=s.reduce?.5:mix(x,pointerX,.073);y=s.reduce?.5:mix(y,pointerY,.073)
   for(let i=0;i<260;i++)dot(w*rand(i),h*rand(i+366),.25+rand(100+i)*.72,.26+.19*sin(i+t*.66))
   g.save()
   if(s.zoom){g.translate(w/2,h*.477);g.scale(1+s.zoom,1+s.zoom);g.translate(-w/2,-h*.477)}
   if(s.merge){
     const p=s.merge.k,[tx,ty]=box(s.merge.seal)
     g.translate((tx-w/2)*p,(ty-h/2)*p)
     g.translate(w/2,h/2);g.scale(1-p,1-p);g.translate(-w/2,-h/2)
     g.globalAlpha=(1-p)**2
   }
   shape(s,loss);g.restore()
   inkLevel=246
   if(loss){
     const veil=g.createLinearGradient(0,0,0,h)
     const tint=a=>'rgba('+ (dark?'247,247,247,':'5,5,5,')+a*loss+')'
     veil.addColorStop(0,tint(.94));veil.addColorStop(.12,tint(.64))
     veil.addColorStop(.27,tint(0));veil.addColorStop(.74,tint(0))
     veil.addColorStop(.9,tint(.57));veil.addColorStop(1,tint(.83))
     g.fillStyle=veil;g.fillRect(0,0,w,h)
   }
   if(s.merge)confluence(s.merge)
   else if(s.phase==='board'){g.save();g.globalAlpha=max(0,1-Math.abs(s.form-1)*2)*(1-s.focus*.64);connections(s);g.restore()}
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
   if(!loss&&!s.merge)edge(s)
   lettering(now,s)
   if(light&&!s.reduce){
     shine(x*w,y*h,u*.21,.08)
     line(x*w-7,y*h,x*w+7,y*h,.7);line(x*w,y*h-7,x*w,y*h+7,.7)
   }
 }
 draw.gather=gather
 draw.morph=morph
 return draw
}
