"""Check printed geometry and solution overlays independently of the JS constructors."""
from collections import Counter,defaultdict
from itertools import combinations
from functools import lru_cache
import re, math
from xml.etree import ElementTree as ET

def numbers(s):return list(map(int,re.findall(r'\d+',s)))
def edge(a,b):return tuple(sorted((a,b)))
def walk(j,p,a,s,g,ink):
    arcs=[(*node.get('data-link'),int(node.get('data-cost')))for node in g.findall('path')]
    nodes=set(x for u,v,_ in arcs for x in (u,v))
    weights={edge(u,v):w for u,v,w in arcs}
    deg=Counter(x for u,v,_ in arcs for x in (u,v))
    odd=sorted(x for x in nodes if deg[x]%2)
    if j==9:
        assert sorted(a.split(', '))==odd and len(odd)==2
    elif j==14:
        # Floyd distances followed by full minimum perfect matching on odd points.
        d={(u,v):0 if u==v else weights.get(edge(u,v),math.inf)for u in nodes for v in nodes}
        for k in nodes:
            for u in nodes:
                for v in nodes:d[u,v]=min(d[u,v],d[u,k]+d[k,v])
        @lru_cache(None)
        def pair(t):
            if not t:return 0
            return min(d[t[0],x]+pair(t[1:i]+t[i+1:])for i,x in enumerate(t)if i)
        assert numbers(a)==[sum(w for _,_,w in arcs)+pair(tuple(odd))],(arcs,odd,pair(tuple(odd)))
    elif j==10:
        # Subset DP independently checks the optimum over all starts.
        dp={(frozenset([i]),i):0 for i in nodes}
        for _ in range(len(nodes)-1):
            nxt={}
            for (seen,u),cost in dp.items():
                for v in nodes-seen:
                    if edge(u,v) in weights:
                        k=seen|{v},v
                        nxt[k]=min(nxt.get(k,math.inf),cost+weights[edge(u,v)])
            dp=nxt
        path=re.findall('[A-Z]',a)
        assert len(path)==len(nodes) and set(path)==nodes
        assert min(dp.values())==numbers(a)[0]==sum(weights[edge(u,v)]for u,v in zip(path,path[1:]))
    else:
        if j==13:
            a,h=a.split(' / ')
            path=re.findall('[A-Z]',h)
            assert sorted(path)==sorted(nodes)and all(edge(u,v)in weights for u,v in zip(path,path[1:]))
        if '불가능' in a:assert len(odd)>2 and j in (11,13)
        else:
            path=re.findall('[A-Z]',a)
            assert Counter(edge(u,v)for u,v in zip(path,path[1:]))==Counter(edge(u,v)for u,v,_ in arcs)
            if j==12:assert re.findall('[A-Z]',p)==[path[0],path[-1]]
            assert sorted(int(x.text)for x in ink.findall('text')if x.text.isdigit())==list(range(1,len(arcs)+1))
    if j in (10,14):assert [int(x.text)for x in g.findall('text')if x.text.isdigit()]==[w for _,_,w in arcs]

def polygon(el):return [tuple(map(float,v.split(','))) for v in el.get('points').split()]
def area(q):return abs(sum(x*v-y*u for (x,y),(u,v) in zip(q,q[1:]+q[:1])))/2
def shape(q):return sorted(round(math.dist(x,y)**2/area(q),5)for x,y in combinations(q,2))
def check_fill(target,pieces):
    # Every convex piece is inside the boundary, with no shared interior.
    assert abs(sum(map(area,pieces))-area(target))<.01
    def axes(q):return [(v-y,x-u)for (x,y),(u,v) in zip(q,q[1:]+q[:1])]
    def bounds(q,ax):
        seq=[x*ax[0]+y*ax[1]for x,y in q]
        return min(seq),max(seq)
    for u in pieces:
        for ax in axes(target):
            l,h=bounds(target,ax);x,y=bounds(u,ax)
            assert x>=l-.001 and y<=h+.001
    def separate(u,v,ax):
        a,b=bounds(u,ax);c,d=bounds(v,ax)
        return max(a,c)>=min(b,d)-.001
    for u,v in combinations(pieces,2):
        assert any(separate(u,v,ax)for ax in axes(u)+axes(v))
