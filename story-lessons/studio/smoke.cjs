const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('url').pathToFileURL(process.cwd()+'/Kindled.html').href;
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const check=async (page)=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow')
const shot=async (page,name)=>{await page.waitForTimeout(220);await check(page);await page.screenshot({path:name+'.png',fullPage:true})}
const run=async(lang,w,h)=>{
const p=await browser.newPage({viewport:{width:w,height:h}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
const click=async s=>p.locator(s).first().click({timeout:4000})
await p.goto(url+'#/'+lang+'/magic-and-fantasy')
await shot(p,lang+'-shelf')
await click('.hero a');await p.waitForSelector('.bookhero');await shot(p,lang+'-book')
await click('.list a');await p.waitForSelector('.shot');await click('.wordgrid :nth-child(3)')
await p.waitForFunction(()=>!voice.paused&&voice.readyState>2&&voice.currentTime>track.lines[line].start+.15)
await p.evaluate(()=>pauseResume());await click('.learning button');await shot(p,lang+'-sentence')
await click('nav a');await p.waitForSelector('a.row')
await click('.row');await p.waitForSelector('mark')
assert.equal(await p.evaluate(()=>selected),2)
await p.evaluate(()=>{voice.playbackRate=4})
await click('#controls button');await p.waitForFunction(()=>mode==='blind',null,{timeout:15000})
assert.equal(await p.locator('.words, .wordgrid').count(),0)
await p.waitForFunction(()=>mode==='quiz',null,{timeout:15000})
await click('.answerBtn');await click('.answerBtn:nth-of-type(2)');await p.waitForSelector('#feedback .green');await click('#feedback button')
await p.waitForFunction(()=>mode==='sent',null,{timeout:9000})
assert(Math.abs(await p.evaluate(()=>voice.currentTime-end))<.4)
await click('.brand');await p.waitForSelector('.tiles')
for(let i=1;i<=4;i++){
await click('.tile:nth-child('+i+')');await p.waitForSelector('#reveal');await check(p)
await click('#reveal button');await click('#reveal .primary')
await click('.deck a');await p.waitForSelector('.learning');await check(p)
await click('.brand');await p.waitForSelector('.tiles')
}
await click('.hero a');await p.waitForSelector('.bookhero')
for(let i=0;i<12;i++){
await click('.wordgrid a:nth-child('+(i+1)+')');await p.waitForSelector('mark')
assert.equal(await p.evaluate(()=>selected),i)
await click('.back');await p.waitForSelector('.bookhero')
}
await click('.hero a');await p.waitForSelector('.shot')
await click('.seg button:not(.on)');await p.waitForFunction(l=>lang!==l,lang);assert.equal(await p.evaluate(()=>records().done.length),0)
assert.deepEqual(errors,[]);console.log(lang,w,'passed');await p.close()}
await Promise.all([run('ja',390,844),run('es',1320,860)])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
