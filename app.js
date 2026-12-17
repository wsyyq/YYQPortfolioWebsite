const $ = s=>document.querySelector(s)
const icons={
 school:'M2 4H22V17H2ZM6 8H12M6 11H10M16 14 20 9M9 17 6 21M15 17 18 21',
 cube:'M3 7 12 2 21 7 12 12 3 7V17L12 22 21 17V7 M12 12V22 M8 4.5 16.5 9.5',
 skill:'M12 2 16 6 12 10 8 6Z M6 10 10 14 6 18 2 14Z M18 10 22 14 18 18 14 14Z M12 16 15 19 12 22 9 19Z',
 pad:'M7 6H17Q21 6 22 17Q21 22 16 16H8Q3 22 2 17Q3 6 7 6Z M6 11H10M8 9V13M15 12H15.2M18 10H18.2',
 mail:'M2 5H22V19H2Z M2 6 12 13 22 6',back:'M15 5 8 12 15 19', go:'M9 5 16 12 9 19',
 expand:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
 diamond:'M12 2 22 12 12 22 2 12Z M12 9 15 12 12 15 9 12Z'
}
const menuPairs=[
 {name:'学士帽 · 公文包',book:'M1 9 12 3 23 9 12 15Z M5 12V17Q12 22 19 17V12M22 10V17L21 19H23ZM10 9H14',bag:'M3 7 5 5H19L21 7V19L19 21H5L3 19Z M8 5V3H16V5M3 9 9 12H15L21 9M10 11H14V15H10ZM6 16V18M18 16V18'},
 {name:'书页 · 工牌',book:'M2 6Q8 5 12 9Q16 5 22 6V18Q17 17 12 21Q7 17 2 18Z M12 9V21M5 10 9 11.5M5 13 9 14.5M15 11.5 19 10M12 1V5M8 3 9 5M16 3 15 5',bag:'M8 5H5L3 7V20L5 22H19L21 20V7L19 5H16 M9 2H15V7H9Z M7 18Q9 14 11 18 M11 12A2 2 0 1 1 7 12A2 2 0 1 1 11 12M14 12H18M14 16H17'},
 {name:'学院 · 工坊',book:'M2 9 12 2 22 9ZM4 11H20M5 13V18M10 13V18M14 13V18M19 13V18M4 20H20M2 22H22M11 6H13',bag:'M21 5 17 9 14 6 18 2A6 6 0 0 0 10 10L2 18 6 22 14 14A6 6 0 0 0 21 5ZM6 18 7 17 M3 3 5 7 8 8 7 5ZM15 16 20 21 22 19 17 14'}
]
// Original small enamel badges. Draw at 24 units within a metal bezel.
const reliefArt={
 folio:'<path fill="#984e2b" stroke="#f6cc77" d="M1 6Q6 4 12 8Q18 4 23 6V20Q18 18 12 22Q6 18 1 20Z"/><path fill="url(#ivory)" d="M2 4Q7 3 12 7Q17 3 22 4V18Q17 17 12 20Q7 17 2 18Z"/><path fill="#af976c" d="M10 6L12 7 14 6 12 20Z"/><path stroke="#725136" d="M4 9L9 10M4 12L9 13M16 10L20 9M16 13L20 12"/><path stroke="#ffdb7b" stroke-width="1.4" d="M12 1V4M7 1L9 4M17 1L15 4"/>',
 pass:'<rect x="3" y="5" width="18" height="17" rx="1.5" fill="url(#hide)" stroke="#ffc068"/><rect x="4" y="7" width="16" height="13" fill="url(#ivory)"/><path fill="#1d4962" d="M5 18Q6 12 9 14Q12 12 13 18Z"/><circle cx="9" cy="11.5" r="2.4" fill="#315367"/><path stroke="#724126" stroke-width="1.3" d="M14 11H19M14 14H18M14 17H17"/><rect x="9" y="1" width="6" height="6" rx="1" fill="url(#brass)" stroke="#634229"/>',
 hall:'<path fill="#5a473e" d="M4 9H20V19H4Z"/><path fill="url(#brass)" d="M0 8 12 1 24 8V9H0ZM2 18H22V20H2Z"/><path fill="url(#ivory)" d="M3 9H21V11H3ZM4 11H7V18H4ZM10.5 11H13.5V18H10.5ZM17 11H20V18H17ZM1 20H23V22H1Z"/><path fill="#653524" d="M6 7 12 3.5 18 7Z"/>',
 tools:'<g transform="rotate(-45 12 12)"><path fill="url(#hide)" stroke="#ffc979" d="M10 2H14V23H10Z"/><path fill="url(#brass)" d="M4 2H17L21 7H4Z"/></g><path stroke="#17323f" stroke-width=".8" fill="url(#ivory)" d="M21 5 17 9 14 6 18 2A6 6 0 0 0 10 10L2 18 6 22 14 14A6 6 0 0 0 21 5Z"/><circle cx="6" cy="18" r="1.5" fill="#102e3b"/>',
 cap:'<path fill="#18384e" stroke="#e7ca8a" d="M4 11V17Q12 23 20 17V11"/><path fill="url(#ivory)" d="M1 9 12 3 23 9 12 15Z"/><path fill="#4c7789" d="M12 5 19 9 12 13 5 9Z"/><path fill="none" stroke="#ffe097" stroke-width="1.5" d="M12 9H22V18"/><circle fill="#ffa736" cx="22" cy="18" r="1.8"/>',
 case:'<path fill="none" stroke="#e6c89c" stroke-width="2.4" d="M8 8V4H16V8"/><rect x="2" y="7" width="20" height="14" rx="2" fill="url(#hide)" stroke="#f8cb7b"/><path fill="#bc7646" stroke="#ffe0a0" d="M2 7H22V12L12 15 2 12Z"/><path d="M6 7V20M18 7V20" stroke="#73351d" stroke-width="2"/><rect x="10" y="12" width="4" height="5" rx="1" fill="url(#brass)"/>',
 cube:'<path fill="url(#brass)" d="M1 7 12 1 23 7 12 13Z"/><path fill="url(#hide)" d="M1 7V18L12 24V13Z"/><path fill="#814628" d="M12 13V24L23 18V7Z"/><path fill="none" stroke="#f5d394" stroke-width="1.6" d="M2 8 12 13 22 8V18L12 23 2 18V8L12 2 22 8M12 13V22M3 17 11 13M14 13 21 17"/>',
 skill:'<path fill="url(#brass)" d="M10 1H14V4L17 5 19 3 22 6 20 8 21 10H24V14H21L20 16 22 18 19 21 17 19 14 20V23H10V20L7 19 5 21 2 18 4 16 3 14H0V10H3L4 8 2 6 5 3 7 5 10 4Z"/><circle cx="12" cy="12" r="7" fill="#143c49"/><path fill="url(#iceGem)" d="M12 5 17 12 12 19 7 12Z"/>',
 pad:'<path fill="url(#ivory)" d="M6 5H18Q21 5 22 12L23 18Q22 23 16 16H8Q2 23 1 18L2 12Q3 5 6 5"/><path stroke="#244253" stroke-width="2.2" d="M4 11H10M7 8V14"/><circle cx="16" cy="12" r="1.5" fill="#96341e"/><circle cx="19" cy="9" r="1.5" fill="#308797"/>',
 school:'<path fill="url(#hide)" d="M1 5 12 7 23 5V20L12 22 1 20Z"/><path fill="url(#ivory)" d="M2 4Q7 2 12 6Q17 2 22 4V18Q16 16 12 20Q8 16 2 18Z"/><path stroke="#8d6c49" d="M12 6V20M4 8 10 9M4 11 10 12M15 9 20 8M15 12 20 11"/><path fill="#b3402a" d="M16 4V17L18 15 20 16V3Z"/>'
}
function badge(key,index=currentPair){
 const variant={book:['cap','folio','hall'],bag:['case','pass','tools']}
 const art=reliefArt[variant[key]?.[index]||key]
 return `<svg class="medal" data-badge="${key}" viewBox="-7 -7 38 38" aria-hidden="true"><circle cx="12" cy="12" r="18" fill="url(#brass)" stroke="#1a130a"/><circle cx="12" cy="12" r="16.3" fill="url(#enamel)" stroke="#261e18"/><path d="M-2 7Q12 -12 26 7" fill="none" stroke="#e4ffeb" opacity=".36"/><g>${art}</g></svg>`
}
document.body.insertAdjacentHTML('afterbegin',`<svg class="pigments" aria-hidden="true"><defs>
<linearGradient id="brass" x2=".35" y2="1"><stop stop-color="#fff4b7"/><stop offset=".33" stop-color="#a4773f"/><stop offset=".54" stop-color="#ffeaaa"/><stop offset=".8" stop-color="#77502a"/><stop offset="1" stop-color="#e7c990"/></linearGradient>
<linearGradient id="ivory" x2=".65" y2="1"><stop stop-color="white"/><stop offset=".6" stop-color="#e1dccc"/><stop offset="1" stop-color="#91a1ab"/></linearGradient>
<linearGradient id="hide" x2=".4" y2="1"><stop stop-color="#e4a461"/><stop offset="1" stop-color="#6d351e"/></linearGradient>
<linearGradient id="iceGem" x2="1" y2=".4"><stop stop-color="white"/><stop offset=".5" stop-color="#86fff9"/><stop offset="1" stop-color="#0a8da3"/></linearGradient>
<radialGradient id="enamel" cx=".4" cy=".14" r=".95"><stop stop-color="#397775"/><stop offset=".62" stop-color="#103937"/><stop offset="1" stop-color="#03171b"/></radialGradient>
</defs></svg>`)
function selectPair(index){
 currentPair=index
 document.querySelectorAll('.menu [data-badge]').forEach(svg=>svg.outerHTML=badge(svg.dataset.badge,index))
 const {book,bag}=menuPairs[index]
 Object.assign(icons,{book,bag})
 document.querySelectorAll('[data-glyph]').forEach(svg=>svg.firstElementChild.setAttribute('d',icons[svg.dataset.glyph]))
 document.querySelectorAll('#pairOptions button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
$('#pairOptions').innerHTML=menuPairs.map((pair,i)=>`<button data-pair="${i}"><span>${badge('book',i)}${badge('bag',i)}</span>${i+1} · ${pair.name}</button>`).join('')
$('#pairOptions').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 selectPair(+btn.dataset.pair)
 localSet('icons',btn.dataset.pair)
 $('#marks').close()
}
let currentPair=Number(localGet('icons'))
selectPair(menuPairs[currentPair]?currentPair:0)
const icon=k=>`<svg class="icon" data-glyph="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const main=$('#main'), viewer=$('#viewer'),mail=$('#mail')
const num=n=>String(n).padStart(2,'0')
const total=games.reduce((n,g)=>n+g.entries.length,0)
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
 {id:'shanghai',name:'上海',en:'Shanghai',lon:121.474,lat:31.230,items:[[0,1],[2]]},
 {id:'hangzhou',name:'杭州',en:'Hangzhou',lon:120.155,lat:30.274,items:[[1,1],[1,2]]},
 {id:'guangzhou',name:'广州',en:'Guangzhou',lon:113.264,lat:23.129,items:[[0,0]]},
 {id:'shenzhen',name:'深圳',en:'Shenzhen',lon:114.058,lat:22.543,items:[[1,0]]},
 {id:'zhuhai',name:'珠海',en:'Zhuhai',lon:113.577,lat:22.271,items:[[5,0]]}
]
const cityMemory={}
let city
function project(c){
 return [((c.lon+180)/360*128-101)*10,((1-Math.asinh(Math.tan(c.lat*Math.PI/180))/Math.PI)/2*128-51)*100/6]
}
const institutions={
 shanghai:['shvfs','温哥华电影学院'],
 hangzhou:['netease','网易 · 杭州炎魂'],
 guangzhou:['scnu','华南师范大学'],
 shenzhen:['tencent','腾讯'],
 zhuhai:['schoolSeal','珠海市实验中学']
}
const markFiles={shvfs:'art/marks/shvfs.png',netease:'art/marks/netease.png',scnu:'art/marks/scnu.png',tencent:'art/marks/tencent.png',schoolSeal:'art/marks/zhuhai.jpg'}
function cityPin(c){
 const [x,y]=project(c)
 const [mark,name]=institutions[c.id]
 const symbol=`<em class="org ${mark}"><img alt="" src="${markFiles[mark]}"></em>`
 return `<a data-city="${c.id}" href="#city/${c.id}" class="pin ${c.id}" style="left:${x}%;top:${y}%" aria-label="${name} · ${c.name}相关经历"><i></i><span>${symbol}<b>${name}</b><small>${c.name} <u>${c.en.toUpperCase()}</u></small></span></a>`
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
   if(pane.querySelector('.pin:focus'))document.activeElement.blur()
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
function chart(){
 return `<nav class="chart" aria-label="东南沿海城市地图">
 <span class="mapTip"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15 21 21M7 10H13M10 7V13"/></svg>点击城市即可放大查看详情</span>
 <svg class="compass" aria-hidden="true" viewBox="-55 -64 110 119" fill="none" stroke="currentColor">
 <circle r="45" stroke-dasharray="63.69 7" transform="rotate(4.45)"/><circle r="39" stroke-width="4" stroke-dasharray=".9 4.205"/>
 <path d="M-49 0H49M0 -43V49M-22 -22 22 22M-22 22 22 -22" opacity=".6"/>
 <path d="M0 -34 9 8 0 3-9 8Z" fill="#062645"/><path d="M0 -34V3L-9 8Z" fill="currentColor"/>
 <path d="M0 32 4 11 0 8-4 11Z"/><path d="M-4 -46V-58L4 -46V-58" stroke-width="2"/>
 </svg>
 <div class="coast"><div class="relief"></div>
 <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
 ${places.map(cityPin).join('')}
 </div>
 </nav>`
}
function highlight(i){
 const pins=[...main.querySelectorAll('[data-city]')]
 const active=pins.filter((el,n)=>{
   const c=places[n]
   const on=city?c===city:c.items.some(([g])=>g===i)
   el.classList.toggle('hot',on)
   el.setAttribute('aria-current',on?'location':'false')
   return on
 })
 const path=main.querySelector('.path')
 path.innerHTML=''
 if(active.length===2){
   const [[x,y],[x2,y2]]=active.map(p=>[parseFloat(p.style.left),parseFloat(p.style.top)])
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
 <nav class="menu cityMenu" aria-label="${city.name}相关经历">${city.items.map(([g,j],i)=>`<a class="option" data-index="${i}" href="${cityAddress(i)}">${badge(sections[g].icon)}<b>${j===undefined?sections[g].title:sections[g].items[j].title}</b><small>${j===undefined?sections[g].items.length+' 项':sections[g].title.slice(0,2)}</small>${icon('go')}</a>`).join('')}</nav></div>
 ${chart()}<aside class="spotlight" id="spotlight"></aside></section>`
}
function cityPreview(i){
 const [g,j]=city.items[i],s=sections[g],item=s.items[j]
 cityMemory[city.id]=i
 if(j===undefined){
   $('#hint').textContent=city.name+'　/　'+s.title
   return `<div class="briefTop"><span>${icon(s.icon)}${s.title}</span><small>共 ${s.items.length} 项</small></div>
   <a class="cityDetail" href="${url(g)}"><p>${s.brief}</p><span>查看全部作品 ${icon('go')}</span></a>`
 }
 $('#hint').textContent=city.name+'　/　'+s.title+'　/　'+item.title
 return `<div class="briefTop"><span>${icon(s.icon)}${s.title}</span><small>${item.meta}</small></div>
 <a class="cityDetail" href="${cityAddress(i)}"><b>${item.title}</b><p>${item.brief}</p><span>查看详情 ${icon('go')}</span></a>`
}
function dossier(i){
 const s=sections[i]
 const top=[
   ['学习经历','两所院校'],['实习履历','三段经历'],['精选作品','共 '+works.length+' 项'],['能力概览','四个方向'],['游玩记录',total+' 条记录'],['教学经历','珠海']
 ][i]
 const rows=[education.map((x,j)=>[x.title,x.meta,x.tags[j]]),jobs.map(x=>[x.title,x.meta,x.tags[0]]),works.slice(0,3).map(x=>[x.title,x.en,x.tags[0]]),skills.map(x=>[x.title,x.role,'']),['端游','手游'].map(platform=>{const group=games.filter(x=>x.meta===platform);return [platform,platform==='端游'?'角色扮演、射击、策略、AVG 等':'二次元 RPG / 数值卡牌 / SLG',group.length+' 类']}),teaching.map(t=>[t.title,t.meta,t.role])][i]
 return `<div class="briefTop"><span>${icon(s.icon)}${top[0]}</span><small>${top[1]}</small></div>
 <div class="summaryRows rows${rows.length}">${rows.map(([title,t,tag],j)=>`<a href="${i===4?(j?'#games/mobile':'#games/pc'):url(i,j)}"><b>${title}</b><small>${t}</small>${tag?'<em>'+tag+'</em>':''}${icon('go')}</a>`).join('')}</div>`
}
function mapPick(i){
 if(city){
   highlight()
   showPanel($('#spotlight'),cityPreview(i))
 }else{
   highlight(i)
   showPanel($('#spotlight'),dossier(i))
   $('#hint').textContent=sections[i].brief
 }
}
function levels(item){
 return item.levels?`<div class="levels"><h3>参与制作的关卡</h3>${item.levels.map((t,i)=>`<div><small>${num(i+1)}</small>${t}</div>`).join('')}</div>`:''
}
function home(){
 return `<section class="home"><div class="identity">
 <div class="kicker"><i></i> GAME DESIGNER</div>
 <h1>杨远秋</h1><p>游戏策划 <em></em> 战斗 · 关卡 · 系统</p>
 <div class="origin"><span>居住地</span>山西省汾阳市<i></i><span>祖籍</span>重庆市綦江市</div>
 <nav class="menu" aria-label="主菜单">${sections.map((s,i)=>`<a class="option" data-index="${i}" href="${url(i)}">${badge(s.icon)}<b>${s.title}</b><small>${s.en.toUpperCase()}</small>${icon('go')}</a>`).join('')}</nav>
 </div>
 ${chart()}<aside class="spotlight" id="spotlight"></aside></section>`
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
 return `<button class="illustration" data-view="${item.page}" aria-label="放大查看作品原页"><img src="art/${item.page}.webp" alt="${item.title} 项目画面" style="width:${50000/w}%;left:-${x/w*100}%;top:${(1-h/w*2.6)*50-y/w*260}%">${depth===1?'<span>'+icon('expand')+' 作品原页</span>':''}</button>`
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
function route(){
 const priorDepth=depth
 const wasCity=!!city&&group===-1
 if(!depth&&main.firstElementChild)homeScroll=window.scrollY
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
 if($('#find')){
   $('#find').oninput=search
   if(number==='mobile'||number==='pc'){
     $('#find').value=number==='mobile'?'手游':'端游'
     search()
   }
 }
 if(['contact','profile'].includes(id)&&!mail.open)mail.showModal()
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
 if(viewer.open||mail.open||$('#marks').open||e.metaKey||e.altKey||e.ctrlKey)return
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
