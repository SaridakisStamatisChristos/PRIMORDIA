// 15.0. Body cycles. Compiled with the arena12, primordia13, primordia14 and primordia15 flags.
// Lines. 1 repeats the 14.0 chain score. 4 and 5 start half from hand-built specialists.
const LINES15: [(Rule,bool,u32,u32); 6] = [
    (Rule::Random, true, RELAY, 200),
    (Rule::Depths, false, RELAY, 200),
    (Rule::Depths, true, RELAY, 200),
    (Rule::Depths, true, RELAY|TRADE, 100),
    (Rule::Depths, true, RELAY|TRADE, 100),
    (Rule::Depths, true, RELAY|TRADE|NO_SWAP, 100),
];

fn deme15(p:&Propagule, seed:u32, mask:u32, strict:bool)->World {
    let mut q=deme13(p,seed,mask);
    q.obs.strict=strict;
    q
}

fn evolve15(seed:u32, line:usize, ancestor:&[Propagule], shrink:u32)->Option<Vec<Propagule>> {
    let (rule,strict,mask,generations)=LINES15[line];
    let mut pop=ancestor.to_vec();
    let mut rng=Dice(mix9(seed,1510+line as u32).max(1));
    for g in 0..generations/shrink {
        let mut next=Vec::new();
        let (mut mature,mut split)=(0,0);
        for (k,p) in pop.iter().enumerate() {
            let mut q=deme15(p,mix9(seed ^ (g*16+k as u32) << 8,1520),mask,strict);
            for _ in 0..600 { if q.alive==0 {break} q.step(); }
            let (n,d)=divided14(&q);
            mature+=n; split+=d;
            next.push(q);
        }
        let scores:Vec<_>=next.iter().map(|q|score14(q,rule)).collect();
        let able:Vec<_>=(0..DEMES).filter(|&k|next[k].obs.prev.iter().any(|(_,x)|x.size>=2 && x.age>=5)).collect();
        let picked=choose13(&scores,&able,rule!=Rule::Random,&mut rng);
        println!("LINE{seed},{line},{g},{},{},{},{},{},{},{mature},{split}",scores.iter().sum::<u32>(),
            able.len(),next.iter().map(|q|q.obs.paired).sum::<u32>(),next.iter().map(|q|q.births).sum::<u32>(),
            next.iter().map(|q|q.obs.depth).max().unwrap(),next.iter().map(|q|q.obs.intact_max).max().unwrap());
        if picked.is_empty() {println!("LOST{seed},{line}");return None}
        for k in 0..DEMES { pop[k]=sample13(&next[picked[k%picked.len()]],None,&mut rng).unwrap(); }
    }
    Some(pop)
}

// Why groups that already carried a chain stopped existing under their own ID.
// 0 body split, 1 lost single cells only, 2 other split, 3 merged, 4 died.
#[derive(Default)]
struct Fates { cells: Vec<(u32,u32)>, groups: std::collections::HashMap<u32,(u32,usize,u32)>, count: [u32;5] }
impl Fates {
    fn see(&mut self, w:&World) {
        let cells:Vec<_>=w.cells.iter().flatten().map(|c|(c.id,c.body)).collect();
        let now:std::collections::HashMap<_,_>=cells.iter().copied().collect();
        let groups:std::collections::HashMap<_,_>=w.obs.prev.iter().map(|(id,g)|(*id,(g.depth,g.size,g.age))).collect();
        let old:std::collections::HashMap<_,_>=self.cells.iter().copied().collect();
        let mut sources=std::collections::HashMap::<u32,Vec<u32>>::new();
        for (c,b) in &cells { if let Some(&p)=old.get(c) { let v=sources.entry(*b).or_default(); if !v.contains(&p) {v.push(p)} } }
        for (&id,&(depth,size,age)) in &self.groups {
            if depth==0 || groups.contains_key(&id) {continue}
            let mut bodies:Vec<u32>=self.cells.iter().filter(|c|c.1==id).filter_map(|c|now.get(&c.0).copied()).collect();
            bodies.sort_unstable(); bodies.dedup();
            let large=bodies.iter().filter(|b|groups[b].1>=2+w.obs.extra).count();
            let k=if bodies.is_empty() {4} else if bodies.iter().any(|b|sources[b].len()>1) {3}
                else if size>=4+2*w.obs.extra && age>=5 && large>=2 {0} else if large<=1 {1} else {2};
            self.count[k]+=1;
        }
        self.cells=cells;
        self.groups=groups;
    }
}

fn wild15(seed:u32)->Option<Vec<Propagule>> {
    let (w,a,_)=donors13(seed)?;
    println!("PAIR{seed},{},{a}",w.tick);
    let mut rng=Dice(mix9(seed,1500).max(1));
    Some((0..DEMES).map(|_|sample13(&w,Some(a),&mut rng).unwrap()).collect())
}

