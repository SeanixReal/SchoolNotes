let diagramSequence = 0;

const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

function drawing(title, description, width, height, render) {
  const id = `diagram-${++diagramSequence}`;
  const text = (x,y,value,size=21,extra='') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" ${extra}>${escape(value)}</text>`;
  const wire = (path, accent=false, arrow=true) => `<path class="wire${accent?' active':''}" d="${path}"${arrow?` marker-end="url(#${id}-arrow)"`:''}/>`;
  const block = (x,y,w,h,label,accent=false) => `<g class="block${accent?' active':''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${typeof label==='object'?`${text(x+w/2,y+h*.37,label.num,Math.min(21,w/8))}<path class="fraction-line" d="M${x+12} ${y+h*.49}h${w-24}"/>${text(x+w/2,y+h*.78,label.den,Math.min(18,w/9))}`:text(x+w/2,y+h/2+7,label,22)}</g>`;
  const sum = (x,y,side='−', sidePosition='below') => `<g class="sum"><circle cx="${x}" cy="${y}" r="15"/>${text(x-23,y-12,'+',17)}${text(x-15,sidePosition==='above'?y-23:y+32,side,19)}</g>`;
  const tap = (x,y) => `<circle class="tap" cx="${x}" cy="${y}" r="4"/>`;
  return `<svg class="signal-diagram" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">${escape(title)}</title><desc id="${id}-desc">${escape(description)}</desc><defs><marker id="${id}-arrow" markerWidth="7" markerHeight="7" refX="6.5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7z" fill="context-stroke"/></marker></defs>${render({text,wire,block,sum,tap})}</svg>`;
}

export function simpleDiagram(step=0, options={}) {
  const {sign='negative',g='G₁G₂',h='H'}=options;
  return drawing('A step-by-step feedback reduction',step<2?'Reference R enters a summing point. Two forward blocks are in cascade. Output Y returns through H to the summing point.':`The equivalent transfer function is ${g} divided by one ${sign==='negative'?'plus':'minus'} ${g} times ${h}.`,700,260,({text,wire,block,sum,tap})=>{
    if(step>=2) return `${text(35,91,'R(s)',20)}${wire('M60 120H200')}${block(200,72,300,96,{num:g,den:`1 ${sign==='negative'?'+':'−'} ${g}${h}`},true)}${wire('M500 120H640')}${text(660,91,'Y(s)',20)}${text(350,220,'One block. The same input-to-output relationship.',16,'class="diagram-caption"')}`;
    return `${text(37,68,'R(s)',20)}${wire('M60 95H125')}${sum(140,95,sign==='negative'?'−':'+')}${wire('M155 95H225')}${step===0?`${block(225,63,110,64,'G₁',true)}${wire('M335 95H395',true)}${block(395,63,110,64,'G₂',true)}`:block(225,63,280,64,g,true)}${wire('M505 95H640')}${text(661,68,'Y(s)',20)}${tap(580,95)}${wire('M580 95V205H415')}${block(305,177,110,56,h)}${wire('M305 205H140V110')}${text(188,76,'E(s)',17)}${text(470,246,'feedback path',14,'class="diagram-caption"')}`;
  });
}

