"""Instrument a temporary native build with within-world matched observations."""
from pathlib import Path
import tempfile
import subprocess
import csv
import sys

root = Path(__file__).resolve().parent
seed = int(sys.argv[1])
rows = {int(r[0]):r for r in list(csv.reader((root/'loom.csv').open()))[1:] if int(r[1])==seed}
assert len(rows)==8

def replace(s, old, new):
    assert s.count(old)==1,old
    return s.replace(old,new)

with tempfile.TemporaryDirectory() as work:
    tmp = Path(work)
    for name in ['mosaic','pulse','shoal','tide','relay']:
        (tmp/(name+'.rs')).write_bytes((root/(name+'.rs')).read_bytes())
    # Match each offspring within its exact world, 10k tick block, parent
    # size bin and regrown fragment size bin. A group can qualify once.
    src=replace((root/'world.rs').read_text(),'if f.intact && f.parent.pattern.seen {','''
                if f.intact {
                    let bin=|n:usize| n.ilog2().min(7) as usize;
                    let key=(self.tick as usize / 10000)*64+bin(f.parent.size)*8+bin(b.size);
                    let arm=usize::from(f.parent.pattern.seen);
                    o.survey.table[key][2*arm]+=1;
                    b.pattern.match_key=Some((key,arm));
                    o.survey.update(id,&mut b.pattern,self.tick);
                }
                if f.intact && f.parent.pattern.seen {''')
    (tmp/'world.rs').write_text(src)
    src=replace((root/'loom.rs').read_text(),'struct Pattern {','struct Pattern {\n    match_key: Option<(usize,usize)>,')
    src=replace(src,'struct Survey {','struct Survey {\n    table: Vec<[u32;4]>,')
    src=replace(src,'if p.seen && p.prior','''if p.seen {
            if let Some((key,arm))=p.match_key.take() { self.table[key][2*arm+1]+=1; }
        }
        if p.seen && p.prior''')
    src=replace(src,'let mut assay=', 'w.obs.survey.table=vec![[0;4];(ticks as usize/10000+1)*64];\n    let mut assay=')
    src=replace(src,'row.extend(assay);','''row.extend(assay);
    assert_eq!(s.table.iter().map(|r|r[2]).sum::<u32>(),s.eligible);
    assert_eq!(s.table.iter().map(|r|r[3]).sum::<u32>(),s.repeats);
    let mut total=[0u32;4];
    let (mut exposure,mut yes,mut no)=(0u32,0f64,0f64);
    for r in &s.table {
        for j in 0..4 { total[j]+=r[j]; }
        let m=r[0].min(r[2]);
        if m==0 {continue}
        exposure+=m;
        yes+=m as f64*r[3] as f64/r[2] as f64;
        no+=m as f64*r[1] as f64/r[0] as f64;
    }
    println!("MATCH{},{},{},{},{},{},{},{:.8},{:.8}",panel,seed,total[0],total[1],total[2],total[3],exposure,yes,no);''')
    (tmp/'loom.rs').write_text(src)
    subprocess.run(['rustc','--edition','2021','-O','world.rs'],cwd=tmp,check=True)
    from concurrent.futures import ThreadPoolExecutor
    def run(p):
        lines=subprocess.check_output([tmp/'world','loom',str(p),str(seed),'240000'],text=True).splitlines()
        assert lines[1]=='DATA'+','.join(rows[p])
        return lines[0]
    with ThreadPoolExecutor(max_workers=3) as pool:
        for line in pool.map(run,range(8)):
            print(line)
