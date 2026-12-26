(() => {
'use strict'
const {lang,name,parts,cards,lines}=window.chapter, ja=lang==='ja', I=window.art
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],stage=$('#stage')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ruby=s=>esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>')
const key='lt.kindled.jt1.'+lang+'.v1',get=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
let state={saved:[],due:{},position:{},resume:{},englishFirst:false,part:1,reading:true,sub:'both',...get()}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('Storage is unavailable. Changes last for this visit.')}}
let timer
function notify(msg){clearTimeout(timer);$('#message').textContent=msg;timer=setTimeout(()=>$('#message').textContent='',3000)}
const btn=(id,icon,label,cls='icon')=>'<button type="button" class="'+cls+'" id="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+I[icon]+'</button>'
const files='/chapters/', audio=new Audio(),book=new Audio()
book.preload='none';book.src=files+'audio/'+lang+'.mp3'
let playing=null, mode, part, flipped=false,queue=[],qpos=0,reviewed=0,results=false
const pages=['cards','story','words','downloads'],thumbs=ja?[2,40,47,73]:[2,40,73]
const partLines=()=>lines.filter(s=>s.part===part)
const scope=()=>cards.filter(c=>part===0?state.saved.includes(c.id):c.part===part)
const nowDue=c=>!state.due[c.id]||state.due[c.id]<=Date.now()
const frontCard=()=>queue[qpos]
const bookmark=c=>state.saved.includes(c.id)
const saveIcon=c=>I[bookmark(c)?'BookmarkCheck':'Bookmark']
const dots=n=>String(n).padStart(2,'0')
const minsec=n=>Math.floor(n/60)+':'+dots(Math.floor(n%60))
function stopSample(){
 audio.pause()
 if(playing){playing.classList.remove('playing');playing.innerHTML=playing.orig;playing=null}
}
function stopAll(){stopSample();book.pause()}
function clip(c,button){
 const again=button===playing;stopAll();if(again)return
 playing=button;button.orig=button.innerHTML
 button.innerHTML=I.Pause+(button.classList.contains('voice')?' Stop':'')
 button.classList.add('playing')
 audio.src=files+'audio/'+c.audio
 audio.play().catch(e=>{if(e.name!=='AbortError'){stopSample();notify('Audio unavailable. Check your connection, then try again.')}})
}
audio.onended=stopSample
function toggleSave(c){
 if(bookmark(c))state.saved=state.saved.filter(id=>id!==c.id)
 else state.saved.push(c.id)
 save();side();notify(bookmark(c)?'Saved to your '+name+' cards':'Removed from saved cards')
 $$('[data-save]').filter(x=>x.dataset.save===c.id).forEach(b=>{b.innerHTML=saveIcon(c);b.setAttribute('aria-pressed',bookmark(c))})
 if(!part){stopSample();if(mode==='words')return list();startDeck();renderCard()}
}
function side(){
 $('#saved b').textContent=state.saved.length
 $('#saved').classList.toggle('on',part===0)
 const n=scope().length,title=part?'Part '+part+' · '+parts[part-1].title:'Saved words'
 $('#decks').innerHTML='<div class="sidehead"><div><h2>Chapter 1</h2><span>'+cards.length+' free cards · '+parts.length+' parts</span></div></div>'+
 '<div class="partmenu"><select id="choose" aria-label="Choose a part">'+parts.map(p=>'<option value="'+p.num+'" '+(part===p.num?'selected':'')+'>Part '+p.num+' · '+esc(p.title)+' · '+cards.filter(c=>c.part===p.num).length+' cards</option>').join('')+(mode!=='story'?'<option value="0" '+(!part?'selected':'')+'>Saved words ('+state.saved.length+')</option>':'')+'</select>'+I.ChevronDown+'</div>'+
 '<div class="chapters">'+parts.map((p,i)=>{
 const all=cards.filter(c=>c.part===p.num),count=all.filter(c=>state.due[c.id]).length
 const piece=lines.filter(s=>s.part===p.num)
 return '<button data-part="'+p.num+'" class="part '+(part===p.num?'active':'')+'" '+(part===p.num?'aria-current="true"':'')+'><img src="'+files+'art/s0'+dots(thumbs[i])+'.jpg" alt=""><span><small>Part '+p.num+'</small><strong>'+esc(p.title)+'</strong><em>'+all.length+' cards · '+minsec(piece.at(-1).end-piece[0].start)+'</em></span>'+(count===all.length?I.CircleCheck:I.ChevronRight)+'</button>'
 }).join('')+'</div><p class="local">'+I.Smartphone+' Progress stays on this device.</p>'
 $('#choose').onchange=e=>go(mode==='downloads'?'cards':mode,Number(e.target.value))
 $$('[data-part]').forEach(b=>b.onclick=()=>go(mode==='downloads'?'cards':mode,Number(b.dataset.part)))
}
function startDeck(startId,filter=false){
 queue=scope().filter(c=>!filter||nowDue(c))
 let ix=queue.findIndex(c=>c.id===(startId||state.position[part]))
 if(ix>0)queue=[...queue.slice(ix),...queue.slice(0,ix)]
 qpos=0;flipped=results=false;reviewed=0
}
function go(where,which=part,scroll=true,opts={}){
 stopAll()
 if(where==='story'&&!which)which=state.part||1
 mode=where;part=which
 if(part)state.part=part
 save()
 $$('#practice a').forEach(a=>{if(a.dataset.page===mode)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 if(location.protocol!=='file:')historyURL()
 side()
 if(mode==='cards'){startDeck(opts.card);renderCard()}
 if(mode==='story')reader(opts.line,opts.autoplay)
 if(mode==='words')list()
 if(mode==='downloads')downloads()
 if(scroll)$('#practice').scrollIntoView({block:'start',behavior:'instant'})
}
function historyURL(){
 const url=new URL(location.href);url.hash=mode;url.searchParams.delete("line")
 url.searchParams.set('part',part);window.history.replaceState(null,'',url)
}
function shareLink(){
 const url=new URL('/learn-'+name.toLowerCase()+'/kindled/chapter-1/',location.origin)
 url.searchParams.set('part',part||1);url.hash=mode
 if(mode==='story')url.searchParams.set('line',lineN)
 return url.href
}
function phrase(c){
 const i=c.sentence.toLowerCase().indexOf(c.form.toLowerCase())
 if(i<0)return esc(c.sentence)
 return esc(c.sentence.slice(0,i))+'<b>'+esc(c.sentence.slice(i,i+c.form.length))+'</b>'+esc(c.sentence.slice(i+c.form.length))
}
function word(c){
 return '<span lang="'+lang+'" class="foreign">'+(ja&&state.reading&&c.reading!==c.word?'<ruby>'+esc(c.word)+'<rt>'+esc(c.reading)+'</rt></ruby>':esc(c.word))+'</span>'+
 (ja&&state.reading?'<span class="latin">'+esc(c.romaji)+'</span>':'')
}
function next(n,grade){
 stopSample()
 if(grade!==undefined){
  const c=frontCard()
  state.due[c.id]=Date.now()+[0,1,2,4][grade]*86400000
  if(!grade&&!queue.slice(qpos+1).includes(c))queue.push(c)
  reviewed++
  side()
 }
 qpos+=n;flipped=false
 if(qpos>=queue.length){results=true;delete state.position[part]}
 else state.position[part]=frontCard().id
 save();renderCard()
}
const rating=['Again','Hard','Good','Easy']
function renderCard(){
 const c=frontCard(), deck=scope(), total=deck.length, due=deck.filter(nowDue).length
 if(!total){stage.innerHTML='<section class="empty">'+I.Bookmark+'<h2>Save a word for later</h2><p>Tap the bookmark on any flashcard to build your own deck.</p><button class="gold" id="backdeck">Back to the chapter</button></section>';$('#backdeck').onclick=()=>go('cards',state.part);return}
 if(results||!c){
 stage.innerHTML='<div class="empty">'+I.CircleCheck+'<h2>End of '+(part?'Part '+part:'your saved set')+'</h2><p>'+reviewed+' ratings this round · '+due+' cards ready for review</p><div class="flex">'+(due?'<button id="due" class="ghost">Review '+due+' now</button>':'')+'<button class="gold" id="tocontinue">'+(part<parts.length?'Next part':'Read & listen')+I.ArrowRight+'</button></div><button class="link" id="redo">Practice this set again</button><p><a class="link" href="https://app.languagethreshold.com/">Explore more '+name+' lessons '+I.ArrowUpRight+'</a></p></div>'
 $('#tocontinue').onclick=()=>part<parts.length?go('cards',part+1):go('story',part)
 $('#redo').onclick=()=>go('cards')
 if($('#due'))$('#due').onclick=()=>{startDeck(null,true);renderCard()}
 return
 }
 const sideA=state.englishFirst?'English':name,sideB=state.englishFirst?name:'English'
 const front=state.englishFirst?'<span class="foreign">'+esc(c.english)+'</span>':word(c)
 stage.innerHTML='<div class="headrow"><div class="direction"><button id="direction" aria-label="Switch card direction">'+sideA+' '+I.ArrowLeftRight+' '+sideB+'</button>'+
 (ja?'<button class="small" id="reading" aria-pressed="'+state.reading+'" title="Toggle Japanese readings">'+(state.reading?I.Eye:I.EyeOff)+' Readings</button>':'')+'</div><span class="counter">'+(qpos+1)+' / '+queue.length+'</span></div>'+
 '<div class="track"><i style="width:'+100*(qpos+1)/queue.length+'%"></i></div>'+
 '<div class="flash '+(flipped?'revealed':'')+'"><div class="facehead"><span class="label">'+(flipped?'In the story':esc(c.pos))+'</span><button class="icon" data-save="'+c.id+'" aria-pressed="'+bookmark(c)+'" aria-label="Save card">'+saveIcon(c)+'</button></div>'+
 '<button id="flip" aria-label="Flip flashcard">'+(flipped?'<div class="answer">'+word(c)+'<span class="translation">'+esc(c.english)+'</span></div>'+
 ((c.word.toLowerCase()!==c.form.toLowerCase())?'<div class="form">'+esc(c.word)+' → '+esc(c.form)+'</div>':'')+
 '<div class="example" lang="'+lang+'">'+phrase(c)+'</div><div class="gloss">'+esc(c.gloss)+'</div>'+(c.note?'<div class="note">'+esc(c.note)+'</div>':''):front+'<span class="hint">'+I.RotateCw+' Tap to flip</span>')+'</button>'+
 '<div class="cardfoot"><button class="voice" id="sound">'+I.Volume2+' Hear sentence</button>'+(flipped?'<button id="incontext">In chapter '+I.ArrowUpRight+'</button>':'')+'</div></div>'+
 '<div class="under">'+btn('prev','ChevronLeft','Previous card')+
 (flipped?'<div class="rates">'+rating.map((r,i)=>'<button data-rate="'+i+'">'+r+'<small>'+['Now','1 day','2 days','4 days'][i]+'</small></button>').join('')+'</div>':'<button class="gold" id="reveal">Show answer</button>')+btn('next','ChevronRight','Next card')+'</div>'+
 '<div class="footrow"><button id="reset">'+I.RotateCcw+' Restart</button><button id="review" '+(due?'':'disabled')+'>'+due+' due now</button></div>'
 $('#flip').onclick=()=>{stopSample();flipped=!flipped;renderCard()}
 if($('#reveal'))$('#reveal').onclick=$('#flip').onclick
 $('[data-save]').onclick=()=>toggleSave(c)
 $('#sound').onclick=e=>clip(c,e.currentTarget)
 if($('#incontext'))$('#incontext').onclick=()=>go('story',c.part,true,{line:c.line,autoplay:true})
 $('#direction').onclick=()=>{stopSample();state.englishFirst=!state.englishFirst;flipped=false;save();renderCard()}
 if(ja)$('#reading').onclick=()=>{stopSample();state.reading=!state.reading;save();renderCard()}
 $('#reset').onclick=()=>{delete state.position[part];save();go('cards')}
 $('#review').onclick=()=>{stopSample();startDeck(null,true);renderCard()}
 $('#prev').disabled=!qpos;$('#prev').onclick=()=>next(-1);$('#next').onclick=()=>next(1)
 $$('[data-rate]').forEach(b=>b.onclick=()=>next(1,Number(b.dataset.rate)))
}
function list(){
 stage.innerHTML='<div class="search">'+I.Search+'<input type="search" aria-label="Find a word" placeholder="Search '+name+' or English"><span></span></div><div id="items"></div>'
 const inp=$('.search input')
 function show(){
  stopSample()
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/(\p{Script=Latin})\p{Mark}+/gu,'$1').trim()
  const found=scope().filter(c=>norm([c.word,c.english,c.reading,c.romaji,c.form].join(' ')).includes(norm(inp.value)))
  $('.search span').textContent=found.length+' words'
  $('#items').innerHTML=found.map(c=>'<article><button class="item" data-card="'+c.id+'"><span>'+word(c)+'</span><span>'+esc(c.english)+'</span></button><button class="icon" aria-label="Hear sentence" data-hear="'+c.id+'">'+I.Volume2+'</button><button class="icon" aria-label="Save word" aria-pressed="'+bookmark(c)+'" data-save="'+c.id+'">'+saveIcon(c)+'</button></article>').join('')||'<p class="empty">'+(!part&&!scope().length?'Bookmark a card to see it here.':'No matching words in this set.')+'</p>'
  const find=id=>cards.find(c=>c.id===id)
  $$('[data-hear]').forEach(b=>b.onclick=()=>clip(find(b.dataset.hear),b))
  $$('[data-card]').forEach(b=>b.onclick=()=>go('cards',part,true,{card:b.dataset.card}))
  $$('[data-save]').forEach(b=>b.onclick=()=>toggleSave(find(b.dataset.save)))
 }
 inp.oninput=show;show()
}
let lineN=0,lo,hi,limit=false,seekingTo=null
function reader(pos,auto){
 lo=lines.findIndex(s=>s.part===part);hi=lo+partLines().length-1
 const ask=pos??state.resume[part]
 lineN=Number.isInteger(ask)&&ask>=lo&&ask<=hi?ask:lo;limit=false;seekingTo=null
 stage.innerHTML='<div class="headrow"><strong>Part '+part+' · '+parts[part-1].title+'</strong>'+btn('share','Share','Share this passage')+'</div>'+
 '<div class="reader"><div class="frame"><img id="scene" alt=""><span id="stamp"></span></div><div id="subs"></div>'+
 '<div class="timeline"><span id="elapsed"></span><input type="range" min="'+lo+'" max="'+hi+'" value="'+lineN+'" id="seek" aria-label="Passage"><span>'+minsec(lines[hi].end-lines[lo].start)+'</span></div>'+
 '<div class="controls">'+btn('redoLine','Repeat2','Play just this passage')+btn('previous','ChevronLeft','Previous passage')+btn('play','Play','Play')+btn('forward','ChevronRight','Next passage')+'<button id="speed">1×</button></div></div>'+
 '<div class="submode" aria-label="Captions">'+['both','target','off'].map((s,i)=>'<button data-sub="'+s+'">'+['Bilingual',name,'Audio only'][i]+'</button>').join('')+'</div><div id="related"></div>'+
 '<button id="challenge" class="link">'+I.CircleHelp+' Check your understanding</button>'
 $('#share').onclick=async()=>{
  const url=shareLink()
  try{if(navigator.share)await navigator.share({title:'Kindled · '+name,url});else{await navigator.clipboard.writeText(url);notify('Passage link copied')}}catch(e){if(e.name!=='AbortError')notify('Copy the address from your browser.')}
 }
 $('#seek').oninput=e=>jump(Number(e.target.value),!book.paused)
 $('#speed').textContent=book.playbackRate+'×'
 $('#speed').onclick=()=>{book.playbackRate=book.playbackRate===1?.8:book.playbackRate===.8?1.2:1;$('#speed').textContent=book.playbackRate+'×'}
 $('#play').onclick=()=>{if(!book.paused){book.pause();return}
   if(book.currentTime>=lines[lineN].start&&book.currentTime<lines[lineN].end-.035&&!limit)play()
   else jump(lineN,true)
 }
 $('#previous').onclick=()=>jump(lineN-1,!book.paused)
 $('#forward').onclick=()=>jump(lineN+1,!book.paused)
 $('#redoLine').onclick=()=>jump(lineN,true,true)
 $$('[data-sub]').forEach(b=>b.onclick=()=>{state.sub=b.dataset.sub;save();caption()})
 $('#challenge').onclick=quiz
 drawLine()
 if(auto)jump(lineN,true)
}
function caption(){
 const s=lines[lineN]
 $('#subs').innerHTML=state.sub==='off'?'<div class="blind">'+I.AudioLines+' Listen without captions</div>':'<div class="line" lang="'+lang+'">'+(ja?ruby(s.ruby):esc(s.text))+'</div>'+(state.sub==='both'?'<p>'+esc(s.en)+'</p>':'')
 $$('[data-sub]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sub===state.sub))
 const hits=cards.filter(c=>c.line===lineN)
 $('#related').innerHTML=state.sub==='off'||!hits.length?'':'<span class="label">In this passage</span><div class="flex">'+hits.map(c=>'<button class="ghost" data-word="'+c.id+'">'+esc(c.word)+' '+I.ArrowUpRight+'</button>').join('')+'</div>'
 $$('[data-word]').forEach(b=>b.onclick=()=>go('cards',part,true,{card:b.dataset.word}))
}
function drawLine(){
 const s=lines[lineN]
 if($('#scene').getAttribute('src')!==files+'art/'+s.scene+'.jpg')$('#scene').src=files+'art/'+s.scene+'.jpg'
 $('#stamp').textContent=(lineN-lo+1)+' / '+(hi-lo+1)
 $('#elapsed').textContent=minsec(s.start-lines[lo].start)
 $('#seek').value=lineN;$('#previous').disabled=lineN===lo;$('#forward').disabled=lineN===hi
 state.resume[part]=lineN;save();caption()
}
function jump(i,run,single=false){
 if(i<lo||i>hi)return
 limit=single;lineN=i;seekingTo=lines[i].start
 if(!run)book.pause()
 if(book.readyState>0){book.currentTime=seekingTo;seekingTo=null}
 drawLine();if(run)play()
}
book.onloadedmetadata=()=>{if(mode==='story'&&seekingTo!=null){book.currentTime=seekingTo;seekingTo=null}}
function play(){
 book.play().catch(e=>{if(e.name!=='AbortError')notify('Reconnect to play the full chapter.')})
}
function transport(){
 if(!$('#play'))return
 $('#play').innerHTML=book.paused?I.Play:I.Pause
 $('#play').setAttribute('aria-label',book.paused?'Play':'Pause')
 $('#play').title=book.paused?'Play':'Pause'
}
book.onplaying=transport;book.onpause=transport
function tick(){
 if(mode!=='story'||book.seeking||seekingTo!==null||book.paused)return
 const time=book.currentTime
 if(limit&&time>=lines[lineN].end-.02){book.pause();return}
 if(time>=lines[hi].end-.02){book.pause();quiz();return}
 let i=lineN
 while(i<hi&&time>=lines[i].end)i++
 if(i!==lineN){lineN=i;drawLine()}
 $('#elapsed').textContent=minsec(Math.max(0,time-lines[lo].start))
}
book.ontimeupdate=tick
// Catch short passage endings between native timeupdate events.
let pulse
book.addEventListener('playing',()=>{clearInterval(pulse);pulse=setInterval(tick,70)})
book.addEventListener('pause',()=>clearInterval(pulse))
book.onended=()=>{if(mode==='story'&&!limit)quiz()}
const dialog=$('#help')
function modal(html){
 $('.dialogbody').innerHTML=btn('close','X','Close')+html
 $('#close').onclick=()=>dialog.close()
 if(!dialog.open)dialog.showModal()
}
function quiz(){
 book.pause()
 const q=part===1?['Why does Jab count by touch?',['To avoid waking Tonk','To warm his fingers','To see how far they have walked'],0]:
 part===parts.length?['What arrives in the middle of the afternoon?',['A boat','Rain','Snow'],1]:
 part===2?['How does Jab measure the climb?',['By miles','By songs','By rest stops'],2]:
 ['How many verses does Jab remember?',['Four','Eleven','Two'],0]
 modal('<div class="label">Listening check · Part '+part+'</div><h2>'+q[0]+'</h2><div class="answers">'+q[1].map((ans,i)=>'<button class="ghost" data-answer="'+i+'">'+esc(ans)+'</button>').join('')+'</div><div id="verdict" role="status"></div><div id="options"></div>')
 $$('[data-answer]').forEach(b=>b.onclick=()=>{
  if(Number(b.dataset.answer)!==q[2]){b.disabled=true;$('#verdict').textContent='Try another answer.';return}
  $$('.answers button').forEach(x=>x.disabled=true);b.classList.add('correct')
  $('#verdict').textContent='That’s right!'
  $('#options').innerHTML='<button class="gold" id="second">Listen again in '+name+' only</button><button class="link" id="moveon">'+(part<parts.length?'Listen to the next part':'Practice flashcards')+I.ArrowRight+'</button>'
  $('#second').onclick=()=>{dialog.close();state.sub='target';jump(lo,true)}
  $('#moveon').onclick=()=>{dialog.close();if(part<parts.length)go('story',part+1,true,{autoplay:true});else go('cards',1)}
 })
}
function downloads(){
 stage.innerHTML='<div class="downloads"><div class="label">Free chapter pack</div><h2>Take the words with you</h2><p>All '+cards.length+' '+name+' words from Chapter 1. No account required.</p>'+
 [['apkg','Layers3','Anki flashcards','Includes the original narrated excerpts'],['pdf','FileText','Printable word list','One page for each part of the chapter'],['csv','Table2','Vocabulary spreadsheet','Words, meanings and bilingual examples']].map(([ext,icon,title,desc])=>'<a class="file" download href="'+files+'files/Kindled-'+name+'.'+ext+'">'+I[icon]+'<span><strong>'+title+'</strong><small>'+desc+'</small></span><b>'+ext.toUpperCase()+'</b>'+I.Download+'</a>').join('')+
 '<div class="offline"><h3>Keep these flashcards on your phone</h3><p>Save the cards and their audio here, then use Add to Home Screen in your browser. The full story needs an internet connection.</p><button class="gold" id="offline">'+I.CloudDownload+' Save cards offline</button><p id="status" role="status"></p></div></div>'
 const b=$('#offline'),status=$('#status')
 if(!worker){b.hidden=true;status.textContent='Offline storage is unavailable in this browser.';return}
 const label=()=>{b.innerHTML=I.CloudCheck+' Cards saved';status.textContent='You can practice all '+cards.length+' cards offline on this device.'}
 caches.open(cacheName).then(cache=>cache.match(location.origin+base+'offline-ready')).then(hit=>{if(hit)label()}).catch(()=>{})
 b.onclick=async()=>{
  b.disabled=true
  try{
   await worker;await navigator.serviceWorker.ready
   const cache=await caches.open(cacheName)
   const urls=[base,base+'kindled/chapter-1/',base+'manifest.webmanifest',files+'door-180.png',files+'door-192.png',files+'door-512.png',files+'story.css',files+'story.js',files+'icons.js',files+lang+'.js',...new Set([ja?40:8,12,...thumbs].map(n=>files+'art/s0'+dots(n)+'.jpg')),...new Set(cards.map(c=>files+'audio/'+c.audio))]
   for(let i=0;i<urls.length;i+=5){status.textContent='Saving '+Math.floor(100*i/urls.length)+'%…';await cache.addAll(urls.slice(i,i+5))}
   await cache.put(location.origin+base+'offline-ready',new Response('1'));label()
  }catch{status.textContent='Couldn’t save every file. Check storage and your connection, then try again.'}
  b.disabled=false
 }
}
const base='/learn-'+name.toLowerCase()+'/',cacheName='lt-jt1-'+lang+'-1'
const worker=('serviceWorker' in navigator&&location.pathname.startsWith(base)&&'caches' in window)?navigator.serviceWorker.register(base+'sw.js',{scope:base}):null
if(worker)worker.catch(()=>{})
$('#lang').onclick=()=>{$('#languages').hidden=!$('#languages').hidden;$('#lang').setAttribute('aria-expanded',!$('#languages').hidden)}
document.addEventListener('click',e=>{if(!e.target.closest('#switch')){$('#languages').hidden=true;$('#lang').setAttribute('aria-expanded','false')}})
$('#saved').onclick=()=>go('cards',part===0?state.part:0)
$('#start').onclick=()=>go('cards',part||state.part)
$('#listen').onclick=()=>go('story',part||state.part,true,{autoplay:true})
$$('[data-page]').forEach(a=>a.onclick=e=>{e.preventDefault();go(a.dataset.page)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('#languages').hidden=true;$('#lang').setAttribute('aria-expanded','false')}
 if(e.altKey||e.metaKey||e.ctrlKey||dialog.open||mode!=='cards'||!$('#flip')||e.target.closest('input,select,button,a'))return
 if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#flip').click()}
 if(e.key==='ArrowRight')$('#next').click()
 if(e.key==='ArrowLeft')$('#prev').click()
 if(flipped&&/^[1-4]$/.test(e.key))next(1,Number(e.key)-1)
})
const params=new URLSearchParams(location.search),hash=location.hash.slice(1)
let initial=Number(params.get('part')??state.part)
if(!Number.isInteger(initial)||initial<0||initial>parts.length)initial=1
const pos=params.has('line')?Number(params.get('line')):undefined
go(pages.includes(hash)?hash:'cards',initial,!!hash,{line:pos})
})()
