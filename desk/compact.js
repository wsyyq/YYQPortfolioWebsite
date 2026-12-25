'use strict';

const compactStudioViews={
  phone:{
    size:[842,1868],center:[400.5,931],frameWidth:415/.618,minimumHeight:1248,
    bounds:[89,333,715,1518],screen:[[198,599],[613,598],[602,837],[214,841]],
    regions:{
      keyboard:[[252,865],[561,858],[581,936],[245,943]],
      pad:[[138,1055],[168,1039],[302,1028],[330,1035],[346,1054],[363,1114],[357,1142],[340,1154],[303,1151],[260,1138],[229,1142],[185,1165],[153,1163],[133,1142],[132,1093]],
      mouse:[[529,1111],[548,1093],[578,1087],[602,1093],[620,1115],[635,1184],[628,1201],[609,1214],[577,1215],[552,1207],[538,1182],[525,1135]],
      cup:[[584,966],[589,944],[606,933],[631,929],[657,931],[683,941],[698,955],[702,970],[692,1049],[683,1073],[664,1087],[642,1093],[615,1089],[597,1078],[585,1059]],
      book:[[155,1229],[343,1217],[384,1220],[402,1227],[420,1221],[470,1221],[652,1228],[665,1237],[712,1508],[706,1518],[418,1516],[397,1513],[373,1516],[93,1518],[89,1509]]
    },
    pad:[[291,1048],[306,1037],[311,1058],[325,1046]],
    key:[[541,862],[558,862],[560,869],[542,869]],
    mouse:[[533,1106],[549,1096],[563,1092],[572,1104],[568,1113],[578,1140],[553,1145],[541,1131]],
    cup:{
      rim:[[593,966],[598,957],[612,947],[632,942],[654,943],[673,949],[687,958],[693,969],[692,977],[682,983],[667,988],[650,991],[631,991],[610,987],[600,981],[594,973]],
      center:[644,974],radius:[53,14],fall:8
    },
    book:{
      page:[[402,1227],[658,1230],[708,1508],[398,1511]],
      paper:[423,1232,224,11,423,1236,227,54],ink:[434,1239,190,47]
    }
  },
  tablet:{
    size:[1086,1448],center:[535,772],frameWidth:880,minimumHeight:807,
    bounds:[164,382,889,1162],screen:[[207,402],[614,387],[621,625],[231,650]],
    regions:{
      keyboard:[[281,660],[590,642],[617,699],[288,725]],
      pad:[[164,836],[174,818],[199,808],[260,802],[287,799],[318,793],[340,784],[363,789],[383,805],[399,833],[406,861],[397,887],[373,892],[345,882],[330,873],[254,881],[236,907],[210,919],[187,913],[170,894]],
      mouse:[[753,812],[760,797],[779,785],[801,781],[821,788],[851,808],[872,830],[884,851],[888,866],[883,879],[868,889],[844,891],[823,884],[801,868],[772,842],[756,824]],
      cup:[[714,647],[729,631],[750,625],[771,623],[796,628],[816,635],[826,647],[840,654],[850,666],[851,685],[846,699],[834,711],[822,720],[815,747],[799,762],[773,770],[748,770],[729,759],[718,744]],
      book:[[218,926],[239,917],[443,906],[459,908],[470,915],[482,909],[508,906],[687,909],[704,911],[714,922],[758,1138],[756,1148],[741,1155],[495,1158],[477,1161],[460,1157],[186,1162],[174,1156],[173,1148]]
    },
    pad:[[324,800],[337,790],[345,808],[357,797]],
    key:[[574,645],[588,644],[590,651],[575,652]],
    mouse:[[756,809],[765,797],[780,789],[790,790],[807,802],[808,813],[788,829],[773,826],[760,818]],
    cup:{
      rim:[[722,648],[730,639],[748,633],[771,631],[792,634],[807,640],[817,648],[819,656],[816,663],[806,668],[789,670],[767,670],[745,667],[731,661],[724,655]],
      center:[772,655],radius:[47,12],fall:6
    },
    book:{
      page:[[471,916],[704,913],[749,1142],[477,1147]],
      paper:[487,916,203,9,486,920,205,47],ink:[497,923,173,40]
    }
  }
};

// The last desktop flip frame already contains painted handwriting.
// Isolate its ink so the mobile and tablet pages retain their own grain and lighting.
const signedPaper=[3611,815,189,44];
let paintedSignature;
function getPaintedSignature(bookArt){
  if(paintedSignature!==undefined)return paintedSignature;
  const texture=document.createElement('canvas');
  texture.width=signedPaper[2];
  texture.height=signedPaper[3];
  const surface=texture.getContext('2d');
  surface.drawImage(bookArt,...signedPaper,0,0,texture.width,texture.height);
  try{
    const image=surface.getImageData(0,0,texture.width,texture.height);
    const pixels=image.data;
    for(let i=0;i<pixels.length;i+=4){
      const light=.24*pixels[i]+.65*pixels[i+1]+.11*pixels[i+2];
      pixels[i]=70;pixels[i+1]=47;pixels[i+2]=30;
      pixels[i+3]=Math.min(pixels[i+3],Math.max(0,Math.min(223,(144-light)*3.5)));
    }
    surface.putImageData(image,0,0);
  }catch(error){
    if(error.name!=='SecurityError')throw error;
    // File previews can draw the original patch even when pixel reads are disabled.
  }
  paintedSignature=texture;
  return paintedSignature;
}

