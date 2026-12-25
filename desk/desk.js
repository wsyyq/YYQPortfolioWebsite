'use strict';

const studio = createStudio(document.querySelector('#room'));
const deskAudio = createDeskAudio();
const screenLayer = document.querySelector('#display');
const pages = document.querySelector('#pages');
const screenButton = document.querySelector('#openScreen');
const directLink = document.querySelector('#openDirect');
const returnButton = document.querySelector('#showDesk');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const sitePaths = {portfolio:'portfolio.html',archive:'archive/index.html'};
const siteNames = {portfolio:'水面作品集',archive:'回溯档案'};
const fileMode=location.protocol==='file:';
const peerOrigin=fileMode?'*':location.origin;
let site=new URLSearchParams(location.search).get('site')==='portfolio'?'portfolio':'archive';
let page,view='desk',width,height,zoom=0,parallax=0,desiredPan=0;
let animation,frame=0,last=0,waitingForFrame;
let screenOff=false;
let lift=0,desiredLift=0,drag=null,suppressClick=false;

// Map the native iframe viewport to the four corners of the 3D screen.
function screenMatrix(corners){
  const [[a,b],[c,d],[e,f],[g,h]]=corners;
  const dx=c-e,dy=d-f,ex=g-e,ey=h-f;
  const rx=a-c+e-g,ry=b-d+f-h;
  const determinant=dx*ey-ex*dy;
  const p=(rx*ey-ex*ry)/determinant,q=(dx*ry-rx*dy)/determinant;
  return [
    (c-a+p*c)/width,(d-b+p*d)/width,0,p/width,
    (g-a+q*g)/height,(h-b+q*h)/height,0,q/height,
    0,0,1,0,a,b,0,1
  ].join(',');
}
function render(time){
  frame=0;
  const dt=Math.max(0,Math.min(50,time-last));
  last=time;
  const follow=1-Math.exp(-dt/103);
  if(!motion.matches){
    parallax+=(desiredPan-parallax)*follow;
    lift+=(desiredLift-lift)*follow;
  }else parallax=lift=0;
  if(Math.abs(desiredPan-parallax)<.002)parallax=desiredPan;
  if(Math.abs(desiredLift-lift)<.002)lift=desiredLift;
  let completedView;
  if(animation){
    const t=motion.matches?1:Math.min(1,(time-animation.start)/970);
    const easing=t*t*t*(t*(6*t-15)+10);
    zoom=animation.from+(animation.to-animation.from)*easing;
    if(t===1){
      animation=null;
      completedView=zoom===1?'site':'desk';
    }
  }
  if(zoom===1){screenLayer.style.transform='none';pages.style.width='100%';pages.style.transform='none';pages.dataset.scale='1';}
  else screenLayer.style.transform='matrix3d('+screenMatrix(studio.draw(zoom,parallax,lift))+')';
  if(completedView)setView(completedView);
  if(animation||!motion.matches&&(Math.abs(desiredPan-parallax)>.002||Math.abs(desiredLift-lift)>.002))requestDraw();
}
function requestDraw(){
  if(!frame)frame=requestAnimationFrame(render);
}
function resize(){
  // Keep projection denominators valid while the preview pane is hidden.
  width=Math.max(1,window.innerWidth);height=Math.max(1,window.innerHeight);
  studio.resize(width,height);
  requestDraw();
}
function message(type,data={}){
  page.contentWindow.postMessage({app:'yyq-desk',type,...data},peerOrigin);
}
function setView(next){
  view=next;
  document.body.dataset.view=next;
  deskAudio.room(next==='desk'||next==='returning');
  returnButton.hidden=next!=='site';
  page.inert=next!=='site';
  pages.setAttribute('aria-hidden',String(next!=='site'));
  if(next==='site'){
    message('presence',{active:true});
    if(directLink.hidden)page.focus();
    else directLink.focus({preventScroll:true});
  }else if(next==='desk'){
    (directLink.hidden?screenButton:directLink).focus({preventScroll:true});
  }
}
function moveCamera(to){
  if(animation||(to===1&&(view!=='desk'||screenOff))||(to===0&&view!=='site'))return;
  desiredPan=desiredLift=0;
  if(to===0)message('presence',{active:false});
  setView(to?'entering':'returning');
  animation={to,from:zoom,start:performance.now()};
  requestDraw();
}
function mount(next,hash){
  site=next;
  pages.dataset.site=site;
  const url=new URL(sitePaths[site],location.href);
  url.hash=hash;
  directLink.href=url.href;
  url.searchParams.set('from','desk');
  clearTimeout(waitingForFrame);
  delete screenLayer.dataset.frame;
  directLink.hidden=true;
  if(page)page.remove();
  page=document.createElement('iframe');
  page.title=siteNames[site];
  page.inert=view!=='site';
  page.src=url.href;
  pages.append(page);
  waitingForFrame=setTimeout(()=>{
    // An embedded host can reject the frame while still allowing a normal tab.
    screenLayer.dataset.frame='blocked';
    directLink.hidden=false;
    if(view==='site')directLink.focus({preventScroll:true});
  },3200);
}
function markRoute(hash){
  const url=new URL(location.href);
  if(site==='portfolio')url.searchParams.set('site','portfolio');
  else url.searchParams.delete('site');
  url.hash=hash;
  if(location.protocol!=='file:'&&url.href!==location.href)history.replaceState(null,'',url);
}
window.addEventListener('message',e=>{
  if(e.source!==page.contentWindow||(!fileMode&&e.origin!==location.origin)||e.data?.app!=='yyq-site')return;
  const {type,hash}=e.data;
  if(type==='ready'){
    clearTimeout(waitingForFrame);
    screenLayer.dataset.frame='ready';
    directLink.hidden=true;
    message('presence',{active:view==='site'});
    if(view==='site')page.focus();
  }
  if((type==='ready'||type==='route')&&typeof hash==='string')markRoute(hash);
  if(type==='switch'&&view==='site'&&typeof hash==='string'){
    const next=site==='portfolio'?'archive':'portfolio';
    mount(next,hash);
    markRoute(hash);
  }
});
screenButton.addEventListener('click',()=>{deskAudio.unlock();moveCamera(1);});
bindDeskProps({
  compact:studio.compact,
  playSound:deskAudio.play,
  gustSound:deskAudio.gust,
  canInteract:()=>view==='desk'&&!animation,
  setSleep(off){
    screenOff=off;
    document.body.dataset.screen=off?'off':'on';
    screenButton.disabled=off;
  },
  openArchive(){
    if(site!=='archive'){mount('archive',location.hash);markRoute(location.hash);}
    moveCamera(1);
  }
});
returnButton.addEventListener('click',()=>moveCamera(0));
window.addEventListener('pointermove',e=>{
  if(view!=='desk'||e.pointerType!=='mouse'||motion.matches)return;
  desiredPan=Math.max(-1,Math.min(1,e.clientX/width*2-1));
  requestDraw();
},{passive:true});
const clampPan=value=>Math.max(-1,Math.min(1,value));
window.addEventListener('pointerdown',event=>{
  suppressClick=false;
  if(view!=='desk'||!studio.compact.isActive()||event.pointerType==='mouse'||!event.isPrimary)return;
  drag={
    id:event.pointerId,x:event.clientX,y:event.clientY,pan:desiredPan,lift:desiredLift,moved:false,
    button:event.target.closest('.compactTargets button,#openScreen')
  };
},{passive:true});
window.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<8)return;
  drag.moved=true;
  suppressClick=true;
  if(motion.matches)return;
  desiredPan=clampPan(drag.pan-dx/90);
  desiredLift=clampPan(drag.lift-dy/105);
  requestDraw();
},{passive:true});
window.addEventListener('pointerup',event=>{
  if(event.pointerId!==drag?.id)return;
  const {button,moved}=drag;
  drag=null;
  if(moved||!button||button.disabled)return;
  // Touch browsers can suppress the compatibility click after a preceding drag.
  // Activate once on release, preserving the touch location for the pad buttons.
  suppressClick=true;
  button.dispatchEvent(new MouseEvent('click',{
    bubbles:true,cancelable:true,detail:1,clientX:event.clientX,clientY:event.clientY
  }));
},{passive:true});
window.addEventListener('pointercancel',event=>{if(event.pointerId===drag?.id)drag=null;},{passive:true});
window.addEventListener('click',event=>{
  if(!suppressClick||!event.detail||!event.isTrusted)return;
  suppressClick=false;
  event.preventDefault();
  event.stopPropagation();
},true);
document.documentElement.addEventListener('pointerleave',event=>{
  if(event.pointerType==='mouse'&&!drag){desiredPan=desiredLift=0;requestDraw();}
});
window.addEventListener('resize',resize);
motion.addEventListener('change',()=>{if(motion.matches)desiredPan=desiredLift=0;requestDraw();});
mount(site,location.hash);
resize();
screenLayer.style.transform='matrix3d('+screenMatrix(studio.draw(0,0))+')';
document.body.dataset.ready='';
