const esc=value=>String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;");
import {bits, pop, sorted, matches, cells, cubeOf, isCube, fixedN, setCh, flipBit, prod, sum, term, expr, vars, varList, isSub, primes, minCover, normExpr, parseLits, parseExpr, evalParsed, costOf, patLits, termLits, normPat, seededRandom} from "./core.js";
import {createReview} from "./review.js";

export function mountVisualizer(scope,bridge){

const LET = "ABCDE";
const $ = s => scope.querySelector(s);
const F = new Set([0,1,2,3,7,9,11,13,15,21,23,24,25,26,27,29,31]);

const G4 = ["00","01","11","10"];
const G8o = ["000","001","011","010","100","101","111","110"];   /* overlay order */
const G8r = ["000","001","011","010","110","111","101","100"];   /* reflection (Gray) order */

const MAPS = {
  o23:{tab:"Overlay",sub:"2 row / 3 column",kind:"overlay",rows:G4,cols:G8o,rv:"AB",cv:"CDE",
    how:"AB runs down the side, CDE across. Picture the C=0 half (left four columns) laid on top of the C=1 half. Cells in the same spot on both halves are neighbours."},
  o32:{tab:"Overlay",sub:"3 row / 2 column",kind:"overlay",rows:G8o,cols:G4,rv:"ABC",cv:"DE",
    how:"ABC runs down the side, DE across. Picture the A=0 half (top four rows) laid on top of the A=1 half. Cells in the same spot on both halves are neighbours."},
  r23:{tab:"Reflection",sub:"2 row / 3 column",kind:"reflect",rows:G4,cols:G8r,rv:"AB",cv:"CDE",
    how:"CDE is in Gray order, so the right four columns mirror the left four. Fold along the dashed line: cells that face each other across it are neighbours."},
  r32:{tab:"Reflection",sub:"3 row / 2 column",kind:"reflect",rows:G8r,cols:G4,rv:"ABC",cv:"DE",
    how:"ABC is in Gray order, so the bottom four rows mirror the top four. Fold along the dashed line: cells that face each other across it are neighbours."}
};

const BASE = [
  {id:"a",cells:[0,1,2,3]},
  {id:"b",cells:[24,25,26,27]},
  {id:"c",cells:[9,11,13,15,25,27,29,31]},
  {id:"d",cells:[21,23,29,31]},
  {id:"e",cells:[3,7,11,15],alt:[7,15,23,31]}
];

const state = {map:"o23", active:new Set(BASE.map(b=>b.id)), focus:"c", alt:false, view:"viz", paperColor:true};

function pattern(cells){
  let p="";
  for(let i=4;i>=0;i--){
    const s=new Set(cells.map(m=>(m>>i)&1));
    p += s.size>1 ? "-" : [...s][0];
  }
  return p;
}
function termOf(p){
  let t="";
  for(let i=0;i<5;i++){ if(p[i]==="-") continue; t += LET[i] + (p[i]==="0"?"'":""); }
  return t;
}
function getLoops(){
  const ls = BASE.map((b,i)=>{
    const cells = (b.alt && state.alt) ? b.alt : b.cells;
    const p = pattern(cells);
    return {id:b.id,i,cells,p,term:termOf(p),set:new Set(cells),color:`var(--l${i})`,hasAlt:!!b.alt};
  });
  ls.forEach((l,k)=>{
    const used=new Set();
    for(let j=0;j<k;j++) if(ls[j].cells.some(m=>l.set.has(m))) used.add(ls[j].off);
    let o=0; while(used.has(o)) o++;
    l.off=o;
  });
  return ls;
}
const bin5 = m => m.toString(2).padStart(5,"0");

function renderTabs(){
  const el=$("#tabs"); el.innerHTML="";
  Object.entries(MAPS).forEach(([k,M],i)=>{
    const b=document.createElement("button");
    b.className="tab"; b.setAttribute("role","tab"); b.setAttribute("aria-selected",String(state.map===k));
    b.innerHTML=`<b>${i+1}. ${M.tab}</b><small>${M.sub}</small>`;
    b.onclick=()=>{state.map=k; state.sel=null; renderAll();};
    el.appendChild(b);
  });
}

function renderMap(mapEl=$("#map"), key=state.map, opts={}){
  const M=MAPS[key], R=M.rows.length, C=M.cols.length, wide=C===8;
  const loops=getLoops();
  const act=opts.paper ? (state.paperColor?loops:[]) : loops.filter(l=>state.active.has(l.id));
  mapEl.innerHTML="";
  mapEl.className=`map ${M.kind} ${wide?"wide":"tall"}`;
  if(!opts.paper) $("#how").textContent=M.how;

  const mt=(r,c)=>parseInt(M.rows[r]+M.cols[c],2);
  const place=(el,row,col,rs=1,cs=1)=>{
    el.style.gridRow=`${row} / span ${rs}`; el.style.gridColumn=`${col} / span ${cs}`; mapEl.appendChild(el);
  };
  const mk=(cls,txt)=>{const d=document.createElement("div");d.className=cls;if(txt!=null)d.textContent=txt;return d;};

  const gl = M.kind==="overlay"
    ? (wide?["C = 0","C = 1"]:["A = 0","A = 1"])
    : ["original","reflected"];

  if(wide){
    place(mk("grp",gl[0]),1,2,1,4);
    place(mk("grp",gl[1]),1,6,1,4);
    place(mk("corner",M.rv+" \\ "+M.cv),2,1);
    M.cols.forEach((lb,c)=>{ const h=mk("hd"+(c===4?" spl":""),lb); place(h,2,c+2); });
    M.rows.forEach((lb,r)=>{ place(mk("hd",lb),r+3,1); });
  } else {
    place(mk("grp",gl[0]),2,1,4,1);
    place(mk("grp",gl[1]),6,1,4,1);
    place(mk("corner",M.rv+" \\ "+M.cv),1,2);
    M.cols.forEach((lb,c)=>{ place(mk("hd",lb),1,c+3); });
    M.rows.forEach((lb,r)=>{ const h=mk("hd"+(r===4?" spt":""),lb); place(h,r+2,2); });
  }

  for(let r=0;r<R;r++){
    for(let c=0;c<C;c++){
      const m=mt(r,c);
      const inL=act.filter(l=>l.set.has(m));
      const el=mk("cell "+(F.has(m)?"one":"zero")+(wide&&c===4?" spl":"")+(!wide&&r===4?" spt":""));
      el.dataset.m=m;
      el.setAttribute("role",opts.paper?"img":"button");
      if(!opts.paper)el.tabIndex=0;
      el.setAttribute("aria-label",`minterm ${m}, value ${F.has(m)?1:0}`);
      el.innerHTML=`<span class="mt">${m}</span><span class="v">${F.has(m)?1:0}</span>`;
      if(inL.length===1){
        el.style.background=`color-mix(in srgb, ${inL[0].color} 20%, var(--cell))`;
      } else if(inL.length>1){
        const stops=inL.map((l,i)=>{
          const col=`color-mix(in srgb, ${l.color} 26%, var(--cell))`;
          return `${col} ${i*7}px ${(i+1)*7}px`;
        }).join(",");
        el.style.background=`repeating-linear-gradient(135deg,${stops})`;
      }
      inL.forEach(l=>{
        const has=(rr,cc)=>rr>=0&&cc>=0&&rr<R&&cc<C&&l.set.has(mt(rr,cc));
        const top=!has(r-1,c), bot=!has(r+1,c), lef=!has(r,c-1), rig=!has(r,c+1);
        const d=l.off*4+1, t=3;
        const add=(css)=>{const b=document.createElement("span");b.className="band";b.style.cssText=css+`;background:${l.color}`;el.appendChild(b);};
        if(top) add(`top:${d}px;height:${t}px;left:${lef?d:0}px;right:${rig?d:0}px`);
        if(bot) add(`bottom:${d}px;height:${t}px;left:${lef?d:0}px;right:${rig?d:0}px`);
        if(lef) add(`left:${d}px;width:${t}px;top:${top?d:0}px;bottom:${bot?d:0}px`);
        if(rig) add(`right:${d}px;width:${t}px;top:${top?d:0}px;bottom:${bot?d:0}px`);
      });
      if(!opts.paper){
        if(state.sel===m) el.classList.add("sel");
        el.onclick=()=>{state.sel=m; showHint(m); renderMap();};
        el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();el.click();}};
      }
      place(el, wide?r+3:r+2, wide?c+2:c+3);
    }
  }
}

function showHint(m){
  const loops=getLoops().filter(l=>l.set.has(m));
  const v=F.has(m)?1:0;
  let txt=`m${m} · ABCDE = ${bin5(m)} · value ${v}`;
  if(v){
    const names=loops.map(l=>l.term).join(", ");
    txt+=`<br><i>covered by ${names}</i>`;
  } else {
    txt+=`<br><i>outside every loop</i>`;
  }
  $("#hint").innerHTML=txt;
}

function renderChips(){
  const loops=getLoops(); const el=$("#chips"); el.innerHTML="";
  loops.forEach(l=>{
    const li=document.createElement("li");
    const b=document.createElement("button");
    b.className="chip"+(state.focus===l.id?" focus":"");
    b.style.setProperty("--c",l.color);
    b.setAttribute("aria-pressed",String(state.active.has(l.id)));
    b.innerHTML=`<span class="sw"></span><span class="term">${l.term}</span><span class="cl">${l.cells.join(", ")}</span>`;
    b.onclick=()=>{
      if(state.active.has(l.id)){ state.active.delete(l.id); }
      else { state.active.add(l.id); }
      state.focus=l.id;
      renderAll();
    };
    li.appendChild(b); el.appendChild(li);
  });
}

