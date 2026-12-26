// 17.0. Compiled with the arena12 and primordia13 to primordia17 flags.
fn deme17(p:&Propagule, seed:u32, mask:u32, on:bool)->World {
    let mut q=deme15(p,seed,mask,true);
    q.cleaving=on;
    q
}

#[test]
fn release_needs_agreement() {
    let row=|n:usize,genes:[i32;3],on:bool| {
        let mut w=empty12(5,RELAY);
        w.cleaving=on;
        for k in 0..n {
            let mut g=Genome::plain();
            g.g[2]=64; g.seam=[64,0]; g.cleave=genes;
            let mut c=Cell::new(k as u32+1,g);
            c.root=1;
            c.b=u8::from(k+1<n)|if k>0 {4} else {0};
            w.cells[k]=Some(c);
        }
        w.links();
        (0..n).map(|k|w.cells[k].as_ref().unwrap().b&1).collect::<Vec<_>>()
    };
    assert_eq!(row(4,[0;3],true),[1,1,1,0]);
    assert_eq!(row(4,[0,32,0],false),[1,1,1,0]);
    assert_eq!(row(4,[0,32,0],true),[1,0,1,0]);
    assert_eq!(row(3,[0,32,0],true),[1,1,0]);
    assert_eq!(row(5,[0,32,0],true).iter().sum::<u8>(),3);
}

// One breeding line. Clean score from 16.0, or summed body-chain depth as in 15.0.
fn line17(seed:u32, line:u32, wild:&[Propagule], mask:u32, clean:bool, on:bool, generations:u32)->Option<Vec<Propagule>> {
    let mut pop=wild.to_vec();
    // Both lines of a pair use the same draws and the same environments.
    let mut rng=Dice(mix9(seed,1700+line/2).max(1));
    for g in 0..generations {
        let mut next=Vec::new();
        let (mut mature,mut split)=(0,0);
        for (k,p) in pop.iter().enumerate() {
            let mut q=deme17(p,mix9(seed ^ (g*16+k as u32) << 8,1720),mask,on);
            for _ in 0..600 { if q.alive==0 {break} q.step(); }
            let (n,d)=divided14(&q);
            mature+=n; split+=d;
            next.push(q);
        }
        let scores:Vec<u32>=next.iter().map(|q|if clean {100000*q.obs.paired/(q.obs.splits+q.obs.rejected+30)} else {score14(q,Rule::Depths)}).collect();
        let able:Vec<_>=(0..DEMES).filter(|&k|next[k].obs.prev.iter().any(|(_,x)|x.size>=2 && x.age>=5)).collect();
        let picked=choose13(&scores,&able,true,&mut rng);
        let genes:Vec<_>=(0..3).map(|j|pop.iter().flatten().map(|x|x.cleave[j]).sum::<i32>().to_string()).collect();
        println!("LINE{seed},{line},{g},{},{},{},{},{},{},{mature},{split},{}",scores.iter().sum::<u32>(),able.len(),
            next.iter().map(|q|q.obs.paired).sum::<u32>(),next.iter().map(|q|q.obs.splits).sum::<u32>(),
            next.iter().map(|q|q.obs.rejected).sum::<u32>(),next.iter().map(|q|q.obs.depth).max().unwrap(),genes.join(","));
        if picked.is_empty() {println!("LOST{seed},{line}");return None}
        for k in 0..DEMES { pop[k]=sample13(&next[picked[k%picked.len()]],None,&mut rng).unwrap(); }
    }
    Some(pop)
}

fn trials17(seed:u32, shrink:u32) {
    let Some(wild)=wild15(seed) else {return};
    // 0,1 Relay without and with release. 2,3 the trade-off world, the same way.
    let lines:Vec<_>=(0..4).map(|k|line17(seed,k,&wild,RELAY|[0,TRADE][k as usize/2],k<2,k%2==1,[200,100][k as usize/2]/shrink)).collect();

    // Assay 2 is line 1 with release disabled, so the same genomes lose only that ability.
    for assay in 0..3 {
        let Some(pop)=&lines[assay.min(1)] else {continue};
        if assay==2 && lines[1].is_none() {continue}
        for k in 0..64 {
            let mut q=deme17(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1740),RELAY,assay==1);
            let mut f=Fates::default();
            let (mut cells,mut groups)=(0u64,0u64);
            while q.tick<2000 && q.alive>0 {
                q.step();
                f.see(&q);
                for (_,g) in &q.obs.prev { if g.size>=2 && g.age>=5 {cells+=g.size as u64; groups+=1;} }
            }
            println!("CHAIN{seed},{assay},{k},{},{},{},{},{},{},{},{cells},{groups},{},{}",q.tick,q.alive,q.obs.paired,q.obs.depth,
                q.obs.intact_max,q.obs.splits,q.obs.rejected,f.count.map(|x|x.to_string()).join(","),digest(&q));
        }
    }

    // Line 1 against founders of the same genomes with release genes set to zero.
    if let Some(pop)=&lines[1] { for k in 0..8 { for side in 0..2 {
        let mut plain=pop[2*k].clone();
        for g in &mut plain {g.cleave=[0;3]}
        let mut q=meet16([&pop[2*k],&plain],mix9(seed,1750+k as u32),RELAY|FAST,side,false);
        q.cleaving=true;
        let late=hold16(&mut q,1500,3000);
        let mut end=[0u32;2];
        for c in q.cells.iter().flatten() {end[c.root as usize-1]+=1}
        println!("MEET{seed},{k},{side},{},{},{},{},{}",late[0],late[1],end[0],end[1],digest(&q));
    }}}

    for on in 0..2 { if let Some(pop)=&lines[2+on] { for cut in 0..2 {
        let mut lives=Lives::default();
        let mut t=[0u64;6];
        for k in 0..32 {
            let mut q=deme17(&pop[k%DEMES],mix9(seed ^ (k as u32) << 8,1730),RELAY|TRADE|[0,NO_SWAP][cut],on==1);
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
        println!("GARDEN{seed},{on},{cut},{},{}",t.map(|x|x.to_string()).join(","),n.map(|x|x.to_string()).join(","));
    }}}
}

fn film17(seed:u32, world:usize) {
    let pop=line17(seed,1,&wild15(seed).unwrap(),RELAY,true,true,200).unwrap();
    println!("{}",film_chain(deme17(&pop[world%DEMES],mix9(seed ^ (world as u32) << 8,1740),RELAY,true),seed,world).replace("Evolved line 2","Release line"));
}

#[test]
fn zero_genes_change_nothing_at_once() {
    // With release enabled but every gene at zero, no bond opens.
    let mut g=Genome::plain();
    g.g[0]=40; g.seam=[40,0];
    let p=vec![g;4];
    let mut q=deme17(&p,77,RELAY,true);
    for _ in 0..200 {
        for c in q.cells.iter_mut().flatten() {c.dna.cleave=[0;3]}
        assert!(q.releases().iter().all(|&x|x==0));
        q.step();
    }
}
