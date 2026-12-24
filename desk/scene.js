'use strict';
function createStudio(room){
 const plate=room.querySelector('.plate'), pages=document.getElementById('pages');
 const photo=plate.querySelector('.studioPhoto');
 const connection=navigator.connection;
 const keepPreview=connection?.saveData||/^(slow-)?2g$/.test(connection?.effectiveType||'');
 const configure=async()=>{
  const load=async src=>{
   const img=new Image();
   img.decoding='async';
   img.src=src;
   try{await img.decode();return img;}catch{return null;}
  };
  try{
   await photo.decode();
   room.dataset.art='preview';
   if(keepPreview)return;
  }catch{}
  const next=await load('art/studio-full.webp?v=rain6')||
    (photo.naturalWidth?null:await load('art/studio-v2.png'));
  if(next){
   next.className='studioPhoto';next.alt='';
   photo.replaceWith(next);
   room.dataset.art='photo';
  }else if(!photo.naturalWidth)room.dataset.art='unavailable';
 };
 configure();
 // Final artwork, not the differently framed 1600 x 900 blockout. TL, TR, BR, BL.
 const W=1672,H=941,screen=[[531,220],[993,220],[992,512],[532,513]];
 const screenW=461,screenH=292.5,midX=762,midY=366.25;
 const mix=(a,b,t)=>a+(b-a)*t;
 const ramp=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
 let w,h;
 function resize(x,y){w=x;h=y;}
 function draw(z,pan){
  const aspect=w/h, landscape=ramp((aspect-.58)/.8), a=pan*(1-z);
  // Aim for a 40% wide laptop screen on desktop. Preserve the cabinet top and handwritten title.
  const frameWidth=Math.max(mix(638,1155,landscape),Math.min(1450,aspect*640));
  const scale=w/frameWidth;
  const cx=mix(midX,815,landscape),cy=mix(455,442,landscape);
  const top=Math.max(0,Math.min(H-h/scale,cy-h/scale/2));
  const y0=h>H*scale?(h-H*scale)*.43:-top*scale;
  const x0=w/2-cx*scale;
  // One projective camera for the art and the live panel. Tilt around the laptop, not the canvas origin.
  const skew=a*.000024,depth=1-skew*midX;
  const sx=mix(scale,w/screenW,z),sy=mix(scale,h/screenH,z);
  const centerX=mix(x0+midX*scale-a*7,w/2,z),centerY=mix(y0+midY*scale,h/2,z);
  const tx=centerX*depth-midX*sx,ty=centerY*depth-midY*sy;
  const xx=sx+centerX*skew,yx=centerY*skew;
  plate.style.transform=`matrix3d(${xx},${yx},0,${skew},0,${sy},0,0,0,0,1,0,${tx},${ty},0,${depth})`;
  const view=[[0,0],[w,0],[w,h],[0,h]],fit=ramp((z-.78)/.22);
  const box=screen.map(([x,y],i)=>{
   const divisor=depth+skew*x;
   return [mix((xx*x+tx)/divisor,view[i][0],fit),mix((yx*x+sy*y+ty)/divisor,view[i][1],fit)];
  });
  // Never reflow the scrollable portfolio while moving the camera: a shorter
  // document would clamp scrollY before the return trip completes.
  const wide=pages.dataset.site==='portfolio'?1:(screenW/screenH/aspect)*(1-z)+z;
  if(pages.dataset.scale!==String(wide)){
   pages.dataset.scale=wide;pages.style.width=wide*100+'%';pages.style.transformOrigin='0 0';pages.style.transform=`scaleX(${1/wide})`;
  }
  return box;
 }
 return {draw,resize};
}
