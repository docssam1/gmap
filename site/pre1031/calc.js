const calcItems = [
  { topic: "세 수의 덧셈", answer: "15", solution: "1+9=10으로 먼저 10을 만들어요. 그다음 5+10=15예요.", formula: "5+1+9=□" },
  { topic: "세 수의 덧셈", answer: "11", solution: "앞의 두 수부터 더해요. 6+3=9, 그다음 9+2=11이에요.", formula: "6+3+2=□" },
  { topic: "세 수의 덧셈", answer: "19", solution: "6+8=14로 먼저 더하고, 14+5=19로 이어서 더해요.", formula: "6+8+5=□" },
  { topic: "받아내림 뺄셈", answer: "8", solution: "13에서 3을 먼저 빼면 10이에요. 남은 2를 더 빼면 10-2=8이에요.", formula: "13−5=□" },
  { topic: "받아내림 뺄셈", answer: "9", solution: "18에서 8을 먼저 빼면 10이에요. 남은 1을 빼면 10-1=9예요.", formula: "18−9=□" },
  { topic: "받아내림 뺄셈", answer: "6", solution: "15에서 5를 먼저 빼면 10이에요. 남은 4를 빼면 10-4=6이에요.", formula: "15−9=□" },
  { topic: "받아올림 덧셈", answer: "73", solution: "일의 자리 7+6=13이라 10이 올라가요. 60+10=70, 70+3=73이에요.", formula: "67+6=□" },
  { topic: "받아올림 덧셈", answer: "51", solution: "일의 자리 3+8=11이라 10이 올라가요. 40+10=50, 50+1=51이에요.", formula: "43+8=□" },
  { topic: "받아내림 뺄셈", answer: "34", solution: "29는 30보다 1 작아요. 63-30=33을 구하고 1을 더하면 34예요.", formula: "63−29=□" },
  { topic: "받아내림 뺄셈", answer: "16", solution: "79는 80보다 1 작아요. 95-80=15를 구하고 1을 더하면 16이에요.", formula: "95−79=□" },
  { topic: "곱셈 빈칸", answer: "8", solution: "5씩 몇 번 더해야 40일까요? 5×8=40이니까 □는 8이에요.", formula: "□×5=40" },
  { topic: "곱셈 빈칸", answer: "8", solution: "2씩 몇 번 더해야 16일까요? 2×8=16이니까 □는 8이에요.", formula: "2×□=16" },
  { topic: "곱셈 빈칸", answer: "2", solution: "4×2=8이에요. 4를 두 번 더하면 8이니까 □는 2예요.", formula: "□×4=8" },
  { topic: "곱셈 빈칸", answer: "7", solution: "6단을 외워 봐요. 6×7=42이니까 □는 7이에요.", formula: "6×□=42" },
  { topic: "곱셈 빈칸", answer: "5", solution: "9단을 외워 봐요. 9×5=45이니까 □는 5예요.", formula: "□×9=45" },
  { topic: "곱셈 빈칸", answer: "4", solution: "6×4=24예요. 6을 네 번 더하면 24이니까 □는 4예요.", formula: "□×6=24" }
];