export function ruleDiagram(kind,after=false) {
  const title = `${kind.replaceAll('-',' ')}: ${after?'equivalent':'original'} diagram`;
  return drawing(title,'Arrows show signal direction. Signs at summing points belong to the incoming branches. Branch compensation preserves the original signal.',650,235,({text,wire,block,sum,tap})=>{
    const ends=`${text(25,68,'r',20)}${text(625,68,'y',20)}`;
    if(kind==='cascade') return `${ends}${wire('M40 95H150')}${after?block(150,63,340,64,'G₁G₂',true):`${block(150,63,120,64,'G₁',true)}${wire('M270 95H370',true)}${block(370,63,120,64,'G₂',true)}`}${wire('M490 95H610')}${text(325,197,after?'y = (G₁G₂)r':'x = G₁r, then y = G₂x',18)}`;
    if(kind==='parallel') return after?`${ends}${wire('M40 100H200')}${block(200,67,250,66,'G₁ + G₂',true)}${wire('M450 100H610')}`:`${text(30,96,'r',20)}${wire('M45 120H100',false,false)}${tap(100,120)}${wire('M100 120V55H220')}${wire('M100 120V185H220')}${block(220,28,135,54,'G₁',true)}${block(220,158,135,54,'G₂',true)}${wire('M355 55H490V105')}${wire('M355 185H490V135')}${sum(490,120,'+')}${wire('M505 120H610')}${text(625,96,'y',20)}`;
    if(kind==='feedback') return after?`${ends}${wire('M40 105H175')}${block(175,59,300,92,{num:'G',den:'1 + GH'},true)}${wire('M475 105H610')}`:`${ends}${wire('M40 80H105')}${sum(120,80)}${wire('M135 80H250')}${block(250,48,140,64,'G',true)}${wire('M390 80H610')}${tap(530,80)}${wire('M530 80V185H390')}${block(250,158,140,54,'H')}${wire('M250 185H120V95')}`;
    if(kind.startsWith('sum-')) {
      const beforeBlock = kind==='sum-after'?!after:after;
      const compensation = kind==='sum-after'?'G':'1/G';
      return `${ends}${beforeBlock?`${wire('M40 90H165')}${sum(180,90,'+')}${wire('M195 90H355')}${block(355,58,130,64,'G')}${wire('M485 90H610')}`:`${wire('M40 90H165')}${block(165,58,130,64,'G')}${wire('M295 90H455')}${sum(470,90,'+')}${wire('M485 90H610')}`}${text(beforeBlock?180:470,219,'d',20)}${after?`${block((beforeBlock?180:470)-50,141,100,48,compensation,true)}${wire(`M${beforeBlock?180:470} 202V189`)}${wire(`M${beforeBlock?180:470} 141V105`,true)}`:wire(`M${beforeBlock?180:470} 202V105`)}`;
    }
    if(kind.startsWith('tap-')) {
      const tapBefore = kind==='tap-after'?!after:after;
      const x=tapBefore?145:510;
      return `${ends}${wire('M40 80H250')}${block(250,48,150,64,'G')}${wire('M400 80H610')}${tap(x,80)}${after?`${wire(`M${x} 80V133`)}${block(x-55,133,110,48,kind==='tap-after'?'1/G':'G',true)}${wire(`M${x} 181V210`)}`:wire(`M${x} 80V210`)}${text(x+28,220,'b',19)}`;
    }
    return `${ends}${wire('M40 90H175')}${sum(190,90,after?'+':'−')}${wire('M205 90H425')}${sum(440,90,after?'−':'+')}${wire('M455 90H610')}${wire('M190 195V105')}${wire('M440 195V105')}${text(190,220,after?'b':'a',20)}${text(440,220,after?'a':'b',20)}`;
  });
}

export const lectureSteps = [
  { title:'Read the original diagram', rule:'Identify the paths', body:'There are three negative-feedback summing points. G₄ is a parallel path around G₂G₃. The H₁ branch samples the signal after G₂, before G₃.', math:'a = G₂b;  Y = G₃a + G₄b', why:'Name the intermediate signal b after the third summing point, and a after G₂. Tracking these signals prevents accidental changes to the feedback.', source:'p. 20' },
  { title:'Move the first pickoff before G₂', rule:'Pickoff before a block', body:'The H₁ branch used to sample a = G₂b. Move its tap to b and add a factor G₂ on that branch.', math:'H₁a = H₁G₂b', why:'Only the sampled branch is compensated. The forward path through G₂ and G₃ is unchanged.', source:'p. 21' },
  { title:'Combine cascade and parallel paths', rule:'Cascade, then parallel', body:'First combine G₂ and G₃. Then add the parallel block G₄. Call the resulting forward block P.', math:'P = G₄ + G₂G₃', why:'Both forward branches now share exactly the same input b and output Y. P is shorthand, not a new physical component.', source:'pp. 21–22' },
  { title:'Move the second pickoff after P', rule:'Pickoff after a block', body:'The middle return branch sampled b. Since Y = Pb, move that tap to Y and divide the branch by P.', math:'H₁G₂b = (H₁G₂/P)Y', why:'The middle and outer feedback paths can now be expressed using the same output signal. The move assumes P is invertible as a transfer expression.', source:'p. 22' },
  { title:'Reduce the inner H₂ loop', rule:'Negative feedback', body:'Replace P with its closed-loop equivalent around H₂. Keep G₁ in front and H₁G₂/P in the middle return path.', math:'F = P / (1 + H₂P)', why:'The third summing point subtracts H₂Y. Its local forward path is P.', source:'p. 23' },
  { title:'Reduce the middle loop', rule:'Cascade and negative feedback', body:'The forward path is now G₁F. The return gain is H₁G₂/P. Substitute F and simplify.', math:'Q = G₁P / (1 + H₂P + G₁G₂H₁)', why:'The P factors cancel in the loop product G₁F(H₁G₂/P). The outer unity loop still remains.', source:'p. 23' },
  { title:'Close the outer unity-feedback loop', rule:'Negative unity feedback', body:'The remaining forward block is Q and the return path is 1. Use Q/(1 + Q), then substitute P.', math:'T = G₁P / (1 + G₁G₂H₁ + H₂P + G₁P)', why:'Finally replace P by G₄ + G₂G₃. This matches the transfer function shown on page 23.', source:'p. 23' },
];

