fn all_groups(w:&World,seed:u32)->World {
    let mut q=empty12(seed,w.mask);
    let mut ids:Vec<_>=w.obs.prev.iter().filter(|(_,g)|g.size>=2 && g.age>=5)
        .map(|x|x.0).collect();
    let mut rng=Dice(mix9(seed,73).max(1));
    let mut chosen=Vec::new();
    while !ids.is_empty() && chosen.len()<N {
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


fn track(mut q:World,seed:u32,mode:usize,side:usize){
    let mut x=[[0u64;10];2];
    for round in 1..=8 {
        let start=q.obs.events.len();
        let initial=q.obs.splits;
        for _ in 0..400 {
            if q.alive==0 {break}
            let uid=q.uid;
            q.step();
            for c in q.cells.iter().flatten(){
                let z=&mut x[(c.root-1) as usize];
                z[0]+=1;
                z[1]+=(c.id>uid) as u64;
            }
            let roles=q.roles_now();
            for (i,(_,g)) in q.obs.prev.iter().enumerate(){
                if g.root!=0 && g.size>=2 && g.age>=5 {
                    let z=&mut x[(g.root-1) as usize];
                    z[2]+=1;
                    z[3]+=g.size as u64;
                    z[4]+=(roles[i]==3) as u64;
                }
            }
        }
        for e in &q.obs.events[start..] {x[(e[2]-1) as usize][5]+=1}
        for j in 0..2 {
            x[j][6]+=q.obs.attempts[j] as u64;
            x[j][7]=q.cells.iter().flatten().filter(|c|c.root==j as u32+1).count() as u64;
            if round==1 {x[j][8]=x[j][5];x[j][9]=x[j][2];}
        }
        assert_eq!(q.obs.splits-initial,q.obs.attempts.iter().sum::<u32>());
        q.obs.attempts=[0;2];
        if round<8 && mode!=1 {
            let env=mix9(seed,round+812);
            q=if mode==2 {all_groups(&q,env)} else {passage12(&q,env)};
        }
    }
    for j in 0..2 {println!("FIT{seed},{mode},{side},{j},{}",x[j].map(|i|i.to_string()).join(","));}
}
fn study(seed:u32){
    let mut w=World::new(seed,RELAY,Genome::plain());
    while w.alive>0 && w.tick<80000{
        w.step();
        if w.tick<24000 {continue}
        if let Some((a,b))=w.relay_pair(){
            for mode in 0..4 {
                for side in 0..2 {
                    let flags=RELAY|PATCH12|if mode==3 {NO_SWAP} else {0};
                    track(start12(&w,[a,b],mix9(seed,812),flags,side),seed,mode,side);
                }
            }
            return;
        }
    }
    println!("MISS{seed}");
}
