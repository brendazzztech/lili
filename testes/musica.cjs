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
await tv.waitForFunction(()=>source && ctx.state==='running',null,{timeout:12000});
console.log('neural',await tv.evaluate(()=>[source.buffer.duration,source.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)]));
await ph.tap('[data-song=passinhos]');
await tv.waitForFunction(()=>player.currentTime>.38 && !player.paused);
console.log('dance',await tv.evaluate(()=>[track,world.style.getPropertyValue('--dx'),words()]));
await ph.tap('#pause');await see('Hora de descansar');
const frozen=await tv.evaluate(()=>player.currentTime);await tv.waitForTimeout(350);
assert.equal(await tv.evaluate(()=>player.currentTime),frozen);
await ph.tap('#pause');await tv.waitForFunction(t=>player.currentTime>t+.18,frozen);
await ph.tap('[data-song=balanco]');
await tv.waitForFunction(()=>track==='balanco'&&player.currentTime>.3 && document.querySelectorAll('#pulse i').length===3);
console.log('balanço OK');
await ph.tap('[data-song=estatua]');
await tv.waitForFunction(()=>track==='estatua'&&player.currentTime>.2);

await tv.waitForFunction(()=>world.classList.contains('freeze'),null,{timeout:10000});
const frozenX=await tv.evaluate(()=>world.style.cssText);
await tv.waitForTimeout(350);
assert.equal(await tv.evaluate(()=>world.style.cssText),frozenX);
console.log('freeze OK');
await tv.evaluate(()=>player.currentTime=player.duration-.3);
await see('Que dança linda!');
await ph.tap('[data-mode=show]');await see('Mostra pra mim!');
await ph.tap('[data-voice=system]');await tv.waitForFunction(()=>!neuralOn());
await ph.tap('[data-voice=neural]');await tv.waitForFunction(()=>neuralOn()&&source!==null,null,{timeout:12000});
console.log('Comparação de vozes OK');
}finally{await b.close()}
})();
