// 18.0. Compiled with the arena12 and primordia13 to primordia18 flags.
fn deme18(p:&Propagule, seed:u32, mask:u32, on:bool, extra:usize)->World {
    let mut q=deme17(p,seed,mask,on);
    q.obs.extra=extra;
    q
}

// Second-stage lines: extra fragment cells required by the breeding rule, release enabled.
// Entry 4 restates stage one. Entry 5 is the 20.0 control, the four-cell rule without release.
const LINES18: [(usize,bool); 6] = [(0,true),(1,true),(2,true),(1,false),(0,false),(0,false)];

fn line18(seed:u32, line:usize, start:&[Propagule], generations:u32)->Option<Vec<Propagule>> {
    let (extra,on)=LINES18[line];
    let mut pop=start.to_vec();
    // All four lines share draws and environments.
    let mut rng=Dice(mix9(seed,1800).max(1));
    for g in 0..generations {
        let mut next=Vec::new();
        let (mut mature,mut split)=(0,0);
        for (k,p) in pop.iter().enumerate() {
            let mut q=deme18(p,mix9(seed ^ (g*16+k as u32) << 8,1820),RELAY|TRADE,on,extra);
            for _ in 0..600 { if q.alive==0 {break} q.step(); }
            let (n,d)=divided14(&q);
            mature+=n; split+=d;
            next.push(q);
        }
        let scores:Vec<_>=next.iter().map(|q|score14(q,Rule::Depths)).collect();
        let able:Vec<_>=(0..DEMES).filter(|&k|next[k].obs.prev.iter().any(|(_,x)|x.size>=2 && x.age>=5)).collect();
        let picked=choose13(&scores,&able,true,&mut rng);
        let genes:Vec<_>=(0..3).map(|j|pop.iter().flatten().map(|x|x.cleave[j]).sum::<i32>().to_string()).collect();
        println!("LINE{seed},{line},{g},{},{},{},{},{mature},{split},{}",scores.iter().sum::<u32>(),able.len(),
            next.iter().map(|q|q.obs.paired).sum::<u32>(),next.iter().map(|q|q.obs.depth).max().unwrap(),genes.join(","));
        if picked.is_empty() {println!("LOST{seed},{line}");return None}
        for k in 0..DEMES { pop[k]=sample13(&next[picked[k%picked.len()]],None,&mut rng).unwrap(); }
    }
    Some(pop)
}

// Groups holding both specialists.
fn both18(w:&World)->std::collections::HashSet<u32> {
    let mut seen=std::collections::HashMap::<u32,u8>::new();
    for c in w.cells.iter().flatten() {
        let x=c.effort(w.mask);
        *seen.entry(c.body).or_default()|=u8::from(x>=24)|u8::from(x<=-24)*2;
    }
    seen.into_iter().filter(|x|x.1==3).map(|x|x.0).collect()
}

// 32 unseen trade-off worlds of 1000 ticks. Every line is counted by the six-cell rule.
fn garden18(seed:u32, line:usize, assay:u32, pop:&[Propagule], cut:bool, on:bool) { count18(seed,line,assay,pop,cut,on); }

// The same, returning mature and divided group ticks.
fn count18(seed:u32, line:usize, assay:u32, pop:&[Propagule], cut:bool, on:bool)->(u64,u64) {
    let mut lives=Lives::default();
    let mut t=[0u64;12];
    for k in 0..32 {
        let mut q=deme18(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1830),RELAY|TRADE|[0,NO_SWAP][cut as usize],on,1);
        // For each fragment of a counted split, whether its parent held both specialists.
        let mut parent=std::collections::HashMap::new();
        let mut done=0;
        while q.tick<1000 && q.alive>0 {
            let held=both18(&q);
            let was:std::collections::HashMap<_,_>=q.cells.iter().flatten().map(|c|(c.id,c.body)).collect();
            q.step();
            for f in q.obs.pending.iter().filter(|f|f.tick==q.tick) { for p in &f.pieces {
                let from=q.cells.iter().flatten().filter(|c|c.body==p.0).find_map(|c|was.get(&c.id)).unwrap();
                parent.insert(p.0,held.contains(from));
            }}
            for e in &q.obs.events[done..] { t[8]+=u64::from(parent[&e[4]]); }
            done=q.obs.events.len();
            lives.see(&q);
            let (n,d)=divided14(&q);
            t[4]+=n as u64; t[5]+=d as u64;
            for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {t[6]+=g.size as u64} }
        }
        for (s,v) in t.iter_mut().zip([q.obs.paired as u64,q.births as u64,q.alive as u64,q.study.converted]) {*s+=v}
        t[7]=t[7].max(q.obs.depth as u64);
        t[9]+=q.obs.splits as u64; t[10]+=q.obs.rejected as u64;
        t[11]=t[11].max(q.obs.intact_max as u64);
        lives.now.clear();
    }
    let n=tally16(&lives);
    println!("GARDEN{seed},{line},{assay},{},{}",t.map(|x|x.to_string()).join(","),n.map(|x|x.to_string()).join(","));
    (t[4],t[5])
}

