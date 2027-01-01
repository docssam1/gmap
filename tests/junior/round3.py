from itertools import permutations,combinations
from functools import lru_cache
from xml.etree import ElementTree as ET
import re,math
def nums(s):return list(map(int,re.findall('[0-9]+',s)))
def verify_third(c,j,l,p,a,s,f,o):
 g=ET.fromstring('<svg>'+f+'</svg>')
 key=ET.fromstring('<svg>'+''.join(o)+'</svg>')
 if c==4:letters(j,p,a,s)
 elif c==10:mirrors(j,p,a,g,s)
 elif c==8:tiles(j,p,a,g,key)
 elif c==28:logic(j,p,a,g,key)
 else:raise ValueError(c)

@lru_cache(None)
def equation_solutions(groups,n,lower,allowed):
 # Each expression is a flat sum of products of words, with literal digits.
 sols=[]
 def term(words,ds):
  total=0
  for part in words:
   z=1
   for word in part:
    val=0
    for k in word:val=10*val+(ds[k]if k>=0 else -k-1)
    z*=val
   total+=z
  return total
 # Assign letters in order of appearance and reject when a whole equation can be checked.
 def visit(ds):
  for size,left,right in groups:
   if size==len(ds) and term(left,ds)!=term(right,ds):return
  if len(ds)==n:sols.append(ds);return
  for x in allowed:
   if x not in ds and (x or len(ds)not in lower):visit(ds+(x,))
 visit(())
 return sols

def letters(j,p,a,s):
 statement,line=p.splitlines()
 expr=re.split(r' (?:\(|[A-G○◇△□☆]=\d입니다)',line)[0].split(', ')
 symbols=list(dict.fromkeys(re.findall('[A-G○◇△□☆]',line)))
 eq=[];first=set()
 def parse(side):
  terms=[]
  for word in side.split('+'):
   prod=[]
   for w in word.strip().split('×'):
    w=w.strip()
    if len(w)>1:first.add(symbols.index(w[0]))
    prod.append(tuple(symbols.index(x) if x in symbols else -1-int(x)for x in w))
   terms.append(tuple(prod))
  return tuple(terms)
 for row in expr:
  left,right=row.split('=')
  eq.append((1+max(symbols.index(x)for x in row if x in symbols),parse(left),parse(right)))
 allowed=tuple(nums(statement)) if j==2 else tuple(range(int('1부터'in p),10))
 sols=equation_solutions(tuple(eq),len(symbols),tuple(sorted(first)),allowed)
 assert len(sols)==(2 if j==1 else 1),sols
 values=[dict(zip(symbols,t))for t in sols]
 if '='in a:
  assert all(t in values for t in [dict((x,int(y))for x,y in re.findall('([A-G○◇△□☆])=([0-9])',r))for r in a.split(' 또는 ')])
  assert len(set(a.split(' 또는 ')))==len(values)
 else:
  wanted=re.search(r'([A-G○◇△□☆+]+)의 값',statement)[1]
  assert int(a)==sum(values[0][x]for x in wanted.split('+'))
 if '홀수입니다'in p or '짝수입니다'in p:
  x=statement.split('단, ')[1][0];assert all(t[x]%2==('홀수'in statement)for t in values)
 if j in (0,1,5,8,11,12,13):
  for sol,step in zip(sorted(values,key=lambda q:tuple(q.values())),sorted(s[2:2+len(values)])):
   assert any(step.endswith(line.translate(str.maketrans({x:str(y) for x,y in z.items()})))for z in values)

