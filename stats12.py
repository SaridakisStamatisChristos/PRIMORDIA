"""Basin paired sign-flip analysis, stdlib Python 3."""
import csv, json
from pathlib import Path
from statistics import mean
from collections import Counter

def exact(d):
    # Multiplicity of each possible sum under independent source sign flips.
    counts = Counter({0: 1})
    for x in d:
        updated = Counter()
        for k, n in counts.items():
            updated[k+x] += n
            updated[k-x] += n
        counts = updated
    return sum(n for k,n in counts.items() if abs(k)>=abs(sum(d))) / 2**len(d)

assert exact([0,0]) == 1 and exact([1,1,1]) == .25

def read(name):
    with Path(__file__).with_name(name).open() as f:
        return [list(map(int,r)) for r in list(csv.reader(f))[1:]]

pairs=read('donors12.csv')
assert [r[0] for r in pairs]==list(range(16001,16097))
sources=[s for s,t,a,b in pairs if a and b]
rows=read('basin12.csv')
data={tuple(r[:4]):r[4:] for r in rows}
assert len(rows)==len(data)==len(sources)*64
for s in sources:
    for m in range(4):
        for side in range(2):
            alive=True
            for k in range(1,9):
                r=data[s,m,side,k]
                assert len(r)==14 and min(r)>=0
                assert r[11]<=r[2] and r[12]<=r[3]
                assert alive or not any(r[:-1])
                assert all(r[i+3]<=r[i] for i in [4,5,6])
                alive=bool(r[11]+r[12])

names=['Even','Patchy','Even blocked','Patchy blocked','Patch effect','Interaction']
tests=[]
for endpoint in ['Splits','Final cells']:
    effects=[]
    for m in range(4):
        def total(s,arm):
            return sum(data[s,m,h,k][arm+(0 if endpoint=='Splits' else 2)]
                       for h in range(2) for k in (range(1,9) if endpoint=='Splits' else [8]))
        a,b=([total(s,j) for s in sources] for j in range(2))
        effects.append([x-y for x,y in zip(a,b)])
        tests.append([endpoint,names[m],mean(a)/2,mean(b)/2,mean(effects[-1])/2,exact(effects[-1])])
    for name,d in [(names[4],[b-a for a,b,c,e in zip(*effects)]),
                   (names[5],[b-a-e+c for a,b,c,e in zip(*effects)])]:
        tests.append([endpoint,name,None,None,mean(d)/2,exact(d)])
p=0
for i,r in enumerate(sorted(tests,key=lambda r:r[-1])):
    p=max(p,min(1,(len(tests)-i)*r[-1]))
    r.append(p)
print('| Endpoint | Condition | Pattern | Control | Difference | Raw p | Holm p |')
print('|---|---|---:|---:|---:|---:|---:|')
for e,n,*vals in tests:
    print('|',e,'|',n,'|',' | '.join('—' if x is None else f'{x:.5g}' for x in vals),'|')
