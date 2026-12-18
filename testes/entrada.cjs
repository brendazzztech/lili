// O Chromium substitui uma resposta 404 vazia por ERR_HTTP_RESPONSE_CODE_FAILURE.
// Confira a navegação real, incluindo o OK da TV, sem expor o PIN ou o convite.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const port=process.env.LILI_PORT||8732;
  const mac=await (await fetch('http://127.0.0.1:'+port+'/')).text();
  const url=new URL(mac.match(/http:\/\/[\d.]+:\d+\/\d{6}/)[0]);
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();
    page.setDefaultTimeout(4000);
    for(const [label,path,selector] of [
      ['duas barras antes do código','/'+url.pathname,'#tvOK'],
      ['parâmetro da TV',url.pathname+'?source=tv','#tvOK'],
      ['código incompleto',url.pathname.slice(0,-1),'#pin'],
      ['endereço curto','/?source=tv','#pin'],
      ['sufixo no controle','/controle/?source=qr','#link'],
      ['pontuação após o código',url.pathname+'.','#pin']
    ]){
      const response=await page.goto(url.origin+path).catch(e=>{throw Error(label+' '+e.message.split(' at ')[0].slice(0,58))});
      assert.equal(response.status(),200,label);
      await page.waitForSelector(selector);
      if(label==='duas barras antes do código'){
        await page.keyboard.press('Enter');
        await page.waitForFunction(()=>document.querySelector('#code').naturalWidth>0);
        await page.click('#pairClose');
      }
      if(selector==='#pin')assert.equal(await page.locator('html').getAttribute('data-tv'),null);
      assert.equal((await fetch(url.origin+path,{method:'HEAD'})).status,200);
      console.log('OK',label);
    }
    await page.fill('#pin',url.pathname.slice(1));
    await page.press('#pin','Enter');
    await page.waitForSelector('#tvOK');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('#code').naturalWidth>0);
    console.log('OK entrada, confirmação e QR Code');
    assert.equal((await fetch(url.origin+'/sala.cjs')).status,404);
    assert.equal((await fetch(url.origin+'/fechar?teste',{method:'POST'})).status,404);
  }finally{await browser.close()}
})();
