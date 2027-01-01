import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { prepareUnitPaper } from '../site/olympiad-test/unit-paper.js';
import { reviewSet } from '../site/olympiad-test/plan.js';

// Fingerprint the delivered exercises, including their solution drawings.
// The actual materials and correction ledger stay in the private content bundle.
const reviewed = {
  "u1": "ecaf8986354a34f2702a820ca97a2dd3e397514be027dfd16dc2764a99644daf",
  "u7": "8cac27d341ba76d44e8bf652338014b3282a06a91cbb3f0cae2a60aa20702f01",
  "u13": "4fe7429eae98dea9525bac5cf22c73cc8c9a8bfdc5ce99b5440a13549f28313a",
  "u19": "b36026b0e1b8fd0868012186d2c2cf82bc2f8b5003f6f5f33086a4d842785fa2",
  "u25": "df23fd9e9c204d6a53b1ba6bb14d9e0f8286d3b808b6df1560bb77b75d324f8c",
  "u31": "73f6eeb91e0f5ffba3bf6d74ecbac7bfc94519fde59d4f8bd736df6788c7c76a"
};
const dir = new URL('../site/data/assessments/', import.meta.url);
if (existsSync(new URL('../home.json', dir))) {
  const seen = new Set();
  for (const [id, hash] of Object.entries(reviewed)) {
    const docs = prepareUnitPaper(id, JSON.parse(readFileSync(new URL(id + '.json', dir))));
    const all = reviewSet(docs, new Set(), 3);
    assert.equal(all.length, 90);
    assert.equal(createHash('sha256').update(JSON.stringify(all)).digest('hex'), hash, id);
    for (const [index, { source, round, item, key, row }] of all.entries()) {
      assert.equal(source, 1 + Math.floor(index / 3));
      assert.equal(round, 1 + index % 3);
      assert.deepEqual(row, docs[source - 1].row);
      const tag = item.prompt.replace(/\s/g, '') + '|' + item.visual;
      assert(!seen.has(tag));
      seen.add(tag);
      if (docs[source - 1].modes.main.item.visual) assert(item.visual.startsWith('<svg'));
      if (id === 'u7' && source === 16) {
        const [a,b,c,d] = item.prompt.match(/\d+/g).map(Number);
        const k = parseInt(key.answer) - 1;
        const diff = n => a - b + n * ((c - a) - (d - b));
        assert(diff(k - 1) <= 0 && diff(k) > 0);
        assert(c > a && d > b);
      }
      if (id === 'u13' && source === 3) {
        assert.equal(parseInt(key.answer), 2 * parseInt(item.prompt.match(/\d+/)[0]));
        assert(!item.visual.includes('<polyline'));
        assert.equal(key.visual.match(/<polyline/g).length, 5);
      }
      if (id === 'u25' && source === 4) assert(!item.prompt.includes('E: 나는'));
      if (id === 'u31' && [22,28].includes(source)) {
        const [one,even,last] = item.prompt.match(/\d+/g).map(Number);
        assert.equal(one, 1);
        assert.equal(even % 2, 0);
        const removed = source === 22 ? Number(key.answer.match(/\d+/)[0]) : 0;
        assert.equal(last - removed, even + 1);
        assert(key.solution.includes('두 큰 상자의 수가 같아지면'));
      }
    }
    for (const [index, d] of docs.entries()) {
      if (!['2debd2c35877884996','55e474b6f1a0033236','d9be981c6e4a424e6a'].includes(d.row.id)) continue;
      assert.equal(new Set(Object.values(d.modes).map(m => m.key.answer)).size, 4, id + '/' + index);
    }
  }
  assert.equal(seen.size, 540);
  console.log('540 reviewed practice questions and explanations passed.');
}
