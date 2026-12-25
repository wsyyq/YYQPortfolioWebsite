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
  // A generated gust, so no new recording or network asset is needed: brown
  // noise through a swept band-pass, with the pan travelling right -> left.
  let ctx,pending=0,lastWhoosh=0;
  function context(){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return null;
      ctx=new AC();
    }
    return ctx;
  }
  function whoosh(){
    const ac=context();
    if(!ac||ac.state!=='running'||document.hidden||!inRoom)return;
    if(performance.now()-lastWhoosh<400)return;
    lastWhoosh=performance.now();
    const seconds=1.25,rate=ac.sampleRate;
    const buffer=ac.createBuffer(1,Math.ceil(rate*seconds),rate);
    const data=buffer.getChannelData(0);
    let last=0;
    for(let i=0;i<data.length;i++){
      last=(last+.02*(Math.random()*2-1))/1.02;
      data[i]=last*3.2;
    }
    const source=ac.createBufferSource();source.buffer=buffer;
    const filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.6;
    const gain=ac.createGain(),panner=typeof ac.createStereoPanner==='function'?ac.createStereoPanner():null;
    const t=ac.currentTime;
    filter.frequency.setValueAtTime(240,t);
    filter.frequency.linearRampToValueAtTime(760,t+.55);
    filter.frequency.linearRampToValueAtTime(190,t+seconds);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.34,t+.28);
    gain.gain.linearRampToValueAtTime(.22,t+.72);
    gain.gain.linearRampToValueAtTime(0,t+seconds);
    if(panner){
      panner.pan.setValueAtTime(.85,t);
      panner.pan.linearRampToValueAtTime(-.85,t+seconds);
    }
    source.connect(filter);filter.connect(gain);
    if(panner){gain.connect(panner);panner.connect(ac.destination)}else gain.connect(ac.destination);
    source.start(t);source.stop(t+seconds);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();panner?.disconnect()};
  }
  function resumeGust(){
    const ac=context();
    if(!ac)return;
    ac.resume().then(()=>{if(ac.state==='running')whoosh()}).catch(()=>{});
    // Some engines resolve resume() late; whoosh() de-dupes the two paths.
    setTimeout(()=>{if(ac.state==='running')whoosh()},120);
  }
  function gust(){
    const ac=context();
    if(!ac)return;
    if(ac.state==='running'){whoosh();return}
    // Autoplay policies may hold the context. Let the first gesture deliver
    // the same gust, but only while the sweep is still on screen.
    pending=performance.now();
    ac.resume().then(()=>{
      if(ac.state==='running'&&pending){pending=0;whoosh()}
    }).catch(()=>{});
  }
  const deliver=()=>{
    if(!pending)return;
    if(performance.now()-pending>8000){pending=0;return}
    pending=0;
    // Replay the sweep with the sound so the gust reads as one complete event
    // even when autoplay held it back until the visitor's first gesture.
    document.dispatchEvent(new CustomEvent('gustdelayed'));
    resumeGust();
  };
  window.addEventListener('pointerdown',deliver,{capture:true});
  window.addEventListener('keydown',deliver,{capture:true});
  function unlock(){
    if(unlocked)return;
    unlocked=true;sync();
    context()?.resume().catch(()=>{});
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
  return {play,gust,unlock,room(active){if(inRoom!==active){inRoom=active;sync();}}};
}
