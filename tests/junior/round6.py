"""Verify the actual numbers, figures and overlays without calling the JS solvers."""
from collections import Counter,defaultdict,deque
from functools import lru_cache
from itertools import permutations,combinations,product
from round5 import tree,num,lines,texts
import math,re

def dice_rotations():
 q=[(1,2,3)]
 for a,b,c in q:
  for t in ((7-b,a,c),(a,c,7-b)):
   if t not in q:q.append(t)
 assert len(q)==24
 return q

@lru_cache(None)
def dice_shapes():
 # Grow all fixed polycubes up to order 6. Score every orientation for each
 # contact mask, including opposite and perpendicular face pairs.
 delta=[(0,0,1),(0,1,0),(1,0,0),(-1,0,0),(0,-1,0),(0,0,-1)]
 def nbr(p):return [tuple(a+b for a,b in zip(p,d)) for d in delta]
 orient=[(a,b,c,7-c,7-b,7-a) for a,b,c in dice_rotations()]
 shapes={((0,0,0),)};scores={}
 for n in range(2,7):
  new=set()
  for s in shapes:
   for p in s:
    for v in nbr(p):
     if v in s:continue
     t=s+(v,);mins=list(map(min,zip(*t)))
     new.add(tuple(sorted(tuple(x-y for x,y in zip(w,mins)) for w in t)))
  shapes=new;scores[n]=set()
  for s in shapes:
   low=high=contacts=0
   for p in s:
    indices=[i for i,v in enumerate(nbr(p)) if v in s]
    vals=[sum(o[i] for i in indices) for o in orient]
    low+=min(vals);high+=max(vals);contacts+=len(indices)
   scores[n].add((low,high,contacts))
 return scores

@lru_cache(None)
def drinks(m,k,money,empty=0):
 choices=[0]
 if money>=2:choices.append(1+drinks(m,k,money-2,empty+1))
 if empty>=m:choices.append(drinks(m,k,money+1,empty-m))
 if empty>=k:choices.append(1+drinks(m,k,money,empty-k+1))
 return max(choices)

@lru_cache(None)
def outcomes(n):
 graph=list(combinations(range(n),2));d=defaultdict(set)
 for mask in range(1<<len(graph)):
  degree=[0]*n
  for i,(u,v) in enumerate(graph):
   if mask>>i&1:degree[u]+=1;degree[v]+=1
  d[tuple(sorted(degree[:-1]))].add(degree[-1])
 return d