function calcPaper() {
  const num = (i) => '<span class="pa-calc-no">' + String(i).padStart(2, "0") + "</span>";
  const cell = (t) => '<span class="pa-calc-c">' + (t || "") + "</span>";
  const row = (op, a, b) => '<div class="pa-calc-r">' + cell(op) + cell(a) + cell(b) + "</div>";
  const vert = (i, op, top, bottom, grid) => {
    const t = String(top).padStart(2, " ").split("");
    const b = String(bottom).padStart(2, " ").split("");
    const trim = (c) => (c === " " ? "" : c);
    return '<div class="pa-calc-q">' + num(i) +
      '<div class="pa-calc-v' + (grid ? " pa-calc-grid" : "") + '">' +
      row("", trim(t[0]), trim(t[1])) +
      row(op, trim(b[0]), trim(b[1])) +
      '<div class="pa-calc-ans">' + cell() + cell() + cell() + "</div></div></div>";
  };
  const triple = (i, a, b, c) =>
    '<div class="pa-calc-q">' + num(i) +
    '<p class="pa-calc-t">' + a + " + " + b + " + " + c + ' = <span class="pa-calc-box"></span></p></div>';
  const mul = (i, left, right, res) => {
    const box = '<span class="pa-calc-box"></span>';
    return '<div class="pa-calc-q">' + num(i) +
      '<p class="pa-calc-t">' + (left === null ? box : left) + " × " + (right === null ? box : right) + " = " + res + "</p></div>";
  };
  const grp = (cls, body) => '<div class="pa-calc-g ' + cls + '">' + body + "</div>";

  const css = '<style>' +
    '.pa-calc{width:178mm;color:#14284b;background:#fff;font-family:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;box-sizing:border-box;overflow:hidden}' +
    '.pa-calc *{box-sizing:border-box}' +
    '.pa-calc p{margin:0}' +
    '.pa-calc .pa-calc-g{display:grid;grid-template-columns:repeat(3,1fr);column-gap:4mm;margin-bottom:3mm;border-bottom:0.3mm dashed #f4a259;padding-bottom:1mm}' +
    '.pa-calc .pa-calc-g:last-child{margin-bottom:0;border-bottom:0}' +
    '.pa-calc .pa-calc-g1{height:34mm}' +
    '.pa-calc .pa-calc-g2{height:54mm}' +
    '.pa-calc .pa-calc-g3{height:62mm;grid-template-columns:repeat(4,1fr);column-gap:2mm}' +
    '.pa-calc .pa-calc-g4{height:36mm;border-bottom-style:dotted}' +
    '.pa-calc .pa-calc-g5{height:36mm}' +
    '.pa-calc .pa-calc-q{position:relative;padding-top:1mm}' +
    '.pa-calc .pa-calc-no{display:inline-block;min-width:9mm;height:7mm;line-height:7mm;text-align:center;border-radius:3.5mm;background:#0f9d94;color:#fff;font-size:4.2mm;font-weight:700}' +
    '.pa-calc .pa-calc-no::after{content:"";}' +
    '.pa-calc .pa-calc-t{margin-top:5mm;font-size:7mm;font-weight:700;white-space:nowrap;letter-spacing:0.2mm}' +
    '.pa-calc .pa-calc-box{display:inline-block;width:11mm;height:11mm;vertical-align:middle;border:0.5mm solid #f08a24;border-radius:1.5mm;background:#fff}' +
    '.pa-calc .pa-calc-v{margin:1mm 0 0 8mm;width:30mm}' +
    '.pa-calc .pa-calc-r,.pa-calc .pa-calc-ans{display:flex}' +
    '.pa-calc .pa-calc-c{display:block;width:10mm;height:10mm;line-height:10mm;text-align:center;font-size:7.5mm;font-weight:700}' +
    '.pa-calc .pa-calc-ans{border-top:0.6mm solid #14284b;margin-top:0.5mm}' +
    '.pa-calc .pa-calc-grid .pa-calc-c{border:0.25mm solid #9fd8d3}' +
    '.pa-calc .pa-calc-g3 .pa-calc-v{margin-left:1mm;width:30mm}' +
    '.pa-calc .pa-calc-g3 .pa-calc-c{width:9mm;height:9mm;line-height:9mm;font-size:7mm}' +
    '.pa-calc .pa-calc-g3 .pa-calc-r:nth-child(2) .pa-calc-c:first-child{color:#f08a24}' +
    '.pa-calc .pa-calc-g2 .pa-calc-r:nth-child(2) .pa-calc-c:first-child{color:#f08a24}' +
    '@media print{.pa-calc{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
    '</style>';

  const g1 = grp("pa-calc-g1", triple(1, 5, 1, 9) + triple(2, 6, 3, 2) + triple(3, 6, 8, 5));
  const g2 = grp("pa-calc-g2", vert(4, "−", 13, 5, true) + vert(5, "−", 18, 9, true) + vert(6, "−", 15, 9, true));
  const g3 = grp("pa-calc-g3", vert(7, "+", 67, 6) + vert(8, "+", 43, 8) + vert(9, "−", 63, 29) + vert(10, "−", 95, 79));
  const g4 = grp("pa-calc-g4", mul(11, null, 5, 40) + mul(12, 2, null, 16) + mul(13, null, 4, 8));
  const g5 = grp("pa-calc-g5", mul(14, 6, null, 42) + mul(15, null, 9, 45) + mul(16, null, 6, 24));

  return css + '<div class="pa-calc">' + g1 + g2 + g3 + g4 + g5 + "</div>";
}
