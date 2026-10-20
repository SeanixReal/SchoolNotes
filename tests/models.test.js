import test from 'node:test';
import assert from 'node:assert/strict';
import { cascade, parallel, closedLoop, lectureTransfer, twoInputTransfer, quizResult } from '../site/src/models.js';
import { quiz, rules, sections, searchEntries } from '../site/src/content.js';

test('cascade and signed parallel match direct signal evaluation', () => {
  const r = 1.7;
  assert.equal(cascade(2, 3) * r, 3 * (2 * r));
  assert.equal(parallel([4, 1], [1, -1]) * r, 4 * r - r);
  assert.throws(() => parallel([1, 2], [1]), RangeError);
});

test('feedback obeys the signal equations for both signs and unity feedback', () => {
  for (const sign of ['negative', 'positive']) {
    for (const [g,h] of [[2,.2],[6,.5],[5,1],[0,1],[-2,.3]]) {
      const result = closedLoop(g,h,sign);
      if (result.gain === null) continue;
      const y = result.gain * 1.3;
      const e = 1.3 + (sign === 'negative' ? -1 : 1) * h * y;
      assert.ok(Math.abs(y-g*e)<1e-10);
    }
  }
  assert.equal(closedLoop(2,.5,'positive').gain,null);
  assert.equal(closedLoop(6,0).gain,6);
  assert.throws(() => closedLoop(1,1,'unknown'),RangeError);
});

test('lecture reduction matches original independent node equations', () => {
  for (const parameters of [
    {g1:2,g2:3,g3:4,g4:5,h1:.2,h2:.1},
    {g1:.5,g2:2,g3:3,g4:1,h1:.7,h2:.4},
    {g1:4,g2:1,g3:2,g4:3,h1:0,h2:0},
  ]) {
    const {g1,g2,g3,g4,h1,h2}=parameters;
    const r=2.3;
    const y=lectureTransfer(parameters).gain*r;
    // Original topology: e1=r-y; e2=e1-h1*a; b=g1*e2-h2*y;
    // a=g2*b; y=g3*a+g4*b. Solve b from original node equations.
    const b=(g1*(r-y)-h2*y)/(1+g1*h1*g2);
    const a=g2*b;
    assert.ok(Math.abs(y-(g3*a+g4*b))<1e-10);
  }
});

test('junction moves preserve side-input and pickoff values', () => {
  for (const g of [.2,2,-3]) {
    const r=1.4, d=-.6;
    assert.ok(Math.abs(g*(r+d)-(g*r+g*d))<1e-10);
    assert.ok(Math.abs(g*r+d-g*(r+d/g))<1e-10);
    assert.ok(Math.abs((g*r)/g-r)<1e-10);
  }
});

test('two independent inputs reconstruct the original closed-loop equation', () => {
  const c=2,p=3,h=.4,r=1.7,n=-.3;
  const transfer=twoInputTransfer(c,p,h);
  const y=transfer.reference*r+transfer.disturbance*n;
  assert.ok(Math.abs(y-p*(c*(r-h*y)+n))<1e-10);
});

test('quiz has valid choices, unique IDs, explanations, and correct scoring', () => {
  assert.equal(new Set(quiz.map(q=>q.id)).size,quiz.length);
  assert.ok(quiz.every(q=>q.choices.length===4&&q.correct>=0&&q.correct<4&&q.explanation.length>30));
  const answers=Object.fromEntries(quiz.map(q=>[q.id,q.correct]));
  assert.deepEqual(quizResult(quiz,answers),{answered:12,correct:12,total:12,percent:100});
  assert.equal(quizResult(quiz,{}).answered,0);
});

test('content references resolve to real study destinations', () => {
  for(const q of quiz) if(q.rule) assert.ok(rules.find(r=>r.id===q.rule));
  for(const entry of searchEntries) if(entry.target.startsWith('lesson/')) assert.ok(sections.find(s=>s.id===entry.target.split('/')[1]));
});
