// Relay transplants never import the donor field, observer or random streams.
const RELAY: u32 = REEF | RESPONSIVE | UNCAPPED | LOOM | PROGRAM;

impl World {
    fn roles_now(&self) -> [u32; N] {
        let mut roles = [0; N];
        for c in self.cells.iter().flatten() {
            if c.body != 0 { roles[c.slot] |= c.activity(); }
        }
        roles
    }

    fn relay_pair(&self) -> Option<(u32,u32)> {
        let roles = self.roles_now();
        let mut area = [4; N];
        for (i,c) in self.cells.iter().enumerate() {
            if let Some(c) = c { area[c.slot] = area[c.slot].min(region(i)); }
        }
        let groups = &self.obs.prev;
        for (i,(a,g)) in groups.iter().enumerate() {
            if roles[i]!=3 || g.root==0 || g.age<5 || !(3..=10).contains(&g.size) { continue; }
            for (j,(b,h)) in groups.iter().enumerate() {
                if !h.pattern.seen && roles[j]!=3 && h.root!=0 && h.age>=5
                    && g.size==h.size && g.age.ilog2()==h.age.ilog2() && area[i]==area[j] {
                    return Some((*a,*b));
                }
            }
        }
        None
    }

    fn transplant(&self, body:u32, env:u32, mode:u32) -> Option<World> {
        if body==0 || mode>2 { return None; }
        let mut donor:Vec<_> = self.cells.iter().enumerate().filter_map(|(i,c)|
            c.as_ref().filter(|x|x.body==body).map(|x|(i,x))).collect();
        if donor.is_empty() { return None; }
        if mode==2 {
            let k=mix9(env,91) as usize % donor.len();
            donor=vec![donor[k]];
        }
        let mut q=World::new(env,self.mask,Genome::plain());
        q.cells.fill(None);
        q.alive=donor.len();
        q.uid=q.alive as u32;
        let x=donor.iter().map(|(i,_)|i%W).min()?;
        let y=donor.iter().map(|(i,_)|i/W).min()?;
        let width=donor.iter().map(|(i,_)|i%W).max()?+1-x;
        let height=donor.iter().map(|(i,_)|i/W).max()?+1-y;
        let ox=(mix9(env,11) as usize % (W-width+1)).min(W-width);
        let oy=mix9(env,23) as usize % (H-height+1);
        for (k,(i,c)) in donor.into_iter().enumerate() {
            let id=k as u32+1;
            let mut d=if mode==0 {c.clone()} else {Cell::new(id,c.dna.clone())};
            d.id=id; d.root=1; d.gen=0; d.tag=false; d.body=0; d.slot=0;
            d.exports=0; d.divisions=0; d.source=0;
            q.cells[(oy+i/W-y)*W+ox+i%W-x]=Some(d);
        }
        q.observe();
        Some(q)
    }

    fn active_group(&self) -> u32 {
        let roles=self.roles_now();
        for (k,(id,g)) in self.obs.prev.iter().enumerate() {
            if g.age>=5 && g.root!=0 && roles[k]==3 { return *id; }
        }
        0
    }
}

#[cfg(not(target_arch="wasm32"))]
fn relay(seed:u32) {
    let mut w=World::new(seed,RELAY,Genome::plain());
    while w.alive>0 && w.tick<80000 {
        w.step();
        if w.tick<24000 {continue}
        let Some((a,b))=w.relay_pair() else {continue};
        for r in 0..4 {
            let env=500000+4*seed+r;
            for mode in 0..3 {
                for (arm,body) in [a,b].into_iter().enumerate() {
                    let g=&w.obs.prev.iter().find(|x|x.0==body).unwrap().1;
                    let mut q=w.transplant(body,env,mode).unwrap();
                    let founders=q.uid;
                    let (mut turnover,mut first,mut duration,mut exposure)=(0,0,0,0);
                    let mut end_founders=founders;
                    for t in 1..=1200 {
                        if q.alive==0 {break}
                        q.step();
                        if end_founders>0 {
                            end_founders=q.cells.iter().flatten().filter(|c|c.id<=founders).count() as u32;
                            if end_founders==0 && q.alive>0 { turnover=t; }
                        }
                        if t>616 {
                            exposure+=q.alive as u32;
                            if turnover>0 && turnover<=600 && q.active_group()!=0 {
                                if first==0 {first=t}
                                duration+=1;
                            }
                        }
                    }
                    let row=[seed,w.tick,body,arm as u32,g.size as u32,g.age,env,mode,founders,turnover,first,duration,exposure,q.alive as u32,end_founders,q.births,q.obs.intact_max,q.obs.survey.best,digest(&q)];
                    println!("DATA{}",row.map(|x|x.to_string()).join(","));
                }
            }
        }
        return;
    }
    println!("MISS{},{}",seed,w.tick);
}

#[test]
fn relocation_preserves_edges_and_clears_history() {
    let mut w=World::new(4,RELAY,Genome::plain());
    w.cells.fill(None);
    for j in 0..3 {
        let mut c=Cell::new(91+j as u32,Genome::plain());
        c.b=[1,5,4][j]; c.root=91; c.exports=7;
        w.cells[N-3+j]=Some(c);
    }
    w.observe();
    let id=w.obs.prev[0].0;
    for env in 1..30 {
        for mode in 0..3 {
            let q=w.transplant(id,env,mode).unwrap();
            assert_eq!(q.alive,if mode==2 {1} else {3});
            assert_eq!(q.obs.prev.len(),if mode==1 {3} else {1});
            assert_eq!(q.tick,0);
            assert!(q.cells.iter().flatten().all(|c|c.id<=q.uid && c.activity()==0));
        }
    }
    assert!(w.transplant(0,42,1).is_none());
}
