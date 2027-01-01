import {prepareUnitPaper} from './unit-paper.js?v=7';
import {paperFields,coverContent,paperStyle} from '../paper-style.js?v=7';
import {startMembership} from '../member-entry.js?v=guest1';
await startMembership();
import {reportContact,addTestContact} from '../report-contact.js';
addTestContact();
import { area, idsFor, reviewSet } from './plan.js?v=sets1';
import { sets, band, bands, measure, tip } from './sets.js';
import { sanitizeVisualMarkup } from '../visual.js?v=fb463';
const byId = (id) => document.getElementById(id);
const out = byId('out'),
  book = byId('book'),
  student = byId('student'),
  cover = byId('cover');
const pad = (i) => String(i).padStart(2, '0');
const esc = (t) =>
  String(t ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
const course = '3% 올림피아드 1과정';
const records = new Map(),
  cache = new Map();
let units,
  docs,
  marks,
  mode,
  copies,
  revision = 0;
const unitSet = () => sets[book.value]?.kind === '단원별';
const part = () => Math.floor(Number(book.value.slice(1))/6)+1;
let style={...paperStyle({perPage:4}),cover:true},customTitle='';
let sourceDocs;

const unitName = (r) => r.chapter + '단원 ' + r.unit;
const title = () =>
  (unitSet() ? '단원평가 제'+part()+'회' : sets[book.value]?.name) ||
  (book.value === 'all' ? '성취도 점검' : book.value === 'pre' ? '사전 진단' : book.value + '단원 평가');
const subtitle = () =>
  sets[book.value]
    ? unitSet() ? sets[book.value].name : sets[book.value].chapters.join('·') + '단원'
    : book.value === 'all'
      ? '전 단원 핵심문제'
      : book.value === 'pre'
        ? '영역별 대표 유제'
        : docs[0].row.unit;
const names = () => out.querySelectorAll('.person').forEach((el) => (el.textContent = student.value.trim()));
import {lessonData as load} from '../private-data.js?v=guest1';
async function select() {
  const rev = ++revision,
    id = book.value;
  docs = null;
  out.innerHTML = '<p role="status">평가 문항을 불러오고 있어요.</p>';
  document.querySelectorAll('#bar button').forEach((b) => (b.disabled = true));
  try {
    const unit = units.find((u) => u.chapter === id);
    const ids = idsFor(id, unit ? (await load('unit/' + unit.id)).rows : []);
    const result = sets[id] ? await load('assessments/' + id) : [];
    if (sets[id] && result.length !== 30) throw Error(id);
    let index = 0;
    async function worker() {
      while (index < ids.length && rev === revision) {
        const i = index++,
          qid = ids[i];
        if (!cache.has(qid)) {
          const { row, modes, practice } = await load('q/' + qid);
          if (row.id !== qid || row.book !== course) throw Error(qid);
          const selected = { main: modes.main };
          for (const variant of practice.same) selected['same-' + variant.index] = modes['same-' + variant.index];
          cache.set(qid, { row, modes: selected, practice });
        }
        result[i] = cache.get(qid);
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    if (rev !== revision) return;
    sourceDocs = prepareUnitPaper(id,result);
    docs = sourceDocs;
    style = {...style,range:undefined,subtitle:'',cover:cover.checked};
    customTitle = '';
    if (!records.has(id)) records.set(id, new Set());
    marks = new Set(records.get(id));
    copies = 1;
    document.title = course + ' · ' + title();
    document.querySelectorAll('#bar button').forEach((b) => (b.disabled = false));
    const group = sets[id]?.kind;
    byId('forms').innerHTML = Object.entries(sets)
      .filter(([, v]) => v.kind === group)
      .map(
        ([k, v]) => '<button data-form="' + k + '" aria-pressed="' + (k === id) + '">' + esc((group==='단원별' ? (Math.floor(+k.slice(1)/6)+1)+'회 · ' : '')+v.name) + '</button>'
      )
      .join('');
    document
      .querySelectorAll('[data-group]')
      .forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          b.dataset.group === (group || (['pre', 'all'].includes(id) ? id : 'single'))
        )
      );
    updateScope();
    show('paper');
  } catch (e) {
    if (rev === revision) {
      out.innerHTML = '<p>문항을 불러오지 못했습니다. <button>다시 시도</button></p>';
      out.querySelector('button').onclick = select;
    }
  }
}
function updateScope(){
  byId('scope').textContent=sets[book.value]?docs.length+'문항　'+bands.map(name=>name+' '+docs.filter(d=>band(d.row)===name).length).join(' · '):'';
}
function printScope(){
  return unitSet() && docs.length!==sourceDocs.length
    ? [...new Set(docs.map(d=>d.row.chapter))].join('·')+'단원' : subtitle();
}
function math(value){
  return esc(value).replace(/(\d+|나)\/(\d+|가|\(가\+\d+\))/g,(_,n,d)=>
    '<span class="pf-frac"><span>'+n+'</span><span>'+d.replace(/[()]/g,'')+'</span></span>');
}
function front(label,total){
  const el=document.createElement('section');
  el.className='page front';
  return coverContent(el,{...style,title:label,name:student.value.trim(),subtitle:style.subtitle||printScope()},course,total).outerHTML;
}
function page(label, sub, content, no, cls = '') {
  return (
    '<section class="page ' +
    cls +
    '"><header class="graph"><strong>' +
    label +
    '</strong><span>' +
    sub +
    '</span></header><div class="sheet">' +
    content +
    '</div><footer><b>GMAP　·　' +
    course +
    '</b><span class="person"></span><strong>' +
    pad(no) +
    '</strong></footer></section>'
  );
}
function paper(retry, key) {
  const list = retry ? reviewSet(docs, marks, copies) : docs.map((d) => ({ row: d.row, ...d.modes.main }));
  const label = (retry ? '오답 유사문제' : (customTitle||title())) + (key ? ' 정답과 풀이' : '');
  let html = cover.checked ? front(label, list.length) : '',
    no = 0;
  const density=x=>unitSet()&&style.practicePerPage&&band(x.row)!=='기본'?style.practicePerPage:style.perPage;
  for (let i = 0; i < list.length;) {
    const first = i;
    let body = '';
    // Give long solutions and detailed answer drawings the full page.
    const large = (x) =>
      key && (x.key.solution.length + x.key.answer.length > 270 || (x.key.visual && x.key.solution.length > 150));
    let count = key ? (list.slice(i,i+2).some(large)?1:2) : density(list[i]);
    let limit=list.length;
    if(!key){
      for(let j=i+1;j<Math.min(i+count,list.length);j++){
        if(density(list[j])!==count){limit=j;break}
      }
    }
    // Protect work space when the requested density would crowd figures or long text.
    if(count===6&&list.slice(i,Math.min(i+count,limit)).some(x=>x.item.visual||x.item.prompt.length>105||x.item.prompt.includes('\n')))count=4;
    if(count===4&&list.slice(i,Math.min(i+count,limit)).some(x=>(x.item.visual&&[4,15,21,27,33].includes(+x.row.chapter))||x.item.prompt.length>155||
      (x.item.visual&&x.item.prompt.length>112)||x.item.prompt.split('\n').length>5))count=2;
    for (; i < Math.min(first + count, limit); i++) {
      const x = list[i],
        r = x.row;
      const ref =
        (retry ? x.source + '번 유사 · ' + x.round + '회 · ' : '') +
        (r.testItem ? r.chapter + '단원' : r.page + '쪽 · ' + r.number) +
        ' · ' +
        band(r);
      const visual = key ? x.key.visual : x.item.visual;
      body +=
        '<article class="task"><b>' +
        pad(i + 1) +
        '</b><div class="body"><h3>' +
        (key ? '<small class="ref">' + esc(ref) + '</small>' : '') +
        math(key ? r.types[0] : x.item.prompt) +
        '</h3>' +
        (visual ? '<div class="art'+(x.item.prompt.length>100||+r.chapter===34?' compact':'')+'" data-art="' + i + '"></div>' : '') +
        (key
          ? '<div class="answer">' + math(x.key.answer) + '</div><p>' + math(x.key.solution) + '</p>'
          : '<div class="lines"></div><div class="pf-answer">답</div>') +
        '</div></article>';
    }
    if(!key&&count===4&&i-first===2)count=2;
    html += page(
      esc(label) + '<small>'+esc([course,printScope()].join('　·　'))+'</small>',
      pad(first + 1) + (i > first + 1 ? ' – ' + pad(i) : '') + '번',
      body,
      ++no,
      'printed pf-'+style.layout+' rows-'+count+(key?' teacher':'')
    );
  }
  out.innerHTML = html;
  for(const page of out.querySelectorAll('.printed')){
    const foot=page.querySelector('footer');
    foot.querySelector('b').textContent=style.publisher;
    if(!style.numbering)foot.querySelector('strong').remove();
    if(!key&&style.layout==='exam')page.querySelector('header').insertAdjacentHTML('afterend',
      '<div class="pf-ident"><span>반</span><span>이름　<span class="person"></span></span><span>날짜</span></div>');
    if(!key&&style.layout==='book')page.querySelector('.sheet').insertAdjacentHTML('beforebegin','<aside>메모</aside>');
  }
  for (const el of out.querySelectorAll('[data-art]')) {
    const x = list[el.dataset.art];
    el.append(sanitizeVisualMarkup((key ? x.key : x.item).visual));
  }
}
function grade() {
  out.innerHTML =
    '<section class="grading"><h1>' +
    course +
    ' · ' +
    title() +
    '</h1><p>맞힌 답만 눌러 주세요. 선택하지 않은 번호는 오답으로 처리합니다.</p><h2>' +
    esc(printScope()) +
    '</h2><div class="buttons">' +
    docs
      .map(({ row, modes }, i) => {
        const answer = modes.main.key.answer;
        return (
          '<button class="choice" data-index="' +
          i +
          '" aria-pressed="' +
          marks.has(row.id) +
          '"><b>' +
          pad(i + 1) +
          '</b><span class="' +
          (answer.length > 19 ? 'long' : '') +
          '">' +
          esc(answer) +
          '</span><i>✓</i></button>'
        );
      })
      .join('') +
    '</div><footer class="gradefoot"><output></output><button id="result">진단 보기 →</button></footer></section>';
  tally();
}
function tally() {
  out.querySelector('output').textContent = '정답 ' + marks.size + ' / ' + docs.length + '문항';
}
function tools() {
  if (marks.size === docs.length) return '';
  return (
    '<div class="tools">' +
    (mode === 'report'
      ? '<div class="sizes" role="group" aria-label="오답 한 문제당 유사문제 수"><span>오답 한 문제당</span>' +
        [1, 2, 3]
          .map(
            (n) => '<button data-copies="' + n + '" aria-pressed="' + (copies === n) + '">' + n + '문제</button>'
          )
          .join('') +
        '</div><output>총 ' +
        (docs.length - marks.size) * copies +
        '문항</output>'
      : '<button id="return-report">← 진단지</button>') +
    '<button class="primary" id="remedy">유사문제만</button><button id="explain">유사 정답·풀이</button></div>'
  );
}
const rate = (n, total) => Number(((n * 100) / total).toFixed(1)) + '%';
function stats(label, groups) {
  return (
    '<h2>' +
    label +
    '별 성취도</h2><table class="metrics"><thead><tr><th>' +
    label +
    '</th><th>정답</th><th>정답률</th><th>오답 번호</th></tr></thead><tbody>' +
    groups
      .map((g) => {
        const pct = rate(g.n, g.total);
        return (
          '<tr><td>' +
          esc(g.name) +
          '</td><td>' +
          g.n +
          ' / ' +
          g.total +
          '</td><td><div class="meter"><div><i style="width:' +
          pct +
          '"></i></div>' +
          pct +
          '</div></td><td>' +
          (g.wrong.join(', ') || '—') +
          '</td></tr>'
        );
      })
      .join('') +
    '</tbody></table>'
  );
}
function coaching(rows, units, levels) {
  const byScore = (a, b) => a.n / a.total - b.n / b.total || b.wrong.length - a.wrong.length;
  const weak = units.filter((g) => g.wrong.length).sort(byScore);
  if (!weak.length)
    return '<h2>전 문항 정답</h2>이번 평가의 모든 문제를 맞혔습니다. 마지막 문제의 풀이를 말로 설명하고 다른 방법으로 검산해 보세요.';
  const strong = units.filter((g) => g.n > 0).sort((a, b) => b.n / b.total - a.n / a.total || b.n - a.n)[0];
  const first = levels.find((g) => g.wrong.length);
  const priority = weak.find((g) => g.wrong.some((i) => first.wrong.includes(i)));
  const num = priority.wrong.find((i) => first.wrong.includes(i));
  const r = rows[num - 1];
  const missedTypes = measure(rows, marks, (r) => r.chapter + '단원 · ' + r.types[0])
    .filter((g) => g.wrong.length > 1)
    .sort((a, b) => b.wrong.length - a.wrong.length);
  const repeat = missedTypes[0];
  const insight = repeat
    ? '<p><b>반복 오답</b>　' +
      esc(repeat.name) +
      '에서 ' +
      repeat.wrong.join('·') +
      '번을 틀렸습니다. 같은 단계에서 막혔는지 풀이를 나란히 놓고 비교하세요.</p>'
    : '';
  const good =
    strong && strong !== priority && strong.n / strong.total >= 0.75
      ? '<p><b>잘한 단원</b>　' +
        esc(strong.name) +
        '에서 ' +
        strong.total +
        '문항 중 ' +
        strong.n +
        '문항을 맞혔습니다.</p>'
      : '';
  const checks = {
    기본: '조건을 표시한 뒤 첫 식을 혼자 써 보세요.',
    응용: '조건을 하나씩 식이나 그림으로 옮기고, 각 수가 무엇을 뜻하는지 적어 보세요.',
    심화: '빠뜨린 경우가 없는지 살펴보고 구한 답을 원래 조건에 넣어 검산하세요.',
  };
  return (
    '<h2>학습 코멘트</h2>' +
    good +
    insight +
    '<p><b>먼저 볼 문제　' +
    num +
    '번 · ' +
    first.name +
    '</b>　' +
    esc(priority.name) +
    '에서 ' +
    priority.total +
    '문항 중 ' +
    priority.wrong.length +
    '문항을 틀렸습니다. ' +
    esc(r.types[0]) +
    ' 유형부터 다시 연습하세요.</p><p><b>풀이 점검</b>　' +
    esc(tip(r)) +
    '</p><p><b>다음 연습</b>　' +
    first.name +
    ' 오답 ' +
    first.wrong.length +
    '개부터 아래의 유사문제로 확인하세요. ' +
    checks[first.name] +
    '</p>'
  );
}
function report() {
  const rows = docs.map((d) => d.row);
  const subjects = measure(rows, marks, area).sort((a, b) => a.n / a.total - b.n / b.total),
    groups = measure(rows, marks, unitName).sort((a, b) => parseInt(a.name) - parseInt(b.name));
  const levels = measure(rows, marks, band).sort((a, b) => bands.indexOf(a.name) - bands.indexOf(b.name));
  const missed = rows.length - marks.size;
  const summary =
    '<h2>' +
    esc(printScope()) +
    '</h2><div class="summary"><section>성취도<strong>' +
    rate(marks.size, rows.length) +
    '</strong></section><section>맞힌 문제<strong>' +
    marks.size +
    ' / ' +
    rows.length +
    '</strong></section><section>다시 볼 문제<strong>' +
    missed +
    '문항</strong></section></div>' +
    stats('영역', subjects) +
    stats('난이도', levels) +
    '<div class="suggest">' +
    coaching(rows, groups, levels) +
    '</div>'+reportContact;
  let no = 1,
    html = tools() + page('종합 진단', title(), summary, no++, 'diagnostic');
  if (sets[book.value]) {
    const items = groups
      .map(
        (g) =>
          '<tr><td>' +
          esc(g.name) +
          '</td><td>' +
          g.n +
          ' / ' +
          g.total +
          '</td><td>' +
          rate(g.n, g.total) +
          '</td><td>' +
          (g.wrong.length ? g.wrong.join(', ') + '번 · ' + esc(rows[g.wrong[0] - 1].types[0]) : '모두 정답') +
          '</td></tr>'
      )
      .join('');
    html += page(
      '단원별 성취도',
      title(),
      '<h2>' +
        esc(printScope()) +
        '</h2><table class="byunit"><thead><tr><th>단원</th><th>정답</th><th>정답률</th><th>오답 번호 · 먼저 복습할 유형</th></tr></thead><tbody>' +
        items +
        '</tbody></table><p class="caution">이번 시험에 나온 문제만 집계했습니다. 적은 문항으로 평가한 단원은 단원 연습에서 한 번 더 확인하세요.</p>',
      no++,
      'diagnostic'
    );
  }
  for (let start = 0; start < rows.length; start += 15) {
    const chunk = rows.slice(start, start + 15);
    const body =
      '<h2>' +
      esc(title()) +
      '<small>번호를 누르면 정답과 풀이가 열립니다.</small></h2><table><thead><tr><th>번호</th><th>영역</th><th>단원</th><th>세부유형</th><th>난이도</th><th>정오답</th></tr></thead><tbody>' +
      chunk
        .map((r, j) => {
          const ok = marks.has(r.id),
            i = start + j;
          return (
            '<tr class="' +
            (ok ? 'right' : 'wrong') +
            '"><td><button class="inspect" data-detail="' +
            i +
            '">' +
            pad(i + 1) +
            '</button></td><td>' +
            area(r) +
            '</td><td>' +
            esc(unitName(r)) +
            '</td><td>' +
            esc(r.types[0]) +
            '</td><td>' +
            band(r) +
            '</td><td>' +
            (ok ? '정답' : '오답') +
            '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
    html += page(
      '세부유형 분석',
      pad(start + 1) + ' – ' + pad(start + chunk.length) + '번',
      body,
      no++,
      'diagnostic details'
    );
  }
  out.innerHTML = html;
  if (missed) appendPractice(no);
}
function appendPractice(no) {
  const drills = reviewSet(docs, marks, copies);
  let html = '',
    offset = 0;
  docs.forEach(({ row, modes }, i) => {
    if (marks.has(row.id)) return;
    const list = [modes.main, ...drills.slice(offset, offset + copies)];
    offset += copies;
    for (let j = 0; j < list.length; j += 2) {
      const body = list
        .slice(j, j + 2)
        .map(({ item }, k) => {
          const round = j + k;
          return (
            '<article class="task"><b>' +
            (round ? '유사<br>' + round : '오답<br>' + pad(i + 1)) +
            '</b><div class="body"><h3>' + math(item.prompt) +
            '</h3>' +
            (item.visual
              ? '<div class="art" data-practice="' +
                (round ? 'v' + (offset - copies + round - 1) : 'm' + i) +
                '"></div>'
              : '') +
            '<div class="lines"></div></div></article>'
          );
        })
        .join('');
      html += page(
        '오답 ' + (i + 1) + '번',
        j ? '유사문제 계속' : '다시 풀기',
        body,
        no++,
        'practice'
      );
    }
  });
  out.insertAdjacentHTML('beforeend', html);
  for (const el of out.querySelectorAll('[data-practice]')) {
    const code = el.dataset.practice,
      n = +code.slice(1);
    el.append(sanitizeVisualMarkup((code[0] === 'v' ? drills[n] : docs[n].modes.main).item.visual));
  }
}
function detail(i) {
  const dialog = byId('detail'),
    {
      row,
      modes: {
        main: { item, key },
      },
    } = docs[i];
  const target = dialog.querySelector('section');
  target.innerHTML =
    '<h2>' +
    (i + 1) +
    '번 · ' +
    esc(unitName(row)) +
    '</h2><h3>' +
    esc(item.prompt) +
    '</h3><div class="art"></div><div class="answer">' +
    esc(key.answer) +
    '</div><p>' +
    esc(key.solution) +
    '</p>';
  if (item.visual) target.querySelector('.art').append(sanitizeVisualMarkup(item.visual));
  if (key.visual) target.append(sanitizeVisualMarkup(key.visual));
  dialog.showModal();
  dialog.scrollTop = 0;
}
function show(next, returning = false) {
  if (!docs) return;
  if (
    next === 'report' &&
    !returning &&
    !marks.size &&
    !confirm('맞힌 문제를 선택하지 않았습니다. 전부 오답으로 진단할까요?')
  )
    next = 'mark';
  mode = next;
  for (const b of document.querySelectorAll('[data-mode]'))
    b.setAttribute('aria-pressed', b.dataset.mode === mode);
  byId('print').disabled = mode === 'mark';
  byId('print').textContent = mode === 'report' && marks.size < docs.length ? '진단지 + 오답·유사 인쇄' : '인쇄';
  byId('paper-setup').disabled=cover.disabled = ['mark', 'report'].includes(mode);
  if (mode === 'mark') grade();
  else if (mode === 'report') report();
  else {
    const retry = ['remedy', 'explain'].includes(mode);
    paper(retry, mode === 'key' || mode === 'explain');
    if (retry) out.insertAdjacentHTML('afterbegin', tools());
  }
  names();
  window.scrollTo(0, 0);
}
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => show(b.dataset.mode)));
out.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || !docs) return;
  if (b.dataset.detail !== undefined) detail(+b.dataset.detail);
  else if (b.dataset.index) {
    const id = docs[b.dataset.index].row.id;
    if (marks.has(id)) marks.delete(id);
    else marks.add(id);
    const saved=records.get(book.value);
    marks.has(id)?saved.add(id):saved.delete(id);
    b.setAttribute('aria-pressed', marks.has(id));
    tally();
  } else if (b.dataset.copies) {
    copies = Number(b.dataset.copies);
    report();
    names();
    out.querySelector('[data-copies="' + copies + '"]').focus();
  } else if (b.id === 'result') show('report');
  else if (b.id === 'return-report') show('report', true);
  else if (b.id === 'remedy' || b.id === 'explain') show(b.id);
};
byId('print').onclick = () => window.print();
student.oninput = names;
cover.onchange = () => { style.cover=cover.checked;show(mode,true); };
const dialog=byId('paper-dialog');
byId('paper-cancel').onclick=()=>dialog.close();
byId('paper-setup').onclick=()=>{
  const groups=unitSet()&&['paper','key'].includes(mode)
    ? sets[book.value].chapters.map(ch=>{
      const rows=sourceDocs.filter(d=>+d.row.chapter===ch);
      return [String(ch),unitName(rows[0].row),rows.length];
    }):[];
  const fields=paperFields(style,groups,unitSet()?'test':undefined);
  const name=byId('paper-title');
  name.value=customTitle||title();
  fields.root.querySelector('.pf-input input').placeholder=printScope();
  byId('paper-fields').replaceChildren(fields.root);
  const boxes=[...fields.root.querySelectorAll('.pf-scope input')];
  const apply=dialog.querySelector('.primary');
  fields.root.onchange=()=>{apply.disabled=boxes.length>0&&!boxes.some(b=>b.checked)};
  fields.root.onchange();
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const next=fields.read();
    if(groups.length){
      if(!next.range.length)return;
      const memory=records.get(book.value);
      for(const {row} of docs)marks.has(row.id)?memory.add(row.id):memory.delete(row.id);

      docs=sourceDocs.filter(d=>next.range.includes(String(d.row.chapter)));
      marks=new Set(docs.map(d=>d.row.id).filter(id=>memory.has(id)));

      updateScope();
    }else next.range=style.range;
    style=next;cover.checked=style.cover;
    customTitle=name.value.trim();
    dialog.close();show(mode,true);
  };
  dialog.showModal();
};
async function init() {
  try {
    ({ units } = await load('home'));
    for (const kind of ['영역별', '단원별']) {
      const opt = document.createElement('optgroup');
      opt.label = kind + ' 성취도 · 30문항';
      for (const [id, set] of Object.entries(sets))
        if (set.kind === kind) opt.append(new Option(kind + ' · ' + set.name, id));
      book.append(opt);
    }
    const opt = document.createElement('optgroup');
    opt.label = '한 단원 전체 연습';
    for (const u of units) opt.append(new Option(unitName(u) + ' · ' + u.play + '문항', u.chapter));
    book.append(opt);
    const id = new URLSearchParams(location.search).get('unit');
    if ([...book.options].some((o) => o.value === id)) book.value = id;
    for (const b of document.querySelectorAll('[data-group]'))
      b.onclick = () => {
        const target = b.dataset.group;
        if (b.getAttribute('aria-pressed') === 'true') return;
        book.value = { 영역별: 'a1', 단원별: 'u1', single: '1' }[target] || target;
        book.onchange();
      };
    byId('forms').onclick = (e) => {
      const k = e.target.closest('[data-form]')?.dataset.form;
      if (k && k !== book.value) {
        book.value = k;
        book.onchange();
      }
    };
    book.onchange = () => {
      history.replaceState(null, '', '?unit=' + book.value);
      select();
    };
    select();
  } catch {
    out.innerHTML = '<p>평가 목록을 불러오지 못했습니다. <a href="">다시 시도</a></p>';
  }
}
init();