function renderDetail(){
  const loops=getLoops();
  const l=loops.find(x=>x.id===state.focus)||loops[0];
  const M=MAPS[state.map];
  const wide=M.cols.length===8;
  const idx = m=>{
    for(let r=0;r<M.rows.length;r++){
      for(let c=0;c<M.cols.length;c++){
        if(parseInt(M.rows[r]+M.cols[c],2)===m) return {r,c};
      }
    }
  };
  const halves=new Set(l.cells.map(m=>{const p=idx(m);return (wide?p.c:p.r)<4?0:1;}));
  let where;
  if(halves.size===1){
    where = M.kind==="overlay"
      ? "Stays inside one half of the map, no overlay needed."
      : "Stays on one side of the mirror line.";
  } else {
    where = M.kind==="overlay"
      ? `Uses both halves: the ${wide?"C=0":"A=0"} half overlaps the ${wide?"C=1":"A=1"} half, so the loop is drawn in both and they count as one group.`
      : "Crosses the mirror line: cells facing each other across the dashed line join into one group.";
  }
  const rows=LET.split("").map((ch,i)=>{
    const s=new Set(l.cells.map(m=>(m>>(4-i))&1));
    if(s.size>1) return `<li class="drop"><b>${ch}</b><span>takes 0 and 1, so it drops out</span></li>`;
    const v=[...s][0];
    return `<li class="keep"><b>${ch}</b><span>always ${v}, so it stays as ${ch}${v?"":"'"}</span></li>`;
  }).join("");
  $("#detail").innerHTML=`
    <p class="loopline">LOOP ${l.cells.join(",")}: ${l.term}</p>
    <div class="pat">ABCDE &nbsp;${l.p}</div>
    <ul class="vars">${rows}</ul>
    <p class="note">${where}</p>
    ${l.hasAlt?`<button class="btn swap" id="swap">Use ${state.alt?"A'DE":"CDE"} instead</button>
      <p class="note" style="margin-top:8px">Minterm 7 is the only cell with a choice. A'DE and CDE both have three literals, so either answer is correct.</p>`:""}
  `;
  const sw=$("#swap"); if(sw) sw.onclick=()=>{state.alt=!state.alt; renderAll();};
}

function renderSop(){
  const loops=getLoops();
  $("#sop").innerHTML = "F = " + loops.map(l=>`<span class="t" style="--c:${l.color}">${l.term}</span>`).join('<span class="op">+</span>');
}


function runs(idxs){
  const a=[...new Set(idxs)].sort((x,y)=>x-y), out=[];
  a.forEach(i=>{ const last=out[out.length-1]; if(last && last[last.length-1]===i-1) last.push(i); else out.push([i]); });
  return out;
}
function whereText(l,key){
  const M=MAPS[key], wide=M.cols.length===8;
  const ps=l.cells.map(m=>{
    for(let r=0;r<M.rows.length;r++) for(let c=0;c<M.cols.length;c++) if(parseInt(M.rows[r]+M.cols[c],2)===m) return {r,c};
  });
  const rr=runs(ps.map(p=>p.r)), cc=runs(ps.map(p=>p.c));
  const fmt=(rs,labels)=>rs.map(run=>run.map(i=>labels[i]).join(", ")).join("  +  ");
  const halves=new Set(ps.map(p=>(wide?p.c:p.r)<4?0:1));
  let tag="";
  if(halves.size>1) tag = M.kind==="overlay" ? "both halves: draw it in each half" : "crosses the mirror line";
  return `${M.rv} = ${fmt(rr,M.rows)}  ·  ${M.cv} = ${fmt(cc,M.cols)}`+(tag?`\n   (${tag})`:"");
}
function workText(l){ return "ABCDE  "+l.p; }
function renderPaper(){
  const loops=getLoops();
  $("#pp-given").textContent="F(A,B,C,D,E) = ∑m(0, 1, 2, 3, 7, 9, 11, 13, 15, 21, 23, 24, 25, 26, 27, 29, 31)\nNo don't cares: every blank cell is 0.";
  const wrap=$("#pp-maps"); wrap.innerHTML="";
  Object.entries(MAPS).forEach(([k,M],i)=>{
    const sec=document.createElement("section"); sec.className="card pp-map";
    const h=document.createElement("h3");
    h.textContent=`KMAP ${i+1}: USING ${M.tab.toUpperCase()} MAP, ${M.sub.toUpperCase().replace("COLUMN","COLUMN")} VARIABLE LAYOUT`;
    const holder=document.createElement("div");
    const ul=document.createElement("ul"); ul.className="pp-where";
    loops.forEach(l=>{
      const li=document.createElement("li"); li.style.setProperty("--c",l.color);
      li.innerHTML=`<b>LOOP ${l.cells.join(",")}: ${l.term}</b><br><span class="tag"></span>`;
      li.querySelector(".tag").style.whiteSpace="pre-wrap";
      li.querySelector(".tag").textContent=whereText(l,k)+"\n"+workText(l);
      ul.appendChild(li);
    });
    sec.append(h,holder,ul); wrap.appendChild(sec);
    renderMap(holder,k,{paper:true});
  });
  $("#pp-final").textContent = "MINIMIZED SOP: F = " + loops.map(l=>l.term).join(" + ");
  const cb=$("#pp-color"); cb.textContent="Color loops: "+(state.paperColor?"on":"off"); cb.setAttribute("aria-pressed",String(state.paperColor));
}
function setView(v){
  state.view=v;
  $("#viz").hidden = v!=="viz"; $("#paper").hidden = v!=="paper"; $("#prep").hidden = v!=="prep";
  $("#v-viz").setAttribute("aria-selected",String(v==="viz"));
  $("#v-paper").setAttribute("aria-selected",String(v==="paper"));
  $("#v-prep").setAttribute("aria-selected",String(v==="prep"));
  if(v==="paper") renderPaper();
  if(v==="prep" && bridge.renderPrep) bridge.renderPrep();
}
$("#v-viz").onclick=()=>setView("viz");
$("#v-paper").onclick=()=>setView("paper");
$("#v-prep").onclick=()=>setView("prep");
$("#pp-color").onclick=()=>{state.paperColor=!state.paperColor; renderPaper();};
function renderAll(){ renderTabs(); renderMap(); renderChips(); renderDetail(); renderSop(); if(state.view==="paper") renderPaper(); }

$("#all").onclick=()=>{BASE.forEach(b=>state.active.add(b.id)); renderAll();};
$("#none").onclick=()=>{state.active.clear(); renderAll();};
renderAll();

return {setView,renderAll,state,BASE,F,MAPS};

}

export function mountPractice(scope,bridge,runtime){
const {random,beginSeed,scheduleSave}=runtime;


"use strict";
const $=s=>scope.querySelector(s);
const VL="ABCDE";
const G4=["00","01","11","10"];
const G8o=["000","001","011","010","100","101","111","110"];
const G8r=["000","001","011","010","110","111","101","100"];
const LAYOUTS={
  k4:{kind:"k4",rows:G4,cols:G4,rv:"AB",cv:"CD",name:"4-variable map"},
  k4h:{kind:"k4",rows:G4,cols:G4,rv:"BC",cv:"DE",name:"half of a 5-variable map"},
  k2:{kind:"k4",rows:["0","1"],cols:["0","1"],rv:"A",cv:"B",name:"2-variable map (A/B)"},
  k3r:{kind:"k4",rows:G4,cols:["0","1"],rv:"AB",cv:"C",name:"3-variable map, 2 rows/1 column variable layout (AB/C)"},
  k3c:{kind:"k4",rows:["0","1"],cols:G4,rv:"A",cv:"BC",name:"3-variable map, 1 row/2 column variable layout (A/BC)"},
  o23:{kind:"overlay",rows:G4,cols:G8o,rv:"AB",cv:"CDE",name:"overlay map, 2 row/3 column variable layout"},
  o32:{kind:"overlay",rows:G8o,cols:G4,rv:"ABC",cv:"DE",name:"overlay map, 3 row/2 column variable layout"},
  r23:{kind:"reflect",rows:G4,cols:G8r,rv:"AB",cv:"CDE",name:"reflection map, 2 row/3 column variable layout"},
  r32:{kind:"reflect",rows:G8r,cols:G4,rv:"ABC",cv:"DE",name:"reflection map, 3 row/2 column variable layout"}
};
const TOPICS={
  k23sop:{label:"2-3 var SOP",n:3,form:"SOP",small:true},
  k23pos:{label:"2-3 var POS",n:3,form:"POS",small:true},
  k4sop:{label:"4-var SOP",n:4,form:"SOP"},
  k4pos:{label:"4-var POS",n:4,form:"POS"},
  o5:{label:"5-var Overlay",n:5,form:"SOP",kind:"overlay"},
  r5:{label:"5-var Reflection",n:5,form:"SOP",kind:"reflect"},
  design:{label:"Design problems",n:4,form:"SOP",design:true}
};

/* ---------- helpers ---------- */
const rnd=n=>Math.floor(random()*n);
const pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
function randCube(n,lo,hi){
  const k=lo+rnd(hi-lo+1);
  const idx=shuffle([...Array(n).keys()]).slice(0,k);
  const p=Array(n).fill("-");idx.forEach(i=>{p[i]=pick(["0","1"]);});
  return p.join("");
}
function randTarget(n){
  if(n===2){return new Set(shuffle([0,1,2,3]).slice(0,1+rnd(3)));}
  if(n===3){for(;;){const k=1+rnd(2),s3=new Set();for(let j=0;j<k;j++)cells(randCube(3,1,2)).forEach(m=>s3.add(m));if(random()<.4)s3.add(rnd(8));if(s3.size>=2&&s3.size<=6)return s3;}}
  for(;;){
    const k=2+rnd(3),s=new Set();
    for(let j=0;j<k;j++)cells(randCube(n,n===4?1:2,n===4?3:3)).forEach(m=>s.add(m));
    if(random()<.5)s.add(rnd(1<<n));
    if(s.size>=5&&s.size<=(1<<n)-5)return s;
  }
}

/* ---------- mini map ---------- */
function miniMap(key,valueOf,hl,off){
  off=off||0;
  const Lc=LAYOUTS[key],R=Lc.rows.length,C=Lc.cols.length,wide=C===8;
  const el=document.createElement("div");
  el.className="qm "+Lc.kind+(wide?" qwide":" qtall")+(C<=2?" qsmall":"");
  el.style.gridTemplateColumns=`46px repeat(${C},minmax(0,1fr))`;
  const add=(cls,txt)=>{const d=document.createElement("div");d.className=cls;if(txt!=null)d.textContent=txt;el.appendChild(d);return d;};
  add("qh").textContent=Lc.rv+"\\"+Lc.cv;
  Lc.cols.forEach((c,j)=>add("qh"+(wide&&j===4?" qsl":""),c));
  Lc.rows.forEach((r,i)=>{
    add("qh"+(!wide&&i===4?" qst":""),r);
    Lc.cols.forEach((c,j)=>{
      const m=parseInt(r+c,2)+off,v=valueOf(m);
      const d=add("qc"+(v==="0"?" z":v==="x"?" x":"")+(hl&&hl.has(m)?" hl":"")+(wide&&j===4?" qsl":"")+(!wide&&i===4?" qst":""));
      d.innerHTML=`<span class="qn">${m}</span><span class="qv">${v}</span>`;
    });
  });
  const wrap=document.createElement("div");wrap.className="map-scroll";wrap.tabIndex=0;wrap.setAttribute("aria-label","Karnaugh map; scroll horizontally for all columns");wrap.appendChild(el);
  const cap=document.createElement("p");cap.className="qcap";
  cap.textContent=Lc.kind==="overlay"?"Solid line: the two overlay halves.":Lc.kind==="reflect"?"Dashed line: the mirror line.":"";
  if(cap.textContent)wrap.appendChild(cap);
  return wrap;
}

/* ---------- interactive quiz engine ---------- */
function layoutFor(T){if(T.n===4)return"k4";return T.kind==="overlay"?pick(["o23","o32"]):pick(["r23","r32"]);}
const LCOL=["var(--l1)","var(--l2)","var(--l0)","var(--l4)","var(--l3)"];
const lcol=i=>LCOL[i%LCOL.length];
const CYC2={"":"1","1":"0","0":"x","x":""};

function ivMap(key,o){
  const Lc=LAYOUTS[key],C=Lc.cols.length,wide=C===8;
  const el=document.createElement("div");
  el.className="qm iv "+Lc.kind+(wide?" qwide":" qtall")+(C<=2?" qsmall":"");
  el.style.gridTemplateColumns=`46px repeat(${C},minmax(0,1fr))`;
  const hd=(cls,txt)=>{const d=document.createElement("div");d.className=cls;d.textContent=txt;el.appendChild(d);};
  hd("qh",Lc.rv+"\\"+Lc.cv);
  Lc.cols.forEach((c,j)=>hd("qh"+(wide&&j===4?" qsl":""),c));
  Lc.rows.forEach((r,i)=>{
    hd("qh"+(!wide&&i===4?" qst":""),r);
    Lc.cols.forEach((c,j)=>{
      const m=parseInt(r+c,2);
      const b=document.createElement(o.tap?"button":"div");
      b.className="qc ivc "+(o.cls?o.cls(m):"")+(wide&&j===4?" qsl":"")+(!wide&&i===4?" qst":"");
      b.dataset.m=m;
      const showN=o.nums!==false||(o.showNum&&o.showNum(m));
      b.innerHTML=(showN?`<span class="qn">${m}</span>`:"")+`<span class="qv">${esc(o.text?o.text(m):"")}</span>`;
      if(o.style){const st=o.style(m);if(st)b.style.background=st;}
      if(o.tap){b.type="button";b.onclick=()=>o.tap(m);b.setAttribute("aria-label",`Minterm ${m}, ${Lc.rows[i]}${Lc.cols[j]}, ${o.text?o.text(m)||"blank":"blank"}`);b.setAttribute("aria-pressed",String(b.classList.contains("isel")));}
      el.appendChild(b);
    });
  });
  const wrap=document.createElement("div");wrap.className="map-scroll";wrap.tabIndex=0;wrap.setAttribute("aria-label","Karnaugh map; scroll horizontally for all columns");wrap.appendChild(el);
  const cap=document.createElement("p");cap.className="qcap";
  cap.textContent=Lc.kind==="overlay"?"Solid line: the two overlay halves.":Lc.kind==="reflect"?"Dashed line: the mirror line.":"";
  if(cap.textContent)wrap.appendChild(cap);
  return wrap;
}

/* ---- typed answers ---- */
/* ---- scoring: a part is worth 1 if solved within 2 checks, 0.5 after that, 0 if revealed ---- */
function mkPart(){return {tries:0,done:false,revealed:false,get pts(){return this.revealed?0:(this.done?(this.tries<=2?1:0.5):0);}};}
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function btn(txt,fn,solid){const b=el("button","btn"+(solid?" solid":""));b.type="button";b.textContent=txt;b.onclick=fn;return b;}
function tbar(...bs){const d=el("div","pills tbar");bs.forEach(b=>b&&d.appendChild(b));return d;}
function fbox(){const f=el("div","fb");f.setAttribute("role","status");f.setAttribute("aria-live","polite");f.hidden=true;return f;}
function say(f,ok,html){f.hidden=false;f.className="fb "+(ok===true?"good":ok===false?"bad":"");f.innerHTML=html;}

function probText(n,on,dc,asTable,form="SOP"){
  if(asTable)return "";
  return `F(${varList(n)}) = ${form==="POS"?"∏M":"∑m"}(${sorted(on).join(", ")})`+(dc.size?` + d(${sorted(dc).join(", ")})`:"");
}
function solutionText(form,n,cover,on,dc){
  const lines=cover.map(p=>{
    const cs=cells(p).filter(m=>on.has(m)||dc.has(m));
    if(form==="SOP")return `LOOP ${cs.join(",")}: ${prod(p)}\n${vars(n)}\n${p}\n${prod(p)}`;
    const f=[...p].map(flipBit).join("");
    return `LOOP ${cs.join(",")}: ${sum(p).slice(1,-1)}\n${vars(n)}\n${p}\n${f}\n${sum(p).slice(1,-1)}`;
  });
  return lines.join("\n\n")+`\n\nMINIMIZED ${form}: F = ${expr(form,cover)}`;
}

/* ---- question: full solve (map, loops, answer) ---- */
function layoutForN(T,n){if(n===2)return"k2";if(n===3)return pick(["k3r","k3c"]);if(n===4)return"k4";return T.kind==="overlay"?pick(["o23","o32"]):pick(["r23","r32"]);}
function cfgFor(tk){const T=TOPICS[tk];const n=T.small?(random()<.3?2:3):T.n;return {T,n,form:T.form,lk:layoutForN(T,n)};}
function randProblem(n){
  const N=1<<n,lim={2:[1,2,1],3:[1,3,2],4:[2,4,3],5:[2,5,3]}[n];
  let on,dc,off,cover,tries=0;
  for(;;){
    on=randTarget(n);dc=new Set();
    const pdc=n===4?.45:n===3?.3:0;
    if(random()<pdc)shuffle([...Array(N).keys()].filter(m=>!on.has(m))).slice(0,1+rnd(n===4?3:1)).forEach(m=>dc.add(m));
    off=new Set([...Array(N).keys()].filter(m=>!on.has(m)&&!dc.has(m)));
    cover=minCover(n,on,dc);
    if(cover.length>=lim[0]&&cover.length<=lim[1]&&cover.every(p=>fixedN(p)>=1)&&off.size>=lim[2])break;
    if(++tries>400)break;
  }
  return {on,dc,cover};
}
function mountSolve(host,P,finish,base){
  base=base||1;
  const {n,form,lk,on,dc,cover}=P,N=1<<n;
  const off=new Set([...Array(N).keys()].filter(m=>!on.has(m)&&!dc.has(m)));
  const target=form==="SOP"?"1":"0";
  const expect=m=>dc.has(m)?"x":on.has(m)?target:(form==="SOP"?"0":"1");
  const minT=cover.length,minL=cover.reduce((a,p)=>a+fixedN(p),0);
  const want=m=>form==="SOP"?on.has(m):off.has(m);
  const parts=[mkPart(),mkPart(),mkPart()];
  const s1=el("section","stage");host.appendChild(s1);
  const vals={},st2={loops:[],sel:new Set()};
  let s2,s3,ans="",sent=false;
  function draw1(showWrong){
    s1.innerHTML="";
    s1.appendChild(el("h3",null,`${base}. Fill in the K-map`));
    const locked=parts[0].done||parts[0].revealed;
    s1.appendChild(el("p","dcnote",locked?"Map complete.":`Tap a cell to cycle: blank, 1, 0, x.${form==="POS"?" Group the original function’s 0s; the truth table is not inverted.":""}`));
    s1.appendChild(ivMap(lk,{text:m=>locked?expect(m):(vals[m]||""),cls:m=>{const v=locked?expect(m):(vals[m]||"");return (v==="0"?"z ":v==="x"?"x ":"")+(showWrong&&!locked&&(vals[m]||"")!==expect(m)?"wrongc":"");},tap:locked?null:(m=>{vals[m]=CYC2[vals[m]||""];draw1(false);})}));
    if(!locked){
      s1.appendChild(tbar(
        btn("Fill blanks with 0",()=>{for(let m=0;m<N;m++)if(!vals[m])vals[m]="0";draw1(false);}),
        btn("Fill blanks with 1",()=>{for(let m=0;m<N;m++)if(!vals[m])vals[m]="1";draw1(false);}),
        btn("Check map",()=>{
          parts[0].tries++;
          const wrong=[...Array(N).keys()].filter(m=>(vals[m]||"")!==expect(m));
          if(!wrong.length){parts[0].done=true;draw1(false);openStage2();return;}
          draw1(parts[0].tries>=3);
          say(s1.querySelector(".fb"),false,`${wrong.length} cell${wrong.length>1?"s are":" is"} wrong or blank.`+(parts[0].tries>=3?" They are marked in red.":" Check again after fixing (wrong cells get marked from the 3rd check)."));
        },true),
        btn("Show map",()=>{parts[0].revealed=true;draw1(false);openStage2();})
      ));
    }
    s1.appendChild(fbox());
  }
  function openStage2(){if(s2)return;s2=el("section","stage");host.appendChild(s2);draw2();}
  function loopStyle(m){
    const ls=st2.loops.map((L,i)=>({L,i})).filter(o=>o.L.cells.has(m));
    if(!ls.length)return "";
    if(ls.length===1)return `color-mix(in srgb, ${lcol(ls[0].i)} 26%, var(--cell))`;
    return "repeating-linear-gradient(135deg,"+ls.map((o,k)=>`color-mix(in srgb, ${lcol(o.i)} 30%, var(--cell)) ${k*7}px ${(k+1)*7}px`).join(",")+")";
  }
  function draw2(msgs){
    s2.innerHTML="";
    s2.appendChild(el("h3",null,`${base+1}. Circle the loops`));
    const locked=parts[1].done||parts[1].revealed;
    s2.appendChild(el("p","dcnote",locked?"Loops complete.":`Tap cells to select a loop, then press Add loop. Type each loop's ${vars(n)} pattern (use - for a letter that changes) and its ${form==="SOP"?"product":"sum"} term.`));
    s2.appendChild(ivMap(lk,{text:m=>expect(m),cls:m=>{const v=expect(m);return (v==="0"?"z ":v==="x"?"x ":"")+(st2.sel.has(m)?"isel":"");},style:loopStyle,tap:locked?null:(m=>{st2.sel.has(m)?st2.sel.delete(m):st2.sel.add(m);draw2();})}));
    if(!locked)s2.appendChild(tbar(
      btn("Add loop",()=>{if(!st2.sel.size)return;st2.loops.push({cells:new Set(st2.sel),pat:"",term:""});st2.sel.clear();draw2();},true),
      btn("Clear selection",()=>{st2.sel.clear();draw2();})
    ));
    const list=el("div","loops");
    st2.loops.forEach((L,i)=>{
      const row=el("div","loopr");row.style.setProperty("--c",lcol(i));
      row.appendChild(el("div","lhead",`<span class="sw"></span><b>Loop ${i+1}</b> <span class="lcells">cells ${sorted(L.cells).join(", ")}</span>`));
      const inp=el("div","linp");
      const pi=el("input");pi.maxLength=8;pi.placeholder=`${vars(n)} pattern, e.g. ${"-1-1-".slice(0,n)}`;pi.value=L.pat;pi.disabled=locked;pi.oninput=()=>{L.pat=pi.value;};pi.setAttribute("aria-label",`Loop ${i+1} pattern`);
      const ti=el("input");ti.maxLength=100;ti.placeholder=form==="SOP"?"term, e.g. B":"term, e.g. (A'+C)";ti.value=L.term;ti.disabled=locked;ti.oninput=()=>{L.term=ti.value;};ti.setAttribute("aria-label",`Loop ${i+1} term`);
      inp.appendChild(pi);inp.appendChild(ti);
      if(!locked){const rb=btn("Remove",()=>{st2.loops.splice(i,1);draw2();});rb.classList.add("small");inp.appendChild(rb);}
      row.appendChild(inp);
      if(msgs&&msgs[i])row.appendChild(el("div","lmsg "+(msgs[i].ok?"ok":"no"),esc(msgs[i].text)));
      list.appendChild(row);
    });
    s2.appendChild(list);
    if(!locked)s2.appendChild(tbar(btn("Check loops",checkLoops,true),btn("Show a solution",()=>{
      parts[1].revealed=true;
      st2.loops=cover.map(p=>({cells:new Set(cells(p)),pat:p,term:term(form,p)}));st2.sel.clear();draw2();openStage3();
    })));
    s2.appendChild(fbox());
  }
  function checkLoops(){
    parts[1].tries++;
    const tgt=[...Array(N).keys()].filter(m=>expect(m)===target);
    const msgs=st2.loops.map(L=>{
      const cs=sorted(L.cells),size=cs.length;
      const bad=cs.filter(m=>expect(m)!==target&&expect(m)!=="x");
      if(bad.length)return {ok:false,text:`Includes ${bad.join(", ")}, which ${bad.length>1?"are":"is"} not ${target}.`};
      if(cs.every(m=>expect(m)==="x"))return {ok:false,text:"A loop made only of x's is not needed."};
      if(size&(size-1))return {ok:false,text:`${size} cells is not a power of 2.`};
      if(!isCube(L.cells,n))return {ok:false,text:"These cells don't share a fixed pattern, so they are not one loop."};
      const p=cubeOf(L.cells,n);
      if(normPat(L.pat)!==p)return {ok:false,text:"The loop is valid, but the pattern is not right. Write 0 or 1 for letters that stay the same and - for letters that change."};
      if(termLits(form,L.term,n)!==patLits(form,p))return {ok:false,text:form==="SOP"?"Pattern is right, but the term doesn't match it (1 = letter, 0 = letter').":"Pattern is right, but the sum doesn't match it. Flip the pattern first, then 1 = letter and 0 = letter'."};
      return {ok:true,text:"Valid loop, pattern and term correct."};
    });
    const f=()=>s2.querySelector(".fb");
    if(!st2.loops.length){draw2();say(f(),false,"Add at least one loop first.");return;}
    if(msgs.some(x=>!x.ok)){draw2(msgs);say(f(),false,"Fix the loops marked below.");return;}
    const unc=tgt.filter(m=>!st2.loops.some(L=>L.cells.has(m)));
    if(unc.length){draw2(msgs);say(f(),false,`Not covered yet: cell${unc.length>1?"s":""} ${unc.join(", ")}.`);return;}
    const red=st2.loops.findIndex((L,i)=>tgt.filter(m=>L.cells.has(m)).every(m=>st2.loops.some((K,j)=>j!==i&&K.cells.has(m))));
    const T2=st2.loops.length,L2=st2.loops.reduce((a,L)=>a+fixedN(cubeOf(L.cells,n)),0);
    if(T2>minT||L2>minL){
      draw2(msgs);
      say(f(),false,(red>=0?`Loop ${red+1} is redundant: every ${target} in it is already covered. `:"")+`Everything is covered, but it is not minimal yet. The minimum is ${minT} loop${minT>1?"s":""} with ${minL} letter${minL>1?"s":""} in total (you have ${T2} loops, ${L2} letters). Make loops bigger or use fewer.`);
      return;
    }
    parts[1].done=true;draw2(msgs);say(s2.querySelector(".fb"),true,"All loops are correct and minimal.");openStage3();
  }
  function openStage3(){if(s3)return;s3=el("section","stage");host.appendChild(s3);draw3();}
  function draw3(){
    s3.innerHTML="";
    s3.appendChild(el("h3",null,`${base+2}. Write the answer`));
    const locked=parts[2].done||parts[2].revealed;
    const row=el("div","ansrow");
    row.appendChild(el("span","pre",`MINIMIZED ${form}: ${P.out||"F"} =`));
    const inp=el("input");inp.maxLength=512;inp.placeholder=form==="SOP"?"e.g. A'B + C":"e.g. (A+B')(C)";inp.value=ans;inp.disabled=locked;inp.oninput=()=>{ans=inp.value;};inp.setAttribute("aria-label","Your answer");
    inp.onkeydown=e=>{if(e.key==="Enter")checkAns();};
    row.appendChild(inp);s3.appendChild(row);
    if(!locked)s3.appendChild(tbar(btn("Check answer",checkAns,true),btn("Show answer",()=>{parts[2].revealed=true;ans=expr(form,cover);draw3();say(s3.querySelector(".fb"),null,`Answer: <code>${esc(expr(form,cover))}</code>`);done();})));
    s3.appendChild(fbox());
  }
  function checkAns(){
    const f=()=>s3.querySelector(".fb");
    const R=parseExpr(ans,n);
    if(R.err){say(f(),false,esc(R.err));return;}
    parts[2].tries++;
    if(form==="SOP"&&R.form==="POS"){say(f(),false,"That is written as POS. The question asks for SOP: products joined with +.");return;}
    if(form==="POS"&&R.form==="SOP"){say(f(),false,"That is written as SOP. The question asks for POS: sums in parentheses, side by side.");return;}
    let bad=-1;
    for(let m=0;m<N;m++){if(dc.has(m))continue;if(evalParsed(R,m,n)!==want(m)){bad=m;break;}}
    if(bad>=0){say(f(),false,`Not equal to the function yet: at cell ${bad} your expression gives ${evalParsed(R,bad,n)?1:0}, but it should give ${want(bad)?1:0}.`+(form==="POS"?" The expression must equal the displayed original function on every care row.":""));return;}
    const c=costOf(R);
    if(c.t>minT||c.l>minL){say(f(),false,`Correct function, but not minimized: the minimum is ${minT} term${minT>1?"s":""} with ${minL} letter${minL>1?"s":""} (yours: ${c.t} terms, ${c.l} letters).`);return;}
    parts[2].done=true;draw3();say(s3.querySelector(".fb"),true,"Correct and minimized.");done();
  }
  function done(){if(sent)return;sent=true;finish(parts.reduce((a,p)=>a+p.pts,0),parts.map(p=>p.pts));}
  draw1(false);
  return {vals,st2,setAns:v=>{ans=v;},checkAns,checkLoops,parts,expect,stage:()=>[!!s2,!!s3]};
}
function genSolve(tk){
  const CF=cfgFor(tk),n=CF.n,form=CF.form,lk=CF.lk;
  const {on,dc,cover}=randProblem(n);
  const asTable=n<=4&&random()<.35;
  const q={topic:tk,kind:"Solve",max:3,on,dc,cover,lk,form,n,
    prompt:`Using the ${LAYOUTS[lk].name}, find the minimized ${form} of `+(asTable?`the function in this truth table${dc.size?" (x = don't care)":""}.`:`<code>${esc(probText(n,on,dc,false,form))}</code>.`)+
      (form==="POS"?` Group the 0 rows named by ∏M. Keep the original truth-table values.`:""),
    solution:solutionText(form,n,cover,on,dc)};
  q.render=(host,finish)=>{
    if(asTable)host.appendChild(ttTable(form==="POS"?new Set([...Array(1<<n).keys()].filter(m=>!on.has(m)&&!dc.has(m))):on,dc,n));
    q._test=mountSolve(host,{n,form,lk,on,dc,cover},finish);
  };
  return q;
}

