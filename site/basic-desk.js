import {fieldsRows,volumes,concept} from './fields_lessons.js?v=real72';
import {unitLecturePanel,lectureCollectionFor,mountRealLecture} from './real-lecture.js?v=steps1';
import {videoLinks} from './fields_videos.js';
import {basicHome} from './basic-home.js';

export function bookshelf(app,slug,unit,esc){
  const v=volumes.find(x=>x.slug===slug)||volumes[0];
  const n=Number(unit)>=1&&Number(unit)<=8&&Number.isInteger(+unit)?+unit:1;
  const dispose=basicHome(app,v.slug,n);
  const bank=document.querySelector('.toolbar .desk-extra');
  bank.href='#bank/fields/'+v.slug+'/'+n;
  const find=document.createElement('a');
  find.className='desk-find';find.textContent='쪽수로 찾기';
  find.href=bank.href;
  find.onclick=()=>{sessionStorage.setItem('basicFind','1')};
  app.querySelector('.bh-head').append(find);
  const panel=document.createElement('dialog');
  panel.className='desk-unit';
  panel.setAttribute('aria-label','단원 강의');
  const close=()=>{panel.querySelector('video')?.pause();panel.replaceChildren()};
  panel.onclose=close;
  app.append(panel);
  function open(e){
    if(!e.target.closest('[data-basic-unit]'))return;
    const row=fieldsRows.find(r=>r.volume===v.slug&&+r.chapter===n);
    const name=esc(v.units[n-1]);
    const more=videoLinks(v.slug,n);
    panel.innerHTML='<header><strong>'+v.label+'권 '+n+'단원 · '+name+'</strong><button type="button">닫기 ✕</button></header>'+
      '<p>'+esc(concept(row))+'</p>'+unitLecturePanel(v.slug,n,name)+
      (more?'<details><summary>참고 강의</summary>'+more+'</details>':'');
    panel.querySelector('header button').onclick=()=>panel.close();
    mountRealLecture(panel,lectureCollectionFor(v.slug,n));
    panel.showModal();
  }
  app.addEventListener('click',open);
  return ()=>{app.removeEventListener('click',open);close();panel.remove();dispose?.()};
}
