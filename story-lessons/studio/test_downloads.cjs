const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=require('url').pathToFileURL(process.cwd()+'/Downloads/').href
;(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
await Promise.all([['Japanese',1250,845],['Spanish',390,845],['Japanese',375,812],['Spanish',1360,820]].map(async ([lang,width,height])=>{
const errors=[]
let p=await b.newPage({viewport:{width,height}});p.setDefaultTimeout(6000)
p.on('pageerror',e=>errors.push(e.message))
await p.goto(url+lang+'.html');await p.waitForTimeout(180)
await p.screenshot({path:'Downloads/'+lang+'-'+width+'.png'})
assert.equal(await p.locator('details').count(),52)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.locator('aside .hear').click();await p.waitForFunction(()=>!player.paused&&player.currentTime>.1);await p.locator('aside .hear').click()
await p.fill('#find',lang==='Japanese'?'kazoeta':'conto')
assert.equal(await p.locator('details:visible').count(),1)
await p.locator('details:visible summary').click()
await p.locator('details:visible button').click();await p.waitForFunction(()=>!player.paused&&player.currentTime>.1)
await p.fill('#find','');await p.selectOption('#topic','kindled');assert.equal(await p.locator('details:visible').count(),12)
if(lang==='Japanese'){await p.uncheck('#kana');await p.uncheck('#rom');assert.equal(await p.locator('.rom:visible,rt:visible').count(),0)}
for(let ext of ['apkg','csv','pdf','json']){
 console.log(lang,width,ext);const [download]=await Promise.all([p.waitForEvent('download'),p.locator('a[download$=".'+ext+'"]').click()])
 assert.equal(download.suggestedFilename(),lang+'.'+ext)
 assert(fs.readFileSync(await download.path()).equals(fs.readFileSync('Downloads/'+lang+'.'+ext)))
}
await p.locator('aside a').click();await p.waitForSelector('.shot');assert.equal(await p.evaluate(()=>scene),0)
assert.equal(await p.evaluate(()=>lang),lang==='Japanese'?'ja':'es')
assert.deepEqual(errors,[]);console.log(lang,width,'passed')
await p.close()}))}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
