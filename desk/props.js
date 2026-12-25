'use strict';

function bindDeskProps({openArchive,canInteract,setSleep,playSound,gustSound,compact}){
  const room=document.querySelector('#room');
  const canvas=document.querySelector('#propArt'),ctx=canvas.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const asset=(path,key)=>{
    const img=new Image();
    img.src=path+'?v=props7';
    img.decode().then(()=>{room.dataset[key]='ready';redraw();},()=>{room.dataset[key]='missing';});
    return img;
  };
  const presses=asset('art/studio-presses.webp','presses'),book=asset('art/studio-page-turn.webp','book');
  const keys=['X','Y','A','B'];
  const maxBookFrame=14;
  let requested=0,water=0,sequence=0,bookPosition=0,bookTo=0;
  let padAt=-Infinity,padKey=0,keyAt=-Infinity,mouseAt=-Infinity;
  let last=0,timer=0,frame=0,sleeping=false;

  function redraw(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  compact.onReady(redraw);
  window.addEventListener('resize',redraw);
  function tile(image,sx,sy,w,h,x,y,a=1){
    if(!image.complete||!image.naturalWidth||a<=0)return;
    ctx.globalAlpha=a;
    ctx.drawImage(image,sx,sy,w,h,x,y,w,h);
    ctx.globalAlpha=1;
  }
  const smooth=q=>q*q*(3-2*q);
  function paint(now){
    frame=0;
    const dt=Math.min(44,Math.max(0,last?now-last:16));
    last=now;
    if(motion.matches){
      water=requested;
      bookPosition=bookTo;
    }else{
      water=Math.min(requested,water+dt/430);
      const direction=Math.sign(bookTo-bookPosition);
      bookPosition+=direction*Math.min(dt/690,Math.abs(bookTo-bookPosition));
    }
    const push=(start,duration)=>Math.max(0,Math.min(1,(duration-(now-start))/(duration-90)));
    const pad=push(padAt,460),key=push(keyAt,240),mouse=push(mouseAt,205);
    // Motion.Lab flip-y easing on the compact paper fold; the desktop sprite
    // strip keeps its own 15-frame cadence.
    if(compact.isActive())compact.paint({water,padKey,pad,key,mouse,book:smooth(bookPosition),bookArt:book});
    else if(ctx){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      paintDesktop(pad,key,mouse);
    }
    const index=Math.round(bookPosition*maxBookFrame);
    room.dataset.bookFrame=index;
    if(bookPosition===bookTo)room.dataset.page=bookTo?'zachary':'gamedesign';

    if(water!==requested||bookPosition!==bookTo||now-padAt<460||now-keyAt<240||now-mouseAt<205)redraw();
    else last=0;
  }
  function paintDesktop(pad,key,mouse){
    if(water>0){
      const upper=Math.ceil(water),lower=Math.floor(water);
      tile(presses,upper*128,0,128,40,344,411);
      if(upper!==lower){
        const mix=smooth(water-lower);
        // The older photographed surface recedes over the newly exposed rim.
        ctx.save();ctx.beginPath();ctx.rect(344,411+mix*40,128,(1-mix)*40);ctx.clip();
        tile(presses,lower*128,0,128,40,344,411,1-mix);
        ctx.restore();
      }
    }
    if(pad>0)tile(presses,padKey*88,40,88,56,345,547,pad);
    if(key>0)tile(presses,0,96,49,25,692,541,key);
    if(mouse>0)tile(presses,80,96,65,34,1169,600,mouse);

    const index=Math.round(bookPosition*maxBookFrame);
    if(index>0)tile(book,index%5*784,Math.floor(index/5)*344,784,344,64,556);
  }
  function power(off){
    sleeping=off;
    setSleep(off);
    for(const el of document.querySelectorAll('[data-prop=keyboard]'))el.setAttribute('aria-label',off?'按键盘亮屏':'按键盘熄屏');
    for(const el of document.querySelectorAll('[data-prop=mouse]'))el.setAttribute('aria-label',off?'点击鼠标亮屏':'点击鼠标进入回溯档案');
  }
  function act(prop,event){
    if(!canInteract())return;
    switch(prop){
      case 'cup':
        if(requested===3||!compact.isActive()&&room.dataset.presses!=='ready')return;
        room.dataset.sips=String(++requested);
        break;
      case 'pad':
        if(!compact.isActive()&&room.dataset.presses!=='ready')return;
        padKey=event.detail?compact.padAt(event.clientX,event.clientY):-1;
        if(padKey<0)padKey=sequence++%keys.length;
        room.dataset.padKey=keys[padKey];
        padAt=performance.now();
        break;
      case 'book':
        if(room.dataset.book!=='ready')return;
        bookTo=bookTo?0:1;
        break;
      case 'keyboard':
        keyAt=performance.now();
        power(!sleeping);
        break;
      case 'mouse':
        playSound(prop);
        mouseAt=performance.now();
        if(sleeping)power(false);
        else{
          clearTimeout(timer);
          if(motion.matches)openArchive();
          else timer=setTimeout(()=>{if(!sleeping&&canInteract())openArchive();},95);
        }
        redraw();
        return;
    }
    playSound(prop);
    redraw();
  }
  document.querySelectorAll('button[data-prop]').forEach(button=>{
    button.addEventListener('click',event=>act(button.dataset.prop,event));
  });

  // Two seconds in, one audible gust turns the book from GameDesigner to Zachary
  // and a hairline caption invites the first touch. Any earlier gesture cancels
  // the demo so it never plays over the player's own action.
  let introTimer,introDone=false,gustTimer;
  function sweep(){
    room.dataset.gust='';
    clearTimeout(gustTimer);
    gustTimer=setTimeout(()=>{delete room.dataset.gust},1250);
  }
  function gust(){
    sweep();
    gustSound();
  }
  // Autoplay may delay the wind sound to the first gesture; show the same
  // sweep again then, without replaying the page turn or the caption.
  document.addEventListener('gustdelayed',()=>{if(canInteract())sweep()});
  function showHint(){
    const hint=document.getElementById('deskHint');
    if(!hint)return;
    hint.classList.remove('show');
    void hint.offsetWidth;
    hint.classList.add('show');
    setTimeout(()=>hint.classList.remove('show'),4600);
  }
  function introduce(){
    if(introDone||motion.matches||!canInteract())return;
    introDone=true;
    gust();
    if(room.dataset.book==='ready'&&bookTo===0)bookTo=1;
    showHint();
    redraw();
  }
  introTimer=setTimeout(introduce,2000);
  window.addEventListener('pointerdown',()=>{introDone=true;clearTimeout(introTimer)},{capture:true,once:true});
}
