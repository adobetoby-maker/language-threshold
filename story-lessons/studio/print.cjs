const {chromium}=require('playwright')
const {pathToFileURL}=require('url')
;(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
for(let lang of ['Spanish','Japanese']){
let p=await browser.newPage();await p.goto(pathToFileURL(process.cwd()+'/studio/'+lang+'-print.html').href);await p.emulateMedia({media:'print'});await p.evaluate(()=>document.fonts.ready)
console.log(lang,await p.evaluate(()=>Array.from(document.querySelectorAll('footer'),f=>f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom)))
await p.pdf({path:'Downloads/'+lang+'.pdf',printBackground:true,preferCSSPageSize:true});await p.close()
}}finally{await browser.close()}})()
