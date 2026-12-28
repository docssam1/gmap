const navy='#193958',pink='#c52c54',mint='#16816e',blue='#347bc5',gold='#ffca3c';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const sv=(h,html)=>'<svg viewBox="0 0 600 '+h+'" xmlns="http://www.w3.org/2000/svg" fill="'+navy+'" font-family="Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="600" text-anchor="middle">'+html+'</svg>';
const tx=(x,y,t,s=21,c=navy)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+c+'">'+t+'</text>';
const line=(a,b,c,d,col=navy,w=2,dash='')=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" fill="none"/>';
const circ=(x,y,r,c='white',s=navy,w=1.4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const box=(x,y,w,h,fill='white',stroke=navy,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.4"/>';
const poly=(p,c='white',s=navy,w=1.4)=>'<polygon points="'+p+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const g=(x,y,a,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+a+'</g>';
const grid=(x,y,n,m,s)=>repeat(n+1,i=>line(x+i*s,y,x+i*s,y+m*s,'#b7cfda',1))+repeat(m+1,i=>line(x,y+i*s,x+n*s,y+i*s,'#b7cfda',1));
const mark=(x,y,r=24)=>circ(x,y,r,'none',pink,3);
let svgSerial=0;
function relief(stops,radial=false){
 const n='mat'+(++svgSerial),tag=radial?'radialGradient':'linearGradient';
 return ['<defs><'+tag+' id="'+n+'" '+(radial?'cx="32%" cy="26%" r="78%"':'')+'>'+stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'></defs>','url(#'+n+')'];
}
function blocks(x,y,items,s=24,iso=false){
 const colors=[['#d8eeff','#87b6e8','#4e80b8'],['#fff4a9','#fbd551','#d8a124'],['#edd9ff','#c598e0','#9365ba'],['#cef1da','#79c58e','#539e6b'],['#ffd5d3','#ed7162','#c24a4c']];
 const xy=(x,y,z)=>[iso?x+.9*y:x+.48*y,iso?.52*x-.52*y-z:-.45*y-z];
 const swatches={},occupied=new Set(items.map(p=>p.slice(0,3).join()));
 let defs='';
 for(const [, , ,i=0] of items)if(!swatches[i])swatches[i]=colors[i].map((c,j)=>{
  const [def,url]=relief([c,c,colors[i][Math.min(2,j+1)]],false);defs+=def;return url
 });
 return defs+g(x,y,items.slice().sort(([a,b,c],[d,e,f])=>c-f||e-b||a-d).map(([a,b,c,id=0])=>{
  const face=(arr,i)=>occupied.has([[a,b,c+1],[a,b-1,c],[a+1,b,c]][i].join())?'':poly(arr.map(([dx,dy,dz])=>xy(a+dx,b+dy,c+dz)).join(' '),swatches[id][i],'#384f69',.04);
  return face([[0,0,0],[1,0,0],[1,0,1],[0,0,1]],1)+face([[1,0,0],[1,1,0],[1,1,1],[1,0,1]],2)+face([[0,0,1],[1,0,1],[1,1,1],[0,1,1]],0)
 }).join(''),s);
}
function face(x,y,i,scale=1){
 const hair=['#563724','#2f3853','#71432b','#ad5c2b'][i%4],glasses=[10,13,14].includes(i);
 return g(x,y,box(-14,13,28,17,['#8dcfc6','#ffcb65','#f89e9e','#87abe8'][i%4],'none',7)+
 (i===14||i===6?circ(-21,4,9,hair,hair)+circ(21,4,9,hair,hair):'')+
 circ(0,-5,21,hair,hair)+circ(0,0,18,'#ffe2bf',hair)+
 '<path d="M-18 0Q-1 -12 3 -15Q12 -4 18 -2Q16 -23 0 -23Q-20 -23 -18 0" fill="'+hair+'"/>'+
 (glasses?markGlasses():'')+circ(-7,1,1.4,navy)+circ(7,1,1.4,navy)+'<path d="M-4 8Q0 12 4 8" stroke="#a04736" stroke-width="2" fill="none"/>',scale);
 function markGlasses(){return circ(-8,1,7,'none',navy,2)+circ(8,1,7,'none',navy,2)+line(-1,1,1,1)}
}
function preArt(n,k){
 const letters='㉠㉡㉢㉣㉤',c=[blue,'#ee635c',gold],dots=(x,y,i)=>circ(x,y,[18,8,12][i],c[i]);
 const num=(x,y,a)=>tx(x,y,k?a:'',22,pink);
 const sq=[[0,0,0],[0,0,1],[1,0,0],[0,-1,0]], stair=[[0,0,1,1],[1,0,1,1],[1,0,0,1],[2,0,0,1]];
 const gan=[[0,0,0,2],[1,0,0,2],[0,-1,0,2],[0,0,1,2]];
 const cards=(a,y)=>a.map((v,i)=>box(50+i*128,y,116,43,'#f7fafc','#96aebb',6)+tx(108+i*128,y+29,v)).join('');
 switch(n){
 case 1:return sv(87,repeat(8,i=>dots(34+39*i,41,i%3))+tx(353,47,'…')+box(397,7,192,69,'#f5f9fc','#9db6c5',10)+repeat(3,i=>dots(441+54*i,41,i))+(k?mark(441,41,26):''));
 case 2:return sv(163,repeat(3,j=>repeat(7,i=>circ(96+i*68,28+j*53,24,['#ffedef','#e8f7e9','#ecf5ff'][j],'#9aafc0')+tx(96+i*68,36+j*53,([1,3,4][j]!==i||k)?[1+i*2,2+i*2,1+i*3][j]:'',22,[1,3,4][j]===i?pink:navy))));
 case 3:return sv(137,repeat(k?5:4,i=>{const w=i===4?6:i+1;return blocks([12,85,184,303,441][i],83,Array.from({length:w*2},(_,j)=>[j%w,0,Math.floor(j/w),1]),24)+tx([31,115,226,356,521][i],118,(i===4?6:i+1)+'번째',18,i===4?pink:navy)})+(k?'':box(455,11,128,82,'white','#789cb2')+tx(519,118,'6번째',18)));
 case 4:return sv(171,box(3,2,112,154,'#edf6fd','#afc3d6',9)+tx(57,23,'보기',16)+blocks(36,105,sq,28)+
 [[[0,0,0],[0,0,1],[0,1,0],[1,1,0]],sq,[[0,0,0],[0,0,1],[-1,0,0],[0,-1,0]],sq.concat([[-1,0,0]])].map((q,i)=>blocks([135,259,409,525][i],[98,92,98,98][i],q,28,i===1)+tx(177+i*116,146,letters[i],23)+(k&&[0,3].includes(i)?mark(177+i*116,139,19):'')).join(''));
 case 5:{
 const [gloss,paint]=relief(['#fff8cc','#ffda57','#e79812'],true);
 const pillar=(x,y,color)=>{const [def,url]=relief([color,'#fff9ee',color,'#796847']);return def+'<path d="M'+x+' '+y+'v52a10.5 4 0 0 0 21 0v-52Z" stroke="#193958" fill="'+url+'"/><ellipse cx="'+(x+10.5)+'" cy="'+y+'" rx="10.5" ry="4" fill="'+color+'" stroke="'+navy+'"/>'};
 const base=(x,y,w,h,fill)=>box(x,y,w,h,fill)+poly([[x,y],[x+14,y-12],[x+w+14,y-12],[x+w,y]].join(' '),'#e3f8ef')+poly([[x+w,y],[x+w+14,y-12],[x+w+14,y+h-12],[x+w,y+h]].join(' '),'#639aa2');
 return sv(200,gloss+base(86,156,144,26,'#91d9bf')+pillar(107,94,'#8fc1fc')+pillar(195,94,'#8fc1fc')+base(95,70,118,24,'#91d9bf')+base(137,34,42,31,'#96c6fd')+poly('129,34 162,2 187,34','#fc8e72')+poly('162,2 201,22 187,34','#d54d43')+[43,260].map(x=>pillar(x,121,'#ffaf97')+circ(x+10,99,23,paint)).join('')+['둥근 기둥','공','상자','뿔'].map((t,i)=>tx(385,40+43*i,t)+box(468,12+43*i,59,37)+num(497,39+43*i,[4,2,3,1][i])+tx(554,40+43*i,'개')).join(''))}
 case 6:return sv(145,solids(false)+repeat(5,i=>tx(60+120*i,134,'ABCDE'[i])));
 case 7:return sv(239,blocks(93,83,stair,28)+tx(225,61,'＋',34)+box(267,9,80,85,'white','#789cb2',9)+tx(390,61,'＝',34)+blocks(446,91,[[1,-1,0,1],[1,0,0,1],[1,0,1,1],[1,1,1,1],[0,1,0,2],[0,0,0,2],[1,1,0,2],[0,1,1,2]],28)+[gan,[[0,0,0],[0,0,1],[1,0,0],[2,0,0]],[[0,0,0],[1,0,0],[1,-1,0],[0,0,1]],[[0,0,1],[0,0,0],[1,0,0]]].map((q,i)=>blocks(58+140*i,179,q.map(([x,y,z])=>[x,y,z,2]),24)+tx(83+140*i,222,'가나다라'[i])).join('')+(k?mark(83,215,20):''));
 case 8:return sv(263,repeat(8,i=>{const x=48+72*i,r=[19,13,20,12,13,20,13,20][i],co=[gold,c[1],mint,gold,mint,blue,blue,c[1]][i];return tx(x,23,'①②③④⑤⑥⑦⑧'[i],19)+(i<2?circ(x,52,r,co):[2,4,6].includes(i)?poly([[x-r,70],[x,70-r*1.9],[x+r,70]].join(' '),co):box(x-r,52-r,2*r,2*r,co))})+tx(222,104,'빨간색',18)+tx(375,104,'네모',18)+'<g fill="none" stroke="#1b7081" stroke-width="2"><ellipse cx="237" cy="181" rx="112" ry="69"/><ellipse cx="363" cy="181" rx="112" ry="69"/></g>'+(k?tx(192,187,'②')+tx(300,187,'⑧')+tx(404,187,'④ ⑥')+tx(60,174,'① ③')+tx(60,204,'⑤ ⑦'):''));
 case 9:return sv(197,box(57,10,142,142)+line(57,152,199,10)+box(358,10,142,142)+line(429,10,429,152)+tx(128,182,'삼각형 4개')+tx(429,182,'삼각형 2개, 사각형 1개')+(k?line(57,10,199,152,pink,4)+line(358,10,429,152,pink,4):''));
 case 10:return sv(302,robot()+['삼각형','사각형','원'].map((v,i)=>tx(358,90+i*66,v)+box(428,57+i*66,69,46)+tx(521,90+i*66,'개')+num(463,90+i*66,[6,11,9][i])).join(''));
 case 11:return sv(124,repeat(5,i=>line(12,50+i*13,587,50+i*13,'#afc1d3',1))+repeat(9,i=>{let x=48+i*62,y=[76,64,90,76,64,52,46,62,78][i];return line(x+18,y,x+18,y-40)+circ(x,y,19,k&&i%2?gold:'white')+tx(x,y+7,i+1)}));
 case 12:return sv(234,repeat(10,i=>{const a=i%5,b=i<5?0:1,x=b?363+[0,70,140,70,0][a]:52+a*55,y=b?28+44*a:204-a*44;const v=b?9-2*a:2*a,open=[1,2,5,8,9].includes(i);return g(x,y,box(-29,-14,58,29,b?'#e3f6e4':'#fff4d0',navy,9)+circ(-17,16,5,navy)+circ(17,16,5,navy)+tx(0,8,open&&!k?'':v,20,open?pink:navy))}));
 case 13:return sv(219,[[310,180],[274,86],[212,104],[274,190],[242,22],[205,134],[310,57],[180,41],[374,22],[419,147],[408,104],[353,126]].map(([x,y],i)=>circ(x,y,3,pink,pink)+tx(x,y+21,i+1,16)).join('')+line(310,180,408,104,pink)+(k?poly('310,180 212,104 242,22 310,57 374,22 408,104','none',pink,3):''));
 case 14:return sv(201,repeat(4,i=>{const x=62+i*130;return box(x,8,90,180,'white',navy,8)+line(x,98,x+90,98)+(k?domino(x,8,i)+domino(x,98,6-i):'')}));
 case 15:return sv(308,solids(true)+repeat(5,i=>tx(60+i*120,135,letters[i]))+masked(k));
 case 16:return sv(172,poly('58,151 128,11 198,151','none')+poly('58,151 198,58 198,151','none')+tx(266,100,'→',35)+box(340,5,195,161,'white','#849bad',12)+(k?poly('368,139 508,139 473,69','#fce3d8',pink,3):''));
 case 17:return sv(220,grid(60,17,16,5,30)+line(300,6,300,175,pink,2,'5 4')+tx(303,26,'←',23,pink)+repeat(3,i=>{const x=[90,180,240][i];return line(x,76,x,153,mint,3)+repeat(7,j=>circ(x+13*Math.cos(j*6.283/7),78+13*Math.sin(j*6.283/7),9,[pink,'#ed8954',gold][i],'none'))+circ(x,78,9,'#633924')+tx(x,196,'①②③'[i])})+tx(420,48,'잠자리',17)+tx(510,48,'나비',17)+g(420,76,'<ellipse rx="21" ry="6" fill="#8fd5ea"/><ellipse rx="19" ry="5" cy="12" fill="#8fd5ea"/>'+line(0,-8,0,27,pink,5))+g(510,78,circ(-10,-4,11,gold)+circ(10,-4,11,gold)+circ(-8,10,7,c[1])+circ(8,10,7,c[1])+line(0,-9,0,19))+(k?mark(180,78)+mark(90,78):''));
 case 18:return sv(284,blocks(267,113,[[0,1,0,0],[1,1,0,4],[1,0,0,1],[1,1,1,3]],39)+tx(417,29,'↙ 뒤',18)+tx(241,119,'앞 ↗',18)+tx(164,71,'왼쪽 옆 →',18)+tx(469,71,'← 오른쪽 옆',18)+repeat(4,i=>tx(76+149*i,152,['앞','뒤','오른쪽 옆','왼쪽 옆'][i],18)+circ(76+149*i,166,2,navy)+circ(76+149*i,202,2,navy)+g(48+149*i,211,box(i<1||i===2?0:28,0,28,28,'#73bd8e')+box(0,28,28,28,[blue,gold,c[1],blue][i])+box(28,28,28,28,[gold,c[1],blue,gold][i]))+tx(126+149*i,259,letters[i],18)+(k?line(76+149*i,166,76+149*(3-i),202,pink):'')));
 case 19:return sv(184,grid(20,18,14,3,40)+[3,5,7,8,11].map((t,i)=>line(20+t*40,12,20+t*40,143,pink,2,'6 3')+tx(20+t*40,164,'①②③④⑤'[i])).join('')+['돼지','토끼','양','쥐'].map((t,i)=>tx(40+[0,3,8,11][i]*40,84,t,17)).join('')+tx(220,47,'→',32,pink));
 case 20:return sv(132,repeat(3,i=>face(145+i*155,48,i,1.45)+tx(145+i*155,118,['미선','석민','기수'][i]))+(k?mark(455,49,48):''));
 case 21:return sv(210,tx(102,29,'보기',17)+repeat(4,i=>g(39+76*(i%2),45+75*Math.floor(i/2),repeat(4,j=>j===i?'':box(j%2*29,Math.floor(j/2)*29,29,29,'#e6f3fb'))))+['5317  ',' 46 7 ','229121','6 18 5'].map((r,i)=>[...r].map((v,j)=>{let x=246+49*j,y=7+i*49;return v===' '?'':box(x,y,49,49,k?['#fff','#ffdd9a','#c3e7fb','#c7eec9','#f0caf2'][+['011000','001030','220433','204400'][i][j]]:'white')+tx(x+24,y+32,v)}).join('')).join(''));
 case 22:return sv(213,tree(k));
 case 23:return sv(210,repeat(15,i=>face(109+95*(i%5),34+69*Math.floor(i/5),i))+(k?mark(299,103,32)+poly('168,61 204,1 240,61','none',pink,3)+mark(489,172,31):''));
 case 24:return sv(230,repeat(5,i=>tx(300,25+i*29,['노란색에서 왼쪽으로 두 번째는 빨간색입니다.','빨간색에서 오른쪽으로 세 번째는 파란색입니다.','파란색에서 오른쪽으로 두 번째는 초록색입니다.','초록색에서 왼쪽으로 첫 번째는 보라색입니다.','초록색에서 왼쪽으로 네 번째는 주황색입니다.'][i],19))+repeat(6,i=>circ(78+89*i,189,32,k?['#f45555','#ff9135',gold,blue,'#9969c7',mint][i]:i===2?gold:'white')));
 case 25:return sv(190,tx(300,24,'여우보다 뒤에 달리는 동물은 없습니다.',19)+tx(300,55,'사자는 호랑이와 사슴 사이에서 달립니다.',19)+tx(300,86,'호랑이는 사슴보다 앞에서 달립니다.',19)+cards(k?['호랑이','사자','사슴','여우']:['','','',''],105)+repeat(4,i=>tx(108+128*i,178,(i+1)+'등',18)));
 }
}
function tree(k){
 const nodes=[[168,29,8],[406,29,9],[96,106,6],[288,106,2],[477,106,7],[46,183,1],[147,183,5],[424,183,3],[529,183,4]];
 return [[0,2],[0,3],[1,3],[1,4],[2,5],[2,6],[4,7],[4,8]].map(([a,b])=>line(...nodes[a].slice(0,2),...nodes[b].slice(0,2),'#7197aa')).join('')+nodes.map(([x,y,a],i)=>{let known=[0,4,5,7].includes(i);return box(x-23,y-23,46,46)+tx(x,y+8,k||known?a:'',23,known?navy:pink)}).join('');
}
function domino(x,y,n){
 const points=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 return points[n].map(i=>circ(x+20+25*(i%3),y+20+25*Math.floor(i/3),7,navy)).join('');
}
function robot(){
 const t='#daeffc',s='#275778',q='stroke="'+s+'" stroke-width="1.6" fill="'+t+'"';
 return g(159,5,poly('-28,36 0,1 28,36',t,s)+circ(0,65,29,t,s)+circ(-11,60,6)+circ(11,60,6)+poly('-8,72 8,72 11,81 -11,81')+poly('-10,94 10,94 0,107',t,s)+poly('-39,107 39,107 32,166 -32,166',t,s)+poly('-27,166 27,166 23,182 -23,182',t,s)+
 [1,-1].map(i=>'<g transform="scale('+i+' 1)">'+poly('6,182 21,182 14,218',t,s)+circ(14,228,10,t,s)+box(5,238,18,48,t,s,0)+poly('23,286 48,286 23,261',t,s)+
 '<g transform="translate(51 111) rotate('+(i===1?-20:-44)+')"><circle r="13" '+q+'/><rect x="-10" y="13" width="20" height="25" '+q+'/><rect x="-6" y="38" width="12" height="16" '+q+'/><circle cy="65" r="11" '+q+'/><g transform="translate(0 65) rotate(72)"><rect x="-8" y="11" width="16" height="40" '+q+'/></g></g></g>').join(''));
}
function solids(quiz){
 const [ballDef,ball]=relief(['#fafcff','#80cbfa','#357dc1'],true),[def,body]=relief(['#f9ba38','#ffefac','#eb9918']),[coneDef,shade]=relief(['#f5ad26','#ffeb9b','#dea229']);
 const cube=blocks(20,94,[[0,0,0,1]],58),pyr=poly('133,81 179,7 203,90 159,103','#ffe090')+poly('179,7 224,70 203,90','#ffc356')+line(179,7,160,103,'#a46b16'),
 prism=poly('263,37 299,5 335,37 335,98 263,98','#ffe090')+poly('263,37 299,5 335,37','#ffc558')+line(299,5,299,67,navy,1.2,'4 3')+line(299,67,263,98,navy,1.2,'4 3')+line(299,67,335,98,navy,1.2,'4 3'),
 cyl='<path d="M387 24V88A33 12 0 0 0 453 88V24" fill="'+body+'" stroke="#193958" stroke-width="1.6"/><ellipse cx="420" cy="24" rx="33" ry="12" fill="#ffe899" stroke="#193958" stroke-width="1.6"/>',
 cone='<path d="M540 5L498 87A42 14 0 0 0 582 87Z" fill="'+shade+'" stroke="#193958" stroke-width="1.6"/>'+line(540,5,520,98,'#ebaa2a');
 return def+ballDef+coneDef+(quiz?cube+pyr+prism+cyl+cone:g(13,8,box(0,32,75,49,'#89c6ea',navy,0)+poly('0,32 24,10 99,10 75,32','#d7ebfd')+poly('75,32 99,10 99,59 75,81','#5089bf'))+circ(180,57,41,ball)+circ(166,42,10,'#cce9ff','none')+g(-120,0,cyl)+g(-120,0,cone)+g(485,0,cube));
}
function masked(k){
 const [def,body]=relief(['#f9ba38','#ffefac','#eb9918']);
 return def+g(0,144,box(33,7,534,148,'#e6edf0','#8aa1b6',12)+
 '<defs><clipPath id="holes"><circle cx="115" cy="44" r="27"/><circle cx="74" cy="116" r="18"/><circle cx="274" cy="98" r="39"/><circle cx="330" cy="43" r="23"/><circle cx="482" cy="92" r="33"/><circle cx="458" cy="28" r="25"/></clipPath></defs>'+
 '<g '+(k?'':'clip-path="url(#holes)"')+'>'+g(-144,13,solidsFragment(),1.45)+g(211,16,blocks(0,122,[[0,0,0,1]],85))+g(-106,5,'<path d="M387 24V88A33 12 0 0 0 453 88V24" fill="'+body+'" stroke="#193958"/><ellipse cx="420" cy="24" rx="33" ry="12" fill="#ffe899" stroke="#193958"/>',1.36)+'</g>')+(k?mark(60,123,22)+mark(180,123,22)+mark(420,123,22):'');
 function solidsFragment(){return poly('133,81 179,7 203,90 159,97','#ffe090')+poly('179,7 224,70 203,90','#ffc356')+line(179,7,160,97,'#a46b16')}
}
function lowerArt(n,k){
 const digits=['abcedf','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
 function digit(v,x,y,s=1){
  return g(x,y,[...digits[v]].map(a=>{const [u,v,m,n]=[[3,0,29,0],[32,3,32,29],[32,35,32,61],[3,64,29,64],[0,35,0,61],[0,3,0,29],[3,32,29,32]]['abcdefg'.indexOf(a)];return line(u,v,m,n,'#b87835',5)+circ(u,v,3.6,'#a83e29','none')}).join(''),s)
 }
 const row=(vals,y,s=94)=>vals.map((v,i)=>box(300-s*vals.length/2+i*s,y,s,42,'#f4f8fc','#7a9aba')+tx(300-s*(vals.length-1)/2+i*s,y+29,v,19)).join('');
 switch(n){
 case 1:return sv(104,repeat(3,i=>digit([5,0,8][i],190+i*84,12,1.22)));
 case 2:return sv(163,repeat(10,i=>digit(i,29+i*56,9,.67))+line(17,70,582,70,'#bdd1d9')+(k?digit(6,211,83)+digit(9,345,83):digit(5,284,83)));
 case 3:return sv(99,digit(k?9:6,162,15)+tx(240,55,'−',34)+digit(3,284,15)+tx(361,55,'＝',29)+digit(6,403,15));
 case 5:return sv(99,box(169,7,83,84,'#fff7df')+box(345,7,83,84,'#eff3ff')+circ(210,50,19,gold)+repeat(8,i=>g(210,50,'<g transform="rotate('+i*45+')">'+line(0,23,0,31,'#f2a224',4)+'</g>'))+'<path d="M399 20A31 31 0 1 0 415 68Q373 59 399 20" fill="#5268ac"/>'+tx(300,59,'↔',31));
 case 6:return sv(139,repeat(4,i=>{let x=90+i*141;return tx(x,24,'㉠㉡㉢㉣'[i])+circ(x,62,26,(k?[1,2]:[0,1]).includes(i)?gold:'#e7eaf3')+box(x-11,85,22,9,navy)+tx(x,127,[7,12,15,18][i]+'번',19)}));
 case 7:return sv(185,grid(216,8,3,3,56)+tx(172,43,'출발')+tx(424,156,'도착')+(k?line(244,36,300,36,'#ffb8bf',17)+line(300,36,300,148,'#ffb8bf',17)+line(300,148,356,148,'#ffb8bf',17):'')+repeat(9,i=>tx(244+i%3*56,44+Math.floor(i/3)*56,[1,2,7,8,5,6,9,3,4][i])));
 case 8:return sv(158,repeat(8,i=>{let x=225+i%3*50,y=4+Math.floor(i/3)*50;return box(x,y,50,50,i%3===2||i>5?'#cfeeea':'white')+tx(x+25,y+32,[4,k?5:'',9,k?7:'',k?6:'',13,11,11][i])}));
 case 9:return sv(65,tx(300,46,'12　 □　 5　 □　 2　 □　 9',28));
 case 10:return sv(70,tx(300,49,'△ ＋ △ ＝ 14　　　 △ ＋ ○ ＝ 12',26));
 case 12:return sv(106,row(k?['7','12','10']:['','','10'],50,145)+tx(223,35,'＋5 →')+tx(369,35,'−2 →'));
 case 13:return sv(186,row(['빵','떡','과일','빵','빵','떡'],6,87)+row(['과일','떡','빵','과일','떡','빵'],48,87)+row(['떡','빵','과일','합계'],99)+row(k?[4,5,3,12]:['','','',''],141));
 case 14:return sv(166,repeat(3,i=>tx(111,47+i*49,['별','해','달'][i])+repeat([5,2,4][i],j=>box(145+j*49,16+i*49,48,41,'#75b7e6')))+tx(490,92,'한 칸은 2권',18));
 case 15:return sv(96,row(['바다','숲','들판','강','합계'],6)+row([4,k?'7':'?',2,2,15],48));
 case 16:return sv(150,repeat(3,i=>g(37+i*180,4,box(0,0,166,102,'#f0f8f6','#88a9b6',17)+repeat(8,j=>circ(27+(j%4)*37,28+44*Math.floor(j/4),14,j<[3,5,4][i]?blue:gold))+tx(83,131,'㉠㉡㉢'[i]))));
 case 17:return sv(248,repeat(8,i=>g(300,124,'<g transform="rotate('+45*i+')"><path d="M0 0V-98A98 98 0 0 1 69.296 -69.296Z" stroke="#193958" fill="'+([1,3,4,6].includes(i)?blue:i===2||i===7||k?gold:'white')+'"/></g>')));
 case 20:return sv(95,repeat(3,i=>box(170+92*i,8,74,78,'#f6f9fd',blue,8)+tx(207+92*i,59,[0,2,4][i],32)));
 default:return '';
 }
}
