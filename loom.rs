// The first flag enables observation only. No lineage statistic enters the dynamics.
const LOOM: u32 = 1 << 23;
const PROGRAM: u32 = 1 << 24;
const NO_GATE: u32 = 1 << 25;
const SILENT: u32 = 1 << 26;
const EXTRA: usize = 64 + N*36;

impl Cell {
    fn tune(&self, mask:u32, k:usize) -> i32 {
        if mask & PROGRAM == 0 || (self.tag && mask & SILENT != 0)
            || (k == 0 && mask & NO_GATE != 0)
            || (mask & TWIN_MUTE != 0 && self.root == 2) { return 0; }
        self.dna.tuning[k] * self.mark / 64
    }
    fn activity(&self) -> u32 {
        match (self.exports.count_ones(), self.divisions) {
            (2.., 0) => 1,
            (0, 1..) => 2,
            _ => 0,
        }
    }
}

#[derive(Clone, Default)]
struct Pattern {
    seen: bool,
    prior: u32,
    counted: bool,
}
#[derive(Clone, Default)]
struct Survey {
    groups:u32, eligible:u32, repeats:u32, best:u32, tick:u32, id:u32,
    sample:u32, sample_tick:u32,
}
impl Survey {
    fn update(&mut self, id:u32, p:&mut Pattern, tick:u32) {
        if p.seen && p.prior>0 && !p.counted {
            p.counted=true;
            self.repeats+=1;
            if p.prior>self.best {
                self.best=p.prior;
                self.tick=tick;
                self.id=id;
            }
        }
    }
}

#[cfg(not(target_arch="wasm32"))]
fn loom(panel:usize, seed:u32, ticks:u32) {
    assert!(panel<8);
    let mask=REEF|RESPONSIVE|UNCAPPED|LOOM
        | [0,PROGRAM,PROGRAM|NO_GATE,PROGRAM|NO_SWAP][panel%4]
        | if panel>=4 { FAST } else { 0 };
    let mut w=World::new(seed,mask,Genome::plain());
    let mut assay=vec![0u64;9];
    while w.tick<ticks && w.alive>0 {
        w.step();
        let s=&w.obs.survey;
        if s.sample_tick==w.tick {
            assay=vec![w.tick as u64,s.sample as u64,w.obs.prev.iter().find(|x|x.0==s.sample).unwrap().1.size as u64];
            for silent in [false,true] {
                let mut q=w.clone();
                q.mark(s.sample);
                if silent { q.mask|=SILENT; }
                let mut total=0;
                for _ in 0..600 {
                    q.step();
                    let n=q.tagged_counts().0;
                    total+=n;
                    if n==0 {break}
                }
                let (n,g)=q.tagged_counts();
                assay.extend([total as u64,n as u64,g as u64]);
            }
        }
    }
    let o=&w.obs;
    let s=&o.survey;
    let mut row=vec![panel as u64,seed as u64,mask as u64,w.tick as u64,w.generation as u64,
        w.alive as u64,w.births as u64,o.paired as u64,o.depth as u64,o.intact_pairs as u64,
        o.intact_max as u64,s.groups as u64,s.eligible as u64,s.repeats as u64,s.best as u64,
        s.tick as u64,s.id as u64,digest(&w) as u64,o.intact_tick as u64];
    row.extend(assay);
    println!("DATA{}",row.iter().map(u64::to_string).collect::<Vec<_>>().join(","));
}

#[test]
fn separate_actions_and_lineage() {
    let mut c=Cell::new(1,Genome::plain());
    c.exports=3;
    assert_eq!(c.activity(),1);
    c.divisions=1;
    assert_eq!(c.activity(),0);
    c.exports=0;
    assert_eq!(c.activity(),2);
    c.mark=-32;
    c.dna.tuning=[32,16,-32];
    assert_eq!(c.tune(PROGRAM,0),-16);
    assert_eq!(c.tune(PROGRAM|NO_GATE,0),0);
    c.tag=true;
    assert_eq!(c.tune(PROGRAM|SILENT,2),0);
    let mut s=Survey::default();
    let mut p=Pattern{seen:true,..Default::default()};
    s.update(5,&mut p,9);
    assert_eq!(s.best,0);
    p.prior=2;
    s.update(5,&mut p,10);
    s.update(5,&mut p,11);
    assert_eq!((s.best,s.repeats,s.tick),(2,1,10));
}

// Bond release. A cell weighs its energy, its number of bonds and its developmental mark
// with three heritable genes. Each cell picks at most one bond, the one whose far side is
// most willing, and it opens only if both sides pick each other and both exceed 16.
// Genes start at zero, so nothing is released until they evolve.
impl Cell {
    fn willing(&self) -> i32 {
        let w = self.dna.cleave;
        w[0] * (self.e - 90) / 32 + w[1] * (2 * self.b.count_ones() as i32 - 3) + w[2] * self.mark / 32
    }
}
impl World {
    fn releases(&self) -> [u8; N] {
        let mut out = [0; N];
        if !self.cleaving {
            return out;
        }
        let mut drive = [i32::MIN; N];
        for (i, c) in self.cells.iter().enumerate() {
            if let Some(c) = c { drive[i] = c.willing() }
        }
        let mut choice = [4; N];
        for (i, c) in self.cells.iter().enumerate() {
            let Some(c) = c else { continue };
            if drive[i] <= 16 { continue }
            let mut top = 16;
            for d in 0..4 {
                if c.b & (1 << d) != 0 && drive[near(i, d)] > top {
                    top = drive[near(i, d)];
                    choice[i] = d;
                }
            }
        }
        for i in 0..N {
            let d = choice[i];
            if d < 4 && choice[near(i, d)] == d ^ 2 { out[i] |= 1 << d }
        }
        out
    }
}

// Evolved founders for the live browser, 18.0. A genome is a flat list of integers:
// 35 traits, the number of regulatory links, then source, target and weight of each.
impl Genome {
    #[allow(dead_code)]
    fn encode(&self) -> Vec<i32> {
        let mut v: Vec<i32> = self.g.into_iter().chain(self.program).chain(self.seam).chain([self.response])
            .chain(self.tuning).chain([self.grip, self.enzyme, self.recognition]).chain(self.cleave).collect();
        v.push(self.net.len() as i32);
        for l in &self.net { v.extend([l.src as i32, l.dst as i32, l.w]) }
        v
    }
    #[allow(dead_code)]
    fn decode(v: &mut impl Iterator<Item = i32>) -> Self {
        let mut n = || v.next().unwrap_or(0);
        let mut g = Genome::plain();
        g.g.fill_with(&mut n);
        g.program.fill_with(&mut n);
        g.seam.fill_with(&mut n);
        g.response = n();
        g.tuning.fill_with(&mut n);
        g.grip = n();
        g.enzyme = n();
        g.recognition = n();
        g.cleave.fill_with(&mut n);
        g.net = (0..n()).map(|_| Link { src: n() as usize, dst: n() as usize, w: n() }).collect();
        g
    }
}
