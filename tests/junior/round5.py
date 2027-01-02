"""Read the rendered pieces, plans and answer drawings independently."""
import math,re,itertools
import xml.etree.ElementTree as ET
from collections import Counter
from functools import lru_cache
def tree(s):return ET.fromstring('<svg>'+s+'</svg>')
def num(s):return list(map(int,re.findall(r'\d+',s)))
def points(e):return [tuple(map(float,p.split(','))) for p in e.get('points').split()]
def lines(root):
 return [tuple(float(e.get(k)) for k in ('x1','y1','x2','y2')) for e in root.iter('line')]
def texts(root):return [e.text for e in root.iter('text')]
def segs(root):
 return Counter(tuple(sorted(((round(x,6),round(y,6)),(round(a,6),round(b,6))))) for x,y,a,b in lines(root))
def paper(j,p,a,s,f,o):
 if j in (2,6,8):
  panels=f.findall('g')
  steps=[segs(g) for g in o]
  if j==2:
   steps.reverse()
   star=[tuple(round(x,6) for x in v) for v in points(panels[-2].find('polygon'))]
   steps.append(Counter(tuple(sorted((v,star[i-1]))) for i,v in enumerate(star)))
   assert num(a)==[round(abs(star[1][1])*(len(lines(panels[-1]))+1)/40)]
  else:steps.insert(0,segs(panels[-1]))
  for i,(before,after) in enumerate(zip(steps,steps[1:])):
   x,y,X,Y=lines(panels[len(steps)-i-2])[0]
   def reflect(pt):
    u,v=pt
    t=((u-x)*(X-x)+(v-y)*(Y-y))/((X-x)**2+(Y-y)**2)
    return round(2*(x+t*(X-x))-u,6),round(2*(y+t*(Y-y))-v,6)
   expected=before.copy()
   for u,v in before:expected[tuple(sorted((reflect(u),reflect(v))))]+=1
   assert expected==after
  if j==6:
   m=len(steps[0])//2
   assert num(a)==[4]+([4*(m-1)] if m>1 else [])+[1]
   assert ('정사각형' in a)==any((0,-40) in edge for edge in steps[0])
  if j==8:
   rays=list(steps[-1])
   assert all((0,0) in e for e in rays) and num(a)==[len(rays)-4,4]
 elif j==4:
  assert texts(f)[num(p)[-1]-1 if '번째' in p else 0]==a
 elif j==10:
  n=len(points(f.find('.//polygon')))
  names='영 일 이 삼 사 오 육 칠 팔 구 십 십일 십이 십삼 십사'.split()
  assert [z.split()[-1] for z in texts(f) if names.index(z.split()[-1][:-2])>n+2]==[a]
  assert sum(a==z.split()[-1] for z in texts(f))==1
 elif j==12:
  w,h=num(p)
  # Count by top vertex in a doubled lattice, requiring all four edges.
  edges=set()
  for i,jj in itertools.product(range(w),range(h)):
   ring=[(2*i+x,2*jj+y) for x,y in [(1,0),(2,1),(1,2),(0,1)]]
   for k,t in enumerate(ring):edges.add(tuple(sorted((t,ring[k-1]))))
  total=0
  for x,y in itertools.product(range(2*w+1),range(2*h+1)):
   for k in range(1,min(w,h)+1):
    if x%2==y%2==0 and x+2*k<=2*w and y+2*k<=2*h:total+=1
    u,v=x,y
    good=True
    for dx,dy in [(1,1),(-1,1),(-1,-1),(1,-1)]:
     for _ in range(k):
      if tuple(sorted(((u,v),(u+dx,v+dy)))) not in edges:good=False;break
      u+=dx;v+=dy
     if not good:break
    if good:total+=1
  assert num(a)==[total] and len(list(o[0].iter('polygon')))==w*h
@lru_cache(None)
def min_flips(clocks,goal):
 # End events are sums along an event chain. Intervals are differences
 # of two branches after their last common event.
 sums={0}
 for k in range(1,8):
  sums={v+d for v in sums for c in clocks for d in (c,-c)}
  if goal in sums:return k