def parts(g):return [(int(el.get('data-piece')),polygon(el))for el in g.findall('polygon')if el.get('data-piece') is not None]
def cover(j,p,a,s,g,ink):
    source=parts(g);placed=parts(ink)
    raw=[polygon(el)for el in g.findall('polygon')if el.get('data-piece') is None]
    if j==7:
        assert len(raw)==len(placed)==25
        assert sorted(raw)==sorted(t for _,t in placed)
        for i in range(5):
            def coords(lst,size):
                arr=[(q[0][0],q[0][1])for k,q in lst if i==k][:5]
                assert len(arr)==5
                return {(round((x-min(t[0]for t in arr))/size),round((y-min(t[1]for t in arr))/size))for x,y in arr}
            b=coords(placed,31);c=coords(source,16)
            reach={min(b)}
            for _ in range(4):reach|={x for x in b if any(math.dist(x,y)==1 for y in reach)}
            assert reach==b
            def normal(t):
                return min(tuple(sorted((x-min(i for i,_ in q),y-min(v for _,v in q))for x,y in q))
                    for q in [[(u*i,v*k)if m else(v*k,u*i)for u,v in t]for m in range(2)for i in (1,-1)for k in (1,-1)])
            assert normal(b)==normal(c)
    elif j in (2,6):
        limit=3 if j==2 else 2
        n=len(raw)-limit
        assert numbers(a)==([math.ceil(n/limit),n]if j==2 else[n,math.ceil(n/limit)])
        assert len(placed)==math.ceil(n/limit)
        for k,t in placed:
            assert shape(raw[k-1])==shape(t)
            assert abs(area(t)-area(raw[-1])*k)<.01
        assert sum(k for k,_ in placed)==n
    elif j==9:
        assert len(placed)==9
        check_fill(raw[-1],[q for _,q in placed])
        for k,q in placed:
            original=dict(source)[k]
            assert len(q)==len(original)
            assert all(math.isclose(math.dist(u,v),math.dist(x,y),abs_tol=1e-8)
                       for (u,v),(x,y) in zip(combinations(q,2),combinations(original,2)))
            assert abs(area(q)-area(original))<.001
    elif j==10:
        n=math.isqrt(len(g.findall('g')))
        assert numbers(a)==[n*n//4]
        def pts(el):return [tuple(map(float,k.split(',')))for k in el.get('points').split()]
        v=pts(g.find('.//polyline'))
        for line in ink.findall('polyline'):
            v=[(143+149-y,15+x-143)for x,y in v]
            assert max(math.dist(u,w)for u,w in zip(v,pts(line)))<.001
    else:
        ref=dict(source[:7]);scale=min(map(area,ref.values()))
        units={k:round(area(q)/scale)for k,q in ref.items()}
        assert sorted(units.values())==[1,1,2,2,2,4,4]
        for k,q in placed:assert shape(q)==shape(ref[k])
        if j in (1,3,4):
            check_fill(raw[0],[t for _,t in placed])
            assert len(set(k for k,t in placed))=={1:7,3:5,4:3}[j]
            assert len({round(area(t)/units[k],4)for k,t in placed})==1
            if j!=1:
                assert numbers(a)==[k+1 for k,_ in placed]+[sum(units[k]for k,_ in placed)*numbers(p)[0]]
        elif j==5:assert numbers(a)==[units[k-1]for k in numbers(p)[2:]]
        elif j==8:
            assert raw==[q for _,q in placed]
            assert all(abs(area(q)-units[k]*24**2)<.01 for k,q in placed)
            assert numbers(a)==[int(t.text)for t in ink.findall('text')]
            assert sum(numbers(a))==numbers(p)[0]*sum(units[k]for k,q in placed)
        elif j==12:
            n=numbers(p)
            assert numbers(a)==[sum([0,0,2,1,3,1][n[0]:n[-1]+1])]
            assert len(placed)==sum(i*[0,0,2,1,3,1][i]for i in range(n[0],n[-1]+1))
        elif j==13:
            assert '없습니다' in a
            assert all(16-u not in (2,4,8,16) for u in units.values())
def sticks(j,p,a,s,g,ink):
    def data(group):
        return {edge(*[tuple(map(int,t.split(',')))for t in el.get('data-stick').split(';')])for el in group.findall('g')}
    start=data(g);edits=data(ink)
    take=start&edits;add=edits-start;end=start^edits
    assert numbers(p)[0]==max(len(take),len(add))
    assert not take or not add or len(take)==len(add)
    assert numbers(s[-1])[-1]==len(end)
    nodes=set(u for e in end for u in e)
    if j in (2,6,11):
        triangles=[q for q in combinations(nodes,3)if all(edge(u,v)in end for u,v in combinations(q,2))]
        assert len(triangles)==numbers(a)[0]
        assert all(any(set(e)<=set(t)for t in triangles)for e in end)
    elif j==13:
        assert len(end)==18
        for u in [(2,0),(1,1),(-1,1),(-2,0),(-1,-1),(1,-1)]:
            assert edge((0,0),u) in end
            assert len([e for e in end if u in e])==3
    else:
        def squares():
            for x,y in nodes:
                for d in range(1,12):
                    boundary={edge((x+i,y+t),(x+i+1,y+t))for i in range(d)for t in (0,d)}
                    boundary|={edge((x+t,y+i),(x+t,y+i+1))for i in range(d)for t in (0,d)}
                    if boundary<=end:yield d,boundary
        sq=list(squares())
        if j==14:sq=[t for t in sq if t[0]==max(k for k,b in sq)]
        assert len(sq)==numbers(a)[0]
        assert set.union(*(b for _,b in sq))==end
        if j in (8,14):assert len(set(k for k,b in sq))==1

# Identify each seven-segment numeral from the actual match centres.
glyph=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
def numeric(j,l,p,a,s,g,ink):
    bars=[]
    for line in g.findall('path'):
        if line.get('stroke')!='#985a32':continue
        x,y,u,v=map(float,re.split(' |L',line.get('d')[1:]))
        bars.append(((x+u)/2,(y+v)/2))
    def read(x,y,t):
        z=''.join(q for q,(dx,dy) in zip('abcdefg',[(0,-1),(.5,-.5),(.5,.5),(0,1),(-.5,.5),(-.5,-.5),(0,0)])
                  if any(math.dist((x+dx*t,y+dy*t),b)<.1 for b in bars))
        return glyph.index(z)
    if j==0:
        assert len(a.split(' / '))==l
        for i,ans in enumerate(a.split(' / ')):
            x=read(210+133*(i-(l-1)/2),79,36)
            assert numbers(ans)==[k for k,y in enumerate(glyph)if len(y)==len(glyph[x])+1 and set(glyph[x])<set(y)]
    if j==10:
        xs=[read(x,y,16)for x,y in zip([210,150,270,90,210,330],[20,82,82,144,144,144])]
        u,v,t=numbers(a)
        pos=['꼭대기','왼쪽 가운데','오른쪽 가운데','왼쪽 아래','아래 가운데','오른쪽 아래'].index(a.split(str(u))[0].strip())
        assert xs[pos]==u and len(glyph[u])==len(glyph[v])and len(set(glyph[u])^set(glyph[v]))==2
        xs[pos]=v
        assert all(sum(xs[i]for i in z)==t for z in [(0,1,3),(0,2,5),(3,4,5)])
    if j==12:
        x,y,z,d=[sum(abs(X-48-107*i)<42 for X,Y in bars)for i in range(4)]
        assert x+y-z!=d and x-y+z==d
        assert numbers(a)==[[x,y,z,d],[x+1,y,z-1,d],[x,y,z,d,x+1,y,z-1,d]][l-1]
    if j==15:
        def value(expr):return sum(map(int,expr.replace('−','+-').split('+')))
        for k,formula in enumerate(reversed(a.split('. ')[-1].split(' / '))):
            u,v=map(value,formula.split('='))
            assert u==v
            before=formula[::-1].translate(str.maketrans('69','96'))
            assert len(set(map(value,before.split('='))))==2
            for i,c in enumerate(before):
                if c.isdigit():assert int(c)==read(210+(i-(len(before)-1)/2)*29*1.65,80 if l==1 else 43+80*k,29)

def verify_fourth(c,j,l,p,a,s,f,o):
    g=ET.fromstring('<svg>'+f+'</svg>')
    ink=ET.fromstring('<svg>'+''.join(o)+'</svg>')
    if c==30 and j in (0,10,12,15):numeric(j,l,p,a,s,g,ink)
    else:{17:cover,29:walk,30:sticks}[c](j,p,a,s,g,ink)
