// The assessment and both question banks share one set of print options.
export const layouts = ['book','simple','exam'];
export const covers = ['shape','green','poster'];
export function paperStyle(o={}) {
  return {
    design:covers.includes(o.design)?o.design:'shape',
    layout:layouts.includes(o.layout)?o.layout:'exam',
    subtitle:String(o.subtitle??'').slice(0,54),
    publisher:String(o.publisher??'지필드 영재교육').slice(0,25),
    perPage:[2,4,6].includes(+o.perPage)?+o.perPage:4,
    practicePerPage:[2,4,6].includes(+o.practicePerPage)?+o.practicePerPage:0,
    numbering:o.numbering!==false,
  };
}
function node(tag,cls,label){
  const e=document.createElement(tag);
  e.className=cls;
  if(label!=null)e.textContent=label;
  return e;
}
export function paperFields(initial,groups=[],kind){
  const root=node('div','paper-fields');
  const scope=node('fieldset','pf-scope');
  const ranges=groups.map(([id,name,n])=>{
    const label=node('label',''),box=node('input','');
    box.type='checkbox';box.value=id;box.checked=true;
    label.append(box,node('span','',name),node('small','',n));
    scope.append(label);return box;
  });
  if(groups.length){
    scope.prepend(node('legend','','범위'));
    root.append(scope);
  }
  function picker(legend,name,options){
    const box=node('fieldset','pf-tiles');
    box.append(node('legend','',legend));
    options.forEach(([v,title,note])=>{
      const label=node('label','pf-'+v),input=node('input','');
      input.type='radio';input.name=name;input.value=v;
      label.append(input,node('i',''),node('b','',title),node('small','',note));
      box.append(label);
    });
    root.append(box);
  }
  picker('교재 양식','layout',[['book','교재형','옆 필기 칸'],['simple','초록 단순형','번호와 풀이 줄'],['exam','시험지형','흑백 · 이름 칸']]);
  picker('표지','design',[['shape','도형','흰 바탕'],['green','딥 그린','금색 선'],['poster','포스터','기하 도형'],['none','표지 없음','문제부터']]);
  const inputs={};
  for(const [key,label,max] of [['subtitle','부제',54],['publisher','발행처',25]]){
    const row=node('label','pf-input',label),input=inputs[key]=node('input','');
    input.type='text';input.maxLength=max;row.append(input);root.append(row);
  }
  const row=node('div','pf-row'),size=node('select',''),number=node('input','');
  size.setAttribute('aria-label','한 쪽에');
  for(const n of [2,4,6])size.add(new Option((n===2?'1단':'2단')+' · '+n+'문제',n));
  number.type='checkbox';
  const label=node('label','','쪽 번호');label.prepend(number);
  const sections={fields:['개념·대표·예제','확인·심화·경시'],olympiad:['핵심·유제','특강탐구'],test:['기본','응용·심화']}[kind];
  const practice=node('select','');
  row.append('한 쪽에',label);
  if(sections){
    const pair=node('div','pf-density');
    practice.add(new Option('같이 적용',0));
    for(const option of size.options)practice.add(option.cloneNode(true));
    [size,practice].forEach((control,i)=>{
      const field=node('label','',sections[i]);
      control.setAttribute('aria-label',sections[i]+' 한 쪽에');
      field.append(control);pair.append(field);
    });
    row.append(pair);
  }else row.insertBefore(size,label);

  root.append(row,node('small','pf-note','긴 지문과 큰 그림은 한 쪽에 들어가는 문제 수를 줄여 인쇄합니다.'));
  function reset(value){
    const o=paperStyle(value);
    root.querySelector('[value="'+o.layout+'"]').checked=true;
    root.querySelector('[value="'+(value.cover===false?'none':o.design)+'"]').checked=true;
    size.value=o.perPage;practice.value=o.practicePerPage;number.checked=o.numbering;
    for(const key in inputs)inputs[key].value=o[key];
    for(const box of ranges)box.checked=!value.range?.length||value.range.includes(box.value);
  }
  function read(){
    const chosen=name=>root.querySelector('input[name="'+name+'"]:checked').value;
    const design=chosen('design'),range=ranges.filter(e=>e.checked).map(e=>e.value);
    return {...paperStyle({design,layout:chosen('layout'),perPage:+size.value,practicePerPage:+practice.value||0,numbering:number.checked,
      subtitle:inputs.subtitle.value.trim(),publisher:inputs.publisher.value.trim()}),cover:design!=='none',range};
  }
  reset(initial);
  return {root,read,reset};
}
export function coverContent(page,o,caption,count){
  const style=paperStyle(o);
  page.classList.add('pf-cover','pf-'+style.design);
  const panel=node('div','pf-panel');
  const art=node('div','pf-art');
  art.setAttribute('aria-hidden','true');
  art.append(node('i',''),node('i',''),node('i',''));
  const title=node('h1','',o.title);
  if(o.title.length>18)title.className='pf-long';
  panel.append(node('div','pf-top',caption),title,node('div','pf-sub',style.subtitle),art);
  const meta=node('div','pf-meta');
  meta.append(node('b','','이름'),node('span','person',o.name),node('b','','날짜'),node('span',''));
  panel.append(meta,node('div','pf-foot',style.publisher+'　 ·　'+count+'문항'+(o.minutes?'　/　'+o.minutes+'분':'')));
  page.append(panel);
  return page;
}
