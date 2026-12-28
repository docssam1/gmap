import assert from 'node:assert/strict';
import {needsAnswerFigure} from '../site/answer-figure.js';

assert.ok(needsAnswerFigure('계단 모양','펼친 모양을 그려 보세요.'));
assert.ok(needsAnswerFigure('풀이 그림 참고','다음 중 무엇입니까?'));
assert.ok(needsAnswerFigure('왼쪽 두 칸','알맞은 부분에 색칠하세요.'));
assert.equal(needsAnswerFigure('3개','아래 그림에서 삼각형은 몇 개입니까?'),false);
