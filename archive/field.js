// A single set of closed filaments, parameterized by angle and depth.
// 0: aperture · 1: evidence knot · 2: passage · 3: suspended ink
function createField(canvas){
 const g=canvas.getContext('2d',{alpha:false}),{sin,cos,min,max,PI}=Math,tau=PI*2
 let w,h,u,t,inkLevel=246,pointerX=.5,pointerY=.5,x=.5,y=.5,light=0
 const rand=n=>Math.abs(sin(n*23.57+1)*2345.74)%1
 const mix=(a,b,k)=>a+(b-a)*k
 addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||innerWidth<32||innerHeight<32)return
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
 // Each symbol has its own clock; no full-frame random flashes or changes to DOM text.
 const alphabet='01/|:·+<>=?%#[]{}QY_»∆∴×'
 const code=(seed,time)=>alphabet[Math.floor(rand(139*seed+Math.floor(time*(4+rand(seed)*6)))*alphabet.length)]
 let traceStart=null,tracePhase=''
 function residue(s,now){
   if(s.reduce||s.merge||s.form>1.02||s.pull>.04||!['gate','board'].includes(s.phase))return
   if(tracePhase!==s.phase||traceStart===null){tracePhase=s.phase;traceStart=now}
   const age=now-traceStart
   const gate=s.phase==='gate', small=w<700, n=small?10:22
   const cx=w/2,cy=h*(gate?.477:small?.555:.505),radius=gate?min(w*(small?.416:.206),h*.4):min(w*(small?.19:.205),h*.323)
   g.save();g.textAlign='center';g.textBaseline='middle';g.font=(small?10:12)+'px Consolas,monospace'
   g.globalAlpha=1-s.focus*.87
   for(let i=0;i<n;i++){
     const a=i*2.39996+t*(.08+.03*rand(i)),dist=.85+rand(14+i)*.54
     let xx=cx+cos(a)*radius*dist*(gate?1.09:.98),yy=cy+sin(a)*radius*dist*(gate?.78:1.05)
     if(gate&&Math.abs(xx-cx)>.73*radius&&Math.abs(yy-cy)<radius*.36)continue
     if(yy<h*.155||yy>h*.812)continue
     const delta=Math.hypot(x*w-xx,y*h-yy),push=max(0,1-delta/(u*.26))
     xx+=(xx-x*w)*push*.26;yy+=(yy-y*h)*push*.26
     const local=age-120-rand(39+i)*580
     if(local<0)continue
     // A small horizontal sync tear precedes each glyph, not a full-screen flash.
     if(local<184){
       const burst=sin(PI*local/184)
       for(let j=0;j<3;j++){
         const yBand=yy+(j-1)*3,xShift=(rand(16*j+i)-.5)*16
         g.fillStyle='rgba(4,4,4,'+burst*.52+')'
         g.fillRect(xx-20+xShift,yBand,40,1.7)
         line(xx-18+xShift,yBand,xx+19+xShift,yBand,burst*.28,.65)
       }
     }
     const reveal=smooth01((local-95)/580)
     if(!reveal)continue
     const a1=(.23+.24*(1+sin(i*7+t*2.35))*.5+push*.45)*reveal
     g.fillStyle=`rgba(238,238,238,${a1})`
     const num=small?2:2+Math.floor(rand(i)*4)
     let text='';for(let j=0;j<num;j++)text+=code(i*12+j,t*.54)
     g.fillText(text,xx,yy)
     if(i%3===1)line(xx+15,yy,xx+21+rand(i)*17,yy,a1*.7,.6)
   }
   if(gate){
     const r=radius*.52,px=cx+(x-.5)*r*.15,py=cy+(y-.5)*r*.12
     g.translate(px,py)
     for(let k=0;k<96;k++){
       const a=k*tau/96+t*.035, len=k%12===0?8:k%4===0?4:1.5
       line(r*cos(a),r*sin(a),(r+len)*cos(a),(r+len)*sin(a),k%12===0?.78:.32,.7)
     }
     for(let j=0;j<3;j++){
       g.beginPath();const a=t*.16+j*tau/3
       g.arc(0,0,max(0,r-5),a,a+.9+.22*j);stroke(.44,.55)
     }
   }
   g.restore()
 }
 function decodeBand(start,end,p,now,mode){
   const sw=mode==='switch',phase=sw?p:p*1.58
   if(phase<.06||phase>.9)return
   const amount=sin(PI*(phase-.06)/.84),k=sw?1-(1-p)**3:phase*.65
   const dx=mix(start[0],end[0],k),dy=mix(start[1],end[1],k),sz=mix(start[3],end[3],k),width=mix(start[2],end[2],k)
   const fs=min(29,max(11,sz*.45)),num=min(42,max(5,Math.round(width/(fs*.64))))
   g.save();g.textAlign='center';g.textBaseline='middle';g.font='400 '+fs+'px Consolas,monospace'
   for(let i=0;i<num;i++){
     const f=(i+.5)/num-.5,band=sin(f*7+phase*4)*sz*.45,xx=dx+f*width*(1+.47*amount),yy=dy+band*amount+(rand(i)-.5)*sz*.44
     g.fillStyle=`rgba(248,248,248,${amount*(.55+.45*rand(7+i))})`
     g.fillText(code(i+72,now/590),xx,yy)
     if(i%3===0)line(xx,yy-fs*.63,xx+amount*fs*1.7,yy-fs*.63,.45*amount,.7)
   }
   g.restore()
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
     stroke(.92*(1-.52*sin(PI*p)**2),sink?mix(thickness,.55,min(1,p*3)):thickness);g.restore()
     const aim=swap?dest:sink?[w*.5,h*.477,24,12]:[rect[0],rect[1],rect[2]*1.9,rect[3]]
     decodeBand(rect,aim,p,now,mode)
   }
 }
 // Depth is a function of timeline position, never a free-running particle clock.
 // A stroke's bright tip sits at the present depth; its tail samples the past.
 const fibres=Array.from({length:224},(_,i)=>({angle:i*2.399963,depth:rand(i+706),drift:rand(i+75)-.5,weight:rand(i+97)}))
 function passage(s,dive,end){
   if(s.reduce||!dive||end>=1||s.phase==='reward')return
   const velocity=s.velocity||0, intensity=min(1,Math.abs(velocity)/(s.rewinding?4.8:1.05)),direction=Math.sign(velocity)
   const n=w<700?104:fibres.length, travel=s.pos*.64
   const cx=w*(.5+.027*sin(s.pos*.99))+(x-.5)*u*.125
   const cy=h*.265+u*.035*sin(s.pos*.81)+(y-.5)*u*.075
   const extent=Math.hypot(w,h)*.77
   g.save();g.globalAlpha=dive*(1-end)*(1-end)
   // Sparse longitudinal guide filaments reveal the tunnel even when paused.
   for(let i=0;i<24;i++){
     const a=i*tau/24+s.pos*.085, k=.09*sin(a*3+s.pos*.41)
     g.beginPath();g.moveTo(cx+cos(a)*u*.044,cy+sin(a)*u*.044)
     g.quadraticCurveTo(cx+cos(a+k)*extent*.34,cy+sin(a+k)*extent*.34,cx+cos(a-k*.33)*extent,cy+sin(a-k*.33)*extent)
     stroke(.075+.13*intensity,.65)
   }
   for(let i=0;i<n;i++){
     const f=fibres[i],z=((f.depth+travel)%1+1)%1
     const fade=min(1,z*8,(1-z)*6),r=u*.045+extent*z*z*z
     const angle=f.angle+.085*s.pos+f.drift*.28*z
     const length=(.004+.17*intensity**1.25)*(.56+.86*f.weight)
     const past=max(0,min(1,z-direction*length)),r0=u*.045+extent*past**3
     const a0=angle-(z-past)*(.134+f.drift*.28)
     const X=cx+r*cos(angle),Y=cy+r*sin(angle),X0=cx+r0*cos(a0),Y0=cy+r0*sin(a0)
     if(X<0&&X0<0||X>w&&X0>w||Y<0&&Y0<0||Y>h&&Y0>h)continue
     const lum=fade*(.18+.78*intensity)*(.36+.64*f.weight)
     const thick=.42+f.weight*.63+intensity*.65*z
     // Three tapering sections instead of a full-screen blur or per-ray gradient.
     const dx=X-X0,dy=Y-Y0
     line(X0,Y0,X0+dx*.55,Y0+dy*.55,lum*.22,thick*.65)
     line(X0+dx*.55,Y0+dy*.55,X-dx*.13,Y-dy*.13,lum*.54,thick*.87)
     line(X-dx*.13,Y-dy*.13,X,Y,lum,thick)
     if(f.weight>.53)dot(X,Y,thick*.83,lum)
   }
   shine(cx,cy,u*(.047+.093*intensity),.17+.34*intensity)
   g.restore()
 }
 // Screen-space projection of one reversible passage. Increasing p always moves
 // towards the observer; only a return traverses these coordinates backwards.
 const smooth01=v=>{const q=min(1,max(0,v));return q*q*(3-2*q)}
 function portal(p,dir,cx,cy,kind,alpha){
   if(alpha<=.001)return
   const eye=kind==='iris',wide=kind==='sheet',N=w<700?62:114
   const distance=p*(eye?1.72:wide?1.07:.84),extent=Math.hypot(w,h)*.74
   const at=z=>u*.014+extent*(Math.exp(z*3.65)-1)/37.47
   g.save();g.globalAlpha=alpha
   for(let j=0;j<19;j++){
     const q=(j/19+distance)%1,r=at(q),angle=.13*distance+.36*q
     g.beginPath();g.ellipse(cx,cy,r*(1+.08*q),r,angle,0,tau)
     stroke((j%5===0?.4:.135)*sin(q*PI),.46+q*.74)
   }
   for(let j=0;j<N;j++){
     const f=fibres[j],z=(f.depth+distance)%1
     const a=f.angle+f.drift*.24+.11*z
     const z0=min(1,max(0,z-dir*(.055+.17*f.weight)))
     const r=at(z),r0=at(z0),a0=a+.11*(z0-z)
     const X=cx+cos(a)*r,Y=cy+sin(a)*r,X0=cx+cos(a0)*r0,Y0=cy+sin(a0)*r0
     const xm=mix(X0,X,.72),ym=mix(Y0,Y,.72),strength=(.35+.62*f.weight)*min(1,z*10,(1-z)*8)
     line(X0,Y0,xm,ym,strength*.37,.52+z*.34)
     line(xm,ym,X,Y,strength,.62+z*.95)
   }
   if(inkLevel>120)shine(cx,cy,u*.13,.23)
   g.restore()
 }
 function throughEye(s,route){
   const p=route.p, size=min(w*(w<700?.416:.206),h*.4), pupil=size*.405*.345
   const cx=w/2,cy=h*.477,aim=smooth01(p/.28)
   const ox=x,oy=y
   x=mix(ox,.5,aim);y=mix(oy,.5,aim)
   // Scale the iris until the pupil covers the furthest corner. The next scene
   // appears inside the hole on a separate plane, never by shrinking the eye.
   const limit=Math.hypot(w*.51,h*.54)/pupil*1.08
   const scale=Math.pow(limit,min(1,(p/.73)**1.65))
   const radius=pupil*scale
   if(p<.73){
     g.save();g.translate(cx,cy);g.scale(scale,scale);g.translate(-cx,-cy)
     shape({...s,form:0,focus:0,zoom:0,pull:0,aperture:p},0);g.restore()
   }
   const arrived=smooth01((p-.5)/.5)
   g.save();g.beginPath();g.arc(cx,cy,radius,0,tau);g.clip()
   g.fillStyle=`rgba(5,5,5,${smooth01(p/.24)})`;g.fillRect(0,0,w,h)
   if(arrived>0){
     const scaleIn=.055+.945*arrived
     g.save();g.translate(cx,cy);g.scale(scaleIn,scaleIn);g.translate(-cx,-cy)
     g.globalAlpha=arrived;shape({...s,form:1,focus:0,pull:0},0);g.restore()
   }
   portal(p,route.dir,cx,cy,'iris',smooth01(p/.29)*(1-smooth01((p-.65)/.35)))
   g.restore();x=ox;y=oy
 }
 function shape(s,loss){
   const m=s.form,open=min(1,m),dive=max(0,min(1,m-1)),end=max(0,m-2)
   const small=w<700,focus=s.focus,travel=s.pos
   const centerX=w*.5,centerY=h*mix(mix(.477,small?.555:.505,open),.5,end)
   const eye=min(w*(small?.416:.206),h*.4),orb=min(w*(small?.19:.205),h*.323)
   const scroll=((travel*.64+end*.48)%1+1)%1,dx=(x-.5)*u,dy=(y-.5)*u
   const count=small?56:104
   const rush=s.reduce?0:min(1,Math.abs(s.velocity||0)/1.24)
   const apertureX=w*.027*sin(travel*.99)+dx*.125
   const apertureY=h*(.265-(small?.555:.505))+u*.035*sin(travel*.81)+dy*.075
   for(let i=0;i<count;i++){
     const f=i/count,k=f*tau,v=f*2-1
     const depth=(f+scroll)%1,twist=.13*t+.25*travel+depth*2.2
     const radius=u*.048*Math.exp(depth*(3.28+.26*rush))
     const spin=k*.65+t*.22,tilt=sin(k+t*.3)
     const alpha=mix(mix(.15+.55*(1-f)**2,.28+.37*Math.abs(v),open),sin(PI*depth)**.6*.57,dive)
     const offset=sin(t*.37+k*1.4)*.048
     g.beginPath()
     // Each depth ring unfurls as a continuous contour at the paper margins.
     const band=depth, rim=w*(w<700?.463+.105*band:.343+.245*band)
     const rise=h*(1.32+.25*band),bow=u*.012*sin(t*.24+band*2)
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
         const hx=r*c*(1.14+.09*sin(twist))+apertureX*(1-depth)-dx*.13*depth
         const hy=r*b+apertureY*(1-depth**1.5)+u*offset*.46*depth-dy*.13*depth
         const amount=dive
         ax=mix(ax,hx,amount);ay=mix(ay,hy,amount)
       }
       if(s.pull){
         const bend=s.pull*(3.8-2.5*Math.hypot(ax,ay)/eye+.25*sin(a*4+k))
         const scale=1-s.pull*.42
         ;[ax,ay]=[scale*(ax*cos(bend)-ay*sin(bend)),scale*(ay*cos(bend)+ax*sin(bend))]
       }
       if(loss>0){
         const sideX=c*(rim+bow*b+u*.022*sin(b*4+band*2))
         ax=mix(ax,sideX,loss);ay=mix(ay,b*rise,loss)
       }
       g.lineTo(centerX+ax,centerY+ay)
     }
     g.closePath()
     const paperInk=(.05+.19*sin(PI*band)**2)*(.52+.48*cos(5*PI*band)**2)*min(1,band*12,(1-band)*12)
     stroke(mix(alpha*(1-focus*.78),paperInk,loss),i%13===0?1.05:.64)
   }
   if(open<1)iris(centerX,centerY,eye,s,1-open)
   if(dive>0&&end<1){
     g.save();g.globalAlpha=dive*(1-end)*(1-loss)
     const holeX=centerX+apertureX,holeY=centerY+apertureY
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
   const shineLevel=s.lit?1:.23
   g.globalAlpha=alpha*shineLevel
   const spokes=w<700?420:810
   for(let i=0;i<spokes;i++){
     const a=i*tau/spokes,inner=r*(.365+.15*rand(i)),outer=r*(.68+.32*rand(i+22))
     const b=a+pull*.91+.06*sin(13*a+t*.46)+.065*sin(34*a-t*.2)
     g.beginPath();g.moveTo(inner*cos(a+pull*1.45),inner*sin(a+pull*1.45))
     g.quadraticCurveTo(r*.68*cos(b),r*.68*sin(b),outer*cos(a),outer*sin(a))
     stroke(.18+.65*rand(i+6),.3+rand(i+16)*.78)
   }
   for(let i=0;i<8;i++){g.beginPath();g.arc(0,0,r*(.35+.013*i),0,tau);stroke(.52-i*.05)}
   shine(0,0,r*.98,.31);g.fillStyle='#030303';g.beginPath();g.arc(0,0,.345*r,0,tau);g.fill()
   shine(-r*.39,-r*.4,r*.27,.86)
   if(s.lit){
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
   // Embedded previews can collapse for a frame. Keep the last usable bitmap.
   if(u<32 || g.isContextLost?.())return
   const ratio=min(1.65,devicePixelRatio||1)
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   }
   g.setTransform(ratio,0,0,ratio,0,0)
   const end=max(0,s.form-2)
   // Keep the tunnel intact through the records. Open onto paper only near the exit.
   const release=smooth01((s.progress-.63)/.37)
   const route=s.reduce?null:s.route
   const loss=mix(.13*release,1,smooth01(end))
   if(release||end){
     const centerY=mix(.265,.48,smooth01(end))
     const sky=g.createRadialGradient(w*.5,h*centerY,0,w*.5,h*centerY,Math.hypot(w,h)*(.65+.38*end))
     const gray=v=>'hsl(0 0% '+mix(2+v*release,97,smooth01(end))+'%)'
     sky.addColorStop(0,gray(96));sky.addColorStop(.27,gray(53));sky.addColorStop(1,gray(9))
     g.fillStyle=sky
   }else g.fillStyle='#050505'
   g.fillRect(0,0,w,h)
   // Separate foreground ink from the background exposure.
   const dark=end>.48
   document.body.classList.toggle('paper',dark)
   inkLevel=Math.round(mix(246,14,end))
   x=s.reduce?.5:mix(x,pointerX,.073);y=s.reduce?.5:mix(y,pointerY,.073)
   if(route||!['gate','board'].includes(s.phase)||s.merge)traceStart=null
   if(route?.kind==='iris'){
     throughEye(s,route)
     if(route.p>.68){
       g.save();g.globalAlpha=smooth01((route.p-.68)/.32);connections(s);g.restore()
     }
     lettering(now,s);return
   }
   const dust=(1-loss)*(1-loss)
   if(dust>.01)for(let i=0;i<180;i++)dot(w*rand(i),h*rand(i+366),.25+rand(100+i)*.72,dust*(.26+.19*sin(i+t*.66)))
   g.save()
   if(s.merge){
     const p=s.merge.k,[tx,ty]=box(s.merge.seal)
     g.translate((tx-w/2)*p,(ty-h/2)*p)
     g.translate(w/2,h/2);g.scale(1-p,1-p);g.translate(-w/2,-h/2)
     g.globalAlpha=(1-p)**2
   }
   shape(s,loss);g.restore()
   if(s.form>1&&s.form<3&&(s.phase==='flight'||s.phase==='board'||s.phase==='summary')){
     passage(s,min(1,s.form-1),end)
   }
   if(route?.kind==='sheet'){
     const p=route.p
     portal(p,route.dir,w*.5,h*mix(route.reward?.5:.265,.48,smooth01(p)),'sheet',sin(PI*p)**2*(1-smooth01((p-.56)/.37)))
   }
   if(s.pulse&&!s.reduce){
     const {kind,dir,origin,start,ms}=s.pulse,q=max(0,(now-start)/ms)
     if(q>=1)s.pulse=null
     else{
       const p=dir>0?q:1-q, k=smooth01(p)
       portal(p,dir,w*mix(origin[0],.5,k),h*mix(origin[1],.48,k),kind,sin(PI*p)**2)
     }
   }
   inkLevel=246
   if(loss){
     const veil=g.createLinearGradient(0,0,0,h)
     const tone=Math.round(mix(5,247,smooth01(end)))
     const tint=a=>`rgba(${tone},${tone},${tone},${a*loss})`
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
   if(!loss&&!s.merge&&!route)edge(s)
   if(!route)residue(s,now)
   lettering(now,s)
   if(light&&s.lit&&!s.reduce){
     shine(x*w,y*h,u*.21,.08)
     line(x*w-7,y*h,x*w+7,y*h,.7);line(x*w,y*h-7,x*w,y*h+7,.7)
   }
 }
 draw.gather=gather
 draw.morph=morph
 return draw
}
