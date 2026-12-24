# Exploratory aggregate decomposition. Resample whole sources for uncertainty.
import numpy as np
from pathlib import Path
d=np.loadtxt(Path(__file__).with_name('tradeoff.csv'),delimiter=',',skiprows=1,dtype=np.int64)
d=d[d[:,0]>=18001]
d=d[np.lexsort(tuple(d[:,i] for i in [3,2,1,0]))]
x=d[:,4:].reshape(-1,4,2,2,10).mean(axis=2)
rng=np.random.default_rng(20261224)
def describe(v):
    a,b=v[...,0,:],v[...,1,:]
    gap=a[...,5]-b[...,5]
    g,h=a[...,2],b[...,2]
    r,t=a[...,5]/g,b[...,5]/h
    exposure=(g-h)*(r+t)/2
    rate=(g+h)*(r-t)/2
    assert np.allclose(exposure+rate,gap)
    return np.stack([gap,exposure,rate,g-h,1000*(r-t)],axis=-1)
point=describe(x.mean(axis=0))
boot=np.concatenate([describe(x[rng.integers(len(x),size=(100,len(x)))].mean(axis=1)) for _ in range(100)])
def show(p,z):
    print(np.round(np.column_stack((p,np.percentile(z,[2.5,97.5],axis=0).T)),3))
show(point[0],boot[:,0])
show(point[1:,0]-point[0,0],boot[:,1:,0]-boot[:,0:1,0])
