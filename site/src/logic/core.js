// Boolean helpers adapted from the supplied LogicCircuitAndDesign reviewer.
const VL="ABCDE";
const bits=(m,n)=>m.toString(2).padStart(n,"0");
const pop=x=>{let c=0;while(x){c+=x&1;x>>=1;}return c;};
const sorted=s=>[...s].sort((a,b)=>a-b);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function matches(p,m){const b=bits(m,p.length);for(let i=0;i<p.length;i++)if(p[i]!=="-"&&p[i]!==b[i])return false;return true;}
function cells(p){const n=p.length,o=[];for(let m=0;m<(1<<n);m++)if(matches(p,m))o.push(m);return o;}
function cubeOf(set,n){const arr=[...set];let p="";for(let i=0;i<n;i++){const s=new Set(arr.map(m=>(m>>(n-1-i))&1));p+=s.size>1?"-":[...s][0];}return p;}
function isCube(set,n){return set.size>0&&cells(cubeOf(set,n)).length===set.size;}
const fixedN=p=>p.replace(/-/g,"").length;
const setCh=(p,i,c)=>p.slice(0,i)+c+p.slice(i+1);
const flipBit=c=>c==="0"?"1":c==="1"?"0":c;
function prod(p){let t="";for(let i=0;i<p.length;i++){if(p[i]==="-")continue;t+=VL[i]+(p[i]==="0"?"'":"");}return t||"1";}
function sum(p){const a=[];for(let i=0;i<p.length;i++){if(p[i]==="-")continue;a.push(VL[i]+(p[i]==="1"?"'":""));}return a.length?"("+a.join("+")+")":"0";}
const term=(form,p)=>form==="SOP"?prod(p):sum(p);
const expr=(form,pats)=>!pats.length?(form==="SOP"?"0":"1"):form==="SOP"?pats.map(prod).join(" + "):pats.map(sum).join("");
const vars=n=>VL.slice(0,n);
const varList=n=>VL.slice(0,n).split("").join(",");

/* ---------- minimization ---------- */
function isSub(p,q){for(let i=0;i<p.length;i++)if(q[i]!=="-"&&q[i]!==p[i])return false;return p!==q;}
function primes(n,on,dc){
  const ok=new Set([...on,...dc]);const all=[];
  (function gen(i,s){if(i===n){all.push(s);return;}for(const c of "01-")gen(i+1,s+c);})(0,"");
  const valid=all.filter(p=>{const cs=cells(p);return cs.every(m=>ok.has(m))&&cs.some(m=>on.has(m));});
  return valid.filter(p=>!valid.some(q=>isSub(p,q)));
}
function minCover(n,on,dc){
  const P=primes(n,on,dc);
  const cov=P.map(p=>new Set(cells(p).filter(m=>on.has(m))));
  const lits=a=>a.reduce((s,p)=>s+fixedN(p),0);
  let best=null;
  (function rec(unc,chosen){
    if(unc.length===0){
      if(!best||chosen.length<best.length||(chosen.length===best.length&&lits(chosen)<lits(best)))best=chosen.slice();
      return;
    }
    if(best&&chosen.length>=best.length)return;
    let cands=null;
    for(const m of unc){
      const c=[];P.forEach((p,i)=>{if(cov[i].has(m))c.push(i);});
      if(!cands||c.length<cands.length)cands=c;
    }
    for(const i of cands)rec(unc.filter(m=>!cov[i].has(m)),[...chosen,P[i]]);
  })(sorted(on),[]);
  return best||[];
}

