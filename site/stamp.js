// One repeating layer per sheet on screen. The fixed layer repeats on every
// printed page, including worksheets whose page breaks are chosen by Chrome.
const sheets = '#out > .page, .be-page, .worksheet-paper, .fb-surface, .lesson-problem';
function tiles(label, print){
  const layer=document.createElement('div');
  layer.className=print?'gm-stamp fixed-stamp':'gm-stamp';
  layer.setAttribute('aria-hidden','true');
  for(let i=0;i<24;i++){
    const tile=document.createElement('span');
    tile.textContent=label;
    layer.append(tile);
  }
  return layer;
}
export function stamp(label) {
  const fixed=tiles(label,true);fixed.id='gm-print-mark';
  document.body.append(fixed);
  const draw=root=>{
    for(const el of root.querySelectorAll(sheets)){
      if(el.closest('.be-page,.worksheet-paper')!==el && el.closest('.be-page,.worksheet-paper'))continue;
      if(el.querySelector(':scope > .gm-stamp'))continue;
      if(getComputedStyle(el).position==='static')el.classList.add('gm-relative');
      el.append(tiles(label,false));
    }
  };
  draw(document);
  const observer=new MutationObserver(changes=>{
    const roots=new Set();
    for(const change of changes)for(const node of change.addedNodes){
      if(node.nodeType===1 && !node.matches('.gm-stamp') && node.isConnected)roots.add(node.parentElement);
    }
    for(const root of roots)draw(root);
  });
  observer.observe(document.body,{subtree:true,childList:true});
  return ()=>{observer.disconnect();document.querySelectorAll('.gm-stamp').forEach(el=>el.remove())};
}
