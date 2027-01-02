export const seq=n=>Array.from({length:n},(_,i)=>i)
export const txt=(x,y,t,size=15)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" stroke="none">'+t+'</text>'
export const rect=(x,y,w,h,fill='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'
export const line=(x,y,X,Y,dash=false)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'"'+(dash?' stroke-dasharray="4 3"':'')+'/>'
export const poly=(p,fill='none')=>'<polygon points="'+p.join(' ')+'" fill="'+fill+'"/>'
export const at=(x,y,art)=>'<g transform="translate('+x+' '+y+')">'+art+'</g>'
