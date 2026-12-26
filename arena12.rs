// Two ancestry labels share one basin. No activity score enters the dynamics.
fn empty12(seed:u32,mask:u32)->World {
    let mut q=World::new(seed,mask,Genome::plain());
    q.cells.fill(None);
    q.uid=0;
    q.alive=0;
    q
}

fn start12(w:&World, pair:[u32;2], seed:u32, mask:u32, side:usize)->World {
    let mut q=empty12(seed,mask);
    for arm in 0..2 {
        let start=7*W+1+12*(arm^side);
        for (k,c) in w.cells.iter().flatten().filter(|c|c.body==pair[arm]).enumerate(){
            q.uid+=1;
            let mut d=Cell::new(q.uid,c.dna.clone());
            d.root=1+arm as u32;
            q.cells[start+k]=Some(d);
        }
    }
    q.observe();
    q
}

// Uniform sampling without replacement from all mature groups, including mixed ones.
// Preserve spatial geometry and internal state. No reseeding after extinction.
fn passage12(w:&World,seed:u32)->World {
    let mut q=empty12(seed,w.mask);
    let mut ids:Vec<_>=w.obs.prev.iter().filter(|(_,g)|g.size>=2 && g.age>=5)
        .map(|x|x.0).collect();
    let mut rng=Dice(mix9(seed,73).max(1));
    let mut chosen=Vec::new();
    while !ids.is_empty() && chosen.len()<6 {
        let k=rng.draw(ids.len() as u32) as usize;
        chosen.push(ids.swap_remove(k));
    }
    for (i,c) in w.cells.iter().enumerate(){
        if let Some(c)=c {
            if chosen.contains(&c.body){
                let mut d=c.clone();
                q.uid+=1;
                d.id=q.uid; d.body=0; d.slot=0;
                d.exports=0; d.divisions=0;
                q.cells[i]=Some(d);
            }
        }
    }
    q.observe();
    q
}

#[cfg(not(target_arch="wasm32"))]
fn contest12(mut q:World, seed:u32, mode:u32, side:usize) {
    for round in 1..=8 {
        let mut counts=[0u32;11];
        for _ in 0..400 {
            if q.alive==0 {break}
            q.step();
            let roles=q.roles_now();
            for (k,(_,g)) in q.obs.prev.iter().enumerate(){
                if g.size>=2 && g.age>=5 {
                    let a=g.root as usize;
                    counts[4+a]+=1;
                    if roles[k]==3 {counts[7+a]+=1;}
                }
            }
        }
        for e in &q.obs.events {counts[(e[2]-1) as usize]+=1;}
        for c in q.cells.iter().flatten(){counts[1+c.root as usize]+=1;}
        counts[10]=q.births;
        assert_eq!(counts[0]+counts[1],q.obs.paired);
        let env=mix9(seed,round+812);
        let mut next=passage12(&q,env);
        let mut carry=[0,0];
        for c in next.cells.iter().flatten(){carry[(c.root-1) as usize]+=1;}
        println!("ARENA{seed},{mode},{side},{round},{},{},{},{}",counts.map(|x|x.to_string()).join(","),carry[0],carry[1],digest(&q));
        std::mem::swap(&mut q,&mut next);
    }
}

#[cfg(not(target_arch="wasm32"))]
fn arena12(seed:u32) {
    let mut w=World::new(seed,RELAY,Genome::plain());
    while w.alive>0 && w.tick<80000 {
        w.step();
        if w.tick<24000 {continue}
        if let Some((a,b))=w.relay_pair(){
            println!("PAIR{seed},{},{a},{b}",w.tick);
            for (mode,flags) in [EVEN12,PATCH12,EVEN12|NO_SWAP,PATCH12|NO_SWAP].into_iter().enumerate(){
                for side in 0..2 {
                    let q=start12(&w,[a,b],mix9(seed,812),RELAY|flags,side);
                    contest12(q,seed,mode as u32,side);
                }
            }
            return;
        }
    }
    println!("MISS{seed},{}",w.tick);
}

#[test]
fn equal_nominal_supply12(){
    for mask in [EVEN12,PATCH12] {
        let (mut a,mut b)=(0,0);
        for i in 0..N {let (x,y)=supply12(i,mask,0);a+=x;b+=y;}
        assert_eq!((a,b),(3*N as i32,3*N as i32));
    }
}

#[test]
fn transfer12_preserves_mixed_groups_and_extinction(){
    let mut q=empty12(123,RELAY);
    assert_eq!(passage12(&q,44).alive,0);
    for i in 0..2 {
        let mut c=Cell::new(i as u32+1,Genome::plain());
        c.b=[1,4][i]; q.cells[i]=Some(c);
    }
    for _ in 0..7 {q.observe();}
    let p=passage12(&q,44);
    assert_eq!(p.alive,2);
    assert_eq!(p.obs.prev[0].1.root,0);
}

// Flags: 1 bond release, 2 second line cannot bond, 4 body rule, 8 and 16 larger fragments.
#[allow(dead_code)]
fn found18(first: &[Genome], second: &[Genome], seed: u32, mask: u32, flags: u32) -> World {
    let mut q = empty12(seed, mask);
    for (arm, group) in [first, second].into_iter().enumerate() {
        for (k, g) in group.iter().enumerate() {
            q.uid += 1;
            let mut c = Cell::new(q.uid, g.clone());
            c.root = 1 + arm as u32;
            c.tag = flags & 2 != 0 && arm == 1;
            q.cells[7 * W + if second.is_empty() { 10 } else { 4 + 12 * arm } + k] = Some(c);
        }
    }
    q.cleaving = flags & 1 != 0;
    q.isolate = flags & 2 != 0;
    q.observe();
    q.obs.strict = flags & 4 != 0;
    q.obs.extra = (flags >> 3 & 3) as usize;
    q
}
