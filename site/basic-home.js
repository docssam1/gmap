/* GMAP 필즈 베이직 홈 – ES module. 전역 이름·인라인 이벤트 없음. */
import {volumes, fieldsRows, fieldData} from './fields_lessons.js?v=real72';
import {cover} from './covers.js';

const VIDEO = 'fields-basic.mp4?v=spot2';
const LAST_KEY = 'basicLastId';
const ROW_FALLBACK = 44;

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const ICON = {
  right: svg('<path d="M9 6l6 6-6 6"/>'),
  left: svg('<path d="M15 6l-6 6 6 6"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5z"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const rowHref = (id) => `#q/${encodeURIComponent(id)}/solve`;
const unitHref = (slug, n) => `#fields/${slug}/${n}`;

function readLastId() {
  try { return sessionStorage.getItem(LAST_KEY) || ''; } catch { return ''; }
}

export function basicHome(host, volume, unit) {
  const vol = volumes.find((v) => v.slug === volume) || volumes.find((v) => v.slug === 'upper') || volumes[0];
  const ch = Math.min(Math.max(parseInt(unit, 10) || 1, 1), vol.units.length);
  const list = fieldsRows.filter((r) => r.volume === vol.slug && String(r.chapter) === String(ch));
  const unitTitle = vol.units[ch - 1] || '';

  const ac = new AbortController();
  const on = {signal: ac.signal};
  let per = 6;
  let start = Math.max(0, list.findIndex((r) => r.id === readLastId())); // 돌아왔을 때 쪽 유지
  let timer = 0;
  let dlg = null;

  /* ---------- markup ---------- */
  const covers = volumes.map((b, i) => {
    const sel = b.slug === vol.slug;
    return `<a class="bh-cover bh-c${i}${sel ? ' is-on' : ''}" href="${unitHref(esc(b.slug), 1)}"${sel ? ' aria-current="page"' : ''}>` +
      '<span class="bh-spine"></span>' +
      `<span class="bh-ctext"><span class="bh-clabel">${esc(b.label)}권</span>` +
      `<span class="bh-careas">${(b.areas || []).map((a) => `<span>${esc(a)}</span>`).join('')}</span></span>` +
      `<span class="bh-art">${cover(b.art)}</span>` +
      (sel ? `<span class="bh-check">${ICON.check}</span>` : '') + '</a>';
  }).join('');

  const tabs = volumes.map((b, i) => {
    const sel = b.slug === vol.slug;
    return `<a class="bh-tab bh-c${i}${sel ? ' is-on' : ''}" href="${unitHref(esc(b.slug), 1)}"${sel ? ' aria-current="page"' : ''}>${esc(b.label)}권</a>`;
  }).join('');

  const options = vol.units.map((u, i) =>
    `<option value="${i + 1}"${i + 1 === ch ? ' selected' : ''}>${i + 1}단원 ${esc(u)}</option>`).join('');

  const units = vol.units.map((u, i) => {
    const sel = i + 1 === ch;
    return `<li><a class="bh-unit${sel ? ' is-on' : ''}" href="${unitHref(esc(vol.slug), i + 1)}"${sel ? ' aria-current="true"' : ''}>` +
      `<span class="bh-un">${i + 1}</span><span class="bh-ut">${esc(u)}</span><span class="bh-chev">${ICON.right}</span></a></li>`;
  }).join('');

  host.innerHTML = '<div class="bh"><div class="bh-wrap">' +
    '<div class="bh-hero">' +
      '<div class="bh-copy"><h1>필즈 베이직</h1><p>책을 펼친 쪽에서 문제를 찾아보세요.</p>' +
      `<button type="button" class="bh-intro" aria-haspopup="dialog">${ICON.play}<span>40초 소개 영상</span></button></div>` +
      `<nav class="bh-covers" aria-label="권 선택">${covers}</nav>` +
    '</div>' +
    `<div class="bh-compact"><nav class="bh-tabs" aria-label="권 선택">${tabs}</nav>` +
      `<select class="bh-select" aria-label="단원 선택">${options}</select></div>` +
    '<div class="bh-spread">' +
      `<aside class="bh-units"><h2>${esc(vol.label)}권 목차</h2><ol style="--bh-n:${vol.units.length}">${units}</ol></aside>` +
      '<section class="bh-panel">' +
        `<div class="bh-head"><div class="bh-htitle"><h2>${ch}단원 ${esc(unitTitle)}</h2>` +
        `<span class="bh-count">문제 ${list.length}개</span>` +
        `<button type="button" class="bh-unitbtn" data-basic-unit data-volume="${esc(vol.slug)}" data-unit="${ch}">단원 강의</button></div></div>` +
        '<div class="bh-listwrap"><div class="bh-list"></div><div class="bh-peek" id="bh-peek" role="tooltip" hidden></div></div>' +
        '<nav class="bh-pager" aria-label="쪽 이동"></nav>' +
      '</section>' +
    '</div></div></div>';

  const root = host.querySelector('.bh');
  const listEl = root.querySelector('.bh-list');
  const wrapEl = root.querySelector('.bh-listwrap');
  const pagerEl = root.querySelector('.bh-pager');
  const peekEl = root.querySelector('.bh-peek');

  /* ---------- list + pager ---------- */
  const pages = () => Math.max(1, Math.ceil(list.length / per));
  const page = () => Math.min(Math.floor(start / per), pages() - 1);

  function draw() {
    const p = page();
    start = p * per;
    hidePeek();
    listEl.innerHTML = list.length
      ? list.slice(start, start + per).map((r) =>
        `<a class="bh-row" href="${rowHref(r.id)}" data-id="${esc(r.id)}">` +
        `<span class="bh-pg">${esc(r.page)}쪽</span><span class="bh-no">${esc(r.number)}</span>` +
        `<span class="bh-cap">${esc(r.caption)}</span><span class="bh-chev">${ICON.right}</span></a>`).join('')
      : '<p class="bh-empty">이 단원에는 아직 문제가 없어요.</p>';
    pagerEl.innerHTML =
      `<button type="button" class="bh-pbtn" data-step="-1"${p <= 0 ? ' disabled' : ''}>${ICON.left}<span>이전</span></button>` +
      `<span class="bh-pnum" aria-live="polite"><b>${p + 1}</b> / ${pages()}</span>` +
      `<button type="button" class="bh-pbtn" data-step="1"${p >= pages() - 1 ? ' disabled' : ''}><span>다음</span>${ICON.right}</button>`;
  }

  function fit() {
    const rh = parseFloat(getComputedStyle(listEl).getPropertyValue('--bh-row')) || ROW_FALLBACK;
    const next = Math.max(1, Math.floor(listEl.clientHeight / rh));
    if (next === per && listEl.firstChild) return;
    per = next;
    draw();
  }

  /* ---------- hover / focus preview ---------- */
  const visuals = new Map();
  function visualOf(r) {
    if (!visuals.has(r.id)) {
      let v = '';
      try { v = fieldData('/api/item', r)?.visual || ''; } catch { v = ''; }
      visuals.set(r.id, typeof v === 'string' ? v : '');
    }
    return visuals.get(r.id);
  }

  function hidePeek() {
    clearTimeout(timer);
    peekEl.hidden = true;
    root.querySelectorAll('[aria-describedby="bh-peek"]').forEach((e) => e.removeAttribute('aria-describedby'));
  }

  function showPeek(row) {
    const r = list.find((x) => x.id === row.dataset.id);
    if (!r || !matchMedia('(min-width: 700px) and (min-height: 540px)').matches) return;
    const prompt = String(r.prompt || '').replace(/\s+/g, ' ').trim();
    peekEl.innerHTML = `<div class="bh-peek-art">${visualOf(r)}</div><b>${esc(r.caption)}</b>` +
      (prompt ? `<p>${esc(prompt.length > 90 ? prompt.slice(0, 90) + '…' : prompt)}</p>` : '');
    peekEl.hidden = false;
    row.setAttribute('aria-describedby', 'bh-peek');
    const wr = wrapEl.getBoundingClientRect(), rr = row.getBoundingClientRect();
    const top = rr.top - wr.top + rr.height / 2 - peekEl.offsetHeight / 2;
    peekEl.style.top = `${Math.max(0, Math.min(top, wr.height - peekEl.offsetHeight))}px`;
  }

  function queuePeek(row, delay) {
    clearTimeout(timer);
    timer = setTimeout(() => showPeek(row), delay);
  }

  listEl.addEventListener('mouseover', (e) => {
    const row = e.target.closest('.bh-row');
    if (!row) return;
    if (row.getAttribute('aria-describedby')) return;
    hidePeek();
    queuePeek(row, 140);
  }, on);
  listEl.addEventListener('mouseleave', hidePeek, on);
  listEl.addEventListener('focusin', (e) => {
    const row = e.target.closest('.bh-row');
    if (row) { hidePeek(); queuePeek(row, 0); }
  }, on);
  listEl.addEventListener('focusout', hidePeek, on);
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !peekEl.hidden) hidePeek(); }, on);

  /* ---------- intro film ---------- */
  function openIntro(opener) {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'bh-dlg';
    dlg.setAttribute('aria-label', '필즈 베이직 소개 영상');
    dlg.innerHTML = `<button type="button" class="bh-x" aria-label="닫기">${ICON.close}</button>` +
      `<video controls playsinline preload="metadata" src="${VIDEO}"><track kind="captions" srclang="ko" label="한국어" src="./fields-basic.ko.vtt?v=spot2"></video>`;
    const video = dlg.querySelector('video');
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.bh-x')) dlg.close(); });
    dlg.addEventListener('close', () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      dlg.remove();
      dlg = null;
      if (opener.isConnected) opener.focus();
    });
    root.appendChild(dlg);
    dlg.showModal();
    video.play?.().catch(() => {}); // 자동 재생 거부 시 컨트롤로 재생
  }

  /* ---------- wiring ---------- */
  root.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (step && !step.disabled) {
      start = Math.max(0, (page() + Number(step.dataset.step)) * per);
      draw();
      return;
    }
    const intro = e.target.closest('.bh-intro');
    if (intro) openIntro(intro);
  }, on);

  root.querySelector('.bh-select').addEventListener('change', (e) => {
    location.hash = unitHref(vol.slug, e.target.value);
  }, on);

  const ro = new ResizeObserver(fit);
  ro.observe(listEl);
  fit();

  return () => {
    ac.abort();
    ro.disconnect();
    clearTimeout(timer);
    if (dlg) dlg.close();
  };
}
