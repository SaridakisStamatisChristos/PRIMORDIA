import csv, subprocess, statistics as st
from pathlib import Path
from itertools import product
root=Path(__file__).resolve().parent
def exact(d):
    return float(subprocess.check_output([root/'signflip'],input=' '.join(map(str,d)),text=True))
for d in ([1,-2,4,0],[1,1,1],[0,0],[5,4,3,-2,9,-7]):
    assert exact(d)==sum(abs(sum(a*b for a,b in zip(d,p)))>=abs(sum(d)) for p in product([-1,1],repeat=len(d)))/2**len(d)
with (root/'fitness.csv').open() as f:
    rows=[list(map(int,r)) for r in list(csv.reader(f))[1:]]
data={tuple(r[:4]):r[4:] for r in rows}
seeds=sorted(set(r[0] for r in rows))
assert len(rows)==len(data)==16*len(seeds)
assert set(range(17001,17097))-set(seeds)==set([17068,17083,17050,17025])
for s,h,j in product(seeds,range(2),range(2)):
    for m in range(4):
        r=data[s,m,h,j]
        assert len(r)==10 and min(r)>=0 and r[5]<=r[6] and r[4]<=r[2] and r[3]<=r[0]
        if m<3: assert r[8:]==data[s,0,h,j][8:]
        else: assert r[4]==0
def values(m,i,j):
    return [sum(data[s,m,h,j][i] for h in range(2)) for s in seeds]
def contrast(m,i):
    return [a-b for a,b in zip(values(m,i,0),values(m,i,1))]
out=[]
def test(name,d):
    out.append([name,st.mean(d)/2,exact(d)])
names=['Standard','Continuous','All mature','Blocked']
for m,name in enumerate(names):test(name,contrast(m,5))
for m in range(1,4):test(names[m]+' vs standard',[a-b for a,b in zip(contrast(m,5),contrast(0,5))])
for i,name in [(8,'First splits'),(9,'First group ticks'),(2,'Group ticks'),(0,'Cell ticks'),(6,'Attempts')]:
    test(name,contrast(0,i))
p=0
for k,r in enumerate(sorted(out,key=lambda r:r[2])):
    p=max(p,min(1,(12-k)*r[2]))
    r.append(p)
for name,*r in out:print('|',name,'|',' | '.join(f'{v:.6g}' for v in r),'|')
for m,j in product(range(4),range(2)):
    v=[st.mean(values(m,i,j))/2 for i in range(10)]
    c,b,g,u,a,f,t,e,first,fg=v
    print(names[m],j,*(round(x,4) for x in v+[1000*b/c,1000*g/c,u/g,100*a/g,1000*t/g,100*f/t,1000*f/g]))
