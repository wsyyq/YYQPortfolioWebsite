// Far Field — a slow, generative stereo score. Nothing external is loaded.
function createSound(){
 let c,bed,foley,room,dust,mixOut,fadeTimer,step=0,timer,last=0
 const settings={music:true,fx:true}
 function bus(dest,level){
   const g=c.createGain();g.gain.value=level;g.connect(dest);return g
 }
 function init(){
   if(!window.AudioContext)return false
   if(!c){
     c=new AudioContext()
     const limiter=c.createDynamicsCompressor()
     limiter.threshold.value=-15;limiter.ratio.value=5;mixOut=bus(c.destination,deskActive?1:0);limiter.connect(mixOut)
     const dry=bus(limiter,.82)
     room=c.createConvolver()
     const r=c.sampleRate,ir=c.createBuffer(2,Math.floor(r*3.6),r)
     for(let side=0;side<2;side++){
       const ch=ir.getChannelData(side)
       for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length)**4*Math.min(1,i/(r*.025))
     }
     room.buffer=ir;room.connect(bus(limiter,.53))
     dust=c.createBuffer(1,r*2,r)
     const d=dust.getChannelData(0)
     for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
     bed=bus(dry,settings.music?.55:0);foley=bus(dry,settings.fx?.78:0)
     bed.connect(room);foley.connect(room)
     chord();timer=setInterval(chord,7200)
   }
   if(c.state==='suspended'&&!document.hidden&&deskActive)c.resume().catch(()=>{})
   return true
 }
 function voice(out,hz,volume,attack,life,pan,delay=0,end=hz,wind=false){
   const t=c.currentTime+delay,stereo=c.createStereoPanner()
   stereo.pan.value=pan;stereo.pan.linearRampToValueAtTime(-pan*.6,t+life);stereo.connect(out)
   const g=bus(stereo,0)
   g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(volume,t+attack)
   g.gain.exponentialRampToValueAtTime(.00001,t+life)
   let source,frequency
   if(wind){
     source=c.createBufferSource();source.buffer=dust;source.loop=true
     const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.1
     source.connect(filter);filter.connect(g);frequency=filter.frequency
   }else{
     source=c.createOscillator();source.connect(g);frequency=source.frequency
   }
   frequency.setValueAtTime(hz,t);frequency.exponentialRampToValueAtTime(end,t+life)
   source.start(t);source.stop(t+life+.02)
 }
 function chord(){
   if(document.hidden||!settings.music)return
   const notes=[[0,7,14,19,22],[0,10,14,17,24],[-5,2,12,19,22],[-2,5,12,17,21],[0,7,15,22,26],[3,10,17,22,24]][step++%6]
   notes.forEach((n,i)=>{
     const hz=73.416*2**(n/12),p=(i%2?1:-1)*i*.21
     for(let detune of [.998,1.002])voice(bed,hz*detune,.052/(1+i*.4),2.6+i*.54,19,p* Math.sign(detune-1),.12*i,hz)
   })
   for(let i=0;i<3;i++)voice(bed,146.83*2**(notes[2+(i+step)%3]/12),.017,.17,7,Math.sin(step+i)*.72,.6+i*2.26)
   voice(bed,430,.024,3,13,.8,0,2000,true)
 }
 function cue(type,pan=0){
   if(!settings.fx||!init())return
   const t=c.currentTime
   if(type==='tick'&&t-last<.16)return
   last=t
   const dive=type==='dive',rise=type==='return',long=dive||rise,light=type==='tick'
   const base=({tick:440,focus:293.66,open:220,dive:110,return:146.83,found:329.63})[type]||220
   const length=light?.35:long?1.65:1.12
   voice(foley,long?90:150,light?.018:.085,.013,length*.58,0,0,long?38:68)
   voice(foley,rise?1700:350,long?.13:.045,long?.21:.01,length*.92,pan||.46,0,rise?140:3300,true)
   ;[1,1.5,2.004,3.01].forEach((m,i)=>voice(foley,base*m,(light?.014:.038)/(1+i*.63),long?.1:.012,length+i*.14,pan+(i%2?-.2:.2),i*(light?.012:.046),base*m*(long?(rise?1.5:.68):.998)))
   if(type==='found')voice(foley,880,.023,.15,2.7,-.4,.24)
 }
 function toggle(name){
   settings[name]=!settings[name]
   if(!init())return
   const bg=name==='music'
   ;(bg?bed:foley).gain.setTargetAtTime(settings[name]?(bg?.55:.78):0,c.currentTime,.08)
   if(bg&&settings.music)chord()
   if(!bg&&settings.fx)cue('focus')
 }
 let deskActive=true
 function updatePlayback(){
   if(!c)return
   clearTimeout(fadeTimer)
   const gain=mixOut.gain
   if(document.hidden){
     gain.cancelScheduledValues(c.currentTime)
     gain.value=0
     c.suspend().catch(()=>{})
   }else if(deskActive){
     c.resume().catch(()=>{})
     gain.setTargetAtTime(1,c.currentTime,.15)
   }else{
     gain.setTargetAtTime(0,c.currentTime,.085)
     fadeTimer=setTimeout(()=>{if(!deskActive)c.suspend().catch(()=>{})},390)
   }
 }
 document.addEventListener('visibilitychange',updatePlayback)
 document.addEventListener('deskPresence',event=>{
   deskActive=event.detail.active
   updatePlayback()
 })
 return {init,cue,settings,toggle,get active(){return c?.state==='running'}}
}
