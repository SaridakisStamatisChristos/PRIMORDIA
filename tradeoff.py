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

rows=read('tradeoff.csv')
data={tuple(r[:4]):r[4:] for r in rows}
seeds=sorted({r[0] for r in rows})
assert set(seeds)==(set(range(16001,16097))|set(range(18001,18289)))-set([16023,16071,16085,18026,18028,18040,18047,18058,18083,18086,18089,18092,18112,18154,18159,18160,18171,18185,18192,18197])
assert len(rows)==len(data)==16*len(seeds)
for s in seeds:
    for m in range(4):
        for h in range(2):
            for j in range(2):
                v=data[s,m,h,j]
                assert len(v)==10 and min(v)>=0 and v[5]<=v[6] and v[4]<=v[2] and v[3]<=v[0]
                if m<3: assert v[8:]==data[s,0,h,j][8:]
                else: assert v[4]==0
ref=defaultdict(list)
for r in read('basin12.csv'):
    if r[1] in (1,3):ref[r[0],0 if r[1]==1 else 3,r[2]].append(r)
assert len(ref)==4*len([s for s in seeds if s<17000])
for (s,m,h),rr in ref.items():
    rr.sort(key=lambda r:r[3])
    assert len(rr)==8
    for j in range(2):
        v=data[s,m,h,j]
        for col,target in [(4,5),(9,2),(12,4)]:
            assert sum(r[col+j] for r in rr)==v[target]
        assert [rr[-1][6+j],rr[0][4+j],rr[0][9+j]]==v[7:]
print('Matched original contests',len(ref))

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
fresh=[s for s in seeds if s>=18001]
for m in range(4):
    for j in range(2):
        v=[mean(col)/2 for col in zip(*(aggregate(s,m,j) for s in fresh))]
        print(m,j,'means',*[round(x,4) for x in v])
def test(name,i,k=None):
    a,b=[],[]
    for s in fresh:
        x,y=aggregate(s,0,0),aggregate(s,0,1)
        if k is not None and not x[k]*y[k]: continue
        a.append(Fraction(x[i],x[k]) if k is not None else x[i])
        b.append(Fraction(y[i],y[k]) if k is not None else y[i])
    d=[x-y for x,y in zip(a,b)]
    plus=sum(t>0 for t in d)
    minus=sum(t<0 for t in d)
    n=plus+minus
    p=min(1,2*sum(comb(n,i) for i in range(min(plus,minus)+1))/2**n) if k is not None else flips(d)
    f=lambda v: float(median(v)) if k is not None else mean(v)/2
    return [name,len(a),plus,minus,f(a),f(b),p]
tests=[test('Splits',5),test('Group size',3,2),test('Attempts per group-tick',6,2),
       test('Success per attempt',5,6),test('Activity fraction',4,2)]
p=0
for k,r in enumerate(sorted(tests,key=lambda r:r[-1])):
    p=max(p,min(1,(5-k)*r[-1]))
    r.append(p)
for name,*r in tests:print('|',name,'|',' | '.join(f'{v:.6g}' for v in r),'|')
