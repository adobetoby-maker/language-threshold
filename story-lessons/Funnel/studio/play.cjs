const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{let b=await chromium.launch({channel:'chrome',headless:true})
try{await Promise.all(['japanese','spanish'].map(async lang=>{
const ctx=await b.newContext({viewport:{width:390,height:840},hasTouch:true})
const p=await ctx.newPage(),errors=[]
await p.addInitScript(()=>{window.tracks=[];const old=window.Audio;window.Audio=function(...a){const el=new old(...a);tracks.push(el);return el}})
p.on('pageerror',e=>errors.push(e.message))
const url=(process.env.BASE||'http://127.0.0.1:48271')+'/learn-'+lang+'/kindled/chapter-1/'
if(process.env.INVITE)await p.goto(process.env.INVITE,{waitUntil:'domcontentloaded'})
await p.goto(url+'?part=1&line=1#story');p.setDefaultTimeout(15000)
await p.waitForSelector('#redoLine')
assert((await p.innerText('#subs')).includes('Jab counted'))
await p.click('#redoLine')
await p.waitForFunction(()=>tracks[1].currentTime>chapter.lines[1].start+.25&&!tracks[1].paused)
await p.waitForFunction(()=>tracks[1].paused)
assert(await p.evaluate(()=>Math.abs(tracks[1].currentTime-chapter.lines[1].end)<.3))
await p.click('#play');await p.waitForFunction(()=>tracks[1].currentTime>chapter.lines[2].start+.15)
await p.waitForFunction(()=>document.querySelector('#stamp').textContent.startsWith('3 /'))
await p.click('#play')
let n=lang==='japanese'?4:3
for(let part=1;part<=n;part++){
 await p.selectOption('#choose',String(part))
 await p.click('#play')
 await p.waitForFunction(()=>!tracks[1].paused&&tracks[1].readyState>=2)
 await p.evaluate(part=>{tracks[1].currentTime=chapter.lines.filter(s=>s.part===part).at(-1).end-.6},part)
 await p.waitForSelector('dialog[open]').catch(async e=>{console.log(lang,part,await p.evaluate(()=>[tracks[1].currentTime,tracks[1].duration,tracks[1].paused,tracks[1].readyState,document.querySelector("#stamp")?.textContent,tracks[1].seekable.length]));throw e})
 const ans=part===1?0:part===n?1:part===2?2:0
 await p.click('[data-answer="'+ans+'"]')
 await p.click('#second');await p.waitForFunction(()=>!tracks[1].paused&&tracks[1].readyState>=2)
 assert(await p.evaluate(part=>Math.abs(tracks[1].currentTime-chapter.lines.find(s=>s.part===part).start)<1,part))
 assert.equal(await p.locator('#subs p').count(),0)
 await p.click('#play')
}
console.log(lang,'passed deep link, isolated sentence, continuous playback, listening check and reduced-caption replay for',n,'parts')
assert.deepEqual(errors,[]);await ctx.close()
}))}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
