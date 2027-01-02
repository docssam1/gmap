# node tests/junior.mjs --samples | python3 tests/junior/verify.py
# Verify arithmetic, structural constraints and diagrams. Some tasks have non-unique answers.
def calculate(s):
 import re,math
 return sum(math.prod(map(int,term.split('×')))for term in s.replace('−','+-').split('+'))
import re,json,math,itertools,collections,xml.etree.ElementTree as ET
N=lambda s:list(map(int,re.findall('[0-9]+',s)))
def projection(f,p,j,out):
 groups=f.split('</text>')[:3]
 def decode(g):
  block=ET.fromstring('<svg>'+g.split('<text')[0]+'</svg>')
  rs=list(block.iter('rect'))
  w=len(set(r.get('x')for r in rs))
  vals=[int(r.get('fill')!='white') for r in rs]
  return [vals[k:k+w] for k in range(0,len(vals),w)]
 mask,fr,side=map(decode,groups)
 front=list(map(sum,zip(*fr)));back=list(map(sum,zip(*side)))[::-1]
 big=sum(min(front[x],back[y]) for y,row in enumerate(mask)for x,ok in enumerate(row) if ok)
 k=len(mask)
 # minimum cost cover of all required row/column peaks
 cost={0:sum(map(sum,mask))};goal=0
 for y,row in enumerate(mask):
  for x,ok in enumerate(row):
   if not ok:continue
   h=min(front[x],back[y])
   bit=(1<<x if h==front[x] else 0)|(1<<(y+k) if h==back[y] else 0)
   goal|=bit
   for b,v in list(cost.items()):cost[b|bit]=min(cost.get(b|bit,999),v+h-1)
 assert goal==2**(2*k)-1
 low=cost[goal]
 return {1:[low],2:[big,low],7:[max(k,max(front))**3-low],9:[low],12:[low,big]}[j]
