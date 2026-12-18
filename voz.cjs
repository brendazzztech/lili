// Um processo por sala. Enquanto uma fala termina, mantém só o pedido mais novo.
const {spawn}=require('node:child_process');
const {createInterface}=require('node:readline');
const {existsSync}=require('node:fs');
const folder=__dirname+'/.voz-local/';
const installed=['env/bin/python','kokoro-v1.0.onnx','voices-v1.0.bin'].every(f=>existsSync(folder+f));
let child,current,next;
function respond(job,body){
  if(!job || job.res.destroyed || job.res.writableEnded)return;
  job.res.writeHead(body?200:503,{'Content-Type':'audio/wav','Cache-Control':'no-store'});
  job.res.end(body);
}
function run(){
  if(current || !next)return;
  if(!child){
    const proc=child=spawn(folder+'env/bin/python',[__dirname+'/voz.py'],{stdio:['pipe','pipe','ignore']});
    proc.stdin.on('error',()=>proc.kill());
    proc.on('error',()=>{});
    proc.on('close',()=>{
      if(child!==proc)return;
      respond(current);respond(next);current=next=child=null;
    });
    createInterface({input:proc.stdout}).on('line',line=>{
      if(child!==proc)return;
      respond(current,line?Buffer.from(line,'base64'):null);
      current=null;run();
    });
  }
  current=next;next=null;
  child.stdin.write(JSON.stringify(current.text)+'\n');
}
function request(req,res){
  if(!installed || req.headers['content-type']!=='application/json'){
    res.writeHead(403);res.end();return;
  }
  let data='';
  req.setEncoding('utf8');
  req.on('data',chunk=>{data+=chunk;if(data.length>1024)req.destroy()});
  req.on('end',()=>{
    let text;
    try{text=JSON.parse(data)}catch{}
    if(typeof text!=='string'||!text.trim()||text.length>190){res.writeHead(400);res.end();return}
    const ritmo=req.headers['x-lili-ritmo']||'calmo';
    if(!['calmo','lento','normal'].includes(ritmo)){res.writeHead(400);res.end();return}
    respond(next);next={text:{text,ritmo},res};run();
  });
}
process.on('exit',()=>child?.kill());
module.exports={request,installed};
