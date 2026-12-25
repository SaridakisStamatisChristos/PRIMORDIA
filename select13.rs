// 13.0. Experiments only. Nothing here changes how a cell lives, moves or divides.

fn donors13(seed:u32)->Option<(World,u32,u32)> {
    let mut w=World::new(seed,RELAY,Genome::plain());
    while w.alive>0 && w.tick<80000 {
        w.step();
        if w.tick<24000 {continue}
        if let Some((a,b))=w.relay_pair() { return Some((w,a,b)); }
    }
    println!("MISS{seed},{}",w.tick);
    None
}

// Both arms start with the same genomes in the same order. Only label 2 is treated.
// 0 sham, 1 exchange cut, 2 mark responses muted, 3 exchange cut in control-donor genomes.
fn twin13(seed:u32) {
    let Some((w,a,b))=donors13(seed) else {return};
    println!("PAIR{seed},{},{a},{b}",w.tick);
    for (mode,(body,flag)) in [(a,0),(a,TWIN_CUT),(a,TWIN_MUTE),(b,TWIN_CUT)].into_iter().enumerate() {
        for side in 0..2 {
            let q=start12(&w,[body,body],mix9(seed,813),RELAY|PATCH12|flag,side);
            contest12(q,seed,mode as u32,side);
        }
    }
}

const DEMES: usize = 16;
const PARENTS: usize = 4;
const FOUNDERS: usize = 4;
type Propagule = Vec<Genome>;

// A fixed number of reset cells in one row. Only genomes pass between generations.
fn deme13(p:&Propagule, seed:u32, mask:u32)->World {
    let mut q=empty12(seed,mask);
    for (k,g) in p.iter().enumerate() {
        q.uid+=1;
        let mut c=Cell::new(q.uid,g.clone());
        c.root=1;
        q.cells[7*W+10+k]=Some(c);
    }
    q.observe();
    q
}

fn duel13(pair:[&Propagule;2], seed:u32, mask:u32, side:usize)->World {
    let mut q=empty12(seed,mask);
    for arm in 0..2 {
        for (k,g) in pair[arm].iter().enumerate() {
            q.uid+=1;
            let mut c=Cell::new(q.uid,g.clone());
            c.root=1+arm as u32;
            q.cells[7*W+4+12*(arm^side)+k]=Some(c);
        }
    }
    q.observe();
    q
}

// One mature group chosen uniformly, then genomes drawn from it with replacement.
fn sample13(w:&World, body:Option<u32>, rng:&mut Dice)->Option<Propagule> {
    let id=match body {
        Some(id)=>id,
        None=>{
            let ids:Vec<_>=w.obs.prev.iter().filter(|(_,g)|g.size>=2 && g.age>=5).map(|x|x.0).collect();
            if ids.is_empty() {return None}
            ids[rng.draw(ids.len() as u32) as usize]
        }
    };
    let cells:Vec<_>=w.cells.iter().flatten().filter(|c|c.body==id).collect();
    Some((0..FOUNDERS).map(|_|cells[rng.draw(cells.len() as u32) as usize].dna.clone()).collect())
}

// Indices of parents. Truncation on score with hashed ties, or uniform sampling.
fn choose13(scores:&[u32], able:&[usize], select:bool, rng:&mut Dice)->Vec<usize> {
    let mut order:Vec<_>=able.iter().map(|&i|(if select {u32::MAX-scores[i]} else {0},rng.draw(1<<30),i)).collect();
    order.sort_unstable();
    order.truncate(PARENTS);
    order.into_iter().map(|x|x.2).collect()
}

