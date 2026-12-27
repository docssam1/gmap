// Original, exact miniature diagrams for the independent worked examples.
// These illustrate given conditions, never solve the current textbook question.
const ink='#294754',teal='#168476',blue='#82bce7',light='#e8f5ef',yellow='#ffdc83',red='#df766a';
const ns='http://www.w3.org/2000/svg';
export function exampleVisual(id){
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 360 100');svg.setAttribute('aria-hidden','true');svg.classList.add('lm-example-visual');
 function el(name,attrs,txt){const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!=null)e.textContent=txt;svg.append(e);return e}
 const circle=(x,y,r,fill=yellow,stroke=ink)=>el('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':1.5});
 const text=(x,y,t,size=17,fill=ink)=>el('text',{x,y,'font-size':size,fill,'text-anchor':'middle','dominant-baseline':'middle','font-weight':650},t);
 const rect=(x,y,w,h,fill=light,rx=6)=>el('rect',{x,y,width:w,height:h,rx,fill,stroke:ink,'stroke-width':1.5});
 const line=(x1,y1,x2,y2,stroke=ink,dash)=>el('line',{x1,y1,x2,y2,stroke,'stroke-width':2,...(dash?{'stroke-dasharray':dash}:{})});
 const card=(x,y,t)=>{rect(x,y,46,54,'#fff5dc',6);text(x+23,y+28,t,29)};
 const dots=(x,y,n,color=yellow,step=25)=>{for(let i=0;i<n;i++)circle(x+i*step,y,10,color)};
 switch(id){
  case 'count':dots(88,50,7,blue,30);break;
  case 'representation':circle(107,50,22,light);circle(157,50,22,light);for(let i=0;i<3;i++)circle(218+i*24,50,7,yellow);break;
  case 'place':card(119,22,'4');card(195,22,'2');line(112,82,170,82,teal);break;
  case 'digits':card(110,22,'8');rect(184,22,80,54,'#fff5dc',6);text(224,50,'22',29);break;
  case 'add':for(let i=0;i<13;i++)circle(99+(i%7)*27,33+Math.floor(i/7)*33,10,i<8?red:blue);break;
  case 'multiply':for(let j=0;j<3;j++){rect(53+j*88,20,78,60,'#f8fbfa',12);for(let k=0;k<4;k++)circle(78+j*88+(k%2)*25,38+Math.floor(k/2)*25,8,yellow)}break;
  case 'divide':for(let i=0;i<17;i++)circle(78+(i%9)*25,35+Math.floor(i/9)*30,8,yellow);break;
  case 'parity':dots(94,50,3,blue);text(169,50,'＋',20);dots(193,50,5,yellow);break;
  case 'fractions':for(let i=0;i<4;i++){const a=i*Math.PI/2-Math.PI/2,b=a+Math.PI/2;el('path',{d:'M180 50 L'+(180+39*Math.cos(a))+' '+(50+39*Math.sin(a))+' A39 39 0 0 1 '+(180+39*Math.cos(b))+' '+(50+39*Math.sin(b))+' Z',fill:i<3?yellow:'#fff',stroke:ink,'stroke-width':1.5})}break;
  case 'pattern':for(const [i,c] of [red,blue,blue,red,blue,blue].entries())circle(77+31*i,50,12,c);rect(267,37,27,27,'#fff',3);text(280.5,50,'?',16);break;
  case 'dual':for(let i=0;i<4;i++){for(let k=0;k<=i;k++)circle(68+i*59+(k%2)*14,40+Math.floor(k/2)*18,6,i%2?blue:red)}rect(302,35,28,28,'white',3);text(316,50,'?');break;
  case 'route':for(let x=110;x<=250;x+=70)line(x,20,x,80);line(110,20,250,20);line(110,80,250,80);circle(110,80,6,teal);circle(250,20,6,red);text(77,80,'출발',13);text(286,20,'도착',13);break;
  case 'puzzle':for(let i=0;i<3;i++){rect(111+i*46,30,46,46,'#fff',0);text(134+i*46,53,['2','□','1'][i],21)}break;
  case 'shapes':el('polygon',{points:'80,78 126,13 172,78',fill:yellow,stroke:ink,'stroke-width':2});rect(211,20,62,60,light,0);break;
  case 'symmetry':rect(145,12,72,78,'#c7ded7',0);rect(140,8,72,78,light,0);line(140,8,140,86,teal,'5 4');circle(189,35,6,'white');text(107,47,'접힌 선',12);line(129,47,140,47,teal);break;
  case 'connect':el('polygon',{points:'126,82 180,15 234,82',fill:light,stroke:ink,'stroke-width':2});for(const [x,y] of [[126,82],[180,15],[234,82]])circle(x,y,4,teal);break;
  case 'compose':rect(96,21,60,60,blue,0);rect(205,21,60,60,yellow,0);break;
  case 'length':rect(72,27,78,22,blue,3);rect(156,27,130,22,yellow,3);text(111,66,'3cm');text(221,66,'5cm');break;
  case 'strategy':for(let i=0;i<3;i++)el('ellipse',{cx:125+i*55,cy:50,rx:21,ry:15,fill:'#b9d3d4',stroke:ink,'stroke-width':2});break;
  case 'area':for(let y=0;y<3;y++)for(let x=0;x<4;x++)rect(132+24*x,14+24*y,24,24,light,0);text(180,94,'4cm',13);text(112,50,'3cm',13);break;
  case 'classify':rect(91,27,45,45,red,3);el('polygon',{points:'158,73 182,27 206,73',fill:red,stroke:ink,'stroke-width':1.5});rect(230,27,45,45,blue,3);break;
  case 'graphs':line(86,76,286,76);rect(125,20,43,56,red,0);rect(211,34,43,42,yellow,0);text(146.5,13,'4',15);text(232.5,24,'3',15);text(146.5,90,'사과',13);text(232.5,90,'배',13);break;
  case 'chance':rect(112,14,136,72,'#f8fbfa',13);for(let i=0;i<4;i++)circle(151+(i%2)*57,34+Math.floor(i/2)*34,13,i<3?red:blue);break;
  default:return null;
 }
 return svg;
}