function createCompactStudio(room,layout){
  const view=compactStudioViews[layout];
  const {size:[W,H],screen,regions,pad:padButtons}=view;
  const plate=document.createElement('div');
  plate.className='plate compactPlate';
  plate.dataset.format=layout;
  plate.style.width=W+'px';
  plate.style.height=H+'px';
  plate.innerHTML=`<img class="compactPhoto" alt="" width="${W}" height="${H}"><div class="compactRain"></div><div class="compactCabinet"></div><canvas class="compactProps" width="${W}" height="${H}" aria-hidden="true"></canvas><div class="compactTargets"></div>`;
  room.append(plate);
  const photo=plate.querySelector('.compactPhoto');
  const targets=plate.querySelector('.compactTargets');
  let ctx, signedTitle;
  let failed=false, enabled=false;
  let originX,originY,scale;
  const lerp=(a,b,p)=>a+(b-a)*p;
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));

  for(const original of room.querySelectorAll('#propTargets .prop')){
    const button=original.cloneNode();
    const shape=regions[button.dataset.prop];
    const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
    Object.assign(button.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',borderRadius:0});
    button.style.clipPath='polygon('+shape.map(([px,py])=>`${px-x}px ${py-y}px`).join(',')+')';
    targets.append(button);
  }

  function use(requested){
    if(requested&&!failed&&!photo.hasAttribute('src')){
      photo.addEventListener('error',()=>{failed=true;window.dispatchEvent(new Event('resize'));},{once:true});
      photo.src=`art/studio-${layout}.png`;
    }
    enabled=requested&&!failed;
    return enabled;
  }

  // Homographies go from a unit square to a measured quadrilateral.
  function quad([[a,b],[c,d],[e,f],[g,h]]){
    const dx=c-e,dy=d-f,ex=g-e,ey=h-f,rx=a-c+e-g,ry=b-d+f-h;
    const det=dx*ey-ex*dy,p=(rx*ey-ex*ry)/det,q=(dx*ry-rx*dy)/det;
    return [[c-a+p*c,g-a+q*g,a],[d-b+p*d,h-b+q*h,b],[p,q,1]];
  }
  const [[a,b,c],[d,e,f],[g,h,i]]=quad(screen);
  // The adjugate is enough here. The common determinant cancels in projection.
  const inverse=[[e*i-f*h,c*h-b*i,b*f-c*e],[f*g-d*i,a*i-c*g,c*d-a*f],[d*h-e*g,b*g-a*h,a*e-b*d]];
  function draw(w,h,z,pan,lift){
    scale=Math.max(w/W,h/H,Math.min(w/view.frameWidth,h/view.minimumHeight));
    const cw=w/scale,ch=h/scale,margin=6/scale;
    const [minX,minY,maxX,maxY]=view.bounds;
    const left=clamp(view.center[0]-cw/2,0,W-cw);
    const top=clamp(view.center[1]-ch/2,0,H-ch);
    const dx=Math.max(0,Math.min(19,left,W-cw-left,minX-margin-left,left+cw-maxX-margin));
    const dy=Math.max(0,Math.min(25,top,H-ch-top,minY-margin-top,top+ch-maxY-margin));
    originX=left+dx*pan;
    originY=top+dy*lift;
    const full=[[0,0],[w,0],[w,h],[0,h]];
    const points=screen.map(([x,y],i)=>[lerp((x-originX)*scale,full[i][0],z),lerp((y-originY)*scale,full[i][1],z)]);
    const [[xx,xy,tx],[yx,yy,ty],[px,py,pw]]=quad(points).map(row=>inverse[0].map((_,column)=>row.reduce((sum,v,i)=>sum+v*inverse[i][column],0)));
    plate.style.transform=`matrix3d(${xx/pw},${yx/pw},0,${px/pw},${xy/pw},${yy/pw},0,${py/pw},0,0,1,0,${tx/pw},${ty/pw},0,1)`;
    plate.style.setProperty('--cabinet-sheen',String(53+19*pan));
    return points;
  }

  function padAt(x,y){
    if(!enabled)return -1;
    const u=x/scale+originX,v=y/scale+originY;
    const distances=padButtons.map(([a,b])=>Math.hypot(a-u,b-v));
    const closest=Math.min(...distances);
    return closest<=12?distances.indexOf(closest):-1;
  }
  function polygon(points){
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();
  }
  function ellipse(x,y,rx,ry,angle=0){
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  }
  function depress(outline,amount,shift=2){
    if(!amount)return;
    ctx.save();
    polygon(outline);
    ctx.clip();
    ctx.globalAlpha=amount;
    ctx.fillStyle='#090909';
    ctx.fillRect(0,0,W,H);
    ctx.filter='brightness(0.79)';
    ctx.drawImage(photo,0,shift);
    ctx.restore();
  }
  function paintCup(water){
    if(!water)return;
    const {rim,center:[x,y],radius:[rx,ry],fall}=view.cup;
    ctx.save();
    polygon(rim);ctx.clip();
    ctx.globalAlpha=Math.min(1,water*1.5);
    const bowl=ctx.createLinearGradient(x-19,y-32,x-6,y+19);
    bowl.addColorStop(0,'#60503b');bowl.addColorStop(.32,'#423021');bowl.addColorStop(.76,'#21170e');bowl.addColorStop(1,'#3b291a');
    ctx.fillStyle=bowl;
    ctx.fillRect(x-rx-10,y-37,2*rx+20,60);
    if(water<2.95){
      const surface=ctx.createLinearGradient(x-19,y-21,x+16,y+21);
      surface.addColorStop(0,'#1e150d');surface.addColorStop(.62,'#3c2917');surface.addColorStop(1,'#624326');
      ctx.globalAlpha*=Math.min(1,(3-water)*2);
      ellipse(x,y+water*fall,Math.max(28,rx-water*5),ry,-.02);
      ctx.fillStyle=surface;ctx.fill();
      ctx.strokeStyle='#b788544a';ctx.lineWidth=1.3;ctx.stroke();
    }
    ctx.restore();
  }

  function triangle(source,destination,texture){
    const [[a,b],[c,d],[e,f]]=source;
    const [[x,y],[u,v],[s,t]]=destination;
    const det=(c-a)*(f-b)-(d-b)*(e-a);
    const sx=((u-x)*(f-b)-(s-x)*(d-b))/det,sy=((s-x)*(c-a)-(u-x)*(e-a))/det;
    const rx=((v-y)*(f-b)-(t-y)*(d-b))/det,ry=((t-y)*(c-a)-(v-y)*(e-a))/det;
    ctx.save();
    polygon(destination);ctx.clip();
    ctx.transform(sx,rx,sy,ry,x-sx*a-sy*b,y-rx*a-ry*b);
    ctx.drawImage(texture,0,0);
    ctx.restore();
  }
  function makeSignedTitle(bookArt,paper,ink){
    const [sx,sy,sw,sh,x,y,w,h]=paper;
    const [ix,iy,iw,ih]=ink;
    const texture=document.createElement('canvas');
    texture.width=w;texture.height=h;
    const surface=texture.getContext('2d');
    surface.drawImage(photo,sx,sy,sw,sh,0,0,w,h);
    surface.globalCompositeOperation='destination-in';
    for(const [dx,dy] of [[w,0],[0,h]]){
      const fade=surface.createLinearGradient(0,0,dx,dy);
      fade.addColorStop(0,'transparent');
      fade.addColorStop(4/(dx+dy),'#000');
      fade.addColorStop(1-4/(dx+dy),'#000');
      fade.addColorStop(1,'transparent');
      surface.fillStyle=fade;
      surface.fillRect(0,0,w,h);
    }
    surface.globalCompositeOperation='source-over';
    surface.drawImage(getPaintedSignature(bookArt),ix-x,iy-y,iw,ih);
    return texture;
  }
  function paintBook(position,bookArt){
    if(!position||!bookArt.naturalWidth)return;
    const {page,paper,ink}=view.book;
    signedTitle||=makeSignedTitle(bookArt,paper,ink);
    ctx.save();
    polygon(page);ctx.clip();
    ctx.drawImage(signedTitle,paper[4],paper[5]);
    ctx.restore();
    if(position>=1)return;
    const angle=Math.PI*position;
    const fold=Math.cos(angle);
    const arch=Math.sin(angle);
    const [tl,tr,br,bl]=page;
    const right=[tl[0]+(tr[0]-tl[0])*fold,tr[1]-60*arch];
    const bottom=[bl[0]+(br[0]-bl[0])*fold,br[1]-34*arch];
    const moving=[tl,right,bottom,bl];
    if(fold>0){
      triangle([tl,tr,br],[tl,right,bottom],photo);
      triangle([tl,br,bl],[tl,bottom,bl],photo);
    }else{
      polygon(moving);ctx.fillStyle='#b59876';ctx.fill();
    }
    polygon(moving);
    ctx.fillStyle=`rgba(52,30,14,${arch*.2})`;ctx.fill();
    ctx.strokeStyle=`rgba(255,228,180,${arch*.38})`;ctx.lineWidth=1.5;ctx.stroke();
  }
  function onReady(redraw){photo.addEventListener('load',redraw);}
  function paint({water,padKey,pad,key,mouse,book,bookArt}){
    if(!enabled||!photo.naturalWidth)return;
    ctx||=plate.querySelector('canvas').getContext('2d');
    if(!ctx)return;
    ctx.clearRect(0,0,W,H);
    paintCup(water);
    const [x,y]=padButtons[padKey];
    depress([[x-8,y-2],[x-5,y-5],[x+4,y-5],[x+8,y-1],[x+7,y+4],[x+2,y+6],[x-6,y+5]],pad,1.8);
    depress(view.key,key,1.4);
    depress(view.mouse,mouse,2);
    paintBook(book,bookArt);
  }
  return {use,draw,paint,padAt,onReady};
}
