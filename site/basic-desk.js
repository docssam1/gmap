import {fieldsRows,volumes,concept} from './fields_lessons.js?v=real72';
import {unitLecturePanel,lectureCollectionFor,mountRealLecture} from './real-lecture.js?v=steps1';
import {videoLinks} from './fields_videos.js';
import {basicHome} from './basic-home.js';

export function deskNav(path,id){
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
    const last=fieldsRows.find(r=>r.id===sessionStorage.getItem('basicLastId'));
    if(!last)return;
    // Keep 교재 학습 pointing at the three-volume chooser. 이어 보기 resumes the last item.
    if(path==='fields'||path==='bank'){
      const link=document.createElement('a');
      link.className='desk-extra desk-resume';
      link.href='#q/'+last.id+'/solve';link.textContent='▶ 이어 보기';
      link.title=last.book+' '+last.page+'쪽 '+last.number;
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
