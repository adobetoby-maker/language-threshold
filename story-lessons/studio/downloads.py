from pathlib import Path
import json,html
h=html.escape
studio=Path(__file__).resolve().parent
d=studio.parent/'Downloads'
icons=json.loads((studio/'icons.json').read_text())
def art(n):return icons[n]
def draw(lang,name,other):
 cards=json.loads((d/(name+'.json')).read_text())['cards']
 ja=lang=='ja'
 scenes='../Kindled.html#/'+lang+'/magic-and-fantasy/kindled/jab-and-tonk/ch01'
 def term(c):
  w=h(c['word'])
  if not ja:return w
  if c['word']!=c['reading']:w=f'<ruby>{w}<rt>{h(c["reading"])}</rt></ruby>'
  return w
 def word(c):
  return f'<span class="word" lang="{lang}">{term(c)}</span>'+('<small class="rom">'+h(c['romaji'])+'</small>' if ja else '')
 def listen(c):
  return f'<button class="hear" data-clip="{c["audio"]}" aria-label="Play the recorded sentence for {h(c["word"])}">{art("Volume2")} Hear sentence</button>'
 def row(c):
  a=listen(c) if c['audio'] else ''
  ex=h(c['sentence']).replace(h(c['word']),'<b>'+h(c['word'])+'</b>',1)
  return f'''<details data-tag="{c['tag']}" data-find="{h(" ".join(str(c[k]) for k in ('word','lemma','reading','romaji','english','topic')))}"><summary><span class="target">{word(c)}</span><span class="meaning">{h(c['english'])}</span><span class="topic">{h(c['topic'])}</span>{art('ChevronDown')}</summary><div class="more"><div lang="{lang}">{ex}</div><p>{h(c['gloss'])}</p>{a}</div></details>'''
 options=''.join(f'<option value="{cards[i]["tag"]}">{h(cards[i]["topic"] if i<40 else "Kindled · Chapter 1")}</option>' for i in [0,10,20,30,40])
 preview=cards[42]
 ribbon='Kana readings and romaji' if ja else 'Spanish examples and English translations'
 selector='<label><input type="checkbox" id="kana" checked> Kana</label><label><input type="checkbox" id="rom" checked> Romaji</label>' if ja else ''
 page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Free {name} fantasy vocabulary · Anki deck, PDF &amp; CSV | Language Threshold</title>
<meta name="description" content="Learn 52 {name} words for fantasy stories and RPGs. Download an Anki deck, a printable list or a CSV. Hear 12 cards with sentences from Kindled.">
<link rel="stylesheet" href="shelf.css"></head><body>
<header><a class="brand" href="../Kindled.html#/{lang}/magic-and-fantasy"><svg viewBox="0 0 30 36" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 32V14a12 12 0 0 1 24 0v18H3Zm7 0V11l10-3v24M9 34l11-2"/><circle cx="17" cy="22" r=".8"/></svg>Language Threshold</a><nav>{''.join('<a href="'+n+'.html"'+(' aria-current="page"' if name==n else '')+'>'+n+'</a>' for n in ('Spanish','Japanese'))}</nav></header><main>
<section class="lead"><div class="pitch"><div class="label">{art("Sparkles")} Free study pack</div><h1>{name} fantasy<br>vocabulary</h1><p>Learn 40 words from fantasy and role-playing games, then hear 12 more in the original <em>Kindled</em> narration.</p>
<div class="actions"><a class="main" download href="{name}.apkg">{art('ArrowRight')} Download Anki deck</a><a download href="{name}.pdf">Print PDF</a><a download href="{name}.csv">CSV</a></div>
<small>52 cards · English to {name} · No sign-up</small><div id="download" hidden>Open the .apkg file in Anki. <a href="{scenes}/s001">Try the first scene now →</a></div></div>
<aside><div class="picture"><span>Kindled</span><small>Jab and Tonk &nbsp; / &nbsp; Chapter 1</small></div><div class="inner"><div class="demo">{word(preview)}<span class="eng">{h(preview['english'])}</span></div><p lang="{lang}">{h(preview['sentence']).replace(preview['word'],'<b>'+preview['word']+'</b>',1)}</p>
<div class="links">{listen(preview)}<a href="{scenes}/s001">Try the scene {art("ChevronRight")}</a></div></div></aside></section>
<section class="library"><div class="line"><h2>Explore the words</h2><span id="count" aria-live="polite">52 words</span></div><div class="filters"><input id="find" aria-label="Search words" type="search" placeholder="Search {name} or English"><select aria-label="Choose theme" id="topic"><option value="">All themes</option>{options}</select>{selector}</div>
<div class="rows">{''.join(map(row,cards))}</div><p id="empty" hidden>No matching words. Try a shorter search or select All themes.</p></section>
<section class="outro"><div><div class="label">Kindled · Chapter 1</div><h2>Why does Jab count in the dark?</h2><p>Listen with the words, then try it again without subtitles.</p></div><a class="main" href="{scenes}/s001">{art('Headphones')} Start listening</a></section>
</main><footer>Language Threshold · {ribbon} · <a href="{name}.json" download>JSON vocabulary</a></footer><audio></audio><script src="shelf.js"></script></body></html>'''
 (d/(name+'.html')).write_text(page)
 pages=[]
 for j,blocks in enumerate([[(0,10),(10,20)],[(20,30),(30,40)],[(40,44),(44,48),(48,52)]]):
  body=''
  for a,b in blocks:
   title=cards[a]['topic']
   if j==2:title=['Counting in the dark','Days to spare','When Tonk goes quiet'][(a-40)//4]
   body+=f'<div class="group"><h2>{h(title)}</h2>'
   for i in range(a,b):
    c=cards[i];w=h(c['word']);extra='<span>'+h(c['reading'])+'</span><span>'+h(c['romaji'])+'</span>' if ja else ''
    body+=f'<div class="ln"><span class="num">{i+1:02}</span><strong lang="{lang}">{w}</strong>{extra}<span>{h(c["english"])}</span><div class="box"></div></div>'
   if j==2:
    sample=cards[{40:42,44:46,48:49}[a]]
    body+=f'<div class="quote"><b lang="{lang}">{h(sample["sentence"])}</b> &nbsp; {h(sample["gloss"])}</div>'
   body+='</div>'
  subtitle='Cover the English, say the meaning and check the words you know.' if j!=2 else 'Listen to the matching cards in Anki. Mark the words you can hear.'
  pages.append(f'''<section><div class="top">LANGUAGE THRESHOLD &nbsp; / &nbsp; {name.upper()} <span>{j+1} &nbsp; / &nbsp; 3</span></div>
  <h1>{name+' fantasy vocabulary' if j!=2 else 'Kindled · Jab and Tonk'}</h1><p>{subtitle}</p>
  <div class="ln head"><span>#</span><span>{name}</span>{'<span>Kana</span><span>Romaji</span>' if ja else ''}<span>English</span><span>✓</span></div>{body}<footer>languagethreshold.com<span>{'Chapter 1 · Nine Days to Meridian' if j==2 else 'Magic &amp; Fantasy · Study pack'}</span></footer></section>''')
 (studio/(name+'-print.html')).write_text('<!doctype html><html lang="en"><meta charset="utf-8"><title>'+name+' fantasy vocabulary · Language Threshold</title><link rel="stylesheet" href="print.css"><body class="'+lang+'">' + ''.join(pages)+'</body></html>')
draw('es','Spanish','Japanese')
draw('ja','Japanese','Spanish')
