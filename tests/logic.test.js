import test from 'node:test';
import assert from 'node:assert/strict';
import {cells,cubeOf,isCube,prod,sum,expr,parseExpr,evalParsed,minCover,fixedN,seededRandom} from '../site/src/logic/core.js';
import {subjects} from '../site/src/catalog.js';

const evaluate=(text,row,n)=>{
  const parsed=parseExpr(text,n);
  assert.ok(!parsed.err,`${text}: ${parsed.err}`);
  return Number(evalParsed(parsed,row,n));
};

test('map groups represent complete Boolean cubes, including wrap-around corners',()=>{
  assert.deepEqual(cells('0-1'),[1,3]);
  const corners=new Set([0,2,8,10]);
  assert.equal(cubeOf(corners,4),'-0-0');
  assert.equal(isCube(corners,4),true);
  assert.equal(prod(cubeOf(corners,4)),"B'D'");
  assert.equal(isCube(new Set([0,3]),2),false);
  assert.equal(isCube(new Set(),3),false);
});

test('SOP and POS polarity agree with the original truth table',()=>{
  for(let row=0;row<8;row++){
    const a=(row>>2)&1,b=(row>>1)&1,c=row&1;
    const expected=Number(Boolean(b||(a&&!c)));
    assert.equal(evaluate("B + AC'",row,3),expected);
    assert.equal(evaluate("(A+B)(B+C')",row,3),expected);
    assert.equal(evaluate("(B')(A'+C)",row,3),1-expected);
  }
  assert.equal(sum('1-01'),"(A'+C+D')");
});

test('original seatwork and its alternate loop cover match all 32 minterms',()=>{
  const on=new Set([0,1,2,3,7,9,11,13,15,21,23,24,25,26,27,29,31]);
  const common=['000--','110--','-1--1','1-1-1'];
  for(const last of ['0--11','--111']){
    const expression=expr('SOP',[...common,last]);
    for(let row=0;row<32;row++)assert.equal(evaluate(expression,row,5),Number(on.has(row)),`row ${row}: ${expression}`);
  }
  const minimal=minCover(5,on,new Set());
  assert.equal(minimal.length,5);
  assert.equal(minimal.reduce((total,pattern)=>total+fixedN(pattern),0),14);
});

test('minimized SOP and POS reproduce every care row across 2–5 variables',()=>{
  const random=seededRandom(7618);
  for(let n=2;n<=5;n++)for(let attempt=0;attempt<12;attempt++){
    const on=new Set(),dc=new Set();
    for(let row=0;row<(1<<n);row++){const value=random();if(value<.4)on.add(row);else if(value<.52)dc.add(row);}
    const zeros=new Set([...Array(1<<n).keys()].filter(row=>!on.has(row)&&!dc.has(row)));
    for(const [form,target] of [['SOP',on],['POS',zeros]]){
      const result=expr(form,minCover(n,target,dc));
      for(let row=0;row<(1<<n);row++)if(!dc.has(row))assert.equal(evaluate(result,row,n),Number(on.has(row)),`${form} n=${n} row=${row}: ${result}`);
    }
  }
});

test('constant functions and malformed expressions are handled without evaluation',()=>{
  for(const value of ['0','1'])for(let row=0;row<4;row++)assert.equal(evaluate(value,row,2),Number(value));
  assert.equal(expr('SOP',[]),'0');
  assert.equal(expr('POS',[]),'1');
  for(const invalid of ['A++B','(A+B','((A))','alert(1)',"A".repeat(513)])assert.ok(parseExpr(invalid,3).err);
  assert.equal(evaluate('F = A’B + C',3,3),1);
});

test('practice seeds reproduce the same sequence and both subjects have working metadata',()=>{
  const first=seededRandom(42),second=seededRandom(42),third=seededRandom(43);
  const a=Array.from({length:20},first),b=Array.from({length:20},second),c=Array.from({length:20},third);
  assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.ok(a.every(value=>value>=0&&value<1));
  assert.deepEqual(subjects.map(subject=>subject.id),['feedback-control','logic-circuit-design']);
  assert.ok(subjects.every(subject=>subject.lessons.length>0&&subject.lessons.every(lesson=>lesson.route)));
});