def mirrors(j,p,a,g,s):
 txt=[t.text for t in g.iter('text')];n=nums(p);v=nums(a)
 def reflect(x):return ''.join(dict(zip('01258','01528'))[z] for z in x[::-1])
 def time(t):return [(t//60)%12 or 12,t%60]
 if j==0:
  assert all('scale(-1 1)' in x.get('transform')for x in g.findall('g'))
  assert v==[max(map(int,txt))+min(map(int,txt))]
 if j==1:assert a==', '.join(t for t in txt if t in 'AHIMOTUVWXY')
 if j in (3,10,11):
  codes=['012345','1','01643','01236','1256','05623','056234','012','0123456','012356']
  seg=['M0 0H16','M16 0V15','M16 15V30','M0 30H16','M0 15V30','M0 0V15','M0 15H16']
  shapes=[''.join(seg[int(i)]for i in q)for q in codes];shapes[1]='M8 0V30'
  ds=[shapes.index(t.get('d').replace('M16 30H0','M0 30H16'))for t in g.iter('path')]
  assert len(set(ds))==len(ds)
  if j!=11:assert ds==list(range(10))
 if j==3:assert v==[sum(set(str(t))<=set('01258')for t in range(n[0],n[1]+1))]
 if j==4:
  ds=[0 if len(t.findall('ellipse'))==1 else 1 if t.find('path')is not None else 8 if len(t.findall('ellipse'))==2 else int(t.find('text').text) for t in g.findall('g')]
  assert len(set(ds))==len(ds) and v==[sum({x,y}=={1,8}for x,y in permutations(ds,2))]
 if j==11:assert v==[sum({x,y}<=set([1,2,5,8])for x,y in permutations(ds,2))]
 if j in (5,6):
  diff=n[0]*60+n[1]
  assert v==[z for t in range(720) if min(2*t%720,(-2*t)%720)==diff for z in time(t)]
 if j==7:
  letters=p.splitlines()[1].split(' · ')
  def intact(x):
   h=ord(x)-44032
   return h//588 in (6,11) and h%28 in (16,21) and h//28%21 in (8,13,18)
  assert v==[sum(map(intact,letters))]
 if j==8:
  xs=[int(t.get('cx'))for t in g.iter('circle')]
  assert v==[sum(1 if x==210 else 2*int((x<210)==(txt[0]=='→'))for x in xs)]
 if j==10:
  t,m=int(reflect('%02d%02d'%(n[1],n[2]))[:2]),int(reflect('%02d%02d'%(n[1],n[2]))[2:])
  assert t<24 and m<60
  h,b=divmod(60*t+m+n[-1],60);r=reflect('%02d%02d'%(h%24,b))
  assert [int(r[:2]),int(r[2:])]==v and v[0]<24 and v[1]<60
 if j==12:assert v==[n[1]+n[3]-n[4]]
 if j==13:
  cs,vs=p.splitlines()[-1].split('/')
  assert v==[sum(1 for x in cs for y in vs for z in cs+'_' if x in 'ㅁㅂㅇ' and y in 'ㅗㅜㅡ' and z in 'ㅁㅂㅇ_')]
 if j==14:
  options=[]
  for digits in permutations('01689',n[0]):
   if '0'in(digits[0],digits[-1]):continue
   x=''.join(digits);y=x[::-1].translate(str.maketrans('69','96'))
   if int(y)-int(x)==n[2]:options.append(int(x))
  assert sorted(options)==sorted(v),(options,v)
 if j in (12,15):
  hands=[e for e in g.iter('path') if e.get('stroke-width')]
  clocks=[]
  for hr,mn in zip(hands[::2],hands[1::2]):
   def angle(el):
    x,y,u,w=map(float,re.findall(r'-?\d+(?:\.\d+)?',el.get('d')))
    return math.atan2(u-x,y-w)/(2*math.pi)%1
   t=round(angle(hr)*720)
   assert round(angle(mn)*60)%60==t%60
   clocks+=time(t)
  if j==15:assert v==clocks+[12]and v[0]*60+v[1]+v[2]*60+v[3]==720
  else:assert clocks==n[2:4]
 if j==16:assert v==[x for t in range(720)if (t+n[0]*60+n[1])%720==(-t)%720 for x in time(t)]

def logic(j,p,a,g,key):
 n=nums(p);v=nums(a)
 if j==5:
  assert v==[(n[0]+1)//2-n[1]]
 elif j==3:
  h=n[:-2]
  pair=re.findall(r'(\w+)의 키는 (\w+)보다 (\d+)cm',p)
  name,lo,hi=re.search(r'(\w+)의 키는 (\w+)보다 크고 (\w+)보다 작습니다',p).groups()
  wanted=re.search(r'(\w+), (\w+)의 키를',p).groups()
  names=p.split('의 키는')[0].split(', ')
  sols=set()
  for order in permutations(h):
   d=dict(zip(names,order))
   if d[lo]<d[name]<d[hi]and all(d[x]-d[y]==int(t) for x,y,t in pair):sols.add(tuple(d[x]for x in wanted))
  assert sols=={tuple(v)}
 elif j in (9,12):
  cells=[(float(r.get('x')),float(r.get('y')))for r in g.iter('rect')]
  def pos(t):return cells.index((float(t.get('x'))-24.5,float(t.get('y'))-31))
  fixed={pos(t):int(t.text)for t in g.iter('text')}
  values={pos(t):int(t.text)for t in key.iter('text')}
  assert [({**fixed,**values})[i] for i in range(len(cells))]==v
  edges=[(i,k)for i,k in combinations(range(len(cells)),2) if (max if j==12 else sum)(abs(x-y)for x,y in zip(cells[i],cells[k]))==49]
  sols=[q for q in permutations(range(n[0],n[1]+1))if all(q[i]==x for i,x in fixed.items())and all(abs(q[i]-q[k])!=1 for i,k in edges)]
  assert sols==[tuple(v)]
 elif j in (6,7,8,13):
  facts=p.splitlines()[1].strip('.').split('. ')
  before=[]
  for fact in facts:
   words=fact.split()
   if j==6:
    x,y=words[0],words[2][:-1];reverse='못'in fact
   elif j==13:
    if '왼쪽 끝입니다'in fact:continue
    if '오른쪽 끝입니다'in fact:tail=words[0];continue
    if '바로'in fact:x,y=words[0],words[3];reverse=False
    else:x,y=words[0],words[2];reverse='왼쪽'in fact
   else:x,y=words[0],words[2];reverse='오른쪽'in fact or '뒤'in fact
   before.append((y,x)if reverse else(x,y))
  items=set(x for e in before for x in e)
  sols=[row for row in permutations(items)if all(row.index(x)<row.index(y)for x,y in before)]
  assert len(sols)==1
  row=sols[0]
  if j==6:assert a==row[n[0]-1]
  if j==7:assert a==row[-1]+', '+row[0]
  if j==8:
   who,side=re.search(r'(\w+) (앞|뒤)에 선',p).groups()
   assert v==[(row if side=='앞' else row[::-1]).index(who)]
  if j==13:
   row=row+(tail,);assert v==[abs(row.index('강아지')-row.index('고양이'))-1]
 else:
  if j==15:
   names=set(re.findall('[A-G]',p))
   youngest=re.search('([A-G])가 막내',p)[1]
   older=re.search('([A-G])에게는 동생',p)[1]
   neighbour=re.search('([A-G])의 자리는 막내',p)[1]
   edges=re.findall('([A-G])가 ([A-G])보다',p)
   sols=[r for r in permutations(names)if r[-1]==youngest and r[-2]==older and neighbour in [r[-2],r[0]]and all(r.index(x)<r.index(y)for x,y in edges)]
   assert len(sols)==1 and ', '.join(sols[0])==a
  else:
   names=p.split(' 모두')[0].split(', ');m=len(names)
   first=g.find('text[2]').text
   conditions=p.split('봅니다. ')[1].split('. ')[:-1]
   def applies(r,f):
    tokens=re.findall('|'.join(names),f)
    x,y,*rest=[r.index(t)for t in tokens]
    if '바로 왼쪽'in f:return (y-x)%m==1
    if '바로 오른쪽'in f:return (x-y)%m==1
    if '맞은편'in f:return abs(x-y)==m//2
    if '양옆'in f:return {(y-x)%m,(rest[0]-x)%m}=={1,m-1}
    if '이웃하지'in f:return all((t-u)%m not in [1,m-1] for t,u in [(x,y)]+([rest]if rest else []))
    return (x-y)%m in [1,m-1]
   sols=[r for r in permutations(names)if r[0]==first and all(applies(r,f)for f in conditions)]
   assert len(sols)==1,(p,sols)
   r=sols[0];who=p.split('. ')[-1].split('의 ')[0];i=r.index(who)
   assert a==(', '.join([r[i-1],r[(i+1)%m]])if j==14 else r[(i+1)%m]if '왼쪽'in p.split('. ')[-1] else r[i-1])
  assert [e.text for e in key.findall('text')]==list(sols[0][int(j!=15):])

def tiles(j,p,a,g,key):
 # Use the rendered outside edges only. Canonicalize independently of scale, translation and orientation.
 def signature(t):
  pts=[complex(*map(float,pair.split(',')))for pair in re.findall(r'-?[\d.]+,-?[\d.]+',t.get('d'))]
  edges=list(zip(pts[::2],pts[1::2]))
  assert len(edges)>=3
  vals=[]
  for x,y in edges:
   for u,z in [(x,y),(y,x)]:
    for flip in [-1,1]:
     def project(t):
      a=(t-u)/(z-u);return (round(a.real,2),round(flip*a.imag,2))
     vals.append(tuple(sorted(tuple(sorted([project(x),project(y)]))for x,y in edges)))
  return min(vals)
 prompt=g.find('g[2]')
 example=prompt.findall('g')
 answers=key.findall('g')
 assert len(answers)==nums(a)[0]
 assert len(example)+len(answers)==[5,3,12,13,4,3,9,5,11,8,10,7][j]
 assert len(set(signature(t.find('path'))for t in example+answers))==len(example)+len(answers)
 n=[4,4,5,4,5,3,3,2,5,4,3,4][j]
 for t in answers:
  assert len(t.findall('polygon'))==n
  if j==8:assert t.find('path').get('d').count('M')==12
