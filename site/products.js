export const products = Object.freeze({olympiad:'3% 올림피아드 1과정',fields:'필즈 베이직'});
export const isOpen = id => Object.hasOwn(products,id);
export const unavailable = '승인되지 않은 상품입니다';
export function isClosedRoute(hash) {
  const [page,course] = hash.slice(1).split('/');
  if (['bank','variants','paper'].includes(page)) return !!course && course !== 'search' && !isOpen(course);
  return page === 'olympiad' ? course !== '1' :
    /^(fields-|1031|pre1031)/.test(page) ||
    (page === 'fields' && !!course && !['upper','middle','lower','test','practice-test'].includes(course));
}
