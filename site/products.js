export const products = Object.freeze({olympiad:'3% 올림피아드 1과정',fields:'필즈 베이직'});
// 필즈 입문은 가입 과정 목록에는 넣지 않고, 교재만 열어 둔다.
export const isOpen = id => Object.hasOwn(products,id) || id==='fields-intro';
export const unavailable = '승인되지 않은 상품입니다';
export function isClosedRoute(hash) {
  const [page,course] = hash.slice(1).split('/');
  if (['bank','variants','paper'].includes(page)) return !!course && course !== 'search' && !isOpen(course);
  return page === 'olympiad' ? course !== '1' :
    /^(fields-(?!intro$)|1031|pre1031)/.test(page) ||
    (page === 'fields' && !!course && !['upper','middle','lower','test','practice-test'].includes(course));
}
// School grades use distinct codes so they cannot be read as ages.
export const stages=Object.freeze({5:'5세',6:'6세',7:'7세',101:'초1',102:'초2',103:'초3',104:'초4',105:'초5',106:'초6'});
