import {consultation} from './consultation.js?v=chat2';
export function landing(host,course,units,last,review,library={families:[]}){
  const chapterCount=units.filter(u=>u.chapter).length;
  host.innerHTML=`<section class="gmap-home page">
    <header class="gmap-home-hero"><div><h1>3% 올림피아드<br>1과정 어드바이저</h1><p><span class="book-links"><a class="hub-back" href="#series/olympiad">← 올림피아드 전체 과정</a>${consultation}</span></p><button type="button" class="gmap-watch">▶ 소개 영상 보기 · 1분 32초</button></div>
      <div class="gmap-trace"><svg viewBox="0 0 320 232" aria-hidden="true"><path fill="none" stroke="#178875" stroke-width="4" stroke-dasharray="6 6" d="M25 166Q-5 28 122 65T283 30M161 105Q179 195 290 184"/><circle cx="26" cy="164" r="13" fill="#ffcc46"/><path d="M252 49l18-31 18 31z" fill="#f77758"/><rect x="269" y="163" width="32" height="32" rx="5" fill="#639eef" transform="rotate(18 285 179)"/></svg><img src="./docssam.webp" alt="엄지손가락을 든 독쌤"></div></header>
    <div class="gmap-home-actions">
      <a class="gmap-start" href="#chapters"><strong>단원별 문제</strong><span>${chapterCount}개 단원 · ${course.play}문항</span><b><i aria-hidden="true">↗</i></b></a>
      <a class="gmap-bank" href="#bank/olympiad"><strong>문제은행</strong><span>시험지 만들기</span><b aria-hidden="true">↗</b></a>
      <a class="gmap-test" href="./olympiad-test/"><strong>진단평가</strong><span>사전 · 영역별 · 단원별</span><b aria-hidden="true">↗</b></a>
      <a class="gmap-check" href="./olympiad-test/?unit=all"><strong>성취도 점검</strong><span>전 단원 · 36문항</span><b aria-hidden="true">↗</b></a>
    </div>
    ${last?.bid===course.id&&/^[a-f0-9]{18}$/.test(last.id)?`<a class="gmap-resume" href="#q/${last.id}${/^(similar|example|(easy|same|hard)-[0-2])$/.test(last.mode)?'/'+last.mode:''}">이어서 보기　<span class="last-label"></span> →</a>`:''}
    <section class="gmap-tour" aria-label="GMap 소개 영상">
      <div><h2>한 문제로 만나는 GMap</h2><p>저금통 문제를 따라가며 계통도와 손필기 풀이, 시험지 만들기를 살펴보세요.</p>
      <a href="#q/5d27f45b4d3b681e4b">영상 속 문제 열기 ↗</a></div>
      <video controls playsinline preload="none" poster="./gmap-intro.jpg?v=docssam3" aria-label="독쌤과 함께 보는 GMap · 1분 32초" src="./gmap-intro.mp4?v=count1">
        <track kind="captions" srclang="ko" label="한국어" src="./gmap-intro.ko.vtt?v=count1">
      </video>
    </section>
  </section>`;
  const label=host.querySelector('.last-label');
  if(label)label.textContent=last.label;
  const film=host.querySelector('.gmap-tour video');
  host.querySelector('.gmap-watch').onclick=()=>{
    film.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    film.focus({preventScroll:true});
    film.play().catch(()=>film.focus());
  };
}
