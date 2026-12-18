// Transcrição curta, sem arquivo temporário. Somente o controle pareado pode enviar áudio.
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const root=__dirname+'/.voz-local/stt/';
const whisper=root+'build/bin/whisper-cli', model=root+'ggml-base.bin';
const ffmpeg=['/opt/homebrew/bin/ffmpeg','/usr/local/bin/ffmpeg','/usr/bin/ffmpeg'].find(p=>fs.existsSync(p));
const installed=Boolean(ffmpeg&&fs.existsSync(whisper)&&fs.existsSync(model));
let busy=false;
function pipe(exe,args,data,limit,signal){
  return new Promise((resolve,reject)=>{
    const proc=spawn(exe,args,{stdio:['pipe','pipe','ignore'],signal,timeout:18000});
    const parts=[];let size=0;
    proc.stdout.on('data',part=>{
      size+=part.length;
      if(size>limit){proc.kill();return}
      parts.push(part);
    });
    proc.on('error',reject);
    proc.stdin.on('error',()=>{});
    proc.on('close',code=>code||!size||size>limit?reject(new Error()):resolve(Buffer.concat(parts)));
    proc.stdin.end(data);
  });
}
async function request(req,res,paired){
  const reply=(code,text='')=>{
    if(!res.destroyed&&!res.writableEnded){
      res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});
      res.end(text);
    }
  };
  if(!installed||busy)return reply(503);
  if(!/^audio\/(webm|mp4|aac|mpeg|wav|x-wav|ogg|x-m4a|3gpp|m4a)(;|$)/i.test(req.headers['content-type']||''))return reply(415);
  const limit=2*1024*1024;
  if(Number(req.headers['content-length'])>limit)return reply(413);
  const job=new AbortController();
  res.on('close',()=>job.abort());
  const timeout=setTimeout(()=>{job.abort();req.destroy()},24000);
  busy=true;
  try{
    const chunks=[];let size=0;
    for await(const part of req){
      size+=part.length;if(size>limit)return reply(413);
      chunks.push(part);
    }
    if(!paired())return reply(403);
    const wav=await pipe(ffmpeg,['-nostdin','-v','error','-protocol_whitelist','pipe','-format_whitelist','matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,wav,mp3,aac,ogg','-i','pipe:0','-vn','-t','8','-ac','1','-ar','16000','-f','wav','pipe:1'],Buffer.concat(chunks),260000,job.signal);
    if(wav.length<10000||!paired())return reply(422);
    const out=await pipe(whisper,['-m',model,'-l','pt','-t','4','-nt','-np','-ng','-of','memoria','-f','-'],wav,4096,job.signal);
    if(!paired())return reply(403);
    reply(200,out.toString('utf8').trim().slice(0,180));
  }catch{reply(422)}finally{clearTimeout(timeout);busy=false}
}
module.exports={installed,request};
