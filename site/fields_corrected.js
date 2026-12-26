// Verified publisher-aligned diagrams and sequential teacher marks.
// Paths and labels are retained as data for the local stroke renderer.
import {frame,label,line,rect,dot} from './fields_figures.js';
import {nativeFigure} from './fields_native.js?v=real72';
import {paperDiagram} from './fields_paper.js';
import {entries} from './fields_full_data.js?v=real72';
const BLUE='#2059b8',RED='#d23154',GREEN='#008476',DARK='#173351',PURPLE='#c7cde8';
export const correctedCodes=new Set('u49b u53b u75b u103b m61a m86b m98a m98b l17a l18a l26a l51a l105b m40a l45a l64b m25a m31a m94b l50a'.split(' '));
const ptsCircle=(x,y,r)=>Array.from({length:45},(_,i)=>[x+r*Math.cos(i*2*Math.PI/44),y+r*Math.sin(i*2*Math.PI/44)]);
const cross=(x,y,r)=>[[[x-r,y-r],[x+r,y+r]],[[x-r,y+r],[x+r,y-r]]];
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
export function correctedPlan(code){
 const r=entries[code];if(!correctedCodes.has(code))return null;
 let h=0,bs='',stages=[[],[],[]],scale=1,ox=0,oy=0;
 const transform=(x,y)=>[ox+scale*x,oy+scale*y];
 const P=(s,pts,c=BLUE,w=2.3)=>stages[s-1].push({kind:'line',points:pts.map(([x,y])=>transform(x,y)),color:c,width:w*scale});
 const T=(s,x,y,text,c=BLUE,size=14)=>{const [a,b]=transform(x,y);stages[s-1].push({kind:'text',x:a,y:b,text:String(text),color:c,size:size*scale})};
 const C=(s,x,y,rad,c=RED)=>P(s,ptsCircle(x,y,rad),c,2);
 const X=(s,x,y,rad,c=RED)=>cross(x,y,rad).forEach(pts=>P(s,pts,c,2.2));
 const B=(s,x,y,w,h,c=BLUE)=>P(s,box(x,y,w,h),c,1.8);
 const fill=(s,points,color)=>stages[s-1].push({kind:'fill',points:points.map(([x,y])=>transform(x,y)),color});
 if(!['m40a','l45a','l64b','m86b','m94b'].includes(code)){
   const [tag,w,ht]=r.fig[0];scale=Math.min(2,510/w,510/ht);ox=(540-w*scale)/2;oy=18;
   bs=nativeFigure(tag,0,ox,oy,scale)[0];h=oy+ht*scale+10;
 }
 switch(code){
 case 'u49b':
   B(1,283,122,34,102,GREEN);C(1,300,113,9,GREEN);
   P(2,[[283,140],[300.1,140],[300.1,208.1],[334.1,208.1]],RED,2.5);
   P(3,[[334.1,208.1],[334.1,174.1],[385.1,174.1]],RED,2.5);break;
 case 'u53b':
   B(1,215.6,124.9,136,34,GREEN);C(1,207,142,8,GREEN);
   P(2,[[232.6,193],[232.6,141.9],[334.6,141.9]],RED,2.5);
   P(3,[[334.6,141.9],[334.6,107.9],[300.6,107.9],[300.6,73.9],[368.6,73.9],[368.6,39.9],[385.6,39.9]],RED,2.5);break;
 case 'u75b':
   B(1,5,13,29,35,GREEN);
   B(2,340.8,18.6,25.5,25.5,BLUE);
   fill(3,box(341.5,19.3,24.1,24.1),PURPLE);B(3,340.8,18.6,25.5,25.5,'#8c8686');break;
 case 'u103b':
   B(1,6,3,60,53,BLUE);
   B(2,308,3,53,53,GREEN);
   fill(3,[[401.5,29],[414.6,6.3],[427.7,29],[401.5,29]],'#f6b3a3');
   fill(3,[[388.4,51.7],[401.5,29],[414.6,51.7],[388.4,51.7]],'#f6b3a3');break;
 case 'm61a':
   C(1,129.2,126,14,GREEN);C(1,195.8,126,14,GREEN);C(1,265.3,126,14,GREEN);
   T(2,129.19,133.01,3,RED,20);T(2,195.81,133.01,2,RED,20);
   T(3,265.25,133.01,4,RED,20);break;
 case 'm86b': {
   scale=1.6;ox=27;oy=22;h=270;
   bs=nativeFigure('m86b0',0,ox,oy,scale)[0];
   const cxy=[[74.8,24],[23.8,112.2],[125.8,112.2]];
   [[57.8,54],[91.8,54],[40.8,83],[74.8,83],[108.8,83],[57.8,112],[91.8,112]].forEach(([x,y])=>C(1,x,y,15.8,GREEN));
   cxy.forEach(([x,y])=>X(2,x,y,13));
   // The seven retained coins are in the middle of the inverted triangle; two move up, one down.
   scale=1;ox=0;oy=0;
   const cx=405,cy=72,dx=40,dy=34.64;
   for(let r=0;r<4;r++)for(let j=0;j<4-r;j++){
      const x=cx+(j-(3-r)/2)*dx,y=cy+r*dy,moved=(r===0&&(j===0||j===3))||r===3;
      C(3,x,y,18,moved?RED:GREEN);T(3,x,y+5,'100',moved?RED:GREEN,11);
   }
   P(3,[[290,133],[325,133],[316,125]],BLUE,2);P(3,[[325,133],[316,141]],BLUE,2);break;
 }
 case 'm98a': {
   const contours=[
    [[1,0],[0,0],[0,1],[1,1],[1,2],[2,2],[2,3],[3,3]],
    [[3,0],[2,0],[1,0],[1,1],[0,1],[0,2],[1,2],[1,3],[2,3],[2,2],[3,2]],
    [[3,0],[2,0],[1,0],[1,1],[2,1],[2,2],[2,3],[1,3],[0,3]]];
   contours.forEach((a,k)=>a.slice(1).forEach(([x,y],i)=>{
      const [px,py]=a[i],xx=[8.2,169.3,331.2][k]+(x+px)*17.01,yy=8+(y+py)*17.01;
      T(1,xx+(x===px?7:0),yy+(y===py?-4:4),i+1,BLUE,10);
   }));
   [7,10,8].forEach((v,i)=>T(2,[59,220,382][i],119,v+'칸',GREEN,12));
   [3,1,2].forEach((v,i)=>T(3,[59.19,220.36,382.33][i],142.88,v,RED,20));break;
 }
 case 'm98b':
   P(1,[[35.24,46.35],[57.91,23.67],[80.60,46.35]],GREEN,2.5);
   P(2,[[366.9,23.7],[412.2,23.7],[412.2,46.4],[389.6,46.4]],GREEN,2.5);
   C(3,343.55,12,9,RED);break;
 case 'l17a':
   X(1,127.96,196.9,11);P(1,[[133.6,179.9],[162,179.9]],RED,3.4);
   X(2,113.93,314.4,11);P(2,[[255.66,293.25],[284.01,293.25]],RED,3.4);
   X(3,28.9,457.65,11);P(3,[[336.45,480.34],[336.45,508.69]],RED,3.4);break;
 case 'l18a':
   C(1,285,26,15,GREEN);
   X(2,219.75,30.34,11);P(3,[[284.96,15.46],[284.96,43.8]],RED,3.4);break;
 case 'l26a':
   X(1,79,143,7);C(2,216.94,147,14,GREEN);X(2,397,143,7);
   C(3,216.94,147,19,RED);break;
 case 'l51a':
   [[48.23,38],[102.24,69],[53.62,91]].forEach(([x,y])=>C(1,x,y,8,GREEN));
   [[218.36,38],[164.36,69],[212.98,91],[306.95,36],[355.56,57],[301.56,89]].forEach(([x,y])=>C(2,x,y,8,GREEN));
   T(3,222.61,181.61,0,RED,20);break;
 case 'l105b':
   B(1,7,23,128,58,GREEN);
   B(2,311,7,120,75,GREEN);
   C(3,217,157,16,RED);break;
 case 'm40a':{
   // Equal length candles have distinct exposed lengths, and all are occluded at cake surface.
   h=250;const xs=[199,246,293,340],top=[86,54,67,76],bottom=142;
   bs=rect(155,140,230,75,'#f2c6a0','#b67b6d',20,1.5)+rect(155,155,230,17,'#e795b4','none',6)+
      rect(155,186,230,8,'#bd6a54','none',2)+
      '<ellipse cx="270" cy="140" rx="115" ry="27" fill="#f3a0bd" stroke="#b67b6d" stroke-width="1.5"/>';
   xs.forEach((x,i)=>{
      bs+=rect(x-5,top[i]+17,10,bottom-top[i]-17,'#5aa7ce','#477ca1',2,.7);
      bs+=line('M'+(x-4)+' '+(top[i]+25)+'l8 5','#dbeff5',2);
      bs+=line('M'+x+' '+top[i]+'q-13 15 0 21q13 -6 0 -21Z','#e2a93b',1,'#ffe47c');
      bs+=label(x,33,'㉠㉡㉢㉣'[i],DARK,17);
   });
   P(1,[[xs[1]+10,top[1]+17],[xs[1]+10,bottom]],BLUE,2.5);
   P(2,[[xs[0]+10,top[0]+17],[xs[0]+10,bottom]],GREEN,2.5);
   C(3,xs[0],27,13,RED);break;
 }
 case 'l45a':{
   h=300;const codes=[['R','B'],['L','R','B'],['L','B'],['T','R','B'],['L','R','T','B'],['T','L','B'],['T','R'],['T','L','R'],['T','L']];
   const glyph=(n,x,y,q=26)=>{const p={T:[[x,y],[x+q,y]],B:[[x,y+q],[x+q,y+q]],L:[[x,y],[x,y+q]],R:[[x+q,y],[x+q,y+q]]};return codes[n-1].map(v=>line('M'+p[v].map(t=>t.join(' ')).join('L'),'#575d67',2)).join('')};
   bs=rect(24,22,163,133,'#e9eef9','#b8c8d4',12,1)+label(106,41,'암호 열쇠',DARK,15);
   for(let i=0;i<2;i++){bs+=line('M'+(89+i*32)+' 52v96','#64738b',1.6);bs+=line('M57 '+(84+i*32)+'h96','#64738b',1.6);}
   for(let i=0;i<9;i++)bs+=label(73+32*(i%3),73+32*Math.floor(i/3),i+1,DARK,17);
   bs+=rect(223,22,290,133,'#fff2da','#d8c3a2',10,1);
   bs+=glyph(5,252,44)+label(292,65,'월',DARK,14)+glyph(9,313,44)+label(353,65,'일',DARK,14);
   bs+=glyph(1,252,93)+glyph(2,286,93)+label(410,114,'시에 놀이터에서 만나자.',DARK,15);
   bs+=rect(90,173,360,44,'#fffafa','#d4ddd8',10,1);
   bs+=rect(106,181,35,27,'white','#a0a9b0',3,1)+label(151,201,'월',DARK,14)+rect(169,181,35,27,'white','#a0a9b0',3,1)+label(214,201,'일',DARK,14)+rect(234,181,44,27,'white','#a0a9b0',3,1)+label(353,201,'시에 놀이터에서 만나자.',DARK,14);
   bs+=glyph(4,149,245)+label(187,265,'−',DARK,20)+glyph(3,200,245)+label(238,265,'+',DARK,20)+glyph(8,252,245)+label(291,265,'=',DARK,20)+rect(311,239,49,38,'white','#a0a9b0',4,1)+label(379,264,'명',DARK,14);
   C(1,105,100,13,GREEN);C(1,265,57,17,GREEN);
   T(2,123,200,5,RED,20);T(2,186,200,9,RED,20);T(2,256,200,12,RED,20);
   T(2,163,238,4,BLUE,16);T(2,213,238,3,BLUE,16);T(2,265,238,8,BLUE,16);
   T(3,336,264,9,RED,22);break;
 }
 case 'l64b':{
   h=310;const heads=['놀이기구','그네','시소','미끄럼틀','정글짐','합계'];
   bs=label(270,20,'좋아하는 놀이기구',DARK,15);
   for(let i=0;i<6;i++){bs+=rect(24+i*82,30,82,31,'#e4f3fe','#7b9abd',0,1)+label(65+i*82,50,heads[i],DARK,13);bs+=rect(24+i*82,61,82,33,i===0?'#e4f3fe':'white','#7b9abd',0,1);}
   bs+=label(65,82,'학생 수',DARK,13)+label(311,84,2,DARK,19)+label(393,84,3,DARK,19);
   bs+=rect(111,65,154,25,'#e0ebf4','none',12)+rect(439,65,73,25,'#e0ebf4','none',12);
   bs+=label(270,117,'좋아하는 놀이기구',DARK,15);
   const gx=83,gy=126,dx=86,dy=29;
   for(let row=0;row<5;row++){
      bs+=rect(gx,gy+dy*row,86,dy,'#e4f3fe','#8aabc4',0,1)+label(gx+43,gy+dy*row+20,5-row,DARK,15);
      for(let col=0;col<4;col++)bs+=rect(gx+dx*(col+1),gy+dy*row,dx,dy,'white','#8aabc4',0,.8);
   }
   ['학생 수','그네','시소','미끄럼틀','정글짐'].forEach((v,i)=>bs+=rect(gx+dx*i,271,dx,27,'#e4f3fe','#8aabc4',0,1)+label(gx+dx*i+43,290,v,DARK,13));
   [4,5,2,3].forEach((v,c)=>{for(let value=1;value<=v;value++)if(value===1||value>=4)bs+=dot(gx+dx*(c+1)+43,gy+(5-value)*dy+14.5,7,'white','#426ab3',1.3);});
   bs+=line('M174 190Q191 177 218 185T277 185Q322 173 363 186T423 187Q483 180 505 193L513 232Q492 247 460 239T410 235Q366 246 341 237T283 238Q228 248 208 239T175 234Z','none',0,'#dbe7f3');
   C(1,212,169.5,11,GREEN);C(1,298,140.5,11,GREEN);
   T(2,147,84,4,RED,20);T(2,229,84,5,RED,20);
   [4,5,2,3].forEach((v,c)=>{for(let value=2;value<=Math.min(v,3);value++)C(2,gx+dx*(c+1)+43,gy+(5-value)*dy+14.5,7,BLUE)});
   T(3,475,84,14,RED,20);break;
 }
 case 'm25a':
   T(1,88,13,'3',GREEN,13);T(1,88,46,'4',GREEN,13);T(1,88,78,'4',GREEN,13);T(1,88,111,'3',GREEN,13);
   T(2,278,19,'4',GREEN,13);T(2,366,19,'4',GREEN,13);T(2,278,111,'4',GREEN,13);T(2,366,111,'4',GREEN,13);
   C(3,76,108.35,10,RED);C(3,290.86,22.19,10,RED);break;
 case 'm31a':{
   // The alternate path in the second answer box is taught first, then three distinct legal examples.
   P(1,[[163.5,163.6],[191.8,192]],RED,2);
   P(2,[[191.8,192],[163.5,192],[191.8,163.6]],RED,2);
   const others=[[[62.2,163.3],[104.7,205.8],[104.7,149.2],[48,205.8]],[[264.9,219.7],[321.5,163.1],[264.9,163.1],[264.9,219.7]],[[365.5,163.5],[365.5,191.8],[422.2,135.1],[393.8,191.8]]];
   others.forEach(p=>P(3,p,GREEN,2));break;
 }
 case 'm94b':{
   const svg=paperDiagram(code,0);h=194;bs=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
   const x=199,y=97,s=1.413333;
   P(1,[[x,y],[x,y+50*s],[x+50*s,y+50*s],[x,y]],BLUE,2.5);
   P(2,[[26,97],[26,26],[96.7,26],[26,97]],RED,2.5);P(2,[[26,97],[26,167.3],[96.7,167.3],[26,97]],BLUE,2.5);
   const pentagon=[[372,97],[442.7,26],[513.3,26],[513.3,167.3],[442.7,167.3],[372,97]];
   fill(3,pentagon,'#ffdee9');P(3,pentagon,RED,2.7);break;
 }
 case 'l50a':
   C(1,75.03,37,15,GREEN);P(1,[[58,52],[53,65]],RED,2);
   [ [45.51,222.71,5],[104.43,222.71,9],[183.31,222.71,3],[242.23,222.71,7] ].forEach(([x,y,v])=>T(2,x,y,v,RED,20));
   T(3,350.55,171.69,5,RED,20);T(3,380.01,222.71,6,RED,20);break;
 }
 return {name:r.title,h,base:bs,stages};
}
export function correctionSVG(c,n){const p=correctedPlan(c);if(!p)return null;const ink=p.stages.slice(0,n).map((stage,i)=>'<g class="fb-unfold-'+(i+1)+'">'+stage.map(op=>{
   if(op.kind==='text')return label(op.x,op.y,op.text,op.color,op.size);
   const d=op.points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
   return op.kind==='fill'?line(d,'none',0,op.color):line(d,op.color,op.width);
 }).join('')+'</g>').join('');return frame(p.name,p.h,p.base,ink);}
