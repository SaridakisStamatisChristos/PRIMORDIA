// 14.0. Six selection lines per source, then assays in unseen environments.
// Compiled with --cfg arena12 --cfg primordia13 --cfg primordia14.
#[derive(Clone,Copy,PartialEq)]
enum Rule { Random, Cycles, Depths, Yield }

// Lines. 4 and 5 start half from hand-built specialists.
const LINES14: [(Rule,u32); 6] = [
    (Rule::Random, RELAY),
    (Rule::Cycles, RELAY),
    (Rule::Depths, RELAY),
    (Rule::Yield, RELAY|TRADE),
    (Rule::Yield, RELAY|TRADE),
    (Rule::Yield, RELAY|TRADE|NO_SWAP),
];

fn score14(w:&World, rule:Rule)->u32 {
    match rule {
        Rule::Random|Rule::Cycles=>w.obs.paired,
        Rule::Depths=>w.obs.events.iter().map(|e|e[3]).sum(),
        Rule::Yield=>w.study.converted as u32,
    }
}

// Mature groups, and those holding a cell committed to A and another committed to B.
fn divided14(w:&World)->(u32,u32) {
    let mut seen=[0u8;N];
    for c in w.cells.iter().flatten() {
        let x=c.effort(w.mask);
        if x>=24 {seen[c.slot]|=1}
        if x<=-24 {seen[c.slot]|=2}
    }
    let (mut n,mut d)=(0,0);
    for (k,(_,g)) in w.obs.prev.iter().enumerate() {
        if g.size>=2 && g.age>=5 { n+=1; d+=u32::from(seen[k]==3); }
    }
    (n,d)
}

// Positive control. Both builds share adhesion and open channels. In the specialist,
// division leaves mother and daughter with opposite marks that steer allocation.
fn build14(g:&mut Genome, specialist:bool) {
    g.tuning=[0;3];
    g.program=[0;7];
    g.program[1]=64;
    g.g[0]=40;
    g.g[2]=40;
    g.seam=[40,0];
    if specialist {
        g.program[6]=64;
        g.tuning[2]=64;
    }
}

