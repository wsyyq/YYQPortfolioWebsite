const $ = s=>document.querySelector(s)
const icons={
 book:'M2 9 12 2 22 9ZM4 11H20M5 13V18M10 13V18M14 13V18M19 13V18M4 20H20M2 22H22M11 6H13',bag:'M21 5 17 9 14 6 18 2A6 6 0 0 0 10 10L2 18 6 22 14 14A6 6 0 0 0 21 5ZM6 18 7 17 M3 3 5 7 8 8 7 5ZM15 16 20 21 22 19 17 14',
 school:'M2 4H22V17H2ZM6 8H12M6 11H10M16 14 20 9M9 17 6 21M15 17 18 21',
 cube:'M3 7 12 2 21 7 12 12 3 7V17L12 22 21 17V7 M12 12V22 M8 4.5 16.5 9.5',
 skill:'M12 2 16 6 12 10 8 6Z M6 10 10 14 6 18 2 14Z M18 10 22 14 18 18 14 14Z M12 16 15 19 12 22 9 19Z',
 pad:'M7 6H17Q21 6 22 17Q21 22 16 16H8Q3 22 2 17Q3 6 7 6Z M6 11H10M8 9V13M15 12H15.2M18 10H18.2',
 mail:'M2 5H22V19H2Z M2 6 12 13 22 6',back:'M15 5 8 12 15 19', go:'M9 5 16 12 9 19',
 expand:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
 diamond:'M12 2 22 12 12 22 2 12Z M12 9 15 12 12 15 9 12Z'
}
const icon=k=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const main=$('#main'), viewer=$('#viewer'),mail=$('#mail')
const num=n=>String(n).padStart(2,'0')
const labels=['段教育经历','段实习经历','个开发项目','项专业技能','个游戏品类','段其他经历']
const url=(s,j)=>'#'+sections[s].id+(j===undefined?'':'/'+(j+1))
const titles=['学习经历','参与内容','设计与实现','能力说明','游戏清单','教学经历']
const tags=item=>`<div class="tags">${item.tags.map(t=>`<span>${t}</span>`).join('')}</div>`
let group=-1, selected=0, depth=0
const memory=sections.map(()=>0)
let rootIndex=0,homeScroll=0
if('scrollRestoration' in history)history.scrollRestoration='manual'
$('#contact').insertAdjacentHTML('afterbegin',icon('mail'))
// City items are [section, entry] or [section] to open the whole section.
// WGS84, Web Mercator: zoom 7, columns 101..110 and rows 51..56.
const places=[
 {id:'shanghai',name:'上海',en:'Shanghai',lon:121.4737,lat:31.2304,items:[[0,1],[2]]},
 {id:'hangzhou',name:'杭州',en:'Hangzhou',lon:120.1551,lat:30.2741,items:[[1,1],[1,2]]},
 {id:'guangzhou',name:'广州',en:'Guangzhou',lon:113.2644,lat:23.1291,items:[[0,0]]},
 {id:'shenzhen',name:'深圳',en:'Shenzhen',lon:114.0579,lat:22.5431,items:[[1,0]]},
 {id:'zhuhai',name:'珠海',en:'Zhuhai',lon:113.5767,lat:22.2707,items:[[5,0]]}
]
const cityMemory={}
let city
function project(c){
 return [((c.lon+180)/360*128-101)*10,((1-Math.asinh(Math.tan(c.lat*Math.PI/180))/Math.PI)/2*128-51)*100/6]
}
const marks={shanghai:['shvfs'],hangzhou:['yanhun','netease'],guangzhou:['scnu'],shenzhen:['tencent'],zhuhai:['schoolSeal']}
const markFiles={yanhun:'art/marks/yanhun.png',shvfs:'art/marks/shvfs.png',netease:'art/marks/netease.png',scnu:'art/marks/scnu.png',tencent:'art/marks/tencent.png',schoolSeal:'art/marks/zhuhai.jpg'}
function position(c,i){
 const [g,j]=c.items[i],item=sections[g].items[j]
 return {mark:marks[c.id][i],name:item.mapRole||item.role,short:{0:'学生',1:'策划',5:'老师'}[g]}
}
const pinName=({name,short})=>`<b class="longName">${name}</b><b class="abbr" aria-hidden="true">${short}</b>`
const orgMark=mark=>`<em class="org ${mark}"><img alt="" src="${markFiles[mark]}"></em>`
const atlasCells=renderAtlas(places.map(project))
function cityPin(c){
 const [x,y]=project(c)
 if(c.id==='hangzhou'){
   const bars=c.items.map((_,i)=>{
     const role=position(c,i),{mark,name}=role
     return `<a class="plate" title="${name}" href="#city/hangzhou" data-employer="${i}" aria-label="杭州 · ${name}">${orgMark(mark)}${pinName(role)}</a>`
   }).join('')
   return `<div data-city="hangzhou" class="pin hangzhou" style="left:${x}%;top:${y}%"><a class="anchor" href="#city/hangzhou" aria-label="杭州相关经历"><i></i></a><span>${bars}<small>杭州 <u>HANGZHOU</u></small></span></div>`
 }
 const role=position(c,0),{mark,name}=role
 const symbol=orgMark(mark)
 return `<a data-city="${c.id}" href="#city/${c.id}" class="pin ${c.id}" style="left:${x}%;top:${y}%" aria-label="${name} · ${c.name}相关经历"><i></i><span><strong class="plate" title="${name}">${symbol}${pinName(role)}</strong><small>${c.name} <u>${c.en.toUpperCase()}</u></small></span></a>`
}
// Keep a single map mounted. Interpolate marker coordinates and relief with the same curve.
function aim(){
 const layer=main.querySelector('.coast')
 const level=city?2.65:1
 const [cx,cy]=city?project(city):[50,50]
 const dx=50-cx*level,dy=50-cy*level
 layer.style.setProperty('--camera',`translate(${dx}%,${dy}%) scale(${level})`)
 layer.classList.toggle('focused',!!city)
 layer.querySelectorAll('.pin').forEach((pin,i)=>{
   const place=places[i],[x,y]=project(place)
   const off=!!city&&Math.abs(place.lat-city.lat)>3
   pin.style.left=(dx+x*level)+'%'
   pin.style.top=(dy+y*level)+'%'
   pin.classList.toggle('away',off)
   pin.inert=off
 })
}
function drawMapPage(){
 const pane=main.querySelector('.home')
 if(!pane){
   morph(main,city?cityPage():home())
 }else{
   if(pane.querySelector('.pin:focus,.pin :focus'))document.activeElement.blur()
   const template=document.createElement('template')
   template.innerHTML=city?cityPage():home()
   const next=template.content.querySelector('.identity')
   const prev=pane.querySelector('.identity')
   pane.classList.toggle('byCity',!!city)
   prev.replaceWith(next)
   next.classList.add('arrive')
 }
 aim()
}
const mapHint=`<span class="mapTip"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15 21 21M7 10H13M10 7V13"/></svg>点击城市查看详情</span>`
function chart(){
 return `<nav class="chart" aria-label="东南沿海城市地图">
 ${mapHint}
 <div class="coast"><div class="relief"></div>
 <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
 ${places.map(cityPin).join('')}
 </div>
 </nav>`
}
function highlight(i){
 const pins=[...main.querySelectorAll('[data-city]')]
 pins.forEach((el,n)=>{
   const c=places[n]
   const on=city?c===city:c.items.some(([g])=>g===i)
   el.classList.toggle('hot',on)
   el.setAttribute('aria-current',on?'location':'false')
 })
 // The route lives in map space through both halves of a camera move.
 const path=main.querySelector('.path')
 const section=city?rootIndex:i
 if(path.dataset.section===String(section))return
 path.dataset.section=section
 const active=places.filter(c=>c.items.some(([g])=>g===section))
 path.innerHTML=''
 if(active.length===2){
   path.dataset.ends=active.map(c=>places.indexOf(c)).join(',')
   const [[x,y],[x2,y2]]=active.map(project)
   const d='M'+x+' '+y+' Q'+((x+x2)/2-13)+' '+((y+y2)/2-4)+' '+x2+' '+y2
   path.innerHTML='<path d="'+d+'"/><path d="'+d+'"/>'
 }
}
function cityAddress(i){
 const [g,j]=city.items[i]
 return j===undefined?url(g):url(g,j)+'/'+city.id
}
function cityPage(){
 return `<section class="home byCity"><div class="identity">
 <a class="cityBack" href="#home">${icon('back')} 返回主菜单</a>
 <h1>${city.name}</h1><p>${city.en.toUpperCase()} <em></em> ${city.items.length} 项经历</p>
 <nav class="near" aria-label="其他城市"><span>其他城市</span>${places.filter(c=>c!==city).map(c=>`<a href="#city/${c.id}">${c.name}${icon('go')}</a>`).join('')}</nav>
 <nav class="menu cityMenu" aria-label="${city.name}相关经历">${city.items.map(([g,j],i)=>`<a class="option" data-index="${i}" href="${cityAddress(i)}">${j===undefined?icon(sections[g].icon):orgMark(position(city,i).mark)}<b>${j===undefined?sections[g].title:position(city,i).name}</b><small>${j===undefined?sections[g].items.length+' 项':sections[g].title.slice(0,2)}</small>${icon('go')}</a>`).join('')}</nav></div>
 ${chart()}</section>`
}
function mapPick(i){
 highlight(i)
 if(city){
   cityMemory[city.id]=i
   main.querySelectorAll('[data-employer]').forEach(a=>a.classList.toggle('chosen',city.id==='hangzhou'&&Number(a.dataset.employer)===i))
   const [g,j]=city.items[i]
   $('#hint').textContent=city.name+'　/　'+(j===undefined?sections[g].title:position(city,i).name)
 }else{
   $('#hint').textContent=sections[i].title
 }
}
function levels(item){
 return item.levels?`<div class="levels"><h3>参与制作的关卡</h3>${item.levels.map((t,i)=>`<div><small>${num(i+1)}</small>${t}</div>`).join('')}</div>`:''
}
function home(){
 return `<section class="home"><div class="identity">
 <h1>杨远秋</h1><p>游戏策划</p>
 <nav class="menu" aria-label="主菜单">${sections.map((s,i)=>`<a class="option" data-index="${i}" href="${url(i)}">${icon(s.icon)}<b>${s.title}</b>${icon('go')}</a>`).join('')}</nav>
 </div>
 ${chart()}</section>`
}
function navigation(s,item){
 if(city)return `<div class="crumb"><a class="return" href="#city/${city.id}" aria-label="返回${city.name}">${icon("back")}</a><a href="#home">主菜单</a>${icon("go")}<a href="#city/${city.id}">${city.name}</a>${icon("go")}<strong>${item.title}</strong></div>`
 return `<div class="crumb"><a class="return" href="${item?url(group):'#home'}" aria-label="返回上一级">${icon('back')}</a><a href="#home">主菜单</a>${icon('go')}<a href="${url(group)}">${s.title}</a>${item?icon('go')+'<strong>'+item.title+'</strong>':''}</div>`
}
function areaLinks(){
 if(group===3||group===4)return ''
 const links=places.filter(c=>c.items.some(([g])=>g===group)).map(c=>`<a href="#city/${c.id}">${icon('diamond')}${c.name}</a>`).join('')
 return `<div class="areaLinks">${links}</div><div class="mini">${chart()}</div>`
}
function category(s){
 return `${navigation(s)}<section class="layout"><div class="chooser"><div class="heading"><span>${s.en.toUpperCase()}</span><h1>${s.title}</h1></div>${areaLinks()}
 ${group===4?'<input type="search" id="find" placeholder="搜索游戏或品类" aria-label="搜索游戏或品类" autocomplete="off">':''}
 <nav class="library" aria-label="${s.title}">${s.items.map((item,i)=>`<a class="option" data-index="${i}" href="${url(group,i)}"><small>${group===4?item.meta:num(i+1)}</small><b>${item.title}<span class="mobdesc">${group===2?item.tags.join(' · '):group===1?item.role+' · '+item.tags[0]:item.role}</span></b>${group===4?'<small>'+item.entries.length+'</small>':''}${icon('go')}</a>`).join('')}</nav></div>
 <article class="preview" id="preview"></article></section>`
}
function art(item){
 if(!item.page)return ''
 const [x,y,w,h]=item.crop
 return `<button class="illustration" data-view="${item.page}" aria-label="放大查看作品原页"><span class="artPlane"><img src="art/${item.page}.webp" alt="${item.title} 项目画面" style="width:${50000/w}%;left:-${x/w*100}%;top:${(1-h/w*2.6)*50-y/w*260}%">${depth===1?'<span class="expandHint">'+icon('expand')+' 作品原页</span>':''}</span></button>`
}
function preview(item){
 const name=item.company||item.en
 return `${art(item)}<div class="summary"><div class="eyeline">${item.meta} <i></i> ${item.role}</div><h2>${item.title}</h2><div class="english">${name}</div>
 <p>${item.brief}</p>${tags(item)}
 <div class="actions"><a class="action" href="${url(group,selected)}">${group===4?'查看清单':'查看详情'}${icon('go')}</a></div></div>`
}
function detail(s,item){
 const canStep=(city?city.items:s.items).length>1
 const list=item.entries?`<div class="gamelist">${item.entries.map(x=>`<div>${icon('diamond')}${x}</div>`).join('')}</div>`:`<dl>${item.list.map(([t,p])=>`<div><dt>${t}</dt><dd>${p}</dd></div>`).join('')}</dl>`
 const related=item.related?`<h3>相关作品</h3><div class="related">${item.related.map(i=>`<a href="${url(2,i)}">${works[i].title}${icon('go')}</a>`).join('')}</div>`:''
 return `${navigation(s,item)}<article class="detail">${canStep?`<div class="turn"><button data-step="-1">上一项</button><small>${num(city?cityMemory[city.id]+1:selected+1)} / ${num(city?city.items.length:s.items.length)}</small><button data-step="1">下一项</button></div>`:''}<div class="eyeline">${item.meta} <i></i> ${item.role}</div><h1>${item.title}</h1><div class="english">${item.company||item.en}</div>
 ${item.entries?'':`<p>${item.brief}</p>`}${tags(item)}
 <div class="detailsBody ${item.page?'withArt':''}">${item.page?`<div class="media">${art(item)}<div class="actions"><button class="action" data-view="${item.page}">查看作品原页 ${icon('expand')}</button></div></div>`:''}
 <div>${levels(item)}<h3>${titles[group]}</h3>${list}${related}</div></div>
 </article>`
}
function pick(i,focus=false){
 if(selected!==i)cue('move')
 selected=i
 if(group===-1){if(!city)rootIndex=i}
 else memory[group]=i
 const current=main.querySelector('[data-index="'+i+'"]')
 main.querySelectorAll('[data-index]').forEach(x=>x.classList.toggle('selected',x===current))
 if(group===-1)mapPick(i)
 else{
   const s=sections[group]
   showPanel($('#preview'),preview(s.items[i]))
   $('#hint').textContent=s.items.length+' '+labels[group]+'　/　'+s.en
 }
 if(focus&&current){
   current.focus({preventScroll:true})
   current.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
const switchPage=$('#switchPage')
let portfolioHash='#home'
switchPage.onclick=()=>{location.hash=location.hash==='#construction'?portfolioHash:'#construction'}
function route(){
 const priorDepth=depth
 const wasCity=!!city&&group===-1
 if(!depth&&main.querySelector('.home'))homeScroll=window.scrollY
 let [id,number,from]=location.hash.slice(1).split('/')
 group=sections.findIndex(s=>s.id===id)
 const s=sections[group]
 const item=s?.items[Number(number)-1]
 city=places.find(c=>id==='city'?c.id===number:item&&from===c.id&&c.items.some(([g,j])=>g===group&&j===Number(number)-1))
 depth=item?2:s||city?1:0
 selected=s?(item?Number(number)-1:memory[group]):city?cityMemory[city.id]||0:rootIndex
 if(s){rootIndex=group;memory[group]=selected}
 if(city&&item)cityMemory[city.id]=city.items.findIndex(([g,j])=>g===group&&j===selected)
 if(viewer.open)viewer.close()
 if(mail.open)mail.close()
 if($('#jukebox').open)$('#jukebox').close()
 const building=id==='construction'
 document.body.classList.toggle('construction',building)
 switchPage.querySelector('span').textContent=building?'返回作品集':'切换新网站'
 if(building){
   document.title='网页施工中'
   document.body.classList.remove('mapOpen')
   main.classList.remove('filtering')
   morph(main,'<section class="building"><h1>网页施工中</h1></section>')
   window.scrollTo(0,0)
   return
 }
 portfolioHash=location.hash||'#home'
 document.body.dataset.depth=depth
 document.body.classList.toggle('mapOpen',group===-1)
 document.title=(item?.title||city?.name||s?.title||'游戏策划作品集')+' ｜ 杨远秋 Zachary'
 main.classList.remove('filtering')
 if(!s)drawMapPage()
 else morph(main,item?detail(s,item):category(s),depth<priorDepth)

 if(s&&!item&&main.querySelector('.mini'))highlight(group)
 if(!item)pick(selected)
 else $('#hint').textContent=s.title+'　/　'+item.title
 $('#keys').innerHTML=(item?'<kbd>←</kbd><kbd>→</kbd> 切换':'<kbd>↑</kbd><kbd>↓</kbd> 选择　<kbd>Enter</kbd> 确认')+(city&&!s?'　<kbd>←</kbd><kbd>→</kbd> 切换城市':'')+(s||city?'　<kbd>Esc</kbd> 返回':'')
 if(!depth)$('#keys').insertAdjacentHTML('beforeend',mapHint)
 if($('#find')){
   $('#find').oninput=search
   if(number==='mobile'||number==='pc'){
     $('#find').value=number==='mobile'?'手游':'端游'
     search()
   }
 }
 if(!$('#shell').inert&&['contact','profile'].includes(id)&&!mail.open)mail.showModal()
 if(!(wasCity&&city&&!s))window.scrollTo(0,depth===0?homeScroll:0)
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
 showPanel($('#preview'),'<div class="summary"><h2>搜索结果</h2>'+(results.length?results.map(({i,matches})=>`<a class="result" href="${url(4,i)}"><b>${games[i].meta} · ${games[i].title}</b><p>${matches.join('　/　')}</p></a>`).join(''):'<p>没有找到相关游戏，试试更短的关键词。</p>')+'</div>',true)
}
function step(delta){
 if(city){location.hash=cityAddress((cityMemory[city.id]+delta+city.items.length)%city.items.length);return}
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
// Layout changes fire pointerover even when the pointer never moved.
let lastX,lastY
function rememberPointer(e){lastX=e.clientX;lastY=e.clientY}
window.addEventListener('pointerdown',rememberPointer,true)
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||(e.clientX===lastX&&e.clientY===lastY))return
 rememberPointer(e)
 if(!e.buttons&&main.contains(e.target))hover(e)
})
main.addEventListener('focusin',e=>{
 if(e.target.matches(':focus-visible'))hover(e)
})
main.addEventListener('click',e=>{
 const link=e.target.closest('[data-employer]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 const i=Number(link.dataset.employer)
 cityMemory.hangzhou=i
 if(city?.id==='hangzhou'&&group===-1){
   e.preventDefault()
   pick(i)
 }
})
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
 if($('#shell').inert||document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return
 if(document.body.classList.contains('construction')){
   if(e.key==='Escape')switchPage.click()
   return
 }
 if(e.target.matches('input')){
   if(e.key==='Enter')main.querySelector('.result')?.click()
   if(e.key==='Escape'){e.target.value='';search();e.target.blur()}
   return
 }
 if(e.key==='Escape'&&depth){cue('back');location.hash=depth===2?(city?'#city/'+city.id:url(group)):'#home';return}
 if(depth===2){
   if(['ArrowLeft','ArrowRight'].includes(e.key)){cue('move');step(e.key==='ArrowLeft'?-1:1)}
   return
 }
 if(city&&['ArrowLeft','ArrowRight'].includes(e.key)){
   const i=(places.indexOf(city)+(e.key==='ArrowRight'?1:-1)+places.length)%places.length
   cue('move')
   location.hash='#city/'+places[i].id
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