fn breed13(seed:u32, generations:u32, ticks:u32) {
    let Some((w,a,_))=donors13(seed) else {return};
    println!("PAIR{seed},{},{a}",w.tick);
    let mut rng=Dice(mix9(seed,1300).max(1));
    let ancestor:Vec<_>=(0..DEMES).map(|_|sample13(&w,Some(a),&mut rng).unwrap()).collect();
    let mut lines=vec![Some(ancestor.clone())];
    for arm in 0..2u32 {
        let mut pop=ancestor.clone();
        let mut last:Vec<Option<u32>>=vec![None;DEMES];
        let mut rng=Dice(mix9(seed,1310+arm).max(1));
        let mut alive=true;
        for g in 0..generations {
            let mut scores=vec![0;DEMES];
            let mut next=vec![None;DEMES];
            let mut active=0;
            for k in 0..DEMES {
                // The two arms share environments within each generation and position.
                let mut q=deme13(&pop[k],mix9(seed ^ (g*16+k as u32) << 8,1320),RELAY);
                for _ in 0..ticks { if q.alive==0 {break} q.step(); }
                scores[k]=q.obs.paired;
                active+=u32::from(q.active_group()!=0);
                next[k]=Some(q);
            }
            let able:Vec<_>=(0..DEMES).filter(|&k|next[k].as_ref().unwrap().obs.prev.iter()
                .any(|(_,x)|x.size>=2 && x.age>=5)).collect();
            let picked=choose13(&scores,&able,arm==1,&mut rng);
            // Parent-offspring sums over demes: n, x, y, xx, xy, yy.
            let mut m=[0u64;6];
            for k in 0..DEMES { if let Some(x)=last[k] {
                let (x,y)=(x as u64,scores[k] as u64);
                for (t,v) in m.iter_mut().zip([1,x,y,x*x,x*y,y*y]) {*t+=v}
            }}
            println!("LINE{seed},{arm},{g},{},{},{},{},{active},{}",scores.iter().sum::<u32>(),
                able.len(),picked.len(),picked.iter().map(|&i|scores[i]).sum::<u32>(),m.map(|x|x.to_string()).join(","));
            if picked.is_empty() {alive=false;break}
            for k in 0..DEMES {
                let i=picked[k%picked.len()];
                pop[k]=sample13(next[i].as_ref().unwrap(),None,&mut rng).unwrap();
                last[k]=Some(scores[i]);
            }
        }
        lines.push(alive.then_some(pop));
    }
    // Selected (label 1) against random (label 2) in one basin, no imposed selection.
    if let (Some(r),Some(s))=(&lines[1],&lines[2]) {
        for k in 0..4 { for side in 0..2 {
            contest12(duel13([&s[4*k],&r[4*k]],mix9(seed,1350+k as u32),RELAY,side),seed,k as u32,side);
        }}
    }
    // Common garden in unseen environments. Lines: 0 ancestor, 1 random, 2 selected.
    for (line,pop) in lines.iter().enumerate() {
        let Some(pop)=pop else {println!("LOST{seed},{line}");continue};
        // Sums over all genomes in the line, for description only.
        let mut genes=[0i64;33];
        for g in pop.iter().flatten() {
            let all=g.g.into_iter().chain(g.program).chain(g.seam).chain([g.response]).chain(g.tuning)
                .chain([g.grip,g.enzyme,g.recognition,g.net.len() as i32]);
            for (t,v) in genes.iter_mut().zip(all) {*t+=v as i64}
        }
        println!("GENES{seed},{line},{}",genes.map(|x|x.to_string()).join(","));
        for (cut,flag) in [0,NO_SWAP].into_iter().enumerate() {
            let mut t=[0u64;6];
            for rep in 0..2 { for (k,p) in pop.iter().enumerate() {
                let mut q=deme13(p,mix9(seed ^ (rep*16+k as u32) << 8,1330),RELAY|flag);
                let mut active=0;
                for _ in 0..ticks { if q.alive==0 {break} q.step(); active+=u64::from(q.active_group()!=0); }
                for (s,v) in t.iter_mut().zip([q.obs.paired as u64,q.obs.intact_pairs as u64,q.alive as u64,
                    q.births as u64,active,u64::from(q.alive>0)]) {*s+=v}
            }}
            println!("GARDEN{seed},{line},{cut},{}",t.map(|x|x.to_string()).join(","));
        }
        for k in 0..4 {
            let mut q=deme13(&pop[k*4],mix9(seed ^ (k as u32) << 8,1340),RELAY);
            while q.tick<40000 && q.alive>0 {q.step()}
            println!("CHAIN{seed},{line},{k},{},{},{},{},{},{}",q.tick,q.alive,q.obs.paired,q.obs.depth,q.obs.intact_max,digest(&q));
        }
    }
}

#[test]
fn twin_treats_one_lineage() {
    let mut c=Cell::new(1,Genome::plain());
    c.mark=64;
    c.dna.tuning=[8,8,8];
    c.root=1;
    assert_eq!(c.tune(PROGRAM|TWIN_MUTE,0),8);
    c.root=2;
    assert_eq!(c.tune(PROGRAM|TWIN_MUTE,0),0);
    assert_eq!(c.tune(PROGRAM,0),8);
    for (roots,moved) in [([1,1],true),([2,2],false),([1,2],false)] {
        let mut w=empty12(5,RELAY|TWIN_CUT);
        for k in 0..2 {
            let mut g=Genome::plain();
            g.program[1]=64;
            let mut c=Cell::new(k as u32+1,g);
            c.root=roots[k]; c.b=[1,4][k]; c.pool=[[32,0],[0,0]][k];
            w.cells[k]=Some(c);
        }
        w.exchange();
        assert_eq!(w.study.flux>0,moved);
    }
}

#[test]
fn twins_start_equal_and_choice_is_fair() {
    let mut w=empty12(9,RELAY);
    for k in 0..3 {
        let mut g=Genome::plain();
        g.g[4]=k+1;
        let mut c=Cell::new(k as u32+1,g);
        c.b=[1,5,4][k as usize];
        w.cells[k as usize]=Some(c);
    }
    w.observe();
    let id=w.obs.prev[0].0;
    let q=start12(&w,[id,id],7,RELAY|TWIN_CUT,1);
    let arm=|r|q.cells.iter().flatten().filter(|c|c.root==r).map(|c|c.dna.g).collect::<Vec<_>>();
    assert_eq!(arm(1).len(),3);
    assert_eq!(arm(1),arm(2));
    let mut rng=Dice(3);
    assert_eq!(choose13(&[1,9,3,7,8,2],&[0,1,2,3,4],true,&mut rng),[1,4,3,2]);
    let mut seen=[0;5];
    for _ in 0..500 { for i in choose13(&[1,9,3,7,8],&[0,1,2,3,4],false,&mut rng) {seen[i]+=1} }
    assert!(seen.iter().all(|&n|(340..460).contains(&n)));
    assert_eq!(sample13(&w,Some(id),&mut rng).unwrap().len(),FOUNDERS);
}