fn evolve14(seed:u32, line:usize, ancestor:&[Propagule], generations:u32)->Option<Vec<Propagule>> {
    let (rule,mask)=LINES14[line];
    let mut pop=ancestor.to_vec();
    let mut rng=Dice(mix9(seed,1410+line as u32).max(1));
    for g in 0..generations {
        let mut next=Vec::new();
        let (mut mature,mut split)=(0,0);
        for (k,p) in pop.iter().enumerate() {
            let mut q=deme13(p,mix9(seed ^ (g*16+k as u32) << 8,1420),mask);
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

fn garden14(seed:u32, line:usize, cut:usize, pop:&[Propagule], mask:u32) {
    let mut t=[0u64;7];
    for rep in 0..2 { for (k,p) in pop.iter().enumerate() {
        let mut q=deme13(p,mix9(seed ^ (rep*16+k as u32) << 8,1430),mask);
        for _ in 0..600 {
            if q.alive==0 {break}
            q.step();
            let (n,d)=divided14(&q);
            t[4]+=n as u64; t[5]+=d as u64;
        }
        for (s,v) in t.iter_mut().zip([q.obs.paired as u64,q.births as u64,q.alive as u64,q.study.converted]) {*s+=v}
        t[6]+=u64::from(q.alive>0);
    }}
    println!("GARDEN{seed},{line},{cut},{}",t.map(|x|x.to_string()).join(","));
}

fn trials14(seed:u32, generations:u32) {
    let Some((w,a,_))=donors13(seed) else {return};
    println!("PAIR{seed},{},{a}",w.tick);
    let mut rng=Dice(mix9(seed,1400).max(1));
    let wild:Vec<_>=(0..DEMES).map(|_|sample13(&w,Some(a),&mut rng).unwrap()).collect();
    let mut built=wild.clone();
    for p in &mut built { for (k,g) in p.iter_mut().enumerate() { build14(g,k%2==0) } }
    let lines:Vec<_>=(0..6).map(|k|evolve14(seed,k,if k<4 {&wild} else {&built},if k==2 {2*generations} else {generations})).collect();

    // M4. 64 fresh worlds of 2000 ticks per line, untouched after founding.
    for line in 0..3 { if let Some(pop)=&lines[line] { for k in 0..64 {
        let mut q=deme13(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1440),RELAY);
        while q.tick<2000 && q.alive>0 {q.step()}
        println!("CHAIN{seed},{line},{k},{},{},{},{},{},{}",q.tick,q.alive,q.obs.paired,q.obs.depth,q.obs.intact_max,digest(&q));
    }}}

    // M6. One undisturbed basin, 3000 ticks, no transfers. Label 1 is the selected line.
    if let (Some(r),Some(s))=(&lines[0],&lines[1]) {
        for solo in 0..2 { for k in 0..8 { for side in 0..2 {
            let mask=RELAY|[0,SOLO][solo];
            let mut q=duel13([&s[2*k],&r[2*k]],mix9(seed,1450+k as u32),mask,side);
            let mut late=[0u32;2];
            while q.tick<3000 && q.alive>0 {
                q.step();
                if q.tick>1500 { for c in q.cells.iter().flatten() {late[c.root as usize-1]+=1} }
            }
            let mut end=[0u32;2];
            for c in q.cells.iter().flatten() {end[c.root as usize-1]+=1}
            println!("RIVAL{seed},{solo},{k},{side},{},{},{},{},{}",late[0],late[1],end[0],end[1],digest(&q));
        }}}
    }

    // M5. Evolved from scratch, then retained from a hand-built mixture.
    for line in 3..6 { if let Some(pop)=&lines[line] {
        for cut in 0..2 { garden14(seed,line,cut,pop,RELAY|TRADE|[0,NO_SWAP][cut]) }
    }}
    for (k,specialist) in [false,true].into_iter().enumerate() {
        let mut pure=wild.clone();
        for g in pure.iter_mut().flatten() {build14(g,specialist)}
        for cut in 0..2 { garden14(seed,6+k,cut,&pure,RELAY|TRADE|[0,NO_SWAP][cut]) }
    }
}

#[test]
fn trade_rewards_commitment_and_exchange() {
    // Same total effort. Opposite specialists only gain if reserves can move.
    let make=|bias:i32| {
        let mut c=Cell::new(1,Genome::plain());
        c.dna.program[0]=bias;
        c.dna.program[1]=64;
        c
    };
    let react=|pair:[i32;2],cut:u32| {
        let mut w=empty12(3,RELAY|TRADE|cut);
        for k in 0..2 {
            let mut c=make(pair[k]);
            c.root=1; c.b=[1,4][k];
            w.cells[k]=Some(c);
        }
        let mut used=0;
        for _ in 0..40 {
            w.exchange();
            for k in 0..2 {
                let mut t=[255;F];
                used+=w.cells[k].as_mut().unwrap().provisions(k,w.mask,&mut t);
            }
        }
        used
    };
    assert_eq!(react([0,0],0),40*12);
    assert!(react([48,-48],0)>40*18);
    assert_eq!(react([48,-48],NO_SWAP),0);
    assert_eq!(make(0).effort(RELAY),0);
}

#[test]
fn builds_differ_only_in_polarity() {
    let (mut a,mut b)=(Genome::plain(),Genome::plain());
    build14(&mut a,false);
    build14(&mut b,true);
    assert_eq!((a.g,a.seam,a.program[1]),(b.g,b.seam,b.program[1]));
    assert_eq!((b.program[6],b.tuning[2]),(64,64));
    b.program[6]=0;
    b.tuning[2]=0;
    assert_eq!((a.program,a.tuning),(b.program,b.tuning));
}

// Rebuild line 2 for one source and film the longest chain in one of its worlds.
fn film14(seed:u32, world:usize) {
    let (w,a,_)=donors13(seed).unwrap();
    let mut rng=Dice(mix9(seed,1400).max(1));
    let wild:Vec<_>=(0..DEMES).map(|_|sample13(&w,Some(a),&mut rng).unwrap()).collect();
    let pop=evolve14(seed,2,&wild,200).unwrap();
    println!("{}",film_chain(deme13(&pop[world%DEMES],mix9(seed ^ (world as u32) << 8,1440),RELAY),seed,world));
}

fn film_chain(mut q:World, seed:u32, world:usize)->String {
    // Site, group, bonds, cell for every tick.
    let shot=|q:&World|q.cells.iter().enumerate().filter_map(|(i,c)|c.as_ref().map(|c|[i as u32,c.body,c.b as u32,c.id])).collect::<Vec<_>>();
    let mut film=vec![shot(&q)];
    while q.tick<2000 && q.alive>0 { q.step(); film.push(shot(&q)); }
    let events=&q.obs.events;
    let mut e=*events.iter().find(|e|e[3]==q.obs.depth).unwrap();
    let mut chain=Vec::new();
    loop {
        let [split,tick,root,depth,x,y]=e;
        let (before,after,grown)=(&film[split as usize-1],&film[split as usize],&film[tick as usize]);
        // The parent is the group that held the first fragment's surviving cells.
        let kin:Vec<_>=after.iter().filter(|c|c[1]==x).map(|c|c[3]).collect();
        let parent=before.iter().find(|c|kin.contains(&c[3])).unwrap()[1];
        let members:Vec<_>=before.iter().filter(|c|c[1]==parent).collect();
        let intact=members.iter().all(|c|after.iter().any(|d|d[3]==c[3]));
        let two=|f:&[[u32;4]]|f.iter().filter(|c|c[1]==x||c[1]==y).copied().collect::<Vec<_>>();
        for f in [two(after),two(grown)] { assert!(f.iter().any(|c|c[1]==x) && f.iter().any(|c|c[1]==y)); }
        chain.push(format!("{{\"split\":{split},\"parent\":{parent},\"depth\":{depth},\"tick\":{tick},\"family\":{root},\"pieces\":[{x},{y}],\"frames\":[{:?},{:?},{:?}],\"intact\":{intact}}}",
            members,two(after),two(grown)));
        if depth==1 {break}
        e=*events.iter().find(|e|e[3]==depth-1 && (e[4]==parent||e[5]==parent)).expect("parent among the first two fragments");
    }
    chain.reverse();
    format!("FILM{{\"seed\":{seed},\"mask\":{RELAY},\"note\":\"Evolved line 2, world {world}. Digest {}\",\"chain\":[{}]}}",digest(&q),chain.join(",").replace(' ',""))
}

// Post hoc audit. Size of the parent for every successful split in the chain assay worlds.
fn sizes14(seed:u32, generations:u32) {
    let Some((w,a,_))=donors13(seed) else {return};
    let mut rng=Dice(mix9(seed,1400).max(1));
    let wild:Vec<_>=(0..DEMES).map(|_|sample13(&w,Some(a),&mut rng).unwrap()).collect();
    for line in 0..3 {
        let Some(pop)=evolve14(seed,line,&wild,if line==2 {2*generations} else {generations}) else {continue};
        for k in 0..64 {
            let mut q=deme13(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1440),RELAY);
            let mut parent=std::collections::HashMap::new();
            // Cycles by parent size 2, 3, 4-7, 8+, then cell-ticks and group-ticks of mature groups.
            let mut t=[0u32;6];
            let mut done=0;
            while q.tick<2000 && q.alive>0 {
                q.step();
                for f in q.obs.pending.iter().filter(|f|f.tick==q.tick) {
                    for p in &f.pieces {parent.insert(p.0,f.parent.size);}
                }
                for e in &q.obs.events[done..] {
                    t[match parent[&e[4]] {2=>0,3=>1,4..=7=>2,_=>3}]+=1;
                }
                done=q.obs.events.len();
                for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {t[4]+=g.size as u32; t[5]+=1;} }
            }
            println!("SIZE{seed},{line},{k},{},{}",t.map(|x|x.to_string()).join(","),digest(&q));
        }
    }
}
