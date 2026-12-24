"""Summarize paired outcomes and source-level differences."""
import csv,statistics
from pathlib import Path
rows=[list(map(int,r)) for r in list(csv.reader(Path(__file__).with_name('relay.csv').open()))[1:]]
assert len(rows)==1128
assert {r[0] for r in rows}==set(range(13001,13049))-{13005}
assert len({(r[6],r[7],r[3]) for r in rows})==len(rows)
for m in range(3):
 a,b=([r for r in rows if r[7]==m and r[3]==k] for k in range(2))
 assert len(a)==len(b)==188
 for x,y in zip(a,b):
  assert x[:2]==y[:2] and x[4]==y[4] and x[5].bit_length()==y[5].bit_length() and x[6]==y[6]
 for arm in [a,b]:
  print(m,arm[0][3],'turnover, return, >=292 ticks, final alive, peak depth, peak repeat, return on all four')
  print(sum(0<r[9]<=600 for r in arm),sum(r[10]>0 for r in arm),sum(r[11]>=292 for r in arm),sum(r[13]>0 for r in arm),max(r[16] for r in arm),max(r[17] for r in arm),sum(all(x[10] for x in arm[i:i+4]) for i in range(0,len(arm),4)))
 for j in [10,11,13]:
  value=lambda x: int(x[j]>0) if j==10 else x[j]
  diffs=[value(x)-value(y) for x,y in zip(a,b)]
  cluster=[statistics.mean(diffs[i:i+4]) for i in range(0,len(diffs),4)]
  print(j,'A/B wins',sum(x>0 for x in diffs),sum(x<0 for x in diffs),'by source',sum(x>0 for x in cluster),sum(x<0 for x in cluster),'mean and SE',statistics.mean(cluster),statistics.stdev(cluster)/len(cluster)**.5)
print('births',sum(x[15] for x in rows))
