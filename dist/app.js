const byId = id => document.getElementById(id);
const main = byId('main');
const language = byId('language');
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const saved = load('odin-language','en');
language.value = uiLanguages.includes(saved) ? saved : 'en';
const done = new Set(load('odin-completed',[]));
const lessons = modules.flatMap((module,m) => module.lessons.map((lesson,l) => ({module,m,l,lesson,id:m+'-'+l})));
lessons.forEach((item,index) => item.index = index);
const tr = key => labels[key].split('|')[uiLanguages.indexOf(language.value)];
const escape = value => String(value).replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
function content(item) {
  const row = item.lesson;
  if (language.value === 'en') return [row[0],row[2]];
  if (language.value === 'ta') return [row[1],row[3]];
  return window.OdinLocales[language.value].lessons[item.index];
}
function moduleName(index) {
  const pair = modules[index].name;
  if (language.value === 'en') return pair[0];
  if (language.value === 'ta') return pair[1];
  return window.OdinLocales[language.value].modules[index];
}
const title = item => escape(content(item)[0]);
const concept = item => escape(content(item)[1]);
const pre = code => '<pre><code>'+escape(code)+'</code></pre>';
const button = (href,text) => '<a class="button secondary" href="'+href+'">'+text+'</a>';
const nextItem = () => lessons.find(item => !done.has(item.id)) ?? lessons[0];
function moduleList(dashboard = false) {
  return '<ul class="module-list">'+modules.map((module,m) => {
    const members = lessons.filter(item => item.m === m);
    const count = dashboard ? members.filter(item => done.has(item.id)).length+' / '+members.length : members.length;
    const target = dashboard ? members.find(item => !done.has(item.id)) ?? members[0] : members[0];
    return '<li><a class="module-link" href="#lesson/'+target.id+'"><span class="module-title">'+escape(moduleName(m))+'</span><span class="module-count">'+count+' '+tr('lessons')+'</span></a></li>';
  }).join('')+'</ul>';
}
function syllabus(dashboard = false, level = 'h1') {
  return `<section class="section course-section"><div class="section-head"><div><${level}>${tr(dashboard?'dashboard':'syllabus')}</${level}><p>${modules.length} ${tr('modules')} · ${lessons.length} ${tr('lessons')}</p></div>${dashboard ? '<span class="progress">'+done.size+' / '+lessons.length+' · '+tr('done')+'</span>' : ''}</div>${moduleList(dashboard)}<div class="actions">${button('#practice',tr('practice'))}</div></section>`;
}
function home() {
  const loop = lessons.find(item => item.id === '1-1');
  return `<section class="hero"><canvas class="waves" aria-hidden="true"></canvas><div class="hero-inner"><div class="hero-copy">
  <p class="kicker">${tr('tag')}</p><h1>${tr('hero')}</h1><p class="hero-description">${tr('intro')}</p>
  <div class="actions hero-actions"><a class="button start" href="#lesson/${nextItem().id}">${tr(done.size?'continue':'start')}</a>${button('#practice',tr('practice'))}</div></div>
  <div class="terminal"><div class="terminal-head"><span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span><code>loops.py</code><span class="language-tag">${escape(language.selectedOptions[0].textContent)}</span></div>
  ${pre(loop.lesson[4])}<div class="sample-hint"><strong>${tr('output')}</strong>${pre(loop.lesson[5])}</div><details class="sample-explanation" open><summary>${tr('hint')}</summary><p>${concept(loop)}</p></details></div></div></section><div class="hero-band"></div>${syllabus(false,'h2')}`;
}
function sidebar(item) {
  return '<nav class="side" aria-label="'+tr('syllabus')+'">'+modules.map((module,m) => '<details '+(m===item.m?'open':'')+'><summary>'+escape(moduleName(m))+'</summary>'+lessons.filter(candidate=>candidate.m===m).map(candidate=>'<a href="#lesson/'+candidate.id+'" '+(candidate===item?'aria-current="page"':'')+'>'+(done.has(candidate.id)?'✓ ':'')+title(candidate)+'</a>').join('')+'</details>').join('')+'</nav>';
}
function lessonPage(item) {
  const prev=lessons[item.index-1], next=lessons[item.index+1];
  return `<div class="layout">${sidebar(item)}<article class="article"><p class="kicker">${escape(moduleName(item.m))}</p><h1>${title(item)}</h1><section><p>${concept(item)}</p><h2>${tr('example')}</h2>${pre(item.lesson[4])}<h3>${tr('output')}</h3>${pre(item.lesson[5])}</section>
  <div class="actions">${button('#practice/'+item.id,tr('practice'))}<button class="button" id="complete" aria-pressed="${done.has(item.id)}">${tr(done.has(item.id)?'done':'mark')}</button></div>
  <div class="actions">${prev?button('#lesson/'+prev.id,tr('back')):''}${next?button('#lesson/'+next.id,tr('next')):''}</div></article></div>`;
}
function practiceRows(query='') {
  const matches=lessons.filter(item=>[item.lesson[0],content(item)[0],moduleName(item.m)].some(term=>term.toLowerCase().includes(query.toLowerCase())));
  return matches.length ? '<ul class="module-list">'+matches.map(item=>'<li><a class="module-link" href="#practice/'+item.id+'">'+title(item)+'</a></li>').join('')+'</ul>' : tr('empty');
}
function practicePage(item) {
  if (!item) return '<section class="practice"><h1>'+tr('practice')+'</h1><label for="search">'+tr('search')+'</label> <input type="search" id="search"><div id="results">'+practiceRows()+'</div></section>';
  return `<section class="practice editor"><a href="#practice">${tr('practice')}</a><h1>${title(item)}</h1><article class="problem"><p>${concept(item)}</p><p>${tr('question')}</p>${pre(item.lesson[5])}<details><summary>${tr('hint')}</summary>${pre(item.lesson[4])}</details></article>
  <label for="code">${tr('code')}</label><textarea id="code" rows="10" spellcheck="false" autocapitalize="off"></textarea>
  <label for="stdin">${tr('input')}</label><textarea id="stdin" rows="2" spellcheck="false"></textarea>
  <div class="actions"><button class="button" id="run">${tr('run')}</button><button class="button secondary" id="stop" disabled>${tr('stop')}</button><button class="button secondary" id="example">${tr('copy')}</button></div>
  <h2>${tr('output')}</h2><p role="status" id="status"></p><pre id="stdout"></pre></section>`;
}
let stopRun;
function bindEditor(item) {
  const code=byId('code'), input=byId('stdin'), output=byId('stdout'), status=byId('status');
  const draft='odin-draft-'+item.id;
  [code.value,input.value]=load(draft,['','']);
  function persist(){save(draft,[code.value,input.value]);}
  code.oninput=input.oninput=persist;
  byId('example').onclick=()=>{code.value=item.lesson[4];persist();code.focus();};
  byId('stop').onclick=()=>{stopRun?.();stopRun=null;byId('run').disabled=false;byId('stop').disabled=true;status.textContent=tr('stopped');};
  byId('run').onclick=()=>{
    output.textContent='';status.textContent=tr('running');byId('run').disabled=true;byId('stop').disabled=false;
    stopRun=window.startPython(code.value,input.value,text=>{output.textContent+=text;},error=>{
      stopRun=null;byId('run').disabled=false;byId('stop').disabled=true;
      status.textContent=error || tr(output.textContent.trimEnd()===item.lesson[5].trimEnd()?'match':'different');
    });
  };
}
let syllabusObserver;
function animateSyllabus() {
  syllabusObserver?.disconnect();
  const rows = main.querySelectorAll('.course-section .module-list li');
  if (!rows.length || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  syllabusObserver = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
      entry.target.style.setProperty('--delay', Math.min(index, 5) * 35 + 'ms');
      entry.target.classList.add('revealing');
      syllabusObserver.unobserve(entry.target);
    });
  });
  rows.forEach(row => syllabusObserver.observe(row));
}
function render() {
  stopRun?.();stopRun=null;
  const [view,id]=(location.hash.slice(1)||'home').split('/');
  const item=lessons.find(candidate=>candidate.id===id);
  document.documentElement.lang=language.value;
  document.title='Odin | '+tr(view==='practice'?'practice':view==='dashboard'?'dashboard':view==='home'?'hero':'learn');
  for(const key of ['home','learn','dashboard']){
    const link=byId(key+'-link');link.textContent=tr(key);
    if(view===key || key==='learn' && ['lesson','practice'].includes(view))link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  document.querySelector('label[for="language"]').textContent=tr('language');
  document.querySelector('.nav').setAttribute('aria-label',tr('home')+' · '+tr('learn')+' · '+tr('dashboard'));
  main.classList.toggle('home-page',view==='home');
  byId('footer').textContent='Odin · '+tr('tag');
  if(view==='lesson' && item)main.innerHTML=lessonPage(item);
  else if(view==='practice')main.innerHTML=practicePage(item);
  else if(view==='learn'||view==='dashboard')main.innerHTML=syllabus(view==='dashboard');
  else main.innerHTML=home();
  animateWaves(main.querySelector('.waves'));
  animateSyllabus();
  if(byId('code'))bindEditor(item);
  if(byId('search'))byId('search').oninput=event=>{byId('results').innerHTML=practiceRows(event.target.value.trim());};
  if(byId('complete'))byId('complete').onclick=()=>{
    if(done.has(item.id))done.delete(item.id);else done.add(item.id);
    save('odin-completed',[...done]);render();byId('complete').focus();
  };
}
language.onchange=()=>{save('odin-language',language.value);render();};
for(const link of document.querySelectorAll('header a[href="#home"]'))link.onclick=()=>window.scrollTo(0,0);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
render();
