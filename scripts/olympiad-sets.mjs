// Rebuild the private Pages payload locally. Only reference positions and rules belong in Git.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { sets, bands } from '../site/olympiad-test/sets.js';
const data = new URL('../site/data/', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p + '.json', data), 'utf8'));
const units = read('home').units;
// 2 foundation, 2 application, 1 challenge per chapter. Columns 6+ are independent subject forms.
const selections = [
  '7 9 4 5 13 | 1 2',
  '7 1 9 15 5 | 4 8',
  '4 5 14 15 18 | 7 9 2 17',
  '1 5 11 7 8 | 3 9 12 14',
  '4 2 6 7 15 | 8 12 1 14 13',
  '7 2 1 16 15 | 3 11',
  '1 3 7 14 6 | 5 9',
  '2 7 8 6 16 | 9 3 5 10 15',
  '3 4 5 9 16 | 2 12',
  '5 6 2 13 1 | 9 10 3',
  '7 2 4 5 15 | 10 8 12',
  '7 9 5 2 4 | 3 1 10',
  '3 4 5 8 2 | 7 12',
  '1 2 5 3 4 | 7 6',
  '2 3 11 5 14 | 4 8 9 13 16',
  '1 9 2 11 13 | 4 7 12 8 14',
  '7 3 13 5 16 | 8 10 2 11 15',
  '3 2 5 11 15 | 7 6 13 16',
  '3 1 2 12 5 | 6 7',
  '7 10 1 5 3 | 6 9 11 8 12',
  '2 4 9 6 14 | 5 7 10 13',
  '6 4 15 3 9 | 12 2 1',
  '3 5 2 13 16 | 9 14',
  '3 8 5 7 16 | 1 2 12',
  '1 3 11 12 16 | 8 2',
  '12 5 2 7 14 | 1 10 8 11 15',
  '3 5 7 6 16 | 4 9 10 13',
  '3 7 2 10 13 | 4 9 15 8',
  '10 7 2 9 16 | 11 8 6 13',
  '3 4 11 16 13 | 8 2 12',
  '3 14 6 12 16 | 1 7',
  '4 7 3 5 9 | 10 12',
  '8 13 4 7 11 | 1 14 15 12',
  '13 6 1 3 2 | 14 7 8 15 9',
  '3 7 2 9 16 | 8 4 5',
  '3 6 12 14 2 | 4 8 9',
].map((s) => s.split(' | ').map((p) => p.split(' ').map(Number)));
const folder = new URL('assessments/', data);
mkdirSync(folder, { recursive: true });
const edits = JSON.parse(readFileSync(process.argv[2], 'utf8'));
// Apply editorial changes after sampling so the original variant cannot
// accidentally reappear among a student's three follow-up exercises.
const review = JSON.parse(readFileSync(join(dirname(process.argv[2]), 'olympiad-unit-review.json'), 'utf8'));
const pending = new Set(Object.keys(review));
// Apply the independent review after selecting the original pool. A change to
// either the drawing or its explanation needs a fresh review, even for a
// question whose wording hasn't changed.
const retries = JSON.parse(readFileSync(join(dirname(process.argv[2]), 'olympiad-retry-review.json'), 'utf8'));
const retryIds = new Set(Object.keys(retries));
assert.equal(retryIds.size, 180);
function applyRetryReview({ row, modes }) {
  assert(retryIds.delete(row.id), row.id);
  const edits = retries[row.id];
  assert.equal(edits.length, 3);
  edits.forEach((edit, i) => {
    const mode = modes['same-' + i];
    assert.equal(createHash('sha256').update(JSON.stringify(mode)).digest('hex'), edit.original, row.id + '/' + i);
    for (const field of ['prompt', 'visual']) if (field in edit) mode.item[field] = edit[field];
    for (const field of ['answer', 'solution']) if (field in edit) mode.key[field] = edit[field];
    if ('solpic' in edit) mode.key.visual = edit.solpic;
  });
}
const output = new Map();
function applyReview({ row, modes }) {
  const edit = review[row.id];
  if (!edit) return;
  const { item, key } = modes.main;
  assert.equal(createHash('sha256').update(item.prompt).digest('hex'), edit.original, row.id);
  if (edit.type) row.types[0] = edit.type;
  if (edit.prompt) item.prompt = edit.prompt;
  if (edit.answer) key.answer = edit.answer;
  if (edit.solution) key.solution = edit.solution;
  if (row.id === '09070320aef3e6b808') {
    for (const mode of Object.values(modes)) mode.item.prompt = item.prompt;
  }
  pending.delete(row.id);
}
const types = {
  1.4: '파손된 물건의 운반비와 배상금 비교하기',
  1.13: '계단에서 승패로 상대 위치 구하기',
  2.1: '홀수에서 같은 숫자가 쓰인 횟수 세기',
  2.4: '짝수에서 같은 숫자가 쓰인 횟수 세기',
  2.9: '범위 안 홀수의 자릿수별 횟수 세기',
  2.15: '특정 숫자를 바꾼 기호의 개수 세기',
  4.3: '정삼각형 안의 정사각형에서 각 구하기',
  5.2: '동전을 바꾼 뒤의 개수 구하기',
  5.14: '우표 금액의 순위로 개수 찾기',
  7.3: '구슬의 양을 두 배로 바꿔 컵 무게 구하기',
  7.7: '과일 개수를 맞춰 한 개 값 구하기',
  7.9: '묶음의 차로 빵과 우유의 값 구하기',
  8.8: '두 대각선을 모두 지나는 최단 경로 세기',
  8.5: '벌집에서 방향을 지키며 경로 세기',
  10.1: '두 줄로 연결한 성냥개비 수 구하기',
  10.3: '대분수를 고쳐 수열의 규칙 찾기',
  '10.10': '번갈아 놓는 돌의 색과 개수 찾기',
  10.13: '겹마다 늘어나는 두 색의 칸 수 비교하기',
  12.3: '반복한 곱의 일의 자리 구하기',
  13.7: '얻고 잃은 양을 거꾸로 계산하기',
  14.2: '쪽 번호의 자릿수로 마지막 쪽 찾기',
  14.4: '입력 시간과 숫자 사이의 간격 계산하기',
  14.6: '이어 쓴 수에서 특정 자리 찾기',
  15.2: '두 번 접어 생기는 각 구하기',
  15.3: '두 각의 이등분선으로 가운데 각 구하기',
  15.4: '두 각의 이등분선으로 가운데 각 구하기',
  15.8: '두 각의 이등분선으로 가운데 각 구하기',
  15.11: '각을 반으로 나누어 두 각의 합 구하기',
  15.16: '내각과 외각의 이등분선 이용하기',
  16.1: '마지막 수를 부르는 필승 전략',
  16.2: '마지막 돌을 피하는 전략',
  16.4: '정해진 합에 먼저 도달하기',
  16.7: '마지막 수를 부르는 필승 전략',
  16.8: '마지막 수를 피하는 필승 전략',
  16.11: '상대의 첫 수를 보고 이기는 수 찾기',
  16.12: '도착점에 먼저 닿는 이동 전략',
  16.13: '절반까지만 꺼내는 놀이의 필승 수',
  16.14: '절반까지만 꺼내는 놀이의 필승 수',
  17.2: '두 사람이 모두 밟지 않는 계단 세기',
  17.13: '두 신문의 구독 비율로 가구 수 구하기',
  18.5: '줄마다 색이 바뀌는 돌의 합 구하기',
  19.3: '초콜릿을 사탕으로 바꿔 가격 구하기',
  19.7: '과자와 사탕의 교환 관계 이용하기',
  19.12: '세 수의 관계를 한 수로 바꾸기',
  20.1: '겹친 모눈에서 직사각형 세기',
  20.3: '삼각 격자의 정삼각형 세기',
  20.5: '점판에서 정사각형의 크기 구별하기',
  20.11: '정사각형을 포함한 직사각형 세기',
  20.12: '색칠한 조각을 포함하는 삼각형 세기',
  '21.10': '평행한 종이 띠를 접어 생긴 각 구하기',
  22.2: '두 수의 합으로 연결된 원 채우기',
  24.2: '세로 곱셈의 가려진 숫자 찾기',
  24.5: '부분곱으로 전체 곱 복원하기',
  24.12: '부분곱으로 전체 곱 복원하기',
  24.16: '두 나눗셈의 몫으로 원래 수 찾기',
  25.1: '가격 차와 부족한 돈으로 인원 구하기',
  25.2: '두 배분 조건의 차로 전체 장수 구하기',
  25.8: '봉지 수의 차로 과자 수 구하기',
  25.11: '저축액 차이가 뒤집히는 시점 찾기',
  25.12: '줄어드는 길이가 같아지는 시점 찾기',
  25.16: '두 바구니의 배분 차이 비교하기',
  26.5: '중복을 허용한 수의 순서 찾기',
  26.7: '가장 큰 쪽과 작은 쪽부터 순위 찾기',
  26.8: '반복 카드로 만든 두 수의 차 구하기',
  26.14: '순위와 배수 조건으로 카드 찾기',
  28.3: '참·거짓으로 달리기 순위 추리하기',
  28.15: '조건에 맞는 층 찾기',
  29.16: '시침과 분침이 겹치는 시각의 합 구하기',
  34.1: '두 상자에서 마지막 구슬 피하기',
  34.2: '세 상자에서 마지막 구슬 피하기',
  34.3: '세 상자에서 첫 수 정하기',
  34.6: '일렬로 놓인 돌의 대칭 전략',
  34.7: '두 상자의 균형을 이용하는 님게임',
  34.8: '세 상자 님게임에서 승자 찾기',
  34.9: '세 상자 님게임에서 첫 수 찾기',
  34.13: '격자에서 이동 횟수의 홀짝 이용하기',
  34.14: '일렬로 놓인 돌의 대칭 전략',
  34.15: '정사각형 판에서 대칭 전략 세우기',
  35.3: '일정한 나이 차로 순서 찾기',
  35.9: '해마다 변하는 나이 합 비교하기',
  36.6: '겹친 두 막대의 길이 구하기',
  36.14: '한 용기에서 다른 용기로 옮긴 뒤의 비',
};
const taken = new Set();
function item(ch, n, band) {
  const r = read('unit/' + units[ch - 1].id).rows.filter((x) => x.play)[n - 1];
  const code = ch + '.' + n;
  const pool = read('variants/' + r.id).filter((v) => !v.tier || v.tier === 'same');
  const variants = [];
  const override = edits[code];
  for (const v of [override, ...pool].filter(Boolean)) {
    const { prompt, visual = '', answer, solution, solpic = '' } = v;
    if (!prompt || !answer || !solution || /Bonus Quiz|보너스/i.test(prompt)) continue;
    const tag = prompt.replace(/\s/g, '') + '|' + visual;
    if (taken.has(tag)) continue;
    taken.add(tag);
    variants.push({ item: { prompt, visual }, key: { answer, solution, visual: solpic } });
    if (variants.length === 4) break;
  }
  assert.equal(variants.length, 4, code);
  const [main, ...rest] = variants;
  const type = override?.type || types[code] || r.types[0].replace(/ · .*$/, '');
  const row = { id: r.id, chapter: r.chapter, unit: r.unit, band, types: [type], testItem: true };
  return {
    row,
    modes: { main, ...Object.fromEntries(rest.map((v, i) => ['same-' + i, v])) },
    practice: { same: rest.map((v, index) => ({ index })) },
  };
}
for (const [id, { chapters }] of Object.entries(sets)) {
  const thematic = id.startsWith('a');
  const slots = chapters.flatMap((ch) =>
    selections[ch - 1][+thematic].map((n, i, a) => ({
      ch,
      n,
      i,
      pos: i / a.length,
      level: +read('unit/' + units[ch - 1].id).rows.filter((x) => x.play)[n - 1].level,
    }))
  );
  assert.equal(slots.length, 30, id);
  slots.sort((a, b) =>
    thematic ? a.pos + 0.12 * a.level - (b.pos + 0.12 * b.level) || a.ch - b.ch : a.i - b.i || a.ch - b.ch
  );
  const docs = slots.map(({ ch, n }, i) => item(ch, n, bands[i < 12 ? 0 : i < 24 ? 1 : 2]));
  if (!thematic) {
    docs.forEach(applyReview);
    docs.forEach(applyRetryReview);
  }
  if (thematic && process.argv.includes('--units-only')) continue;
  output.set(new URL(id + '.json', folder), JSON.stringify(docs));
  console.log(id, slots.map(({ ch, n }) => ch + '.' + n).join(' '));
}
assert.equal(retryIds.size, 0);
assert.equal(pending.size, 0, 'Unmatched corrections: ' + [...pending].join(', '));
for (const [url, content] of output) {
  if (process.argv.includes('--check')) {
    assert(JSON.stringify(JSON.parse(readFileSync(url, 'utf8'))) === content, url.href);
  } else writeFileSync(url, content);
}
