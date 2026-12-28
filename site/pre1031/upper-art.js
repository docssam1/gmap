function upperArt(n,key=false){
  const K='#dc2626',I='#1f2937',L='#64748b',Y='#e2e8f0',M=Math;
  const F='Noto Sans KR,Apple SD Gothic Neo,Malgun Gothic,sans-serif';
  const sv=(h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${h}" width="600" style="max-width:100%;height:auto;display:block" font-family="${F}" role="img">${b}</svg>`;
  const R=(x,y,w,h,f='#fff',s=L,rx=6,sw=2,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"${e}/>`;
  const T=(x,y,s,z=22,f=I,w=700,a='middle')=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${a}" dominant-baseline="central">${s}</text>`;
  const C=(x,y,r,f='#fff',s=I,sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const Ln=(x1,y1,x2,y2,s=I,sw=2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const P=(d,f='none',s=I,sw=2.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const Pg=(p,f,s=I,sw=2.5)=>`<polygon points="${p}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const G=(x,y,b,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r})">${b}</g>`;
  const arr=k=>Array.from({length:k},(_,i)=>i);
  const shp=(t,x,y,s,f,st=I,sw=2.5)=>{
    f=f||{c:'#93c5fd',s:'#fde68a',t:'#86efac'}[t];
    return t==='c'?C(x,y,s,f,st,sw):t==='s'?R(x-s,y-s,2*s,2*s,f,st,3,sw):Pg(`${x},${y-s} ${x+s*1.1},${y+s*.85} ${x-s*1.1},${y+s*.85}`,f,st,sw);
  };
  const dc=s=>{
    const k=s.length,w=58,g=14,x0=(600-k*w-(k-1)*g)/2,cl=['#fde68a','#bfdbfe','#bbf7d0','#fbcfe8','#ddd6fe'];
    return sv(104,[...s].map((d,i)=>{const x=x0+i*(w+g);return R(x+3,15,w,76,'#cbd5e1','none',10,0)+R(x,12,w,76,cl[i%5],L,10,2.5)+T(x+w/2,50,d,44)}).join(''));
  };
  const star=(x,y,k)=>Pg(arr(10).map(i=>{const a=(-90+36*i)*M.PI/180,r=i%2?4.2:10;return `${(x+r*M.cos(a)).toFixed(1)},${(y+r*M.sin(a)).toFixed(1)}`}).join(' '),'#fbbf24',k||'#b45309',2);
  const heart=(x,y,k)=>{const s=6.5;return P(`M${x} ${y+s*1.2}C${x-s*2} ${y-s*.2} ${x-s*.9} ${y-s*1.5} ${x} ${y-s*.4}C${x+s*.9} ${y-s*1.5} ${x+s*2} ${y-s*.2} ${x} ${y+s*1.2}Z`,'#f9a8d4',k||'#be185d',2)};
  const clk=(cx,cy,r,t,col)=>{
    let b=C(cx,cy,r,'#fff',I,3);
    for(let k=1;k<=12;k++){const a=k*M.PI/6;b+=T(cx+(r-14)*M.sin(a),cy-(r-14)*M.cos(a),k,12,I,600)}
    const hd=(d,l,w)=>{const a=d*M.PI/180;return Ln(cx,cy,cx+l*M.sin(a),cy-l*M.cos(a),col,w)};
    if(t)b+=hd(((t[0]%12)+t[1]/60)*30,r*.5,5)+hd(t[1]*6,r*.78,3.5);
    return b+C(cx,cy,3,col,col,1);
  };
  const GS='#16a34a',GF='#dcfce7';
  const gs=(t,x,y)=>{
    const o={
      pac:()=>P(`M${x} ${y}L${x+21.3} ${y-14.9}A26 26 0 1 0 ${x+21.3} ${y+14.9}Z`,GF,GS,3.5),
      curv:()=>P(`M${x-20} ${y-20}L${x+20} ${y-20}Q${x+36} ${y} ${x+20} ${y+20}L${x-20} ${y+20}Q${x-36} ${y} ${x-20} ${y-20}Z`,GF,GS,3.5),
      flag:()=>Ln(x-20,y-26,x-20,y+27,GS,3.5)+P(`M${x-20} ${y-20}C${x-8} ${y-32} ${x+8} ${y-8} ${x+24} ${y-20}L${x+24} ${y+6}C${x+8} ${y+18} ${x-8} ${y-6} ${x-20} ${y+6}Z`,GF,GS,3.5),
      down:()=>Pg(`${x-10},${y-24} ${x+10},${y-24} ${x+10},${y} ${x+22},${y} ${x},${y+24} ${x-22},${y} ${x-10},${y}`,GF,GS,3.5),
      zig:()=>P(`M${x-26} ${y+14}L${x-13} ${y-14}L${x} ${y+14}L${x+13} ${y-14}L${x+26} ${y+14}`,'none',GS,3.5),
      tri:()=>Pg(`${x},${y-24} ${x+27},${y+20} ${x-27},${y+20}`,GF,GS,3.5),
      ban:()=>C(x,y,24,GF,GS,3.5)+Ln(x-17,y-17,x+17,y+17,GS,5),
      bolt:()=>Pg(`${x+4},${y-26} ${x-16},${y+4} ${x-3},${y+4} ${x-8},${y+26} ${x+16},${y-6} ${x+3},${y-6} ${x+12},${y-26}`,GF,GS,3.5),
      arch:()=>P(`M${x-27} ${y+18}A27 27 0 0 1 ${x+27} ${y+18}L${x+13} ${y+18}A13 13 0 0 0 ${x-13} ${y+18}Z`,GF,GS,3.5)
    };
    return o[t]();
  };
  const ic={
    '감':()=>`<ellipse rx="20" ry="17" cy="3" fill="#ea580c" stroke="#9a3412" stroke-width="2.5"/>`+Pg('-12,-9 -4,-15 0,-20 4,-15 12,-9 4,-7 0,-3 -4,-7','#65a30d','#3f6212',2)+P('M-12 6Q-10 -2 -4 -4','none','#fdba74',3),
    '복숭아':()=>C(0,3,19,'#fda4af','#e11d48',2.5)+P('M0 -15Q-7 3 0 21','none','#fb7185',2.5)+P('M2 -15Q14 -30 23 -20Q12 -10 2 -15Z','#4ade80','#166534',2)+P('M-11 -2Q-9 -8 -4 -10','none','#fff1f2',3),
    '사과':()=>P('M0 -10C-8 -18 -24 -10 -20 8C-17 22 -6 24 0 19C6 24 17 22 20 8C24 -10 8 -18 0 -10Z','#ef4444','#991b1b',2.5)+P('M0 -10Q2 -18 6 -23','none','#78350f',3)+P('M3 -16Q12 -28 21 -20Q12 -11 3 -16Z','#4ade80','#166534',2)+P('M-14 -2Q-13 -8 -8 -10','none','#fecaca',3),
    '귤':()=>`<ellipse rx="22" ry="17" cy="4" fill="#fdae35" stroke="#c2410c" stroke-width="2.5"/>`+C(0,-12,3.5,'#65a30d','#3f6212',1.5)+P('M2 -13Q12 -22 18 -15Q10 -9 2 -13Z','#4ade80','#166534',1.5)+P('M-12 4Q-10 -3 -4 -5','none','#fff7ed',3),
    '햄버거':()=>P('M-23 -4C-23 -25 23 -25 23 -4Z','#f59e0b','#92400e',2.5)+arr(4).map(i=>`<ellipse cx="${-11+i*7}" cy="${-14+(i%2)*4}" rx="2.4" ry="1.3" fill="#fff7ed"/>`).join('')+P('M-25 -2Q-19 5 -13 -2T0 -2T13 -2T25 -2L25 3L-25 3Z','#4ade80','#166534',1.8)+R(-23,3,46,8,'#7c2d12','#431407',4,1.8)+R(-23,11,46,8,'#f59e0b','#92400e',4,2.5),
    '가위':()=>P('M-8 8L8 -23L12 -20L-4 9Z','#cbd5e1','#475569',2)+P('M8 8L-8 -23L-12 -20L4 9Z','#cbd5e1','#475569',2)+C(-10,16,8,'none','#2563eb',4)+C(10,16,8,'none','#2563eb',4)+C(0,-4,2.5,'#334155','#334155',1),
    '색연필':()=>G(0,0,R(-24,-7,36,14,'#3b82f6','#1e40af',2,2.5)+R(-30,-7,6,14,'#1e3a8a','#1e3a8a',2,1)+Pg('12,-7 25,0 12,7','#fde68a','#92400e',2)+Pg('20,-3 25,0 20,3','#3b82f6','#1e40af',1.5)+Ln(-18,0,6,0,'#bfdbfe',2),35),
    '주전자':()=>P('M-16 -8L16 -8L21 16Q21 21 16 21L-16 21Q-21 21 -21 16Z','#94a3b8','#334155',2.5)+P('M-12 -8Q0 -19 12 -8Z','#cbd5e1','#334155',2)+C(0,-17,3,'#334155','#334155',1)+P('M19 4L33 -10L36 -6L21 12Z','#94a3b8','#334155',2)+P('M-19 -3C-36 -8 -36 15 -20 14','none','#334155',4),
    '연필':()=>G(0,0,R(-33,-5,7,10,'#f9a8d4','#be185d',2,1.8)+R(-26,-5,4,10,'#94a3b8','#475569',0,1.5)+R(-22,-5,32,10,'#facc15','#a16207',0,2)+Pg('10,-5 23,0 10,5','#fde7c0','#92400e',1.8)+Pg('19,-1.6 23,0 19,1.6',I,I,1),-35),
    '지우개':()=>G(0,0,R(-22,-12,44,24,'#f9a8d4','#be185d',4,2.5)+R(2,-12,20,24,'#60a5fa','#1d4ed8',4,2.5)+Ln(8,-4,16,-4,'#dbeafe',2)+Ln(8,3,16,3,'#dbeafe',2),-20)
  };
  const art={
    1(){
      const c=52,ro=['I','II','III','IV','V','VI','VII','VIII','IX','X','L'],nu=[1,2,3,4,5,6,7,8,9,10,50];
      let b=ro.map((r,i)=>{const x=14+i*c;return R(x,6,c,34,Y,L,0,1.5)+R(x,40,c,40,'#fff',L,0,1.5)+T(x+c/2,23,nu[i],20)+T(x+c/2,60,r,19)}).join('');
      [['XXIV',24,150],['LIII',53,450]].forEach(([r,a,cx])=>{b+=T(cx-62,122,r,28)+T(cx-8,122,'=',26,L)+R(cx+8,100,74,44,'#fff',L,8,2.5)+(key?T(cx+45,122,a,26,K):'')});
      return sv(160,b);
    },
    2(){
      const g='Γ',D='△',H='Η',cv=s=>s.replace(/D/g,D).replace(/G/g,g);
      const sy=['I','II','III','IIII',g,g+'I',g+'II',g+'III',g+'IIII',D,'',H],nu=[1,2,3,4,5,6,7,8,9,10,50,100];
      let b=sy.map((s,i)=>{const x=i*50;return R(x,4,50,28,Y,L,0,1.5)+R(x,32,50,36,'#fff',L,0,1.5)+T(x+25,18,nu[i],18)+(i===10?T(x+19,51,g,22)+Pg(`${x+31},45.5 ${x+35.5},53 ${x+26.5},53`,'#fff',I,1.6):T(x+25,51,s,i===8?17:21))}).join('');
      [['성인 남성','DDDII'],['성인 여성','DDDDII'],['어린이','DDDGI'],['합계','']].forEach(([l,s],r)=>{
        const y=78+r*26;
        b+=R(40,y,160,26,Y,L,0,1.5)+R(200,y,360,26,'#fff',L,0,1.5)+T(120,y+13,l,18)+(s?T(380,y+13,cv(s),20):key?T(380,y+13,H+D,22,K):'');
      });
      return sv(186,b);
    },
    3(){
      const it=['8','17','695'],cn=[[1,1],[1,2],[1,3]];let b='';
      it.forEach((s,i)=>{
        const cx=100+i*200,w=40+s.length*24;
        b+=R(cx-w/2+3,13,w,64,'#cbd5e1','none',10,0)+R(cx-w/2,10,w,64,'#fff',L,10,2.5)+T(cx,43,s,40);
        [['수',100],['숫자',138]].forEach(([l,y],j)=>{b+=T(cx-8,y,l,20,I,700,'end')+R(cx,y-16,34,32,'#fff',L,6,2)+T(cx+42,y,'개',20,I,700,'start')+(key?T(cx+17,y,cn[i][j],22,K):'')});
      });
      return sv(160,b);
    },
    4:()=>'',
    5:()=>!key?"":sv(90,[16,18,20,22,24,26,28].map((v,i)=>{const x=34+i*76;return R(x,17,76,56,i%2?'#e0f2fe':'#fff',L,0,2)+T(x+38,45,v,26)}).join('')),
    6:()=>dc('2568'),7:()=>dc('0356'),8:()=>dc('5027'),9:()=>dc('01689'),19:()=>dc('03689'),
    10(){
      const g=['__13_','4_2_3','54__1','_24_5','1354_'],s=['25134','41253','54321','32415','13542'];let b='';
      arr(5).forEach(r=>arr(5).forEach(c=>{
        const x=200+c*40,y=10+r*40,ch=g[r][c];
        b+=R(x,y,40,40,ch==='_'?'#f1f5f9':'#fff',L,0,1.5)+(ch!=='_'?T(x+20,y+21,ch,24):key?T(x+20,y+21,s[r][c],24,K):'');
      }));
      return sv(220,b+R(200,10,200,200,'none',I,0,3));
    },
    11(){
      const sh=[[0,1],[3,6],[7,8],[2,5],[0,1],[]];let b='';
      sh.forEach((a,i)=>{
        const gx=6+i*102;
        arr(9).forEach(j=>{
          const k=key&&i===5&&[3,6].includes(j),on=a.includes(j);
          b+=R(gx+(j%3)*26,14+M.floor(j/3)*26,26,26,k?'#fca5a5':on?'#93c5fd':'#fff',k?K:L,0,k?2.5:1.5);
        });
        b+=R(gx,14,78,78,'none',I,0,2.5);
      });
      return sv(106,b);
    },
    12(){
      const tr=[[2,8],[3,6],[4,4],[5,2],[6,0]];let b='';
      tr.forEach(([a,h],i)=>{
        const tx=i*123,last=i===4;
        b+=R(tx,8,108,74,last&&!key?'#fff':'#e5e7eb',last&&!key?L:'#9ca3af',12,2.5,last&&!key?' stroke-dasharray="6 5"':'');
        if(last&&!key){b+=T(tx+54,45,'?',38,L);return}
        arr(a+h).forEach(k=>{
          const x=tx+14+(k%5)*20,y=k<5?31:60,kc=last?K:'';
          b+=k<a?star(x,y,kc):heart(x,y,kc);
        });
      });
      return sv(90,b);
    },
    13(){
      let b=[[9,30],[10,30],[11,30],[12,30],[1,30]].map((t,i)=>clk(50+i*100,52,42,t,I)).join('');
      b+=clk(550,52,42,key?[2,30]:null,key?K:I);
      return sv(104,b);
    },
    14(){
      const bl=[[0,8],[4,12],[8,13],[12,14],[13,15],[]],bw=88,gap=(600-6*bw)/5,sp=64/3;let b='';
      bl.forEach((a,i)=>{
        const x0=i*(bw+gap),y0=6;
        b+=R(x0,y0,bw,bw,'#f3e2b3','#b08d57',6,2);
        arr(4).forEach(k=>{b+=Ln(x0+12+k*sp,y0+12,x0+12+k*sp,y0+76,'#b08d57',1)+Ln(x0+12,y0+12+k*sp,x0+76,y0+12+k*sp,'#b08d57',1)});
        arr(16).filter(k=>![5,6,9,10].includes(k)).forEach(k=>{
          const kk=key&&i===5&&[14,11].includes(k),bk=a.includes(k);
          b+=C(x0+12+(k%4)*sp,y0+12+M.floor(k/4)*sp,8.5,kk?K:bk?'#111827':'#fff',kk?K:bk?'#111827':'#475569',2);
        });
      });
      return sv(100,b);
    },
    15(){
      const q=['lc','ls','st','sc','ls','lt','sc','ss','lt','lc','ss','st'],S={l:17,s:9};let b='';
      q.forEach((v,i)=>{b+=shp(v[1],23+i*46,36,S[v[0]])});
      b+=R(23+12*46-20,16,40,40,'#fff',L,6,2,' stroke-dasharray="5 4"')+(key?shp('c',23+12*46,36,17,'#fecaca',K,3):T(23+12*46,36,'?',26,L));
      ['lc','sc','ls','ss','lt','st'].forEach((v,i)=>{
        const x=i*102,ok=key&&i===0;
        b+=R(x,76,90,96,ok?'#fee2e2':'#fff',ok?K:L,10,ok?3:2)+shp(v[1],x+45,112,v[0]==='l'?22:12,ok?'#fecaca':'',ok?K:I)+T(x+45,152,'①②③④⑤⑥'[i],18,ok?K:L,600);
      });
      return sv(176,b);
    },
    16(){
      let b='';
      arr(14).forEach(i=>{
        const h=[1,2,3,4,3,2][i%6],x=10+i*28,gr=(i+1)%3===0;
        arr(h).forEach(u=>{b+=R(x,110-(u+1)*22,28,22,gr?'#86efac':'#fff',gr?'#15803d':L,0,1.5)});
        b+=T(x+14,124,i+1,14,I,600);
      });
      b+=R(430,6,160,124,'#fff',L,10,2,' stroke-dasharray="6 5"')+T(510,28,'20번째',20);
      if(key)arr(2).forEach(u=>{b+=R(496,88-u*22,28,22,'#fff',K,0,2.5)});
      return sv(136,b);
    },
    17(){
      const nm=[['감','복숭아','사과','귤','햄버거'],['가위','색연필','주전자','연필','지우개']];let b='';
      nm.forEach((row,r)=>row.forEach((s,i)=>{
        const x=i*123,y=2+r*90;
        b+=R(x,y,108,80,'#fffdf5',Y,14,2)+G(x+54,y+34,ic[s]())+T(x+54,y+67,s,18,I,600);
      }));
      return sv(176,b);
    },
    18(){
      let b=R(4,4,292,96,'#f8fafc',Y,12,2)+R(304,4,292,96,'#f8fafc',Y,12,2)+T(18,20,'예',18,I,700,'start')+T(318,20,'아닌 예',18,I,700,'start');
      ['pac','curv','flag'].forEach((t,k)=>{b+=gs(t,50+k*96,62)});
      ['down','zig','tri'].forEach((t,k)=>{b+=gs(t,350+k*96,62)});
      ['ban','bolt','arch'].forEach((t,k)=>{b+=R(4+k*200,108,192,74,'#fff',L,12,2)+gs(t,100+k*200,145)});
      return sv(186,b);
    },
    20(){
      const sq=[['t',1],['s',2],['c',1],['t',2],['s',1],['c',2]];let b='';
      arr(10).forEach(k=>{
        const [t,m]=sq[k%6],x=30+k*48;
        b+=m===1?shp(t,x,60,14):shp(t,x,46,11)+shp(t,x,74,11);
      });
      b+=R(490,6,104,108,'#fff',L,10,2,' stroke-dasharray="6 5"')+T(542,28,'15번째',20);
      if(key)b+=shp('c',542,72,15,'#fecaca',K,3);
      return sv(120,b);
    }
  };
  const f=art[n];
  return f?f():'';
}
