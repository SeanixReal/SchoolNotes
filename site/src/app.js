import { sections, rules, quiz, searchEntries } from './content.js';
import { subjects } from './catalog.js';
import { mountLogic } from './logic/controller.js';
import { closedLoop, formatNumber, quizResult } from './models.js';
import { simpleDiagram, ruleDiagram, lectureDiagram, lectureSteps, superpositionDiagram } from './diagrams.js';

const $ = selector => document.querySelector(selector);
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const icons = {
  book:'M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H3zm18 0h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 4-3h5z',
  grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  network:'M3 9h6v6H3zm12 0h6v6h-6zM9 12h6M6 9V4h12v5M18 15v5H6v-5',
  chevron:'m9 5 7 7-7 7', arrow:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6',
  search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  bookmark:'M6 3h12v18l-6-4-6 4z', share:'M12 16V3m-4 4 4-4 4 4M5 13v7h14v-7',
  check:'m5 12 4 4L19 6', circle:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  layers:'m12 3 10 5-10 5L2 8zm-9 10 9 5 9-5m-18 5 9 5 9-5',
  lab:'M9 3h6m-5 0v7L4 20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1l-6-10V3M7 16h10',
  quiz:'M5 3h14v18H5zm4 5h6m-6 5h6m-6 4h3',
  note:'M14 3H4v18h16V9zm0 0v6h6M8 13h8m-8 4h5',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0m-9 4v-5m0-4v.1',
  light:'M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2',
  menu:'M4 6h16M4 12h16M4 18h16', close:'m6 6 12 12M6 18 18 6',
  reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7', download:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
  print:'M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z', plus:'M12 5v14M5 12h14',
  moon:'M21 13a9 9 0 0 1-10-10A9 9 0 1 0 21 13z',
  sun:'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8m0-6v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
};
const icon = (name, extra='') => `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]||icons.book}"/></svg>`;
const fraction = (num,den) => `<span class="fraction"><span>${num}</span><span>${den}</span></span>`;

