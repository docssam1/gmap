export function inference(j,L,rand,emit,sample){
 const n=L+3,all=Array.from({length:n*n},(_,i)=>i)
 function grid(cx,tiles,center=80,t=135/n){
  return all.map(i=>'<rect x="'+(cx+(i%n-n/2)*t)+'" y="'+(center+(Math.floor(i/n)-n/2)*t)+'" width="'+t+'" height="'+t+'" fill="'+(tiles.includes(i)?'#317b89':'white')+'"/>').join('')
 }
 if(j===11){
  const mirror=i=>n*n-i-1
  const boards=[0,1].map(()=>{
   const half=sample(all.slice(0,Math.floor(all.length/2)),n-1)
   const q=half.concat(half.map(mirror))
   if(rand(0,1))q.pop()
   return q
  })
  const yes=boards.map(b=>b.every(i=>b.includes(mirror(i))))
  return emit('그림을 중심 둘레로 반 바퀴 돌려 처음과 겹치면 S입니다. 왼쪽과 오른쪽 그림이 각각 S인지 판별하시오.',yes.map(x=>x?'S':'S 아님').join(', '),['왼쪽 위와 오른쪽 아래처럼 서로 마주 보는 칸끼리 색을 비교합니다.',...boards.map((b,i)=>(i?'오른쪽':'왼쪽')+'은 '+(yes[i]?'마주 보는 모든 칸의 색이 같습니다.':'짝이 없는 칸이 '+(Math.floor(b[0]/n)+1)+'행 '+(b[0]%n+1)+'열에 있습니다.'))],grid(104,boards[0])+grid(316,boards[1]))
 }
 const turns=rand(1,2),rot=i=>turns===1?(i%n)*n+n-1-Math.floor(i/n):n*n-1-i
 const a=sample(all,n),b=sample(all,n+1)
 if([a,b].some(q=>q.every(x=>q.includes(rot(x)))))return null
 const ans=b.map(rot).sort((x,y)=>x-y).map(i=>(Math.floor(i/n)+1)+'행 '+(i%n+1)+'열')
 const g=(i,q)=>grid(59+100*i,q,80,88/n)
 return emit('왼쪽 두 그림 사이의 회전 규칙을 셋째 그림에 적용해 넷째 그림을 완성하시오.',ans.join(', '),['첫째 모양을 시계 방향으로 '+turns*90+'도 돌리면 둘째와 겹칩니다.','셋째 그림도 같은 방향으로 돌립니다. 위에서 아래로 행을, 왼쪽에서 오른쪽으로 열을 셉니다.'],g(0,a)+g(1,a.map(rot))+g(2,b)+g(3,[]))
}
