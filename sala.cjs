// A tela do Mac continua disponível. A TV na rede usa um endereço curto da sessão.
const {randomInt}=require('node:crypto');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const {execFileSync,spawn} = require('node:child_process');
const {randomBytes} = require('node:crypto');
const {WebSocketServer} = require('ws');
const qr = require('qrcode-generator');
const port = Number(process.env.LILI_PORT || 8734);
const local = '127.0.0.1';
const read = file => fs.readFileSync(__dirname+'/'+file,'utf8');
const neural=require('./voz.cjs');
const escuta=require('./escuta.cjs');
// Somente links escolhidos pelo adulto. O aplicativo não baixa mídia externa.
const clipes=[
  ['b1dYkXjj-1o','Estátua','Xuxa'],
  ['QMYf73veDdI','O Jacaré Foi Passear lá na Lagoa','Manuela Mellos'],
  ['LwX6FNc0NZE','Sopa','Palavra Cantada'],
  ['r87JrGEC45s','O Sabão','3 Palavrinhas'],
  ['QlPTga-qpCU','Dança do Canguru','Aline Barros']
];
const catalogo=page=>page.replace('/* CLIPES */',JSON.stringify(clipes).slice(1,-1));
const tv = catalogo(read('Lili-prototipo.html')).replaceAll('url("prado.png")','url("/prado.png")').replace('src="node_modules/','src="/node_modules/').replace('src="lili3d.js"','src="/lili3d.js"').replace('<html lang="pt-BR">','<html lang="pt-BR" data-neural="'+(neural.installed?'yes':'no')+'">');
const mobile = catalogo(read('controle.html')).replace('/* PISTAS */',read('pistas.js')).replace('/* FONTES */',tv.match(/@font-face.*\n@font-face.*/)[0]);
let preferred='en0';
try { preferred=execFileSync('/sbin/route',['-n','get','default'],{encoding:'utf8'}).match(/interface: (\w+)/)[1] }catch{}
const interfaces=os.networkInterfaces();
const ip=[preferred,...Object.keys(interfaces).filter(k=>/^en\d+$/.test(k))]
  .flatMap(k=>interfaces[k]||[]).find(x=>x.family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address;
if(!ip)throw Error('Conecte o Mac ao Wi-Fi da casa e abra novamente.');
// Opcional. Só anuncie HTTPS se houver certificado válido para o nome local do Mac.
const tlsHost=process.env.LILI_TLS_HOST;
if(tlsHost&&!/^[a-z0-9.-]+$/i.test(tlsHost))throw Error('Use um nome de host sem porta.');
const tls=tlsHost?{cert:fs.readFileSync(process.env.LILI_TLS_CERT),key:fs.readFileSync(process.env.LILI_TLS_KEY)}:null;
const mobileOrigin=tls?'https://'+tlsHost+':'+(port+1):'http://'+ip+':'+port;
const url='http://'+local+':'+port+'/';
const secret=()=>randomBytes(24).toString('base64url');
// Permite retomar o mesmo endereço durante uma atualização da sala em uso.
const pin=/^[1-9]\d{5}$/.test(process.env.LILI_REABRIR_PIN||'')?process.env.LILI_REABRIR_PIN:String(randomInt(100000,1000000));
delete process.env.LILI_REABRIR_PIN;
const address='http://'+ip+':'+port+'/'+pin;
const displayKey=secret();
const tvPage=tv.replace('<html lang="pt-BR"', '<html lang="pt-BR" data-tv="'+displayKey+'"');
const macPage=tv.replace('id="tools">','id="tools"><button id="tvAddress" class="soft">Ver endereço da TV</button>')
  .replace('</body>', '<dialog id="address"><h2>Lili direto na TV</h2><p>No navegador da TV, digite</p><p style="color:#6735a9;font-size:1.23em">'+address+'</p><p>Pressione OK e leia o QR Code com seu celular. Mantenha o Mac ligado na mesma rede.</p><button class="soft" onclick="this.parentElement.close()">Fechar</button></dialog><script>document.getElementById("tvAddress").onclick=function(){document.getElementById("address").showModal()};if(location.hash==="#tv")document.getElementById("tvAddress").click()</script></body>');
const entry=read('entrada-tv.html');
const misses=new Map();
function html(res,page,host,localOnly,mic=false){
  const wsProtocol=res.socket.encrypted?'wss://':'ws://';
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
    'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
    'Permissions-Policy':'microphone='+(mic?'(self)':'()')+', geolocation=(), camera='+(localOnly?'(self)':'()'),
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'self'; font-src data:; media-src 'self' blob:; img-src data: 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src 'self' "+wsProtocol+host});
  res.end(page);
}
let voiceKey=null;
let screen,phone,invite,expires=0,resume,last=Date.now();
function send(socket,body){
  if(socket?.readyState===1) socket.send(JSON.stringify(body));
}
function revoke(){
  invite=resume=voiceKey=null;
  phone?.close(4001,'desconectado');phone=null;
}
function issue(){
  revoke();invite=secret();expires=Date.now()+180000;
  const code=qr(0,'M');
  code.addData(mobileOrigin+'/controle#'+invite);
  code.make();
  const svg=code.createSvgTag({cellSize:6,margin:24,scalable:true});
  send(screen,{type:'qr',src:'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64'),expires});
}
function serve(bindIP,isLocal,secure=false){
  const host=secure?tlsHost+':'+(port+1):bindIP+':'+port;
  const origin=(secure?'https://':'http://')+host;
  const server=secure?require('node:https').createServer(tls):http.createServer();
  server.on('request',(req,res)=>{
    // O navegador da TV pode completar a barra antes de o adulto digitar /código.
    // Trate apenas caminhos de página, sem mudar comandos, arquivos ou WebSockets.
    const pageRequest=req.method==='GET'||req.method==='HEAD';
    const page=pageRequest?(req.url.split('?',1)[0].replace(/^\/+/, '/').replace(/\/+$/, '')||'/'):null;
    if(isLocal && req.headers.host===host && !req.headers.origin && req.method==='POST' &&
       req.url==='/fechar' && req.headers['x-lili']==='fechar'){
      res.writeHead(204);res.end(()=>process.exit(0));return;
    }
    if(req.headers.host===host){
      if(req.url==='/ouvir' && (!tls||secure||isLocal) && req.method==='POST' && req.headers.origin===origin){
        const client=phone;
        const paired=()=>client&&client===phone&&client.readyState===1&&resume&&req.headers['x-lili-controle']===resume;
        if(!paired()){res.writeHead(403);res.end();return}
        return escuta.request(req,res,paired);
      }
      if(secure){
        if(page==='/controle')return html(res,mobile,host,false,true);
        res.writeHead(404);res.end();return;
      }
      if(page==='/favicon.ico'){res.writeHead(204);res.end();return}
      if(page==='/prado.png'||/^\/lili-2d(?:-festa(?:-sem-laco)?|-sem-laco|-movimentos)?\.png$/.test(page)){
        res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'private, max-age=3600'});
        return fs.createReadStream(__dirname+page).pipe(res);
      }
      if(page==='/lili3d.js'||page==='/node_modules/three/build/three.min.js'){
        res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-cache'});
        return res.end(read(page.slice(1)));
      }
      if(req.url==='/voz' && req.method==='POST' && req.headers.origin===origin){
        if(!isLocal && (!voiceKey || req.headers['x-lili-voz']!==voiceKey)){
          res.writeHead(403);res.end();return;
        }
        return neural.request(req,res);
      }
      if(pageRequest && /^\/(?:musicas\/(?:passinhos|balanco|estatua|festa-estatuas|piquenique|refrao-(?:azul|amarelo|vermelho))\.mp3|dancas\/(?:passinhos|balanco|estatua)\.mp4)$/.test(req.url)){
        const file=__dirname+req.url;
        if(!fs.existsSync(file)){res.writeHead(404);res.end();return}
        const size=fs.statSync(file).size;
        const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
        const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1;
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
        const headers={'Content-Type':file.endsWith('.mp4')?'video/mp4':'audio/mpeg','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
        if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
        res.writeHead(range?206:200,headers);
        if(req.method==='HEAD'){res.end();return}
        const stream=fs.createReadStream(file,{start,end});
        res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);return;
      }
    }
    if(req.headers.host===host && pageRequest){
      if(isLocal && page==='/')return html(res,macPage,host,true);
      if(page==='/controle')return html(res,mobile,host,false,isLocal);
      if(!isLocal && page==='/')return html(res,entry,host,false);
      if(!isLocal && /^\/\d{6}$/.test(page)){
        const addr=req.socket.remoteAddress, now=Date.now();
        const tries=misses.get(addr)||[];
        const recent=tries.filter(t=>now-t<60000);
        if(recent.length>=10){
          res.writeHead(429,{'Content-Type':'text/plain;charset=utf-8'});res.end('Aguarde um minuto e confira o endereço no Mac.');return;
        }
        if(page==='/'+pin){
          misses.delete(addr);return html(res,tvPage,host,false);
        }
        misses.set(addr,[...recent,now]);
        return html(res,entry.replace('Código da sala','Confira o código no Mac'),host,false);
      }
      if(!isLocal && /^\/[\d.,-]+$/.test(page))return html(res,entry.replace('Código da sala','Confira os seis números do código'),host,false);
    }
    res.writeHead(404);res.end();
  });
  const sockets=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
  server.on('upgrade',(req,socket,head)=>{
    if(secure?req.url!=='/controle-ws':tls&&!isLocal&&req.url!=='/tela'){
      socket.destroy();return;
    }
    const tvBrowser=!isLocal && req.url==='/tela';
    const isTV=(isLocal&&req.url==='/sala')||tvBrowser;
    if(req.headers.host!==host || req.headers.origin!==origin || (!tvBrowser && req.url!=='/sala' && req.url!=='/controle-ws') || sockets.clients.size>=16){
      socket.destroy();return;
    }
    sockets.handleUpgrade(req,socket,head,ws=>{
      ws.on('error',()=>ws.terminate());
      ws.alive=true;ws.on('pong',()=>ws.alive=true);
      function attach(){
        if(screen){ws.close(4003);return}
        screen=ws;screen.tvBrowser=tvBrowser;issue();
      }
      if(isLocal&&isTV)attach();
      const timeout=setTimeout(()=>{if(ws!==screen&&ws!==phone)ws.terminate()},6000);
      ws.on('close',()=>{
        clearTimeout(timeout);
        if(ws===screen){screen=null;revoke()}
        if(ws===phone){phone=null;send(screen,{type:'away'})}
      });
      ws.on('message',data=>{
        if(ws.readyState!==1)return;
        let m;
        try{m=JSON.parse(data)}catch{return ws.close(4001)}
        if(!m||typeof m!=='object')return ws.close(4001);
        if(tvBrowser&&ws!==screen){
          if(m.type!=='display'||m.key!==displayKey)return ws.close(4001);
          attach();return;
        }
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
            invite=null;resume=secret();voiceKey=screen.tvBrowser?secret():null;
          }else if(!resume||m.resume!==resume)return ws.close(4001);
          phone?.close(4001);phone=ws;last=Date.now();
          send(phone,{type:'ready',resume,stt:escuta.installed});send(screen,{type:'paired',voiceKey});return;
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
    if(isLocal && e.code==='EADDRINUSE' && process.argv.includes('--open')){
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
    if(tls)serve(ip,false,true).listen(port+1,ip);
    console.log('No navegador da TV, digite '+address+'  |  No Mac, '+url+'\nPara fechar o servidor, pressione Control + C.');
    if(process.argv.includes('--open'))spawn('/usr/bin/open',['-a','Google Chrome',url+'#tv']);
  });
});
setInterval(()=>{
  if(Date.now()-last>2*60*60*1000)process.exit(0);
},30000);
