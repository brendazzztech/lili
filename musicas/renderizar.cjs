// Recria os filmes usando a própria personagem do protótipo.
// Execute com uma sala de ensaio separada, na porta 8732.
const {chromium}=require('playwright');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const dest=path.resolve(__dirname,'../dancas');
const fps=24;
const labios=require('./labios.json');
async function renderizar(browser,url,name){
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference'});
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lili-filme-'));
  try{
    // Amostragem em tempo de música. O desempenho da GPU não afeta a cadência do vídeo.
    await page.addInitScript(falas=>{
      window.vozDaDanca=falas;
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=callback=>{
        if(callback.name==='paint'){window.desenharLili=callback;return 0}
        if(callback.name==='animateDance')return 0;
        return raf(callback);
      };
    },labios);
    const stage = new URL(url);
    stage.searchParams.set('visual','3d');
    await page.goto(stage.href);
    await page.waitForSelector('#friend.modelada');
    await page.addStyleTag({content:'*{transition:none!important}'});
    const duration=await page.evaluate(async name=>{
      await document.fonts.ready;
      document.body.classList.add('linked');
      track=name;visited.add(mode='dance');phase='ask';
      window.tempoLili=0;
      Object.defineProperty(player,'currentTime',{get:()=>window.tempoLili});
      render(false);
      return songs[name].meter*12*60/songs[name].bpm;
    },name);
    await page.waitForTimeout(300);
    for(let i=0;i<Math.ceil(duration*fps);i++){
      await page.evaluate(t=>{
        window.tempoLili=t;
        animateDance();
        window.desenharLili(10000+t*1000);
      },i/fps);
      await page.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.jpg'),quality:94});
    }
    const film=path.join(dir,name+'.mp4');
    const job=spawnSync('ffmpeg',['-v','error','-framerate',String(fps),'-i',path.join(dir,'%04d.jpg'),
      '-i',path.join(__dirname,name+'.mp3'),'-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p',
      '-crf','16','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',film],{stdio:'inherit'});
    if(job.status!==0)throw Error('Falha do FFmpeg em '+name);
    fs.mkdirSync(dest,{recursive:true});
    fs.copyFileSync(film,path.join(dest,name+'.mp4'));
    console.log(name+' pronto');
  }finally{
    await page.close();
    fs.rmSync(dir,{recursive:true,force:true});
  }
}
(async()=>{
  const all=['estatua','passinhos','balanco'];
  const names=process.argv.length>2?process.argv.slice(2):all;
  if(names.some(name=>!all.includes(name)))throw Error('Escolha estatua, passinhos ou balanco.');
  const mac=await (await fetch('http://127.0.0.1:8732/')).text();
  const link=mac.match(/http:\/\/[\d.]+:8732\/\d{6}/)[0];
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const name of names)await renderizar(browser,link,name)}
  finally{await browser.close()}
})();
