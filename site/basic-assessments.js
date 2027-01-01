// Fields Basic 사전·권별 테스트 화면: 계획별 시험지와 교사용 정답·풀이.
import {assessmentPlans,assessmentItems} from './basic-test-plan.js';
import {drawVisual} from './visual.js?v=fb463';
import {examViewer,sizeExamFigure} from './basic-exam.js?v=intro2';

const el=(tag,cls='',text='')=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text)n.textContent=text;
  return n;
};
const unit=v=>/^\d+$/.test(String(v))?v+'단원':String(v);

function review(q){
  const {row,concept}=q,box=el('div','ba-review');
  if(q.focus)box.append(el('p','',q.focus));
  if(q.tip)box.append(el('p','',q.tip));
  const links=el('p');
  const source=el('a','','복습  '+[row.book,[unit(row.chapter),row.unit].filter(Boolean).join(' '),row.page+'쪽',row.number].filter(Boolean).join(' · '));
  source.href='#q/'+row.id+'/solve';
  const map=el('a','','계통도');
  map.href='#learning-map/'+concept.id+'/'+row.id;
  links.append(source,map);
  box.append(links);
  return box;
}

function block(q,teacher){
  const b=el('section'),content=el('div','be-content');
  b.dataset.ref=String(q.row.id);
  content.append(el('p','',String(q.prompt)));
  const shape=teacher?q.solpic||q.visual:q.visual;
  if(shape){
    const figure=el('div','be-visual');
    drawVisual(figure,shape);
    sizeExamFigure(figure);
    content.append(figure);
  }
  b.append(content);
  if(teacher){
    const solution=el('div','worksheet-solution');
    solution.append(el('div','',String(q.solution||'')),review(q));
    b.append(el('div','worksheet-answer',String(q.answer)),solution);
  }
  return b;
}

export function mountAssessment(app,id){
  const plan=assessmentPlans.find(p=>p.id===id)||assessmentPlans[0];
  const items=assessmentItems(plan.id);
  const layer=el('section','be-work ba-test');
  const bar=el('nav','batch-actions'),out=el('div','be-output');
  const select=el('select','ba-select');
  select.setAttribute('aria-label','테스트 선택');
  for(const p of assessmentPlans){
    const o=el('option','',('연습용 '+p.label)+' · '+p.count+'문항');
    o.value=p.id;o.selected=p.id===plan.id;
    select.append(o);
  }
  const key=el('button','ba-key','정답과 풀이'),print=el('button','batch-main','인쇄');
  key.type=print.type='button';
  const volume=el('a','','권별 테스트 · 채점');
  volume.href='./pre1031/?book='+plan.id;
  bar.append(select,volume,key,print);
  layer.append(bar,out);
  app.replaceChildren(layer);

  document.title='GMAP · '+plan.title;
  const view=examViewer(out,bar,{title:plan.title,cover:false,round:1,name:'',minutes:'',assessment:true});
  let teacher=false;
  const draw=()=>{
    view.render(()=>items.map(q=>block(q,teacher)),teacher);
    key.textContent=teacher?'문제지 보기':'정답과 풀이';
    print.textContent=teacher?'풀이 인쇄':'문제지 인쇄';
  };
  select.onchange=()=>{location.hash='#fields/practice-test/'+select.value};
  key.onclick=()=>{teacher=!teacher;draw()};
  print.onclick=()=>window.print();
  draw();
  return ()=>{view.dispose();layer.remove()};
}