// Stage one is 15.0 line 3. Lines are numbered 0 to 3, stage one is 4.
fn trials18(seed:u32, second:bool, shrink:u32) {
    let Some(wild)=wild15(seed) else {return};
    let Some(first)=evolve15(seed,3,&wild,shrink) else {return};
    garden18(seed,4,0,&first,false,false);
    if !second {return}
    for line in 0..4 {
        let Some(pop)=line18(seed,line,&first,100/shrink) else {continue};
        let on=LINES18[line].1;
        garden18(seed,line,0,&pop,false,on);
        garden18(seed,line,1,&pop,true,on);
        if on {garden18(seed,line,2,&pop,false,false)}
        if line!=1 {continue}
        for k in 0..8 { for side in 0..2 {
            let mut q=meet16([&pop[2*k],&pop[2*k]],mix9(seed,1850+k as u32),RELAY|TRADE|TWIN_CUT,side,false);
            q.cleaving=true;
            let late=hold16(&mut q,1500,3000);
            let mut end=[0u32;2];
            for c in q.cells.iter().flatten() {end[c.root as usize-1]+=1}
            println!("MEET{seed},{k},{side},{},{},{},{},{}",late[0],late[1],end[0],end[1],digest(&q));
        }}
    }
}

#[test]
fn larger_rule_needs_larger_fragments() {
    let run=|cells:usize,left:usize,extra:usize| {
        let mut w=empty12(5,RELAY);
        w.obs.strict=true;
        w.obs.extra=extra;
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
        (w.obs.splits,w.obs.rejected)
    };
    assert_eq!(run(6,3,1),(1,0));
    assert_eq!(run(6,2,1),(0,1));
    assert_eq!(run(5,2,1),(0,1));
    assert_eq!(run(8,4,2),(1,0));
    assert_eq!(run(8,3,2),(0,1));
    assert_eq!(run(4,2,0),(1,0));
}

#[test]
fn both_specialists_are_found_per_group() {
    let mut w=empty12(5,RELAY|TRADE);
    for (k,bias) in [48,-48,48,48].into_iter().enumerate() {
        let mut g=Genome::plain();
        g.program[0]=bias;
        let mut c=Cell::new(k as u32+1,g);
        c.b=[1,4,1,4][k];
        w.cells[k]=Some(c);
    }
    w.observe();
    let id=w.cells[0].as_ref().unwrap().body;
    assert_eq!(both18(&w).into_iter().collect::<Vec<_>>(),[id]);
}

// Print the founders of one archived assay world for the live browser, with fingerprints.
fn creature18(kind:&str, seed:u32, mut world:usize) {
    let wild=wild15(seed).unwrap();
    let env=|world:usize,salt|mix9(seed ^ (world as u32) << 8,salt);
    let (a,b,at,mask,flags)=match kind {
        "divider"=>(line17(seed,1,&wild,RELAY,true,true,200).unwrap()[world%DEMES].clone(),vec![],env(world,1740),RELAY,1|4),
        "specialist"=>(evolve15(seed,3,&wild,1).unwrap()[world%DEMES].clone(),vec![],env(world,1530),RELAY|TRADE,4),
        "twins"=>{
            let p=shared16(seed,1,&wild,RELAY|FAST,true,100).unwrap()[2*world].clone();
            (p.clone(),p,mix9(seed,1650+world as u32),RELAY|FAST,2|4)
        }
        "both"=>{
            let first=evolve15(seed,3,&wild,1).unwrap();
            let pop=line18(seed,1,&first,100).unwrap();
            // World 32 asks for the assay world with the longest chain.
            if world==32 {
                world=(0..32).max_by_key(|&k|{
                    let mut q=deme18(&pop[k%DEMES],env(k,1830),RELAY|TRADE,true,1);
                    while q.tick<1000 && q.alive>0 {q.step()}
                    q.obs.depth
                }).unwrap();
            }
            (pop[world%DEMES].clone(),vec![],env(world,1830),RELAY|TRADE,1|4|8)
        }
        _=>panic!("unknown creature"),
    };
    let text=|p:&Propagule|p.iter().map(|g|format!("{:?}",g.encode())).collect::<Vec<_>>().join(",").replace(' ',"");
    let mut q=found18(&a,&b,at,mask,flags);
    let mut check=Vec::new();
    for t in [0,300,1200] {
        while q.tick<t && q.alive>0 {q.step()}
        check.push(format!("[{t},{},{}]",digest(&q),q.obs.depth));
    }
    println!("CREATURE{{\"kind\":\"{kind}\",\"source\":{seed},\"seed\":{at},\"mask\":{mask},\"flags\":{flags},\"first\":[{}],\"second\":[{}],\"check\":[{}]}}",
        text(&a),text(&b),check.join(","));
}

#[test]
fn founders_survive_encoding() {
    let mut g=Genome::plain();
    g.g[3]=-7; g.program=[1,2,3,4,5,6,7]; g.seam=[8,-9]; g.response=10; g.tuning=[11,12,13];
    g.grip=14; g.enzyme=15; g.recognition=16; g.cleave=[17,-18,19];
    g.net=vec![Link{src:2,dst:3,w:-4},Link{src:1,dst:0,w:9}];
    let p=vec![g;4];
    let flat:Vec<i32>=p.iter().flat_map(|g|g.encode()).collect();
    let mut n=flat.into_iter();
    let back:Vec<Genome>=(0..4).map(|_|Genome::decode(&mut n)).collect();
    assert!(n.next().is_none());
    assert!(p.iter().zip(&back).all(|(a,b)|a.encode()==b.encode()));
    let (mut x,mut y)=(deme18(&p,5,RELAY|TRADE,true,1),found18(&back,&[],5,RELAY|TRADE,1|4|8));
    let (mut u,mut v)=(meet16([&p,&p],6,RELAY|FAST,0,true),found18(&back,&back,6,RELAY|FAST,2|4));
    for _ in 0..200 {x.step();y.step();u.step();v.step()}
    assert_eq!((digest(&x),digest(&u)),(digest(&y),digest(&v)));
}
