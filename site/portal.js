import {lessonData} from './private-data.js?v=guest1';
import {startMembership,mayVisit,promoCourse,needsSignup,welcome,ended} from './member-entry.js?v=guest1';
import {isClosedRoute,unavailable} from './products.js?v=intro1';
import {consultation} from './consultation.js?v=chat2';
import {addIntro} from './map-intro.js?v=books1';
import {cover} from './covers.js';

const series = [
  {id:'olympiad', name:'3% 올림피아드', art:2, levels:['1과정','2과정'], advisor:0, route:'olympiad/1'},
  {id:'fields', name:'필즈', art:1, levels:['킨더','베이직','입문','초급','중급'], advisor:1, route:'fields'},
  {id:'1031', name:'1031', art:0, levels:['Pre','입문','초급','중급']}
];
const levelName=(s,level)=>level==='Pre'?'Pre 1031':s.name+' '+level;
const arrow='<span aria-hidden="true">→</span>';

function hub(s){
  const heading=s?s.name:'어떤 교재로 공부할까요?';
  const title=s?s.name:'사고력 지도';
  document.title='GMAP · '+title;
  document.querySelector('.brand span').textContent=title;
  document.body.classList.remove('studying','library-route','home');
  document.body.classList.add('portal');
  for(const link of document.querySelectorAll('.toolbar nav a')){
    link.hidden=!['search-link','learning-map-link'].includes(link.id);
    link.classList.remove('active');
  }
  const app=document.querySelector('#app');
  const shelf=series.map(book=>`<a href="#series/${book.id}" class="series-cover tone-${book.id}">
    <strong>${book.name}</strong>${cover(book.art)}
    <em>과정 선택 ${arrow}</em></a>`).join('');
  const levels=s?.levels.map((level,i)=>{
    const name=levelName(s,level);
    if(s.id==='fields'&&level==='초급')return `<a href="./junior/"><strong>${name}</strong><b>어드바이저 열기 ${arrow}</b></a>`;
    if(s.id==='fields'&&level==='입문')return `<a href="#fields-intro"><strong>${name}</strong><b>어드바이저 열기 ${arrow}</b></a>`;
    return i===s.advisor
      ? `<a href="#${s.route}"><strong>${name}</strong><b>어드바이저 열기 ${arrow}</b></a>`
      : `<button type="button" class="not-open"><strong>${name}</strong><small>미개설</small></button>`;
  }).join('');
  app.innerHTML=s?`<section class="hub levels tone-${s.id}">
    <div class="book-links"><a class="hub-back" href="#home">← 전체 교재</a>${consultation}</div>
    <div class="level-layout"><div class="series-cover"><h1>${heading}</h1>${cover(s.art)}</div>
    <div class="level-list">${levels}</div></div></section>`:
    `<section class="hub"><header><div><p>독쌤과 함께하는 사고력 지도</p><h1>${heading}</h1></div>
    <div class="book-links hub-chat">${consultation}</div><img src="./docssam.webp" alt=""></header>
    <nav class="series-row" aria-label="교재 시리즈">${shelf}</nav>
    <div class="gm-hub-actions"><a class="lm-button lm-primary" href="#learning-map">교과·사고력 연결지도</a><button type="button" class="fb-intro-jump">계통맵으로 진단해 보기 ↓</button><nav class="bank-shortcuts" aria-label="교재별 문제은행"><a href="#bank/olympiad">3% 올림피아드 1과정 문제은행 ${arrow}</a><a href="#bank/fields">필즈 베이직 문제은행 ${arrow}</a><a href="#bank/fields-intro">필즈 입문 문제은행 ${arrow}</a><a href="./junior/#bank">필즈 초급 문제은행 ${arrow}</a></nav></div></section>`;
  for(const button of app.querySelectorAll('.not-open'))button.onclick=()=>alert(unavailable);
  if(!s){
    addIntro(app,true);
    app.querySelector('.fb-intro-jump').onclick=()=>app.querySelector('.gm-intro').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  window.scrollTo(0,0);
}

// Keep the first two screens independent of the large lesson and diagram modules.
let advisor,disposeHome,revision=0;
function styles(group){
  if(group==='study')styles('olympiad');
  for(const link of document.querySelectorAll('link[data-styles="'+group+'"]')){
    link.href=link.dataset.href;
    delete link.dataset.styles;
  }
}
async function navigate(){
  const current=++revision;
  const hash=location.hash;
  disposeHome?.();disposeHome=null;
  if(hash==='#fields-junior'||hash==='#bank/fields-junior'){
    location.replace(hash.includes('bank/')?'./junior/#bank':'./junior/');
    return;
  }
  if(isClosedRoute(hash)){
    advisor?.leave();
    history.replaceState(null,'','#home');
    hub();
    alert(unavailable);
    return;
  }
  if(!mayVisit()){advisor?.leave();hub();return;}
  const course=promoCourse();
  if(course&&needsSignup()){
    advisor?.leave();
    document.body.classList.remove('portal','studying','library-route','home','batch-active');
    for(const dock of document.querySelectorAll('.selection-dock'))dock.hidden=true;
    const [{coursePreview},{courseGuide}]=await Promise.all([import('./course-preview.js'),import('./course-guide.js')]);
    if(current!==revision)return;
    const host=document.querySelector('#app'),join=()=>welcome('join');
    disposeHome=coursePreview(host,course,join,ended());
    courseGuide(host,course,{guest:true,join:ended()?null:join});
    return;
  }
  const basicRoute=hash.match(/^#(bank|variants)\/fields(?:\/|$)/);
  if(basicRoute){
    advisor?.leave();
    document.body.classList.remove('portal','studying','library-route','home','batch-active');
    for(const dock of document.querySelectorAll('.selection-dock'))dock.hidden=true;
    for(const link of document.querySelectorAll('.toolbar nav a')){
      link.hidden=!['fields-link','search-link','learning-map-link'].includes(link.id);
      link.classList.remove('active');
    }
    document.querySelector('#fields-link').href='#fields';
    for(const link of document.querySelectorAll('link[data-styles="study"]')){
      if(!/\/(?:basic-bank|basic-exam|batch|selection)\.css/.test(link.dataset.href))continue;
      link.href=link.dataset.href;
      delete link.dataset.styles;
    }
    const host=document.querySelector('#app');
    host.innerHTML='<p class="notice" role="status">필즈 베이직 문제은행을 열고 있어요.</p>';
    try{
      const [{openBank},index]=await Promise.all([
        import('./basic-bank-route.js?v=intro2'),
        basicRoute[1]==='bank'?import('./basic-packs.js?v=guest1').then(({pack})=>{
          const explicit=hash.match(/^#bank\/fields\/(upper|middle|lower)\/([1-8])$/);
          if(explicit)pack(explicit[1]+'-'+explicit[2]).catch(()=>{});
          return pack('index');
        }):null
      ]);
      if(current===revision&&hash===location.hash)disposeHome=openBank(host,basicRoute[1],index);
    }catch{
      if(current===revision){
        host.innerHTML='<p class="notice">문제은행을 열지 못했습니다. <button type="button">다시 시도</button></p>';
        host.querySelector('button').onclick=navigate;
      }
    }
    return;
  }
  if(hash==='#olympiad/1'||hash==='#olympiad/1/'){
    advisor?.leave();
    styles('olympiad');
    const host=document.querySelector('#app');
    host.innerHTML='<div class="route-progress" role="status" aria-label="1과정 불러오는 중"></div>';
    try{
      const [{landing},{shelf,units},{courseGuide}]=await Promise.all([
        import('./olympiad-home.js?v=advisor1'),
        lessonData('home'),import('./course-guide.js')
      ]);
      if(current!==revision||hash!==location.hash)return;
      const course=shelf.books.find(b=>b.name==='3% 올림피아드 1과정');
      document.body.classList.remove('portal','studying','library-route','home','batch-active');
      for(const dock of document.querySelectorAll('.selection-dock'))dock.hidden=true;
      document.title='GMAP · '+course.name;
      document.querySelector('.brand span').textContent=course.name;
      for(const link of document.querySelectorAll('.toolbar nav a')){
        link.hidden=!['course-link','search-link','learning-map-link',shelf.review?'lab-link':null].includes(link.id);
        link.classList.remove('active');
      }
      let last;
      try{last=JSON.parse(sessionStorage.getItem('reasoning-map.last.'+(shelf.review?'review':'release')+'.'+shelf.version))}catch{}
      landing(host,course,units,last);
      courseGuide(host,'olympiad');
      const film=host.querySelector('video');
      disposeHome=()=>film?.pause();
      window.scrollTo(0,0);
    }catch{
      if(current===revision)host.innerHTML='<p class="notice">1과정을 다시 열어 주세요. <a href="#series/olympiad">전체 과정</a></p>';
    }
    return;
  }
  if(/^#fields\/?$/.test(hash)){
    advisor?.leave();
    const host=document.querySelector('#app');
    host.innerHTML='<div class="route-progress" role="status" aria-label="교재 선택 불러오는 중"></div>';
    try{
      const [{fieldsHome,deskNav,leaveDesk},{courseGuide}]=await Promise.all([import('./basic-landing.js?v=chat2'),import('./course-guide.js')]);
      if(current!==revision||hash!==location.hash)return;
      document.body.classList.remove('portal','studying','library-route','home');
      document.title='GMAP · 필즈 베이직 어드바이저';
      for(const link of document.querySelectorAll('.toolbar nav a')){
        link.hidden=!['fields-link','search-link','learning-map-link'].includes(link.id);
        link.classList.remove('active');
      }
      document.querySelector('#fields-link').href='#fields';
      deskNav('fields');
      const stop=fieldsHome(host);
      courseGuide(host,'fields');
      disposeHome=()=>{stop();leaveDesk()};
      window.scrollTo(0,0);
    }catch{
      if(current===revision)host.innerHTML='<p class="notice">교재 선택을 다시 열어 주세요. <a href="#series/fields">필즈 전체 과정</a></p>';
    }
    return;
  }
  const assessment=hash.match(/^#fields\/test(?:\/(pre|upper|middle|lower))?\/?$/);
  if(assessment){
    location.replace('./pre1031/?book='+(assessment[1]||'pre'));
    return;
  }
  const s=series.find(book=>hash==='#series/'+book.id);
  if(!hash||hash==='#home'||s){
    advisor?.leave();
    hub(s);
    return;
  }
  if(/^#learning-map(?:\/|$)/.test(hash)){
    styles('study');
    advisor?.leave();
    document.body.classList.remove('portal','studying','library-route','home');
    document.title='GMAP · 교과·사고력 연결지도';
    document.querySelector('.brand span').textContent='교과·사고력 연결지도';
    for(const link of document.querySelectorAll('.toolbar nav a')){link.hidden=!['search-link','learning-map-link'].includes(link.id);link.classList.toggle('active',link.id==='learning-map-link')}
    const app=document.querySelector('#app'),[,selectedId,returnId]=hash.slice(1).split('/');
    app.innerHTML='<div class="route-progress" role="status" aria-label="연결지도 불러오는 중"></div>';
    try{
      const {mountConceptMap}=await import('./learning-map.js?v=intro2');
      // The curriculum graph is independent of source-book data. Optional lesson
      // links enrich the map only when the existing learning bundle is available.
      const rows=(await Promise.all([
        import('./fields_lessons.js?v=real72').then(m=>m.fieldsRows).catch(()=>[]),
        import('./fields_intro.js').then(m=>m.introRows).catch(()=>[])
      ])).flat();
      if(current===revision&&hash===location.hash){mountConceptMap(app,{selectedId,returnId,rows});window.scrollTo(0,0)}
    }catch{if(current===revision&&hash===location.hash)app.innerHTML='<p class="notice">연결지도를 불러오지 못했어요. <a href="#home">홈으로 돌아가기</a></p>'}
    return;
  }
  document.body.classList.remove('portal');
  styles('study');
  if(!advisor){
    document.querySelector('#app').innerHTML='<div class="route-progress" role="status" aria-label="교재를 불러오는 중"></div>';
    try{advisor=await import('./app.js?v=intro2')}
    catch{
      if(current===revision&&hash===location.hash)document.querySelector('#app').innerHTML='<p class="notice">교재를 불러오지 못했어요. <a href="#home">전체 교재로 돌아가기</a></p>';
      return;
    }
  }
  if(current===revision&&hash===location.hash)advisor.render();
}
await startMembership();
window.addEventListener('hashchange',navigate);
navigate();
