// Ensaio isolado com microfone sintético e uma sala HTTPS de teste.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const qr=require('jsqr');
const {resolve}=require('node:path');
const {readFileSync}=require('node:fs');
const {createHash,X509Certificate}=require('node:crypto');
const interpretar=require('../pistas.js');
for(const ex of ['não é uma bola','olha isso','bola ou maçã','uma bola azul e vermelha','um quadrado, corrigindo, um círculo','99 bolas','é um cachorro?']){
  assert.ok(interpretar(ex).erro);
}
assert.equal(interpretar('duas peças').valor,'2');
assert.equal(interpretar('Que maçã vermelha!').rotulo,'maçã vermelha');
assert.equal(interpretar('Olha o triângulo azul').valor,'triângulo azul');
if(!process.env.LILI_TEST_CERT){console.log('Regras de interpretação OK');return}
(async()=>{
  const cert=new X509Certificate(readFileSync(process.env.LILI_TEST_CERT));
  const key=cert.publicKey.export({type:'spki',format:'der'});
  const hash=createHash('sha256').update(key).digest('base64');
  const b=await chromium.launch({channel:'chrome',args:[
    '--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
    '--use-file-for-fake-audio-capture='+resolve(process.env.LILI_TEST_WAV)+'%noloop',
    '--ignore-certificate-errors-spki-list='+hash
  ]});
  try{
    const html=await (await fetch('http://127.0.0.1:8740/')).text();
    const url=html.match(/http:\/\/[\d.]+:\d+\/\d{6}/)[0];
    const tv=await b.newPage(),ph=await b.newPage({viewport:{width:393,height:873}});
    for(const p of [tv,ph]){p.setDefaultTimeout(10000);p.on('pageerror',e=>console.error(e.message))}
    await tv.goto(url);await tv.keyboard.press('Enter');await tv.waitForSelector('#code');
    await tv.waitForFunction(()=>document.querySelector('#code').naturalWidth>0);
    const png=PNG.sync.read(await tv.locator('#code').screenshot());
    const link=qr(png.data,png.width,png.height).data;
    assert.equal(new URL(link).protocol,'https:');
    await ph.goto(link);await ph.waitForSelector('#link.ok');
    await ph.click('#hintBox > summary');
    const hold=ph.locator('#press');
    await hold.hover();await ph.mouse.down();
    await ph.waitForFunction(()=>document.querySelector('#press').innerText.includes('Ouvindo'));
    await ph.waitForTimeout(2800);await ph.mouse.up();
    await ph.waitForSelector('#confirmHint',{timeout:20000}).catch(async e=>{
      console.log(await ph.locator('#proposal').textContent());throw e;
    });
    assert.equal(await ph.evaluate(()=>recording===null),true);
    assert.match(await ph.locator('#confirmHint').textContent(),/até 2/);
    assert.equal(await tv.getByText('Um, dois!',{exact:true}).isVisible(),false);
    await ph.click('#confirmHint');
    await tv.getByText('Um, dois!',{exact:true}).waitFor();
    console.log('HTTPS de ensaio, microfone simulado, parar, transcrever no Mac, confirmar e responder OK');
  }finally{await b.close()}
})();
