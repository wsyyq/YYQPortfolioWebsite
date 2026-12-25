'use strict';

(() => {
  const archive = document.body.hasAttribute('data-phase');
  const host = new URL(archive?'../index.html':'index.html',location.href);
  const fileMode=host.protocol==='file:';
  const peerOrigin=fileMode?'*':host.origin;
  const embedded = window.parent!==window && new URLSearchParams(location.search).get('from')==='desk';
  if(!embedded){
    const link=document.createElement('a');
    link.className='standaloneDesk';link.textContent='↙ 返回桌面';
    const update=()=>{
      host.hash=location.hash;
      if(!archive)host.searchParams.set('site','portfolio');
      link.href=host.href;
    };
    update();
    window.addEventListener('hashchange',update);
    document.body.append(link);
    return;
  }

  const send=(type)=>parent.postMessage({app:'yyq-site',type,hash:location.hash},peerOrigin);
  const switchLink=document.querySelector(archive?'#classic':'#switchPage');
  switchLink.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
    event.preventDefault();
    send('switch');
  });
  let active=false,readingPosition;
  window.addEventListener('hashchange',()=>send('route'));
  window.addEventListener('message',event=>{
    if(event.source!==window.parent||(!fileMode&&event.origin!==host.origin))return;
    if(event.data?.app!=='yyq-desk'||event.data.type!=='presence')return;
    const next=event.data.active===true;
    if(!archive&&next!==active){
      if(!next)readingPosition={hash:location.hash,left:scrollX,top:scrollY};
      else if(readingPosition?.hash===location.hash){
        const {left,top}=readingPosition;
        requestAnimationFrame(()=>{
          if(active)window.scrollTo({left,top,behavior:'instant'});
        });
      }
    }
    active=next;
    document.dispatchEvent(new CustomEvent('deskPresence',{detail:{active}}));
  });
  send('ready');
})();
