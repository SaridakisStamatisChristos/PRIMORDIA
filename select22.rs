// 22.0. Why does the six-cell rule protect specialists from release?
// Compiled with the arena12 and primordia13 to primordia22 flags. The engine is unchanged.
// Release programs that evolved in 18.0 and 21.0 are given to the original founders and frozen,
// so the program and the body rule can be crossed. A program is the mean of the three release
// weights over the 64 genomes entering generation 99, read from the archive.
//
// Lines 6 and 7 carry the program of the four-cell line, 8 and 9 that of the six-cell line,
// and 10 the latter with its weight on the developmental mark removed.
// Lines 6 and 8 breed under the four-cell rule and 7, 9 and 10 under the six-cell rule.
fn program22(seed:u32, line:u32)->[i32;3] {
    let archive=if seed<30000 {include_str!("lines18.csv")} else {include_str!("lines21.csv")};
    let key=format!("{seed},{line},99,");
    let row=archive.lines().find(|l|l.starts_with(&key)).unwrap();
    let v:Vec<i32>=row.split(',').skip(9).map(|x|x.parse().unwrap()).collect();
    // Nearest integer, halves away from zero.
    [0,1,2].map(|k|(2*v[k]+64*v[k].signum())/128)
}

fn setting22(seed:u32, line:usize)->(usize,[i32;3]) {
    let four=program22(seed,0);
    let six=program22(seed,1);
    match line { 6=>(0,four), 7=>(1,four), 8=>(0,six), 9=>(1,six), 10=>(1,[six[0],six[1],0]), _=>unreachable!() }
}

fn step22(q:&mut World, program:[i32;3]) {
    q.step();
    // Undo release mutations in newborns before they can act.
    for c in q.cells.iter_mut().flatten() {c.dna.cleave=program}
}

// The breeding loop of line18, with the share of divided groups recorded per world.
fn line22(seed:u32, line:usize, start:&[Propagule], generations:u32)->Option<Vec<Propagule>> {
    let (extra,program)=setting22(seed,line);
    let mut pop=start.to_vec();
    for g in pop.iter_mut().flatten() {g.cleave=program}
    let mut rng=Dice(mix9(seed,1800).max(1));
    for g in 0..generations {
        let mut next=Vec::new();
        let mut share=Vec::new();
        let (mut mature,mut split)=(0,0);
        for (k,p) in pop.iter().enumerate() {
            let mut q=deme18(p,mix9(seed ^ (g*16+k as u32) << 8,1820),RELAY|TRADE,true,extra);
            let mut t=(0u32,0u32);
            for _ in 0..600 {
                if q.alive==0 {break}
                step22(&mut q,program);
                if q.tick>=200 && q.tick%10==0 { let x=divided14(&q); t.0+=x.0; t.1+=x.1; }
            }
            let (n,d)=divided14(&q);
            mature+=n; split+=d;
            share.push(if t.0>0 {10000*t.1/t.0} else {0});
            next.push(q);
        }
        let scores:Vec<_>=next.iter().map(|q|score14(q,Rule::Depths)).collect();
        let able:Vec<_>=(0..DEMES).filter(|&k|next[k].obs.prev.iter().any(|(_,x)|x.size>=2 && x.age>=5)).collect();
        let picked=choose13(&scores,&able,true,&mut rng);
        println!("SELECT{seed},{line},{g},{},{},{mature},{split},{},{},{}",scores.iter().sum::<u32>(),able.len(),
            able.iter().map(|&k|share[k]).sum::<u32>(),picked.len(),picked.iter().map(|&k|share[k]).sum::<u32>());
        if picked.is_empty() {println!("LOST{seed},{line}");return None}
        for k in 0..DEMES { pop[k]=sample13(&next[picked[k%picked.len()]],None,&mut rng).unwrap(); }
    }
    Some(pop)
}

// The assay worlds of 18.0. Assay 0 as bred, 2 release disabled.
fn assay22(seed:u32, line:usize, assay:u32, pop:&[Propagule], program:[i32;3], on:bool) {
    let mut t=[0u64;4];
    for k in 0..32 {
        let mut q=deme18(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1830),RELAY|TRADE,on,1);
        while q.tick<1000 && q.alive>0 {
            step22(&mut q,program);
            let (n,d)=divided14(&q);
            t[1]+=n as u64; t[2]+=d as u64;
            for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {t[3]+=g.size as u64} }
        }
        t[0]+=q.obs.paired as u64;
    }
    println!("ASSAY{seed},{line},{assay},{},{}",program.map(|x|x.to_string()).join(","),t.map(|x|x.to_string()).join(","));
}

fn trials22(seed:u32, shrink:u32) {
    let wild=wild15(seed).unwrap();
    let first=evolve15(seed,3,&wild,shrink).unwrap();
    assay22(seed,4,0,&first,[0;3],false);
    for line in 6..11 {
        let Some(pop)=line22(seed,line,&first,100/shrink) else {continue};
        let program=setting22(seed,line).1;
        assay22(seed,line,0,&pop,program,true);
        assay22(seed,line,2,&pop,program,false);
    }
}

#[test]
fn fixed_release_never_drifts() {
    let program=[3,51,-40];
    let mut p=vec![Genome::plain();FOUNDERS];
    for g in &mut p {g.cleave=program}
    let mut w=deme18(&p,5,RELAY|TRADE,true,0);
    for _ in 0..300 { step22(&mut w,program); assert!(w.cells.iter().flatten().all(|c|c.dna.cleave==program)); }
    assert!(w.births>0);
}

#[test]
fn programs_come_from_the_archive() {
    assert_eq!(program22(24006,1),[4,55,-61]);
    assert_eq!(program22(31088,0),[10,61,20]); // 60.5 rounds away from zero
    let (a,b)=(setting22(31088,9),setting22(31088,10));
    assert_eq!((a.0,a.1[0],a.1[1],0),(b.0,b.1[0],b.1[1],b.1[2]));
}