def hours(j,p,a,s,f,o):
 n=num(p)
 if j in (0,6,12):
  clocks=n[:-1];goal=n[-1]
  assert num(a)==[min_flips(tuple(clocks),goal)]
  bars=[int(t) for g in o for t in texts(g) if t.isdigit()]
  assert all(t in clocks for t in bars)
  assert len(bars)==num(a)[0] and sum(bars)-(0 if j==6 else bars[0]*2)==goal
 elif j==1:
  total=num(a)[0]
  assert total==math.ceil(5*sum(n[2:])/3) and str(total)+'분' not in texts(f)
  seen={}
  for g in o[:2]:
   for t,e in zip(texts(g),g.iter('rect')):
    i=int(t[0]);time=round((float(e.get('x'))-62)*total/340)
    duration=n[2 if t.endswith('앞') else 3]
    assert abs(float(e.get('width'))*total/340-duration)<.001 and time+duration<=total
    if t.endswith('앞'):assert i not in seen;seen[i]=time+duration
    else:assert seen[i]<=time;seen[i]=999
  assert len(seen)==5 and set(seen.values())=={999}
 elif j==7:
  A,B,C=n[:3]
  answers=[]
  for y in (55,115):
   def vals(g):return {int(e.get('x')):int(e.text) for e in g.iter('text') if int(e.get('y'))==y and e.text.isdecimal()}
   row=vals(f);missing=set(vals(o[0]))-set(row)
   opts=[]
   for guess in n[:3]:
    m={A:A,B:0,C:0};data={**row,**dict.fromkeys(missing,guess)}
    q=[data[x] for x in sorted(data)]
    for x,z in zip(q[::2],q[1::2]):
     amt=min(m[x],z-m[z])
     if x==z or not amt:break
     m[x]-=amt;m[z]+=amt
    else:
     if m[A]==n[4]:opts.append(guess)
   assert len(opts)==1,opts
   answers+=opts
  assert answers==num(a)
 else:
  v=n[:3];w=[v[0],0,0]
  for g in o:
   for t in texts(g):
    x,z=['가나다'.index(k) for k in re.search('([가나다])→([가나다])',t).groups()]
    amt=min(w[x],v[z]-w[z]);assert amt
    w[x]-=amt;w[z]+=amt
    assert num(t)[1:]==w
  assert w==num(a)
  if j==3:assert w[0]*n[4]==v[0] and w[2]*n[6]==v[2]
  else:assert w[0]==w[2]>0
def shape(e):
 return 0 if e.tag=='circle' else len(points(e))
def look(g):
 art=[e for e in g if e.tag in ('circle','polygon')]
 return tuple(map(shape,art)),2 if art[-1].get('fill')!='white' else int(g.find('line') is not None)
def analog(j,p,a,f,o):
 keys=[e for g in o for e in g.findall('g')]
 if j in (1,6,10,13):
  table=f.findall('g')[-9:]
  blanks=[i for i,g in enumerate(table) if texts(g)]
  assert len(blanks)==len(keys)==len(re.findall('[㉠㉡㉢]',a))
  for i,g in zip(blanks,keys):
   assert table[i].get('transform')==g.get('transform')
   table[i]=g
  if j==13:
   values=list(map(look,f.findall('g')[:18]))
   assert list(map(look,table))==[(values[i][0],values[i+9][1]) for i in range(9)]
  elif j==6:
   for k in range(3):
    for row in (table[k::3],table[k*3:k*3+3]):
     assert {shape(e.find('g')[0]) for e in row}=={0,3,4}
     assert {shape(e.find('polygon') if e.find('polygon') is not None else e.find('circle')) for e in row}=={0,3,4}
     assert sum(e.find('g')[0].get('fill')!='white' for e in row)==1
  else:
   if j==1:v=list(map(look,table))
   else:v=[tuple(g.find('path').get('d').split('Q')[i].split()[k] for i,k in [(2,0),(1,1)]) for g in table]
   for k in range(3):
    assert len({x[0] for x in v[k*3:k*3+3]})==len({x[1] for x in v[k::3]})==1
 elif j==8:
  unequal=[]
  for i,g in enumerate(f.findall('g')):
   xyz=points(g.find('.//polygon'))
   if len(set(math.dist(v,xyz[k-1]) for k,v in enumerate(xyz)))==3:unequal.append(chr(9312+i))
  assert unequal==[a]
 elif j==2:
  g=f.findall('g');count=len(lines(g[0]))
  for t,z in zip(a.split(', '),g[-2:]):
   xs=[x for x,y,X,Y in lines(z) if x==X]
   assert ('아님' not in t)==(len(lines(z))==count and abs(sum(xs))<.01)
 elif j==12:
  def state(g):
   e=g.find('polygon');return shape(e),len(g.findall('circle')),e.get('fill')=='white'
  groups=f.findall('g')
  n,d,h=state(groups[4])
  assert [chr(9312+i) for i,g in enumerate(groups[5:]) if state(g)==(n+1,d-1,not h)]==[a]
  assert state(keys[0])==(n+1,d-1,not h)
 elif j==0:
  g=f.findall('g')
  def attr(x):return x[-1].get('cx'),x[1][0].get('fill')
  assert attr(g[0])==attr(g[4]) and attr(g[2])==attr(keys[0])
  assert shape(g[4][0])==shape(keys[0][0])
def verify_fifth(c,j,l,p,a,s,f,o):
 assert len(s)>=2 and any(o)
 args=(j,p,a,s,tree(f),list(map(tree,o)))
 if c==18:paper(*args)
 elif c==20:hours(*args)
 else:analog(j,p,a,*args[4:])
