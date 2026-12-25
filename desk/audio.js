'use strict';

// Locally hosted field recordings. Never play interaction sounds on screen clicks.
function createDeskAudio(){
  const levels={cup:.47,pad:.48,book:.57,keyboard:.47,mouse:.44};
  const effects=new Map(Object.entries(levels).map(([key,volume])=>{
    const clip=new Audio('art/studio-audio/'+key+'.wav'+(key==='cup'?'?v=water-sip':''));
    clip.preload='auto';clip.volume=volume;
    return [key,clip];
  }));
  const rain=new Audio('art/studio-audio/rain.wav?v=quiet-room');
  rain.preload='none';rain.loop=true;rain.volume=0;
  let unlocked=false,inRoom=true,frame=0;
  function sync(){
    cancelAnimationFrame(frame);
    const audible=unlocked&&inRoom&&!document.hidden;
    if(document.hidden){rain.pause();rain.volume=0;return;}
    if(audible&&rain.paused)rain.play().catch(()=>{});
    const from=rain.volume,to=audible?.24:0,start=performance.now();
    function draw(now){
      const p=Math.min(1,(now-start)/570);
      const k=p*p*(3-2*p);
      rain.volume=Math.max(0,Math.min(1,from+(to-from)*k));
      if(p<1)frame=requestAnimationFrame(draw);
      else if(!audible)rain.pause();
    }
    if(from!==to)frame=requestAnimationFrame(draw);
    else if(!audible)rain.pause();
  }
  function unlock(){
    if(unlocked)return;
    unlocked=true;sync();
  }
  function play(key){
    unlock();
    if(document.hidden||!inRoom)return;
    const clip=effects.get(key);
    if(!clip)return;
    clip.currentTime=0;
    clip.play().catch(()=>{});
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{
    cancelAnimationFrame(frame);rain.pause();rain.volume=0;
    for(const clip of effects.values())clip.pause();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)sync();});
  return {play,unlock,room(active){if(inRoom!==active){inRoom=active;sync();}}};
}
