// 16.0. Compiled with the arena12 and primordia13 to primordia16 flags.
// Two propagules in one basin. With `alone`, descendants of the second cannot bond.
fn meet16(pair:[&Propagule;2], seed:u32, mask:u32, side:usize, alone:bool)->World {
    let mut q=duel13(pair,seed,mask,side);
    q.obs.strict=true;
    if alone {
        q.isolate=true;
        for c in q.cells.iter_mut().flatten() {c.tag=c.root==2}
    }
    q
}

fn hold16(q:&mut World, from:u32, to:u32)->[u32;2] {
    let mut t=[0;2];
    while q.tick<to && q.alive>0 {
        q.step();
        if q.tick>from { for c in q.cells.iter().flatten() {t[c.root as usize-1]+=1} }
    }
    t
}

// Sixteen propagules, each meeting two others per generation. Score is space held.
fn shared16(seed:u32, line:u32, wild:&[Propagule], mask:u32, select:bool, generations:u32)->Option<Vec<Propagule>> {
    let mut pop=wild.to_vec();
    let mut rng=Dice(mix9(seed,1610+line).max(1));
    for g in 0..generations {
        let mut order:Vec<usize>=(0..DEMES).collect();
        for k in (1..DEMES).rev() {order.swap(k,rng.draw(k as u32+1) as usize)}
        let mut scores=vec![0;DEMES];
        let mut heirs:Vec<Vec<Propagule>>=vec![vec![];DEMES];
        for m in 0..DEMES {
            let ids=[order[m],order[(m+1)%DEMES]];
            let mut q=meet16([&pop[ids[0]],&pop[ids[1]]],mix9(seed ^ (g*16+m as u32) << 8,1620),mask,0,false);
            let t=hold16(&mut q,300,600);
            for r in 0..2 {
                scores[ids[r]]+=t[r];
                let groups:Vec<_>=q.obs.prev.iter().filter(|(_,x)|x.size>=2 && x.age>=5 && x.root==r as u32+1).map(|x|x.0).collect();
                if !groups.is_empty() { for _ in 0..4 {
                    let id=groups[rng.draw(groups.len() as u32) as usize];
                    heirs[ids[r]].push(sample13(&q,Some(id),&mut rng).unwrap());
                }}
            }
        }
        let able:Vec<_>=(0..DEMES).filter(|&k|!heirs[k].is_empty()).collect();
        let picked=choose13(&scores,&able,select,&mut rng);
        println!("SHARED{seed},{line},{g},{},{},{}",scores.iter().sum::<u32>(),able.len(),picked.iter().map(|&k|scores[k]).sum::<u32>());
        if picked.is_empty() {println!("LOST{seed},{line}");return None}
        for k in 0..DEMES {
            let h=&heirs[picked[k%picked.len()]];
            pop[k]=h[rng.draw(h.len() as u32) as usize].clone();
        }
    }
    Some(pop)
}

// How long cells stay committed. Classes: 1 all-A side (effort>=24), 2 all-B side, 0 mixed.
#[derive(Default)]
struct Lives { now: std::collections::HashMap<u32,[u32;5]>, done: Vec<[u32;5]> }
impl Lives {
    // Per cell: ticks as A, ticks as B, ticks mixed, direct or indirect role reversals, last role.
    fn see(&mut self, w:&World) {
        let mut next=std::collections::HashMap::new();
        for c in w.cells.iter().flatten() {
            let mut v=self.now.remove(&c.id).unwrap_or_default();
            let x=c.effort(w.mask);
            let k=if x>=24 {1} else if x<=-24 {2} else {0};
            v[[2,0,1][k]]+=1;
            if k>0 { if v[4]>0 && v[4]!=k as u32 {v[3]+=1} v[4]=k as u32; }
            next.insert(c.id,v);
        }
        self.done.extend(self.now.drain().map(|x|x.1));
        self.now=next;
    }
}


