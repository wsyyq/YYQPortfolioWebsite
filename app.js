const $ = s=>document.querySelector(s)
const icons={
 cube:'M3 7 12 2 21 7 12 12 3 7V17L12 22 21 17V7 M12 12V22 M8 4.5 16.5 9.5',
 bag:'M3 7H21V21H3Z M8 7V4H16V7 M3 11L12 14 21 11M12 13V16',
 book:'M12 6Q6 2 2 4V19Q6 17 12 21Q18 17 22 19V4Q18 2 12 6V21',
 skill:'M12 2 16 6 12 10 8 6Z M6 10 10 14 6 18 2 14Z M18 10 22 14 18 18 14 14Z M12 16 15 19 12 22 9 19Z',
 pad:'M7 6H17Q21 6 22 17Q21 22 16 16H8Q3 22 2 17Q3 6 7 6Z M6 11H10M8 9V13M15 12H15.2M18 10H18.2',
 mail:'M2 5H22V19H2Z M2 6 12 13 22 6',back:'M15 5 8 12 15 19', go:'M9 5 16 12 9 19',
 expand:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
 diamond:'M12 2 22 12 12 22 2 12Z M12 9 15 12 12 15 9 12Z'
}
const icon=k=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const main=$('#main'), viewer=$('#viewer'),mail=$('#mail')
const num=n=>String(n).padStart(2,'0')
const total=games.reduce((n,g)=>n+g.entries.length,0)
const labels=['个开发项目','段实习经历','项专业技能','段教育经历','个游戏品类']
const url=(s,j)=>'#'+sections[s].id+(j===undefined?'':'/'+(j+1))
const titles=['设计与实现','参与内容','能力说明','学习经历','游戏清单']
const links=(item)=>item.repo?`<a class="text" href="https://github.com/wsyyq/${item.repo}" target="_blank" rel="noopener">GitHub 源码 ↗</a>`:''
const tags=item=>`<div class="tags">${item.tags.map(t=>`<span>${t}</span>`).join('')}</div>`
const stat=(count,text,index)=>`<a href="${url(index)}"><strong>${num(count)}</strong><span>${text}</span></a>`
let group=-1, selected=0, depth=0
const memory=[0,0,0,0,0]
let rootIndex=0
$('#contact').insertAdjacentHTML('afterbegin',icon('mail'))
function home(){
 return `<section class="home"><div class="identity">
 <div class="kicker"><i></i> GAME DESIGNER</div>
 <h1>杨远秋</h1><p>游戏策划 <em></em> 战斗 · 关卡 · 系统</p>
 <nav class="menu" aria-label="主菜单">${sections.map((s,i)=>`<a class="option" data-index="${i}" href="${url(i)}">${icon(s.icon)}<b>${s.title}</b><small>${s.en.toUpperCase()}</small>${icon('go')}</a>`).join('')}</nav>
 </div>
 <div class="stats"><div class="statline">个人概览 <small>OVERVIEW</small></div>
 <div class="numbers">${stat(jobs.length,'实习经历',1)}${stat(works.length,'项目作品',0)}${stat(total,'游戏记录',4)}</div></div></section>`
}
function navigation(s,item){
 return `<div class="crumb"><a class="return" href="${item?url(group):'#home'}" aria-label="返回上一级">${icon('back')}</a><a href="#home">主菜单</a>${icon('go')}<a href="${url(group)}">${s.title}</a>${item?icon('go')+'<strong>'+item.title+'</strong>':''}</div>`
}
function category(s){
 return `${navigation(s)}<section class="layout"><div class="chooser"><div class="heading"><span>${s.en.toUpperCase()}</span><h1>${s.title}</h1></div>
 ${group===4?'<input type="search" id="find" placeholder="搜索游戏或品类" aria-label="搜索游戏或品类" autocomplete="off">':''}
 <nav class="library" aria-label="${s.title}">${s.items.map((item,i)=>`<a class="option" data-index="${i}" href="${url(group,i)}"><small>${group===4?item.meta:num(i+1)}</small><b>${item.title}<span class="mobdesc">${group===0?item.tags.join(' · '):group===1?item.role+' · '+item.tags[0]:item.role}</span></b>${group===4?'<small>'+item.entries.length+'</small>':''}${icon('go')}</a>`).join('')}</nav></div>
 <article class="preview" id="preview"></article></section>`
}
function art(item){
 if(!item.page)return ''
 const [x,y,w,h]=item.crop
 return `<button class="illustration" data-view="${item.page}" aria-label="放大查看作品原页"><img src="art/${item.page}.webp" alt="${item.title} 项目画面" style="width:${50000/w}%;left:-${x/w*100}%;top:${(1-h/w*2.6)*50-y/w*260}%">${depth===1?'<span>'+icon('expand')+' 作品原页</span>':''}</button>`
}
function preview(item){
 const name=item.en
 return `${art(item)}<div class="summary"><div class="eyeline">${item.meta} <i></i> ${item.role}</div><h2>${item.title}</h2><div class="english">${name}</div>
 <p>${item.brief}</p>${tags(item)}
 <div class="actions"><a class="action" href="${url(group,selected)}">${group===4?'查看清单':'查看详情'}${icon('go')}</a>${links(item)}</div></div>`
}
function detail(s,item){
 const list=item.entries?`<div class="gamelist">${item.entries.map(x=>`<div>${icon('diamond')}${x}</div>`).join('')}</div>`:`<dl>${item.list.map(([t,p])=>`<div><dt>${t}</dt><dd>${p}</dd></div>`).join('')}</dl>`
 const related=item.related?`<h3>相关作品</h3><div class="related">${item.related.map(i=>`<a href="${url(0,i)}">${works[i].title}${icon('go')}</a>`).join('')}</div>`:''
 return `${navigation(s,item)}<article class="detail"><div class="turn"><button data-step="-1">上一项</button><small>${num(selected+1)} / ${num(s.items.length)}</small><button data-step="1">下一项</button></div><div class="eyeline">${item.meta} <i></i> ${item.role}</div><h1>${item.title}</h1><div class="english">${item.company||item.en}</div>
 ${item.entries?'':`<p>${item.brief}</p>`}${tags(item)}
 <div class="detailsBody ${item.page?'withArt':''}">${item.page?`<div class="media">${art(item)}<div class="actions"><button class="action" data-view="${item.page}">查看作品原页 ${icon('expand')}</button>${links(item)}</div></div>`:''}
 <div><h3>${titles[group]}</h3>${list}${related}</div></div>
 </article>`
}
function pick(i,focus=false){
 selected=i
 if(group===-1)rootIndex=i
 else memory[group]=i
 const current=main.querySelector('[data-index="'+i+'"]')
 main.querySelectorAll('[data-index]').forEach(x=>x.classList.toggle('selected',x===current))
 if(group===-1)$('#hint').textContent=sections[i].brief
 else{
   const s=sections[group]
   $('#preview').innerHTML=preview(s.items[i])
   $('#hint').textContent=s.items.length+' '+labels[group]+'　/　'+s.en
 }
 if(focus&&current)current.focus({preventScroll:false})
}
function route(){
 let [id,number]=location.hash.slice(1).split('/')
 group=sections.findIndex(s=>s.id===id)
 const s=sections[group]
 const item=s?.items[Number(number)-1]
 depth=item?2:s?1:0
 selected=s?(item?Number(number)-1:memory[group]):rootIndex
 if(s){rootIndex=group;memory[group]=selected}
 if(viewer.open)viewer.close()
 if(mail.open)mail.close()
 document.body.dataset.depth=depth
 document.title=(item?.title||s?.title||'游戏策划作品集')+' ｜ 杨远秋 Zachary'
 main.classList.remove('filtering')
 main.innerHTML=item?detail(s,item):s?category(s):home()
 if(!item)pick(selected)
 else $('#hint').textContent=s.title+'　/　'+item.title
 $('#keys').innerHTML=(item?'<kbd>←</kbd><kbd>→</kbd> 切换':'<kbd>↑</kbd><kbd>↓</kbd> 选择　<kbd>Enter</kbd> 确认')+(s?'　<kbd>Esc</kbd> 返回':'')
 if($('#find'))$('#find').oninput=search
 if(['contact','profile'].includes(id)&&!mail.open)mail.showModal()
 window.scrollTo(0,0)
}
const normalize=value=>value.toLowerCase().replace(/[\s·：:]/g,'').replace(/最终幻想vii/g,'最终幻想7').replace('最终幻想xvi','最终幻想16').replace('最终幻想x','最终幻想10').replace('战地v','战地5').replace('暗黑破坏神iv','暗黑破坏神4').replace('战旗版','战棋版')
function search(){
 const q=normalize($('#find').value)
 const results=[]
 main.classList.toggle('filtering',!!q)
 main.querySelectorAll('[data-index]').forEach((a,i)=>{
   const g=games[i], all=normalize(g.title+g.meta+g.role).includes(q)
   const matches=g.entries.filter(x=>all||normalize(x).includes(q))
   a.hidden=!matches.length
   if(matches.length)results.push({i,matches})
 })
 if(!q){pick(selected);return}
 main.querySelector('.library .selected')?.classList.remove('selected')
 $('#preview').innerHTML='<div class="summary"><h2>搜索结果</h2>'+(results.length?results.map(({i,matches})=>`<a class="result" href="${url(4,i)}"><b>${games[i].meta} · ${games[i].title}</b><p>${matches.join('　/　')}</p></a>`).join(''):'<p>没有找到相关游戏，试试更短的关键词。</p>')+'</div>'
}
function step(delta){
 const count=sections[group].items.length
 location.hash=url(group,(selected+delta+count)%count)
}
function showPage(page){
 $('#sheet').src='art/'+page+'.webp'
 $('#caption').textContent=page===11?'One-Day Game Jam':works.find(w=>w.page===page).title
 $('#pagewrap').classList.remove('large')
 $('#zoom').textContent='放大'
 viewer.showModal()
}
function hover(e){
 const el=e.target.closest('[data-index]')
 if(!el||e.pointerType==='touch'||$('#find')?.value)return
 if(selected!==+el.dataset.index)pick(+el.dataset.index)
}
main.addEventListener('pointermove',hover)
main.addEventListener('focusin',hover)
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(e.target.matches('dialog')){
   const r=e.target.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
 }
 if(!b)return
 if(b.hasAttribute('data-close'))b.closest('dialog').close()
 if(b.dataset.view)showPage(+b.dataset.view)
 if(b.dataset.step)step(+b.dataset.step)
})
$('#contact').onclick=()=>mail.showModal()
$('#copy').onclick=async()=>{
 const address=$('#address')
 try{await navigator.clipboard.writeText(address.textContent);$('#copy').textContent='已复制'}
 catch{window.getSelection().selectAllChildren(address);$('#copy').textContent='请手动复制'}
}
$('#zoom').onclick=()=>$('#zoom').textContent=$('#pagewrap').classList.toggle('large')?'适应窗口':'放大'
$('#sheet').onclick=()=>$('#zoom').click()
window.addEventListener('keydown',e=>{
 if(viewer.open||mail.open||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.target.matches('input')){
   if(e.key==='Enter')main.querySelector('.result')?.click()
   if(e.key==='Escape'){e.target.value='';search();e.target.blur()}
   return
 }
 if(e.key==='Escape'&&depth){location.hash=depth===2?url(group):'#home';return}
 if(depth===2){
   if(['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)
   return
 }
 if(e.key==='Enter'&&!e.target.closest('a,button')){
   const el=main.querySelector('.selected:not([hidden])')
   if(el)el.click()
 }
 if(['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault()
   const opts=[...main.querySelectorAll('[data-index]:not([hidden])')]
   if(!opts.length)return
   if($('#find')?.value){$('#find').value='';search()}
   const next=(opts.findIndex(x=>+x.dataset.index===selected)+(e.key==='ArrowUp'?-1:1)+opts.length)%opts.length
   pick(+opts[next].dataset.index,true)
 }
})
window.addEventListener('hashchange',route)
route()
