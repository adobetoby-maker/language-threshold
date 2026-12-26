const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('url').pathToFileURL(process.cwd()+'/Kindled.html').href;
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});try{
await Promise.all(['es','ja'].map(async lang=>{
const p=await b.newPage({viewport:{width:360,height:760}})
p.on('pageerror',err=>{throw err})
const base=url+'#/'+lang+'/magic-and-fantasy'
await p.goto(base)
let count=await p.evaluate(async()=>{
const wait=async f=>{for(let i=0;i<200;i++){if(f())return;await new Promise(r=>setTimeout(r,25))}throw Error('Timeout '+f)}
voice.playbackRate=5;let count=0
for (let i=0;i<3;i++){
 location.hash=sceneURL(i);await wait(()=>document.querySelector('.shot')&&scene===i)
 for(const id of linesHere()){
 line=id;playMode('line');await wait(()=>mode==='sent');if(Math.abs(voice.currentTime-track.lines[id].end)>.35)throw Error('Clip boundary '+id);count++
 }
}
return count
})
console.log(lang,count,'individual sentence endpoints passed')
for(const deck of ['isekai','rpg','battle','folklore']){
await p.goto(base+'/'+deck);await p.waitForSelector('#reveal')
for(let i=0;i<10;i++){
await p.locator('#reveal button').first().click()
assert((await p.locator('#hint').innerText()).length>0)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.locator('#reveal .primary').click()
}
await p.waitForSelector('.deck .card h2')
assert((await p.locator('.deck h2').innerText()).includes('10 of 10'))
}
console.log(lang,'40 card prompts and examples passed')
}))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
