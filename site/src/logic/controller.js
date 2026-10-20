import { markup, legacyStyles } from './markup.js';
import { mountVisualizer, mountPractice } from './engine.js';
import { seededRandom } from './core.js';
import { subjectStyles } from './styles.js';
import { installFocusContinuity } from './focus.js';

const KEY='schoolnotes:logic:v1';
const allowedTopics=['k23sop','k23pos','k4sop','k4pos','o5','r5','design'];
let host, component;

function load() {
  try {
    const data=JSON.parse(localStorage.getItem(KEY)||'null');
    if(!data) return null;
    if(data.version!==1||!Number.isInteger(data.seed)||!allowedTopics.some(topic=>data.topics?.includes(topic))||![3,5,8,10].includes(data.count)||!Number.isInteger(data.index)||data.index<0||data.index>data.count) return null;
    if(!Array.isArray(data.events)||data.events.length>3000||!Array.isArray(data.completed))return null;
    data.topics=data.topics.filter(topic=>allowedTopics.includes(topic));
    data.completed=data.completed.filter(record=>Number.isInteger(record.index)&&record.index>=0&&record.index<data.count&&Number.isFinite(record.points)&&record.points>=0&&record.points<=4);
    data.events=data.events.filter(event=>['click','input','enter'].includes(event.type)&&Array.isArray(event.path)&&event.path.length<25&&event.path.every(index=>Number.isInteger(index)&&index>=0&&index<500)&&String(event.value||'').length<=512);
    return data;
  } catch {return null;}
}

export function mountLogic(target,part,{navigate}) {
  if(!host) {
    host=document.createElement('div');
    host.dataset.theme=document.documentElement.dataset.theme||'dark';
    new MutationObserver(()=>{host.dataset.theme=document.documentElement.dataset.theme||'dark';}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    const scope=host.attachShadow({mode:'open'});
    scope.innerHTML=`<style>${legacyStyles}\n${subjectStyles}</style><div class="workspace-tools"><span id="logic-save-status" role="status">Practice stays on this device</span><button class="btn" id="new-practice" hidden>New quiz settings</button></div>${markup}`;
    const status=scope.querySelector('#logic-save-status');
    let suppressNavigation=false,replaying=false,api,seed=0,rng=Math.random,events=[],lastIndex=-1;
    installFocusContinuity(scope,()=>replaying);
    const bridge={navigate:mode=>{if(!suppressNavigation)navigate(mode);}};
    const visual=mountVisualizer(scope,bridge);
    function persist(candidate) {
      if(replaying||!api?.S.quiz||!seed)return;
      const quiz=api.S.quiz;
      if(lastIndex!==quiz.i){events=[];lastIndex=quiz.i;}
      if(candidate&&candidate.index===quiz.i&&candidate.seed===seed&&events.length<3000)events.push(candidate.event);
      const data={version:1,seed,topics:[...api.S.topics],count:api.S.count,index:quiz.i,completed:quiz.log.map(record=>({index:quiz.list.indexOf(record.q),points:record.p})),events};
      try {localStorage.setItem(KEY,JSON.stringify(data));status.textContent='Quiz progress saved on this device';}
      catch {status.textContent='Saving unavailable · keep this tab open';}
    }
    const runtime={
      random:()=>rng(),
      beginSeed:()=>{seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;rng=seededRandom(seed);events=[];lastIndex=-1;},
      scheduleSave:()=>queueMicrotask(()=>persist()),
    };
    api=mountPractice(scope,bridge,runtime);
    bridge.renderPrep=api.renderPrep;
    api.renderPrep();

    function pathOf(element,root) {
      const path=[];
      while(element&&element!==root){const parent=element.parentElement;if(!parent)return null;path.unshift([...parent.children].indexOf(element));element=parent;}
      return element===root?path:null;
    }
    function capture(event) {
      if(replaying||!api.S.quiz)return;
      const root=scope.querySelector('#prep-quiz');
      const control=event.target.closest?.('button,input');
      if(!control||!root.contains(control))return;
      if(event.type==='keydown'&&(event.key!=='Enter'||control.tagName!=='INPUT'))return;
      const path=pathOf(control,root);
      if(!path)return;
      const recorded={type:event.type==='keydown'?'enter':event.type,path,tag:control.tagName,label:(control.getAttribute('aria-label')||control.textContent||'').trim().slice(0,120),value:control.value||''};
      const candidate={index:api.S.quiz.i,seed,event:recorded};
      queueMicrotask(()=>persist(candidate));
    }
    ['click','input','keydown'].forEach(name=>scope.addEventListener(name,capture,true));

    const saved=load();
    if(saved) {
      replaying=true;suppressNavigation=true;
      try {
        seed=saved.seed;rng=seededRandom(seed);
        api.S.topics=new Set(saved.topics);api.S.count=saved.count;
        const list=api.makeQuiz(api.S.topics,api.S.count);
        const completed=saved.completed.filter(record=>record.index<saved.index).map(record=>({q:list[record.index],p:Math.min(record.points,list[record.index].max)}));
        api.S.quiz={list,i:saved.index,pts:completed.reduce((total,record)=>total+record.p,0),log:completed};
        events=[];lastIndex=saved.index;
        if(saved.index>=saved.count)api.renderResults();
        else {
          api.renderQuestion();
          const root=scope.querySelector('#prep-quiz');
          for(const action of saved.events) {
            let element=root;
            for(const index of action.path)element=element?.children[index];
            if(!element||element.tagName!==action.tag||(element.getAttribute('aria-label')||element.textContent||'').trim().slice(0,120)!==action.label)throw new Error('The saved question layout has changed.');
            if(action.type==='click')element.click();
            if(action.type==='input'){element.value=action.value;element.dispatchEvent(new Event('input',{bubbles:true}));}
            if(action.type==='enter')element.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
            events.push(action);
          }
        }
        status.textContent='Resumed your saved quiz';
      } catch {
        api.S.quiz=null;events=[];seed=0;
        status.textContent='Saved layout changed · start a fresh quiz';
      } finally {replaying=false;suppressNavigation=false;}
    }
    scope.querySelector('#new-practice').onclick=()=>{
      api.S.quiz=null;events=[];seed=0;lastIndex=-1;
      try{localStorage.removeItem(KEY);}catch{}
      api.renderSetup();status.textContent='Choose topics for a fresh quiz';
    };
    // Give all generated input/feedback controls a consistent, bounded interface.
    scope.addEventListener('keydown',event=>{
      const tab=event.target.closest?.('[role="tab"]');
      if(!tab||!['ArrowLeft','ArrowRight'].includes(event.key))return;
      const group=tab.parentElement;
      const tabs=[...group.querySelectorAll('[role="tab"]')];
      const index=(tabs.indexOf(tab)+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      event.preventDefault();tabs[index].click();group.querySelectorAll('[role="tab"]')[index]?.focus({preventScroll:true});
    });
    component={show(mode){
      suppressNavigation=true;
      try {
        if(mode==='explorer')visual.setView('viz');
        else if(mode==='paper')visual.setView('paper');
        else {visual.setView('prep');api.setSub(mode==='practice'?'quiz':mode==='truth-tables'?'build':'review');}
        scope.querySelector('#new-practice').hidden=mode!=='practice';
      } finally {suppressNavigation=false;}
    }};
  }
  target.appendChild(host);
  component.show(part||'explorer');
}