/* ---- truth table fill (shared) ---- */
function mountTT(host,pr,finish,title){
  const part=mkPart(),vals=pr.exp.map(r=>r.map(()=>""));let showWrong=false,locked=false;
  const box=el("section",title?"stage first":"tts");host.appendChild(box);
  if(title)box.appendChild(el("h3",null,title));
  const th=el("div","btw");box.appendChild(th);
  function draw(){
    th.innerHTML="";
    const t=el("table","tt btt");
    let h=`<tr><th>#</th>`;vars(pr.n).split("").forEach(x=>h+=`<th>${x}</th>`);pr.outs.forEach(o=>h+=`<th class="oh">${esc(o)}</th>`);t.innerHTML=h+"</tr>";
    pr.exp.forEach((r,m)=>{
      const tr=el("tr");let hh=`<td>${m}</td>`;bits(m,pr.n).split("").forEach(b=>hh+=`<td>${b}</td>`);tr.innerHTML=hh;
      r.forEach((ev,j)=>{
        const td=el("td","in"),b=el("button","cy");b.type="button";const v=vals[m][j];b.textContent=v===""?"\u00b7":v;
        b.dataset.row=m;b.dataset.output=j;
        b.setAttribute("aria-label",`Row ${m}, output ${pr.outs[j]}, ${v===""?"blank":v==="x"?"don't care (x)":`value ${v}`}`);
        if(v==="x")b.classList.add("vx");
        if(locked)b.classList.add("good");else if(showWrong&&v!==ev)b.classList.add("wrong");
        b.disabled=locked;b.onclick=()=>{vals[m][j]=CYC[vals[m][j]];draw();};
        td.appendChild(b);tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    th.appendChild(t);
  }
  draw();
  box.appendChild(el("p","dcnote","Tap a cell to cycle: blank, 0, 1, x."));
  const f=fbox();
  const bar=tbar(btn("Check",()=>{
    part.tries++;
    let wrong=0;pr.exp.forEach((r,m)=>r.forEach((ev,j)=>{if(vals[m][j]!==ev)wrong++;}));
    if(!wrong){part.done=true;locked=true;draw();bar.remove();say(f,true,"Correct.");finish(part.pts,[part.pts]);return;}
    showWrong=part.tries>=3;draw();
    say(f,false,`${wrong} cell${wrong>1?"s are":" is"} wrong or blank.`+(showWrong?" They are marked in red.":" Wrong cells get marked from the 3rd check."));
  },true),btn("Hint",()=>say(f,null,"Hint: "+esc(pr.hint))),btn("Show answer",()=>{part.revealed=true;pr.exp.forEach((r,m)=>r.forEach((ev,j)=>{vals[m][j]=ev;}));locked=true;draw();bar.remove();say(f,null,"Answer shown.");finish(0,[0]);}));
  box.appendChild(bar);box.appendChild(f);
  return {vals,check:()=>bar.querySelector(".btn.solid").click()};
}

/* ---- question: design problem (words -> truth table -> K-map -> answer) ---- */
function genDesign(tk){
  const W=pick(WORD),n=W.n;
  const exp=[...Array(1<<n).keys()].map(d=>W.fn(d));
  const pr={kind:"Word problem",title:W.title,n,outs:W.outs,exp,prompt:W.text,hint:W.hint,explain:""};
  const cand=W.outs.map((_,j)=>j).filter(j=>{const col=exp.map(r=>r[j]);return col.includes("1")&&col.includes("0");});
  const j=pick(cand),out=W.outs[j];
  const on=new Set(),dc=new Set();exp.forEach((r,m)=>{if(r[j]==="1")on.add(m);else if(r[j]==="x")dc.add(m);});
  const form=pick(["SOP","POS"]),lk=n===3?pick(["k3r","k3c"]):"k4";
  const target=form==="POS"?new Set([...Array(1<<n).keys()].filter(m=>!on.has(m)&&!dc.has(m))):on;
  const cover=minCover(n,target,dc);
  const q={topic:tk,kind:"Design",max:4,pr,out,on,dc,cover,n,form,lk,
    prompt:`<b>${esc(W.title)}.</b> ${esc(W.text)} Build the truth table, then find the minimized ${form} of output <b>${esc(out)}</b> using the ${LAYOUTS[lk].name}.`+(form==="POS"?" For POS, group the zeros of the original output.":""),
    solution:`Truth table, read as lists:\n${W.outs.map((_,k)=>listsFor(pr,k)).join("\n")}\n\nK-map for ${out}:\n`+solutionText(form,n,cover,target,dc).replace(/MINIMIZED (SOP|POS): F =/,`MINIMIZED $1: ${out} =`)};
  q.render=(host,finish)=>{
    let ttPts=0;
    const t=mountTT(host,pr,p=>{
      ttPts=p;
      host.appendChild(el("p","dcnote stagenote",`Now the K-map for output ${esc(out)}: copy its original column and group ${form==="POS"?"the zeros":"the ones"}.`));
      q._solve=mountSolve(host,{n,form,lk,on:target,dc,cover,out},p2=>finish(ttPts+p2),2);
    },"1. Build the truth table");
    q._test={tt:t};
  };
  return q;
}

/* ---- question: read one loop ---- */
function genLoopTerm(tk){
  const CF=cfgFor(tk),n=CF.n,form=CF.form,lk=CF.lk;
  const p=randCube(n,n<=4?1:2,n-1),cs=new Set(cells(p)),val=form==="SOP"?"1":"0";
  const q={topic:tk,kind:"Read a loop",max:1,p,
    prompt:`The highlighted cells (all ${val}s${form==="POS"?", on the original function’s map":""}) form one loop on this ${LAYOUTS[lk].name}. Write its ${vars(n)} pattern and its ${form==="SOP"?"product":"sum"} term.`,
    solution:`${vars(n)}  ${p}`+(form==="POS"?`\nflip   ${[...p].map(flipBit).join("")}`:"")+`\nTerm = ${term(form,p)}`};
  q.render=(host,finish)=>{
    const part=mkPart();let pat="",trm="";
    host.appendChild(ivMap(lk,{text:m=>cs.has(m)?val:"",cls:m=>cs.has(m)?"hl":""}));
    const row=el("div","linp wide");
    const pi=el("input");pi.maxLength=8;pi.placeholder=`pattern, e.g. ${n===4?"-1-1":"-1--1"}`;pi.oninput=()=>{pat=pi.value;};pi.setAttribute("aria-label","pattern");
    const ti=el("input");ti.maxLength=100;ti.placeholder=form==="SOP"?"term, e.g. BD":"term, e.g. (A'+C)";ti.oninput=()=>{trm=ti.value;};ti.setAttribute("aria-label","term");
    row.appendChild(pi);row.appendChild(ti);host.appendChild(row);
    const f=fbox();
    const bar=tbar(btn("Check",()=>{
      part.tries++;
      if(normPat(pat)!==p){say(f,false,"Pattern is not right: 0 or 1 for letters that stay the same, - for letters that change.");return;}
      if(termLits(form,trm,n)!==patLits(form,p)){say(f,false,form==="SOP"?"Pattern is right; the term doesn't match it (1 = letter, 0 = letter').":"Pattern is right; the sum doesn't match it. Flip the pattern, then 1 = letter, 0 = letter'.");return;}
      part.done=true;pi.disabled=ti.disabled=true;bar.remove();say(f,true,"Correct.");finish(part.pts,[part.pts]);
    },true),btn("Show answer",()=>{part.revealed=true;pi.value=p;ti.value=term(form,p);pi.disabled=ti.disabled=true;bar.remove();say(f,null,`Pattern <code>${p}</code>, term <code>${esc(term(form,p))}</code>.`);finish(0,[0]);}));
    host.appendChild(bar);host.appendChild(f);
    q._test={set:(a,b)=>{pat=a;trm=b;},check:()=>bar.querySelector(".btn.solid").click()};
  };
  return q;
}

/* ---- question: tap the neighbors ---- */
function genNeighbors(tk){
  const CF=cfgFor(tk),n=CF.n,lk=CF.lk,m0=rnd(1<<n);
  const nb=new Set([...Array(n).keys()].map(k=>m0^(1<<k)));
  const q={topic:tk,kind:"Neighbors",max:1,m0,nb,
    prompt:`On this ${LAYOUTS[lk].name}, tap every neighbor of cell <b>${m0}</b> (cells that differ from it in exactly one variable). It has ${n}.`,
    solution:[...nb].sort((a,b)=>a-b).map(m=>{const k=n-1-Math.log2(m^m0);return `${m} (${bits(m,n)}): only ${VL[k]} changes`;}).join("\n")+`\nCell ${m0} is ${bits(m0,n)}.`};
  q.render=(host,finish)=>{
    const part=mkPart(),sel=new Set();let showWrong=false,locked=false;
    const mapHost=el("div");host.appendChild(mapHost);
    function draw(){
      mapHost.innerHTML="";
      mapHost.appendChild(ivMap(lk,{nums:false,showNum:m=>m===m0||locked,text:m=>m===m0?"\u2605":"",
        cls:m=>m===m0?"hl":(sel.has(m)?((showWrong||locked)&&!nb.has(m)?"isel wrongc":"isel"):((showWrong||locked)&&nb.has(m)?"missc":"")),
        tap:locked?null:(m=>{if(m===m0)return;sel.has(m)?sel.delete(m):sel.add(m);draw();})}));
    }
    draw();
    const f=fbox();
    const bar=tbar(btn("Check",()=>{
      part.tries++;
      const ok=sel.size===nb.size&&[...sel].every(m=>nb.has(m));
      if(ok){part.done=true;locked=true;draw();bar.remove();say(f,true,"Correct: all "+n+" neighbors.");finish(part.pts,[part.pts]);return;}
      const right=[...sel].filter(m=>nb.has(m)).length,extra=sel.size-right;
      showWrong=part.tries>=3;draw();
      say(f,false,`${right} of ${n} found`+(extra?`, ${extra} wrong`:"")+"."+(showWrong?" Wrong picks are red, missed ones are dashed.":" Wrong and missed cells get marked from the 3rd check."));
    },true),btn("Show answer",()=>{part.revealed=true;locked=true;sel.clear();nb.forEach(m=>sel.add(m));draw();bar.remove();say(f,null,"Neighbors shown.");finish(0,[0]);}));
    host.appendChild(bar);host.appendChild(f);
    q._test={sel,check:()=>bar.querySelector(".btn.solid").click()};
  };
  return q;
}

/* ---- question: name the cell ---- */
function genCellNum(tk){
  const CF=cfgFor(tk),n=CF.n,lk=CF.lk,m0=rnd(1<<n),Lc=LAYOUTS[lk];
  let rl="",cl="";Lc.rows.forEach(r=>Lc.cols.forEach(c=>{if(parseInt(r+c,2)===m0){rl=r;cl=c;}}));
  const q={topic:tk,kind:"Cell number",max:1,m0,
    prompt:`What is the minterm number of the starred cell on this ${Lc.name}?`,
    solution:`Row ${Lc.rv} = ${rl}, column ${Lc.cv} = ${cl}, so ${Lc.rv}${Lc.cv} = ${rl}${cl} = ${m0}.`};
  q.render=(host,finish)=>{
    const part=mkPart();let v="";
    host.appendChild(ivMap(lk,{nums:false,text:m=>m===m0?"\u2605":"",cls:m=>m===m0?"hl":""}));
    const row=el("div","ansrow");row.appendChild(el("span","pre","Minterm ="));
    const inp=el("input");inp.maxLength=512;inp.inputMode="numeric";inp.placeholder="number";inp.oninput=()=>{v=inp.value;};inp.setAttribute("aria-label","minterm number");
    inp.onkeydown=e=>{if(e.key==="Enter")bar.querySelector(".btn.solid").click();};
    row.appendChild(inp);host.appendChild(row);
    const f=fbox();
    const bar=tbar(btn("Check",()=>{
      if(!/^\s*\d+\s*$/.test(v)){say(f,false,"Type a number.");return;}
      part.tries++;
      if(parseInt(v,10)===m0){part.done=true;inp.disabled=true;bar.remove();say(f,true,"Correct.");finish(part.pts,[part.pts]);}
      else say(f,false,"Not quite. Read the row label, then the column label, and join them into one binary number.");
    },true),btn("Show answer",()=>{part.revealed=true;inp.value=m0;inp.disabled=true;bar.remove();say(f,null,`It is ${m0}.`);finish(0,[0]);}));
    host.appendChild(bar);host.appendChild(f);
    q._test={set:x=>{v=String(x);},check:()=>bar.querySelector(".btn.solid").click()};
  };
  return q;
}

/* ---- question: fill a truth table ---- */
function genTruthFill(tk){
  const T=TOPICS[tk];
  const pr=genBuild(new Set(["minterms","expr","word"]),T.small?3:4);
  const q={topic:tk,kind:"Truth table",max:1,pr,
    prompt:`<b>${esc(pr.title)}.</b> ${pr.prompt} Fill the output column${pr.outs.length>1?"s":""}.`,
    solution:pr.outs.map((_,j)=>listsFor(pr,j)).join("\n")};
  q.render=(host,finish)=>{q._test=mountTT(host,pr,finish);};
  return q;
}

function genQ(tk){
  const T=TOPICS[tk],r=random();
  if(T.design)return genDesign(tk);
  if(T.small){if(r<.55)return genSolve(tk);if(r<.75)return genLoopTerm(tk);if(r<.9)return genTruthFill(tk);return genCellNum(tk);}
  if(tk==="k4sop"){if(r<.5)return genSolve(tk);if(r<.7)return genLoopTerm(tk);if(r<.9)return genTruthFill(tk);return genCellNum(tk);}
  if(tk==="k4pos"){if(r<.55)return genSolve(tk);if(r<.8)return genLoopTerm(tk);return genTruthFill(tk);}
  if(r<.45)return genSolve(tk);if(r<.6)return genLoopTerm(tk);if(r<.85)return genNeighbors(tk);return genCellNum(tk);
}

/* ---------- review content ---------- */
const REVIEW = createReview();

/* ---------- don't care worked example ---------- */
function dcWidget(){
  const on=new Set([1,3,7,11,15]),dc=new Set([0,2,5]);
  const zeros=new Set([...Array(16).keys()].filter(m=>!on.has(m)&&!dc.has(m)));
  const st={form:"SOP",use:true,sel:0};
  const box=document.createElement("div");box.className="dcw";
  function solve(form,use){
    const cover=minCover(4,form==="POS"?zeros:on,use?dc:new Set());
    return {cover,lits:cover.reduce((a,q)=>a+fixedN(q),0)};
  }
  function draw(){
    const cur=solve(st.form,st.use),other=solve(st.form,!st.use);
    if(st.sel>=cur.cover.length)st.sel=0;
    const sel=cur.cover[st.sel],hl=new Set(cells(sel));
    const usedX=sorted(new Set(cur.cover.flatMap(q=>cells(q)).filter(m=>dc.has(m))));
    box.innerHTML="";
    const given=document.createElement("p");given.className="dcgiven";
    given.innerHTML=`<code>F(A,B,C,D) = ∑m(1, 3, 7, 11, 15) + d(0, 2, 5)</code>`;
    box.appendChild(given);
    const mk=(label,opts,cur2,fn)=>{
      const row=document.createElement("div");row.className="pills";
      const l=document.createElement("b");l.className="lbl";l.style.margin="0 6px 0 0";l.textContent=label;row.appendChild(l);
      opts.forEach(o=>{const b=document.createElement("button");b.className="pill";b.textContent=o[1];b.setAttribute("aria-pressed",String(cur2===o[0]));b.onclick=()=>fn(o[0]);row.appendChild(b);});
      box.appendChild(row);
    };
    mk("Form",[["SOP","SOP (loop the 1s)"],["POS","POS (group the 0s)"]],st.form,v=>{st.form=v;st.sel=0;draw();});
    mk("The x's",[[false,"Ignore them"],[true,"Use them"]],st.use,v=>{st.use=v;st.sel=0;draw();});
    box.appendChild(miniMap("k4",m=>dc.has(m)?"x":on.has(m)?"1":"0",hl));
    const lc=document.createElement("div");lc.className="chips";lc.style.margin="10px 0";
    cur.cover.forEach((q,i)=>{
      const b=document.createElement("button");b.className="chip"+(i===st.sel?" focus":"");
      b.style.setProperty("--c","var(--l3)");b.setAttribute("aria-pressed",String(i===st.sel));
      b.innerHTML=`<span class="sw"></span><span class="term">${esc(term(st.form,q))}</span><span class="cl">${cells(q).join(", ")}</span>`;
      b.onclick=()=>{st.sel=i;draw();};lc.appendChild(b);
    });
    box.appendChild(lc);
    const flip=[...sel].map(flipBit).join("");
    const work=document.createElement("pre");work.className="mpre";
    work.textContent=`LOOP ${cells(sel).join(",")}: ${term(st.form,sel)}\nABCD  ${sel}`+(st.form==="POS"?`   flip -> ${flip}`:"")+
      `\n\nF = ${expr(st.form,cur.cover)}   (${cur.lits} letters)`;
    box.appendChild(work);
    const note=document.createElement("p");note.className="dcnote";
    const gain=other.lits-cur.lits;
    let txt=st.use
      ? `Using the x's: ${usedX.length?`the x at ${usedX.join(" and ")} act${usedX.length===1?"s":""} as ${st.form==="SOP"?"1":"0"}${usedX.length===1?"":"s"} inside a loop. `:""}${dc.size-usedX.length?`The x at ${sorted(dc).filter(m=>!usedX.includes(m)).join(", ")} is left alone, which is allowed. `:""}Ignoring them would cost ${other.lits} letters instead of ${cur.lits}.`
      : `Ignoring the x's: every x is treated as a cell you don't loop, so the loops stay small. Using them gives ${other.lits} letters instead of ${cur.lits}.`;
    note.textContent=txt;box.appendChild(note);
  }
  draw();
  return box;
}


/* ---------- truth table widget ---------- */
function ttWidget(){
  const on=new Set([1,3,7,11,15]),dc=new Set([0,2,5]);
  const zeros=[...Array(16).keys()].filter(m=>!on.has(m)&&!dc.has(m));
  const st={sel:7};
  const box=document.createElement("div");box.className="dcw";
  function draw(){
    box.innerHTML="";
    const m=st.sel,b=bits(m,4);
    const top=document.createElement("p");top.className="dcgiven";
    top.innerHTML=`Same example: <code>F(A,B,C,D) = ∑m(1, 3, 7, 11, 15) + d(0, 2, 5)</code>. Tap a row.`;
    box.appendChild(top);
    const g=document.createElement("div");g.className="ttw";
    const tbl=document.createElement("table");tbl.className="tt";
    tbl.innerHTML=`<tr><th>#</th><th>A B C D</th><th>F</th></tr>`;
    for(let r=0;r<16;r++){
      const f=on.has(r)?"1":dc.has(r)?"x":"0";
      const tr=document.createElement("tr");tr.tabIndex=0;tr.setAttribute("role","button");
      tr.className=(r===m?"sel ":"")+"f"+f;
      tr.innerHTML=`<td>${r}</td><td>${bits(r,4).split("").join(" ")}</td><td class="fv">${f}</td>`;
      tr.onclick=()=>{st.sel=r;draw();};
      tr.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();st.sel=r;draw();}};
      tbl.appendChild(tr);
    }
    g.appendChild(tbl);
    const side=document.createElement("div");
    side.appendChild(miniMap("k4",x=>on.has(x)?"1":dc.has(x)?"x":"0",new Set([m])));
    const info=document.createElement("p");info.className="dcnote";
    info.innerHTML=`Row <b>${m}</b> = <code>${b}</code>. Map row <b>AB = ${b.slice(0,2)}</b>, column <b>CD = ${b.slice(2)}</b>, so it goes in cell ${m}. F = ${on.has(m)?"1":dc.has(m)?"x (don't care)":"0"}.`;
    side.appendChild(info);
    g.appendChild(side);
    box.appendChild(g);
    const lists=document.createElement("pre");lists.className="mpre";
    lists.textContent=`F = 1 rows (minterms):   ∑m(${sorted(on).join(", ")})\nF = 0 rows (maxterms):   ∏M(${zeros.join(", ")})\nF = x rows (don't care): d(${sorted(dc).join(", ")})`;
    box.appendChild(lists);
  }
  draw();
  return box;
}
function ttTable(on,dc,n){
  n=n||4;const N=1<<n,half=N>8;
  const wrap=document.createElement("div");wrap.className=half?"ttq":"ttq one";
  (half?[0,N/2]:[0]).forEach(st0=>{
    const t=document.createElement("table");t.className="tt";
    t.innerHTML=`<tr><th>#</th><th>${vars(n).split("").join(" ")}</th><th>F</th></tr>`;
    for(let r=st0;r<st0+(half?N/2:N);r++){
      const f=on.has(r)?"1":dc.has(r)?"x":"0";
      const tr=document.createElement("tr");tr.dataset.m=r;tr.dataset.f=f;tr.className="f"+f;
      tr.innerHTML=`<td>${r}</td><td>${bits(r,n).split("").join(" ")}</td><td class="fv">${f}</td>`;
      t.appendChild(tr);
    }
    wrap.appendChild(t);
  });
  return wrap;
}
/* ---------- build a truth table (practice) ---------- */
const WORD=[
 {id:"ex3_3",title:"Add-3 code with a 3-bit output",n:3,outs:["Q","R","S"],
  text:"In this width-limited exercise, add 3 to the 3-bit input ABC (0 to 7) and write the result as QRS. If the result needs more than 3 bits, that output is a don't care (x).",
  fn:d=>{const v=d+3;return v>7?["x","x","x"]:bits(v,3).split("");},
  hint:"Add 3 to the decimal value of ABC and write it in 3 bits. When d + 3 is 8 or more it does not fit in 3 bits, so those rows are x."},
 {id:"ex3_4",title:"BCD to Excess-3, 4-bit input",n:4,outs:["W","X","Y","Z"],
  text:"A BCD digit ABCD (0 to 9) is converted to Excess-3 output WXYZ (add 3). Inputs 10 to 15 never occur in BCD, so those rows are don't cares (x).",
  fn:d=>d>9?["x","x","x","x"]:bits(d+3,4).split(""),
  hint:"Add 3 to the digit and write it in 4 bits. Rows 10 to 15 are not valid BCD, so they are x for every output."},
 {id:"ge5",title:"BCD digit is 5 or more",n:4,outs:["F"],
  text:"F = 1 when the BCD digit ABCD is 5 or more. Inputs 10 to 15 never occur, so F is a don't care (x) there.",
  fn:d=>d>9?["x"]:[d>=5?"1":"0"],
  hint:"Rows 0 to 4 give 0, rows 5 to 9 give 1, rows 10 to 15 are x."},
 {id:"parity",title:"Even parity bit",n:3,outs:["P"],
  text:"P is an even parity bit for the 3-bit input ABC: P is chosen so that the total number of 1s in A, B, C and P is even.",
  fn:d=>[pop(d)%2?"1":"0"],
  hint:"Count the 1s in ABC. If the count is odd, P = 1 to make it even. If it is even, P = 0."},
 {id:"maj",title:"Majority of three",n:3,outs:["M"],
  text:"M = 1 when at least two of the three inputs A, B, C are 1.",
  fn:d=>[pop(d)>=2?"1":"0"],
  hint:"Count the 1s in ABC. Two or three 1s gives M = 1."},
 {id:"gt2",title:"2-bit comparator",n:4,outs:["F"],
  text:"X = AB and Y = CD are 2-bit numbers. F = 1 when X is greater than Y.",
  fn:d=>[(d>>2)>(d&3)?"1":"0"],
  hint:"Split the row into AB (the first number) and CD (the second). F = 1 only if AB is bigger than CD as a number."},
 {id:"prime",title:"Prime number detector",n:4,outs:["F"],
  text:"F = 1 when the 4-bit number ABCD is a prime number (1 is not prime).",
  fn:d=>[[2,3,5,7,11,13].includes(d)?"1":"0"],
  hint:"The primes up to 15 are 2, 3, 5, 7, 11 and 13. Put 1 on those rows only."},
 {id:"odd",title:"Odd-number detector",n:4,outs:["F"],
  text:"The input ABCD is a 4-bit number. F = 1 when the number is odd. All 16 rows are specified.",
  fn:d=>[d%2?"1":"0"],
  hint:"Odd numbers end in 1, so F copies the last bit D."},
 {id:"stock",title:"Stockholders' vote",n:4,outs:["Z"],
  text:"A, B, C, D own 10, 20, 30 and 40 of the 100 shares. Each closes a switch (1) to vote yes with all his shares. Z = 1 when the yes votes reach a two-thirds majority.",
  fn:d=>{const b=bits(d,4).split("").map(Number);const v=b[0]*10+b[1]*20+b[2]*30+b[3]*40;return [v*3>=200?"1":"0"];},
  hint:"Add the shares of everyone whose bit is 1. Two-thirds of 100 is 66.7, so 70 or more passes."},
 {id:"prod",title:"Product detector",n:4,outs:["Z"],
  text:"AB is a 2-bit number N1 and CD is a 2-bit number N2 (A and C are the most significant bits). Z = 1 only when N1 x N2 is greater than 2.",
  fn:d=>[((d>>2)*(d&3))>2?"1":"0"],
  hint:"Read AB and CD as numbers 0 to 3, multiply them, and put 1 when the product is 3 or more."},
 {id:"evenchk",title:"Even parity checker",n:3,outs:["Y"],
  text:"Y = 1 only when the number of 1s in the three inputs A, B, C is even (zero 1s counts as even).",
  fn:d=>[pop(d)%2===0?"1":"0"],
  hint:"Count the 1s in ABC: 0 or 2 ones gives Y = 1, 1 or 3 ones gives Y = 0."},
 {id:"square",title:"Square of a 3-bit number",n:3,outs:["F5","F4","F3","F2","F1","F0"],
  text:"The input ABC is a number 0 to 7. The 6 outputs F5 F4 F3 F2 F1 F0 give its square in binary (F5 is the most significant bit).",
  fn:d=>bits(d*d,6).split(""),
  hint:"Square the decimal value (0, 1, 4, 9, 16, 25, 36, 49) and write it in 6 bits."},
 {id:"majlow",title:"Majority LOW",n:3,outs:["F"],
  text:"F = 1 only when the majority of the inputs A, B, C are LOW (0).",
  fn:d=>[pop(d)<=1?"1":"0"],
  hint:"Majority of 3 means at least two. Put 1 on rows with two or three 0s."},
 {id:"eq2",title:"2-bit equality comparator",n:4,outs:["F"],
  text:"AB is a 2-bit number N1 and CD is a 2-bit number N2. F = 1 when N1 equals N2.",
  fn:d=>[(d>>2)===(d&3)?"1":"0"],
  hint:"Compare AB with CD. Only 0000, 0101, 1010 and 1111 match."},
 {id:"div3",title:"BCD digit divisible by 3",n:4,outs:["F"],
  text:"The input ABCD is a BCD digit. F = 1 when the digit is divisible by 3 (0 counts). Inputs 10 to 15 never occur, so they are don't cares.",
  fn:d=>d>9?["x"]:[d%3===0?"1":"0"],
  hint:"Digits 0, 3, 6 and 9 give 1. Rows 10 to 15 are x."},
 {id:"gt9",title:"Invalid BCD detector",n:4,outs:["F"],
  text:"F = 1 when the 4-bit input ABCD is NOT a valid BCD digit (greater than 9).",
  fn:d=>[d>9?"1":"0"],
  hint:"Rows 10 to 15 give 1, rows 0 to 9 give 0."},
 {id:"fulladd",title:"Full adder",n:3,outs:["S","Cout"],
  text:"Add three bits A, B and C (C is the carry in). S is the sum bit and Cout is the carry out.",
  fn:d=>{const k=pop(d);return [k%2?"1":"0",k>=2?"1":"0"];},
  hint:"Count the 1s: the count in binary is Cout S. So 0 ones = 00, 1 = 01, 2 = 10, 3 = 11."},
 {id:"gray3",title:"3-bit binary to Gray code",n:3,outs:["G2","G1","G0"],
  text:"Convert the 3-bit binary number ABC to Gray code G2 G1 G0: G2 = A, G1 = 1 when A and B differ, G0 = 1 when B and C differ.",
  fn:d=>bits(d^(d>>1),3).split(""),
  hint:"Copy the first bit. Each next Gray bit is 1 when that binary bit and the one before it differ."},
 {id:"sega",title:"BCD to 7-segment, segment a",n:4,outs:["a"],
  text:"The input ABCD is a BCD digit shown on a 7-segment display. Output a = 1 when the top segment is lit. It is lit for 0, 2, 3, 5, 6, 7, 8, 9 and off for 1 and 4. Inputs 10 to 15 never occur.",
  fn:d=>d>9?["x"]:[[1,4].includes(d)?"0":"1"],
  hint:"Only digits 1 and 4 have the top segment off. Rows 10 to 15 are x."},
 {id:"xs3bcd",title:"Excess-3 to BCD",n:4,outs:["W","X","Y","Z"],
  text:"The input ABCD is an Excess-3 code (3 to 12). The output WXYZ is the BCD digit: subtract 3. Codes 0, 1, 2, 13, 14 and 15 never occur, so they are don't cares.",
  fn:d=>(d<3||d>12)?["x","x","x","x"]:bits(d-3,4).split(""),
  hint:"Subtract 3 from the row number and write it in 4 bits. Rows 0, 1, 2 and 13 to 15 are x."},
 {id:"tank",title:"Water tank pump",n:3,outs:["P"],
  text:"A tank has three sensors: A (top), B (middle), C (bottom). Each is 1 when the water reaches it. The pump P turns on (1) when the water is below the middle sensor. Readings that can't happen (a higher sensor wet while a lower one is dry) are don't cares.",
  fn:d=>{const b=bits(d,3).split("").map(Number);const ok=(!b[0]||b[1])&&(!b[1]||b[2]);return ok?[b[1]?"0":"1"]:["x"];},
  hint:"Only 000, 001, 011 and 111 can happen. The pump is on when B = 0 (000 and 001). Every other row is x."},
 {id:"alarm",title:"Car alarm",n:3,outs:["F"],
  text:"A = door open, B = key in the ignition, C = seat belt fastened. The alarm F sounds (1) when the key is in AND either the door is open or the seat belt is not fastened.",
  fn:d=>{const b=bits(d,3).split("").map(Number);return [b[1]&&(b[0]||!b[2])?"1":"0"];},
  hint:"F needs B = 1, and then A = 1 or C = 0."}
];
function genBuild(types,nWant){
  const kinds=[...types];const kind=pick(kinds);const n=nWant||4;
  if(kind==="minterms"){
    const target=randTarget(n),dc=new Set(),N=1<<n;
    if(random()<(n===4?.7:.4)){shuffle([...Array(N).keys()].filter(m=>!target.has(m))).slice(0,1+rnd(n===4?3:1)).forEach(m=>dc.add(m));}
    const opp=[...Array(N).keys()].filter(m=>!target.has(m)&&!dc.has(m));
    const pos=random()<.4;
    const stmt=pos?`∏M(${opp.join(", ")})`:`∑m(${sorted(target).join(", ")})`;
    const on=pos?new Set([...target]):target;
    const exp=[...Array(N).keys()].map(m=>[dc.has(m)?"x":(pos?(opp.includes(m)?"0":"1"):(target.has(m)?"1":"0"))]);
    return {kind:"Minterm list",title:pos?"From a maxterm list":"From a minterm list",n,outs:["F"],exp,
      prompt:`Build the truth table for <code>F(${varList(n)}) = ${stmt}${dc.size?` + d(${sorted(dc).join(", ")})`:""}</code>`,
      hint:pos?"∏M lists the rows where F = 0. Put 0 on those rows, x on the d rows, and 1 on every other row.":"∑m lists the rows where F = 1. Put 1 on those rows, x on the d rows, and 0 on every other row.",
      explain:pos?"∏M names the 0 rows. Everything else is 1 unless it is a don't care.":"∑m names the 1 rows. Everything else is 0 unless it is a don't care."};
  }
  if(kind==="expr"){
    const pos=random()<.4,k=2+rnd(2),pats=[];
    while(pats.length<k){const q=randCube(n,n===4?2:1,n===4?3:2);if(!pats.includes(q))pats.push(q);}
    const text=pos?pats.map(sum).join(""):pats.map(prod).join(" + ");
    const exp=[...Array(1<<n).keys()].map(m=>{const hit=pats.some(q=>matches(q,m));return [(pos?!hit:hit)?"1":"0"];});
    return {kind:"Boolean expression",title:pos?"From a POS expression":"From an SOP expression",n,outs:["F"],exp,
      prompt:`Build the truth table for <code>F(${varList(n)}) = ${esc(text)}</code>`,
      hint:pos?"A sum is 0 only when every letter in it is 0 (a complemented letter is 0 when the variable is 1). F = 0 on any row where one sum is 0.":"A product is 1 only when every letter in it is 1 (a complemented letter is 1 when the variable is 0). F = 1 on any row where one product is 1.",
      explain:pos?"Evaluate each row. F is 0 as soon as any sum term is 0.":"Evaluate each row. F is 1 as soon as any product term is 1."};
  }
  const pool=nWant===3?WORD.filter(w=>w.n===3):WORD;
  const W=pick(pool);
  return {kind:"Word problem",title:W.title,n:W.n,outs:W.outs,exp:[...Array(1<<W.n).keys()].map(d=>W.fn(d)),prompt:W.text,hint:W.hint,
    explain:"Work out the required output for each input row. Combinations that can never happen, or outputs that do not fit, are x."};
}
const BT={types:new Set(["minterms","expr","word"]),prob:null,vals:null,checked:false,shown:false};
const CYC={"":"0","0":"1","1":"x","x":""};
function listsFor(prob,j){
  const on=[],zs=[],xs=[];
  prob.exp.forEach((r,m)=>{const v=r[j];if(v==="1")on.push(m);else if(v==="0")zs.push(m);else xs.push(m);});
  const nm=prob.outs[j];
  return `${nm}:  ∑m(${on.join(", ")||" "})   ∏M(${zs.join(", ")||" "})`+(xs.length?`   d(${xs.join(", ")})`:"");
}
function newBuild(){
  BT.prob=genBuild(BT.types);
  BT.vals=BT.prob.exp.map(r=>r.map(()=>""));
  BT.checked=false;BT.shown=false;drawBuild();
}
function drawBuild(){
  const el=$("#prep-build");el.innerHTML="";
  const c=document.createElement("section");c.className="card pq bt";
  const pr=BT.prob,n=pr.n,vn=vars(n);
  c.innerHTML=`<h2>Build a truth table</h2><b class="lbl">Problem types</b>`;
  const tp=document.createElement("div");tp.className="pills";
  [["minterms","Minterm / maxterm list"],["expr","Boolean expression"],["word","Word problem"]].forEach(([k,l])=>{
    const b=document.createElement("button");b.className="pill";b.textContent=l;b.setAttribute("aria-pressed",String(BT.types.has(k)));
    b.onclick=()=>{if(BT.types.has(k)){if(BT.types.size>1)BT.types.delete(k);}else BT.types.add(k);newBuild();};
    tp.appendChild(b);
  });
  c.appendChild(tp);
  const ph=document.createElement("p");ph.className="qprompt";
  ph.innerHTML=`<b>${esc(pr.title)}</b><br>${pr.prompt}`;c.appendChild(ph);
  const hint=document.createElement("p");hint.className="dcnote";hint.id="bhint";hint.hidden=true;hint.textContent="Hint: "+pr.hint;c.appendChild(hint);
  const wrap=document.createElement("div");wrap.className="btw";
  const t=document.createElement("table");t.className="tt btt";
  let head=`<tr><th>#</th>`;vn.split("").forEach(v=>head+=`<th>${v}</th>`);pr.outs.forEach(o=>head+=`<th class="oh">${o}</th>`);head+="</tr>";
  t.innerHTML=head;
  let right=0;
  pr.exp.forEach((r,m)=>{
    const tr=document.createElement("tr");
    let h=`<td>${m}</td>`;bits(m,n).split("").forEach(b=>h+=`<td>${b}</td>`);
    tr.innerHTML=h;
    r.forEach((ev,j)=>{
      const td=document.createElement("td");td.className="in";
      const b=document.createElement("button");b.className="cy";
      const v=BT.vals[m][j];
      b.textContent=v===""?"·":v;
      b.dataset.row=m;b.dataset.output=j;
      b.setAttribute("aria-label",`Row ${m}, output ${pr.outs[j]}, ${v===""?"blank":v==="x"?"don't care (x)":`value ${v}`}`);
      if(v==="x")b.classList.add("vx");
      if(BT.checked||BT.shown){
        if(BT.shown||v===ev){b.classList.add("good");if(v===ev)right++;}
        else b.classList.add("wrong");
      }
      b.disabled=BT.shown;
      b.onclick=()=>{BT.vals[m][j]=CYC[BT.vals[m][j]];BT.checked=false;drawBuild();};
      td.appendChild(b);tr.appendChild(td);
    });
    t.appendChild(tr);
  });
  wrap.appendChild(t);c.appendChild(wrap);
  const tip=document.createElement("p");tip.className="dcnote";tip.textContent="Tap a cell to cycle: blank, 0, 1, x.";c.appendChild(tip);
  const bar=document.createElement("div");bar.className="pills";bar.style.marginTop="12px";
  const mkb=(txt,fn,solid)=>{const b=document.createElement("button");b.className="btn"+(solid?" solid":"");b.textContent=txt;b.onclick=fn;bar.appendChild(b);};
  mkb("Check",()=>{BT.checked=true;BT.shown=false;drawBuild();},true);
  mkb("Hint",()=>{const h=$("#bhint");h.hidden=!h.hidden;});
  mkb("Show answer",()=>{BT.vals=pr.exp.map(r=>r.slice());BT.shown=true;BT.checked=false;drawBuild();});
  mkb("New problem",newBuild);
  c.appendChild(bar);
  const total=pr.exp.length*pr.outs.length;
  if(BT.checked||BT.shown){
    const fb=document.createElement("div");fb.className="fb";
    const filled=BT.shown?total:right;
    let msg;
    if(BT.shown)msg=`<b>Answer shown.</b> Compare it with yours, then try a new problem.`;
    else if(right===total)msg=`<b>Perfect.</b> All ${total} cells are correct.`;
    else msg=`<b>${right} of ${total} cells correct.</b> Red cells are wrong or still blank.`;
    const lists=pr.outs.map((_,j)=>listsFor(pr,j)).join("\n");
    fb.innerHTML=`${msg}<p>${esc(pr.explain)}</p><p>Next step for the K-map, read the lists from the table:</p><pre>${esc(lists)}</pre>`;
    c.appendChild(fb);
  }
  el.appendChild(c);
}


/* ---------- overlay explainer widget ---------- */
function ovWidget(){
  const F5=new Set([0,1,2,3,7,9,11,13,15,21,23,24,25,26,27,29,31]);
  const LP=[[0,1,2,3],[24,25,26,27],[9,11,13,15,25,27,29,31],[21,23,29,31],[3,7,11,15]];
  const ORD=["000","001","011","010","100","101","111","110"];
  const ORDW=["1st","2nd","3rd","4th"];
  const st={lay:"abc",lab:"101",loop:2};
  const box=document.createElement("div");box.className="dcw";
  const t5=x=>prod(cubeOf(new Set(x),5));
  function pills(label,opts,cur,fn){
    const row=document.createElement("div");row.className="pills";
    opts.forEach(o=>{const b=document.createElement("button");b.className="pill";b.textContent=o[1];b.setAttribute("aria-pressed",String(cur===o[0]));b.onclick=()=>fn(o[0]);row.appendChild(b);});
    return row;
  }
  function draw(){
    box.innerHTML="";
    const abc=st.lay==="abc";
    const h1=document.createElement("p");h1.className="dcgiven";
    h1.innerHTML="<b>1. Read a label.</b> Pick a layout, then tap a label to split it into its bits.";
    box.appendChild(h1);
    box.appendChild(pills("",[["abc","3 row / 2 column (rows are ABC)"],["cde","2 row / 3 column (columns are CDE)"]],st.lay,v=>{st.lay=v;draw();}));
    const grp=document.createElement("div");grp.className="labgrp";
    [[0,"First table: first bit 0"],[1,"Second table: first bit 1"]].forEach(([h,title])=>{
      const g=document.createElement("div");g.className="labset";
      const t=document.createElement("div");t.className="labt";t.textContent=title;g.appendChild(t);
      const r=document.createElement("div");r.className="labrow";
      ORD.filter(l=>+l[0]===h).forEach(l=>{
        const b=document.createElement("button");b.className="lbtn";b.setAttribute("aria-pressed",String(st.lab===l));
        b.innerHTML=`<span class="b1">${l[0]}</span><span class="b2">${l.slice(1)}</span>`;
        b.onclick=()=>{st.lab=l;draw();};r.appendChild(b);
      });
      g.appendChild(r);grp.appendChild(g);
    });
    box.appendChild(grp);
    const L=st.lab,first=L[0],rest=L.slice(1);
    const fv=abc?"A":"C",rv=abc?"BC":"DE",unit=abc?"row":"column";
    const tbl=abc?(first==="0"?"the first table (top four rows)":"the second table (bottom four rows)"):(first==="0"?"the first table (left four columns)":"the second table (right four columns)");
    const k=G4.indexOf(rest);
    const cs=abc?G4.map(de=>parseInt(L+de,2)):G4.map(ab=>parseInt(ab+L,2));
    const dec=document.createElement("pre");dec.className="mpre";
    dec.innerHTML=`<span class="b1">${first}</span> <span class="b2">${rest}</span>   (label ${L})\n`+
      `<span class="b1">first bit ${first}</span>: ${fv} = ${first}, so this is ${tbl}.\n`+
      `<span class="b2">last two bits ${rest}</span>: ${rv} = ${rest}, so it is the ${ORDW[k]} ${unit} inside that table. Rows or columns go 00, 01, 11, 10.\n`+
      `Cells along it: ${cs.join(", ")}  (${abc?"DE":"AB"} = 00, 01, 11, 10)`;
    box.appendChild(dec);

    const h2=document.createElement("p");h2.className="dcgiven";h2.style.marginTop="16px";
    h2.innerHTML="<b>2. The two tables.</b> Our seatwork function drawn as two 4-variable maps (rows BC, columns DE). Tap a loop.";
    box.appendChild(h2);
    const c=LP[st.loop],hl=new Set(c);
    const g=document.createElement("div");g.className="ovg";
    [0,1].forEach(h=>{
      const w=document.createElement("div");
      const t=document.createElement("div");t.className="labt";t.style.textAlign="center";
      t.textContent=`A = ${h} table (cells ${h*16} to ${h*16+15})`;
      w.appendChild(t);w.appendChild(miniMap("k4h",m=>F5.has(m)?"1":"0",hl,h*16));g.appendChild(w);
    });
    box.appendChild(g);
    const lc=document.createElement("div");lc.className="chips";lc.style.margin="10px 0";
    LP.forEach((cells2,i)=>{
      const b=document.createElement("button");b.className="chip"+(i===st.loop?" focus":"");
      b.style.setProperty("--c","var(--l3)");b.setAttribute("aria-pressed",String(i===st.loop));
      b.innerHTML=`<span class="sw"></span><span class="term">${esc(t5(cells2))}</span><span class="cl">${cells2.join(", ")}</span>`;
      b.onclick=()=>{st.loop=i;draw();};lc.appendChild(b);
    });
    box.appendChild(lc);
    const c0=c.filter(m=>m<16),c1=c.filter(m=>m>=16);
    const out=[];
    if(c0.length&&c1.length){
      const same=c0.length===c1.length&&c0.every(m=>c1.includes(m+16));
      out.push(`A = 0 table: cells ${c0.join(", ")}  ->  ${t5(c0)}`);
      out.push(`A = 1 table: cells ${c1.join(", ")}  ->  ${t5(c1)}`);
      out.push(same?`Same position in both tables, so they merge into one loop and A drops out.\nTerm = ${t5(c)}`:`Term = ${t5(c)}`);
    } else {
      const h=c0.length?0:1;
      out.push(`Only in the A = ${h} table: cells ${c.join(", ")}.`);
      out.push(`No partner in the other table, so A stays (${h?"A":"A'"}).\nTerm = ${t5(c)}`);
    }
    const info=document.createElement("pre");info.className="mpre";info.textContent=out.join("\n");
    box.appendChild(info);
    const n3=document.createElement("p");n3.className="dcnote";
    n3.textContent="In the 2 row/3 column layout the same idea uses C as the table bit: the left four columns are C = 0 and the right four are C = 1.";
    box.appendChild(n3);
  }
  draw();
  return box;
}


/* ---------- pair checker: why neighbors combine ---------- */
function pairWidget(){
  const st={lay:"k4",a:5,b:7};
  const box=document.createElement("div");box.className="dcw";
  const full=(m,n)=>prod(bits(m,n));
  function relation(Lc,a,b){
    const pos=m=>{for(let i=0;i<Lc.rows.length;i++)for(let j=0;j<Lc.cols.length;j++)if(parseInt(Lc.rows[i]+Lc.cols[j],2)===m)return {i,j};};
    const A=pos(a),B=pos(b),R=Lc.rows.length,C=Lc.cols.length;
    const sameRow=A.i===B.i,sameCol=A.j===B.j;
    const dj=Math.abs(A.j-B.j),di=Math.abs(A.i-B.i);
    if((sameRow&&dj===1)||(sameCol&&di===1)){
      const mid=(sameRow&&C===8&&Math.min(A.j,B.j)===3)||(sameCol&&R===8&&Math.min(A.i,B.i)===3);
      if(mid)return Lc.kind==="overlay"?"They sit side by side across the overlay middle line.":"They face each other across the mirror line.";
      return "They sit right next to each other on the paper.";
    }
    if((sameRow&&dj===C-1)||(sameCol&&di===R-1)){
      const long=(sameRow&&C===8)||(sameCol&&R===8);
      if(long&&Lc.kind==="overlay")return "They are at the two outer ends of the map. In an overlay map the outer ends do not touch; each half wraps on its own.";
      return "They are on opposite edges of the map, and the edges wrap around.";
    }
    if(Lc.kind==="overlay"&&((sameRow&&C===8&&dj===4)||(sameCol&&R===8&&di===4)))return "They are in the same position of the two overlay halves.";
    if(Lc.kind==="reflect"&&((sameRow&&C===8&&A.j+B.j===7)||(sameCol&&R===8&&A.i+B.i===7)))return "They are mirror images across the mirror line.";
    if(Lc.kind!=="k4"&&((sameRow&&C===8&&((A.j<4)===(B.j<4))&&dj===3)||(sameCol&&R===8&&((A.i<4)===(B.i<4))&&di===3)))return "They are at the two ends of the same half, and each half wraps.";
    return "They are not next to each other on the paper.";
  }
  function draw(){
    box.innerHTML="";
    const n=st.lay==="k4"?4:5,Lc=LAYOUTS[st.lay];
    const intro=document.createElement("p");intro.className="dcgiven";
    intro.innerHTML="<b>Try it.</b> Tap two cells. It shows whether they combine, and the algebra behind it.";
    box.appendChild(intro);
    const row=document.createElement("div");row.className="pills";
    [["k4","4-variable"],["o32","Overlay 3x2"],["r32","Reflection 3x2"],["o23","Overlay 2x3"],["r23","Reflection 2x3"]].forEach(([k,l])=>{
      const b=document.createElement("button");b.type="button";b.className="pill";b.textContent=l;b.setAttribute("aria-pressed",String(st.lay===k));
      b.onclick=()=>{st.lay=k;const N=k==="k4"?16:32;if(st.a>=N)st.a=5;if(st.b>=N)st.b=7;draw();};row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(ivMap(st.lay,{text:()=>"",cls:m=>m===st.a||m===st.b?"hl":"",tap:m=>{
      if(st.b==null){if(m!==st.a)st.b=m;}else{st.a=m;st.b=null;}draw();}}));
    const out=document.createElement("pre");out.className="mpre";
    if(st.b==null){out.textContent=`Cell ${st.a} = ${bits(st.a,n)}. Now tap a second cell.`;box.appendChild(out);return;}
    const a=st.a,b=st.b,x=a^b,diff=[...Array(n).keys()].filter(i=>(x>>(n-1-i))&1).map(i=>VL[i]);
    let t=`Cell ${a} = ${bits(a,n)}   ${full(a,n)}\nCell ${b} = ${bits(b,n)}   ${full(b,n)}\n`;
    t+=relation(Lc,a,b)+"\n\n";
    if(diff.length===1){
      const v=diff[0],merged=prod(cubeOf(new Set([a,b]),n));
      t+=`Only ${v} changes, so they ARE neighbors and combine:\n${full(a,n)} + ${full(b,n)}\n= ${merged}(${v}' + ${v})\n= ${merged}\nThe letter that changes cancels out.`;
    } else {
      t+=`${diff.join(" and ")} change (${diff.length} letters), so they are NOT neighbors.\nTwo cells can only be looped together when exactly one letter changes.`;
    }
    out.textContent=t;box.appendChild(out);
  }
  draw();
  return box;
}


/* ---------- overlay vs reflection side by side ---------- */
function cmpWidget(){
  const F5=new Set([0,1,2,3,7,9,11,13,15,21,23,24,25,26,27,29,31]);
  const st={lay:"32",m:7,mode:"partner"};
  const box=document.createElement("div");box.className="dcw";
  const posOf=(Lc,m)=>{for(let i=0;i<Lc.rows.length;i++)for(let j=0;j<Lc.cols.length;j++)if(parseInt(Lc.rows[i]+Lc.cols[j],2)===m)return {i,j};};
  const at=(Lc,i,j)=>parseInt(Lc.rows[i]+Lc.cols[j],2);
  function analyse(key,m){
    const Lc=LAYOUTS[key],tall=Lc.rows.length===8,p=posOf(Lc,m),a=tall?p.i:p.j;
    const mk=ai=>tall?at(Lc,ai,p.j):at(Lc,p.i,ai);
    const overlay=Lc.kind==="overlay";
    const pa=overlay?(a+4)%8:7-a,partner=mk(pa);
    const across=[mk(3),mk(4)];
    const unit=tall?"row":"column";
    return {Lc,tall,a,partner,pa,across,unit,overlay};
  }
  function draw(){
    box.innerHTML="";
    const intro=document.createElement("p");intro.className="dcgiven";
    intro.innerHTML="<b>Try it.</b> The same function drawn as an overlay map and as a reflection map. Tap any cell.";
    box.appendChild(intro);
    const mkp=(opts,cur,fn)=>{const row=document.createElement("div");row.className="pills";
      opts.forEach(o=>{const b=document.createElement("button");b.type="button";b.className="pill";b.textContent=o[1];b.setAttribute("aria-pressed",String(cur===o[0]));b.onclick=()=>fn(o[0]);row.appendChild(b);});box.appendChild(row);};
    mkp([["32","3 row / 2 column"],["23","2 row / 3 column"]],st.lay,v=>{st.lay=v;draw();});
    mkp([["partner","Show its partner in the other half"],["across","Show the cells across the middle line"]],st.mode,v=>{st.mode=v;draw();});
    const g=document.createElement("div");g.className="ovg";
    const out=[];
    ["o","r"].forEach(k=>{
      const key=k+st.lay,A=analyse(key,st.m);
      const hl=new Set(st.mode==="partner"?[st.m,A.partner]:A.across);
      const w=document.createElement("div");
      const t=document.createElement("div");t.className="labt";t.style.textAlign="center";t.textContent=A.overlay?"Overlay":"Reflection";
      w.appendChild(t);
      w.appendChild(ivMap(key,{text:m=>F5.has(m)?"1":"0",cls:m=>(F5.has(m)?"":"z ")+(hl.has(m)?"hl ":"")+(m===st.m?"isel":""),tap:m=>{st.m=m;draw();}}));
      g.appendChild(w);out.push(A);
    });
    box.appendChild(g);
    const m=st.m,n5=x=>bits(x,5);
    const lines=[];
    if(st.mode==="partner"){
      out.forEach(A=>{
        const d=A.overlay?`same position in the other half (${A.a%4+1}${["st","nd","rd","th"][A.a%4]} ${A.unit} of its half)`:`mirror position (${A.a<4?4-A.a:A.a-3} ${A.unit}${(A.a<4?4-A.a:A.a-3)>1?"s":""} from the mirror line, on the other side)`;
        lines.push(`${A.overlay?"Overlay":"Reflection"}: partner of ${m} (${n5(m)}) is ${A.partner} (${n5(A.partner)}). ${A.partner===m?"":`Only ${VL[[0,1,2,3,4].find(i=>((m^A.partner)>>(4-i))&1)]} changes. `}It sits at the ${d}.`);
      });
      lines.push("Same pair of cells in both maps. Only where the partner sits on the paper is different.");
    } else {
      out.forEach(A=>{
        const [x,y]=A.across,diff=pop(x^y);
        lines.push(`${A.overlay?"Overlay":"Reflection"}: cells ${x} (${n5(x)}) and ${y} (${n5(y)}) face each other across the middle line. They differ in ${diff} bit${diff>1?"s":""}, so they ${diff===1?"ARE":"are NOT"} neighbors.`);
      });
      lines.push("Neighbors across the middle line is the main difference between the two maps.");
    }
    const pre=document.createElement("pre");pre.className="mpre";pre.textContent=lines.join("\n\n");box.appendChild(pre);
  }
  draw();
  return box;
}

/* ---------- UI ---------- */
const S={sub:"review",topics:new Set(Object.keys(TOPICS)),count:5,quiz:null};
const root=()=>$("#prep");

function renderReview(){
  const el=$("#prep-review");el.innerHTML="";
  REVIEW.forEach(r=>{
    const d=document.createElement("details");d.className="rv";if(r.open)d.open=true;
    d.innerHTML=`<summary>${r.t}</summary><div class="rb">${r.h}</div>`;
    if(r.w)d.querySelector(".rb").appendChild(r.w==="tt"?ttWidget():r.w==="ov"?ovWidget():r.w==="pair"?pairWidget():r.w==="cmp"?cmpWidget():dcWidget());
    el.appendChild(d);
  });
  const bar=document.createElement("div");bar.className="pills";
  const g1=document.createElement("button");g1.className="btn solid";g1.textContent="Practice building truth tables";g1.onclick=()=>setSub("build");
  const g2=document.createElement("button");g2.className="btn solid";g2.textContent="Take a mock quiz";g2.onclick=()=>setSub("quiz");
  bar.appendChild(g1);bar.appendChild(g2);el.appendChild(bar);
}

function setSub(s){
  S.sub=s;
  $("#prep-review").hidden=s!=="review";$("#prep-quiz").hidden=s!=="quiz";$("#prep-build").hidden=s!=="build";
  $("#pv-review").setAttribute("aria-selected",String(s==="review"));
  $("#pv-quiz").setAttribute("aria-selected",String(s==="quiz"));
  $("#pv-build").setAttribute("aria-selected",String(s==="build"));
  if(s==="quiz"&&!S.quiz)renderSetup();
  if(s==="build"&&!BT.prob)newBuild();
  bridge.navigate?.(s==="quiz"?"practice":s==="build"?"truth-tables":"review");
}

const fmtPts=x=>String(Math.round(x*2)/2);
function renderSetup(){
  const box=$("#prep-quiz");box.innerHTML="";
  const c=el("section","card pq");
  c.innerHTML=`<h2>Mock quiz</h2><p class="how">Fill-in questions, new every time. Full problems take you through all three steps: fill the K-map, circle the loops and type each pattern and term, then write the minimized answer. Shorter questions ask you to read a loop, tap a cell's neighbors, name a cell, or fill a truth table. Design problems start from a word problem: build the truth table, then solve one output on a K-map.</p>
  <p class="how">Each part is worth 1 point if you get it right within 2 checks, half a point after that, and 0 if you reveal it. POS represents the original function. Group its 0s and multiply the resulting sum terms.</p><b class="lbl">Topics</b>`;
  const tp=el("div","pills");
  Object.entries(TOPICS).forEach(([k,T])=>{
    const b=el("button","pill");b.type="button";b.textContent=T.label;b.setAttribute("aria-pressed",String(S.topics.has(k)));
    b.onclick=()=>{if(S.topics.has(k)){if(S.topics.size>1)S.topics.delete(k);}else S.topics.add(k);renderSetup();};
    tp.appendChild(b);
  });
  c.appendChild(tp);
  c.appendChild(el("b","lbl","Number of questions"));
  const cp=el("div","pills");
  [3,5,8,10].forEach(n=>{const b=el("button","pill");b.type="button";b.textContent=n;b.setAttribute("aria-pressed",String(S.count===n));b.onclick=()=>{S.count=n;renderSetup();};cp.appendChild(b);});
  c.appendChild(cp);
  c.appendChild(btn("Start quiz",startQuiz,true));
  box.appendChild(c);
}
function makeQuiz(topics,count){
  const keys=shuffle([...topics]),list=[];
  for(let i=0;i<count;i++)list.push(genQ(keys[i%keys.length]));
  return shuffle(list);
}
function startQuiz(){
  beginSeed();
  S.quiz={list:makeQuiz(S.topics,S.count),i:0,pts:0,log:[]};
  renderQuestion();
  scheduleSave();
}
function renderQuestion(){
  const Q=S.quiz,q=Q.list[Q.i],box=$("#prep-quiz");box.innerHTML="";
  const maxAll=Q.list.reduce((a,x)=>a+x.max,0);
  const c=el("section","card pq");
  c.innerHTML=`<div class="qhead"><span>Question ${Q.i+1} of ${Q.list.length} · ${TOPICS[q.topic].label} · ${q.kind}</span><span class="qpts">${fmtPts(Q.pts)} / ${maxAll} pts</span></div>
   <div class="qbar"><i style="width:${(Q.i/Q.list.length)*100}%"></i></div><p class="qprompt">${q.prompt}</p>`;
  const body=el("div","qbody");c.appendChild(body);
  const end=el("div","qend");c.appendChild(end);
  let finished=false;
  const sk=btn("Skip question",()=>finishQ(0));sk.classList.add("small");
  const skipBar=tbar(sk);c.appendChild(skipBar);
  function finishQ(p){
    if(finished)return;finished=true;skipBar.remove();
    body.querySelectorAll("input,button").forEach(control=>control.disabled=true);
    Q.pts+=p;Q.log.push({q,p});
    scheduleSave();
    end.innerHTML=`<div class="fb ${p>=q.max?"good":""}"><b>${fmtPts(p)} / ${q.max} point${q.max>1?"s":""}.</b> Worked solution:<pre>${esc(q.solution)}</pre></div>`;
    const nx=btn(Q.i+1<Q.list.length?"Next question":"See results",()=>{Q.i++;if(Q.i<Q.list.length)renderQuestion();else renderResults();scheduleSave();},true);
    nx.style.marginTop="12px";end.appendChild(nx);
    c.querySelector(".qpts").textContent=`${fmtPts(Q.pts)} / ${maxAll} pts`;
  }
  box.appendChild(c);
  q.render(body,finishQ);

}
function renderResults(){
  const Q=S.quiz,box=$("#prep-quiz");box.innerHTML="";
  const maxAll=Q.list.reduce((a,x)=>a+x.max,0),pct=Math.round(100*Q.pts/maxAll);
  const c=el("section","card pq");
  const by={};Q.log.forEach(r=>{const t=TOPICS[r.q.topic].label;(by[t]=by[t]||{a:0,b:0});by[t].a+=r.p;by[t].b+=r.q.max;});
  const rows=Object.entries(by).map(([t,v])=>`<tr><td>${t}</td><td>${fmtPts(v.a)} / ${v.b}</td></tr>`).join("");
  c.innerHTML=`<h2>${fmtPts(Q.pts)} / ${maxAll} points (${pct}%)</h2><table class="rt"><tr><th>Topic</th><th>Points</th></tr>${rows}</table>`;
  const lost=Q.log.filter(r=>r.p<r.q.max);
  if(lost.length){
    const h=el("h2",null,"Review where you lost points");h.style.marginTop="16px";c.appendChild(h);
    lost.forEach(r=>{
      const d=el("details","rv");
      d.innerHTML=`<summary>${TOPICS[r.q.topic].label} · ${r.q.kind} (${fmtPts(r.p)} / ${r.q.max})</summary><div class="rb"><p>${r.q.prompt}</p><pre class="mpre">${esc(r.q.solution)}</pre></div>`;
      c.appendChild(d);
    });
  } else c.appendChild(el("p",null,"Full marks. Try a longer quiz or another topic."));
  const bar=tbar(btn("New quiz, same settings",startQuiz,true),btn("Change settings",()=>{S.quiz=null;renderSetup();}));
  bar.style.marginTop="14px";c.appendChild(bar);
  box.appendChild(c);
}

let built=false;
function renderPrep(){
  if(!built){
    built=true;
    $("#pv-review").onclick=()=>setSub("review");
    $("#pv-quiz").onclick=()=>setSub("quiz");
    $("#pv-build").onclick=()=>setSub("build");
    renderReview();
  }
}



return {renderPrep,setSub,renderQuestion,renderResults,makeQuiz,S,BT,renderSetup,TOPICS};

}
