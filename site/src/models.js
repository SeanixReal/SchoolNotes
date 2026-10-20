/** Scalar SISO transfer relations, evaluated at one s or using constant gains. */
export function cascade(...gains) {
  return gains.reduce((result, gain) => result * gain, 1);
}

export function parallel(gains, signs = gains.map(() => 1)) {
  if (gains.length !== signs.length) throw new RangeError('Every branch needs a sign.');
  return gains.reduce((result, gain, index) => result + gain * signs[index], 0);
}

export function closedLoop(forward, feedback = 1, sign = 'negative') {
  if (!['negative', 'positive'].includes(sign)) throw new RangeError('Unknown feedback sign.');
  const denominator = 1 + (sign === 'negative' ? 1 : -1) * forward * feedback;
  return { denominator, gain: Math.abs(denominator) < 1e-10 ? null : forward / denominator };
}

/** Lecture Example 1(a), pages 20-23. Outer feedback is negative unity. */
export function lectureTransfer({ g1, g2, g3, g4, h1, h2 }) {
  const p = g4 + g2 * g3;
  const numerator = g1 * p;
  const denominator = 1 + g1 * g2 * h1 + h2 * p + g1 * p;
  return { p, numerator, denominator, gain: Math.abs(denominator) < 1e-10 ? null : numerator / denominator };
}

/** Authored example: disturbance is added at the plant input. */
export function twoInputTransfer(controller, plant, sensor = 1) {
  const denominator = 1 + controller * plant * sensor;
  return {
    denominator,
    reference: Math.abs(denominator) < 1e-10 ? null : controller * plant / denominator,
    disturbance: Math.abs(denominator) < 1e-10 ? null : plant / denominator,
  };
}

export function formatNumber(number, digits = 3) {
  if (number === null || !Number.isFinite(number)) return 'undefined';
  return Number(number.toFixed(digits)).toString();
}

export function quizResult(questions, answers) {
  const answered = questions.filter(question => Number.isInteger(answers[question.id]));
  const correct = answered.filter(question => answers[question.id] === question.correct);
  return { answered: answered.length, correct: correct.length, total: questions.length, percent: Math.round(100 * correct.length / questions.length) };
}
