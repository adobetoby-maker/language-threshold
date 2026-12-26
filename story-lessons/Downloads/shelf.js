const q=s=>document.querySelector(s), all=[...document.querySelectorAll('details')],player=q('audio')
function clean(s){return s.normalize("NFD").replace(/(\p{Script=Latin})\p{Mark}+/gu,'$1').toLowerCase().trim()}
function filter(){
let n=0
for(const item of all){
item.hidden=!clean(item.dataset.find).includes(clean(q('#find').value))||q('#topic').value&&item.dataset.tag!==q('#topic').value
if(!item.hidden)n++
}
q('#empty').hidden=n>0;q('#count').textContent=n+' word'+(n===1?'':'s')
}
q('#find').oninput=filter;q('#topic').onchange=filter
for(let id of ['kana','rom']){const el=q('#'+id);if(el)el.onchange=()=>document.body.classList.toggle(id==='kana'?'nok':'nor',!el.checked)}
let current=null
function clearClip(){if(current){current.classList.remove('active');current.lastChild.textContent=' Hear sentence';current=null}}
player.onended=clearClip
document.querySelectorAll('.hear').forEach(btn=>btn.onclick=async()=>{
 const same=current===btn;player.pause();clearClip();if(same)return
 current=btn;btn.classList.add('active');btn.lastChild.textContent=' Stop playback'
 player.src='audio/'+btn.dataset.clip
 try{await player.play()}catch(err){if(current===btn&&err.name!=='AbortError'){clearClip();btn.lastChild.textContent=' Retry audio'}}
})
q('.actions .main').onclick=()=>{q('#download').hidden=false}
if(location.protocol==='file:'){
const local=document.createElement('script')
const buttons=[...document.querySelectorAll('a[download]')]
const name=buttons[0].getAttribute('href').split('.')[0]
local.src=name+'-local.js'
local.onload=()=>{
for(const a of buttons){
 const file=a.getAttribute('href'),ext=file.split('.').at(-1)
 a.download=file
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(window.offlineDownloads[ext]),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
}
delete window.offlineDownloads
}
document.head.appendChild(local)
}
