import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { area, reviewSet } from '../site/olympiad-test/plan.js';
import { groups, sets, measure, band, bands, tip } from '../site/olympiad-test/sets.js';
const chapters = groups.flatMap(([, ch]) => ch).sort((a, b) => a - b);
assert.deepEqual(
  chapters,
  Array.from({ length: 36 }, (_, i) => i + 1)
);
assert.equal(Object.keys(sets).length, 10);
const folder = new URL('../site/data/assessments/', import.meta.url);
if (existsSync(new URL('../home.json', folder))) {
  const used = new Set(),
    ids = new Set();
  for (const [id, set] of Object.entries(sets)) {
    const docs = JSON.parse(readFileSync(new URL(id + '.json', folder), 'utf8'));
    const rows = docs.map((d) => d.row);
    assert.equal(rows.length, 30);
    assert.deepEqual(
      [...new Set(rows.map((r) => +r.chapter))].sort((a, b) => a - b),
      set.chapters
    );
    const marks = new Set(rows.filter((_, i) => i % 3 !== 0).map((r) => r.id));
    const counts = measure(rows, marks, band);
    assert.deepEqual(
      counts.map((g) => g.total),
      [12, 12, 6]
    );
    assert.deepEqual(
      counts.map((g) => g.name),
      bands
    );
    assert.equal(
      counts.reduce((t, g) => t + g.n, 0),
      20
    );
    if (id.startsWith('a')) assert(rows.every((r) => area(r) === set.name));
    else
      for (const ch of set.chapters)
        assert.deepEqual(
          measure(
            rows.filter((r) => +r.chapter === ch),
            marks,
            band
          ).map((g) => g.total),
          [2, 2, 1]
        );
    for (const d of docs) {
      const r = d.row;
      assert(!ids.has(r.id));
      ids.add(r.id);
      assert(tip(r) && r.types[0]);
      for (const { item, key } of Object.values(d.modes)) {
        assert(item.prompt.trim() && key.answer.trim() && key.solution.trim());
        assert(!/Bonus Quiz|보너스|undefined|NaN/i.test(JSON.stringify({ item, key })));
        const tag = item.prompt.replace(/\s/g, '') + '|' + item.visual;
        assert(!used.has(tag));
        used.add(tag);
      }
    }
    for (const n of [1, 2, 3]) {
      const list = reviewSet(docs, marks, n);
      assert.equal(list.length, 10 * n);
      assert(
        list.every(
          (v, i) =>
            v.source === 1 + 3 * Math.floor(i / n) &&
            v.round === (i % n) + 1 &&
            band(rows[v.source - 1]) === band(v.row)
        )
      );
    }
    assert.equal(reviewSet(docs, new Set(rows.map((r) => r.id)), 3).length, 0);
  }
  assert.equal(used.size, 1200);
  console.log(
    '10 forms, 300 questions + 900 practice items, no exact repeats, grouping and partial marking passed.'
  );
}
