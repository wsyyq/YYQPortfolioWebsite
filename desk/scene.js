'use strict';

function createStudio(canvas) {
  const ctx = canvas.getContext('2d');
  const add = (a,b) => a.map((n,i)=>n+b[i]);
  const sub = (a,b) => a.map((n,i)=>n-b[i]);
  const mul = (a,k) => a.map(n=>n*k);
  const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0);
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const unit = v => mul(v,1/(Math.hypot(...v)||1));
  const mix = (a,b,t) => a+(b-a)*t;
  const blend = (a,b,t) => a.map((n,i)=>mix(n,b[i],t));
  const smooth = t => (t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
  const light = unit([-5,10,4]);
  const shade = grey => 'rgb('+grey+' '+grey+' '+grey+')';

  const lid = (x,y,z=0) => [x,.50+y*.981+z*.194,-2.98-y*.194+z*.981];
  // 16-inch 2026 PROLED XDR. 35.55 × 24.42 × 1.60 cm and 3472:2266 active display.
  const screenWidth = 14.48, screenHeight = screenWidth*2266/3472;
  const screen = (u,v) => lid((u-.5)*screenWidth,.27+(1-v)*screenHeight,.125);
  const normal = [0,.194,.981];

  const faces = [], keys = [];
  let layer = 0;
  function face(points, grey, bias=0, edge=false) {
    const normal = unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
    const brightness = .52+.43*Math.max(0,dot(light,normal))+.12*Math.abs(normal[0]);
    faces.push({points,n:normal,center:mul(points.reduce(add),1/points.length),
      fill:shade(Math.round(Math.min(255,brightness*grey))),bias,edge,layer});
  }
  function rounded(w,h,r) {
    const points = [];
    for (let i=0;i<4;i++) {
      const angle = i*Math.PI/2;
      const x = w/2-r, y=h/2-r;
      const corners = [[x,y],[-x,y],[-x,-y],[x,-y]];
      for(let k=0;k<=5;k++){
        const t=angle+k*Math.PI/10;
        points.push([corners[i][0]+r*Math.cos(t),corners[i][1]+r*Math.sin(t)]);
      }
    }
    return points;
  }
  // Stack profiled contours to make separate face, bevel and side surfaces.
  function solid(place, profiles, tones, bias=0) {
    const rings=profiles.map(([w,h,r,d])=>rounded(w,h,r).map(([x,y])=>place(x,y,d)));
    face(rings[0].slice().reverse(),tones[0]*.7,bias);
    for(let r=1;r<rings.length;r++){
      const a=rings[r-1], b=rings[r];
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        face([a[i],a[j],b[j],b[i]],tones[r],bias);
      }
    }
    face(rings.at(-1),tones[0],bias);
  }

  const deck=(x,z,y)=>[x,y,2.08-z];
  layer=2;
  solid(deck,[[14.56,9.92,.37,.045],[14.95,10.24,.52,.13],[15.04,10.32,.56,.36],[14.94,10.22,.51,.523]],[125,49,78,154]);
  layer=1;
  solid((x,y,z)=>lid(x,y+4.99,z),[[14.87,9.81,.28,-.15],[15.01,9.99,.35,-.075],[15.01,9.99,.35,.045],[14.94,9.92,.32,.119]],[16,83,82,144]);
  solid((x,y,z)=>lid(x,y+4.99,z),[[14.81,9.83,.27,.118],[14.81,9.83,.27,.124]],[12,29],.13);
  layer=3;
  solid((x,z,y)=>[x,y,-2.74-z],[[12.7,.36,.17,.48],[12.7,.36,.17,.59],[12.5,.29,.13,.64]],[29,23,48],.14);
  solid((x,z,y)=>[x,y,.40-z],[[11.28,4.87,.15,.524],[11.28,4.87,.15,.533]],[32,50],.22);
  solid((x,z,y)=>[x,y,4.78-z],[[6.85,3.13,.17,.524],[6.85,3.13,.17,.54]],[84,61],.23);
  solid((x,z,y)=>[x,y,4.78-z],[[6.77,3.05,.16,.532],[6.77,3.05,.16,.545]],[118,89],.26);
  solid((x,z,y)=>[x,y,7.15-z],[[1.42,.16,.07,.525],[1.42,.16,.07,.541]],[77,54],.32);
  for(const x of [-6.4,6.4]){
    solid((u,z,y)=>[x+u,y,.39-z],[[1.05,4.77,.23,.524],[1.05,4.77,.23,.529]],[101,98],.2);
  }
  const rows = [
    'Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ●',
    '` 1 2 3 4 5 6 7 8 9 0 − = ⌫',
    'Tab Q W E R T Y U I O P [ ] \\',
    'Caps A S D F G H J K L ; ’ Enter',
    'Shift Z X C V B N M , . / Shift',
    'Fn Ctrl Alt ⌘ SPACE ⌘ Alt ← ↑ ↓ →'
  ];
  rows.forEach((row,r)=>{
    const labels=row.split(' ');
    const widths=labels.map(label=>({SPACE:4.15,Shift:1.68,Enter:1.7,Caps:1.44,Tab:1.4,'⌫':1.42}[label]||1));
    const scale=10.96/widths.reduce((a,b)=>a+b,0);
    let left=-5.48;
    labels.forEach((label,i)=>{
      const w=widths[i]*scale,x=left+w/2,z=-1.57+r*.76;
      left+=w;
      layer=4;
      solid((u,v,y)=>[x+u,y,z-v],[[w-.086,.67,.085,.537],[w-.12,.63,.07,.621]],[43,84],.35);
      if(label!=='SPACE')keys.push({label,point:[x,.627,z]});
    });
  });

  function horizontal(x,z,y,w,d,t,tones,r=.08){
    solid((u,v,h)=>[x+u,y+h,z-v],[[w-.03,d-.03,r,0],[w,d,r,t*.24],[w-.02,d-.02,r,t]],tones,.05);
  }
  const cabinetX=11.15,cabinetZ=-.62;
  layer=5;
  horizontal(cabinetX,cabinetZ-1.38,.2,5.20,.24,9.60,[102,67,65]);
  const tiers=[
    {name:'netease',y:7.29,tone:[144,123,225,195],width:4.06},
    {name:'yanhun',y:4.45,tone:[125,94,234,190],width:4.01},
    {name:'tencent',y:1.60,tone:[105,71,217,236],width:4.07}
  ];
  for(const {name,y,tone,width} of tiers){
    layer=6;
    horizontal(cabinetX,cabinetZ,y,5.51,3.50,.17,[103,66,102]);
    horizontal(cabinetX,cabinetZ+.24,y+.17,4.72,1.39,.14,[tone[0],tone[1],tone[0]]);
    const mask=deskLogos[name],h=mask.length,w=mask[0].length;
    const tall=width*h/w;
    const pt=(i,j,d)=>[cabinetX+(i/w-.5)*width,y+.39+tall*(1-j/h),cabinetZ+.35+d];
    const thickness=.24;
    const ink=(i,j)=>i<0||j<0||i>=w||j>=h?0:Number(mask[j][i]);
    for(let row=0;row<h;row++){
      for(let col=0;col<w;){
        const value=ink(col,row);
        if(!value){col++;continue;}
        let stop=col+1;
        while(ink(stop,row)===value)stop++;
        layer=7.4;
        face([pt(col,row+1,thickness),pt(stop,row+1,thickness),pt(stop,row,thickness),pt(col,row,thickness)],tone[value+1],.12,true);
        col=stop;
      }
      for(let col=0;col<w;col++){
        if(!ink(col,row))continue;
        for(const [dx,dy,a,b,c,d] of [[-1,0,0,0,0,1],[1,0,1,1,1,0],[0,-1,1,0,0,0],[0,1,0,1,1,1]]){
          if(ink(col+dx,row+dy))continue;
          layer=7.2;
          face([pt(col+a,row+b,thickness),pt(col+c,row+d,thickness),pt(col+c,row+d,0),pt(col+a,row+b,0)],tone[1],.10);
        }
      }
    }
  }
  layer=8;
  for(const x of [cabinetX-2.65,cabinetX+2.65]){
    horizontal(x,cabinetZ,.12,.22,3.62,9.93,[127,80,98],.07);
  }
  horizontal(cabinetX,cabinetZ,9.85,5.57,3.63,.23,[121,74,111]);
  horizontal(cabinetX,cabinetZ,.09,5.59,3.65,.27,[115,72,108]);
  const shadows=[[.25,2.89,7.72,5.62],[cabinetX,cabinetZ,3.54,2.75]];

  let width=0,height=0,dpr=1;
  function resize(w,h) {
    width=w;height=h;
    dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  function draw(zoom,parallax) {
    const focal = Math.min(width*1.08,height*1.53);
    const close = add(screen(.5,.5),mul(normal,Math.min(focal*screenWidth/width,focal*screenHeight/height)*.86));
    const t=smooth(zoom);
    const yaw=6.5+parallax*1.61;
    const far=[5.5+(yaw-6.5),11.4,31.1];
    const narrow=width<620;
    if(narrow){far[0]=4.7+(yaw-6.5)*.72;far[1]=11.8;far[2]=32.3;}
    const eye=blend(far,close,t);
    const look=blend([2.76,4.0,1.1],screen(.5,.5),t);
    const forward=unit(sub(look,eye));
    const right=unit(cross(forward,[0,1,0]));
    const up=cross(right,forward);
    function project(p){
      const ray=sub(p,eye),z=dot(ray,forward);
      return [width*.5+dot(ray,right)*focal/z,height*(.5+(narrow ? .026 : .017)*(1-t))-dot(ray,up)*focal/z,z];
    }
    function polygon(points){
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
    }

    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle='#373738';
    ctx.fillRect(0,0,width,height);
    const lighting=ctx.createRadialGradient(width*.33,height*.38,height*.035,width*.45,height*.46,Math.max(width*.72,height*.58));
    lighting.addColorStop(0,'#535354');
    lighting.addColorStop(.56,'#343435');
    lighting.addColorStop(1,'#1b1b1c');
    ctx.fillStyle=lighting;
    ctx.fillRect(0,0,width,height);

    if(zoom<.989){
      ctx.fillStyle='#000';
      for(const [x,z,rx,rz] of shadows){
        const center=project([x+.32,.008,z+.47]);
        const a=project([x+.32+rx*1.53,.008,z+.47]);
        const b=project([x+.32,.008,z+.47+rz*1.58]);
        if(Math.min(center[2],a[2],b[2])<.35)continue;
        ctx.save();
        ctx.transform(a[0]-center[0],a[1]-center[1],b[0]-center[0],b[1]-center[1],center[0],center[1]);
        const penumbra=ctx.createRadialGradient(0,0,.1,0,0,1);
        penumbra.addColorStop(0,"#000d");
        penumbra.addColorStop(.56,"#0009");
        penumbra.addColorStop(.79,"#0004");
        penumbra.addColorStop(1,"#0000");
        ctx.fillStyle=penumbra;
        ctx.fillRect(-1,-1,2,2);
        ctx.restore();
      }
      ctx.globalAlpha=1;
      const visible=[];
      for(const poly of faces){
        if(dot(poly.n,sub(eye,poly.center))<=0)continue;
        const points=poly.points.map(project);
        if(points.some(p=>p[2]<.22))continue;
        visible.push({poly,points,depth:dot(sub(poly.center,eye),forward)-poly.bias});
      }
      visible.sort((a,b)=>a.poly.layer-b.poly.layer||b.depth-a.depth);
      for(const {poly,points} of visible){
        polygon(points);
        ctx.fillStyle=poly.fill;
        ctx.fill();
        if(poly.edge){ctx.strokeStyle=poly.fill;ctx.lineWidth=.53;ctx.stroke();}
      }
      if(zoom<.67){
        ctx.fillStyle='#252526';
        for(const center of [-6.4,6.4]){
          for(let row=0;row<29;row++)for(let col=0;col<7;col++){
            const [x,y,z]=project([center+(.131*(col-3)),.533,-1.76+row*.153]);
            const diameter=Math.max(.5,.024*focal/z);
            ctx.fillRect(x,y,diameter,diameter*.64);
          }
        }
        ctx.fillStyle='#b2b2b2';ctx.textAlign='center';ctx.textBaseline='middle';
        for(const {label,point} of keys){
          const [x,y,z]=project(point);
          const end=project(add(point,[1,0,0]));
          ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(end[1]-y,end[0]-x));ctx.scale(1,.58);
          ctx.font=Math.max(2,.17*focal/z)+'px system-ui';ctx.fillText(label,0,0);ctx.restore();
        }
      }
      const [x,y,z]=project(lid(0,9.83,.125));
      if(z>.22){
        ctx.fillStyle='#080808';ctx.beginPath();ctx.arc(x,y,Math.max(1,.042*focal/z),0,Math.PI*2);ctx.fill();
      }
    }

    const ratio=width/height;
    const crop=ratio<1 ? .61+.23*ratio : 1;
    const screenLeft=(1-crop)/2,screenRight=1-screenLeft;
    const points=[screen(screenLeft,0),screen(screenRight,0),screen(screenRight,1),screen(screenLeft,1)].map(project);
    const fit=smooth((zoom-.63)/.37);
    const viewport=[[0,0],[width,0],[width,height],[0,height]];
    return points.map((p,i)=>blend(p.slice(0,2),viewport[i],fit));
  }
  return {resize,draw};
}