/* ---------- random functions ---------- */
function normExpr(s){
  s=String(s).replace(/[\u2019\u2018`\u00b4]/g,"'").replace(/\s+/g,"");
  const k=s.lastIndexOf("=");if(k>=0)s=s.slice(k+1);
  return s.toUpperCase();
}
function parseLits(str,ok){
  const lits=[];let i=0;
  while(i<str.length){
    const ch=str[i];
    if(ch==="*"||ch==="."||ch==="\u00b7"){i++;continue;}
    if(!ok.has(ch))return {err:`Unexpected "${ch}". Use the letters ${[...ok].join(", ")} and an apostrophe for NOT.`};
    let k=i+1,neg=false;while(str[k]==="'"){neg=!neg;k++;}
    lits.push({v:VL.indexOf(ch),neg});i=k;
  }
  if(!lits.length)return {err:"A term has no letters."};
  return {lits};
}
function parseExpr(raw,n){
  if(String(raw).length>512)return {err:"Keep the expression below 512 characters."};
  const s=normExpr(raw);
  if(!s)return {err:"Type your answer first."};
  if(s==="0"||s==="1")return {form:"CONST",constant:Number(s),terms:[]};
  const ok=new Set(VL.slice(0,n).split(""));
  if(s.includes("(")||s.includes(")")){
    const terms=[];let i=0;
    while(i<s.length){
      const ch=s[i];
      if(ch==="("){
        const j=s.indexOf(")",i);if(j<0)return {err:"A parenthesis is not closed."};
        const inner=s.slice(i+1,j);if(!inner)return {err:"There are empty parentheses."};
        if(inner.includes("("))return {err:"Parentheses can't be nested here."};
        const t=[];
        for(const part of inner.split("+")){
          if(!part)return {err:"A sum has an empty part (check the + signs)."};
          const r=parseLits(part,ok);if(r.err)return r;
          if(r.lits.length!==1)return {err:`"${part}" inside a sum should be one letter, like A or A'.`};
          t.push(r.lits[0]);
        }
        terms.push(t);i=j+1;
      } else if(ok.has(ch)){
        let k=i+1;while(s[k]==="'")k++;
        const r=parseLits(s.slice(i,k),ok);if(r.err)return r;terms.push(r.lits);i=k;
      } else if(ch==="*"||ch==="."||ch==="\u00b7"){i++;}
      else if(ch==="+")return {err:"In POS, write every sum inside parentheses, like (A+B')(C)."};
      else if(ch===")")return {err:"There is an extra closing parenthesis."};
      else return {err:`Unexpected "${ch}". Use the letters ${[...ok].join(", ")}, ', + and parentheses.`};
    }
    return {form:"POS",terms};
  }
  const parts=s.split("+"),terms=[];
  for(const part of parts){if(!part)return {err:"There is an empty term (check the + signs)."};const r=parseLits(part,ok);if(r.err)return r;terms.push(r.lits);}
  return {form:parts.length>1?"SOP":"ONE",terms};
}
function evalParsed(P,m,n){
  if(P.form==="CONST")return Boolean(P.constant);
  const val=l=>{const b=(m>>(n-1-l.v))&1;return l.neg?1-b:b;};
  if(P.form==="POS")return P.terms.every(t=>t.some(l=>val(l)===1));
  return P.terms.some(t=>t.every(l=>val(l)===1));
}
function costOf(P){
  if(P.form==="CONST")return {t:0,l:0};
  return {t:P.terms.length,l:P.terms.reduce((a,t)=>a+new Set(t.map(x=>x.v+(x.neg?"'":""))).size,0)};
}
const litKey=l=>VL[l.v]+(l.neg?"'":"");
function patLits(form,p){
  const out=[];
  for(let i=0;i<p.length;i++){if(p[i]==="-")continue;const neg=form==="SOP"?p[i]==="0":p[i]==="1";out.push(VL[i]+(neg?"'":""));}
  return out.sort().join(",");
}
function termLits(form,raw,n){
  let s=normExpr(raw);
  if(!s)return null;
  const ok=new Set(VL.slice(0,n).split(""));
  if(form==="POS"){
    s=s.replace(/[()]/g,"");
    const out=[];
    for(const part of s.split("+")){if(!part)return null;const r=parseLits(part,ok);if(r.err||r.lits.length!==1)return null;out.push(litKey(r.lits[0]));}
    return [...new Set(out)].sort().join(",");
  }
  if(/[()+]/.test(s))return null;
  const r=parseLits(s,ok);if(r.err)return null;
  return [...new Set(r.lits.map(litKey))].sort().join(",");
}
function normPat(s){return String(s).replace(/\s+/g,"").replace(/[xX_\u2013\u2014]/g,"-");}


export {bits, pop, sorted, matches, cells, cubeOf, isCube, fixedN, setCh, flipBit, prod, sum, term, expr, vars, varList, isSub, primes, minCover, normExpr, parseLits, parseExpr, evalParsed, costOf, patLits, termLits, normPat};

export function seededRandom(seed) {
  let value=seed>>>0;
  return () => {value=(value+0x6d2b79f5)>>>0;let mixed=value;mixed=Math.imul(mixed^(mixed>>>15),mixed|1);mixed^=mixed+Math.imul(mixed^(mixed>>>7),mixed|61);return ((mixed^(mixed>>>14))>>>0)/4294967296;};
}
