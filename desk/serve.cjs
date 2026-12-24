const fs=require('node:fs');
const path=require('node:path');
const {createServer}=require('node:http');

const root=fs.realpathSync(path.join(__dirname,'..'));
const prefix='/YYQPortfolioWebsite/';
const port=Number(process.argv[2]||4173);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid preview port');
const types={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png',
  '.jpg':'image/jpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'
};

createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(pathname==='/'){res.writeHead(302,{Location:prefix}).end();return;}
    if(!pathname.startsWith(prefix)){res.writeHead(404).end();return;}
    let relative=pathname.slice(prefix.length);
    if(!relative||relative.endsWith('/'))relative+='index.html';
    const parts=relative.split('/');
    const type=types[path.extname(relative)];
    if(!type||parts.some(p=>!p||p.startsWith('.')||p.includes('\\')||p.includes(':'))){
      res.writeHead(404).end();return;
    }
    const file=await fs.promises.realpath(path.join(root,...parts));
    const local=path.relative(root,file);
    if(!local||local==='..'||local.startsWith('..'+path.sep)||path.isAbsolute(local)){res.writeHead(404).end();return;}
    const {size}=await fs.promises.stat(file);
    const headers={'Content-Type':type,'Cache-Control':'no-store'};
    if(req.method==='HEAD'){res.writeHead(200,{...headers,'Content-Length':size}).end();return;}
    const audio=type.startsWith('audio/');
    if(audio)headers['Accept-Ranges']='bytes';
    const range=audio&&/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    let start=0,end=size-1,status=200;
    if(range){
      start=Number(range[1]);
      end=range[2]?Math.min(Number(range[2]),end):end;
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
      headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      status=206;
    }
    res.writeHead(status,{...headers,'Content-Length':end-start+1});
    fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
  }catch{
    if(!res.headersSent)res.writeHead(404);
    res.end();
  }
}).listen(port,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:'+port+prefix));
