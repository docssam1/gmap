import {strict as assert} from 'node:assert';
import {isClosedRoute,products,isOpen,unavailable} from '../site/products.js';
assert.deepEqual(Object.values(products),['3% 올림피아드 1과정','필즈 베이직']);
assert.equal(unavailable,'승인되지 않은 상품입니다');
for(const p of ['1031','constructor','olympiad/2'])assert(!isOpen(p));
for(const h of ['#fields-advanced','#bank/1031','#olympiad/2','#1031','#fields/advanced'])assert(isClosedRoute(h),h);
for(const h of ['#home','#olympiad/1','#series/1031','#series/fields','#fields','#fields/middle','#fields/test/pre','#bank/fields','#bank/olympiad','#fields-intro','#fields-intro/upper','#bank/fields-intro','#variants/fields-intro','#paper/fields-intro','#variants/olympiad','#paper/search'])assert(!isClosedRoute(h),h);
console.log('GMAP product routing passed')
import {stages} from '../site/products.js';
assert.deepEqual(Object.values(stages),['5세','6세','7세','초1','초2','초3','초4','초5','초6']);
