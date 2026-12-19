const {chromium}=require('playwright-core');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=process.env.QUEST_URL||require('node:url').pathToFileURL(path.resolve(process.env.QFILE||'index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',headless:true,args:['--no-first-run','--disable-background-networking']});
  try {
   for(const [width,height] of [[390,844],[320,620],[1280,800],[768,1024]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:width<400?'reduce':'no-preference'});
    const errors=[];
    page.setDefaultTimeout(2500);
    page.on('pageerror',err=>errors.push(err.message));
    await page.addInitScript(()=>{
      let next=0;
      window.permission='deny';
      window.testDevices=[];
      Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>{
        if(window.permission==='deny')throw new DOMException('Declined','NotAllowedError');
        const device=new EventTarget(), channel=new EventTarget();
        device.name='Test monitor '+(++next);device.id='wearable-'+next;
        device.gatt={connected:true,connect:async()=>({getPrimaryService:async()=>({getCharacteristic:async()=>channel})}),disconnect(){device.gatt.connected=false;device.dispatchEvent(new Event('gattserverdisconnected'))}};
        channel.startNotifications=async()=>{};
        window.testDevices.push({device,send(n){
          channel.value=new DataView(Uint8Array.of(0,n).buffer);
          channel.dispatchEvent(new Event('characteristicvaluechanged'));
        }});
        return device;
      }}});
    });
    await page.clock.install({time:new Date('2026-12-18T12:00:00Z')});
    await page.goto(url);
    await page.waitForSelector('h1');
    const click=async key=>page.locator('[data-action="'+key+'"]').last().click();
    const txt=sel=>page.locator(sel).innerText();
    const shot=async name=>{
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' overflow at '+width);
      if(process.env.SHOT_DIR&&(width===390||name==='today'))await page.screenshot({path:path.resolve(process.env.SHOT_DIR,name+width+'.png')});
    };
    await shot('today');
    assert.equal(await txt('#quality'),'Demo');
    await click('gear');await click('choose-top');await click('today');
    await click('start');
    assert.equal(await txt('#source'),'Everyday Polo');
    await page.clock.fastForward(14000);
    assert.notEqual(await txt('#time'),'00:00');
    await shot('walk');
    await click('pause');
    const paused=await txt('#time');
    await page.clock.fastForward(12000);
    assert.equal(await txt('#time'),paused);
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'resume');
    await page.reload();
    assert.equal(await txt('#time'),paused);
    assert.equal(await txt('#source'),'Everyday Polo');
    await click('gear');
    await page.selectOption('#scenario','stopped');
    await page.reload();
    assert.equal(await txt('#quality'),'Disconnected');
    assert.equal(await txt('#bpm'),'—');
    await page.keyboard.press('Tab');
    await page.locator('[data-action=resume]').focus();await page.keyboard.press('Enter');
    await page.clock.fastForward(3000);
    assert.notEqual(await txt('#time'),paused);
    await click('gear');await page.selectOption('#scenario','waiting');
    const area=await page.locator('[data-action=pause]').boundingBox();
    assert.ok(area.y>=0 && area.y+area.height<=height,'Pause stays in reach during a gear change');
    await click('pause');assert.equal(await txt('#quality'),'Waiting');
    await click('resume');
    await click('finish');await shot('rating');
    await click('rate-4');await click('save');await shot('earned');
    await click('rewards');await shot('reward');
    await click('issue');await shot('code');
    const digits=(await txt('.code')).replace(/\s/g,'');
    await click('machine');await shot('machine');
    await page.fill('#code',digits==='111111'?'222222':'111111');await page.press('#code','Enter');
    assert.match(await txt('#failure'),/match/);
    if(width===390){await page.fill('#code',digits);await page.press('#code','Enter');}
    else await click('scan');
    await shot('receipt');assert.equal(await txt('h1'),'Pickup complete');
    await page.reload();await click('rewards');assert.equal(await page.locator('[data-action^=receipt-]').count(),1);
    await click('week');await page.locator('summary').click();
    assert.match(await txt('.note'),/Practice summary/);
    assert.equal(await page.locator('.gearItem').count(),1);
    await click('gear');await shot('gear');await click('pair');assert.match(await txt('[role=status]:not(.sr)'),/declined/);
    await page.selectOption('#scenario','waiting');assert.equal(await txt('#bpm'),'—');
    await page.selectOption('#scenario','stale');assert.equal(await txt('#quality'),'Stale');
    await page.selectOption('#scenario','stopped');assert.equal(await txt('#quality'),'Disconnected');
    await click('without');assert.equal(await txt('#quality'),'Waiting');
    await page.evaluate(()=>window.permission='yes');
    await click('pair');await page.evaluate(()=>window.testDevices[0].send(93));assert.equal(await txt('#bpm'),'93');
    await click('pair');await page.evaluate(()=>window.testDevices[1].send(115));assert.equal(await txt('#bpm'),'115');
    await page.locator('[data-action^=sensor-]').first().click();assert.equal(await txt('#bpm'),'93');
    await click('today');await click('start');
    assert.equal(await txt('#quality'),'Current');
    await page.clock.fastForward(6500);assert.equal(await txt('#quality'),'Stale');assert.equal(await txt('#bpm'),'—');
    await page.evaluate(()=>window.testDevices[0].device.gatt.disconnect());
    assert.equal(await txt('#quality'),'Disconnected');
    await click('pause');await click('resume');
    assert.equal(await txt('#bpm'),'—');
    await click('finish');await click('rate-3');await click('save');await click('today');await click('gear');
    await click('reset');await click('clear');await click('start');await click('finish');await click('rate-0');await click('save');
    await click('rewards');await click('issue');await page.clock.fastForward(125000);
    assert.equal(await txt('h1'),'Code expired');await click('issue');await click('cancel');assert.match(await txt('.metricNumber'),/60/);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'full walk, pickup, retry, decline, 2 fake HRS devices, stale, disconnect, expiry');
    await page.close();
   }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
