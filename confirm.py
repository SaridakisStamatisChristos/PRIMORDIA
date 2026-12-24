"""Replication, calibration and source-level ratio tests. Python 3 standard library."""
from collections import defaultdict
from pathlib import Path
from statistics import median,mean
from math import comb
from fractions import Fraction
import csv

def read(name):
    with Path(__file__).with_name(name).open() as f:
        return [list(map(int,r)) for r in list(csv.reader(f))[1:]]

rows=read('confirmation.csv')
data={tuple(r[:4]):r[4:] for r in rows}
seeds=sorted({r[0] for r in rows})
assert set(seeds)==set(range(19001,19385))-set([19011,19039,19042,19045,19069,19168,19181,19197,19236,19243,19255,19270,19276,19307,19316])
assert len(rows)==len(data)==16*len(seeds)
for s in seeds:
    for m in range(4):
        for h in range(2):
            for j in range(2):
                v=data[s,m,h,j]
                assert len(v)==10 and min(v)>=0 and v[5]<=v[6] and v[4]<=v[2] and v[3]<=v[0]
                if m<3: assert v[8:]==data[s,0,h,j][8:]
                else: assert v[4]==0
def flips(d):
    # Coefficient counts use lanes wide enough to prevent carries.
    width=len(d)//8+1
    poly=1
    for x in sorted(map(abs,d)):poly+=poly<<(width*8*x)
    limit=(sum(map(abs,d))-abs(sum(d)))//2
    b=poly.to_bytes((poly.bit_length()+7)//8,'little')
    n=sum(int.from_bytes(b[i:i+width],'little') for i in range(0,(limit+1)*width,width))
    return min(1,2*n/2**len(d))

assert flips([1,1,1])==.25 and flips([1,-1,0])==1
def aggregate(s,m,j):
    return [x+y for x,y in zip(data[s,m,0,j],data[s,m,1,j])]

import numpy as np
def mc(d):
    rng=np.random.default_rng(12)
    d=np.array(d,dtype=np.int64)
    hits=0
    for _ in range(1000):
        signs=2*rng.integers(0,2,(1000,len(d)),dtype=np.int8)-1
        hits+=np.count_nonzero(abs(signs@d)>=abs(d.sum()))
    return (hits+1)/1000001

def gap(m,i):
    return [aggregate(s,m,0)[i]-aggregate(s,m,1)[i] for s in seeds]
tests=[]
def report(label,d,method=flips):
    tests.append([label,mean(d)/2,method(d)])
baseline=gap(0,5)
report('Standard splits',baseline)
report('Mature group ticks',gap(0,2),mc)
for m,label in enumerate(['Continuous','All mature','Blocked'],1):
    report(label+' vs standard',[a-b for a,b in zip(gap(m,5),baseline)])
p=0
for k,r in enumerate(sorted(tests,key=lambda r:r[-1])):
    p=max(p,min(1,(5-k)*r[-1]))
    r.append(p)
for name,*r in tests:print('|',name,'|',' | '.join(f'{v:.6g}' for v in r),'|')
for m in range(4):
    a,b=([mean(v)/2 for v in zip(*(aggregate(s,m,j) for s in seeds))] for j in range(2))
    r,t=a[5]/a[2],b[5]/b[2]
    exposure=(a[2]-b[2])*(r+t)/2
    rate=(a[2]+b[2])*(r-t)/2
    assert abs(exposure+rate-(a[5]-b[5]))<1e-8
    print(m,'splits / group ticks / per 1000 / time term / rate term',
          *[round(v,5) for v in (a[5],b[5],a[2],b[2],1000*r,1000*t,exposure,rate)])
    print('cell ticks, first splits, first group ticks, activity fraction',
          *[round(v,4) for x in (a,b) for v in (x[0],x[8],x[9],x[4]/x[2])])
