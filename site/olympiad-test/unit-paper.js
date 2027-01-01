// Preserve authored vertices and answer keys. Presentation corrections are keyed
// to source IDs, never to a position in a reordered or filtered worksheet.
const xy = (s) => [...s.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(([,x,y])=>[+x,+y]);
const pair = (p) => p.map(v=>+v.toFixed(2)).join(',');
const mix = (p,q,t=.5) => p.map((v,i)=>v+(q[i]-v)*t);
const point = ([x,y],r,a) => [x+r*Math.cos(a),y+r*Math.sin(a)];
const dir = ([x,y],[u,v]) => Math.atan2(v-y,u-x);
const text = (p,t,size=16) => '<text x="'+p[0]+'" y="'+(p[1]+size*.34)+'" font-size="'+size+'" stroke="none">'+t+'</text>';
const path = (d,attrs='') => '<path fill="none" stroke-width="0.95" d="'+d+'" '+attrs+'/>';
const strip = (s,re) => s.replace(/<text [^>]*>([^<]*)<\/text>/g,(tag,label)=>re.test(label)?'':tag);
const add = (s,markup) => s.replace(/(<\/g>)?<\/svg>$/,markup+'$&');
function arc(a,o,b,r,t='',distance=r+15,size=16) {
  const start=dir(o,a), end=dir(o,b);
  const delta=Math.atan2(Math.sin(end-start),Math.cos(end-start));
  const p=point(o,r,start),q=point(o,r,end);
  return path('M'+pair(p)+' A'+r+','+r+' 0 0 '+(delta>0?1:0)+' '+pair(q))+
    (t?text(point(o,distance,start+delta/2),t,size):'');
}
// A quadratic dimension curve with a real break either side of its label.
function dimension(a,b,h,label) {
  const angle=dir(a,b)+Math.PI/2, c=point(mix(a,b),2*h,angle);
  const len=Math.hypot(a[0]-b[0],a[1]-b[1]),width=label.length*8+9;
  const u=width>len*.6?.5:.5-width/(2*len);
  const seg=(x,y)=>{
    const q=mix(x,c,u);
    return path('M'+pair(x)+' Q'+pair(q)+' '+pair(mix(q,mix(c,y,u),u)),'stroke-dasharray="3 3"');
  };
  return seg(a,b)+seg(b,a)+text(point(mix(a,b),h+(u===.5?Math.sign(h)*12:0),angle),label,15);
}
function geometry(id,s) {
  if(!s)return s;
  const labels=[...s.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
  const lines=[...s.matchAll(/<polyline points="([^"]+)"/g)].map(m=>xy(m[1]));
  const paths=[...s.matchAll(/<path d="([^"]+)"/g)].map(m=>xy(m[1]));
  // Exported angle arcs consist of 20 short chords. Keep their sweep.
  s=s.replace(/<path d="([^"]+)"/g,(tag,d)=>xy(d).length===21?'<path stroke-width="1" d="'+d+'"':tag);
  switch(id){
    case '09070320aef3e6b808': {
      // Supply examples of the rule without printing the operation.
      const positions=[[0,17],[-23,49],[23,49],[-46,81],[0,81],[46,81]];
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 100" text-anchor="middle">'+
        path('M130,6 V92 M260,6 V92','stroke="#b3b6b9"')+
        [[2,3,5,1,10,1],[3,6,7,1,16,1],labels].map((row,i)=>
          positions.map(([x,y],j)=>text([65+130*i+x,y],row[j],19)).join('')).join('')+'</svg>';
    }
    case '87206386f9b6e31ec4': {
      const corners=paths.filter(p=>p.length===4).map(p=>p[0]);
      // Place the given angle outside the narrow tip. Find the marked arc
      // from the original label, since the tip varies between practice sets.
      const [,x,y]=s.match(/<text x="([^"]+)" y="([^"]+)"/);
      const dist=([u,v])=>Math.hypot(u-x,v-y);
      const target=paths.filter(p=>p.length===21).map(p=>p[10]).sort((a,b)=>dist(a)-dist(b))[0];
      const side=Math.sign(target[0]);
      const clean=strip(s,/°/).replace(/viewBox="0 0 ([\d.]+) /,(_,w)=>'viewBox="-95 0 '+(+w+190)+' ');
      return add(clean,path('M'+corners.map(pair).join(' L')+' Z','stroke="#191919"')+
        path('M'+pair(target)+' H'+side*280,'stroke-dasharray="4 3"')+
        text([side*313,target[1]],labels[0],29));
    }
    case 'ca5456a1c11aa17d47': {
      const o=paths[2][1];
      return add(s,paths.slice(3,5).map(p=>
        path('M'+pair(mix(o,p[10],.87))+' L'+pair(mix(o,p[10],1.13)))).join(''));
    }
    case 'c343e9b583ce69d4f0': {
      const [a,b,e,,c]=paths[0];
      const clean=s.replace(/<path d="([^"]+)"[^>]*\/>/g,(tag,d)=>xy(d).length===2?'':tag);
      return add(clean,[[a,b],[a,c],[c,e]].map(([p,q])=>{
        const center=mix(p,q),normal=dir(p,q)+Math.PI/2;
        return path('M'+pair(point(center,-6,normal))+' L'+pair(point(center,6,normal)));
      }).join(''));
    }
    case 'be424445553140e56b':
      return s.replace(/<rect x="(\d+)" y="(\d+)" width="20" height="20" fill="(#f69797|#7dbbe7)"\/>/g,
        (tag,x,y,fill)=>tag+(fill==='#f69797'?
          '<circle cx="'+(+x+10)+'" cy="'+(+y+10)+'" r="2.7" fill="#191919" stroke="none"/>':
          path('M'+pair([+x+4,+y+16])+' l12,-12','stroke="#191919"')));
    case '3aa95ecec3f98bb6b9':
    case 'd1eccad25b5c72c55b':
      return s.replace(/>([1-4])번째</g,(_,i)=>' font-size="19">'+['첫째','둘째','셋째','넷째'][i-1]+'<');
    case '66e51ca5e46ad4aac5':
      return s.replace(/<text x="([\d.]+)" [^>]*>([^<]+)\/(\d+)<\/text>/g,
        (_,x,n,d)=>'<g text-anchor="middle">'+text([+x,19],n)+path('M'+(+x-14)+',33 H'+(+x+14),'stroke="#191919"')+text([+x,47],d)+'</g>');
    case '1bc9a80384ce239614': {
      const [w,h]=s.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
      return add(s,text([w-25,11],'출발',13)+text([25,h-12],'도착',13));
    }
    case 'bccd7b6002f26fed72': {
      const o=paths[0][1],p=paths[0][2];
      return add(strip(s,new RegExp('^'+labels[6]+'$')),text(point(o,108,dir(o,p)/2),labels[6],14));
    }
    case '5b7fbab590ba7446d6': {
      const p=lines[1];
      s=strip(s,/./).replace('#daedf7','#ededed').replace('344 265','344 285');
      return add(s,[0,2,4].map((j,i)=>dimension(p[j],p[j+1],20,labels[i])).join(''));
    }
    case 'a4b1908253460d7346': {
      const [,a,b]=lines[0],[p,q,r]=lines[1];
      s=strip(s,/./).replace(/<polyline points="[^"]+"[^>]*\/><\/svg>$/,'</svg>');
      return add(s,dimension(a,b,25,labels[2])+dimension(p,q,-15,'x')+dimension(q,r,-15,'y'));
    }
    case '2debd2c35877884996': {
      const [a,b,c]=paths[0],d=paths[1][0],short=c[0]<110;
      s=strip(s,/cm/).replace(/viewBox="0 0 ([\d.]+) ([\d.]+)"/,(_,w,h)=>'viewBox="0 0 '+(+w+26)+' '+(+h+32)+'"');
      return add(s,dimension(a,d,34,labels[5])+dimension(d,b,13,labels[4])+
        (short?dimension(d,c,34,labels[6]):dimension(b,c,-35,labels[6])));
    }
    case '55e474b6f1a0033236': {
      const [o,p]=lines[1],q=lines[3][1],angle=Math.round((dir(o,p)-dir(o,q))*180/Math.PI);
      // The intermediate and final images of the ray belong only in the key.
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="145 10 200 190" fill="#191919" stroke="#191919" text-anchor="middle">'+
        path('M'+pair(o)+' L'+pair(lines[0][1]))+
        path('M'+pair(p)+' L'+pair(o)+' L'+pair(q),'stroke-dasharray="5 4"')+
        arc(p,o,q,32,angle+'°',54,13)+'</svg>';
    }
    case '344a00ed194f784f87': {
      const top=lines[1][1][1];
      s=strip(s,/°|㉮/).replace('0 0 398 410','0 '+(top-23)+' 398 '+(433-top));
      return add(s,lines.slice(1).map(([a,o,b],i)=>arc(a,o,b,13,labels[i+2],i===2?23:32,14)).join(''));
    }
    case '2d01625b168fb55c9a': {
      const [o,a,b]=lines[0],p=lines[1][1],q=lines[2][1];
      return add(s,arc(a,o,b,19)+arc(o,p,a,17)+arc(o,q,b,17));
    }
    case 'd9be981c6e4a424e6a': {
      const [,a,b]=paths[0],[,p,,q]=paths[3];
      return add(s.replace(/<path d="[^"]+"[^>]*\/>/g,tag=>xy(tag).length===3?'':tag),arc(a,q,b,17)+arc(a,p,b,19));
    }
    case '52e198ad8986ef5943': {
      const [a,o,b]=lines[2];
      return add(strip(s,/./),arc(lines[0][0],a,o,24,labels[1],53,14)+
        arc(a,o,b,20,labels[0],36)+arc(o,b,lines[1][0],24,labels[2],53,14));
    }
    case '71334eb4b1d97f2d25': {
      const [a,b,c,d,e]=lines[2];
      return add(strip(s,/°|㉠/),arc(lines[1][1],a,b,25,labels[2],54)+
        arc(a,b,c,23,labels[3],47)+arc(b,c,d,23,labels[4],47)+arc(e,d,lines[0][1],22,'㉠',39));
    }
    case '906fd7aefa3d437d10':
      return s.replace(/<polyline points="([^"]+)"/g,(tag,p)=>p.split(' ').includes('160.00,170.00')?
        tag+' stroke-dasharray="5 4" stroke-width="1"':tag);
    case 'acdd84cb680e51ac71': {
      const o=lines[0][1];
      return add(strip(s,/㉠/),arc(lines[2][1],o,lines[4][1],26,'㉠',46,18));
    }
    default:return s;
  }
}

