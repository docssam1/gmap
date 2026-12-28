// Six early Basic exercises predate volume-prefixed IDs.
const legacy = new Set([
  '56fa08cf544376ca12',
  '5e58ecf8ba24d433e9',
  'a1056da9a940f8a5bc',
  'ebfdd19f3298fa0d45',
  '2b2d343cf7b11ea444',
  '6da1bd168cf9be2d82',
]);
export const isBasic = (id) => legacy.has(id) || /^fb(?:1a|00|20|21|22)0[0-9a-f]{13}$/.test(id);
let pending;
export let fieldsById = new Map(),
  fieldsRows = [],
  fieldData,
  fieldPool;
export function loadBasic() {
  return (pending ??= Promise.all([import('./fields_lessons.js?v=real72'), import('./fields_bank.js?v=intro1')])
    .then(([book, bank]) => {
      ({ fieldsById, fieldsRows, fieldData } = book);
      ({ fieldPool } = bank);
    })
    .catch((e) => {
      pending = null;
      throw e;
    }));
}
