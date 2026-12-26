// 19.0. No scores and no chosen parents. Compiled with the arena12 and primordia13 to primordia19 flags.
// Arms. 0 open basins left alone. The others are short-lived pools: every 600 ticks all sixteen
// dry up, and each new pool gets one group drawn by lot from every mature group of at least
// `least` cells anywhere. 1 any group, 2 bodies of six, 3 as 2 with exchange blocked,
// 4 as 2 but started from the unbred ancestor.
const LEAST19: [usize; 5] = [0,2,6,6,6];

fn report19(seed:u32, arm:usize, period:u32, land:&[World]) {
    let mut t=[0u64;7];
    for q in land {
        let (n,d)=divided14(q);
        t[0]+=u64::from(q.alive>0); t[1]+=q.alive as u64; t[2]+=n as u64; t[3]+=d as u64;
        for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {t[4]+=g.size as u64; t[5]+=u64::from(g.size>=6)} }
    }
    let gene:i64=land.iter().flat_map(|q|q.cells.iter().flatten()).map(|c|c.dna.cleave[1] as i64).sum();
    println!("LAND{seed},{arm},{period},{},{gene}",t[..6].iter().map(|x|x.to_string()).collect::<Vec<_>>().join(","));
}

fn open19(seed:u32, arm:usize, start:&[Propagule], periods:u32)->Option<Vec<Propagule>> {
    let mask=RELAY|TRADE|if arm==3 {NO_SWAP} else {0};
    let mut rng=Dice(mix9(seed,1900+arm as u32).max(1));
    // Arms 1 to 4 share pool environments. Lots differ, because the groups do.
    let found=|pop:&[Propagule],g:u32|pop.iter().enumerate()
        .map(|(k,p)|deme18(p,mix9(seed ^ (g*16+k as u32) << 8,1920),mask,true,1)).collect::<Vec<_>>();
    let mut land=found(start,0);
    for g in 1..=periods {
        for q in &mut land { for _ in 0..600 { if q.alive==0 {break} q.step(); } }
        report19(seed,arm,g,&land);
        if arm==0 {continue}
        let mut groups=Vec::new();
        for (k,q) in land.iter().enumerate() { for (id,x) in &q.obs.prev { if x.size>=LEAST19[arm] && x.age>=5 {groups.push((k,*id))} } }
        if groups.is_empty() {println!("LOST{seed},{arm}");return None}
        let pop:Vec<_>=(0..DEMES).map(|_|{
            let (from,id)=groups[rng.draw(groups.len() as u32) as usize];
            sample13(&land[from],Some(id),&mut rng).unwrap()
        }).collect();
        if g==periods {return Some(pop)}
        land=found(&pop,g);
    }
    // Open basins give one group each, drawn by lot. Empty ones give none.
    let pop:Vec<_>=land.iter().filter_map(|w|sample13(w,None,&mut rng)).collect();
    if pop.is_empty() {println!("LOST{seed},{arm}");return None}
    Some(pop)
}

// 32 unseen worlds of 1000 ticks. Assays: 0 as evolved, 1 exchange cut, both by the six-cell
// rule. 2 as evolved and 3 release disabled, both by the four-cell rule.
fn garden19(seed:u32, arm:usize, pop:&[Propagule]) {
    for (assay,(cut,on,extra)) in [(0,true,1),(NO_SWAP,true,1),(0,true,0),(0,false,0)].into_iter().enumerate() {
        let mut t=[0u64;8];
        for k in 0..32usize {
            let mut q=deme18(&pop[k%pop.len()],mix9(seed ^ (k as u32) << 8,1940),RELAY|TRADE|cut,on,extra);
            while q.tick<1000 && q.alive>0 {
                q.step();
                let (n,d)=divided14(&q);
                t[3]+=n as u64; t[4]+=d as u64;
                for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {t[5]+=g.size as u64} }
            }
            for (s,v) in t.iter_mut().zip([q.obs.paired as u64,q.births as u64,q.alive as u64]) {*s+=v}
            t[6]=t[6].max(q.obs.depth as u64);
            t[7]+=u64::from(q.alive>0);
        }
        println!("GARDEN{seed},{arm},{assay},{}",t.map(|x|x.to_string()).join(","));
    }
}