export function prepareUnitPaper(id,docs) {
  if(!/^u(1|7|13|19|25|31)$/.test(id))return docs;
  return docs.map(doc=>{
    const source=doc.row.id;
    const modes={};
    for(const [mode,m] of Object.entries(doc.modes)){
      const item={...m.item},key={...m.key};
      const original=item.visual;
      if(source==='44ddd5a88ca176c87e'||source==='94b59c22d5801a0d9c'){
        key.visual=original;
        item.visual='';
      }else if(original){
        item.visual=geometry(source,original);
        if(source==='55e474b6f1a0033236'){
          key.visual=original;
          item.prompt=item.prompt.replace('첫 점선','아래쪽 점선').replace('다음 점선','위쪽 점선');
        }else if(source==='d9be981c6e4a424e6a') key.visual=original;
        else if(!key.visual||key.visual===original)key.visual=item.visual;
      }
      if(source==='be424445553140e56b'){
        item.prompt=item.prompt.replace('빨간색, 파란색','빨간색(●), 파란색(／)');
      }
      if(source==='a4b1908253460d7346'){
        const [[,a,b],[p,q]]=[...original.matchAll(/<polyline points="([^"]+)"/g)].map(m=>xy(m[1]));
        key.visual=add(item.visual,path('M'+pair(q)+' L'+pair([a[0]+b[0]-p[0],q[1]]),
          'stroke="#b54716" stroke-dasharray="5 3"'));
      }
      if(source==='d56dd485fb361456be')item.prompt=item.prompt.replace(/^(\d+)[이가], (\d+)나, 다²가 모두 같은 수.*$/,'자연수 가, 나, 다에 대하여 $1×가 = $2×나 = 다×다입니다. 다의 가장 작은 값을 구하시오.');
      if(source==='013d0e08c4883bc62a')item.prompt=item.prompt.replace(/^\d+부터 \d+씩 뛰어 세었습니다\. /,'일정한 규칙으로 수를 늘어놓았습니다. ');
      if(source==='56ff73aef2434097d5')item.prompt=item.prompt.replace(/ (\([12]\))/g,'\n$1');
      if(source==='1bc9a80384ce239614')item.prompt=item.prompt.replace('오른쪽 위 꼭짓점에서 출발한다. 두 사람이 번갈아 한 번에 왼쪽 또는 아래쪽으로 한 칸씩 이동한다. 왼쪽 아래 꼭짓점에 도착한 사람이 이긴다면, 먼저 시작하는 사람과 나중에 시작하는 사람 중 누가 이기는가?', '두 사람이 번갈아 왼쪽 또는 아래로 한 칸씩 움직인다. 도착점에 다다른 사람이 이긴다. 먼저 움직이는 사람과 나중에 움직이는 사람 중 누가 이기는가?');
      if(['2debd2c35877884996','bccd7b6002f26fed72','ca5456a1c11aa17d47','c343e9b583ce69d4f0','87206386f9b6e31ec4'].includes(source)){
        const extra=key.visual.match(/<g transform="[^"]+" stroke="#ce551c">.*?<\/g>/)?.[0]||'';
        key.visual=item.visual.replace('</svg>',extra+'</svg>');
      }
      modes[mode]={...m,item,key};
    }
    return {...doc,modes};
  });
}
