(() => {
  'use strict';
  const catalog = window.universityCourses;
  const get = id => document.getElementById(id);
  const language = get('language');
  const search = get('search');
  const courseBySlug = new Map(catalog.map(course => [course.slug, course]));
  let limit = 18;
  let course, unitIndex, wordIndex;
  function make(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }
  function button(container, text, action) {
    const element = make('button', text);
    element.type = 'button';
    element.onclick = action;
    container.append(element);
    return element;
  }
  function readProgress(slug) {
    try { return JSON.parse(localStorage.getItem('lt-university:' + slug)) || []; }
    catch { return []; }
  }
  function completeUnit() {
    const completed = new Set(readProgress(course.slug));
    completed.add(unitIndex);
    try { localStorage.setItem('lt-university:' + course.slug, JSON.stringify([...completed])); }
    catch { /* Practice also works with storage disabled. */ }
    drawUnits();
  }
  function list() {
    const needle = search.value.trim().toLocaleLowerCase();
    const matched = catalog.filter(c =>
      (!language.value || c.lang === language.value) &&
      [c.name, c.lang, ...c.units.map(u => u.title)].join(' ').toLocaleLowerCase().includes(needle)
    );
    get('count').textContent = matched.length ? matched.length + (matched.length === 1 ? ' course' : ' courses') : 'No courses match. Try another module or language.';
    const container = get('catalog');
    container.replaceChildren();
    for (const c of matched.slice(0,limit)) {
      const link = make('a', '');
      link.href = '?course=' + encodeURIComponent(c.slug) + '#lesson';
      link.append(make('small', c.lang + ' · ' + (c.kind === 'foundation' ? 'Foundation' : 'Vocabulary sample')), make('strong',c.name));
      link.onclick = event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        history.pushState(null,'',link.href);
        route(true);
      };
      const item = make('li','');
      item.append(link);
      container.append(item);
    }
    get('more').hidden = matched.length <= limit;
  }
  function drawUnits() {
    const container = get('units');
    container.replaceChildren();
    const completed = readProgress(course.slug);
    course.units.forEach((unit,i) => {
      const b = button(container, 'Unit ' + (i+1) + (completed.includes(i) ? ' ✓' : ''), () => beginUnit(i));
      b.setAttribute('aria-pressed',String(i === unitIndex));
      b.title = unit.title;
    });
  }
  function beginUnit(index) {
    unitIndex = index;
    wordIndex = 0;
    drawUnits();
    get('unitTitle').textContent = course.units[index].title;
    const link = get('app');
    link.hidden = !course.app;
    if (course.app) {
      const destination = new URL(course.app);
      destination.searchParams.set('lesson',index + 1);
      link.href = destination.href;
    } else link.removeAttribute('href');
    get('access').textContent = course.app ? 'Continue Foundation Study in the app with a free account.' : 'This starter uses the published Construction Foreman vocabulary deck.';
    drawCard();
  }
  function drawCard() {
    const pairs = course.units[unitIndex].pairs;
    const [target,meaning] = pairs[wordIndex];
    const actions = get('actions');
    actions.replaceChildren();
    get('feedback').textContent = '';
    get('index').textContent = 'Expression ' + (wordIndex+1) + ' of ' + pairs.length + ' · What does it mean?';
    get('phrase').textContent = target;
    get('phrase').lang = course.code;
    get('meaning').textContent = meaning;
    get('meaning').lang = course.native === 'Spanish' ? 'es' : 'en';
    get('meaning').hidden = true;
    function reveal() {
      get('meaning').hidden = false;
      actions.replaceChildren();
      if (wordIndex === pairs.length-1) {
        completeUnit();
        get('feedback').textContent = 'Unit complete.';
        if (unitIndex < course.units.length-1) button(actions,'Next unit',() => beginUnit(unitIndex+1));
        else get('feedback').textContent += ' Choose another course or replay this unit.';
        button(actions,'Practice again',() => beginUnit(unitIndex));
      } else button(actions,'Next expression',() => { wordIndex++; drawCard(); });
    }
    const choices = [...new Set(pairs.map(pair => pair[1]))].sort((a,b) => a.localeCompare(b));
    if (choices.length === 1) button(actions,'Show meaning',reveal);
    else choices.forEach(choice => {
      const b = button(actions,choice,() => {
        if (choice === meaning) {
          reveal();
          get('feedback').textContent = 'Correct. ' + get('feedback').textContent;
        } else {
          b.disabled = true;
          get('feedback').textContent = 'Try another meaning.';
        }
      });
      b.lang = get('meaning').lang;
    });
  }
  function route(focus = false) {
    const slug = new URLSearchParams(location.search).get('course');
    course = courseBySlug.get(slug);
    get('lesson').hidden = !course;
    get('courses').hidden = !!course;
    get('intro').hidden = !!course;
    const video = get('short');
    video.pause();
    if (!course) {
      video.removeAttribute('src'); video.load();
      list(); return;
    }
    document.querySelector('#intro video').pause();
    get('context').textContent = course.lang + ' for ' + course.native + ' speakers';
    get('title').textContent = course.name;
    video.src = 'media/' + course.slug + '.mp4';
    video.setAttribute('aria-label',course.name + ' first unit');
    video.replaceChildren();
    const track = document.createElement('track');
    Object.assign(track,{kind:'captions',label:'Bilingual captions',srclang:course.code,src:'media/'+course.slug+'.vtt'});
    video.append(track);
    get('voice').textContent = course.targetAudio ? 'Listen to the phrase, then use the pause to say it aloud.' : 'Read the target phrase on screen. The narrator gives the English meaning.';
    beginUnit(0);
    if (focus) { get('title').focus({preventScroll:true}); get('lesson').scrollIntoView(); }
  }
  function library(event) {
    if (!course) return;
    event.preventDefault();
    const url = new URL(location.href); url.search=''; url.hash='courses';
    history.pushState(null,'',url);
    route();
    language.focus({preventScroll:true}); get('courses').scrollIntoView();
  }
  for (const lang of [...new Set(catalog.map(c => c.lang))].sort()) language.add(new Option(lang, lang));
  language.onchange = search.oninput = () => { limit = 18; list(); };
  get('more').onclick = () => { limit += 18; list(); };
  document.querySelectorAll('a[href="#courses"]').forEach(a => a.addEventListener('click',library));
  window.addEventListener('popstate',() => route());
  route();
})();