def check(c,j,l,p,a,steps,f,ink):
 data=N(p);out=N(a)
 text=ET.fromstring('<svg>'+f+'</svg>')
 cards=[int(t.text)for t in text.iter('text') if t.text and t.text.isdigit()]
 if c==1:
  if j in (1,5,6,9,10,11,13,16):
   n=data[0];options=[]
   for x in range(1,n):
    s=x
    for y in range(x+1,n+1):
     s+=y
     if s==n:options.append(list(range(x,y+1)))
     if s>=n:break
   if j==16:return [options[0][-1],options[0][0]]
   return sum([v for v in options[::-1] if len(v) in data[1:]or j in (11,13)],[])
  if j==7:return [sum(range(data[0],data[-1]+1,2))]
  if j==0:return [sum(range(data[0],data[0]+data[-1]))]
  k,v=data
  if j==15:
   seq=list(range(out[0],out[0]+k));assert abs(sum(seq[::2])-sum(seq[1::2]))==v;return out
  step=2 if j==4 else 1
  vals=next(seq for x in range(1,200)if sum(seq:=list(range(x,x+step*k,step)))==v)
  return {2:[vals[0],vals[-1]],3:[vals[-1]],4:[vals[0]],8:[vals[-2]]}[j]
 if c==2:
  k=data[0]
  vals=sorted(set(int(''.join(map(str,row)))for row in (itertools.product(cards,repeat=k)if '여러 번' in p else itertools.permutations(cards,k))if row[0]))
  if j in (12,15):return [sum(vals)]
  if j in (5,6,9):return [sum(data[1]<v<data[2] for v in vals)]
  if j==2:return [sum(v<data[1] for v in vals)]
  if j in (10,13):return [len(vals)]
  if j==16:return [sum(list(str(v))==sorted(str(v),reverse=True)for v in vals)]
  if j==8:return [vals[data[1]-1]]
  if j==14:return [len(vals)-vals.index(data[1])]
  r=data[1] if len(data)>1 else 1
  x,y=vals[-r],vals[r-1]
  return [x+y] if j in (4,7)else [x-y]if j==11 else [x,y]
 if c==3:
  for st in steps:
   if '='in st:
    s=re.search('([0-9+×−]+)=([0-9]+)',st)
    assert s and calculate(s[1])==int(s[2])
  return out
 if c==5 and j in (0,4,5,8,10,11,13):
  mat=re.findall('[0-9□]+',p.split('\n')[0]);x,y,z=[N(steps[1])[i]for i in range(3)]
  assert (x*y if '×'in p else x/y if '÷'in p else x+y)==z
  assert all(re.fullmatch(w.replace('□','.'),str(q))for w,q in zip(mat,[x,y,z]))
  return [sum(int(str(q)[w.index('□')])for w,q in zip(mat,[x,y,z]))]if j==8 else [x,y,z]
 if c==6:
  if j==10:return [sum(i for i in range(1,data[1]+1)if str(data[2]) in str(i))]
  if j==11:return [next(i for i in range(1,1001)if sum(map(lambda x:len(str(x)),range(1,i+1)))==data[-1])]
  if j==14:return [int(''.join(map(str,range(1,1200)))[data[-1]-1])]
  start,end=data[:2];s=''.join(map(str,range(start,end+1)))
  if j in [0,4,8]:return [len(s)]
  if j==1:return [end-start+1,len(s)]
  if j==3:return [len(s)+end-start]
  if j in (12,16):return [sum(map(int,s))]
  if j==15:return [sum(int(''.join(d if d==str(data[2])else '0'for d in str(i)))for i in range(start,end+1))]
  return [s.count(str(data[2]))]
 if c==7 and j in (0,1,4,7,15,11):
  it=iter(out);v=[int(x.text)if x.text else next(it)for x in text.iter('text')]
  k=math.isqrt(len(v));rows=[v[i:i+k]for i in range(0,k*k,k)]
  assert len(set(map(sum,rows+list(zip(*rows))+[v[::k+1],v[k-1:-1:k-1]])))==1
  return out
 if c==9:
  if j==0:return [sum(7-x for x in cards)]
  if j==7:return [7*data[0]-data[-1]]
  q=data[-1]
  for _ in range(data[1]-1):q=data[2]-(7-q);assert 1<=q<=6
  return [7-q]
 if c==10:
  h,m,H,M=data[:4];t=((-H*60-M)-(1 if j==9 else -1)*(h*60+m))%720
  return list(divmod(t,60))
 if c==13 and j in (0,1,2,3,4,5,8):
  if j<2:cnt,w=data;lo,hi=2,4-j
  if j==2:lo,hi,cnt,w=data
  if j==3:cnt,w,lo,hi=data
  if j in (4,5):base,cnt,hi,lo,w=data;w-=base;lo=-lo
  if j==8:hi,lo,cnt,w=data;lo=-lo
  x,=[x for x in range(cnt+1)if x*lo+(cnt-x)*hi==w]
  return [x,cnt-x]if j in (0,1,3)else [x]if j in (2,8)else [cnt-x]
 if c==15 and j in (2,6):
  rate,n=data;z=n
  while z>=rate:z-=rate-1;n+=1
  return [n]
 if c==16:
  if j in (1,2,7,9,12):return projection(f,p,j,out)
  if j in (3,6):
   a,b,h=data;counts=collections.Counter(sum(v in (0,m-1)for v,m in zip(pt,data))for pt in itertools.product(range(a),range(b),range(h)))
   return [counts[2]]if j==6 else [counts[v]for v in (3,2,1,0)]
  if j==8:return [sum(2*i+1 for i in range(data[-1]+1))]
  if j==5:
   n=math.isqrt(len(cards));return [max(cards[i::n])for i in range(n)]+[max(cards[i:i+n])for i in range((n-1)*n,-1,-n)]
  # Recover the column coordinates and heights from the visible top faces in the actual SVG.
  tops=[]
  for poly in text.iter('polygon'):
   ps=[list(map(float,z.split(',')))for z in poly.get('points').split()]
   if abs(ps[1][1]-ps[0][1])<.0001 and ps[2][1]>ps[1][1]:
    tops.append(ps[0]);t=ps[1][0]-ps[0][0]
  n=3+l-1 if j!=11 else sum(abs(tops[0][1]-y)<.0001 for x,y in tops)
  depth=len(tops)//n
  h=round(147/t-.42*depth)
  a=[[round((82-tops[y*n+x][1])/t+.42*(y-depth/2)+h/2) for x in range(n)]for y in range(depth)]
  assert min(map(min,a))>=1
  cubes={(x,y,z)for y,row in enumerate(a)for x,w in enumerate(row)for z in range(w)}
  if j==11:return [sum(sum(pt)%2==v for pt in cubes)for v in (0,1)]
  if j==4:return [max(n,h)**3-len(cubes)]
  adj=collections.Counter(sum((x+dx,y+dy,z+dz)not in cubes for dx,dy,dz in [(1,0,0),(0,1,0),(0,0,1),(-1,0,0),(0,-1,0),(0,0,-1)]) for x,y,z in cubes)
  if j==13:return [adj[3],adj[2]]
  return [sum((x+1,y,z)in cubes and (x,y+1,z)in cubes and (x,y,z+1)in cubes for x,y,z in cubes)]
 if c==18:return [data[1]*2**data[0]if j==3 else sum(x*2**(i+1) for i,x in enumerate(data[1:]))]
 if c==20 and j in (4,5,11):
  path=[N(row)for row in steps[1].split(' → ')];cap=data[:-1]
  for q,v in zip(path,path[1:]):
   assert all(x<=y for x,y in zip(v,cap))
   change=[i for i in range(len(q))if q[i]!=v[i]]
   assert (len(change)==1 and j!=11 or len(change)==2 and sum(q)==sum(v)) and any(v[i]in [0,cap[i]] for i in change)
  return [len(path)-1] if j==11 else path[-1]
 if c==27:
  paths=list(text.iter('path'));w=sum(N(v.get('d').split('L')[0])[0]==N(v.get('d').split('L')[1])[0]for v in paths)-1;h=len(paths)-w-2
  C=lambda w,h:math.comb(w+h,w)
  if j in (1,2):
   pt=next(text.iter('circle'));u=sum(float(x.get('d')[1:].split(' ')[0])<float(pt.get('cx'))for x in paths[:w+1]);v=sum(float(x.get('d').split(' ')[1].split('L')[0])<float(pt.get('cy'))for x in paths[w+1:])
   via=C(u,v)*C(w-u,h-v)
   return [via if j==1 else C(w,h)-via]
  return [C(w,h)]