let persistent = true;
function readSaved() {
  try {
    const saved=JSON.parse(localStorage.getItem('schoolnotes:v1')||'{}');
    return {
      completed:Array.isArray(saved.completed)?saved.completed.filter(id=>sections.some(s=>s.id===id)):[],
      bookmark:saved.bookmark===true,
      notes:typeof saved.notes==='string'?saved.notes:'',
      logicNotes:typeof saved.logicNotes==='string'?saved.logicNotes:'',
      logicBookmark:saved.logicBookmark===true,
      answers: Object.fromEntries(quiz.filter(q=>Number.isInteger(saved.answers?.[q.id])&&saved.answers[q.id]>=0&&saved.answers[q.id]<q.choices.length).map(q=>[q.id,saved.answers[q.id]])),
      best:Number.isFinite(saved.best)?Math.max(0,Math.min(100,saved.best)):0,
      lab: saved.lab==='lecture'?'lecture':'simple',
      simpleStep:Number.isInteger(saved.simpleStep)?Math.max(0,Math.min(2,saved.simpleStep)):0,
      lectureStep:Number.isInteger(saved.lectureStep)?Math.max(0,Math.min(6,saved.lectureStep)):0,
      theme:saved.theme==='light'?'light':'dark',
    };
  } catch { persistent=false; return {completed:[],bookmark:false,notes:'',logicNotes:'',logicBookmark:false,answers:{},best:0,lab:'simple',simpleStep:0,lectureStep:0,theme:'dark'}; }
}
const state={...readSaved(),hero:0,qIndex:0,selection:null,showResults:false,g:3,h:.5,sign:'negative'};
let route={view:'subjects',part:''};
let toastTimer;
function toast(message) { const element=$('#toast'); element.textContent=message; element.classList.add('visible'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>element.classList.remove('visible'),3500); }
function save() { try { const {completed,bookmark,notes,logicNotes,logicBookmark,answers,best,lab,simpleStep,lectureStep,theme}=state; localStorage.setItem('schoolnotes:v1',JSON.stringify({completed,bookmark,notes,logicNotes,logicBookmark,answers,best,lab,simpleStep,lectureStep,theme})); persistent=true; return true; } catch { persistent=false; return false; } }
function currentRoute() {
  const [view='subjects',part='']=location.hash.replace(/^#\/?/,'').split('/');
  return {view:view||'subjects',part};
}
function nav(target) { if(location.hash===`#${target}`) render(); else location.hash=target; }
function link(target,label,extra='') {return `<a href="#${target}" ${extra}>${label}</a>`;}

const logicModes=[['explorer','network','K-map explorer'],['review','book','Review notes'],['practice','quiz','Mock quiz'],['truth-tables','grid','Truth tables'],['paper','note','Paper guide']];
function subjectId() {
  if(route.view==='logic'||(['subject','notes'].includes(route.view)&&route.part==='logic-circuit-design'))return 'logic-circuit-design';
  return 'feedback-control';
}
function sidebar() {
  const complete=state.completed.length;
  const logic=subjectId()==='logic-circuit-design';
  const contextual=!['subjects','about'].includes(route.view);
  return `<div class="menu-backdrop" data-action="close-menu"></div><aside class="sidebar" id="sidebar" aria-label="Study navigation">
    <a class="brand" href="#subjects">${icon('book','brand-mark')}<span>SchoolNotes<span class="brand-dot">.</span></span></a>
    <p class="rail-caption">Your learning space</p>
    ${link('subjects',`${icon('grid')}<span>All subjects</span>`,`class="rail-link ${route.view==='subjects'?'active':''}"`)}
    ${subjects.map(subject=>{
      const active=contextual&&subject.id===subjectId();
      return link(`subject/${subject.id}`,`${icon(subject.icon)}<span>${subject.title}</span>${icon('chevron','chevron')}`,`class="rail-link ${active?'active':''}"`)+(active?`<div class="course-lesson">${link(subject.lessons[0].route,`<span class="tiny-dot"></span>${subject.lessons[0].title}`)}</div>`:'');
    }).join('')}
    ${contextual?`<p class="rail-caption">${logic?'Study tools':'In this lesson'}</p>
    <nav class="lesson-nav" aria-label="${logic?'Logic study tools':'Lesson sections'}">${logic?logicModes.map(([part,symbol,label])=>link(`logic/${part}`,`${icon(symbol)}<span>${label}</span>`,`class="${route.view==='logic'&&(route.part||'explorer')===part?'active':''}"`)).join(''):sections.map((section,index)=>link(`lesson/${section.id}`,`<span class="step-number ${state.completed.includes(section.id)?'done':''}">${state.completed.includes(section.id)?icon('check'):String(index+1).padStart(2,'0')}</span><span>${section.label}</span>`,`class="${route.part===section.id?'active':''}"`)).join('')}</nav>`:''}
    <div class="rail-bottom">
      ${contextual?link(logic?'notes/logic-circuit-design':'notes',`${icon('note')}<span>My notes</span>`,`class="rail-link ${route.view==='notes'?'active':''}"`):''}
      ${link('about',`${icon('info')}<span>About this space</span>`,`class="rail-link ${route.view==='about'?'active':''}"`)}
      ${!contextual?'':logic?'<div class="local-progress"><p>Practice at your own pace</p><p class="small">Your quiz can resume on this device.</p></div>':`<div class="local-progress"><p><span>Lesson progress</span><span id="progress-count">${complete} / ${sections.length}</span></p><div class="progress-track" role="progressbar" aria-label="Completed lesson sections" aria-valuemin="0" aria-valuemax="${sections.length}" aria-valuenow="${complete}"><div class="progress-fill" style="width:${100*complete/sections.length}%"></div></div><p class="small">${persistent?'Saved on this device':'Saving is unavailable in this browser'}</p></div>`}
    </div>
  </aside>`;
}

function heading() {
  const custom={subjects:['A little more clarity.<br>A lot more understanding.','Your notes, diagrams, and practice questions, together in one study space. Pick a subject and make it make sense.'],subject:['Your next idea.','A lesson, an experiment, and a chance to check what you know.'],notes:['Make it your own.','A space for the explanation that finally clicked, a question for class, or the mistake you don’t want to make twice.'],about:['Made for the way we learn.','Shared lessons for the class. A little structure, a clear diagram, and the freedom to work through things at your own pace.'],logic:['Karnaugh maps<br>& Boolean logic','Turn a truth table into a simpler circuit. Explore the patterns, build the groups, and practice the reasoning.']};
  if(route.view==='subject'){const subject=subjects.find(s=>s.id===route.part);if(subject)custom.subject=[esc(subject.title),esc(subject.description)];}
  const [title,description]=custom[route.view]||['Block diagram<br>reduction','Complex systems, one block at a time. Learn to follow the signal, simplify the diagram, and find the transfer function.'];
  const isLogic=route.view==='logic';
  const isFeedback=!custom[route.view];
  const marked=isLogic?state.logicBookmark:state.bookmark;
  const modes=isLogic?logicModes.map(([part,symbol,label])=>[`logic/${part}`,symbol,label]):[['lesson','book','Lesson'],['lab','lab','Reduction lab'],['quiz','quiz','Practice quiz'],['reference','layers','Quick reference']];
  const modeActive=target=>isLogic?target===`logic/${route.part||'explorer'}`:target===route.view;
  return `<section class="page-heading"><div class="heading-line"><h1 id="page-title" tabindex="-1">${title}</h1>${isLogic||isFeedback?`<div class="heading-actions"><button class="icon-button ${marked?'bookmarked':''}" data-action="bookmark" aria-label="${marked?'Remove bookmark':'Bookmark this lesson'}" aria-pressed="${marked}">${icon('bookmark')}</button><button class="icon-button" data-action="share" aria-label="Copy lesson link">${icon('share')}</button></div>`:''}</div><p class="lead">${description}</p>${isLogic||isFeedback?`<div class="lesson-meta"><span>${icon('book')}${isLogic?'Logic Circuit &amp; Design':'Feedback &amp; Control'}</span><span>${icon('layers')}${isLogic?'2–5 variables':'Week 04'}</span><span>${icon('quiz')}${isLogic?'SOP · POS · Truth tables':'8 rules · 12 practice questions'}</span></div><nav class="tabbar ${isLogic?'logic-tabbar':''}" aria-label="Study modes">${modes.map(([target,symbol,label])=>link(target,`${icon(symbol)}${label}`,`class="${modeActive(target)?'active':''}" ${modeActive(target)?'aria-current="page"':''}`)).join('')}</nav>`:''}</section>`;
}

function hero() {
  return `<div class="reduction-preview" id="reduction-preview"><div class="preview-copy"><h2>A smaller diagram.<br> The same system.</h2><p>Step through a reduction. The picture changes. The signal relationship stays.</p><div class="preview-step"><span class="tiny-dot"></span>Step ${state.hero+1} of 3 · ${['Original system','Combine the cascade','Close the feedback loop'][state.hero]}</div></div><div class="preview-drawing">${simpleDiagram(state.hero)}<div class="preview-controls"><div class="step-dots" aria-label="Reduction step">${[0,1,2].map(step=>`<button class="${step===state.hero?'active':''}" data-action="hero-step" data-step="${step}" aria-label="Show step ${step+1}" ${step===state.hero?'aria-current="step"':''}></button>`).join('')}</div><div class="preview-formula math">${['G₁ → G₂','G = G₁G₂',`T = ${fraction('G','1 + GH')}`][state.hero]}</div><button class="button primary" data-action="hero-next">${state.hero===2?'Start again': 'Next step'}${icon(state.hero===2?'reset':'arrow')}</button></div></div></div>`;
}

const completeButton=id=>`<button class="complete-section" data-action="complete" data-section="${id}" aria-pressed="${state.completed.includes(id)}">${icon(state.completed.includes(id)?'check':'circle')}${state.completed.includes(id)?'Section complete':'Mark section complete'}</button>`;
const callout=(text,warning=false)=>`<div class="callout ${warning?'warning':''}">${icon(warning?'info':'light')}<p>${text}</p></div>`;
function lesson() {
  return `${hero()}<div class="reading-layout"><article>
    <section class="article-section" id="big-picture"><div class="section-heading"><h2>See the system. Simplify the map.</h2><span class="source-label">Slides 2, 16</span></div><p>A block diagram is a map of mathematical relationships. Each arrow carries a signal, and each block transforms it. Reduction turns a complicated map into one equivalent block, without changing how the input produces the output.</p><div class="equation-box"><span class="math">T(s) = ${fraction('Y(s)','R(s)')}</span><p class="equation-caption">Overall transfer function = output ÷ input</p></div><p>Think of cruise control: the car compares the speed you want with the speed it measures, then acts on the error. A diagram lets us write that relationship precisely.</p>${callout('<strong>The one rule behind all the rules:</strong> every rearrangement must preserve the same signal equations. A neater picture is useful only if it describes the same system.')}<ul class="goal-list"><li>${icon('check')}Read the signals and junctions before doing the algebra.</li><li>${icon('check')}Recognize a valid cascade, parallel path, or feedback loop.</li><li>${icon('check')}Reduce a diagram and check the result against the original.</li></ul>${completeButton('big-picture')}</section>
    <section class="article-section" id="read-diagram"><div class="section-heading"><h2>First, learn the language.</h2><span class="source-label">Slides 3–10</span></div><p>In this lesson, blocks represent scalar, single-input single-output linear time-invariant transfer functions. We use <span class="math">G</span> as shorthand for <span class="math">G(s)</span>, with zero initial conditions.</p><table class="symbol-table"><thead><tr><th>Symbol</th><th>What it means</th></tr></thead><tbody><tr><td class="math">→ &nbsp; R(s), Y(s)</td><td>A signal and its direction<span>R is the reference input; Y is the output. Intermediate signals can have their own names and physical units.</span></td></tr><tr><td class="math">[ G(s) ]</td><td>A transfer block<span>Output = G(s) × input. The block can represent a controller, plant, sensor, or combined process.</span></td></tr><tr><td>Summing point</td><td>Add the signed inputs<span>The + or − belongs to the incoming arrow. For negative feedback, E = R − HY.</span></td></tr><tr><td>Pickoff point</td><td>Copy a signal into a branch<span>The branch receives the same signal. It is not divided among the outgoing arrows.</span></td></tr></tbody></table><h3>Follow one loop</h3><div class="equation-box">${ruleDiagram('feedback')}<p class="equation-caption">R → error E → forward block G → output Y → feedback H → comparison</p></div><p>At the summing point, reference and feedback must have compatible units. The product <span class="math">GH</span> is the loop transfer function.</p>${callout('<strong>Look at the junction, not the shape.</strong> A line crossing is not a connection unless the diagram marks it as one. Trace arrows and pickoff dots carefully.',true)}${completeButton('read-diagram')}</section>
    <section class="article-section" id="reduction-rules"><div class="section-heading"><h2>Your reduction toolkit.</h2><span class="source-label">Slides 17–19</span></div><p>Begin with the combinations you can see directly. When a junction prevents one, move it with the correct branch compensation. Open a rule to compare the original and equivalent diagrams.</p><div class="rule-overview">${rules.map(rule=>link(`reference/${rule.id}`,`<div><strong>${rule.title}</strong><span>${rule.short}</span></div>${icon('arrow')}`)).join('')}</div>${callout('<strong>Feedback signs are easy to flip:</strong> negative feedback gives <span class="math">G/(1 + GH)</span>; positive feedback gives <span class="math">G/(1 − GH)</span>. Derive it from <span class="math">E = R ∓ HY</span> if you’re unsure.')}<p>Moving a sum or pickoff across a block can introduce <span class="math">1/G</span>. This is an algebraic tool: the inverse must exist, and it may not be a physically realizable component.</p>${completeButton('reduction-rules')}</section>
    <section class="article-section" id="worked-example"><div class="section-heading"><h2>Reduce from the inside out.</h2><span class="source-label">Slides 20–23</span></div><p>There is often more than one valid reduction order. Choose the move that exposes a simple combination while keeping the signal relationships intact.</p><ol class="method-list"><li><strong>Map the paths.</strong><span>Mark the input, output, branch points, and every feedback sign.</span></li><li><strong>Find a small combination.</strong><span>Look for a cascade, parallel pair, or isolated inner feedback loop.</span></li><li><strong>Move a junction when needed.</strong><span>Compensate its branch with G or 1/G, then check its signal.</span></li><li><strong>Redraw after each move.</strong><span>Carry all the remaining branches and signs into the new diagram.</span></li><li><strong>Reduce and check.</strong><span>Find Y/R. Try a limiting case, such as setting a feedback gain to zero.</span></li></ol><div class="next-lesson"><div><h3>Let’s work it through.</h3><p>A warm-up loop, then Example 1(a) from your lecture.</p></div>${link('lab',`Open the reduction lab ${icon('arrow')}`,'class="button primary"')}</div>${completeButton('worked-example')}</section>
    <section class="article-section" id="multiple-inputs"><div class="section-heading"><h2>Two inputs? One at a time.</h2><span class="source-label">Slides 35–40</span></div><p>A linear system can have a reference <span class="math">R</span> and an independent disturbance <span class="math">N</span>. Use superposition: set one independent input to zero, find the other contribution, then add the outputs.</p><div class="equation-box"><span class="math">Y = T<sub>R</sub>R + T<sub>N</sub>N</span></div><h3>A plant-input disturbance</h3><p>This is an original teaching example applying the lecture’s superposition method. Here, N is added after the controller C and before the plant P.</p><div class="equation-box">${superpositionDiagram()}</div><p>Write the signal equation first: <span class="math">Y = P[C(R − HY) + N]</span>. Collect the terms involving Y, then separate the two input contributions.</p><div class="equation-box"><span class="math">Y = ${fraction('CP','1 + CPH')}R + ${fraction('P','1 + CPH')}N</span></div><ul class="goal-list"><li>${icon('check')}With N = 0: the reference transfer is CP/(1 + CPH).</li><li>${icon('check')}With R = 0: the disturbance transfer is P/(1 + CPH).</li></ul>${callout('The disturbance numerator depends on where the disturbance enters. Do not copy this result into a different topology. The example on lecture page 35 has a different arrangement.',true)}${completeButton('multiple-inputs')}<div class="next-lesson"><div><h3>Ready to check your understanding?</h3><p>Try 12 questions with an explanation after every answer.</p></div>${link('quiz',`Start the quiz ${icon('arrow')}`,'class="button primary"')}</div></section>
  </article><aside class="toc" aria-label="On this page"><strong>On this page</strong>${sections.map(s=>link(`lesson/${s.id}`,s.label)).join('')}<div class="toc-bottom">${link('about',`${icon('book')}Based on your Week 4 slides`)}${link('notes',`${icon('note')}Add a personal note`)}</div></aside></div>`;
}

const simpleSteps=[
  {title:'Start with the original system',rule:'Identify the paths',body:'G₁ and G₂ sit in cascade, with no junction between them. The output is returned through H and subtracted from the reference.',math:'e = r − Hy;  y = G₂(G₁e)',why:'The error passes through both forward blocks. The return path begins after G₂, so it belongs around the complete cascade.'},
  {title:'Multiply the cascade blocks',rule:'Cascade',body:'Replace G₁ and G₂ with a single forward block G = G₁G₂. Keep the summing point and the feedback path exactly where they were.',math:'G = G₁G₂;  y = Ge',why:'The output of G₁ becomes the input of G₂. Multiplication preserves the overall input-to-output relationship.'},
  {title:'Close the negative-feedback loop',rule:'Negative feedback',body:'Use G/(1 + GH), then substitute G = G₁G₂. For G₁ = 2, G₂ = 3, and H = 0.5, the equivalent gain is 6/(1 + 3) = 1.5.',math:'T = G₁G₂ / (1 + G₁G₂H)',why:'Substitute e = r − Hy into y = Ge, then collect the y terms: y(1 + GH) = Gr.'},
];

function lab() {
  const chosen=route.part==='lecture'?'lecture':route.part==='sandbox'?'sandbox':route.part==='simple'?'simple':state.lab;
  if(chosen==='sandbox') return sandbox();
  state.lab=chosen;
  const isLecture=chosen==='lecture';
  const steps=isLecture?lectureSteps:simpleSteps;
  const index=isLecture?state.lectureStep:state.simpleStep;
  const step=steps[index];
  return `<div class="view-intro"><div><h2>One move at a time.</h2><p>${isLecture?'Lecture Example 1(a), pages 20–23. Follow each branch as the diagram changes.':'An original warm-up: combine two forward blocks, then close the loop.'}</p></div><nav class="segmented" aria-label="Choose example">${link('lab/simple','Warm-up',`class="${!isLecture?'active':''}"`)}${link('lab/lecture','Lecture example',`class="${isLecture?'active':''}"`)}</nav></div><div class="lab-plate"><div class="plate-header"><strong>${isLecture?'Example 1(a) · Three feedback paths':'Two blocks. One feedback loop.'}</strong><span>Step ${index+1} of ${steps.length}</span></div><div class="lab-scroll-hint">${icon('arrow')}Scroll sideways to see the whole diagram</div><div class="lab-figure-scroll" tabindex="0" role="group" aria-label="Interactive diagram. Scroll horizontally to see the whole figure on a narrow screen.">${isLecture?lectureDiagram(index):simpleDiagram(index)}</div><div class="step-rail" aria-label="Reduction steps">${steps.map((s,i)=>`<button data-action="lab-step" data-step="${i}" class="${index===i?'active':''}" ${index===i?'aria-current="step"':''}>${String(i+1).padStart(2,'0')} &nbsp; ${isLecture?['Map','Move tap','Combine','Move tap','Inner loop','Middle loop','Outer loop'][i]:['Original','Cascade','Feedback'][i]}</button>`).join('')}</div></div><div class="step-explanation" aria-live="polite"><div><h3>${step.title}</h3><p>${step.body}</p><div class="step-math math">${esc(step.math)}</div><p class="small">Rule: <strong>${step.rule}</strong>${step.source?` · Lecture ${step.source}`:''}</p></div><aside class="why-panel"><strong>${icon('light')}Why this works</strong><p>${step.why}</p></aside></div><div class="lab-controls"><button class="button secondary" data-action="lab-back" ${index===0?'disabled':''}>${icon('back')}Previous step</button><div><span class="small muted">${index+1} / ${steps.length}</span><button class="button primary" data-action="${index===steps.length-1?'lab-restart':'lab-next'}">${index===steps.length-1?'Restart example':'Next step'}${icon(index===steps.length-1?'reset':'arrow')}</button></div></div>${isLecture?callout('<strong>Final substitution:</strong> P = G₄ + G₂G₃. The result is <span class="math">T = G₁(G₄ + G₂G₃) / [1 + G₁G₂H₁ + H₂(G₄ + G₂G₃) + G₁(G₄ + G₂G₃)]</span>.'):''}<div class="next-lesson"><div><h3>What happens if the feedback changes?</h3><p>Adjust the gains and try both feedback signs.</p></div>${link('lab/sandbox',`Explore the gain sandbox ${icon('arrow')}`,'class="button secondary"')}</div>`;
}

function sandboxResult() {
  const {gain,denominator}=closedLoop(state.g,state.h,state.sign);
  return `<div class="sandbox-result" id="sandbox-result" aria-live="polite"><div class="math">T = ${fraction(formatNumber(state.g),`1 ${state.sign==='negative'?'+':'−'} (${formatNumber(state.g)})(${formatNumber(state.h)})`)} = ${formatNumber(gain)}</div><p>${gain===null?'The denominator is zero. There is no finite scalar transfer ratio at these values.':`With R = 1, Y = ${formatNumber(gain)}. Denominator = ${formatNumber(denominator)}.`}</p></div>`;
}

function sandbox() {
  return `<div class="view-intro"><div><h2>Feel what feedback changes.</h2><p>Try constant gains, then connect the numbers to the equation.</p></div>${link('lab/simple',`${icon('back')}Back to the walkthrough`,'class="button text"')}</div><div class="sandbox"><div class="sandbox-diagram"><div class="plate-header"><strong>Gain sandbox</strong><span>Illustrative scalar gains</span></div><div id="sandbox-diagram">${simpleDiagram(1,{g:`G = ${formatNumber(state.g)}`,h:`H = ${formatNumber(state.h)}`,sign:state.sign})}</div>${sandboxResult()}</div><div class="sandbox-controls"><div class="range-control"><label for="forward-gain">Forward gain G<output id="forward-output">${formatNumber(state.g)}</output></label><input id="forward-gain" type="range" min="0" max="10" step="0.1" value="${state.g}"><div class="range-limits"><span>0</span><span>10</span></div></div><div class="range-control"><label for="feedback-gain">Feedback gain H<output id="feedback-output">${formatNumber(state.h)}</output></label><input id="feedback-gain" type="range" min="0" max="2" step="0.1" value="${state.h}"><div class="range-limits"><span>0</span><span>2</span></div></div><div class="feedback-select"><label for="feedback-sign">Feedback sign</label><select id="feedback-sign"><option value="negative" ${state.sign==='negative'?'selected':''}>Negative · subtract the feedback</option><option value="positive" ${state.sign==='positive'?'selected':''}>Positive · add the feedback</option></select></div></div></div>${callout('<strong>A transfer ratio, not a stability test.</strong> These controls use constant scalar gains. For dynamic G(s) and H(s), stability depends on the closed-loop poles. A positive numerical denominator does not establish stability.',true)}<div class="reading-layout"><section><h3>Try these three cases</h3><ol class="method-list"><li><strong>Remove feedback: H = 0.</strong><span>The closed-loop ratio becomes G.</span></li><li><strong>Compare the two signs.</strong><span>At G = 2 and H = 0.2, negative feedback gives about 1.429; positive gives about 3.333.</span></li><li><strong>Find the singular case.</strong><span>With positive feedback, G = 2 and H = 0.5 gives 1 − GH = 0.</span></li></ol></section></div>`;
}

function quizPage() {
  if(state.showResults) return quizResults();
  const q=quiz[state.qIndex];
  const answer=state.answers[q.id];
  const checked=Number.isInteger(answer);
  const results=quizResult(quiz,state.answers);
  return `<div class="quiz-layout"><div class="quiz-top"><span>Question ${state.qIndex+1} of ${quiz.length}</span><span>${results.answered} answered · ${results.correct} correct</span></div><div class="quiz-track" aria-label="Quiz questions">${quiz.map((question,i)=>`<button class="${Number.isInteger(state.answers[question.id])?'answered ':''}${i===state.qIndex?'active':''}" data-action="quiz-go" data-index="${i}" aria-label="Go to question ${i+1}" ${i===state.qIndex?'aria-current="step"':''}></button>`).join('')}</div><h2 class="quiz-question">${q.prompt}</h2><p class="quiz-topic">${q.topic} · Original practice question</p>${q.diagram?`<figure class="quiz-figure">${ruleDiagram(q.diagram)}</figure>`:''}<div class="quiz-options" role="group" aria-label="Answer choices">${q.choices.map((choice,index)=>`<button class="quiz-option ${checked?(index===q.correct?'correct':index===answer?'incorrect':''):state.selection===index?'selected':''}" data-action="quiz-choice" data-choice="${index}" aria-pressed="${checked?answer===index:state.selection===index}" ${checked?'disabled':''}><span class="option-letter">${String.fromCharCode(65+index)}</span><span>${choice}</span>${checked&&index===q.correct?`<span class="answer-status">Correct answer</span>${icon('check')}`:checked&&index===answer?'<span class="answer-status">Your answer</span>':''}</button>`).join('')}</div>${checked?`<div class="answer-feedback ${answer!==q.correct?'incorrect':''}" id="answer-feedback" tabindex="-1" role="status"><strong>${answer===q.correct?'That’s right.':'A useful one to revisit.'}</strong><p>${q.explanation}</p>${q.rule?link(`reference/${q.rule}`,'Review this rule'):link('lesson/multiple-inputs','Review superposition')}</div>`:''}<div class="quiz-actions"><button class="button text" data-action="quiz-previous" ${state.qIndex===0?'disabled':''}>${icon('back')}Previous</button>${checked?`<button class="button primary" data-action="quiz-next">${state.qIndex===quiz.length-1?'See my results':'Next question'}${icon('arrow')}</button>`:`<button class="button primary" data-action="quiz-check" ${state.selection===null?'disabled':''}>Check answer${icon('check')}</button>`}</div><p class="notes-help">No timer. No pressure. Work through the reasoning, then try again whenever you like.</p>${results.answered>0?'<button class="button text small" data-action="quiz-results">View progress</button>':''}</div>`;
}

function quizResults() {
  const result=quizResult(quiz,state.answers);
  if(result.answered===quiz.length) {state.best=Math.max(state.best,result.percent);save();}
  return `<div class="quiz-layout results"><div class="result-number">${result.correct}<span style="font-size:25px;color:var(--muted)"> / ${result.total}</span></div><h2>${result.answered<result.total?'Your practice so far.':result.correct===result.total?'The connections are clicking.':'Every attempt makes it clearer.'}</h2><p>${result.answered<result.total?`${result.total-result.answered} questions are still unanswered.`:`You answered ${result.percent}% correctly. Review any rules that need another look.`}</p><div class="results-buttons"><button class="button primary" data-action="quiz-resume">${result.answered<result.total?'Continue practice':'Review answers'}${icon('arrow')}</button><button class="button secondary" data-action="quiz-restart">${icon('reset')}Try again</button></div><div class="review-list">${quiz.map((q,i)=>`<div class="review-item"><div><strong>${i+1}. ${q.topic}</strong><span>${!Number.isInteger(state.answers[q.id])?'Not answered':state.answers[q.id]===q.correct?'Correct':'Worth reviewing'}</span></div><button class="button text" data-action="quiz-go" data-index="${i}">${Number.isInteger(state.answers[q.id])&&state.answers[q.id]===q.correct?icon('check'):'Review'}${icon('chevron')}</button></div>`).join('')}</div></div>`;
}

function reference() {
  const rule=rules.find(r=>r.id===route.part)||rules[0];
  return `<div class="view-intro"><div><h2>Keep the rules within reach.</h2><p>Compare the diagrams. Preserve the signals. Check the signs.</p></div><button class="button text" data-action="print">${icon('print')}Print this rule</button></div><div class="reference-layout"><nav class="reference-nav" aria-label="Reduction rules"><input class="reference-search" type="search" aria-label="Filter reduction rules" placeholder="Find a rule…">${rules.map(r=>link(`reference/${r.id}`,r.title,`data-rule-link="${r.title.toLowerCase()}" class="${r.id===rule.id?'active':''}" ${r.id===rule.id?'aria-current="page"':''}`)).join('')}</nav><article class="rule-detail"><div class="section-heading"><h3>${rule.title}</h3><span class="source-label">Lecture ${rule.source}</span></div><p>${rule.summary}</p><div class="rule-comparison"><figure class="rule-figure" tabindex="0" aria-label="Original diagram, scroll horizontally on a narrow screen"><figcaption>Original</figcaption><span class="diagram-scroll-hint">${icon('arrow')}Scroll sideways for the full diagram</span>${ruleDiagram(rule.diagram,false)}</figure><figure class="rule-figure" tabindex="0" aria-label="Equivalent diagram, scroll horizontally on a narrow screen"><figcaption>Equivalent</figcaption><span class="diagram-scroll-hint">${icon('arrow')}Scroll sideways for the full diagram</span>${ruleDiagram(rule.diagram,true)}</figure></div><div class="equation-box rule-equation"><span class="math">${rule.formula}</span></div><h3>Why it works</h3><p>${rule.why}</p><div class="step-math math">${rule.equation}</div>${callout(rule.caution,true)}${link('quiz',`Practice this understanding ${icon('arrow')}`,'class="button primary"')}</article></div>`;
}

function notes() {
  const logic=subjectId()==='logic-circuit-design';
  const note=logic?state.logicNotes:state.notes;
  const noteTitle=logic?'Karnaugh maps & Boolean logic':'Block diagram reduction';
  return `<div class="notes-layout"><div class="notes-toolbar"><label for="personal-notes">${noteTitle} · Personal notes</label><span class="save-status" id="save-status">${persistent?'Saved on this device':'Browser storage unavailable'}</span></div><textarea id="personal-notes" class="notes-editor" spellcheck="true" placeholder="What finally made sense?\n\nA rule I want to remember…\nA question for the next class…">${esc(note)}</textarea><div class="notes-actions"><button class="button secondary" data-action="export-notes">${icon('download')}Download my notes</button>${link(logic?'logic/review':'lesson',`Return to the lesson ${icon('arrow')}`,'class="button text"')}</div><p class="notes-help">Your notes are private to this browser on this device. They are not shared with classmates or synced to an account. Download a copy to keep a backup.</p>${callout(logic?'Explain why a changing variable disappears from a group, or write a reminder about the difference between SOP and POS.':'Try explaining <strong>why</strong> a moved pickoff needs G or 1/G in your own words. If the branch signal still makes sense, you’ve understood the move.')}</div>`;
}

function subjectIndex() {
  const selected=route.view==='subject'?subjects.find(s=>s.id===route.part):null;
  if(route.view==='subject'&&!selected) return notFound();
  return `<div class="subject-banner"><div><h2>${selected?'Your study tools.':'A place for every subject.'}</h2><p>${selected?'Read it, explore it, and check what you know.':'Two subjects, visual explanations, and practice tools. Pick what you’re working on today.'}</p></div><div class="subject-mark">${icon(selected?'network':'book')}</div></div>${(selected?selected.lessons:subjects).map(item=>`<a class="subject-row" href="#${selected?item.route:`subject/${item.id}`}">${icon(selected?'layers':item.icon)}<div><h3>${item.title}</h3><p>${selected?`${item.week?`Week ${item.week}`:item.kind||'Lesson'} · ${item.description}`:item.description}</p></div><div class="subject-count">${selected?'Open lesson':`${item.lessons.length} lesson`}${icon('arrow')}</div></a>`).join('')}${!selected?`<div class="empty-subjects">${icon('plus')}<div><h3>Room for whatever you’re learning next.</h3><p>A new lecture, a tough topic, a better explanation. There’s room for it here.</p></div></div>`:''}${state.bookmark?`<div class="next-lesson"><div><h3>Your saved lesson</h3><p>Block diagram reduction · Feedback &amp; Control</p></div>${link('lesson',`Continue studying ${icon('arrow')}`,'class="button primary"')}</div>`:''}${state.logicBookmark?`<div class="next-lesson"><div><h3>Your saved logic tools</h3><p>Karnaugh maps &amp; Boolean logic · Logic Circuit &amp; Design</p></div>${link('logic/explorer',`Continue studying ${icon('arrow')}`,'class="button primary"')}</div>`:''}`;
}

function about() {
  return `<article class="about-layout"><h2>One study space. Many subjects.</h2><p>SchoolNotes brings class notes, visual explanations, interactive examples, and practice into one place. Feedback &amp; Control and Logic Circuit &amp; Design each have their own lessons and interactive tools.</p><h2>Where the Feedback &amp; Control lesson comes from</h2><p><strong>Week4_block diagrams_reduction.pdf</strong>, a 43-page lecture deck supplied for this course. Page references below use the PDF page numbers.</p><table class="symbol-table"><thead><tr><th>Pages</th><th>What we use</th></tr></thead><tbody><tr><td>2–16</td>Diagram notation, processes, signals, units, and feedback.</td></tr><tr><td>17–19</td>Reduction rules and junction-moving techniques.</td></tr><tr><td>20–23</td>Example 1(a), recreated in the guided reduction lab.</td></tr><tr><td>35–40</td>Superposition for multiple independent inputs.</td></tr></tbody></table><p class="notes-help">The warm-up loop, gain sandbox, plant-input disturbance example, and quiz questions are original teaching material. The original slide PDF is not bundled with this public-ready site.</p><h2>Logic Circuit &amp; Design</h2><p>The source is your <strong>LogicCircuitAndDesign.html</strong> reviewer. It contributes the five-variable seatwork, four map layouts, generated practice, truth-table problems, and grouping tools. The review notes clarify standard SOP/POS semantics; POS answers represent the displayed original function, with maxterm prompts naming its zero rows.</p><p>Logic quiz generation and current-question actions are saved on this device so you can resume after a reload. Notes and bookmarks are separate for each subject.</p><h2>Feedback and Control assumptions</h2><ul><li>Blocks use scalar SISO linear time-invariant transfer functions, with zero initial conditions.</li><li>We often write G for G(s). Algebraic moves involving 1/G require the relevant inverse to exist.</li><li>All summing-point input units must agree. Each sign belongs to its incoming branch.</li><li>Transfer-function reduction describes the input-output relationship. It does not automatically prove internal stability or physical realizability.</li></ul><h2>Your place, on your device</h2><p>Lesson checkmarks, bookmarks, quiz answers, walkthrough position, and personal notes use this browser’s local storage. Clearing browser data clears them. No login, analytics, or shared database is used.</p><div class="next-lesson"><div><h3>Find your own way through it.</h3><p>Read first, experiment first, or jump straight to a rule.</p></div>${link('subjects',`Browse subjects ${icon('arrow')}`,'class="button primary"')}</div></article>`;
}

function logicView() {
  const part=route.part||'explorer';
  const copy={explorer:['One function. Four ways to see it.','Your original five-variable seatwork, with selectable groups and a variable-by-variable explanation.'],review:['Make the patterns make sense.','Read a concept, open its worked widget, and test the reasoning for yourself.'],practice:['Practice the reasoning.','Generated questions take you from map values to groups and a minimized answer. Your attempt saves automatically.'],'truth-tables':['Start with the inputs.','Work from a word problem, Boolean expression, or minterm list. Fill every output, then check your thinking.'],paper:['Take the working to paper.','The seatwork function and all four layouts, with group locations and the complete SOP.']};
  const [title,description]=copy[part]||copy.explorer;
  return `<div class="view-intro"><div><h2>${title}</h2><p>${description}</p></div>${part==='paper'?`<button class="button text" data-action="print">${icon('print')}Print the guide</button>`:''}</div><div id="logic-root"></div>`;
}

function notFound() { return `<div class="about-layout"><h2>This note hasn’t been written yet.</h2><p class="lead">That link doesn’t match a lesson in this study space.</p>${link('subjects',`Browse subjects ${icon('arrow')}`,'class="button primary"')}</div>`; }

function searchDialog() { return `<dialog class="search-dialog" id="search-dialog" aria-label="Search SchoolNotes"><div class="search-header">${icon('search')}<input id="search-input" type="search" placeholder="Search a topic, rule, or note…" aria-label="Search notes" autocomplete="off"><button class="icon-button" data-action="close-search" aria-label="Close search">${icon('close')}</button></div><div class="search-results" id="search-results"></div><div class="search-footer">Search this study space · Press Esc to close</div></dialog>`; }
function searchResults(query='') {
  const normalized=query.trim().toLowerCase();
  const matches=searchEntries.filter(entry=>`${entry.title} ${entry.detail}`.toLowerCase().includes(normalized));
  $('#search-results').innerHTML=matches.length?matches.slice(0,12).map(entry=>link(entry.target,`<strong>${entry.title}</strong><span>${entry.detail}</span>`,'class="search-result"')).join(''):'<p class="search-empty">No matching notes yet. Try “feedback”, “pickoff”, or “quiz”.</p>';
}

function render({preserve=false,focus=false}={}) {
  const scroll=window.scrollY;
  route=currentRoute();
  const views={lesson,lab,quiz:quizPage,reference,notes,subjects:subjectIndex,subject:subjectIndex,about,logic:logicView};
  const view=views[route.view]||notFound;
  const activeSubject=subjects.find(s=>s.id===subjectId());
  const sectionTitle=['subjects','subject','notes','about'].includes(route.view)?(route.view==='notes'?'My notes':route.view==='about'?'About this space':route.view==='subject'?'Study tools':'All subjects'):route.view==='logic'?'K-map tools':'Week 04';
  const breadcrumbs=route.view==='subjects'?'<span>All subjects</span>':route.view==='about'?`${link('subjects','Subjects')}${icon('chevron')}<span>About this space</span>`:`${link('subjects','Subjects')}${icon('chevron')}<span class="crumb-subject">${link(`subject/${activeSubject.id}`,esc(activeSubject.title))}</span><span class="crumb-subject">${icon('chevron')}</span><span>${sectionTitle}</span>`;
  document.documentElement.dataset.theme=state.theme;
  $('#app').innerHTML=`${sidebar()}<div class="workspace"><header class="topbar"><button class="icon-button mobile-menu" data-action="open-menu" aria-label="Open navigation" aria-expanded="false">${icon('menu')}</button><div class="breadcrumbs">${breadcrumbs}</div><div class="topbar-tools"><button class="search-open" data-action="open-search" aria-label="Search SchoolNotes">${icon('search')}<span>Search your notes</span><kbd>Ctrl K</kbd></button><button class="icon-button theme-control" data-action="theme" aria-label="Switch to ${state.theme==='dark'?'light':'dark'} mode" title="Switch to ${state.theme==='dark'?'light':'dark'} mode">${icon(state.theme==='dark'?'sun':'moon')}</button></div></header><main id="main">${heading()}<div class="page-body" id="view">${view()}</div></main><footer class="page-footer"><span>SchoolNotes · A little clearer, together.</span>${link('about','Lesson sources &amp; how this works')}</footer></div>${searchDialog()}`;
  if(route.view==='logic')mountLogic($('#logic-root'),route.part||'explorer',{navigate:mode=>{if(location.hash!==`#logic/${mode}`)nav(`logic/${mode}`);}});
  document.title=`${route.view==='logic'?'Karnaugh maps & Boolean logic':route.view==='subjects'?'Your study space':route.view==='notes'?'My notes':route.view==='about'?'About':route.view==='subject'?activeSubject.title:'Block diagram reduction'} · SchoolNotes`;
  if(route.view==='lesson'&&sections.some(s=>s.id===route.part)) requestAnimationFrame(()=>document.getElementById(route.part)?.scrollIntoView({behavior:'instant',block:'start'}));
  else if(preserve) window.scrollTo({top:scroll,left:0,behavior:'instant'});
  else window.scrollTo({top:0,left:0,behavior:'instant'});
  if(focus) $('#page-title')?.focus({preventScroll:true});
}

function updateLab(delta,exact) { const key=state.lab==='lecture'?'lectureStep':'simpleStep'; const max=state.lab==='lecture'?6:2;state[key]=Math.min(max,Math.max(0,exact??state[key]+delta));save();$('#view').innerHTML=lab(); }
function updateSandbox() { $('#forward-output').textContent=formatNumber(state.g);$('#feedback-output').textContent=formatNumber(state.h);$('#sandbox-result').outerHTML=sandboxResult();$('#sandbox-diagram').innerHTML=simpleDiagram(1,{g:`G = ${formatNumber(state.g)}`,h:`H = ${formatNumber(state.h)}`,sign:state.sign}); }
function openSearch() { searchResults();$('#search-dialog').showModal();$('#search-input').focus(); }
function closeSearch() {$('#search-dialog')?.close();}
function updateQuiz() { $('#view').innerHTML=quizPage(); }

document.addEventListener('click',async event=>{
  if(event.target.closest('.skip-link')) {event.preventDefault();$('#main').setAttribute('tabindex','-1');$('#main').focus();$('#main').scrollIntoView({behavior:'instant'});return;}
  const searchLink=event.target.closest('.search-result');
  if(searchLink) closeSearch();
  const control=event.target.closest('[data-action]');
  if(!control) return;
  const action=control.dataset.action;
  if(action==='hero-next'||action==='hero-step') {state.hero=action==='hero-next'?(state.hero+1)%3:Number(control.dataset.step);$('#reduction-preview').outerHTML=hero();}
  if(action==='bookmark') {const key=route.view==='logic'?'logicBookmark':'bookmark';state[key]=!state[key];const ok=save();control.classList.toggle('bookmarked',state[key]);control.setAttribute('aria-pressed',String(state[key]));control.setAttribute('aria-label',state[key]?'Remove bookmark':'Bookmark this lesson');toast(ok?(state[key]?'Lesson saved to your study space.':'Bookmark removed.'):'Bookmark changed for this visit; browser storage is unavailable.');}
  if(action==='share') {try {await navigator.clipboard.writeText(`${location.href.split('#')[0]}#${route.view==='logic'?`logic/${route.part||'explorer'}`:'lesson'}`);toast('Study link copied.');}catch{toast('Copy the page address from your browser to share these notes.');}}
  if(action==='complete') {const id=control.dataset.section;state.completed=state.completed.includes(id)?state.completed.filter(s=>s!==id):[...state.completed,id];const ok=save();const completed=state.completed.includes(id);control.innerHTML=`${icon(completed?'check':'circle')}${completed?'Section complete':'Mark section complete'}`;control.setAttribute('aria-pressed',String(completed));const asideMarkup=sidebar();$('#sidebar').outerHTML=asideMarkup.slice(asideMarkup.indexOf('<aside'));if(!ok)toast('Progress is kept for this visit; browser storage is unavailable.');}
  if(action==='theme') {state.theme=state.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=state.theme;control.innerHTML=icon(state.theme==='dark'?'sun':'moon');control.setAttribute('aria-label',`Switch to ${state.theme==='dark'?'light':'dark'} mode`);control.title=`Switch to ${state.theme==='dark'?'light':'dark'} mode`;save();}
  if(action==='lab-next')updateLab(1);
  if(action==='lab-back')updateLab(-1);
  if(action==='lab-step')updateLab(0,Number(control.dataset.step));
  if(action==='lab-restart')updateLab(0,0);
  if(action==='quiz-choice'){state.selection=Number(control.dataset.choice);updateQuiz();$(`[data-choice="${state.selection}"]`)?.focus();}
  if(action==='quiz-check'&&state.selection!==null){const q=quiz[state.qIndex];state.answers[q.id]=state.selection;const ok=save();state.selection=null;updateQuiz();$('#answer-feedback')?.focus();if(!ok)toast('Answers are kept for this visit; browser storage is unavailable.');}
  if(action==='quiz-next'){if(state.qIndex===quiz.length-1)state.showResults=true;else state.qIndex++;state.selection=null;updateQuiz();}
  if(action==='quiz-previous'){state.qIndex=Math.max(0,state.qIndex-1);state.selection=null;updateQuiz();}
  if(action==='quiz-go'){state.qIndex=Number(control.dataset.index);state.showResults=false;state.selection=null;updateQuiz();}
  if(action==='quiz-results'){state.showResults=true;updateQuiz();}
  if(action==='quiz-resume'){state.showResults=false;const first=quiz.findIndex(q=>!Number.isInteger(state.answers[q.id]));state.qIndex=first<0?0:first;state.selection=null;updateQuiz();}
  if(action==='quiz-restart'){state.answers={};state.qIndex=0;state.selection=null;state.showResults=false;save();updateQuiz();toast('A fresh attempt. You’ve got this.');}
  if(action==='open-search')openSearch();
  if(action==='close-search')closeSearch();
  if(action==='open-menu'){$('#sidebar').classList.add('open');$('.menu-backdrop').classList.add('open');control.setAttribute('aria-expanded','true');}
  if(action==='close-menu'){$('#sidebar').classList.remove('open');$('.menu-backdrop').classList.remove('open');$('.mobile-menu')?.setAttribute('aria-expanded','false');}
  if(action==='print')window.print();
  if(action==='export-notes'){const logic=subjectId()==='logic-circuit-design';const note=logic?state.logicNotes:state.notes;const title=logic?'Karnaugh maps & Boolean logic':'Block diagram reduction';const blob=new Blob([`# ${title}\n\n${note||'No personal notes yet.'}\n`],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=logic?'schoolnotes-logic-circuit-design.md':'schoolnotes-block-diagram-reduction.md';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your notes have been downloaded.');}
});

document.addEventListener('input',event=>{
  if(event.target.id==='search-input')searchResults(event.target.value);
  if(event.target.id==='forward-gain'){state.g=Number(event.target.value);updateSandbox();}
  if(event.target.id==='feedback-gain'){state.h=Number(event.target.value);updateSandbox();}
  if(event.target.id==='personal-notes'){state[subjectId()==='logic-circuit-design'?'logicNotes':'notes']=event.target.value;const ok=save();$('#save-status').textContent=ok?'Saved on this device':'Not saved · Download a backup';}
  if(event.target.classList.contains('reference-search')){const query=event.target.value.trim().toLowerCase();document.querySelectorAll('[data-rule-link]').forEach(element=>element.hidden=!element.dataset.ruleLink.includes(query));}
});
document.addEventListener('change',event=>{if(event.target.id==='feedback-sign'){state.sign=event.target.value;updateSandbox();}});
document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSearch();}if(event.key==='Escape'){$('#sidebar')?.classList.remove('open');$('.menu-backdrop')?.classList.remove('open');$('.mobile-menu')?.setAttribute('aria-expanded','false');}});
window.addEventListener('hashchange',()=>render({focus:true}));
render();
