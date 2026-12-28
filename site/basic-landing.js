import {consultation} from './consultation.js?v=chat2';
import {routeArt} from './map-intro.js?v=books1';
import {cover} from './covers.js';
export const volumes=[
  {slug:'upper',label:'상',art:4,areas:['수·연산','패턴'],count:164},
  {slug:'middle',label:'중',art:3,areas:['도형과 측정','문제 해결 방법'],count:150},
  {slug:'lower',label:'하',art:0,areas:['수와 연산의 활용','경우의 수·논리'],count:149}
];
export function deskNav(path,id,rows){
  document.body.classList.add('basic-desk');
  document.body.dataset.desk=path;
  const nav=document.querySelector('.toolbar nav');
  const school=nav.querySelector('#fields-link');
  school.textContent='교재 학습';
  school.classList.toggle('active',path==='fields'||path==='q');
  document.querySelector('.brand span').textContent='필즈 베이직';
  const bank=document.createElement('a');
  bank.href='#bank/fields';bank.textContent='문제은행';
  bank.classList.toggle('active',['bank','variants','paper'].includes(path));
  bank.classList.add('desk-extra');
  school.after(bank);
  try{
    if(path==='q')sessionStorage.setItem('basicLastId',id);
    const lastId=sessionStorage.getItem('basicLastId');
    const last=rows?rows.find(r=>r.id===lastId):(/^[0-9a-f]{18}$/.test(lastId)?{id:lastId}:null);
    if(!last)return;
    // Keep 교재 학습 pointing at the three-volume chooser. 이어 보기 resumes the last item.
    if(path==='fields'||path==='bank'){
      const link=document.createElement('a');
      link.className='desk-extra desk-resume';
      link.href='#q/'+last.id+'/solve';link.textContent='▶ 이어 보기';
      if(last.book)link.title=last.book+' '+last.page+'쪽 '+last.number;
      nav.querySelector('#search-link').before(link);
    }
  }catch{}
}
export function leaveDesk(){
  if(!document.body.classList.contains('basic-desk'))return;
  document.body.classList.remove('basic-desk');
  delete document.body.dataset.desk;
  document.querySelectorAll('.toolbar .desk-extra').forEach(n=>n.remove());
  document.querySelector('#fields-link').textContent='상·중·하 선택';
}
export function fieldsHome(host){
  host.innerHTML=`<section class="fb-showcase">${routeArt()}
    <div class="fb-preview">
      <div class="fb-film-title"><strong>어디서부터 막혔을까요?</strong><span>40초</span></div>
      <div class="fb-player">
        <video playsinline preload="none" poster="./fields-basic.jpg?v=spot2" aria-label="필즈 베이직 소개 영상" src="./fields-basic.mp4?v=spot2">
          <track kind="captions" srclang="ko" label="한국어" src="./fields-basic.ko.vtt?v=spot2">
        </video>
        <button class="fb-intro-open" type="button" aria-label="필즈 베이직 소개 영상 재생">▶</button>
      </div>
      <div class="fb-film-links">
        <button data-at="6.5">계통맵</button><button data-at="23">손필기</button><button data-at="26">문제은행</button>
        <a href="./fields-basic.mp4?v=spot2" download="필즈 베이직 소개.mp4">↓ 영상 저장</a>
      </div>
      <a class="fb-intro-jump" href="#learning-map">계통맵으로 진단해 보기 →</a>
    </div>
    <div class="fb-bookshelf">
      <span class="book-links"><a class="hub-back" href="#series/fields">← 필즈 전체 과정</a>${consultation}</span>
      <h1>필즈 베이직 <em>어드바이저</em></h1>
      <p>막힌 문제에서 어떤 개념을 놓쳤을까요?<br>사고력 계통맵으로 짚어 보고, 필요한 문제만 골라 연습하세요.</p>
      <nav aria-label="필즈 베이직 교재 선택">${volumes.map(v=>`<a class="fb-${v.slug}" href="#fields/${v.slug}/1" aria-label="필즈 베이직 ${v.label}권">
        ${cover(v.art)}<strong>${v.label}권</strong><span>${v.areas.join(' · ')}</span><small>${v.count}문항</small><b aria-hidden="true">→</b>
      </a>`).join('')}</nav>
      <div class="ba-entries" role="group" aria-label="필즈 베이직 문제은행과 평가">
        <a class="fb-bank" href="#bank/fields">문제은행 <span aria-hidden="true">↗</span></a>
        <a class="fb-bank ba-pre" href="./pre1031/?book=pre">진단평가 <span aria-hidden="true">↗</span></a>
        <button type="button" class="fb-bank ba-volume" aria-haspopup="dialog" aria-controls="ba-books">권별 테스트 <span aria-hidden="true">▾</span></button>
      </div>
      <dialog class="ba-books" id="ba-books" aria-labelledby="ba-books-title">
        <header><h2 id="ba-books-title">권별 테스트</h2><form method="dialog"><button aria-label="닫기">×</button></form></header>
        ${volumes.map(v=>`<a class="fb-${v.slug}" href="./pre1031/?book=${v.slug}"><strong>${v.label}권</strong><span>${v.areas.join(' · ')}</span><b aria-hidden="true">→</b></a>`).join('')}
      </dialog>
    </div>
  </section>`;
  const tests=host.querySelector('.ba-books');
  host.querySelector('.ba-volume').onclick=()=>tests.showModal();
  tests.onclick=e=>{if(e.target.closest('a'))tests.close()};
  const film=host.querySelector('video'),start=host.querySelector('.fb-intro-open');
  const chapters=[...host.querySelectorAll('[data-at]')];
  function play(at){
    film.controls=true;start.hidden=true;
    if(at!==undefined)film.currentTime=at;
    film.play().catch(()=>{if(film.paused)start.hidden=false});
  }
  film.onplay=()=>{start.hidden=true};
  film.onended=()=>{start.hidden=false;film.controls=false};
  start.onclick=()=>play();
  for(const button of chapters)button.onclick=()=>play(Number(button.dataset.at));
  film.ontimeupdate=()=>{
    const active=chapters.findLast(button=>film.currentTime>=Number(button.dataset.at));
    for(const button of chapters)button.classList.toggle('is-here',film.currentTime<34.5&&active===button);
  };
  return()=>{
    film.pause();
    film.onplay=film.onended=film.ontimeupdate=start.onclick=null;
    for(const button of chapters)button.onclick=null;
  };
}
