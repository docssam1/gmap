import { consultation } from './consultation.js?v=chat2';

export const reportContact = '<aside class="report-chat">' + consultation +
  '<img width="74" height="74" alt="독쌤 카카오톡 상담 QR 코드" src="../kakao-gfield.svg"></aside>';

export function addTestContact() {
  const slot = document.querySelector('.groups') || document.querySelector('#bar');
  slot.insertAdjacentHTML('beforeend', consultation);
}