// Bred for clean divisions. Score is the share of eligible splits that complete a body cycle.
fn faithful16(seed:u32, wild:&[Propagule], generations:u32)->Option<Vec<Propagule>> {
    let mut pop=wild.to_vec();
    let mut rng=Dice(mix9(seed,1600).max(1));
    for g in 0..generations {
        let next:Vec<_>=pop.iter().enumerate().map(|(k,p)|{
            let mut q=deme15(p,mix9(seed ^ (g*16+k as u32) << 8,1520),RELAY,true);
            for _ in 0..600 { if q.alive==0 {break} q.step(); }
            q
        }).collect();
        let scores:Vec<u32>=next.iter().map(|q|100000*q.obs.paired/(q.obs.splits+q.obs.rejected+30)).collect();
        let able:Vec<_>=(0..DEMES).filter(|&k|next[k].obs.prev.iter().any(|(_,x)|x.size>=2 && x.age>=5)).collect();
        let picked=choose13(&scores,&able,true,&mut rng);
        println!("CLEAN{seed},{g},{},{},{},{},{},{}",scores.iter().sum::<u32>(),able.len(),
            next.iter().map(|q|q.obs.paired).sum::<u32>(),next.iter().map(|q|q.obs.splits).sum::<u32>(),
            next.iter().map(|q|q.obs.rejected).sum::<u32>(),next.iter().map(|q|q.obs.depth).max().unwrap());
        if picked.is_empty() {println!("LOST{seed},2");return None}
        for k in 0..DEMES { pop[k]=sample13(&next[picked[k%picked.len()]],None,&mut rng).unwrap(); }
    }
    Some(pop)
}

fn trials16(seed:u32, shrink:u32) {
    let Some(wild)=wild15(seed) else {return};
    let random=shared16(seed,0,&wild,RELAY|FAST,false,100/shrink);
    let bred=shared16(seed,1,&wild,RELAY|FAST,true,100/shrink);
    let clean=faithful16(seed,&wild,400/shrink);
    let trade=evolve15(seed,3,&wild,shrink);

    // Test, first arm, second arm, world, second arm cannot bond.
    let w=Some(&wild);
    let (r,b,t)=(random.as_ref(),bred.as_ref(),trade.as_ref());
    for (test,(x,y,mask,alone)) in [
        (b,r,RELAY|FAST,false),
        (b,w,RELAY|FAST,false),
        (b,b,RELAY|FAST,true),
        (b,b,RELAY,true),
        (w,w,RELAY|FAST,true),
        (b,r,RELAY|FAST|SOLO,false),
        (t,t,RELAY|TRADE|TWIN_CUT,false),
    ].into_iter().enumerate() {
        let (Some(x),Some(y))=(x,y) else {continue};
        for k in 0..8 { for side in 0..2 {
            let mut q=meet16([&x[2*k],&y[2*k]],mix9(seed,1650+k as u32),mask,side,alone);
            let late=hold16(&mut q,1500,3000);
            let mut end=[0u32;2];
            for c in q.cells.iter().flatten() {end[c.root as usize-1]+=1}
            println!("MEET{seed},{test},{k},{side},{},{},{},{},{}",late[0],late[1],end[0],end[1],digest(&q));
        }}
    }

    for (line,pop) in [w,clean.as_ref()].into_iter().enumerate() { if let Some(pop)=pop { for k in 0..64 {
        let mut q=deme15(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1540),RELAY,true);
        let mut f=Fates::default();
        while q.tick<2000 && q.alive>0 { q.step(); f.see(&q); }
        println!("CHAIN{seed},{line},{k},{},{},{},{},{},{},{},{},{}",q.tick,q.alive,q.obs.paired,q.obs.depth,
            q.obs.intact_max,q.obs.splits,q.obs.rejected,f.count.map(|x|x.to_string()).join(","),digest(&q));
    }}}

    if let Some(pop)=&trade {
        for cut in 0..2 { garden16(seed,cut,pop); }
    }
}

