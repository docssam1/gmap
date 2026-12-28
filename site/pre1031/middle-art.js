/* 필즈 베이직 중권 문항 그림 생성기 - classic script, 전역 함수 middleArt(n, key) 하나만 노출 */
var middleArt = (function () {
  'use strict';
  var INK = '#334155', RED = '#e11d48', BLU = '#60a5fa', ORG = '#fb923c', PNK = '#ec4899', GRN = '#22c55e';
  var D = ' stroke-dasharray="5 4"', DOT = ' stroke-dasharray="2 4"';
  var uid = 0, cur = 0;

  function f(v) { return Math.round(v * 100) / 100; }
  function ln(x1, y1, x2, y2, c, w, x) {
    return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (x || '') + '/>';
  }
  function rc(x, y, w, h, fill, c, sw, rx) {
    return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + (rx || 0) + '" fill="' + (fill || 'none') + '" stroke="' + (c || 'none') + '" stroke-width="' + (sw || 1) + '" stroke-linejoin="round"/>';
  }
  function ci(x, y, r, fill, c, sw) {
    return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + (fill || 'none') + '" stroke="' + (c || 'none') + '" stroke-width="' + (sw || 1) + '"/>';
  }
  function el(x, y, rx, ry, fill, c, sw, x2) {
    return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + (fill || 'none') + '" stroke="' + (c || 'none') + '" stroke-width="' + (sw || 1) + '"' + (x2 || '') + '/>';
  }
  function pg(pts, fill, c, sw, x) {
    return '<polygon points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + (fill || 'none') + '" stroke="' + (c || 'none') + '" stroke-width="' + (sw || 1) + '" stroke-linejoin="round"' + (x || '') + '/>';
  }
  function pl(pts, c, sw, x) {
    return '<polyline points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>';
  }
  function pa(d, fill, c, sw, x) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + (c || 'none') + '" stroke-width="' + (sw || 1) + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>';
  }
  function tx(x, y, s, o) {
    o = o || {};
    return '<text x="' + f(x) + '" y="' + f(y) + '" font-size="' + (o.z || 20) + '" fill="' + (o.f || INK) + '" text-anchor="' + (o.a || 'middle') + '" font-weight="' + (o.w || 600) + '">' + s + '</text>';
  }
  function ar(d, k) {
    var c = k === 'p' ? PNK : '#64748b';
    return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round" marker-end="url(#m' + k + cur + ')"/>';
  }
  function svg(h, body, label) {
    var m = function (k, c) {
      return '<marker id="m' + k + cur + '" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" refX="9" refY="7" orient="auto"><path d="M0,1 L11,7 L0,13 Z" fill="' + c + '"/></marker>';
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ' + h + '" width="600" height="' + h +
      '" role="img" aria-label="' + label + '" font-family="\'Noto Sans KR\',\'Apple SD Gothic Neo\',\'Malgun Gothic\',sans-serif" style="display:block;max-width:100%;height:auto">' +
      '<defs>' + m('p', PNK) + m('g', '#64748b') + '</defs>' + body + '</svg>';
  }
  function note(s, y) { return tx(300, y, s, { f: RED, z: 20 }); }
  var NUM = ['㉠', '㉡', '㉢', '㉣', '㉤'];

  /* ---------- 공통 도형(저울/괴물/성냥) ---------- */
  function item(t, x, y, s) {
    var g = '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + (s || 1) + ')">', o = '';
    if (t === 'circle') o = ci(0, 0, 11, ORG, '#d97706', 1.5);
    else if (t === 'diamond') o = pg([[0, -13], [10, 0], [0, 13], [-10, 0]], BLU, '#1d4ed8', 1.5);
    else if (t === 'heart') o = pa('M0,10 C-16,-2 -9,-14 0,-5 C9,-14 16,-2 0,10Z', '#fb7185', '#be123c', 1.5);
    else if (t === 'apple') o = ci(0, 2, 10, '#ef4444', '#991b1b', 1.5) + pa('M0,-8 Q2,-14 8,-13 Q6,-8 0,-8Z', '#4ade80', '#15803d', 1) + ln(0, -8, 0, -12, '#78350f', 1.5);
    else if (t === 'berry') o = pa('M-9,-7 Q0,-12 9,-7 Q8,5 0,12 Q-8,5 -9,-7Z', '#f43f5e', '#9f1239', 1.4) + pg([[-6, -8], [0, -13], [6, -8], [0, -6]], '#4ade80', '#15803d', 1) + ci(-3, -1, 1, '#fde68a') + ci(3, -1, 1, '#fde68a') + ci(0, 4, 1, '#fde68a');
    else if (t === 'pine') o = el(0, 3, 8, 11, '#facc15', '#a16207', 1.4) + pa('M-6,-8 L-4,-15 L0,-10 L4,-15 L6,-8Z', '#4ade80', '#15803d', 1) + ln(-5, 0, 5, 8, '#a16207', 1) + ln(5, 0, -5, 8, '#a16207', 1);
    else if (t === 'gem') o = pg([[-8, -10], [8, -10], [13, -2], [0, 12], [-13, -2]], '#a855f7', '#6b21a8', 1.5) + pl([[-13, -2], [13, -2]], '#e9d5ff', 1) + pl([[-4, -10], [-6, -2], [0, 12], [6, -2], [4, -10]], '#e9d5ff', 1);
    else if (t === 'cyl') o = rc(-8, -8, 16, 17, '#94a3b8', '#475569', 1.4) + pa('M-8,9 A8,3.5 0 0 0 8,9', '#94a3b8', '#475569', 1.4) + el(0, -8, 8, 3.5, '#e2e8f0', '#475569', 1.4);
    else if (t === 'cube') o = rc(-10, -4, 16, 16, '#4ade80', '#15803d', 1.3) + pg([[-10, -4], [-4, -10], [12, -10], [6, -4]], '#bbf7d0', '#15803d', 1.3) + pg([[6, -4], [12, -10], [12, 6], [6, 12]], '#16a34a', '#15803d', 1.3);
    else if (t === 'q') o = tx(0, 9, '?', { z: 28, w: 800, f: RED });
    return g + o + '</g>';
  }
  function lay(list, ex, py) {
    var n = list.length, s = n > 2 ? 0.72 : 1, c = n > 2 ? (n <= 4 ? 2 : 3) : n, sp = n > 2 ? 20 : 30, o = '', i, r, cc, inrow;
    for (i = 0; i < n; i++) {
      r = Math.floor(i / c); cc = i % c; inrow = Math.min(c, n - r * c);
      o += item(list[i], ex + (cc - (inrow - 1) / 2) * sp, py - 4 - 12 * s - r * 19, s);
    }
    return o;
  }
  function scale(cx, t, L, R) {
    var y0 = 42, hw = 62, b = '', ends = [[cx - hw, y0 + t, L], [cx + hw, y0 - t, R]];
    b += pg([[cx, y0], [cx - 15, 140], [cx + 15, 140]], '#e2e8f0', INK, 1.5) + ln(cx - 32, 140, cx + 32, 140, INK, 3);
    ends.forEach(function (e) {
      var py = e[1] + 52;
      b += ln(e[0], e[1], e[0] - 30, py, '#64748b', 1.5) + ln(e[0], e[1], e[0] + 30, py, '#64748b', 1.5) +
        pa('M' + f(e[0] - 34) + ',' + f(py) + ' Q' + f(e[0]) + ',' + f(py + 26) + ' ' + f(e[0] + 34) + ',' + f(py) + 'Z', '#cbd5e1', INK, 2) + lay(e[2], e[0], py);
    });
    return b + ln(cx - hw, y0 + t, cx + hw, y0 - t, INK, 4.5) + ci(cx, y0, 5, '#fff', INK, 2);
  }
  function mon(x, y, c, s) {
    var d = '#1e293b';
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + (s || 1) + ')">' +
      pg([[-13, -12], [-9, -25], [-3, -14]], c, d, 1.5) + pg([[3, -14], [9, -25], [13, -12]], c, d, 1.5) +
      el(-8, 16, 6, 3.5, c, d, 1.5) + el(8, 16, 6, 3.5, c, d, 1.5) + el(0, 0, 19, 16, c, d, 1.8) +
      ci(-6.5, -3, 4.6, '#fff', d, 1) + ci(6.5, -3, 4.6, '#fff', d, 1) + ci(-5.5, -3, 2.2, d) + ci(7.5, -3, 2.2, d) +
      ci(-12, 4, 2.5, '#fecdd3') + ci(12, 4, 2.5, '#fecdd3') + pa('M-6,5 Q0,12 6,5', 'none', d, 1.8) + '</g>';
  }
  function mstick(x1, y1, x2, y2, body, head) {
    return ln(x1, y1, x2, y2, '#7c4a1e', 7.5) + ln(x1, y1, x2, y2, body || '#f3d08a', 5) + ci(x1, y1, 5.5, head || '#dc2626', '#7f1d1d', 1.2);
  }
  function venn(c1, c2, cy, r, fillL) {
    return ci(c1, cy, r, fillL || '#fff') + ci(c2, cy, r, '#fff') + ci(c1, cy, r, 'none', INK, 2.5) + ci(c2, cy, r, 'none', INK, 2.5);
  }
  function vennBlank(la, lb, k, nums) {
    var b = venn(255, 345, 100, 75) + tx(240, 23, la, { z: 22 }) + tx(360, 23, lb, { z: 22 }), xs = [225, 300, 375];
    xs.forEach(function (x, i) {
      b += rc(x - 20, 85, 40, 30, '#fff', INK, 2, 4);
      if (k) b += tx(x, 108, nums[i], { z: 22, f: RED, w: 800 });
    });
    return svg(185, b, la + ' ' + lb + ' 벤 다이어그램');
  }

  /* ---------- 문항별 그림 ---------- */
  var F = {};

  F[1] = function (k) {
    var cut = RED, b = '', i, j;
    b += rc(20, 30, 100, 100, '#fff', INK, 2.5) + ln(20, 80, 120, 80, '#94a3b8', 1.8, D) + ar('M128,38 Q160,80 128,122', 'p') + ar('M154,105 L190,105', 'g');
    b += rc(200, 80, 100, 50, '#fff', INK, 2.5) + ln(250, 80, 250, 130, '#94a3b8', 1.8, D) + ar('M210,72 Q250,36 292,72', 'p') + ar('M308,105 L340,105', 'g');
    b += rc(350, 80, 50, 50, '#fff', INK, 2.5) + ln(350, 80, 400, 130, cut, 2.8, k ? '' : D) + ln(400, 80, 350, 130, cut, 2.8, k ? '' : D);
    if (k) {
      b += ar('M408,105 L434,105', 'g') + pg([[510, 10], [580, 80], [510, 150], [440, 80]], '#ffe4e6') + rc(440, 10, 140, 140, 'none', INK, 2.5) +
        ln(510, 10, 510, 150, '#94a3b8', 1.5, D) + ln(440, 80, 580, 80, '#94a3b8', 1.5, D);
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
        b += ln(440 + 70 * i, 10 + 70 * j, 510 + 70 * i, 80 + 70 * j, RED, 2.8) + ln(510 + 70 * i, 10 + 70 * j, 440 + 70 * i, 80 + 70 * j, RED, 2.8);
      }
    }
    return svg(160, b, '정사각형 종이를 접어 자르는 그림');
  };

  F[2] = function (k) {
    var b = '', i, j;
    b += rc(15, 30, 100, 100, '#fff', INK, 2.5) + ln(65, 30, 65, 130, '#94a3b8', 1.8, D) + ar('M72,22 Q95,6 112,26', 'p') + ar('M124,105 L146,105', 'g');
    b += rc(155, 30, 50, 100, '#fff', INK, 2.5) + ln(155, 80, 205, 80, '#94a3b8', 1.8, D) + ar('M214,40 Q236,80 214,120', 'p') + ar('M226,105 L250,105', 'g');
    b += rc(260, 80, 50, 50, '#fff', INK, 2.5) + ln(285, 80, 285, 130, '#94a3b8', 1.8, D) + ar('M270,72 Q285,52 302,72', 'p') + ar('M318,105 L342,105', 'g');
    b += rc(350, 80, 25, 50, '#fff', INK, 2.5) + ci(362, 95, 4.5, '#fff', INK, 2) + ci(362, 117, 4.5, '#fff', INK, 2);
    if (k) {
      b += ar('M384,105 L412,105', 'g') + rc(420, 12, 152, 152, '#fff', INK, 2.5);
      for (i = 1; i < 4; i++) b += ln(420 + 38 * i, 12, 420 + 38 * i, 164, '#94a3b8', 1.2, D) + ln(420, 12 + 38 * i, 572, 12 + 38 * i, '#94a3b8', 1.2, D);
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) b += ci(439 + 38 * i, 31 + 38 * j, 6.5, '#fff', RED, 2.5);
    }
    return svg(170, b, '종이를 접고 구멍을 뚫는 그림');
  };

  F[3] = function (k) {
    var b = '', L = ['A', 'D', 'P', 'M'], X = [90, 230, 370, 510], i, cx, cy = 150, a, r, t, pts = [];
    for (i = 0; i < 4; i++) {
      b += tx(X[i], 38, L[i], { z: 34, w: 700 }) + ci(X[i], 52, 4.5, INK) + ci(X[i], 100, 4.5, INK) + tx(X[i] - 46, 132, NUM[i], { z: 22 });
    }
    cx = X[3];
    b += '<g transform="rotate(28 ' + cx + ' ' + cy + ')">' + pa('M' + (cx - 20) + ',' + (cy + 24) + ' L' + (cx - 20) + ',' + (cy - 4) + ' A20 20 0 0 1 ' + (cx + 20) + ',' + (cy - 4) + ' L' + (cx + 20) + ',' + (cy + 24) +
      ' M' + (cx - 20) + ',' + (cy + 8) + ' L' + (cx + 20) + ',' + (cy + 8) + ' M' + (cx - 20) + ',' + (cy + 24) + ' l-10,6 M' + (cx + 20) + ',' + (cy + 24) + ' l10,6', 'none', INK, 3) + '</g>';
    cx = X[0];
    b += pa('M' + cx + ',' + (cy + 28) + ' C' + (cx - 46) + ',' + (cy - 4) + ' ' + (cx - 20) + ',' + (cy - 36) + ' ' + cx + ',' + (cy - 12) + ' C' + (cx + 20) + ',' + (cy - 36) + ' ' + (cx + 46) + ',' + (cy - 4) + ' ' + cx + ',' + (cy + 28) + 'Z', 'none', INK, 3);
    cx = X[1];
    b += pa('M' + (cx + 5) + ',' + (cy - 28) + ' L' + (cx - 25) + ',' + (cy + 8) + ' L' + (cx + 5) + ',' + (cy + 8) + ' M' + (cx + 5) + ',' + (cy - 28) + ' L' + (cx + 5) + ',' + (cy + 32), 'none', INK, 3);
    cx = X[2];
    for (i = 0; i <= 90; i++) { t = i / 90 * 18; a = t; r = 2 + t * 1.5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    b += pl(pts, INK, 3);
    if (k) {
      [3, 0, 1, 2].forEach(function (p, i) { b += ln(X[i], 56, X[p], 96, RED, 2.8); });
    }
    return svg(190, b, '알파벳과 그림 짝짓기');
  };

  F[4] = function (k) {
    var b = '', C = [60, 180, 300, 420, 540], red = [], c, y, odd = [[0, 12], [0, 108], [0, 25], [0, 95]];
    c = C[0]; b += rc(c - 25, 25, 50, 70, 'none', INK, 2.8) + ln(c, 12, c, 108, INK, 2.8);
    c = C[1]; b += pg([[c, 22], [c - 33, 79], [c + 33, 79]], 'none', INK, 2.8) + pg([[c - 33, 41], [c + 33, 41], [c, 98]], 'none', INK, 2.8);
    c = C[2]; b += pg([[c, 25], [c + 35, 60], [c, 95], [c - 35, 60]], 'none', INK, 2.8) + ln(c, 95, c + 14, 109, INK, 2.8);
    c = C[3]; b += pg([[c - 28, 50], [c + 28, 50], [c + 28, 106], [c - 28, 106]], 'none', INK, 2.8) + pl([[c - 28, 50], [c, 18], [c + 28, 50]], INK, 2.8) + ln(c, 18, c, 106, INK, 2.8);
    c = C[4]; b += pl([[c - 30, 28], [c + 30, 28]], INK, 2.8) + pl([[c + 30, 94], [c - 30, 94], [c - 30, 28]], INK, 2.8) + ln(c - 30, 28, c + 30, 94, INK, 2.8) + ln(c + 30, 28, c - 30, 94, INK, 2.8);
    C.forEach(function (x, i) { b += tx(x, 139, NUM[i], { z: 22 }); });
    if (k) {
      red = [[C[0], 12], [C[0], 108], [C[2], 95], [C[2] + 14, 109], [C[3], 18], [C[3] - 28, 50], [C[3] + 28, 50], [C[3], 106], [C[4] - 30, 28], [C[4] - 30, 94]];
      red.forEach(function (p) { b += ci(p[0], p[1], 5.5, RED); });
      ['가능', '가능', '가능', '불가능', '가능'].forEach(function (s, i) { b += tx(C[i], 164, s, { f: RED, z: 18 }); });
    }
    return svg(180, b, '한붓그리기 도형 다섯 개');
  };

  F[5] = function (k) {
    var b = '', L = [[70, 50], [160, 50], [160, 140], [70, 140], [115, 50], [115, 140]], R = [[330, 50], [420, 50], [420, 140], [330, 140], [375, 18], [375, 95]];
    b += rc(70, 50, 90, 90, '#fff', INK, 2.8) + ln(115, 50, 115, 140, INK, 2.8);
    b += pg([[330, 50], [420, 50], [420, 140], [330, 140]], '#fff', INK, 2.8) + pl([[330, 50], [375, 18], [420, 50]], INK, 2.8) + pl([[330, 50], [375, 95], [420, 50]], INK, 2.8);
    L.concat(R).forEach(function (p) { b += ci(p[0], p[1], 4.5, INK); });
    if (k) {
      [L[4], L[5]].concat(R).forEach(function (p) { b += ci(p[0], p[1], 11, 'none', RED, 2.8); });
    }
    return svg(158, b, '꼭짓점을 표시한 도형');
  };

  F[6] = function (k) {
    var b = '', c = 28, gy = 16, i, x, y, P = [
      [RED, [[0, 0], [0, 6], [5, 6]]],
      [BLU, [[0, 0], [1, 0], [1, 2], [3, 2], [3, 0], [4, 0], [4, 2], [5, 2], [5, 6]]],
      [ORG, [[0, 0], [2, 0], [2, 4], [3, 4], [3, 3], [4, 3], [4, 5], [5, 6]]]
    ];
    P.forEach(function (p, n) {
      var gx = 26 + n * 190, pts = p[1].map(function (q) { return [gx + q[0] * c, gy + q[1] * c]; });
      for (x = 0; x <= 5; x++) b += ln(gx + x * c, gy, gx + x * c, gy + 6 * c, '#cbd5e1', 1.2);
      for (y = 0; y <= 6; y++) b += ln(gx, gy + y * c, gx + 5 * c, gy + y * c, '#cbd5e1', 1.2);
      b += pl(pts, p[0], 4.5);
      /* 집(왼쪽 위), 가게(오른쪽 아래) */
      b += ci(gx, gy, 14, '#fff', '#94a3b8', 1) + pg([[gx - 9, gy + 1], [gx, gy - 9], [gx + 9, gy + 1]], '#ef4444', '#991b1b', 1) + rc(gx - 7, gy + 1, 14, 9, '#fde68a', '#92400e', 1);
      var sx = gx + 5 * c, sy = gy + 6 * c;
      b += ci(sx, sy, 14, '#fff', '#94a3b8', 1) + rc(sx - 8, sy - 3, 16, 11, '#fde68a', '#92400e', 1) + pg([[sx - 10, sy - 3], [sx + 10, sy - 3], [sx + 8, sy - 9], [sx - 8, sy - 9]], '#38bdf8', '#075985', 1);
      b += tx(gx + 5 * c + 16, gy + 14, NUM[n], { z: 22 });
    });
    return svg(200, b, '집에서 가게까지 가는 세 가지 길');
  };

  F[7] = function (k) {
    var b = '', u = 56, x0 = 48, i, n, cy1 = 38, cy2 = 108;
    function donut(x, y) {
      return ci(x, y, 27, '#e9b872', '#a16207', 1.5) + ci(x, y, 22, '#f9a8d4') + ci(x - 12, y - 8, 1.8, '#fff') + ci(x + 10, y - 12, 1.8, '#fde047') + ci(x + 13, y + 7, 1.8, '#fff') + ci(x - 9, y + 12, 1.8, '#a7f3d0') + ci(x, y, 8, '#fff', '#a16207', 1.5);
    }
    function cream(x, y, col) {
      var o = pg([[x, y], [x + 164, y - 22], [x + 164, y + 22]], '#f5c26b', '#a16207', 1.5), t;
      for (t = 1; t < 4; t++) o += ln(x + 40 * t, y - 5 * t, x + 40 * t, y + 5 * t, '#a16207', 1);
      return o + ci(x + 194, y, 30, col, '#9d174d', 1.5) + pa('M' + (x + 178) + ',' + (y - 14) + ' Q' + (x + 190) + ',' + (y - 24) + ' ' + (x + 204) + ',' + (y - 18), 'none', '#fff', 3);
    }
    for (i = 0; i < 6; i++) b += donut(x0 + u * i + 28, cy1);
    var cx = x0 + 6 * u;
    b += ln(cx + 84, cy1 + 22, cx + 84, cy1 + 34, '#a16207', 4);
    for (i = 0; i < 5; i++) b += ci(cx + 24 + i * 30, cy1 + (i % 2 ? 6 : -4), 24 - (i % 2) * 2, '#f9a8d4', '#ec4899', 1.2);
    b += cream(x0, cy2, '#fbcfe8') + cream(x0 + 4 * u, cy2, '#bbf7d0') + donut(x0 + 8 * u + 28, cy2);
    b += ln(x0, 4, x0, 146, '#475569', 1.8, DOT) + ln(x0 + 9 * u, 4, x0 + 9 * u, 146, '#475569', 1.8, DOT);
    if (k) for (i = 1; i < 9; i++) b += ln(x0 + i * u, 70, x0 + i * u, 76, RED, 2);
    return svg(150, b, '도넛, 솜사탕, 아이스크림의 길이 비교');
  };

  F[8] = function (k) {
    var b = '', D3 = [['수아', 7, '#fbcfe8'], ['지한', 6, '#bfdbfe'], ['예원', 8, '#bbf7d0']];
    D3.forEach(function (d, i) {
      var x = 15 + i * 195;
      b += pa('M' + (x + 14) + ',10 H' + (x + 156) + ' Q' + (x + 170) + ',10 ' + (x + 170) + ',24 V56 Q' + (x + 170) + ',70 ' + (x + 156) + ',70 H' + (x + 54) + ' L' + (x + 34) + ',88 L' + (x + 38) + ',70 H' + (x + 14) + ' Q' + x + ',70 ' + x + ',56 V24 Q' + x + ',10 ' + (x + 14) + ',10Z', '#fff', INK, 2.5) +
        tx(x + 85, 49, d[1] + '뼘', { z: 28, w: 700 }) + ci(x + 28, 112, 18, d[2], INK, 2) + ci(x + 22, 109, 2, INK) + ci(x + 34, 109, 2, INK) + pa('M' + (x + 21) + ',117 Q' + (x + 28) + ',123 ' + (x + 35) + ',117', 'none', INK, 1.8) + tx(x + 56, 120, d[0], { z: 22, a: 'start' });
    });
    if (k) b += note('지한 < 수아 < 예원', 150);
    return svg(158, b, '수아, 지한, 예원의 말풍선');
  };

  F[9] = function (k) {
    var b = '', cols = [BLU, ORG, '#f87171'];
    function saw(cx, a, c) {
      return ln(cx - 110, 107.2, cx + 110, 72.8, '#7c4a1e', 9) + ln(cx - 110, 107.2, cx + 110, 72.8, '#f0c27a', 5.5) +
        pg([[cx, 92], [cx - 16, 130], [cx + 16, 130]], '#e2e8f0', INK, 2) + ci(cx, 90, 4, INK) + mon(cx - 79, 82, a) + mon(cx + 79, 57, c);
    }
    b += saw(150, '#60a5fa', '#fb923c') + saw(450, '#f87171', '#60a5fa');
    cols.forEach(function (c, i) {
      var x = 150 + i * 150;
      b += mon(x, 165, c, 1.2) + tx(x, 197, ['①', '②', '③'][i], { z: 20 });
    });
    if (k) b += ci(450, 165, 36, 'none', RED, 3);
    return svg(204, b, '시소 위의 괴물 무게 비교');
  };

  F[10] = function (k) {
    var P = [['circle', 'diamond', 'diamond'], ['diamond', 'heart', 'heart']], b = '';
    if (!k) return svg(165, scale(160, 0, ['circle'], ['diamond', 'diamond']) + scale(440, 0, ['diamond'], ['heart', 'heart']), '수평 저울 비교');
    b = scale(105, 0, ['circle'], ['diamond', 'diamond']) + scale(300, 0, ['diamond'], ['heart', 'heart']) + scale(495, 0, ['circle'], ['heart', 'heart', 'heart', 'heart']);
    return svg(165, b, '수평 저울 비교');
  };

  F[11] = function (k) {
    var b = scale(105, 0, ['apple'], ['berry', 'berry']) + scale(300, 0, ['apple', 'berry'], ['pine']) +
      scale(495, 0, ['apple', 'pine'], k ? ['berry', 'berry', 'berry', 'berry', 'berry'] : ['q']);
    return svg(165, b, '과일 수평 저울 비교');
  };

  F[12] = function (k) {
    var b = scale(160, 0, ['gem', 'cyl'], ['cube', 'cube']) + scale(440, 14, ['cyl'], ['gem']);
    if (k) b += note('원기둥 > 보석', 160);
    return svg(172, b, '보석, 원기둥, 상자 저울 비교');
  };

  F[13] = function (k) {
    var b = '', T = [[38, BLU], [38, ORG], [38, '#ef4444'], [58, '#ef4444'], [58, BLU]], i, x;
    b += venn(90, 190, 100, 62, '#93c5fd') + tx(90, 22, '작은 삼각형', { z: 20 }) + tx(200, 22, '파란색', { z: 20 });
    T.forEach(function (t, i) {
      x = 318 + i * 62;
      b += pg([[x - t[0] / 2, 118], [x + t[0] / 2, 118], [x, 118 - t[0] * 0.87]], t[1], INK, 2) + tx(x, 150, NUM[i], { z: 22 });
    });
    if (k) b += el(413, 100, 64, 44, 'none', RED, 3, D);
    return svg(172, b, '작은 삼각형과 파란색 벤 다이어그램');
  };

  F[14] = function (k) { return vennBlank('치킨', '피자', k, [3, 2, 4]); };
  F[15] = function (k) { return vennBlank('남자 형제', '여자 형제', k, [6, 4, 5]); };

  F[16] = function (k) {
    var V = { A: [0, 2], B: [1, 2], C: [2, 2], D: [0, 1], E: [1, 1], F: [2, 1], G: [0.5, 0.134], H: [1.5, 0.134] }, S = 70, base = ['AB', 'BC', 'AD', 'BE', 'CF', 'DG', 'GH', 'HF'], b = '';
    function draw(ox, extra, cross) {
      var o = '';
      function p(n) { return [ox + V[n][0] * S, 10 + V[n][1] * S]; }
      base.concat(extra).forEach(function (e) { var a = p(e[0]), c = p(e[1]); o += mstick(a[0], a[1], c[0], c[1]); });
      if (cross) cross.forEach(function (e) {
        var a = p(e[0]), c = p(e[1]), mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
        o += ln(mx - 9, my - 9, mx + 9, my + 9, RED, 3.5) + ln(mx + 9, my - 9, mx - 9, my + 9, RED, 3.5);
      });
      return o;
    }
    b = draw(80, ['GE', 'EF'], k ? ['GE', 'EF'] : null) + draw(380, ['DE', 'EH'], null);
    return svg(169, b, '성냥개비로 만든 집 모양 두 개');
  };

  F[17] = function (k) {
    var b = '', x0 = 120, i, y;
    function plank(y) {
      return rc(x0, y, 360, 28, '#c08a4b', '#7c4a1e', 2, 4) + pa('M130,' + (y + 9) + ' Q200,' + (y + 4) + ' 270,' + (y + 9) + ' T410,' + (y + 9), 'none', '#9a6a33', 1.2) + pa('M150,' + (y + 20) + ' Q230,' + (y + 25) + ' 320,' + (y + 20) + ' T470,' + (y + 20), 'none', '#9a6a33', 1.2);
    }
    b += plank(10) + plank(95);
    for (i = 0; i < 4; i++) {
      y = 60; b += rc(x0 + 90 * i, y - 9, 7, 18, '#94a3b8', '#475569', 1.3, 2) + ln(x0 + 90 * i + 7, y, x0 + 90 * i + 80, y, '#94a3b8', 4.5) + pg([[x0 + 90 * i + 80, y - 2.5], [x0 + 90 * i + 90, y], [x0 + 90 * i + 80, y + 2.5]], '#94a3b8', '#475569', 1);
    }
    for (i = 0; i < 3; i++) {
      y = 146; b += rc(x0 + 120 * i + 8, y - 4, 108, 8, '#f3d08a', '#7c4a1e', 1.3, 2) + el(x0 + 120 * i + 8, y, 8, 7, '#dc2626', '#7f1d1d', 1.3);
    }
    b += ln(x0, 4, x0, 76, '#475569', 1.8, DOT) + ln(x0 + 360, 4, x0 + 360, 76, '#475569', 1.8, DOT) + ln(x0, 90, x0, 162, '#475569', 1.8, DOT) + ln(x0 + 360, 90, x0 + 360, 162, '#475569', 1.8, DOT);
    if (k) b += note('못 4개 = 성냥 3개', 184);
    return svg(190, b, '나무판과 못, 성냥의 길이 비교');
  };

  F[18] = function (k) {
    var c = 17, ox = 121, oy = 6, i, b = '', sc = k ? RED : '#9a3412', polys = [
      [[1, 1], [4, 1], [5, 2], [5, 6], [9, 6], [9, 7], [5, 7], [4, 6], [4, 2], [1, 2]],
      [[10, 1], [11, 1], [11, 7], [20, 7], [20, 8], [11, 8], [10, 7]],
      [[12, 1], [13, 1], [13, 4], [19, 4], [19, 1], [20, 1], [20, 4], [19, 5], [13, 5], [12, 4]],
      [[2, 9], [17, 9], [17, 10], [2, 10]]
    ];
    function P(p) { return [ox + p[0] * c, oy + p[1] * c]; }
    for (i = 0; i <= 21; i++) b += ln(ox + i * c, oy, ox + i * c, oy + 11 * c, '#e2e8f0', 1);
    for (i = 0; i <= 11; i++) b += ln(ox, oy + i * c, ox + 21 * c, oy + i * c, '#e2e8f0', 1);
    polys.forEach(function (p) {
      var n = p.length, j, a, d;
      b += pg(p.map(P), '#ffa07a', '#9a3412', 1.2);
      for (j = 0; j < n; j++) {
        a = p[j]; d = p[(j + 1) % n];
        if (Math.abs(a[0] - d[0]) === 1 && Math.abs(a[1] - d[1]) === 1) b += ln(P(a)[0], P(a)[1], P(d)[0], P(d)[1], sc, k ? 2.4 : 1.6, D);
      }
    });
    b += tx(ox + 6.7 * c, oy + 4.2 * c, NUM[0], { z: 20 }) + tx(ox + 14.5 * c, oy + 5.6 * c, NUM[1], { z: 20 }) + tx(ox + 16 * c, oy + 3 * c, NUM[2], { z: 20 }) + tx(ox + 18.7 * c, oy + 10.2 * c, NUM[3], { z: 20 });
    return svg(200, b, '격자 위에 놓인 리본 모양 네 개');
  };

  F[19] = function (k) {
    var S = 55, ox = 245, oy = 12, E = {}, b = '', add = [];
    function cell(col, row, store) {
      [[col, row, col + 1, row], [col, row + 1, col + 1, row + 1], [col, row, col, row + 1], [col + 1, row, col + 1, row + 1]].forEach(function (e) { store[e.join()] = e; });
    }
    cell(1, 0, E); cell(0, 1, E); cell(1, 2, E);
    function draw(e, body) { return mstick(ox + e[0] * S, oy + e[1] * S, ox + e[2] * S, oy + e[3] * S, body, body ? '#9f1239' : null); }
    Object.keys(E).forEach(function (n) { b += draw(E[n]); });
    if (k) [[2, 1, 2, 2], [0, 0, 1, 0], [0, 0, 0, 1]].forEach(function (e) { b += draw(e, '#fb7185'); });
    return svg(190, b, '성냥개비로 만든 정사각형');
  };

  F[20] = function (k) {
    var o = 70, b = '', p = function (x, y) { return [o + x, y]; };
    b += pg([p(90, 85), p(135, 25), p(180, 85), p(180, 175), p(90, 175)], '#fff', INK, 2.8) +
      pg([p(180, 85), p(330, 85), p(330, 175), p(180, 175)], '#fff', INK, 2.8) + pl([p(330, 85), p(285, 25), p(135, 25)], INK, 2.8);
    if (k) b += ln(o + 135, 25, o + 180, 175, RED, 3.5);
    return svg(200, b, '한붓그리기 집 모양');
  };

  return function (n, key) {
    var fn = F[n];
    if (typeof fn !== 'function') return '';
    cur = ++uid;
    return fn(!!key);
  };
})();
