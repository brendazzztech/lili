const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const decodeQR = require('jsqr');

const port = process.env.LILI_PORT || '8732';

async function testRainbow() {
  const landing = await (await fetch(`http://127.0.0.1:${port}/`)).text();
  const tvURL = landing.match(/http:\/\/[\d.]+:\d+\/\d{6}/)[0];
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    for (const page of [tv, phone]) {
      page.setDefaultTimeout(8000);
      page.on('pageerror', error => errors.push(error.message));
    }
    const see = text => tv.locator('#speech').getByText(text, { exact: true }).waitFor();
    const tap = action => phone.tap(`[data-rainbow=${action}]`);

    await tv.goto(tvURL);
    await tv.keyboard.press('Enter');
    await tv.waitForFunction(() => document.querySelector('#code').naturalWidth > 0);
    const png = PNG.sync.read(await tv.locator('#code').screenshot());
    const invite = decodeQR(png.data, png.width, png.height);
    assert.ok(invite);
    await phone.goto(invite.data);
    await phone.waitForSelector('#link.ok');
    await phone.tap('#rainbowStart');
    await see('Onde está o azul?');
    await tv.waitForSelector('#friend.desenhada #lili2d');
    await phone.getByText('Procurando azul', { exact: true }).waitFor();
    assert.equal(await tv.locator('#rainbowArt .missing').count(), 3);
    assert.equal(await tv.locator('#camera').isVisible(), false);
    assert.equal(await phone.locator('#hints').isVisible(), false);
    if (process.env.LILI_SHOTS) {
      await tv.screenshot({ path: `${process.env.LILI_SHOTS}/arco-iris-tv.png` });
      await phone.screenshot({ path: `${process.env.LILI_SHOTS}/arco-iris-celular.png` });
    }
    await tap('wait');
    await see('Onde está o azul?');

    // Uma resposta atrasada da rodada anterior precisa ser ignorada.
    const firstTurn = await phone.evaluate(() => state.mission.turn);
    await tap('found');
    await see('Azul voltou!');
    await phone.getByText('Cantando com a Lili', { exact: true }).waitFor();
    assert.equal(await tv.locator('#rainbowArt .missing').count(), 2);
    await tv.waitForFunction(() => !player.paused && player.currentTime > 1.2);
    assert.match(await tv.evaluate(() => player.currentSrc), /refrao-azul\.mp3$/);
    await tv.waitForSelector('#world[data-rainbow-gesture=look]');
    await tv.evaluate(() => { player.currentTime = 6; });
    await tv.waitForSelector('#world[data-rainbow-gesture=shine]');
    assert.equal(await tv.locator('#lili2d').evaluate(el => getComputedStyle(el).backgroundPosition), '0px 100%');
    await phone.tap('#pause');
    await tv.waitForFunction(() => player.paused && phase === 'pause');
    const pausedAt = await tv.evaluate(() => player.currentTime);
    await phone.tap('#pause');
    await tv.waitForFunction(time => !player.paused && player.currentTime >= time, pausedAt);
    await tv.evaluate(() => { player.currentTime = player.duration - 0.18; });
    await phone.getByRole('button', { name: 'Cantar de novo' }).waitFor();
    await see('Azul voltou!');
    await tap('replay');
    await tv.waitForFunction(() => !player.paused && player.currentTime < 2);
    await tap('next');
    await see('Onde está o amarelo?');
    await phone.getByText('Procurando amarelo', { exact: true }).waitFor();
    await phone.evaluate(turn => cmd('rainbow:found', turn), firstTurn);
    await phone.waitForFunction(() => pendingId === null);
    await see('Onde está o amarelo?');
    assert.equal(await tv.locator('#rainbowArt .missing').count(), 2);

    await phone.tap('#pause');
    await see('Vamos fazer uma pausa?');
    await phone.waitForSelector('#missionControls', { state: 'hidden' });
    await phone.reload();
    await phone.getByText('Missão em pausa', { exact: true }).waitFor();
    await phone.tap('#pause');
    await see('Onde está o amarelo?');
    await tap('skip');
    await see('Onde está o vermelho?');
    await tap('found');
    await see('Vermelho voltou!');
    await tv.waitForFunction(() => !player.paused && /refrao-vermelho\.mp3$/.test(player.currentSrc));
    await tap('next');
    await see('O arco-íris voltou!');
    assert.equal(await tv.locator('#rainbowArt .missing').count(), 0);
    assert.equal(await tv.locator('#rainbowProgress').textContent(), 'Cores encontradas · 2 de 3');

    await tap('dance');
    await see('Dança do arco-íris');
    await tv.waitForFunction(() => player.currentTime > 0.25 && !player.paused);
    assert.equal(await tv.locator('#rainbowScene').isVisible(), true);
    await phone.tap('#pause');
    await tv.waitForFunction(() => player.paused && phase === 'pause');
    await phone.tap('#pause');
    await tv.waitForFunction(() => !player.paused && phase === 'ask');
    await tv.evaluate(() => { player.currentTime = player.duration - 0.25; });
    await see('Missão completa!');
    await see('Agora que tal desligar a TV e desenhar seu próprio arco-íris?');
    await phone.getByRole('button', { name: 'Início' }).tap();
    await phone.tap('#rainbowStart');
    await see('Onde está o azul?');
    assert.equal(await tv.locator('#rainbowArt .missing').count(), 3);
    await tap('found');
    await see('Azul voltou!');
    await tap('next');
    await see('Onde está o amarelo?');
    await tap('found');
    await see('Amarelo voltou!');
    await tv.waitForFunction(() => !player.paused && /refrao-amarelo\.mp3$/.test(player.currentSrc));
    await phone.tap('#end');
    await see('Até logo!');
    assert.equal(await tv.evaluate(() => player.paused), true);
    await phone.getByRole('button', { name: 'Início' }).tap();
    await phone.tap('[data-mode=count]');
    await see('Vamos contar?');
    await phone.tap('#festaStart');
    await see('A festa das estátuas');
    await tv.waitForFunction(() => !player.paused && /festa-estatuas\.mp3$/.test(player.currentSrc));
    const atBeat = beat => tv.evaluate(value => {player.currentTime=(value+2)*60/108},beat);
    await atBeat(.2);
    await tv.waitForSelector('#world[data-festa-pose=palmas]');
    await atBeat(10);
    await tv.waitForSelector('#world[data-festa-pose=costas]');
    assert.match(await tv.locator('#lili2d').evaluate(el=>getComputedStyle(el).backgroundImage),/lili-2d-movimentos\.png/);
    await see('Vira e volta devagar!');
    await atBeat(15);
    await tv.waitForSelector('#world.festa.freeze');
    await see('Estátua!');
    assert.equal(await tv.locator('#lili2d').evaluate(el=>getComputedStyle(el,'::before').animationName),'piscaEstatua');
    await phone.tap('#pause');
    await tv.waitForFunction(() => player.paused && phase==='pause');
    await phone.tap('#pause');
    await tv.waitForSelector('#world.festa.freeze');
    await atBeat(20.2);
    await tv.waitForSelector('#world.festa:not(.freeze)[data-festa-pose=palmas]');
    assert.equal(await tv.locator('#lili2d').evaluate(el=>getComputedStyle(el,'::before').animationName),'none');
    await atBeat(29);
    await tv.waitForSelector('#world[data-festa-pose=perfil-esquerdo]');
    assert.match(await tv.locator('#lili2d').evaluate(el=>getComputedStyle(el).backgroundImage),/lili-2d-movimentos\.png/);
    await tv.evaluate(() => {player.currentTime=player.duration-.22});
    await see('Festa completa!');
    await phone.getByRole('button',{name:'Dançar de novo',exact:true}).tap();
    await tv.waitForFunction(() => !player.paused && phase==='ask' && player.currentTime<2);
    await phone.tap('#end');
    await phone.getByRole('button',{name:'Início',exact:true}).tap();
    await phone.tap('#picnicStart');
    await see('O piquenique dos três');
    await phone.getByText('Piquenique • 0 de 3',{exact:true}).waitFor();
    const firstFind=await phone.evaluate(()=>state.picnic.turn);
    await phone.tap('[data-picnic=found]');
    await phone.getByText('Piquenique • 1 de 3',{exact:true}).waitFor();
    await phone.evaluate(turn=>cmd('picnic:found',turn),firstFind);
    await phone.waitForFunction(()=>pendingId===null);
    assert.equal(await tv.locator('#picnicPlaces .found').count(),1);
    await phone.tap('[data-picnic=found]');
    await phone.getByText('Piquenique • 2 de 3',{exact:true}).waitFor();
    await phone.tap('[data-picnic=found]');
    await see('Tudo pronto para contar!');
    assert.equal(await tv.locator('#picnicPlaces .found').count(),3);
    assert.equal(await tv.evaluate(()=>player.paused),true);
    await phone.tap('[data-picnic=sing]');
    await tv.waitForFunction(()=>!player.paused&&player.currentSrc.endsWith('piquenique.mp3'));
    for(const [time,number] of [[1.7,'1'],[4.2,'2'],[7,'3'],[12.4,'1']]){
      await tv.evaluate(at=>{player.currentTime=at},time);
      await tv.waitForFunction(value=>document.querySelector('#picnicPlaces .counting')?.textContent===value,number);
    }
    await phone.tap('#pause');
    await tv.waitForFunction(()=>player.paused&&phase==='pause');
    await phone.tap('#pause');
    await tv.waitForFunction(()=>!player.paused&&phase==='ask');
    await tv.evaluate(()=>{player.currentTime=player.duration-.23});
    await see('Três no piquenique!');
    await phone.getByRole('button',{name:'Contar de novo',exact:true}).tap();
    await tv.waitForFunction(()=>!player.paused&&player.currentTime<2);
    assert.deepEqual(errors, []);
    console.log('Três missões na TV · QR, refrões, posições, confirmações, contagem, pausa e repetição OK');
  } finally {
    await browser.close();
  }
}

testRainbow().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
