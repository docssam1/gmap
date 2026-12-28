// 단원 순서대로 종합평가 핵심문제, 사전 진단 유제의 ID만 보관합니다.
const plan = [
  ['b976e6f588f733a73f', '5d27f45b4d3b681e4b'],
  ['7346daa9b841129e1d', '69efce05d444592aeb'],
  ['a3b20cd570ec2e1a2f', 'b1421c2f5fa3f7e81f'],
  ['5b7fbab590ba7446d6', '229b4310db4ff6a993'],
  ['06d73bdd3778e4c217', '750133069f3321adc8'],
  ['4afc4ee30e5bd332ea', 'c40468e7b170b00a1a'],
  ['01926a69cb895d9d48', '17e82f10b5239779ae'],
  ['ae18b80342a8c038ca', '676619e274fbc22a88'],
  ['47568bf29356dab93a', 'ba504f017284ae9176'],
  ['341b4683e24330ab89', null],
  ['ea183aac009b8008fa', '0ba09fb78b745353cb'],
  ['7262df779d164f8b2f', 'dac3d8677cba3c9a3f'],
  ['127ef0cc176028ccd2', 'c5cd8f5d7f2cd20c71'],
  ['3fb185ebe3d39dcf91', null],
  ['c9abdb76f833e7e3f0', '344a00ed194f784f87'],
  ['6166cb1d5123e2c039', '8935ca022555fdaabf'],
  ['8d960a37e854ca2a7c', '5fede4403fbbbfc375'],
  ['f7d867ab0b92b09189', null],
  ['1cb6ad59402019996f', '7bcd3e4a2bccb04616'],
  ['bedf23aa0c8198c1a8', 'daeb0ad8094893eabd'],
  ['5476b4d7e119f690dd', '71334eb4b1d97f2d25'],
  ['26f93f57f787aa5f03', '852d509e01c16ecaf9'],
  ['606fb339e454adf3f4', '9f5174a12a199152b8'],
  ['a5c557425e9ca3e5ff', null],
  ['e80f7d605c4296cc0c', null],
  ['6cb28eef758199ef71', '4dcd0adafdfa145e28'],
  ['8f6389e49069b58454', null],
  ['2988f1ca1ef2cdef59', '0ee6ed1b3de449792c'],
  ['a6dc43ac1242618a85', '9df0eab8a7b0fb1105'],
  ['4d8eb4ab98e5ce969f', null],
  ['a7be6296b232b12f04', null],
  ['11b0b5f369169a5f77', 'a10e6bff943297a623'],
  ['c8e4221dbd29ef63f2', null],
  ['37dff920f477f4bbbf', null],
  ['0d9d7d1bfec928a9d4', 'f8d42850ac5d7e6383'],
  ['995c241935b2e53a11', null],
];
export { subject as area } from './sets.js';
export function idsFor(test, rows) {
  if (test === 'pre' || test === 'all') return plan.map((r) => r[test === 'pre' ? 1 : 0]).filter(Boolean);
  return rows.filter((r) => r.play && Number(r.chapter) === Number(test)).map((r) => r.id);
}
export function reviewSet(docs, marks, copies) {
  if (![1, 2, 3].includes(copies)) throw Error('문항 수를 확인하세요.');
  return docs.flatMap((d, i) =>
    marks.has(d.row.id)
      ? []
      : d.practice.same.slice(0, copies).map(({ index }, j) => ({
          row: d.row,
          source: i + 1,
          round: j + 1,
          ...d.modes['same-' + index],
        }))
  );
}
