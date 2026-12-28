import {routeArt} from './map-intro.js?v=books1';
import {consultation} from './consultation.js?v=chat2';
import {products} from './products.js?v=stage1';

const guides={
 fields:{
  unit:'필즈 베이직 상권 · 수와 숫자',
  title:'33은 하나의 수예요.<br>3도 한 번만 썼을까요?',
  lead:'아이에게 33을 소리 내어 읽고, 손으로 써 보라고 해 보세요.',
  clue:'“삼십삼”이라고 한 번 읽어도 3을 쓰려면 연필을 두 번 움직여야 해요. 어느 자리를 빠뜨렸는지 함께 살펴보세요.',
  chain:[
   ['수와 숫자 구별하기','필즈 베이직 상권','카드에 33을 쓰면 카드는 한 장이고, 적힌 숫자는 두 개예요. 3을 쓸 때마다 한 번씩 짚어 보세요.'],
   ['자리별로 세기','필즈 베이직 상권','1부터 40까지 쓸 때 일의 자리에 3이 오는 수는 3, 13, 23, 33이에요. 십의 자리는 30부터 39까지예요. 33은 두 자리에 모두 들어가므로 4 + 10 = 14번이에요.'],
   ['홀수에서만 세기','3% 올림피아드 1과정','1부터 40까지 홀수만 쓰면 어떨까요? 일의 자리에는 여전히 4번, 십의 자리에는 31, 33, 35, 37, 39에서 5번 나와요. 모두 9번이에요.']
  ],
  school:'초등 수학 · 두 자리 수의 십의 자리와 일의 자리',
  tools:[
   ['어디서 시작할까요?','사전 진단평가로 연산과 사고력을 따로 확인하세요. 상·중·하권을 마칠 때는 권별 테스트로 단원별 성취도와 틀린 유형을 살펴볼 수 있어요.'],
   ['그림에서 막혔다면','중권의 색종이 접기처럼 머릿속으로 그리기 어려운 문제는 독쌤의 손필기를 따라가 보세요. 접은 선을 기준으로 잘린 자리가 어떻게 옮겨지는지 단계별로 확인할 수 있어요.'],
   ['다시 풀 문제 고르기','틀린 유형만 고르거나 단원 전체를 선택하세요. 원본을 포함할지 정하고, 이미 출제한 유사문제를 제외할 수도 있어요.']
  ],
  test:'./pre1031/?book=pre'
 },
 olympiad:{
  unit:'3% 올림피아드 1과정 · 우기기',
  title:'모두 뿔이 한 개라고<br>우겨 볼까요?',
  lead:'뿔이 한 개인 도깨비와 세 개인 도깨비가 모두 열 마리예요. 뿔은 모두 22개예요.',
  clue:'우선 열 마리 모두 뿔이 한 개라고 생각해요. 이제 한 마리씩 뿔이 세 개인 도깨비로 바꿔 보세요. 뿔은 몇 개씩 늘어날까요?',
  chain:[
   ['두 수의 차 구하기','1031 입문','뿔이 한 개에서 세 개로 바뀌면 원래 있던 한 개를 빼고 두 개만 더 세어요. 한 마리를 바꿀 때 늘어나는 수는 3 − 1 = 2예요.'],
   ['우기기로 개수 구하기','3% 올림피아드 1과정','① 차이　3 − 1 = 2개\n② 우기기　1 × 10 = 10개\n③ 실제와의 차이　22 − 10 = 12개\n④ ③을 ①로 나누기　12 ÷ 2 = 6마리'],
   ['동전 문제에 적용하기','소개 영상 속 문제','100원과 500원 동전 31개가 모두 10,700원이에요. 전부 100원짜리라면 3,100원이죠. 실제보다 7,600원이 모자라요. 한 개를 바꾸면 400원씩 늘어나므로 500원짜리는 7,600 ÷ 400 = 19개예요.']
  ],
  school:'초등 수학 · 곱셈과 나눗셈에서 중학교 수학의 일차방정식까지',
  tools:[
   ['어디가 어려웠을까요?','전체 성취도를 점검하거나 4개 영역별, 6단원씩 묶은 단원별 시험을 골라 보세요. 진단지에서 문항마다 단원과 유형, 난이도, 정오답을 확인할 수 있어요.'],
   ['같은 개념을 다른 방법으로','우기기에서는 3D 도깨비의 뿔을 직접 바꿔 보고, 독쌤이 손필기로 정리한 식과 비교해 보세요. 이해가 덜 된 부분은 개념 영상으로 다시 볼 수 있어요.'],
   ['오답에서 다시 시작하기','진단지에서 틀린 문제와 그 유형의 유사문제를 함께 살펴보세요. 문제은행에서는 어려웠던 단원의 문제만 모아 시험지를 만들 수 있어요.']
  ],
  test:'./olympiad-test/'
 }
};

function digits(board,point){
 board.innerHTML=`<div class="gm-number" aria-label="33"><span>3</span><span>3</span></div>
 <strong id="guide-ask">33을 쓸 때 숫자 3은 몇 번 썼나요?</strong>
 <div role="group" aria-labelledby="guide-ask" class="gm-options">
 <button>한 번</button><button>두 번</button><button>잘 모르겠어요</button></div>
 <p class="gm-feedback" role="status">답을 고르면 두 자리에서 3을 찾아 드려요.</p>`;
 const choices=board.querySelectorAll('button');
 choices.forEach((button,i)=>{
   button.setAttribute('aria-pressed','false');
   button.onclick=()=>{
     choices.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
     board.querySelector('.gm-number').classList.add('gm-counted');
     board.querySelector('.gm-feedback').textContent=[
       '33이 적힌 카드는 한 장이지만, 3은 왼쪽과 오른쪽에 한 번씩 썼어요.',
       '맞아요! 십의 자리 한 번, 일의 자리 한 번이에요. 아래에서 1부터 40까지 세어 보세요.',
       '빨간 동그라미를 하나씩 짚어 보세요. 왼쪽에 하나, 오른쪽에 하나, 두 번이에요.'
     ][i];
     point(i===1?1:0);
   };
 });
}

