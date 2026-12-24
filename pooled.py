"""Exploratory pooled estimates across fresh sources only."""
import numpy as np
from pathlib import Path
root=Path(__file__).resolve().parent
rows=np.vstack([np.loadtxt(root/f,delimiter=',',skiprows=1,dtype=np.int64)
                for f in ('fitness.csv','tradeoff.csv','confirmation.csv')])
rows=rows[rows[:,0]>=17001]
rows=rows[np.lexsort(tuple(rows[:,i] for i in [3,2,1,0]))]
assert len(np.unique(rows[:,0]))==732 and len(rows)==732*16
x=rows.reshape(-1,4,2,2,14)[:,:,:,:,4:].mean(axis=2)
def estimates(z):
    a,b=z[...,0,:],z[...,1,:]
    gap=a[...,5]-b[...,5]
    g,h=a[...,2],b[...,2]
    rate=1000*(a[...,5]/g-b[...,5]/h)
    return np.stack([gap[...,0],(g-h)[...,0],rate[...,0],(a[...,0]-b[...,0])[...,0],
                     (a[...,8]-b[...,8])[...,0],*(gap[...,i]-gap[...,0] for i in (1,2,3))],axis=-1)
rng=np.random.default_rng(42)
v=x.mean(axis=0)
print('standard',v[0])
boot=np.vstack([estimates(x[rng.integers(len(x),size=(50,len(x)))].mean(axis=1)) for _ in range(200)])
for key,x0,lo,hi in zip(['Splits','Group ticks','Rate','Cell ticks','First splits','Continuous','All mature','Blocked'],
                        estimates(v),*np.percentile(boot,[2.5,97.5],axis=0)):
    print('|',key,'|',round(x0,4),'|',round(lo,4),'|',round(hi,4),'|')