def verify_sixth(c,j,l,p,a,s,f,o):
 assert len(s)>=2 and o and any(o) and len(o)<=len(s)
 g=tree(f);ink=tree(''.join(o));t=list(filter(None,texts(g)))
 P=num(p);A=num(a);T=num(' '.join(t));S=' '.join(s)
 assert 'undefined' not in S and 'NaN' not in f
 if c==7 and j==5:
  vals=iter(A);given={(e.get('x'),str(int(e.get('y'))-5)):int(e.text) for e in g.iter('text')}
  z=[given[(e.get('cx'),e.get('cy'))] if (e.get('cx'),e.get('cy')) in given else next(vals) for e in g.iter('circle')]
  assert len(z)==len(set(z))==9 and len({sum(z[i] for i in ids) for ids in [(0,4,8),(2,4,6),*(range(i,i+3) for i in (0,3,6)),*(range(i,9,3) for i in range(3))]})==1
  assert all(str(x) in texts(ink) for x in A)
 elif c==7:
  opts=[(a+b,[a,b,c,d,e]) for a,b,c,d,e in permutations(P[:5]) if b<d and a+b==b+c+d==d+e]
  assert max(opts)[1]==A and sum(q[0]==max(opts)[0] for q in opts)==1
 elif c==9 and j==3:
  top,front=T[-2:];flip=l==3
  right,=[z for x,y,z in dice_rotations() if x==top and y==(7-front if flip else front)]
  assert A==[7-right if flip else right] and int(texts(ink)[-1])==A[0]
 elif c==9 and j==11:
  lo,hi,n,k=P;assert lo+hi==k and hi-lo==5 and n==[3,5,6][l-1]
  out=[sum(range(lo,hi+1))*n-score-(lo-1)*b for low,high,b in dice_shapes()[n] for score in [low,high]]
  assert A==[min(out),max(out)]
  assert len(list(ink.iter('polygon')))==6*n
 elif c==9:
  lo,hi,k=P[:3];u,v=T
  possible={x*y for x,y,z in permutations(range(lo,hi+1),3) if k not in [x+y,x+z,y+z] and x+y+z==u and x+y+k-z==v}
  assert possible==set(A)
 elif c==11 and j==5:
  circles=list(g.iter('circle'));rad=float(circles[0].get('r'))
  v=[tuple(map(float,i.split(','))) for i in g.find('.//polygon').get('points').split()]
  perimeter=sum(math.dist(x,y) for x,y in zip(v,v[1:]+v[:1]))
  assert A==[round(perimeter/(2*rad))*P[0]*(2 if l==3 else 1)]
 elif c==11 and j==8:
  assert A[0]*3*(4 if l==3 else 1)==P[0]*(1 if l==1 else 2) and len(lines(ink))==3
 elif c==11 and j==9:
  a0,b0=T;q=A[0]/(2 if l==3 else 1)
  assert a0+q+(2*(b0+q) if l>1 else 0)==P[0]
  rs=[float(e.get('r')) for e in g.iter('circle')]
  assert abs(rs[2]/rs[0]-q/b0)<1e-6
 elif c==11 and j==12:
  h=T[-1];w=P[0]//2-h if l==3 else T[0]
  assert w-A[0]+w-h==h and len(lines(ink))==3
 elif c==11:
  D,n=P;assert n==l+1
  points=[tuple(map(float,i.split(','))) for i in g.findall('.//polygon')[-1].get('points').split()]
  assert abs(math.dist(*points[:2])*4*D/156-A[0])<1e-6
 elif c==14 and j in (6,13):
  pans=[(texts(z[0]),texts(z[1])) for scale in g.findall('g') for z in [scale.findall('g')]]
  labels=a.split(', ');assert len(labels)==len(set(labels))==(4 if j==6 else 3)
  def check(values):
   weight=dict(zip(labels,values))
   for i,(u,v) in enumerate(pans):
    diff=sum(map(weight.get,u))-sum(map(weight.get,v))
    if not (diff>0 if j==13 and i==0 else diff==0):return False
   return True
  # Enumerate scaled integer models after substituting the equalities.
  if j==6:
   w=[len(pans[0][1])*len(pans[1][0]),len(pans[1][0])]
   models=[(w[0]+w[1]+1,w[0]+1,*w)]
  else:models=[(u+v,u,v) for u,v in product(range(1,9),repeat=2)]
  assert any(map(check,models))
  assert all(x==tuple(sorted(x,reverse=True)) for x in models if check(x))
 elif c==14 and j==12:
  n,b,k,v,z=P;assert n*A[0]==b*z*(k*A[0]-v)
 elif c==14:
  star,ball,box=A
  assert [ball+box,box+star,star+ball]==[len(list(scale.iter('rect')))*P[0] for scale in g.findall('g')]
 elif c==15 and j==7:
  n,m,k,tot=P;assert n==m and tot%k==0 and A==[tot//k,tot//k,n+m-tot//k]
 elif c==15:
  price,m,v,k,budget=P;assert price==2*v and A==[drinks(m,k,budget//v)]
 elif c==19 and j==4:
  assert A==[len({sum(v) for n in range(1,P[0]+1) for v in combinations(T,n)})]
 elif c==19:
  assert len(T)==l+2 and sum(T)==P[-1]
  possible={abs(sum(x*y for x,y in zip(T[i:h],sign))) for i,h in combinations(range(len(T)+1),2) for sign in product([-1,1],repeat=h-i)}
  assert A==sorted(set(range(1,sum(T)+1))-possible)
 elif c==22:
  panes=g.findall('g');assert len(panes)==6
  missing,=[i for i,b in enumerate(panes) if texts(b)]
  if j==9:
   def row(b):return {i for i,d in enumerate(b.iter('circle')) if d.get('fill')!='white'}
   rows=[row(b) for b in panes];rows[missing]=row(ink)
   found=False
   for start,d in product(range(8),(-1,1)):
    x=start
    for i,actual in enumerate(rows):
     expected={(x+d*k)%8 for k in range(i+1)}
     if l>1 and i%2:expected=set(range(8))-expected
     if actual!=expected:break
     x=(x+d*(1 if l==1 else i+1)*(2 if l==3 else 1))%8
    else:found=True
   assert found
   assert a==', '.join('왼쪽_위 위_가운데 오른쪽_위 오른쪽_가운데 오른쪽_아래 아래_가운데 왼쪽_아래 왼쪽_가운데'.split()[i].replace('_',' ') for i in sorted(rows[missing]))+'에 색칠'
  else:
   pos=[]
   for i,b in enumerate(panes):
    points=b.find('polygon').get('points').split()
    z=ink if i==missing else b
    point=z.find('.//circle');ray=z.find('.//line')
    pos.append((points.index(ray.get('x2')+','+ray.get('y2')),points.index(point.get('cx')+','+point.get('cy'))))
   assert any(all((v[0]-u[0])%5==(-d*(2 if l==3 else 1))%5 and (v[1]-u[1])%5==(d*(i+1 if l>1 else 1))%5 for i,(u,v) in enumerate(zip(pos,pos[1:]))) for d in [-1,1])
   labels=['맨 위','오른쪽 위','오른쪽 아래','왼쪽 아래','왼쪽 위']
   assert a=='선은 '+labels[pos[missing][0]]+', ○는 '+labels[pos[missing][1]]
 elif c==23:
  k=len(T)//2;d=(T[1]-T[0])%10
  assert T[:k]==T[k:]==A[:k] and all((b-a)%10==d for a,b in zip(T,T[1:])) and A[k:k+3]==[10-d,d,10-d]
 elif c==24:
  count=0
  for h in range(1,40):
   if h%2:count+=max(1,8*(h-1))
   if count>P[0]:break
  assert A==[h]
 elif c==26:
  assert outcomes(P[0])[tuple(sorted(T))]==set(A)
  assert len(lines(ink))==(sum(T)+A[0])//2
 elif c==27:
  graph=defaultdict(set)
  for x,y,u,v in lines(g):
   if j==8:steps=1
   else:steps=round(math.hypot(x-u,y-v)/min(math.hypot(a-b,t-h) for a,t,b,h in lines(g)))
   def point(i):return (round(x+(u-x)*i/steps,5),round(y+(v-y)*i/steps,5))
   for i in range(steps):graph[point(i)].add(point(i+1));graph[point(i+1)].add(point(i))
  if j==8:start=min(graph);end=max(graph)
  else:
   assert all(len(v)%2==0 for v in graph.values())
   start=(0,0);end=(round(lines(g)[0][2]+max(x for x,y,u,v in lines(g) if y==0 and v>0 and x==u),5),round(lines(g)[0][3],5))
  dist={start:0};ways=Counter({start:1});q=deque([start])
  while q:
   u=q.popleft()
   for v in graph[u]:
    if v not in dist:dist[v]=dist[u]+1;q.append(v)
    if dist[v]==dist[u]+1:ways[v]+=ways[u]
  if j==8:assert A==[ways[end]] and int(texts(ink)[-1])==ways[end]
  else:assert A==[(sum(map(len,graph.values()))//2-2*dist[end])*P[0]]
 else:raise AssertionError((c,j))
