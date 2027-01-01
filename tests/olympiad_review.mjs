import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { prepareUnitPaper } from '../site/olympiad-test/unit-paper.js';

// Track the six reviewed editions without checking the book content into Git.
const revisions = {
  u1: 'da9c22767a200c66ded99de7bb2ef90dd913ab0a70ab78556171edbfc9e8a199',
  u7: '2ca1cc1e3a23bf39ed784089f6d708e2bd3141016d34d77f818f385669dfe606',
  u13: '75cad29f28bf4a731b608a81a08860d9e2df3d8bba98bf295ff37389fea78501',
  u19: '297b0552b42cface80c3d2d14e0b139e6324a38f3a52e84c00decc13f0704077',
  u25: '00912e4bc26b8043116ca84a8187f7f89d970390036268ef3305a66b9335625a',
  u31: 'c7bb417dc8cfb25990cef7535804f89cd4dce1d1a45882143831d0c5c35a63b0',
};
const folder = new URL('../site/data/assessments/', import.meta.url);
if (existsSync(new URL('../home.json', folder))) {
  for (const [id, hash] of Object.entries(revisions)) {
    const raw = JSON.parse(readFileSync(new URL(id + '.json', folder)));
    const content = raw.map(({row, modes}) => [row, modes.main]);
    assert.equal(createHash('sha256').update(JSON.stringify(content)).digest('hex'), hash, id);
    const paper = prepareUnitPaper(id, raw);
    assert.equal(paper.length, 30);
    for (const [i, doc] of paper.entries()) {
      for (const { item, key } of Object.values(doc.modes)) {
        const svg = item.visual;
        if (id === 'u1' && i === 15) {
          assert(!svg.includes('#b54716'));
          assert(key.visual.includes('#b54716'));
        }
        if (id === 'u7' && i === 21) {
          assert.match(svg, /<circle /);
          assert.match(svg, /l12,-12/);
        }
        if (id === 'u19' && i === 3) {
          const labels = [...svg.matchAll(/<text [^>]+>([^<]+)<\/text>/g)].map(m => m[1]);
          assert.equal(labels.length, 18);
          for (const k of [0,6,12]) {
            const sum = labels.slice(k,k+3).reduce((n,v) => n + Number(v),0);
            assert.equal(sum, Number(k === 12 ? key.answer : labels[k+4]));
          }
        }
        if (id === 'u31' && i === 20) {
          assert.match(svg, / Z" stroke="#191919"/);
          const given = Number(svg.match(/>(\d+)°</)[1]);
          assert.equal(given + parseInt(key.answer), 360);
        }
      }
    }
  }
  // Independent exhaustive game tree, last move loses.
  const cache = new Map();
  function wins(piles) {
    const state = [...piles].sort((a,b)=>a-b).join(',');
    if (cache.has(state)) return cache.get(state);
    const result = piles.every(n => !n) || piles.some((n,i) => {
      for (let left=0; left<n; left++) {
        const next = [...piles];
        next[i] = left;
        if (!wins(next)) return true;
      }
      return false;
    });
    cache.set(state, result);
    return result;
  }
  assert(wins([1,12,16]));
  for (const p of [[1,12,13],[1,10,11],[18,18]]) assert(!wins(p));
  console.log('Reviewed unit papers, example rules, geometry layers and endgames passed.');
}