fn trials15(seed:u32, shrink:u32) {
    let Some(wild)=wild15(seed) else {return};
    let mut built=wild.clone();
    for p in &mut built { for (k,g) in p.iter_mut().enumerate() { build14(g,k%2==0) } }
    let lines:Vec<_>=(0..6).map(|k|evolve15(seed,k,if k<4 {&wild} else {&built},shrink)).collect();

    // M4. The body rule applies to every line, whatever it was bred for.
    for line in 0..3 { if let Some(pop)=&lines[line] { for k in 0..64 {
        let mut q=deme15(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1540),RELAY,true);
        let mut f=Fates::default();
        let (mut cells,mut groups)=(0u64,0u64);
        while q.tick<2000 && q.alive>0 {
            q.step();
            f.see(&q);
            for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {cells+=g.size as u64; groups+=1;} }
        }
        println!("CHAIN{seed},{line},{k},{},{},{},{},{},{},{},{cells},{groups},{},{}",q.tick,q.alive,q.obs.paired,
            q.obs.depth,q.obs.intact_max,q.obs.splits,q.obs.rejected,f.count.map(|x|x.to_string()).join(","),digest(&q));
    }}}

    // M6. Undisturbed basins, 3000 ticks, standard or fast drainage, with bonds or without.
    if let (Some(r),Some(s))=(&lines[0],&lines[2]) {
        for fast in 0..2 { for solo in 0..2 { for k in 0..8 { for side in 0..2 {
            let mask=RELAY|[0,FAST][fast]|[0,SOLO][solo];
            let mut q=duel13([&s[2*k],&r[2*k]],mix9(seed,1550+k as u32),mask,side);
            let mut late=[0u32;2];
            while q.tick<3000 && q.alive>0 {
                q.step();
                if q.tick>1500 { for c in q.cells.iter().flatten() {late[c.root as usize-1]+=1} }
            }
            let mut end=[0u32;2];
            for c in q.cells.iter().flatten() {end[c.root as usize-1]+=1}
            println!("RIVAL{seed},{fast},{solo},{k},{side},{},{},{},{},{}",late[0],late[1],end[0],end[1],digest(&q));
        }}}}
    }

    // M5. Trade-off world, exchange open and cut.
    for line in 3..6 { if let Some(pop)=&lines[line] { for cut in 0..2 {
        let mut t=[0u64;7];
        for k in 0..32 {
            let mut q=deme15(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1530),RELAY|TRADE|[0,NO_SWAP][cut],true);
            for _ in 0..600 {
                if q.alive==0 {break}
                q.step();
                let (n,d)=divided14(&q);
                t[4]+=n as u64; t[5]+=d as u64;
            }
            for (s,v) in t.iter_mut().zip([q.obs.paired as u64,q.births as u64,q.alive as u64,q.study.converted]) {*s+=v}
            t[6]+=u64::from(q.alive>0);
        }
        println!("GARDEN{seed},{line},{cut},{}",t.map(|x|x.to_string()).join(","));
    }}}
}

// Rebuild line 2 and film the longest chain in one of its assay worlds.
fn film15(seed:u32, world:usize) {
    let pop=evolve15(seed,2,&wild15(seed).unwrap(),1).unwrap();
    println!("{}",film_chain(deme15(&pop[world%DEMES],mix9(seed ^ (world as u32) << 8,1540),RELAY,true),seed,world));
}

#[test]
fn body_rule_counts_bodies_only() {
    // A row of cells held together, observed until mature, then cut after `left` cells.
    let run=|cells:usize,left:usize,strict:bool| {
        let mut w=empty12(5,RELAY);
        w.obs.strict=strict;
        for k in 0..cells {
            let mut c=Cell::new(k as u32+1,Genome::plain());
            c.root=1;
            c.b=u8::from(k+1<cells)|if k>0 {4} else {0};
            w.cells[k]=Some(c);
        }
        for _ in 0..6 {w.observe()}
        w.cells[left-1].as_mut().unwrap().b&=!1;
        w.cells[left].as_mut().unwrap().b&=!4;
        w.observe();
        (w.obs.splits,w.obs.pending.len(),w.obs.rejected)
    };
    assert_eq!(run(4,2,true),(1,1,0));
    assert_eq!(run(6,3,true),(1,1,0));
    assert_eq!(run(5,1,true),(0,0,1));
    assert_eq!(run(3,1,true),(0,0,1));
    assert_eq!(run(2,1,true),(0,0,1));
    assert_eq!(run(5,1,false),(1,1,0));
}

#[test]
fn body_rule_leaves_cells_alone() {
    let p=vec![Genome::plain();4];
    let (mut a,mut b)=(deme15(&p,77,RELAY,false),deme15(&p,77,RELAY,true));
    for _ in 0..400 {a.step();b.step()}
    let state=|w:&World|w.cells.iter().map(|c|c.as_ref().map(|c|(c.id,c.b,c.age,c.pool,c.dna.g))).collect::<Vec<_>>();
    assert!(state(&a)==state(&b));
    assert_eq!((a.uid,a.r.0,a.env.0),(b.uid,b.r.0,b.env.0));
}

// Record line 3 of one source in its first garden world. Every third tick, three numbers
// per cell: site, bonds, allocation from -48 (all B) to 48 (all A).
fn roles15(seed:u32) {
    let wild=wild15(seed).unwrap();
    let pop=evolve15(seed,3,&wild,1).unwrap();
    let mut q=deme15(&pop[0],mix9(seed,1530),RELAY|TRADE,true);
    let mut frames=Vec::new();
    while q.tick<600 && q.alive>0 {
        q.step();
        if q.tick>480 && q.tick%3==0 {
            let cells:Vec<_>=q.cells.iter().enumerate().filter_map(|(i,c)|c.as_ref()
                .map(|c|format!("{i},{},{}",c.b,c.effort(q.mask)))).collect();
            let (n,d)=divided14(&q);
            frames.push(format!("{{\"tick\":{},\"groups\":{n},\"divided\":{d},\"cells\":[{}]}}",q.tick,cells.join(",")));
        }
    }
    println!("ROLES{{\"seed\":{seed},\"digest\":{},\"frames\":[{}]}}",digest(&q),frames.join(","));
}
