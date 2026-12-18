const {chromium}=require('playwright'),{PNG}=require('pngjs'),qr=require('jsqr'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
const tv=await b.newPage({viewport:{width:1280,height:720}});
const ph=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
for(const p of [ph,tv]){
p.setDefaultTimeout(4000);p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>console.log(m.text().slice(0,160)));
}
const host='http://127.0.0.1:8732/';
await tv.goto(host);
await tv.evaluate(()=>{
 const old=speechSynthesis.speak.bind(speechSynthesis);
 speechSynthesis.speak=m=>{m.addEventListener('start',()=>console.log('voz',m.voice.name,m.text.slice(0,20)));old(m)}
});
async function getCode(){
await tv.waitForSelector('#code',{state:'visible'});await tv.waitForTimeout(220);
const png=PNG.sync.read(await tv.locator('#code').screenshot());
return qr(png.data,png.width,png.height)?.data;
}
await tv.click('#pairPhone');
const link=await getCode();assert(link);
console.log('QR',new URL(link).origin);
await ph.goto(link);await ph.waitForSelector('#link.ok');await ph.waitForTimeout(350);
async function see(t){
await tv.locator('#speech').getByText(t,{exact:false}).first().waitFor();console.log('OK',t)}
await ph.getByText('Maçã',{exact:false}).first().tap();await see('M de maçã');
await tv.waitForTimeout(650);
await ph.locator('#choices button').nth(1).tap();await see('B de bola');
await ph.locator('#choices button').nth(2).tap();await see('C de cachorro');
await ph.tap('#mute');await tv.waitForFunction(()=>document.querySelector('#volume').value==='0');
await ph.tap('#mute');await tv.waitForFunction(()=>document.querySelector('#volume').value==='70');
await ph.tap('[data-mode=count]');await see('Vamos contar?');
await ph.tap('#choices button:last-child');await see('Um, dois, três!');
await ph.tap('[data-act=praise]');await see('Que legal!');
await ph.fill('#text','<b>Olá!</b> Vamos brincar?');await ph.tap('form button');await see('<b>Olá!</b>');
assert.equal(await tv.locator('#speech b').count(),0);
await ph.tap('#pause');await see('Hora de descansar');await ph.tap('#pause');await see('Um, dois, três!');
await ph.reload();await ph.waitForSelector('#link.ok');console.log('reconectou');
const outsider=await b.newPage();await outsider.goto(link);await outsider.getByText('Conexão encerrada',{exact:false}).waitFor({timeout:3500});console.log('QR de uso único');
await ph.tap('#end');await see('Até logo!');
await ph.tap('#end');await see('Oi, eu sou');
await ph.tap('#leave');await tv.waitForFunction(()=>!document.body.classList.contains('linked'));
console.log('desconectou');
await tv.click('#pairPhone');const next=await getCode();assert(next&&next!==link);
await ph.goto(next);await ph.waitForSelector('#link.ok');
await tv.evaluate(()=>{seconds=300;phase='ask';stamp=performance.now();checkTime()});await see('Até logo!');
await ph.getByText('Fim da brincadeira').waitFor();
await tv.mouse.move(200,120);await tv.click('#pairPhone');await tv.click('#unpair');
await ph.getByText('Conexão encerrada',{exact:false}).waitFor();
console.log('fim por tempo + revogação na TV');
}finally{await b.close()}
})();