fn tally16(lives:&Lives)->[u32;6] {
    // Complete lives of at least ten ticks. Then those ever committed, never reversed,
    // half of life in one role, four fifths in one role, and four fifths without reversal.
    let mut n=[0u32;6];
    for v in &lives.done {
        let all=v[0]+v[1]+v[2];
        if all<10 {continue}
        n[0]+=1;
        if v[4]==0 {continue}
        let top=v[0].max(v[1]);
        for (s,x) in n[1..].iter_mut().zip([true,v[3]==0,2*top>=all,5*top>=4*all,5*top>=4*all && v[3]==0]) {*s+=u32::from(x)}
    }
    n
}

fn garden16(seed:u32, cut:usize, pop:&[Propagule]) {
    let mut lives=Lives::default();
    let mut t=[0u64;6];
    for k in 0..32 {
        let mut q=deme15(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1530),RELAY|TRADE|[0,NO_SWAP][cut],true);
        while q.tick<600 && q.alive>0 {
            q.step();
            lives.see(&q);
            let (n,d)=divided14(&q);
            t[4]+=n as u64; t[5]+=d as u64;
        }
        for (s,v) in t.iter_mut().zip([q.obs.paired as u64,q.births as u64,q.alive as u64,q.study.converted]) {*s+=v}
        lives.now.clear();
    }
    let n=tally16(&lives);
    println!("GARDEN{seed},{cut},{}",t.map(|x|x.to_string()).join(","));
    println!("ROLE{seed},{cut},{}",n.map(|x|x.to_string()).join(","));
}

// Record the bonded line against its own solitary twin. Site, bonds, label.
fn film16(seed:u32, k:usize) {
    let wild=wild15(seed).unwrap();
    let pop=shared16(seed,1,&wild,RELAY|FAST,true,100).unwrap();
    let mut q=meet16([&pop[2*k],&pop[2*k]],mix9(seed,1650+k as u32),RELAY|FAST,0,true);
    let mut frames=Vec::new();
    loop {
        if q.tick%12==0 {
            let mut n=[0;2];
            let cells:Vec<_>=q.cells.iter().enumerate().filter_map(|(i,c)|c.as_ref().map(|c|{
                n[c.root as usize-1]+=1;
                format!("{i},{},{}",c.b,c.root)
            })).collect();
            frames.push(format!("{{\"tick\":{},\"count\":[{},{}],\"cells\":[{}]}}",q.tick,n[0],n[1],cells.join(",")));
        }
        if q.tick>=720 || q.alive==0 {break}
        q.step();
    }
    println!("DUEL{{\"seed\":{seed},\"digest\":{},\"frames\":[{}]}}",digest(&q),frames.join(","));
}

#[test]
fn solitary_twin_never_bonds() {
    let mut g=Genome::plain();
    g.g[0]=40;
    g.seam=[40,0];
    let p=vec![g;4];
    let mut q=meet16([&p,&p],91,RELAY,0,true);
    let mut held=0;
    for _ in 0..300 {
        q.step();
        for c in q.cells.iter().flatten() {
            assert_eq!(c.tag,c.root==2);
            if c.root==2 {assert_eq!(c.b,0)} else {held+=u32::from(c.b>0)}
        }
    }
    assert!(held>0);
    let dna=|q:&World,r|q.cells.iter().flatten().filter(|c|c.root==r).map(|c|(c.dna.g,c.dna.seam)).collect::<Vec<_>>();
    let q=meet16([&p,&p],91,RELAY,1,true);
    assert_eq!(dna(&q,1),dna(&q,2));
}

#[test]
fn lives_count_roles_and_reversals() {
    let mut w=empty12(5,RELAY);
    w.cells[0]=Some(Cell::new(1,Genome::plain()));
    let mut l=Lives::default();
    for bias in [48,48,0,-48,-48,48] {
        w.cells[0].as_mut().unwrap().dna.program[0]=bias;
        l.see(&w);
    }
    w.cells[0]=None;
    l.see(&w);
    assert_eq!(l.done,[[3,2,1,2,1]]);
}
