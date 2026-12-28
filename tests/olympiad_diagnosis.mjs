import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { area, idsFor, reviewSet } from '../site/olympiad-test/plan.js';
import { isBasic } from '../site/basic-loader.js';
const pre = idsFor('pre'),
  check = idsFor('all');
assert.equal(pre.length, 25);
assert.equal(check.length, 36);
assert.equal(new Set([...pre, ...check]).size, 61);
const url = (path) => new URL('../site/data/' + path + '.json', import.meta.url);
const read = (path) => JSON.parse(readFileSync(url(path), 'utf8'));
if (!existsSync(url('home'))) {
  console.log('Verified disjoint assessment IDs. Local lesson data unavailable.');
} else {
  const { units } = read('home');
  const { fieldsRows } = await import('../site/fields_lessons.js?v=real72');
  assert.equal(fieldsRows.filter((r) => isBasic(r.id)).length, 463);
  const all = units.flatMap((u) => {
    const ids = idsFor(u.chapter, read('unit/' + u.id).rows);
    assert.equal(ids.length, u.play);
    assert(ids.includes(check[+u.chapter - 1]));
    return ids.map((id) => read('q/' + id));
  });
  assert.equal(all.length, 579);
  assert.equal(new Set(all.map((d) => d.row.id)).size, 579);
  for (const list of [pre, check]) {
    const rows = all.filter((d) => list.includes(d.row.id)).map((d) => d.row);
    assert.equal(new Set(rows.map((r) => r.chapter)).size, list.length);
    assert.equal(new Set(rows.map(area)).size, 6);
    assert(rows.every((r) => r.section === (list === pre ? '유제' : '핵심문제')));
  }
  for (const d of all) {
    assert(area(d.row) && d.row.types[0] && !isBasic(d.row.id));
    const variants = reviewSet([d], new Set(), 3);
    assert.equal(variants.length, 3);
    const items = [d.modes.main, ...variants];
    for (const v of items) assert(v.item.prompt && v.key.answer && v.key.solution);
    assert.equal(new Set(variants.map((x) => x.item.prompt + '|' + x.item.visual)).size, 3);
  }
  const correct = new Set(all.slice(1).map((d) => d.row.id));
  for (const copies of [1, 2, 3]) {
    const retry = reviewSet(all, correct, copies);
    assert.equal(retry.length, copies);
    assert(retry.every((x) => x.source === 1));
  }
  assert.equal(reviewSet(all, new Set(all.map((d) => d.row.id)), 3).length, 0);
  console.log(
    '36 chapters, 579 originals, 1737 same-level practice items, 25+36 disjoint assessment items passed'
  );
}
