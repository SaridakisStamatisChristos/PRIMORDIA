"""Paired source-level inference for PRIMORDIA Relay. Python 3, no dependencies."""
import csv
from collections import Counter
from pathlib import Path
from statistics import mean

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
import sys
fresh = '--fresh' in sys.argv
with Path(__file__).with_name('replication11.csv' if fresh else 'confirmation11.csv').open() as f:
    rows = [list(map(int,r)) for r in list(csv.reader(f))[1:]]
sources = sorted({r[0] for r in rows})
assert set(sources) == (set(range(15001,15065)) - {15018,15036,15047} if fresh else set(range(14001,14033)) - {14009,14027})
data = {(r[0],r[6],r[7],r[3]):r for r in rows}
assert len(rows)==len(data)==32*len(sources)
results = []
for m,mode in enumerate(['Intact','Reset','Single','Clone']):
    for outcome,score in [('Return',lambda r:int(r[10]>0)),
                          ('292+ ticks',lambda r:int(r[11]>=292)),
                          ('Reproductions',lambda r:r[19]),
                          ('Loss-free',lambda r:r[20])]:
        a,b,d = [],[],[]
        for s in sources:
            for e in range(500000+4*s,500004+4*s):
                x,y = (data[s,e,m,i] for i in [0,1])
                assert x[1]==y[1] and x[4]==y[4] and x[8]==y[8]
                assert x[5].bit_length()==y[5].bit_length()
                for r in (x,y):
                    assert len(r)==21 and r[19]>=r[20]>=0
                    assert not r[10] or (0<r[9]<=600 and 617<=r[10]<=1200)
                a.append(score(x))
                b.append(score(y))
            d.append(sum(a[-4:])-sum(b[-4:]))
        results.append([mode,outcome,mean(a),mean(b),mean(d)/4,exact(d)])
p = 0
for i,r in enumerate(sorted(results,key=lambda r:r[-1])):
    p = max(p,min(1,(len(results)-i)*r[-1]))
    r.append(p)
print('| Transfer | Outcome | Pattern | Control | Difference | Raw p | Holm p |')
print('|---|---|---:|---:|---:|---:|---:|')
for mode,outcome,*values in results:
    print('|',mode,'|',outcome,'|',' | '.join(f'{x:.5g}' for x in values),'|')
