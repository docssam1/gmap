// Short answer sheets need the completed drawing when drawing is the task.
export function needsAnswerFigure(answer,prompt){
  return /그림|참고|풀이|표시|그려|도형|색칠|굵은 선/.test(answer)||
    /그려|그리시오|그리세요|그립시다|색칠하|표시하|선을 이어|선을 그어|모양을 완성/.test(prompt);
}
