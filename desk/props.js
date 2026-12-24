'use strict';

function bindDeskProps({openArchive,canInteract,setSleep}){
  const room=document.querySelector('#room');
  const status=document.querySelector('#propStatus');
  const leaf=room.querySelector('.turnLeaf');
  const pad=room.querySelector('.padPress');
  const keyboard=room.querySelector('.keyPress');
  const positions=[['X',365,566],['Y',385,558],['A',385,579],['B',405,569]];
  let sips=0,presses=0,turned=false,turning=false,sleeping=false,statusTimer,pressTimer;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const report=text=>{
    status.textContent=text;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(()=>{status.textContent='';},1300);
  };
  const replay=(el,cls)=>{
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };
  function power(off){
    sleeping=off;
    setSleep(off);
    room.querySelector('.keyboard').setAttribute('aria-label','键盘：'+(off?'亮屏':'熄屏'));
    room.querySelector('.mouse').setAttribute('aria-label',off?'点击鼠标亮屏':'点击鼠标进入回溯档案');
    report(off?'笔记本已熄屏':'笔记本已亮屏');
  }
  function act(prop){
    if(!canInteract())return;
    switch(prop){
      case 'cup':
        if(sips>=3){report('杯子已经空了');return;}
        room.dataset.sips=String(++sips);
        room.style.setProperty('--sips',sips);
        report(sips===3?'杯子已经空了':'剩余 '+(3-sips)+' 口');
        return;
      case 'pad':{
        const [key,x,y]=positions[presses++%positions.length];
        pad.style.setProperty('--button-x',x+'px');pad.style.setProperty('--button-y',y+'px');
        delete pad.dataset.key;void pad.offsetWidth;pad.dataset.key=key;
        clearTimeout(pressTimer);
        pressTimer=setTimeout(()=>{delete pad.dataset.key;},600);
        report(key);
        return;
      }
      case 'book':
        if(turning)return;
        turning=true;
        turned=!turned;
        leaf.classList.toggle('reverse',!turned);
        replay(leaf,'turning');
        setTimeout(()=>{
          room.dataset.page=turned?'zachary':'gamedesign';
          report(turned?'Zachary':'GameDesign');
        },motion.matches?0:300);
        setTimeout(()=>{leaf.classList.remove('turning');turning=false;},motion.matches?0:660);
        return;
      case 'keyboard':
        replay(keyboard,'struck');
        power(!sleeping);
        return;
      case 'mouse':
        if(sleeping){power(false);return;}
        openArchive();
    }
  }
  document.querySelectorAll('button[data-prop]').forEach(button=>{
    button.addEventListener('click',()=>act(button.dataset.prop));
  });
}