export function lectureDiagram(step=0) {
  return drawing(`Lecture Example 1(a), step ${step+1}`,lectureSteps[step].body,900,370,({text,wire,block,sum,tap})=>{
    const ends=`${text(30,98,'R(s)',20)}${text(866,98,'Y(s)',20)}`;
    if(step===6) return `${ends}${wire('M50 125H220')}${block(220,74,455,102,{num:'G₁P',den:'1 + G₁G₂H₁ + H₂P + G₁P'},true)}${wire('M675 125H845')}${text(450,245,'P = G₄ + G₂G₃',24)}`;
    if(step===5) return `${ends}${wire('M50 125H100')}${sum(115,125)}${wire('M130 125H255')}${block(255,75,455,100,{num:'G₁P',den:'1 + H₂P + G₁G₂H₁'},true)}${wire('M710 125H845')}${tap(800,125)}${wire('M800 125V310H115V140')}${text(510,342,'outer unity feedback',17,'class="diagram-caption"')}`;
    const hasP=step>=2, relocated=step>=3;
    const body = step===4
      ? `${wire('M275 125H340')}${block(340,87,365,76,{num:'P',den:'1 + H₂P'},true)}${wire('M705 125H845')}`
      : `${wire('M275 125H325')}${sum(340,125)}${wire('M355 125H400')}${text(378,103,'b',18)}${hasP?`${block(400,93,310,64,'P = G₄ + G₂G₃',true)}${wire('M710 125H845')}`:`${block(400,93,95,64,'G₂',step===1)}${wire('M495 125H565')}${text(530,103,'a',18)}${block(565,93,95,64,'G₃')}${wire('M660 125H755')}${sum(770,125,'+','above')}${wire('M785 125H845')}${tap(375,125)}${wire('M375 125V40H515')}${block(515,14,110,52,'G₄')}${wire('M625 40H770V110')}`}${tap(815,125)}${wire('M815 125V215H670')}${block(570,190,100,50,'H₂')}${wire('M570 215H340V140')}`;
    return `${ends}${wire('M50 125H85')}${sum(100,125)}${wire('M115 125H155')}${sum(170,125)}${wire('M185 125H200')}${block(200,98,75,54,'G₁')}${body}${tap(830,125)}${wire('M830 125V335H100V140')}${tap(relocated?795:step===0?530:380,125)}${wire(`M${relocated?795:step===0?530:380} 125V275H345`)}${block(205,250,140,50,relocated?'H₁G₂/P':step===0?'H₁':'H₁G₂',step===1||step===3)}${wire('M205 275H170V140')}${text(450,365,step===4?'Keep both remaining feedback paths.':'All three feedback inputs are subtracted.',16,'class="diagram-caption"')}`;
  });
}

export function superpositionDiagram() {
  return drawing('A reference input and a plant-input disturbance','R enters the negative feedback summing point before controller C. N is added after controller C, before plant P. Output Y returns through sensor H.',800,280,({text,wire,block,sum,tap})=>`${text(30,75,'R',22)}${wire('M50 100H110')}${sum(125,100)}${wire('M140 100H200')}${block(200,70,110,60,'C')}${wire('M310 100H395')}${sum(410,100,'+','above')}${wire('M425 100H485')}${block(485,70,110,60,'P')}${wire('M595 100H755')}${text(773,75,'Y',22)}${wire('M410 30V85',true)}${text(440,32,'N',22)}${tap(690,100)}${wire('M690 100V225H475')}${block(355,199,120,52,'H')}${wire('M355 225H125V115')}`);
}
