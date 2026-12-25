// Run with Playwright available on NODE_PATH and Chrome installed.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:15000});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(3500);
 const url=pathToFileURL(path.resolve(__dirname,'../docs/index.html')).href;
 await p.goto(url);
 const jump=async id=>{await p.evaluate(id=>{location.hash=id},id);await p.waitForFunction(id=>slide.id===id,id)};
 const expectId=async id=>assert.equal(await p.evaluate(()=>slide.id),id);
 const key=k=>p.keyboard.press(k);
 const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,id+'.png')})};
 const ids=await p.evaluate(()=>lesson.map(s=>s.id));
 console.log('main slides:',ids.length);
 for(const id of ids){
  await jump(id);
  const issues=await p.evaluate(async()=>{
   await Promise.all(Array.from(page.querySelectorAll('img'),img=>img.decode()));
   const rect=page.getBoundingClientRect();
   return [...page.querySelectorAll('h2,p,.tile,.group,.line,.message,.question,.pick,.compare strong,video,.still,aside p')].filter(el=>{
    const r=el.getBoundingClientRect();
    return r.bottom>rect.bottom+1||r.right>rect.right+1||r.left<rect.left-1;
   }).map(el=>el.outerHTML.slice(0,65));
  });
  if(id!=='1')assert.equal(await p.locator('#page h2').evaluate(el=>el.offsetTop),await p.evaluate(()=>window.headingTop??=document.querySelector('#page h2').offsetTop));
  if(issues.length)errors.push([id,issues]);
  await shot(id);
  if(['36','37','38'].includes(id)){
   const which={'36':0,'37':1,'38':3}[id];
   assert.equal(await p.locator('.meld .sideways').evaluate(el=>[...el.parentElement.children].indexOf(el)),which);
  }
  if(id==='3')assert(await p.evaluate(()=>[...page.querySelectorAll('.label')].every(el=>{const a=el.getBoundingClientRect(),b=el.previousElementSibling.getBoundingClientRect();return Math.abs(a.top+a.bottom-b.top-b.bottom)<1})));
  if(await p.locator('video').count()){
   const v=p.locator('video');
   await p.waitForFunction(()=>document.querySelector('video').currentTime>0);
   assert(await v.evaluate(el=>el.muted&&el.autoplay&&el.loop&&el.duration<6.1));
   await v.click();assert(await v.evaluate(el=>el.paused));
   await shot('inline'+id);
   await v.click();assert(await v.evaluate(el=>!el.paused));
   await expectId(id);
  }
  if(id==='47')assert(await p.locator('.still').count()===1&&!await p.locator('video').count());
  if(id==='48'){await p.click('[data-choice="1"]');await shot('feedback48')}
  if(id.startsWith('wait')){
   for(const answer of await p.evaluate(()=>slide.sol))await p.click('[data-tile="'+answer+'"]');
   assert(await p.evaluate(()=>done));
  }
 }
 await jump('4');await key('ArrowRight');await expectId('7');
 await jump('16');
 for(const id of ['20','21']){
  await key('ArrowRight');await expectId(id);await p.locator('[data-discard]').first().click();
  await p.waitForFunction(()=>done);assert.equal(await p.locator('.hand img').count(),13);
 }
 await key('ArrowRight');await expectId('17');
 assert.equal(await p.locator('.packed img').count(),13);
 assert.deepEqual(await p.locator('.waits img').evaluateAll(a=>a.map(el=>el.alt)),['3통','6통']);
 await key('ArrowRight');await expectId('18');
 await key('ArrowRight');await expectId('22');
 await key('ArrowRight');await expectId('23');
 await jump('38');await key('ArrowRight');await expectId('yaku');
 await jump('44');await key('ArrowRight');await expectId('47');
 await jump('48');await key('ArrowRight');await expectId('52');
 for(const [parent,after] of [['26','35'],['52','56']]){
  await jump(parent);
  for(const group of await p.evaluate(()=>slide.branch)){
   await p.click('[data-go="'+group[0]+'"]');
   if(['34','53'].includes(group[0])){
    await p.locator('.room img').evaluate(img=>img.decode());
    await shot('room'+group[0]);
    assert.equal(await p.locator('.room img').getAttribute('src'),group[0]==='34'?'media/single.png':'media/east.png');
    assert.equal(await p.locator('.room button').count(),0);
   }
   await shot('modal'+group[0]);await key('Escape');await expectId(parent);
   await p.click('[data-go="'+group[0]+'"]');
   for(const id of group){await expectId(id);await shot(id);if(id==='27')await p.click('#guide [data-choice="2"]');await key('ArrowRight')}
   await expectId(parent);
  }
  await key('ArrowRight');await expectId(after);await key('ArrowLeft');await expectId(parent);
 }
 await jump('3'); await key('n');assert((await p.locator('img').first().getAttribute('src')).includes('plain/'));
 await p.keyboard.press('n');
 const ime=(key,code)=>p.evaluate(([key,code])=>document.dispatchEvent(new KeyboardEvent('keydown',{code,key,bubbles:true})),[key,code]);
 await ime('ㅜ','KeyN');assert((await p.locator('img').first().getAttribute('src')).includes('plain/'));
 await ime('ㅡ','KeyM');await p.click('[data-id="10"]');await expectId('10');
 await jump('56');
 assert.equal(await p.locator('#page a').count(),0);
 await p.evaluate(()=>{episodes.push({title:'2편',path:'part-2/index.html'});render()});
 const nextURL=new URL('part-2/index.html',url).href;
 assert.equal(await p.locator('#page a').getAttribute('href'),nextURL);
 await key('m');
 assert.equal(await p.locator('#episodes a').getAttribute('href'),nextURL);
 assert.equal(await p.evaluate(()=>episodeLinks(1,true)),'');
 assert(await p.evaluate(url=>episodeLinks(1).includes(url),url));
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
