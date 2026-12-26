// Build the static entry points, install icons and print companion from one source.
const fs=require("fs"),React=require("react"),{renderToStaticMarkup}=require("react-dom/server")
const {chromium}=require('playwright'),icons=require('lucide-react')
const read=f=>JSON.parse(fs.readFileSync(f)), write=(f,data)=>fs.writeFileSync(f,data)
const iconNames='ArrowDownToLine ArrowLeft ArrowRight ArrowLeftRight Check ChevronDown ChevronLeft ChevronRight BookOpen Bookmark BookmarkCheck BookMarked ListMusic Languages Layers3 Headphones PanelsTopLeft List AudioLines Play Pause Volume2 RotateCcw RotateCw Repeat2 ArrowUpRight Eye EyeOff Download Search Share SquareArrowOutUpRight X CircleCheck CheckCircle2 CheckCheck CloudDownload CloudCheck RefreshCw Sparkles MoveRight FileText Table2 Smartphone WifiOff ExternalLink MoreHorizontal Loader CircleHelp ChevronsRight'.split(' ')
const ic=Object.fromEntries(iconNames.map(n=>[n,renderToStaticMarkup(React.createElement(icons[n],{'aria-hidden':true,strokeWidth:1.75}))]))
const door='<svg viewBox="0 0 36 44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 39V17a15 15 0 0 1 30 0v22H3Zm8 0V13l13-4v30M9 42l15-3"/><circle cx="20" cy="26" r=".9"/><path d="m26 3 2-3 1 3 3 1-3 1-1 3-2-3-3-1Z" fill="currentColor" stroke="#09141b"/></svg>'
write('site/chapters/icons.js','window.art='+JSON.stringify(ic))
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 for(let n of [180,192,512]){
 await p.setViewportSize({width:n,height:n})
 await p.setContent('<style>body{margin:0;background:#0a1824;display:grid;place-items:center;height:100vh;color:#efc57c}svg{height:64vh}</style>'+door)
 await p.screenshot({path:'site/chapters/door-'+n+'.png'})
 }
 for(const lang of ['ja','es']){
 const {name,parts,cards}=read('studio/'+lang+'.json'),ja=lang==='ja',slug='learn-'+name.toLowerCase(),other=ja?'spanish':'japanese'
 const root='site/'+slug
 fs.mkdirSync(root+'/kindled/chapter-1',{recursive:true})
 const meta={name:'Kindled · '+name+' flashcards',short_name:name+' cards',id:'/'+slug+'/',start_url:'/'+slug+'/#cards',scope:'/'+slug+'/',theme_color:'#08111b',background_color:'#08111b',display:'standalone',icons:[192,512].map(n=>({src:'/chapters/door-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))}
 write(root+'/manifest.webmanifest',JSON.stringify(meta))
 const hero=ja?'s040':'s008'
 const doc=`<!doctype html><html lang="en" data-lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#08111b">
<title>Learn ${name} through Kindled · Chapter 1 flashcards | Language Threshold</title>
<meta name="description" content="Learn ${name} with ${cards.length} free flashcards, original narration and English translations from Jab and Tonk. Read along or download the Anki deck.">
<link rel="icon" href="/chapters/door-192.png"><link rel="apple-touch-icon" href="/chapters/door-180.png">
<link rel="manifest" href="/${slug}/manifest.webmanifest"><link rel="stylesheet" href="/chapters/story.css">
<link rel="preload" as="image" href="/chapters/art/${hero}.jpg">
</head><body>
<header><div class="width"><a class="brand" href="/${slug}/">${door}<span>Language Threshold</span></a>
<div class="tools"><button id="saved" title="Saved cards">${ic.Bookmark}<span>Saved</span> <b>0</b></button>
<div id="switch"><button id="lang" aria-expanded="false" aria-controls="languages">${ic.Languages} ${name} ${ic.ChevronDown}</button>
<div id="languages" hidden><a href="/learn-japanese/">Japanese ${ja?ic.Check:''}</a><a href="/learn-spanish/">Spanish ${ja?'':ic.Check}</a></div></div></div></div></header>
<main><section class="hero"><div class="landscape" style="background-image:url('/chapters/art/${hero}.jpg')"></div>
<div class="width"><div class="kicker"><span class="spark">✦</span> Learn ${name} through stories</div>
<h1>Kindled</h1><div class="subtitle">Jab and Tonk</div>
<p>Chapter 1 <span>·</span> Nine Days to Meridian</p>
<div class="actions"><button class="gold" id="start">${ic.Layers3} Practice flashcards</button><button class="ghost" id="listen">${ic.Headphones} Listen to story</button></div>
</div></section>
<div id="practice"><nav class="width" aria-label="Chapter activities">
${[['cards','Layers3','Flashcards'],['story','BookOpen','Read & listen'],['words','List','Word list'],['downloads','ArrowDownToLine','Downloads']].map(([id,i,label])=>`<a href="#${id}" data-page="${id}">${ic[i]}${label}</a>`).join('')}
</nav></div>
<div class="width layout"><aside id="decks"></aside><section id="stage" aria-label="Study Chapter 1"></section></div>
<noscript>Turn on JavaScript to play the chapter or <a href="/chapters/files/Kindled-${name}.pdf">open the printable list</a>.</noscript>
</main>
<footer class="width"><a href="https://languagethreshold.com/" class="brand">${door}Language Threshold</a><a href="/learn-${other}/">Try this in ${ja?'Spanish':'Japanese'} ${ic.ArrowRight}</a><a class="more" href="https://app.languagethreshold.com/">Open Language Threshold ${ic.ArrowUpRight}</a></footer>
<dialog id="help"><div class="dialogbody"></div></dialog><div id="message" role="status" aria-live="polite"></div>
<script src="/chapters/icons.js"></script><script src="/chapters/${lang}.js"></script><script src="/chapters/story.js"></script></body></html>`
 write(root+'/index.html',doc);write(root+'/kindled/chapter-1/index.html',doc)
 const print=`<!doctype html><html><meta charset=utf-8><title>Kindled · Chapter 1 · ${name}</title><style>
 @page{size:letter;margin:.49in .55in}*{box-sizing:border-box}body{margin:0;color:#112436;font:11pt Arial,sans-serif}section{height:9.95in;position:relative;break-after:page}section:last-child{break-after:auto}
 h1{font:25pt Georgia;margin:12pt 0 4pt}p{margin:0 0 11pt}header,footer{font-size:9pt;display:flex;justify-content:space-between;color:#33615e;font-weight:600;letter-spacing:1pt}header{border-bottom:1pt solid #bf904b;padding-bottom:8pt}
 footer{position:absolute;bottom:0;width:100%;border-top:1px solid #a9bbc3;padding-top:9pt;letter-spacing:0}
 .row{display:grid;grid-template-columns:${ja?'26% 33% 35%':'40% 54%'} 6%;align-items:center;min-height:22.8pt;border-bottom:1px solid #d9dfe3;gap:0;font-size:10.5pt}
 .row>*{padding-right:4pt}.labels{font-size:9pt;background:#edf2f4;text-transform:uppercase;letter-spacing:.5pt}em{width:10pt;height:10pt;border:1px solid #6d8690;justify-self:center}small{font-size:8.5pt;color:#476279}b{font-size:11pt}
 </style>${parts.map(k=>`<section><header><span>LANGUAGE THRESHOLD</span><span>${name.toUpperCase()} &nbsp; / &nbsp; CHAPTER 1</span></header>
 <h1>Kindled · Jab and Tonk</h1><p>Part ${k.num} &nbsp; / &nbsp; ${k.title} &nbsp; · &nbsp; Cover the English column and check the words you remember.</p>
 <div class="row labels"><span>${name}</span>${ja?'<span>Reading</span>':''}<span>English</span><span>✓</span></div>
 ${cards.filter(c=>c.part===k.num).map(c=>`<div class="row"><b lang="${lang}">${escape(c.word)}</b>${ja?`<small lang="ja">${escape(c.reading)} · ${escape(c.romaji)}</small>`:''}<span>${escape(c.english)}</span><em></em></div>`).join('')}
 <footer><span>Chapter 1 &nbsp; · &nbsp; Nine Days to Meridian</span><span>${k.num} / ${parts.length}</span></footer></section>`).join('')}`
 write('studio/'+lang+'-print.html',print)
 await p.setContent(print); await p.pdf({path:'site/chapters/files/Kindled-'+name+'.pdf',preferCSSPageSize:true,printBackground:true})
 }
 write('site/index.html',fs.readFileSync('site/learn-japanese/index.html','utf8'))
 } finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
