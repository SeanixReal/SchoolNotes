/** Keep a learner's place when a study widget replaces its own controls. */
export function installFocusContinuity(scope, shouldSkip) {
  const controls='button,input,select,summary,[role="button"],[role="tab"]';
  const pathTo=(node,root)=>{
    const path=[];
    while(node&&node!==root){const parent=node.parentElement;if(!parent)return null;path.unshift([...parent.children].indexOf(node));node=parent;}
    return node===root?path:null;
  };
  const atPath=(root,path)=>path?.reduce((node,index)=>node?.children[index],root);
  const identity=node=>{
    if(node.id)return `${node.tagName}:id:${node.id}`;
    if(node.dataset.row!==undefined)return `${node.tagName}:answer:${node.dataset.row}:${node.dataset.output}`;
    if(node.dataset.m!==undefined)return `${node.tagName}:minterm:${node.dataset.m}`;
    return `${node.tagName}:${node.getAttribute('role')||''}:${node.getAttribute('aria-label')||node.textContent.trim()}`;
  };
  function remember(event) {
    if(shouldSkip()||(event.type==='keydown'&&!['Enter',' '].includes(event.key)))return;
    const control=event.target.closest?.(controls);
    if(!control)return;
    const root=scope.querySelector('.logic-app');
    if(!root?.contains(control))return;
    const key=identity(control),frames=[];
    for(let parent=control.parentElement;parent&&root.contains(parent);parent=parent.parentElement)frames.push({node:parent,path:pathTo(control,parent)});
    const scrollers=[...root.querySelectorAll('.map-scroll,.pp-map,.btw')].filter(node=>node.scrollLeft||node.scrollTop).map(node=>({path:pathTo(node,root),left:node.scrollLeft,top:node.scrollTop}));
    const position={left:window.scrollX,top:window.scrollY};
    // Native input may checkpoint microtasks between event listeners. Wait for
    // the complete dispatch so the target's redraw has actually happened.
    setTimeout(()=>{
      if(shouldSkip()||(control.isConnected&&!control.disabled))return;
      const frame=frames.find(item=>item.node.isConnected);
      if(!frame)return;
      let replacement=atPath(frame.node,frame.path);
      if(!replacement?.matches(controls)||identity(replacement)!==key)replacement=[...frame.node.querySelectorAll(controls)].find(node=>identity(node)===key);
      if(replacement&&!replacement.disabled){
        replacement.focus({preventScroll:true});
        for(const item of scrollers){const node=atPath(root,item.path);if(node?.matches('.map-scroll,.pp-map,.btw')){node.scrollLeft=item.left;node.scrollTop=item.top;}}
        window.scrollTo({...position,behavior:'instant'});
        return;
      }
      // A completed stage has no old control to restore. Lead into the next step.
      const stage=frame.node.closest('.stage');
      let next=stage?.nextElementSibling;
      while(next&&!next.matches('.stage'))next=next.nextElementSibling;
      const destination=next?.querySelector('h3')||frame.node.closest('.pq')?.querySelector('.qend .fb')||frame.node.querySelector('h2,h3,.qhead,.fb');
      if(destination){destination.tabIndex=-1;destination.focus({preventScroll:false});}
    },0);
  }
  scope.addEventListener('click',remember,true);
  scope.addEventListener('keydown',remember,true);
}
