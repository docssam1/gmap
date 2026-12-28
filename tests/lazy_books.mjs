import assert from 'node:assert/strict';
import { introIds, linkedIds } from '../site/intro-index.js';
import { volumes } from '../site/basic-landing.js';
import { fieldsRows, volumes as books } from '../site/fields_lessons.js';
import * as loader from '../site/intro-loader.js';
import { routesById } from '../site/intro_map.js';
import { introRows } from '../site/fields_intro.js';
import { fieldPool } from '../site/fields_bank.js';
assert.deepEqual(
  volumes,
  books.map(({ slug, label, areas, art }) => ({
    slug,
    label,
    areas,
    art,
    count: fieldsRows.filter((x) => x.volume === slug).length,
  }))
);
assert.deepEqual(introIds, new Set(introRows.map((r) => r.id)));
assert.deepEqual(linkedIds, new Set([...routesById.keys()].filter((id) => !introIds.has(id))));
assert.equal(loader.introRows.length, 0);
assert.equal(loader.loadIntro(), loader.loadIntro());
await loader.loadIntro();
assert.equal(loader.introRows, introRows);
assert.ok(fieldPool(introRows[0]).length);
