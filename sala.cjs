// A TV só é servida no próprio Mac. A rede recebe apenas o controle.
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const {execFileSync,spawn} = require('node:child_process');
const {randomBytes} = require('node:crypto');
const {WebSocketServer} = require('ws');
const qr = require('qrcode-generator');
const port = Number(process.env.LILI_PORT || 8733);
const local = '127.0.0.1';
const read = file => fs.readFileSync(__dirname+'/'+file,'utf8');
const neural=require('./voz.cjs');
const tv = read('Lili-prototipo.html').replace('<html lang="pt-BR">','<html lang="pt-BR" data-neural="'+(neural.installed?'yes':'no')+'">');
const mobile = read('controle.html').replace('/* FONTES */',tv.match(/@font-face.*\n@font-face.*/)[0]);
let preferred='en0';
try { preferred=execFileSync('/sbin/route',['-n','get','default'],{encoding:'utf8'}).match(/interface: (\w+)/)[1] }catch{}
const interfaces=os.networkInterfaces();
const ip=[preferred,...Object.keys(interfaces).filter(k=>/^en\d+$/.test(k))]
  .flatMap(k=>interfaces[k]||[]).find(x=>x.family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address;
if(!ip)throw Error('Conecte o Mac ao Wi-Fi da casa e abra novamente.');
const url='http://'+local+':'+port+'/';
const secret=()=>randomBytes(24).toString('base64url');
let screen,phone,invite,expires=0,resume,last=Date.now();
function send(socket,body){
  if(socket?.readyState===1) socket.send(JSON.stringify(body));
}
function revoke(){
  invite=resume=null;
  phone?.close(4001,'desconectado');phone=null;
}
function issue(){
  revoke();invite=secret();expires=Date.now()+180000;
  const code=qr(0,'M');
  code.addData('http://'+ip+':'+port+'/#'+invite);
  code.make();
  const svg=code.createSvgTag({cellSize:6,margin:24,scalable:true});
  send(screen,{type:'qr',src:'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64'),expires});
}
function serve(address,isTV){
  const host=address+':'+port;
  const server=http.createServer((req,res)=>{
    if(isTV && req.headers.host===host && !req.headers.origin && req.method==='POST' &&
       req.url==='/fechar' && req.headers['x-lili']==='fechar'){
      res.writeHead(204);res.end(()=>process.exit(0));return;
    }
    if(isTV && req.headers.host===host){
      if(req.url==='/voz' && req.method==='POST' && req.headers.origin==='http://'+host)
        return neural.request(req,res);
      if(req.method==='GET' && /^\/musicas\/(passinhos|balanco|estatua)\.mp3$/.test(req.url)){
        const file=__dirname+req.url;
        if(!fs.existsSync(file)){res.writeHead(404);res.end();return}
        const size=fs.statSync(file).size;
        const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
        const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1;
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
        const headers={'Content-Type':'audio/mpeg','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
        if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
        res.writeHead(range?206:200,headers);
        fs.createReadStream(file,{start,end}).pipe(res);return;
      }
    }
    if(req.headers.host!==host || req.method!=='GET'||req.url!=='/'){
      res.writeHead(404);res.end();return;
    }
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
      'Permissions-Policy':'microphone=(), geolocation=(), camera='+(isTV?'(self)':'()'),
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; media-src 'self' blob:; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src 'self' ws://"+host});
    res.end(isTV?tv:mobile);
  });
  const sockets=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
  server.on('upgrade',(req,socket,head)=>{
    if(req.headers.host!==host || req.headers.origin!=='http://'+host || req.url!=='/sala' || sockets.clients.size>=16){
      socket.destroy();return;
    }
    sockets.handleUpgrade(req,socket,head,ws=>{
      ws.on('error',()=>ws.terminate());
      ws.alive=true;ws.on('pong',()=>ws.alive=true);
      if(isTV){
        if(screen){ws.close(4003);return}
        screen=ws;issue();
      }
      const timeout=setTimeout(()=>{if(ws!==screen&&ws!==phone)ws.terminate()},6000);
      ws.on('close',()=>{
        clearTimeout(timeout);
        if(ws===screen){screen=null;revoke()}
        if(ws===phone){phone=null;send(screen,{type:'away'})}
      });
      ws.on('message',data=>{
        let m;
        try{m=JSON.parse(data)}catch{return ws.close(4001)}
        if(!m||typeof m!=='object')return ws.close(4001);
        if(isTV && ws===screen){
          if(m.type==='new')issue();
          if(m.type==='stop'){revoke();ws.close()}
          if(m.type==='state')send(phone,m);

          return;
        }
        if(isTV)return;
        if(ws!==phone){
          if(!screen || m.type!=='join')return ws.close(4001);
          if(invite && m.key===invite && Date.now()<expires){
            invite=null;resume=secret();
          }else if(!resume||m.resume!==resume)return ws.close(4001);
          phone?.close(4001);phone=ws;last=Date.now();
          send(phone,{type:'ready',resume});send(screen,{type:'paired'});return;
        }
        if(m.type==='leave'){revoke();send(screen,{type:'left'});return}
        if(m.type==='cmd' && typeof m.action==='string' && m.action.length<25 &&
          typeof m.value==='string' && m.value.length<=120 && Number.isSafeInteger(m.id)){
          last=Date.now();
          send(screen,{type:'cmd',action:m.action,value:m.value,id:m.id});
        }
      });
    });
  });
  server.once('error',e=>{
    if(isTV && e.code==='EADDRINUSE' && process.argv.includes('--open')){
      console.log('A porta já está em uso. Confira a janela da Lili.');
      process.exit(0);
    }
    console.error('Não consegui abrir a sala.',e.code);process.exit(1);
  });
  setInterval(()=>{
    for(const ws of sockets.clients){
      if(!ws.alive)ws.terminate();
      else {ws.alive=false;ws.ping()}
    }
  },10000);
  return server;
}
serve(local,true).listen(port,local,()=>{
  serve(ip,false).listen(port,ip,()=>{
    console.log('Lili na TV • '+url+'  |  Controle disponível na rede local.\nPara fechar o servidor, pressione Control + C.');
    if(process.argv.includes('--open'))spawn('/usr/bin/open',['-a','Google Chrome',url]);
  });
});
setInterval(()=>{
  if(Date.now()-last>2*60*60*1000)process.exit(0);
},30000);