function horns(board,point){
 const face=`<svg aria-hidden="true" viewBox="0 0 72 68">
  <g fill="#ffcd55" stroke="#173355" stroke-width="2.4" stroke-linejoin="round">
   <path d="M27 23 36 3 45 23Z"/><path class="cg-extra" d="M10 31 7 8 26 20ZM62 31 65 8 46 20Z"/>
   <path fill="currentColor" d="M11 30C18 12 54 12 61 30Q74 25 65 44C65 71 7 71 7 44Q-2 25 11 30Z"/>
  </g><g fill="#173355"><circle cx="24" cy="36" r="3.2"/><circle cx="48" cy="36" r="3.2"/></g>
  <path d="M29 45Q36 53 43 45" fill="none" stroke="#173355" stroke-width="3" stroke-linecap="round"/>
  <path d="M18 44h5m26 0h5" stroke="#ef7862" stroke-width="4" stroke-linecap="round"/></svg>`;
 board.innerHTML=`<strong>뿔이 세 개인 도깨비는 몇 마리일까요?</strong>
 <div class="cg-faces">${face.repeat(10)}</div>
 <div class="cg-controls"><button aria-label="세 뿔 도깨비 한 마리 줄이기">−</button>
 <b></b><button aria-label="세 뿔 도깨비 한 마리 늘리기">＋</button></div>
 <p role="status" class="gm-feedback"></p>`;
 const [minus,plus]=board.querySelectorAll('button');
 const faces=board.querySelectorAll('svg');
 let count=0;
 function show(){
   faces.forEach((face,i)=>face.classList.toggle('cg-three',i<count));
   minus.disabled=count===0;plus.disabled=count===10;
   board.querySelector('b').textContent='세 뿔 도깨비 '+count+'마리';
   const total=10+count*2;
   const hint=total===22?'맞아요! 세 뿔 6마리, 한 뿔 4마리예요.':total<22?(22-total)+'개가 더 필요해요.':(total-22)+'개가 많아요. 한 마리씩 줄여 보세요.';
   board.querySelector('.gm-feedback').textContent='뿔은 모두 '+total+'개예요. '+hint;
   point(count===6?1:0);
 }
 minus.onclick=()=>{count--;show()};
 plus.onclick=()=>{count++;show()};
 show();
}

export function courseGuide(host,id,{guest=false,join}={}){
 const c=guides[id],title=products[id],film=host.querySelector('video');
 const section=document.createElement('section');
 section.className='gm-intro cg';
 section.setAttribute('aria-labelledby','guide-title');
 section.innerHTML=`${routeArt()}<div class="gm-inner">
  <div class="gm-head"><div><p class="gm-over">${c.unit}</p>
   <h2 tabindex="-1" id="guide-title">${c.title}</h2><p>${c.lead}</p><p>${c.clue}</p></div>
   <div class="gm-example"></div></div>
  <div class="cg-map"><h3>사고력 계통맵</h3><p>단계를 눌러 연결된 예시 문제와 풀이를 살펴보세요.</p></div>
  <div class="cg-chain" role="group" aria-label="연결된 학습 단계">${c.chain.map(([label,book],i)=>`<button aria-controls="guide-detail"><small>${['먼저 확인','지금 배우는 유형','다음 도전'][i]}</small><strong>${label}</strong>${book}</button>`).join('')}</div>
  <p id="guide-detail" aria-live="polite"></p>
  <div class="cg-school"><b>교과 연계</b> ${c.school}</div>
 </div>
 <div class="gm-tools"><div class="gm-inner">
  <h2>${title} 활용법</h2>
  <dl>${c.tools.map(([label,copy])=>`<div><dt>${label}</dt><dd>${copy}</dd></div>`).join('')}</dl>
  <p class="cg-print">유사문제는 더 쉽게, 같은 난이도, 더 어렵게 중에서 고르고 한 문제당 1~3개씩 만들 수 있어요. 인쇄할 때 <b>문제 + 답안</b>을 고르면 문제지 뒤에 정답지가 붙어요.</p>
  <div class="cg-end book-links">${guest?(join?'<button class="cg-start">무료 회원 가입</button>':''):`<a class="cg-start" href="${c.test}">진단평가 열기</a><a class="cg-start" href="#bank/${id}">문제은행 열기</a>`}${consultation}<button class="cg-up">맨 위로 ↑</button></div>
 </div></div>`;
 const steps=section.querySelectorAll('.cg-chain button');
 function point(index){
   steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   section.querySelector('#guide-detail').textContent=c.chain[index][2];
 }
 steps.forEach((b,i)=>b.onclick=()=>point(i));
 point(0);
 (id==='fields'?digits:horns)(section.querySelector('.gm-example'),point);
 const jump=document.createElement('button');
 jump.className='cg-jump';
 jump.textContent='학습 방법 살펴보기 ↓';
 const scroll=el=>el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 jump.onclick=()=>{
   film.pause();
   section.querySelector('h2').focus({preventScroll:true});
   scroll(section);
 };
 section.querySelector('.cg-up').onclick=()=>{jump.focus({preventScroll:true});scroll(document.body)};
 if(join)section.querySelector('.cg-start').onclick=()=>{film.pause();join()};
 host.querySelector('.gm-film, .fb-preview, .gmap-tour>div').append(jump);
 host.append(section);
}
