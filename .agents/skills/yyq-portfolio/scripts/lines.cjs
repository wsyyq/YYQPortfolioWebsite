// Natural Earth 1:10m land and 1:50m rivers. Same Mercator grid as project().
const fs=require('node:fs')
const features=file=>JSON.parse(fs.readFileSync(file,'utf8')).features
const project=([lon,lat])=>[((lon+180)/360*128-101)*200,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*128-51)*200]
function simplify(pts,eps){
 if(pts.length<=2)return pts
 const [a,b]=pts[0],[c,d]=pts.at(-1),u=c-a,v=d-b
 let best=eps*eps,split=0
 for(let i=1;i<pts.length-1;i++){
  const x=pts[i][0]-a,y=pts[i][1]-b,t=Math.min(1,Math.max(0,(x*u+y*v)/(u*u+v*v||1)))
  const dist=(x-t*u)**2+(y-t*v)**2
  if(dist>best){best=dist;split=i}
 }
 return split?[...simplify(pts.slice(0,split+1),eps).slice(0,-1),...simplify(pts.slice(split),eps)]:[pts[0],pts.at(-1)]
}
function segment(line,land){
 let pts=line.map(project)
 if(!pts.some(([x,y])=>x>=-15&&y>=-15&&x<=2015&&y<=1215))return ''
 pts=pts.map(([x,y])=>[Math.max(-50,Math.min(2050,x)),Math.max(-50,Math.min(1250,y))])
 pts=simplify(pts,land?1.25:1.8)
 if(land&&pts.length<4)return ''
 return 'M'+pts.map(([x,y])=>Math.round(x)+' '+Math.round(y)).join(' ')+(land?'Z':'')
}
let land='',water=''
for(const {geometry:g} of features(process.argv[2])){
 for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
   for(const loop of poly)land+=segment(loop,true)
 }
}
for(const {geometry:g,properties:p} of features(process.argv[3])){
 if(p.scalerank>5)continue
 for(const line of g.type==='MultiLineString'?g.coordinates:[g.coordinates])water+=segment(line,false)
}
if(land.length<100||water.length<30)throw Error('Missing geographic data')
console.log(JSON.stringify({land,water}))