// Prepare one source as in 18.0. Returns the ancestor and the bred six-cell line.
fn breed19(seed:u32, shrink:u32)->Option<(Vec<Propagule>,Vec<Propagule>)> {
    let wild=wild15(seed)?;
    let first=evolve15(seed,3,&wild,shrink)?;
    let share=|pop:&[Propagule],on:bool| {
        let (mut n,mut d)=(0,0);
        for k in 0..32usize {
            let mut q=deme18(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1830),RELAY|TRADE,on,1);
            while q.tick<1000 && q.alive>0 { q.step(); let (a,b)=divided14(&q); n+=a; d+=b; }
        }
        println!("SCREEN{seed},{},{n},{d}",u8::from(on));
        // Shortened runs only exercise the code, so they skip the screen.
        shrink>1 || (n>0 && 10*d>=n)
    };
    if !share(&first,false) {return None}
    let made=line18(seed,1,&first,100/shrink)?;
    if !share(&made,true) {return None}
    Some((wild,made))
}

fn trials19(seed:u32, second:bool, shrink:u32) {
    let Some((wild,made))=breed19(seed,shrink) else {return};
    println!("READY{seed}");
    if !second {return}
    garden19(seed,5,&made);
    let mut calm=None;
    for arm in 0..5 {
        let Some(pop)=open19(seed,arm,if arm==4 {&wild} else {&made},100/shrink) else {continue};
        garden19(seed,arm,&pop);
        if arm==0 {calm=Some(pop)}
    }
    // Meetings in the trade-off world, 3000 ticks, no transfers.
    // 0 open-basin survivors against their solitary twins, 1 against the bred line.
    let Some(calm)=calm else {return};
    for test in 0..2 { for k in 0..8 { for side in 0..2 {
        let x=&calm[2*k%calm.len()];
        let y=if test==0 {x} else {&made[2*k]};
        let mut q=meet16([x,y],mix9(seed,1950+k as u32),RELAY|TRADE,side,test==0);
        q.cleaving=true;
        let late=hold16(&mut q,1500,3000);
        let mut end=[0u32;2];
        for c in q.cells.iter().flatten() {end[c.root as usize-1]+=1}
        println!("MEET{seed},{test},{k},{side},{},{},{},{},{}",late[0],late[1],end[0],end[1],digest(&q));
    }}}
}

// Follow-up. Open basins for 300,000 ticks, with exchange open or blocked. The first 60,000
// ticks with exchange open repeat arm 0.
fn long19(seed:u32, shrink:u32) {
    let Some((_,made))=breed19(seed,shrink) else {return};
    for blocked in 0..2 {
        let mask=RELAY|TRADE|[0,NO_SWAP][blocked];
        let mut land:Vec<_>=made.iter().enumerate()
            .map(|(k,p)|deme18(p,mix9(seed ^ (k as u32) << 8,1920),mask,true,1)).collect();
        for g in 1..=500/shrink {
            for q in &mut land { for _ in 0..600 { if q.alive==0 {break} q.step(); } }
            if g%10==0 { print!("LONG"); report19(seed,blocked,g,&land); }
        }
    }
}

// Founders left by the open basins of one source, for the live browser.
fn creature19(seed:u32, world:usize) {
    let (_,made)=breed19(seed,1).unwrap();
    let pop=open19(seed,0,&made,100).unwrap();
    let p=&pop[world%pop.len()];
    let at=mix9(seed ^ (world as u32) << 8,1940);
    let mut q=found18(p,&[],at,RELAY|TRADE,1|4|8);
    let mut check=Vec::new();
    for t in [0,300,1200] {
        while q.tick<t && q.alive>0 {q.step()}
        let (n,d)=divided14(&q);
        eprintln!("tick {t} alive {} groups {n} divided {d}",q.alive);
        check.push(format!("[{t},{},{}]",digest(&q),q.obs.depth));
    }
    let text=p.iter().map(|g|format!("{:?}",g.encode())).collect::<Vec<_>>().join(",").replace(' ',"");
    println!("CREATURE{{\"kind\":\"open\",\"source\":{seed},\"seed\":{at},\"mask\":{},\"flags\":13,\"first\":[{text}],\"second\":[],\"check\":[{}]}}",
        RELAY|TRADE,check.join(","));
}

#[test]
fn open_worlds_repeat_and_keep_founder_numbers() {
    let mut g=Genome::plain();
    g.g[0]=40; g.seam=[40,0];
    let start=vec![vec![g;4];DEMES];
    let a=open19(7,1,&start,3).unwrap();
    let b=open19(7,1,&start,3).unwrap();
    let flat=|p:&Vec<Propagule>|p.iter().flatten().flat_map(|g|g.encode()).collect::<Vec<_>>();
    assert_eq!(flat(&a),flat(&b));
    assert!(a.iter().all(|p|p.len()==FOUNDERS));
    let c=open19(7,0,&start,2).unwrap();
    assert!(!c.is_empty() && c.len()<=DEMES);
}
