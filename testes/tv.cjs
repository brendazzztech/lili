// Ensaio com o endereço de rede da TV, sem depender do reconhecimento de voz ou da câmera do navegador.
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const qr=require('jsqr');
const assert=require('node:assert/strict');
const port=process.env.LILI_PORT||8732;
const capture=process.env.LILI_SHOTS;
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const host='http://127.0.0.1:'+port+'/';
    const landing=await (await fetch(host)).text();
    const link=new URL(landing.match(/http:\/\/[\d.]+:\d+\/\d{6}/)[0]);
    const tv=await b.newPage({viewport:{width:1280,height:720}});
    const phone=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    // O ensaio valida o endereço do clipe sem enviar requisições ao YouTube.
    const visits=[];
    await tv.context().route('https://www.youtube.com/**',route=>{
      visits.push(route.request().url());
      return route.fulfill({contentType:'text/html',body:'<title>Clipe simulado</title>'});
    });
    const errors=[];
    for(const page of [tv,phone]){
      page.setDefaultTimeout(8000);
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,160))});
    }
    const shot=async name=>{if(capture)await tv.screenshot({path:capture+'/'+name+'.png'})};
    await tv.addInitScript(()=>{
      for(const key of ['speechSynthesis','ResizeObserver'])Object.defineProperty(window,key,{value:undefined});
      Element.prototype.replaceChildren=undefined;Object.hasOwn=undefined;
    });
    const blocked=await fetch(link.origin+'/voz',{method:'POST',headers:{Origin:link.origin,'Content-Type':'application/json'},body:'"oi"'});
    assert.equal(blocked.status,403);
    assert.equal((await fetch(link.origin+'/fechar',{method:'POST',headers:{'X-Lili':'fechar'}})).status,404);
    assert.equal((await fetch(link.origin+'/sala.cjs')).status,404);
    await tv.goto(link.origin);
    await tv.fill('#pin',link.pathname.slice(1));
    await tv.press('#pin','Enter');
    await tv.waitForSelector('#tvOK');
    if(process.env.LILI_3D){
      const stage=new URL(tv.url());stage.searchParams.set('visual','3d');await tv.goto(stage.href);
    }
    await tv.evaluate(()=>document.fonts.ready);
    await shot('start');
    if(process.env.LILI_3D)await tv.waitForSelector('#friend.modelada #palco3d');
    assert.equal(await tv.locator('#camera').isVisible(),false);
    await tv.keyboard.press('Enter');
    await tv.waitForSelector('#code');
    await tv.waitForFunction(()=>document.querySelector('#code').naturalWidth>0);
    await shot('qr');
    const png=PNG.sync.read(await tv.locator('#code').screenshot());
    const pairing=new URL(qr(png.data,png.width,png.height).data);
    assert.equal(pairing.pathname,'/controle');assert.equal(pairing.origin,link.origin);
    console.log('TV via rede • OK e QR legível');
    await phone.goto(pairing.href);
    await phone.waitForSelector('#link.ok');
    await tv.waitForFunction(()=>source&&ctx.state==='running',null,{timeout:15000});
    console.log('Voz neural na TV',await tv.evaluate(()=>source.buffer.duration));
    const denied=await fetch(link.origin+'/ouvir',{method:'POST',headers:{Origin:link.origin,'Content-Type':'audio/wav'},body:'x'});
    assert.equal(denied.status,403);
    await phone.tap('#hintBox > summary');
    assert.equal(await phone.locator('#press').isVisible(),false);
    const before=await tv.locator('#speech').textContent();
    for(const phrase of ['Olha isso!', 'Não é uma bola azul', 'É uma maçã?', 'Azul ou vermelho', 'Quatro bolas']){
      await phone.fill('#spoken',phrase);
      assert.equal(await phone.locator('#confirmHint').isVisible(),false);
    }
    await phone.fill('#spoken','Olha que bola azul bonita!');
    assert.match(await phone.locator('#confirmHint').innerText(),/bola azul/);
    assert.equal(await tv.locator('#speech').textContent(),before);
    await phone.tap('#confirmHint');
    await tv.locator('#speech').getByText('Uma bola azul! O que mais tem essa cor?').waitFor();
    await phone.tap('#hintBox > summary');
    await phone.fill('#spoken','Que círculo vermelho lindo!');
    await phone.tap('#confirmHint');
    await tv.locator('#speech').getByText('Um círculo vermelho!').waitFor();
    console.log('Pista por texto, incerteza e confirmação OK');
    if(process.env.LILI_TEST_AUDIO){
      await phone.tap('#hintBox > summary');
      await phone.tap('#upload > summary');
      await phone.locator('#clip').setInputFiles(process.env.LILI_TEST_AUDIO);
      await phone.waitForFunction(()=>!document.getElementById('confirmHint').hidden,null,{timeout:20000}).catch(async e=>{
        console.log(await phone.locator('#proposal').innerText());throw e
      });
      assert.match(await phone.locator('#confirmHint').innerText(),/até 2/);
      assert.equal(await tv.locator('#speech').getByText('Um círculo vermelho!').isVisible(),true);
      await phone.tap('#confirmHint');
      await tv.locator('#speech').getByText('Um, dois!',{exact:true}).waitFor();
      assert.equal(await phone.locator('#spoken').inputValue(),'');
      console.log('Fala sintética → transcrição local → confirmação → contagem OK');
    }
    if(process.env.LILI_3D){
      const times=[];
      for(const pace of ['lento','normal','calmo']){
        await phone.tap('[data-pace='+pace+']');
        await tv.waitForFunction(val=>document.getElementById('ritmo').value===val&&source&&ctx.state==='running',pace,{timeout:16000});
        times.push(await tv.evaluate(()=>source.buffer.duration));
      }
      assert.ok(times[0]>times[2]&&times[2]>times[1]);
      console.log('Durações da mesma fala em lento, natural e calmo',times);
    }
    await phone.fill('#text','Oi, vamos brincar?');await phone.tap('form button');
    await tv.locator('#speech').getByText('Oi, vamos brincar?').waitFor();
    await tv.waitForFunction(()=>source&&ctx.state==='running',null,{timeout:15000});
    await phone.tap('[data-mode=show]');
    await phone.getByText('Maçã',{exact:false}).first().tap();
    await tv.getByText('M de maçã!',{exact:true}).waitFor();
    await shot('apple');
    await phone.tap('[data-mode=count]');
    await phone.tap('#choices button:last-child');
    await tv.getByText('Um, dois, três!',{exact:true}).waitFor();
    await phone.tap('[data-song=estatua]');
    await tv.waitForFunction(()=>track==='estatua'&&player.currentTime>.42&&!player.paused);
    await shot('music');
    if(process.env.LILI_3D){
      for(const song of ['passinhos','balanco','estatua']){
        await phone.tap('[data-song='+song+']');
        await tv.waitForFunction(s=>track===s&&player.currentTime>.24&&player.videoWidth===1280&&!player.paused,song);
        assert.equal(await tv.locator('#filme').isVisible(),true);
      }
      await phone.tap('#clips summary');
      assert.equal(await phone.locator('#list button').count(),5);
      await phone.tap('[data-clip="b1dYkXjj-1o"]');
      await tv.waitForSelector('#youtube[open]');
      assert.equal(await tv.evaluate(()=>player.paused),true);
      assert.deepEqual(visits,[]);
      await phone.tap('#cancelVideo');
      await tv.waitForFunction(()=>!document.getElementById('youtube').open);
      await phone.tap('#pause');await tv.waitForFunction(()=>!player.paused);
      await phone.tap('[data-clip="LwX6FNc0NZE"]');
      await tv.waitForSelector('#youtube[open]');
      assert.deepEqual(visits,[]);
      const result=tv.waitForEvent('popup');
      await tv.keyboard.press('Enter');
      const popup=await result;
      await popup.waitForLoadState();
      assert.deepEqual(visits,['https://www.youtube.com/watch?v=LwX6FNc0NZE']);
      await popup.close();await tv.bringToFront();
      await phone.tap('#pause');await tv.waitForFunction(()=>!player.paused);
      console.log('Três filmes em HD, pausa, cancelamento e confirmação de link externo OK');
    }
    await phone.tap('#pause');await tv.waitForFunction(()=>phase==='pause'&&player.paused);
    await phone.tap('#pause');await tv.waitForFunction(()=>phase==='ask'&&!player.paused);
    console.log('Fala digitada, maçã, contagem, música e pausa OK');
    await phone.reload();await phone.waitForSelector('#link.ok');
    assert.equal(new URL(phone.url()).pathname,'/controle');
    await phone.tap('#end');await tv.waitForFunction(()=>phase==='end');
    await phone.tap('#leave');await tv.waitForSelector('#tvOK');
    await tv.keyboard.press('Enter');await tv.waitForSelector('#code');
    await tv.waitForFunction(()=>document.querySelector('#code').naturalWidth>0);
    await phone.goto(pairing.href);
    await phone.getByText('Conexão encerrada',{exact:false}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('Reconexão, encerramento e rejeição de código usado OK');
  }finally{await b.close()}
})();
