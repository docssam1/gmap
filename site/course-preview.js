import {consultation} from './consultation.js?v=chat2';
import {products} from './products.js?v=stage1';

const courses={
 fields:{
  file:'fields-basic',version:'spot2',duration:'40초',summary:'상·중·하 463문항',
  heading:'어디에서 막혔을까요?',
  copy:'어려운 문제는 그림 위에 펼쳐지는 독쌤의 풀이를 따라가 보세요. 계통맵에서 먼저 익힐 개념을 찾고, 필요한 유형만 골라 시험지를 만들 수 있어요.',
  topics:['상권　수와 연산 · 패턴','중권　도형과 측정 · 문제 해결','하권　연산의 활용 · 경우의 수 · 논리']
 },
 olympiad:{
  file:'gmap-intro',version:'count1',duration:'1분 32초',summary:'36개 단원 579문항',
  heading:'한 문제에서 시작하는 사고력 학습',
  copy:'우기기부터 차근차근, 개념 영상과 손필기로 풀이 과정을 살펴보세요. 진단 결과에서 틀린 유형을 찾아 난이도별 유사문제로 다시 연습할 수 있어요.',
  topics:['단원별 개념과 풀이 영상','교과·사고력 계통맵','진단평가와 맞춤 시험지']
 }
};
export function coursePreview(host,id,join,expired){
 const c=courses[id],title=products[id];
 document.body.classList.add('course-preview');
 document.title='GMAP · '+title+' 어드바이저';
 document.querySelector('.brand span').textContent='사고력 지도';
 for(const a of document.querySelectorAll('.toolbar nav a'))a.hidden=true;
 host.innerHTML=`<section class="gm-course">
   <div class="gm-film"><header><strong>${c.heading}</strong><span>${c.duration}</span></header>
   <video controls playsinline preload="none" poster="./${c.file}.jpg?v=${id==='fields'?'spot2':'docssam3'}" src="./${c.file}.mp4?v=${c.version}" aria-label="${title} 소개 영상">
    <track kind="captions" srclang="ko" label="한국어" src="./${c.file}.ko.vtt?v=${c.version}">
   </video></div>
   <div class="gm-pitch"><span class="book-links"><a class="hub-back" href="#series/${id}">← 전체 과정</a>${consultation}</span>
   <h1>${title}<br><em>어드바이저</em></h1>
   <p>${c.copy}</p><ul>${c.topics.map(t=>'<li>'+t+'</li>').join('')}</ul>
   ${expired?'<p>무료 이용 기간이 종료되었습니다.</p>':'<button type="button" class="gm-free">무료 회원 가입</button>'}
   <small>${c.summary}${expired?'':' · 2027년 2월 28일까지 무료'}</small></div></section>`;
 const login=document.getElementById('gm-account');
 login.textContent='로그인';
 const film=host.querySelector('video');
 const pause=()=>film.pause();
 login.addEventListener('click',pause);
 const btn=host.querySelector('.gm-free');
 if(btn)btn.onclick=()=>{film.pause();join()};
 window.scrollTo(0,0);
 return ()=>{film.pause();login.removeEventListener('click',pause);if(login.textContent==='로그인')login.textContent='로그인 · 가입';document.body.classList.remove('course-preview')};
}
