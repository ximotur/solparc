import json,math,re,collections
d=json.load(open('raw.txt')); o=json.loads(json.loads(d[0]['text'].split('\n\n(captured')[0]).strip()); json.dump(o,open('escoles.json','w'),ensure_ascii=False)
R,P=o['R'],{p[0]:p for p in o['P']}
K=111320*math.cos(math.radians(39.47)); xy=lambda la,lo:(lo*K,la*110574)
def ins(r,x,y):
    c=False;j=len(r)-1
    for i in range(len(r)):
        a,b=r[i],r[j]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: c=not c
        j=i
    return c
def dist(r,x,y):
    m=1e9
    for a,b in zip(r,r[1:]+r[:1]):
        dx,dy=b[0]-a[0],b[1]-a[1];L=dx*dx+dy*dy;t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/L)) if L else 0
        m=min(m,math.hypot(a[0]+t*dx-x,a[1]+t*dy-y))
    return m
S=[(n,am,ac,b,[xy(*p) for p in g]) for n,am,ac,b,g in R]
A=json.load(open('/home/claude/src/parks.json'))['parks']
inside=[];noms=[]
for p in A:
    x,y=xy(p['la'],p['lo']); best=None
    for s in S:
        if ins(s[4],x,y): best=(s[0],s[1],round(dist(s[4],x,y)));break
    sch=bool(re.search(r"CEIP|Col·legi|Colegio|Escola|Escuela|IES |Guarder|Infantil",p['n']))
    if best: inside.append((p,best))
    elif sch: noms.append((p,min((dist(s[4],x,y),s[0]) for s in S)))
print(len(S),'recintes; parcs dins',len(inside),'nom escola pero fora',len(noms))
print(collections.Counter(b[2]<5 for _,b in inside),'prop de la vora <5m')
for p,b in inside[:200]: print(p['id'][4:],p['n'][:45],'|',b)
print('--FORA'); [print(p['n'][:50],round(d[0]),d[1][:40]) for p,d in noms]
print('--access',[(P[p['id']][1:],p['n'][:40]) for p in A if p['id'] in P and any(P[p['id']][1:])])
print('no trobats a OSM',sum(p['id'] not in P for p in A))
import sys
if 'write' in sys.argv:
    src='/home/claude/src/parks.json'; D=json.load(open(src)); ins_={p['id'] for p,_ in inside}; c=collections.Counter()
    for p in D['parks']:
        p.pop('x',None); acc=P.get(p['id'],['','',''])[1]
        if acc in('private','no','customers'): p['x']=2
        elif p['id'] in ins_ and acc not in('yes','permissive'): p['x']=1
        c[p.get('x',0)]+=1
    json.dump(D,open(src,'w'),ensure_ascii=False,separators=(',',':')); print('ESCRIT',c)
