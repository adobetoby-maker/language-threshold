const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const test=async (lang,width,full)=>{
 const errors=[]
 const ctx=await b.newContext({viewport:{width,height:width<480?825:980},hasTouch:width<480})
 const p=await ctx.newPage();p.setDefaultTimeout(30000);p.setDefaultNavigationTimeout(60000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e)})
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon')){console.log('HTTP '+r.status(),r.url().split('?')[0]);errors.push(r.status())}})
 const origin=process.env.BASE||'http://127.0.0.1:48271',url=origin+'/learn-'+lang+'/'
 if(process.env.INVITE)await p.goto(process.env.INVITE.replace('/learn-japanese/','/learn-'+lang+'/'),{waitUntil:'domcontentloaded'})
 await p.goto(url);await p.waitForSelector('#flip')
 const noOverflow=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 const click=s=>p.locator(s).first().click()
 await noOverflow();await click('#start');await click('#sound')
 await p.waitForSelector('#sound.playing');await p.waitForTimeout(360);await click('#sound')
 await click('#flip');await noOverflow();await click('[data-save]');await click('[data-rate="2"]')
 assert.equal(await p.innerText('.counter'),'2 / 25')
 await click('#flip');await click('[data-rate="0"]');assert.equal(await p.innerText('.counter'),'3 / 26')
 await click('#direction');await click('#flip');await click('#incontext')
 await p.waitForFunction(()=>document.querySelector('#play')?.getAttribute('aria-label')==='Pause')
 await click('#play');await click('[data-sub=off]');await p.waitForSelector('.blind')
 await click('[data-sub=target]');assert.equal(await p.locator('#subs p').count(),0)
 await click('[data-sub=both]');await click('#forward');await click('#previous')
 await click('#redoLine');await p.waitForFunction(()=>document.querySelector('#play')?.getAttribute('aria-label')==='Pause')
 await click('#play');await click('#challenge');await click('[data-answer="1"]');await click('[data-answer="0"]');await click('#close')
 await click('#saved');assert.equal(await p.innerText('.counter'),'1 / 1');await click('#flip');await click('[data-rate="3"]');await p.waitForSelector('.empty')
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#stage');assert.equal(await p.innerText('#saved b'),'1')
 await click('[data-page=words]');await noOverflow()
 await p.fill('input[type=search]',lang==='japanese'?'juhi':'rollito')
 assert.equal(await p.locator('article').count(),1)
 await click('.item');await click('#saved');await click('[data-page=cards]')
 const parts=lang==='japanese'?4:3
 if(full){
 for(let n=1;n<=parts;n++){
 if(width<760)await p.selectOption('#choose',String(n));else await click('[data-part="'+n+'"]')
 await noOverflow()
 const total=await p.evaluate(()=>Number(document.querySelector('.counter').textContent.split('/')[1]))
 await p.evaluate(async(total)=>{
 for(let i=0;i<total;i++){
  document.querySelector('#flip').click()
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow card '+i)
  if(!document.querySelector('.example b'))throw Error('missing highlight')
  document.querySelector('[data-rate="2"]').click()
 }
 },total)
 await p.waitForSelector('.empty')
 }
 }
 console.log(lang,'study passed');await click('[data-page=downloads]');await noOverflow()
 assert.equal(await p.locator('a.file').count(),3)
 for(let a of await p.locator('a.file').all()){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:45000}),a.click()])
 assert(fs.readFileSync(await d.path()).equals(fs.readFileSync('site/chapters/files/'+d.suggestedFilename())))
 }
 if(full){
 console.log(lang,'downloads passed');await click('#offline');await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('You can practice'),null,{timeout:110000})
 await ctx.setOffline(true);await p.goto(url+'#cards');await p.waitForSelector('#sound');await click('#sound')
 await p.waitForTimeout(600);assert(await p.locator('#sound.playing').count())
 await click('#flip');await noOverflow();await ctx.setOffline(false);console.log(lang,'offline reload + clip passed')
 }
 await click('#lang');await click('#languages a[href="/learn-'+(lang==='japanese'?'spanish':'japanese')+'/"]')
 await p.waitForSelector('#flip');assert.equal(await p.innerText('#saved b'),'0')
 assert.deepEqual(errors,[])
 console.log(lang,width,'passed',full?'all cards + offline':'smoke')
 await ctx.close()
 }
 if(process.env.BASE){await test('japanese',390,true);await test('spanish',375,true)}else await Promise.all([test('japanese',390,true),test('spanish',375,true),test('spanish',1366,false),test('japanese',320,false)])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