def other(c,j,l,p,a,steps,f,ink):
 D=N(p);out=N(a)
 text=ET.fromstring('<svg>'+f+'</svg>')
 if c==4:
  if j==4:
   d=p.count('□')-1;z,=[i for i in range(D[0]+1,D[1]) if i%d==0];return [3*z+z//d]
  x,y,z=[int(q.text)for q in text.iter('text')if q.text.isdigit()][:3];u=x//3;v=(y-u)//2;w=z-2*v
  return [2*u+v,u+2*v,u+v+w]if j==3 else [u+v+w]if j==9 else [x+y+z]
 if c==5:
  if j in (14,15):
   num=D[0];pairs=[(x,y)for x in range(10,100)for y in range(x,100)if x*y==num and(j==15 or x%10 and y%10)]
   if j==15:return [max(sum(map(int,str(x)+str(y)))for x,y in pairs)]
   x,y=pairs[0];return [int(str(x)[::-1])*int(str(y)[::-1])]
  lens=list(map(len,re.findall('□+',p.split('=')[0])));T=D[0]
  # digit DP, maximum possible sum by addends
  carry={0:0}
  for i in range(max(lens)):
   nextmap={}
   for k,score in carry.items():
    for s in range(sum(size>1 and size==i+1 for size in lens),9*sum(size>i for size in lens)+1):
     if (s+k)%10==T%10:nextmap[(s+k)//10]=max(nextmap.get((s+k)//10,0),score+s)
   carry=nextmap;T//=10
  return [carry[T]]
 if c==7:
  if j==13:return [sum(range(D[0],D[1]+1))//3+D[0]+1,sum(range(D[0],D[1]+1))//3+D[1]-1]
  vals=[q.text for q in text.iter('text')]
  if j==3:return [sum(int(q)for q in vals if q)*2]
  if j==10:return [D[-1]//3-4]
  if j in (2,6,12):
   k=3 if j==12 else 4;rows=[vals[i:i+k]for i in range(0,k*k,k)]
   s=sum(map(int,rows[-1]))
   return [sum(s-sum(int(q)for q in row if q and q.isdigit())for row in rows if 'A'in row or 'B'in row)]
 if c==11:
  if j==0:return [D[0]*4]
  if j==1:return [D[0]*(D[1]+3)]
  if j==2:return [D[-1]*4//7]
  if j==3:return [D[-1]*D[0]//(D[0]+1)]
  if j==4:return [D[0]//4]
  if j==6:return [D[0]*2]
  if j==10:return [D[1]//D[0]-3]
  if j==13:return [14*D[0]]
  if j==14:return [(D[0]+D[1]*(D[2]-1))//2]
 if c==12:
  if j==0:return [2*(D[0]//D[1]+1)]
  if j in (1,9):return [D[0]//D[1]*D[2]*D[3]]
  if j==2:return [D[1]*(D[2]-1)//(D[0]-1)]
  if j==3:return [D[0]*(D[1]-1)+D[2]*(D[1]-2)]
  if j==6:
   x,g,y,z,b=D;t=y//(x//g-1);return [t*(z//g-1)+b*(z//g-2)]
  if j==7:return [D[2]*(D[4]-1)//(D[1]-1)+(D[4]-2)*D[5]]
  if j==8:return [2*(D[2]//D[0]+1),2*(D[2]//2-D[2]//D[0])]
  if j==13:return [D[0]//(1+(D[3]+D[2])//(D[1]+D[2]))]
  if j==14:return [D[2]*D[0]*D[1]]
 if c==13:
  if j in (6,7):return [D[0]*D[1]*D[2]]
  if j==9:
   r,x,y,s=D[1:-1];return [next(i+1 for i in range(31)if (x*i+y*(30-i))*r==s)]
  if j==10:
   _,q,t,k,x=D;u=x//(q//2*t+k);return [u*q//2,u]
  if j==11:
   n,r,s=D[3:];return [next(i for i in range(n+1)if i*5+2*(n-r-i)+r==s)]
  if j==12:
   n,x,y=D[3],D[4],D[-1];a=(y-x)//90;d=(x-10*a-50*(n-a))//50
   return [10,a,50,n-a-d,100,d]
  if j==13:return [D[0]*2-D[1]//2,D[0]-D[1]//2]
  if j==14:return [D[3]-2*((D[4]-2*D[3])//11)]
  if j==15:return [(2*D[1]-D[0])//6,(2*D[0]-D[1])//6]
  if j==16:
   r=D[0];k=(r*D[3]-D[2])//(r*r-1);return [k,D[2]-k]
  if j==17:
   x,y,r,t,z=D;return [next(i for i in range(z+1)if x+r*(z-2*i)==y+r*(2*i-z))]
 if c==14:
  if j in (0,2,3):return [math.prod(D)]
  if j==1:return [D[1]*D[3]]
  if j==4 or j==5:
   x,y,r,s,t=D;v=t//(r*y+s*x);return [v*y]+([v*x] if j==4 else [])
  if j==7:return [(D[1]//D[0]-D[3]//D[2])*D[4]]
  if j==8:
   n,r,t,w=D;return [next(i for i in range(w,100)if r*(i-w)+t*i==n)]
  if j==9:
   m,n,t,q,r,v=D;return [(t*r-n*v)//(m*r-n*q)]
  if j==10:return [sum(D)+2]
  if j==11:return [D[0]*D[1]*D[2]-D[3]]
  if j==15:return [D[1]+D[0]*D[2]-D[-1]]
 if c==15:
  if j==0:
   d,x,y=D;q=0;day=1
   while q+x<d:q+=x-y;day+=1
   return [day]
  if j==1:return [1,D[0]**(D[1]-D[2])]
  if j==3:return [D[1]-round(math.log(D[2],D[0]))]
  if j==4:return [D[1]-round(math.log(D[2]/D[3],D[0]))]
  if j==8:return [D[4]*D[2]//D[3]]
  if j==11:return [D[0]**(D[1]-D[2])]
  if j==12:return [D[1]*D[4]//D[3]]
 if c==17:
  if j==11:return [D[0]*3//8]
  cells=[v.get('fill')!='white'for v in text.iter('rect')];k=len(cells)//2
  return [sum(cells[:k]),k,sum(cells[k:]),k]
 if c==19:
  if j in (2,7):
   b=3 if j==7 else 2
   return [next(i for i in range(20)if (b**i-1)//(b-1)>=D[-1])]
  if j in (3,5):return [x for x in D[:-1]if bool(x&D[-1])==(j==3)]
  if j==8:
   x,y=a.split('/');assert sum(N(y))-sum(N(x))==D[-1];return out
  if j==10:
   def options(w,start):return len({sum(x*y for x,y in zip(q,w))for q in itertools.product(range(start,2),repeat=len(w))if sum(x*y for x,y in zip(q,w))>0})
   return [options(D[:3],0),options(D[:3],-1),options(D[:4],-1)]
 if c==20:
  if j in (2,8):return [2*D[1]*D[2]//D[0]]
  if j==10:return [sum(D)//3]
  if j==13:
   w=out[:]
   for i in range(3):w[i]-=sum(w)-w[i];w=[x if k==i else 2*x for k,x in enumerate(w)]
   assert w==[D[-1]]*3;return out
 if c==22 or c==25 and j==10:
  if j in (0,1):
   z=p.split('\n')[1].split()[:-1];idx=D[0]-1
   shapes=['○●','□■','△▲','◇◆','☆★']
   rel=[next(i for i,s in enumerate(shapes)if q in s)for q in z]
   k=rel.index(rel[0],1);l0=3 if j==1 else 2
   assert a==shapes[rel[idx%k]][shapes[rel[idx%l0]].index(z[idx%l0])];return out
  if j==13:
   assert int(a.replace('□','0').replace('■','1'),2)==D[-1];return out
  if j==10 and c==22:
   assert int(''.join(map(str,out)),3)==D[-1];return out
  v=D[:(len(D)-1)//2];return [sum((v*D[-1])[:D[-1]])]
 if c==23:
  if j in (1,9):return [D[0]+(D[1]-D[0])*(D[-1]-1)]
  if j==5:return [next(i+1 for i in range(400)if D[0]+(D[1]-D[0])*i>D[-1])]
  if j==7:return [math.comb(D[-2]-1,D[-1]-1)]
  if j==8:return [int(math.sqrt(D[-1]*2))+1,D[-1]+1]
  if j==10:return [2*D[-1]-1]
  if j==13:return [sum(range(D[-1]+D[-2]-1))+D[-2]]
 if c==24:
  if j==0:assert a==p.split('\n')[1].split()[(D[0]-1)%4];return out
  if j in (1,2):
   x=sum((-1)**i*(i+1 if j==1 else 2*i+1)for i in range(D[-1]));assert ('흰'in a)==((x>0)==(j==2));return [abs(x)]
  if j==3:return [D[0]*D[1]**D[2]]
  if j==4:return [sum(D[0]**i for i in range(D[1]))]
  if j==5:return [1+4*(D[-1]-1)]
  if j==8:return [sum(range(2,D[-1]*2+1,2))]
  if j==9:return [sum(sum(range(i+1))for i in range(1,D[-1]+1))]
  if j==10:return [2*D[0]*(D[0]+1)]
  if j==11:return [4*D[0]+1]
 if c==25:
  if j==1:return [sum(int(x)%2 for x in str(D[0]*D[1]))]
  if j==2:return [D[0]*D[1]]
  if j in (5,6):return [sum(range(D[0],D[-1]+1,D[0]))]
  if j==7:return [sum(i*(1 if i%4 in (0,3)else -1)for i in range(1,D[0]+1))]
  if j==11:return [D[0]-sum(D[1:])]
  if j==13:return [math.isqrt(sum(i**3 for i in range(1,D[-1]+1)))]
 if c==26:
  n=D[0];pairs=lambda x:x*(x-1)//2
  if j==0:return [n-1,pairs(n)]
  if j in (1,8):return [pairs(n),n-1]
  if j==2:return [pairs(n*2)-n]
  if j in (3,5):return [pairs(n)]
  if j==6:return [pairs(n)-n]
  if j in (7,10):return ([sum(D[1:])//2] if j==10 else [])+[pairs(n)-sum(D[1:])//2]
  if j==9:return [n-D[1]+pairs(D[1])]
  if j==11:return [n*(n+1)]
  if j==12:return [pairs(n)-pairs(D[1])+1]
 if c==28:
  if j==0:
   pairs=re.findall('([A-G])가 ([A-G])보다',p);s=set(sum((list(z) for z in pairs),[]));v=dict(pairs);x=(s-set(v.values())).pop();assert a==v[v[x]];return out
  if j==2:return [sum(D)]
  if j==4:return [2*(D[2]-D[1])]
  return [(D[2]+D[1]//2-1)%D[1]+1]
 if c==29:
  coords=[q.get('points')for q in text.iter('polygon')][0].split()
  pairs=[s.get('d')[1:].split('L')for s in text.iter('path')]
  odd=[i for i,x in enumerate(coords)if sum(x in e for e in pairs)%2]
  if j==2:return [max(0,len(odd)//2-1)]
  if j in (1,3,6):assert (a=='가능')==(len(odd)==2 if j==3 else len(odd)<=2);return out
  assert len(odd)==4;return out
 if c==21:
  n=l+2
  cells=[q.get('fill')!='white' for q in text.iter('rect')]
  grids=[cells[i:i+n*n]for i in range(0,len(cells),n*n)]
  if j==11:
   assert a==', '.join('S'if g==g[::-1]else 'S 아님'for g in grids);return out
  def rot(g):return list(itertools.chain.from_iterable(zip(*[g[i:i+n]for i in range(0,len(g),n)][::-1])))
  A,B,C,_=grids;assert rot(A)==B or A[::-1]==B
  ans=rot(C)if rot(A)==B else C[::-1];return [q for i,yes in enumerate(ans)if yes for q in (i//n+1,i%n+1)]
 if c==30:
  x,y,z=out
  assert (x+y if '+'in a else x-y)==z
  g=[set()for i in a]
  for path in text.iter('path'):
   x,y,u,v=N(path.get('d'));i=(x-(210-16*len(a)+7))//32
   if not a[i].isdigit():continue
   xx=x-(210-16*len(a)+7+32*i);yy=y-58
   if y==v:g[i].add({0:0,23:6,46:3}[yy])
   else:g[i].add((5 if yy<23 else 4)if xx==0 else(1 if yy<23 else 2))
  d=['012345','12','01643','01236','1256','05623','056234','012','0123456','012356']
  before=after=0
  for i,q in enumerate(a):
   if not q.isdigit():continue
   exp=set(map(int,d[int(q)]));before+=len(g[i]-exp);after+=len(exp-g[i])
  assert (before,after)==((0,1)if '더해'in p else (1,0)if '빼어'in p else(1,1));return out

errors={};miss=set()
count=0;bad=0
import sys
from next_verify import verify
from round4 import verify_fourth
fourth_count=0
from round6 import verify_sixth
sixth_count=0
from round5 import verify_fifth
fifth_count=0
from round3 import verify_third
third_count=0
new_count=0
for line in sys.stdin:
 row=json.loads(line)
 try:
  group=row.pop()
  if group==6:
   verify_sixth(*row);sixth_count+=1;continue
  if group==5:
   verify_fifth(*row);fifth_count+=1;continue
  if group==4:
   verify_fourth(*row);fourth_count+=1;continue
  if group==3:
   verify_third(*row);third_count+=1;continue
  if group:
   verify(*row);new_count+=1;continue
  got=check(*row)
  if got==None:got=other(*row)
  if got==None:miss.add(tuple(row[:2]))
  if got!=None:
   count+=1
   assert got==N(row[4]),got
 except Exception as e:
  if tuple(row[:2]) not in errors:print(row[:2],N(row[3]),row[4],repr(e));errors[tuple(row[:2])]=1
  bad+=1
print(count,new_count,third_count,fourth_count,fifth_count,sixth_count,bad,miss)

assert count==15060 and new_count==4920 and third_count==3120 and fourth_count==1980 and fifth_count==1260 and sixth_count==1500 and not bad and not miss
