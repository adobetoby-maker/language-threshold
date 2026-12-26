const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{for(let [lang,w,h] of [['japanese',1360,1030],['spanish',390,844],['japanese',390,844],['spanish',1220,955]]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(e));p.setDefaultTimeout(3000);await p.goto((process.env.BASE||'http://127.0.0.1:48271')+'/learn-'+lang+'/')
await p.screenshot({path:'studio/'+lang+w+'.png'});await p.click('#start');await p.click('#flip');await p.screenshot({path:'studio/answer-'+lang+w+'.png'});await p.click('[data-page=story]');await p.screenshot({path:'studio/story-'+lang+w+'.png'});await p.close()}}finally{await b.close()}})()
