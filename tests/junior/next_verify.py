"""Cross-check new families using the generated student text and SVG as input."""
import math, re, itertools as it
from functools import lru_cache
from xml.etree import ElementTree as ET
def nums(s):return list(map(int,re.findall(r'[0-9]+',s)))
def floats(s):return list(map(float,re.findall(r'-?\d+(?:\.\d+)?',s)))
def attr(e,k):return float(e.attrib[k])
def xy(e):return attr(e,'cx'),attr(e,'cy')
def xytext(e):return attr(e,'x'),attr(e,'y')
def verify(c,j,l,p,a,s,f,o):
 n=nums(p);v=nums(a)
 g=ET.fromstring('<svg>'+f+'</svg>')
 key=ET.fromstring('<svg>'+''.join(o)+'</svg>')
 circles=g.findall('circle');rs=g.findall('rect')
 txt=[e.text for e in g.iter('text')]
 if c==1:
  k,t=n
  sols=[list(range(i,i+k)) for i in range(10,101-k) if sum(x//10 for x in range(i,i+k))==t]
  assert len(sols)==1 and v==([] if j==12 else sols[0])+[sum(sols[0])]
 elif c==5:
  if j==6:
   x,y,z,w=map(len,re.findall('□+',p))
   assert v==[10**(x-1),10**y-1,1,1,10**z-1,10**(w-1)] and x==y+1 and w==z+1
  else:
   x,u,t,r,k=n
   assert [v[:3]]==[[x,i,x*i] for i in range(1,10) if x*i>=100 and x*i%10==u]
   if j==1:
    assert [v[3:]]==[[i,r,i*r]for i in range(t*10,t*10+10) if i*r%10==k and i*r>=100]
   else:
    assert [v[3:]]==[[z,i,z//i,r] for z in range(t*10,t*10+10) for i in range(1,10) if z%i==r and z//i<10 and z-r==k]
 elif c==7:
  q=list(map(int,[e.text for e in key.iter('text')]))
  if j==8:
   x,y,z=q;assert [x+y,x+z,y+z]==list(map(int,txt)) and v==[abs(x-y)]
  else:
   assert sorted(q)==list(range(n[0],n[1]+1))
   d=len(q)//2
   assert all(q[i]+q[i+d]+q[-1]==v[0] for i in range(d))
   assert max(sum(q)+(d-1)*x for x in q)==d*v[0]
 elif c==9:
  if j in [6,10,15]:
   pairs=[(txt[i],txt[k])for i,k in [(0,2),(1,3),(4,5)]]
   if j==6:
    lookup=dict(zip('㉠㉡㉢',map(str,v)))
    assert all(int(lookup.get(x,x))+int(lookup.get(y,y))==7 for x,y in pairs)
   elif j==10:assert v==[max(math.prod(map(int,x))for x in it.product(*pairs))]
   else:assert all(int(x)+int(y)==7 for x,y in pairs) and v==[7*n[0]-n[1]]
  elif j==9:
   for east in set(range(1,7))-{n[1],7-n[1]}:
    assert v==[sum([7-n[1],east,n[1],7-east][i%4]for i in range(n[2]+1))]
  elif j==13:
   w=len(set(r.get('x')for r in rs))-1;h=len(set(r.get('y')for r in rs))-1
   top,east,south,_=n
   q=[7-top,top,east,south,7-east,7-south];total=q[0]
   for indexes in [[2,4,1,3,0,5]]*w+[[3,5,2,1,4,0]]*h+[[4,2,0,3,1,5]]*w:
    q=[q[t]for t in indexes];total+=q[0]
   assert v==[total] and sum(nums(s[-1])[:-1])==total
  else:
   if j==1:rows=[[1]*n[1]]
   elif j==14:
    w,h=n[2:];rows=[[h]*w]+[[h]+[0]*(w-1)]*(w-1)
   else:rows=[nums(x)for x in p.split('높이는 ')[1].split('입니다')[0].split('/')]
   cubes={(x,y,z)for y,row in enumerate(rows)for x,h in enumerate(row)for z in range(h)}
   assert len(cubes)==n[1]
   low=high=0;faces=0
   for x,y,z in cubes:
    adj=[(x+1,y,z),(x-1,y,z),(x,y+1,z),(x,y-1,z),(x,y,z+1),(x,y,z-1)]
    mask=tuple(i for i,pt in enumerate(adj) if pt not in cubes and (j!=14 or pt[2]>=0))
    faces+=len(set(mask)&{0,2,4})
    u,b=die(mask);low+=u;high+=b
   assert len(g.findall('polygon'))==faces
   assert v=={1:[high,low],4:[low],14:[high]}.get(j,[low,high]) and nums(s[-1])==[low,high]
 elif c==11:
  if j==7:assert len(circles)==8 and v==[n[1]*attr(circles[0],'r')*2/attr(circles[1],'r')]
  else:assert len(circles)==27 and v==[sum(n[0]for _ in range((n[1]-1)*6))]
 elif c==12:
  if j==4:x,t,q,b=n;assert v==[x*(t//2-1),q*b]
  if j==5:x,t,b=n;assert v==[2*len(range(0,x+1,t))+2*b*(x//t)]
  if j==10:assert n[0]*6-6==len(circles)==4*(v[0]-1)
  if j==11:assert n[3]*(n[5]-1)==v[0]*n[0]*(n[2]-1)
  if j==12:assert v==[sum(n[2]//(n[1]-1)+(n[6]if i>=n[5] and i<n[4] else 0)for i in range(2,n[4]+1))]
  if j==15:
   d=n[1]-1;x=d*n[4]//3+(d-1)*n[5];y=d*n[6]+n[7]*12
   assert v==[abs(x-y)]and a.startswith('민서' if x<y else '준호')
  if j==16:
   x,d,t,r,k=n
   assert v==[(t+r)*k//(1+x//d)-r]
  if j==17:assert (v[0]//n[1]+1)*2==n[-1] and v[0]%n[0]==0
 elif c==15:
  if j in [5,13]:
   x,_,y,_,t=n
   dp=[0]
   for i in range(1,t+1):dp.append(max(1+dp[i-x+1] if i>=x else 0,2+dp[i-y+2] if i>=y else 0))
   assert v==[t+dp[t]]
  if j==9:assert sum(2*n[0]*x for x in range(v[0]))==n[-1]
  if j==14:assert n[2]*n[0]**n[3]==v[0]*n[1]**n[3]
  if j==15:assert n[0]==v[0]-2*n[1]+2*n[2]
  if j==16:
   x,y,t=n;q={0}
   for i in range(v[0]):
    assert t not in q;q={u+d for u in q for d in (x,-y)}
   assert t in q
 elif c==18:
  if j==1:
   ps=g.findall('path');x=sum('v' in e.get('d')for e in ps)
   assert v==[(2*x+1)*(2*(len(ps)-x)+1)]
  else:fold(j,g,key,a)
 elif c==19:
  if j==0:
   ds=n[:-2]
   assert v==sorted(set(range(1,n[-1]+1))-{sum(t) for t in it.product(*[(x,-x,0) for x in ds])})
  if j in [1,6]:
   k=v[0] if j==6 else n[1]
   marks=[0,*v[-k:],n[0]]
   assert len(set(marks))==k+2 and len(key.findall('path'))==k
   all_lengths=lambda a:len({y-x for x,y in it.combinations(a,2)})==n[0]
   assert all_lengths(marks)
   if j==6:assert not any(all_lengths([0,*z,n[0]])for z in it.combinations(range(1,n[0]),k-1))
  if j==11:assert v==[sum(sum(xs)==n[3]for k in range(1,n[1]+1) for xs in it.combinations(range(1,n[1]+1),k))]
 elif c in [21,22]:pattern(c,j,g,key,p,a)
 elif c==23:
  if j in [0,6]:
   rows=list(map(nums,p.splitlines()[1:]))
   x,y,z=rows[:3]
   expected=[x[0]+6*(x[1]-x[0]),y[-1]+6*(y[1]-y[0]),z[-1]+z[-2]]
   if j==6:expected.append(rows[3][-1]*(l+1))
   assert v==expected
  if j==2:
   k=len(n)//3;assert v==[2*x-y for x,y in zip(n[2*k:],n[k:2*k])]
  if j==3:assert v==[n[14]+1,n[-2]+2,n[-1]+3]
  if j==4:assert v==[n[2]+(n[0]//2-1)*(n[4]-n[2])]
  if j==12:
   last=n[-5:];edge=n[-6]
   for k in range(6,n[0]+1):
    t=edge+last[0];edge=last[0];last=[t]+[x+y for x,y in zip(last,last[1:])]+[t]
   assert v==last
  if j==14:assert v==[sum(math.comb(n[-1]-1,i)%2==0 for i in range(n[-1]))]
 elif c==24:
  if j==7:assert v==[sum(n[0]*2**i for i in range(2*n[1]))]
  if j==12:assert v==[next(i for i in range(1,30) if 2**(i-1)>n[4]+i)]
  if j==13:
   seq=p.split('(')[1].split(')')[0].split()
   d=(seq.count('여')-seq.count('남'))*n[0]//len(seq)
   assert a==('여학생' if d>0 else '남학생')+' '+str(abs(d))+'명'
  if j==14:
   d=sum((-1)**(i+k) for i in range(n[0])for k in range(n[0]-i))
   assert a==('○' if d>0 else '×')+' '+str(abs(d))+'개'
 elif c==25:
  if j==0:assert v==[sum(t if t%3 else -t for t in n)]
  if j in [3,4]:assert v==[sum(sum(range(t+1))+sum(range(t))for t in (range(1,n[-1]+1)if j==3 else [n[-1]]))]
  if j==8:assert v[0]==n[8]*9+n[10] and v[1]*9+n[12]==n[13]
  if j==9:assert v==[sum(range(2,n[2]+1,2))-sum(range(1,n[5]+1,2)),sum((-1)**(i//n[-1])*(n[6]-i)for i in range(n[6]))]
  if j==12:
   t=z=0
   for _ in range(n[-1]):t=(t*10+n[0])%1000;z=(z+t)%1000
   assert a==str(z).zfill(3)
 elif c==26:
  if j==4:
   t,x,y=n[:3];assert v==[math.comb(x,2)*y+2*y,x-1+y.bit_length()]
  else:
   t,y,x=n[:3];assert a==('①' if math.comb(x,2)*y+y-1<t-y+math.comb(y,2) else '②')
 elif c==27:paths(j,g,n,v)
 else:raise ValueError(c)
@lru_cache(None)
def die(mask):
 # All 24 rigid orientations, from two independent quarter turns.
 seen=set();q=[(1,6,2,5,3,4)]
 while q:
  a=q.pop()
  if a in seen:continue
  seen.add(a)
  q.extend(tuple(a[i]for i in idx)for idx in [(2,3,1,0,4,5),(4,5,2,3,1,0)])
 assert len(seen)==24
 scores=[sum(a[i]for i in mask)for a in seen]
 return min(scores),max(scores)
def fold(j,g,key,a):
 # Compare every corner and every cut endpoint in normalized coordinates.
 cols=4 if j==9 else 2
 reverse=j in (7,9)
 small,big=(key,g)if reverse else(g,key)
 r,f=(g.findall('rect')[::-1]if reverse else g.findall('rect'))
 def cuts(svg,rect,w,h):
  for path in svg.iter('path'):
   if path.get('stroke')!='none':continue
   data=path.get('d');assert ('Q'in data)==(j==7)
   points=floats(data)
   yield tuple(((x-attr(rect,'x'))/attr(rect,'width')*w,(y-attr(rect,'y'))/attr(rect,'height')*h)for x,y in zip(points[::2],points[1::2]))
 shape=list(cuts(small,r,1,1));expected=[]
 for y in range(2):
  for x in range(cols):
   for cut in shape:expected.append(tuple((x+(1-u if x%2 else u),y+(1-v if y else v))for u,v in cut))
 actual=list(cuts(big,f,cols,2))
 assert len(actual)==len(expected)>0
 for left,right in zip(expected,actual):
  assert len(left)==len(right) and all(abs(x-u)+abs(y-v)<1e-6 for (x,y),(u,v) in zip(left,right))
 if reverse:
  names=['왼쪽 위','오른쪽 위','왼쪽 아래','오른쪽 아래']
  assert a=='접힌 종이의 '+', '.join(names[i] for i in sorted(round(s[-1][0])+round(s[-1][1])*2 for s in shape))+' 모서리'

def pattern(c,j,g,key,p,a):
 if c==22 and j in [2,7,14]:
  t=nums(p)[0]-1
  if j==2:
   rows=[r.split()[:-1]for r in p.splitlines()[1:]]
   assert a==', '.join(r[t%(len(r)//2)] for r in rows)
  else:
   row={}
   for e in g.iter('text'):
    x,y=xytext(e)
    if x>370 or y>63:continue
    row.setdefault(x,[]).append(e.text)
   sym=list(row.values())[t%len(row)][0]
   count=1+t%(len(row)//2)
   assert a==sym+' '+str(count)+'개' and [e.text for e in key.iter('text')]==[sym]*count
 elif c==21 and j==9:
  sets=[{line.get('d')for line in sub}for sub in [*g.findall('g'),key.find('g')]]
  assert sets[0]^sets[1]==sets[2]
  parts=['M0 0H72','M72 0V72','M72 72H0','M0 72V0','M0 0L72 72','M72 0L0 72']
  assert a==', '.join(name for code,name in zip(parts,['윗변','오른쪽 변','아랫변','왼쪽 변','↘ 대각선','↗ 대각선']) if code in sets[2])
 elif c==21 and j==7:
  def read(sub):return [e.text for e in sorted(sub.iter('text'),key=lambda e:xytext(e)[::-1])]
  seq=list(map(read,g.findall('g')[:3]))+[read(key)]
  for (x,y,z,w),row in zip(seq,seq[1:]):assert row==[z,x,w,y]
  x,y,z,w=seq[-1];assert a==x+y+' / '+z+w
 elif (c,j) in [(21,4),(22,4),(22,12)]:
  def painted(svg):return [r.get('fill')!='white' for r in svg.iter('rect')]
  ss=painted(g)[:27]+painted(key)
  for i in [0,9,18]:
   assert ss[i+9:i+18]==[ss[i+t]^(j==12) for t in [6,3,0,7,4,1,8,5,2]]
  assert nums(a)==[value for i,b in enumerate(ss[-9:]) if b for value in (i//3+1,i%3+1)]
 else:
  if j==8:
   wedges=list(g.iter('path'))[:32]+list(key.iter('path'))
   assert len(wedges)==40
   positions=[[r for r,e in enumerate(wedges) if e.get('fill')==t] for t in ['#71cbd0','#ffd285']]
   assert nums(a)==[r[-1]%8+1 for r in positions]
  else:
   positions=[]
   names=['맨 위','오른쪽 위','맨 오른쪽','오른쪽 아래','맨 아래','왼쪽 아래','맨 왼쪽','왼쪽 위']
   for t in ['★','●']:
    pos=[]
    for i,e in enumerate(e for svg in [g,key]for e in svg.iter('text') if e.text==t):
     x,y=xytext(e);dx=x-(i+.5)*420/(5 if c==21 else 6)
     pos.append(round(math.atan2(dx,85-y)*4/math.pi)%8)
    assert len(pos)==(5 if c==21 else 6)
    positions.append(pos)
   assert a=='★ '+names[positions[0][-1]]+', ● '+names[positions[1][-1]]
  d=[{(y-x)%8 for x,y in zip(row,row[1:])}for row in positions]
  assert len(d[0])==len(d[1])==1 and (sum(d[0])+sum(d[1]))%8==0

def paths(j,g,n,v):
 if j==14:
  assert v==[math.comb(t+2,2) for t in [1,2,3,4,n[-1]]];return
 coords=[floats(e.get('d')) for e in g.iter('path')]
 if j==11:
  x,y=xy(g.find('circle'))
  bottom=sorted(set(round(t[0],5) for t in coords if len(t)==4 and abs(t[1]-y)<.001)|{round(t[2],5) for t in coords if len(t)==4 and abs(t[3]-y)<.001})
  assert v==[math.comb(len(bottom)-1,bottom.index(round(x,5)))];return
 xs=sorted({x for x,y,X,Y in coords if x==X})
 ys=sorted({y for x,y,X,Y in coords if y==Y},reverse=j in (3,10))
 w,h=len(xs)-1,len(ys)-1
 diag={(xs.index(x),ys.index(y)) for x,y,X,Y in coords if x!=X and y!=Y}
 points=[(xs.index(x),ys.index(y)) for x,y in map(xy,g.findall('circle'))]
 if j==9:
  x,y=points[0];assert v==[math.comb(x+y,x)*math.comb(w+h-x-y,w-x)];return
 arrows=dict(zip(points,[e.text for e in g.iter('text') if e.text in ['→','↑']]))
 @lru_cache(None)
 def walk(x,y):
  if (x,y)==(w,h):return 0,1
  if x>w or y>h or (j==7 and (x,y)in points):return 1e9,0
  options=[]
  for dx,dy in [(1,0),(0,1),(1,1)]:
   if dx and dy and (x,y)not in diag:continue
   if arrows.get((x,y))==('→' if dy else '↑'):continue
   distance,count=walk(x+dx,y+dy)
   options.append((distance+math.hypot(dx,dy),count))
  best=min(d for d,_ in options)
  return best,sum(count for d,count in options if abs(d-best)<1e-6)
 assert v==[walk(0,0)[1]]
