import { area, idsFor, reviewSet } from './plan.js';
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
const unitName = (r) => r.chapter + '단원 ' + r.unit;
const title = () =>
  book.value === 'all' ? '성취도 점검' : book.value === 'pre' ? '사전 진단' : book.value + '단원 평가';
const subtitle = () =>
  book.value === 'all' ? '전 단원 핵심문제' : book.value === 'pre' ? '영역별 대표 유제' : docs[0].row.unit;
const names = () => out.querySelectorAll('.person').forEach((el) => (el.textContent = student.value.trim()));
async function load(path) {
  const r = await fetch('../data/' + path + '.json?v=gmap-graded-2');
  if (!r.ok) throw Error(path);
  return r.json();
}
async function select() {
  const rev = ++revision,
    id = book.value;
  docs = null;
  out.innerHTML = '<p role="status">평가 문항을 불러오고 있어요.</p>';
  document.querySelectorAll('#bar button').forEach((b) => (b.disabled = true));
  try {
    const unit = units.find((u) => u.chapter === id);
    const ids = idsFor(id, unit ? (await load('unit/' + unit.id)).rows : []);
    const result = [];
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
    docs = result;
    if (!records.has(id)) records.set(id, new Set());
    marks = records.get(id);
    copies = 1;
    document.title = course + ' · ' + title();
    document.querySelectorAll('#bar button').forEach((b) => (b.disabled = false));
    show('paper');
  } catch (e) {
    if (rev === revision) {
      out.innerHTML = '<p>문항을 불러오지 못했습니다. <button>다시 시도</button></p>';
      out.querySelector('button').onclick = select;
    }
  }
}
function front(label, total) {
  return (
    '<section class="page front"><div class="graph"><div class="panel"><div class="cap">지필드 영재교육　·　사고력 수학</div><div class="cent"><div class="emblem">G</div><b>' +
    course +
    '</b><h1>' +
    label +
    '</h1><b>' +
    esc(subtitle()) +
    '</b></div><div class="count"><b>' +
    title() +
    '</b><span>' +
    total +
    '문항</span></div><div class="personal"><b>이름</b><span class="person"></span><b>날짜</b><span></span></div><div class="notes">' +
    (mode === 'key' || mode === 'explain'
      ? '풀이 방법이 달라도 문제의 조건을 모두 만족하면 정답으로 표시하세요.'
      : '무엇을 구해야 하는지 먼저 읽어 보세요. 빈 곳에 풀이를 쓰고 답과 단위를 확인하세요.') +
    '</div><div class="brand">G FIELD　·　GMAP</div></div></div></section>'
  );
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
  const label = (retry ? '오답 유사문제' : title()) + (key ? ' 정답과 풀이' : '');
  let html = cover.checked ? front(label, list.length) : '',
    no = 0;
  for (let i = 0; i < list.length;) {
    const first = i;
    let body = '';
    // Give long solutions and detailed answer drawings the full page.
    const large = (x) =>
      key && (x.key.solution.length + x.key.answer.length > 270 || (x.key.visual && x.key.solution.length > 150));
    const count = large(list[i]) || (list[i + 1] && large(list[i + 1])) ? 1 : 2;
    for (; i < Math.min(first + count, list.length); i++) {
      const x = list[i],
        r = x.row;
      const ref = retry ? x.source + '번 유사 · ' + x.round + '회' : r.page + '쪽 · ' + r.number;
      const visual = key ? x.key.visual : x.item.visual;
      body +=
        '<article class="task"><b>' +
        pad(i + 1) +
        '</b><div class="body"><h3>' +
        (key || retry ? '<small class="ref">' + esc(ref) + '</small>' : '') +
        esc(key ? r.types[0] : x.item.prompt) +
        '</h3>' +
        (visual ? '<div class="art" data-art="' + i + '"></div>' : '') +
        (key
          ? '<div class="answer">' + esc(x.key.answer) + '</div><p>' + esc(x.key.solution) + '</p>'
          : '<div class="lines"></div>') +
        '</div></article>';
    }
    html += page(
      label,
      pad(first + 1) + (i > first + 1 ? ' – ' + pad(i) : '') + '번',
      body,
      ++no,
      key ? 'teacher' : ''
    );
  }
  out.innerHTML = html;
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
    esc(subtitle()) +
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
    '<button class="primary" id="remedy">유사문제</button><button id="explain">정답·풀이</button></div>'
  );
}
const rate = (n, total) => Number(((n * 100) / total).toFixed(1)) + '%';
function report() {
  const groups = new Map(),
    miss = [];
  for (const { row } of docs) {
    const group = area(row);
    if (!groups.has(group)) groups.set(group, { total: 0, n: 0 });
    const g = groups.get(group);
    g.total++;
    if (marks.has(row.id)) g.n++;
    else miss.push(row);
  }
  const order = [...groups].sort((a, b) => a[1].n / a[1].total - b[1].n / b[1].total);
  const summary =
    '<h2>' +
    esc(subtitle()) +
    '</h2><div class="summary"><section>성취도<strong>' +
    rate(marks.size, docs.length) +
    '</strong></section><section>맞힌 문제<strong>' +
    marks.size +
    ' / ' +
    docs.length +
    '</strong></section><section>다시 볼 문제<strong>' +
    miss.length +
    '문항</strong></section></div><h2>영역별 성취도</h2><table><thead><tr><th>영역</th><th>정답</th><th>정답률</th><th>오답 번호</th></tr></thead><tbody>' +
    order
      .map(([name, g]) => {
        const pct = rate(g.n, g.total);
        const wrong = docs.flatMap(({ row }, i) => (area(row) === name && !marks.has(row.id) ? [i + 1] : []));
        return (
          '<tr><td>' +
          name +
          '</td><td>' +
          g.n +
          ' / ' +
          g.total +
          '</td><td><div class="meter"><div><i style="width:' +
          pct +
          '"></i></div>' +
          pct +
          '</div></td><td>' +
          (wrong.join(', ') || '—') +
          '</td></tr>'
        );
      })
      .join('') +
    '</tbody></table><div class="suggest"><h2>' +
    (miss.length ? '먼저 복습할 유형' : '모두 맞혔어요') +
    '</h2>' +
    (miss.length
      ? [
          ...new Map(
            order.flatMap(([name]) => miss.filter((row) => area(row) === name).map((row) => [row.types[0], row]))
          ).values(),
        ]
          .slice(0, 3)
          .map(
            (row) =>
              '<p><b>' + esc(unitName(row)) + '</b> · ' + esc(row.coursePath?.skill || row.types[0]) + '</p>'
          )
          .join('')
      : '풀이 방법을 말로 설명하고 다른 방법으로도 풀어 보세요.') +
    '</div><p class="caution">이 결과는 이번 시험에 포함된 문항 기준입니다. 문항 수가 적은 영역은 단원별 평가로 다시 확인하세요.</p>';
  let html = tools() + page(title() + ' 진단지', '영역별 결과', summary, 1, 'diagnostic');
  for (let start = 0; start < docs.length; start += 15) {
    const rows = docs.slice(start, start + 15);
    const body =
      '<h2>번호별 진단 <small>번호를 누르면 풀이가 열립니다.</small></h2><table><thead><tr><th>번호</th><th>영역</th><th>단원</th><th>유형</th><th>정오답</th></tr></thead><tbody>' +
      rows
        .map(({ row }, j) => {
          const ok = marks.has(row.id);
          return (
            '<tr class="' +
            (ok ? 'right' : 'wrong') +
            '"><td><a target="_blank" rel="noopener" href="../#q/' +
            row.id +
            '/solve">' +
            pad(start + j + 1) +
            '</a></td><td>' +
            area(row) +
            '</td><td>' +
            esc(unitName(row)) +
            '</td><td>' +
            esc(row.types[0]) +
            '</td><td>' +
            (ok ? '정답' : '오답') +
            '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
    html += page(
      title() + ' 진단지',
      pad(start + 1) + ' – ' + pad(start + rows.length) + '번',
      body,
      2 + start / 15,
      'diagnostic details'
    );
  }
  out.innerHTML = html;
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
  cover.disabled = ['mark', 'report'].includes(mode);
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
  if (b.dataset.index) {
    const id = docs[b.dataset.index].row.id;
    if (marks.has(id)) marks.delete(id);
    else marks.add(id);
    b.setAttribute('aria-pressed', marks.has(id));
    tally();
  } else if (b.dataset.copies) {
    copies = Number(b.dataset.copies);
    out.querySelector('.tools').outerHTML = tools();
    out.querySelector('[data-copies="' + copies + '"]').focus();
  } else if (b.id === 'result') show('report');
  else if (b.id === 'return-report') show('report', true);
  else if (b.id === 'remedy' || b.id === 'explain') show(b.id);
};
byId('print').onclick = () => window.print();
student.oninput = names;
cover.onchange = () => show(mode);
async function init() {
  try {
    ({ units } = await load('home'));
    for (const u of units) book.add(new Option(unitName(u) + ' · ' + u.play + '문항', u.chapter));
    const id = new URLSearchParams(location.search).get('unit');
    if ([...book.options].some((o) => o.value === id)) book.value = id;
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
