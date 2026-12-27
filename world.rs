// PRIMORDIA 5 — all dynamics use bounded integers. No observer feedback.
use std::collections::BTreeSet;
const W: usize = 24;
const H: usize = 16;
const N: usize = W * H;
const F: usize = 7;
type Tile = [i32; F]; // light, minerals, oxygen, waste, heat, carbon, signal
fn near(i: usize, d: usize) -> usize {
    match d % 4 {
        0 => {
            if i % W + 1 < W {
                i + 1
            } else {
                i
            }
        }
        1 => {
            if i + W < N {
                i + W
            } else {
                i
            }
        }
        2 => {
            if i % W > 0 {
                i - 1
            } else {
                i
            }
        }
        _ => {
            if i >= W {
                i - W
            } else {
                i
            }
        }
    }
}
#[derive(Clone)]
struct Dice(u32);
impl Dice {
    fn draw(&mut self, n: u32) -> i32 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.0 = x;
        ((x as u64 * n as u64) >> 32) as i32
    }
}
#[derive(Clone, Copy, Default)]
struct Link {
    src: usize,
    dst: usize,
    w: i32,
}
#[derive(Clone)]
struct Genome {
    cleave: [i32; 3],
    tuning: [i32; 3],
    response: i32,
    seam: [i32; 2],
    program: [i32; 7],
    grip: i32,
    enzyme: i32,
    recognition: i32,
    g: [i32; 16],
    net: Vec<Link>,
}
impl Genome {
    fn plain() -> Self {
        Self {
            cleave: [0; 3],
            tuning: [0; 3],
            response: 0,
            g: [0; 16],
            seam: [0; 2],
            program: [0; 7],
            grip: 0,
            enzyme: 0,
            recognition: 0,
            net: vec![],
        }
    }
    fn edit(&mut self, r: &mut Dice, mate: Option<&Self>, reg: bool) {
        if r.draw(100) < 23 {
            let k = r.draw(16) as usize;
            self.g[k] = (self.g[k] + r.draw(25) - 12).clamp(-64, 64);
        }
        if !reg {
            return;
        }
        if let Some(b) = mate {
            if r.draw(100) < 5 {
                let k = r.draw(16) as usize;
                self.g[k..].copy_from_slice(&b.g[k..]);
                self.net.truncate(self.net.len() / 2);
                self.net.extend_from_slice(&b.net[b.net.len() / 2..]);
            }
        }
        let n = self.net.len();
        let i = r.draw(n as u32) as usize;
        match r.draw(100) {
            0..=3 => self.net.push(Link {
                src: r.draw(16) as usize,
                dst: r.draw(4) as usize,
                w: r.draw(65) - 32,
            }),
            4 if n > 0 => self.net.push(self.net[i]),
            5..=7 if n > 0 => {
                self.net.swap_remove(i);
            }
            8..=10 if n > 0 => self.net[i].src = r.draw(16) as usize,
            11..=14 if n > 0 => self.net[i].w = (self.net[i].w + r.draw(25) - 12).clamp(-64, 64),
            _ => (),
        }
    }
}
#[derive(Clone)]
struct Cell {
    exports: u16,
    divisions: u16,
    pool: [i32; 2],
    mark: i32,
    axis: i32,
    source: usize,
    slot: usize,
    tag: bool,
    id: u32,
    root: u32,
    gen: u32,
    age: i32,
    e: i32,
    c: i32,
    a: i32,
    dna: Genome,
    mem: [i32; 4],
    b: u8,
    stress: i32,
    job: i32,
    body: u32,
}
impl Cell {
    fn new(id: u32, dna: Genome) -> Self {
        Self {
            pool: [0; 2],
            mark: 0,
            axis: 0,
            source: 0,
            slot: 0,
            exports: 0, divisions: 0,
            tag: false,
            id,
            root: id,
            gen: 0,
            age: 0,
            e: 70,
            c: 12,
            a: 0,
            dna,
            mem: [0; 4],
            b: 0,
            stress: 0,
            job: 0,
            body: 0,
        }
    }
    fn trait_at(&self, k: usize) -> i32 {
        (self.dna.g[k] + self.mem[k % 4]).clamp(-64, 64)
    }
    fn radius(&self, d: usize) -> i32 {
        let polarity = if d % 2 == self.a as usize % 2 { 1 } else { -1 };
        32 + polarity * self.trait_at(7) / 4 - self.trait_at(3) / 8 + self.c / 12
    }
    fn regulate(&mut self, t: Tile) {
        let mut x = [0; 16];
        x[..4].copy_from_slice(&self.mem);
        for k in 0..7 {
            x[k + 4] = t[k] / 4 - 24
        }
        x[11..].copy_from_slice(&[
            self.e - 60,
            self.c - 18,
            self.stress,
            self.b.count_ones() as i32 * 16,
            32,
        ]);
        let mut y = [0; 4];
        for l in &self.dna.net {
            y[l.dst] += l.w * x[l.src]
        }
        for k in 0..4 {
            self.mem[k] = (3 * self.mem[k] + (y[k] / 32).clamp(-64, 64)) / 4
        }
    }
}
#[derive(Clone, Default)]
struct Group {
    pattern: Pattern,
    intact_depth: u32,
    spans: [usize; 2],
    tips: usize,
    age: u32,
    size: usize,
    depth: u32,
    mixed: u32,
    root: u32,
    young: u32,
    shape: usize,
}
#[derive(Clone)]
struct Split {
    intact: bool,
    tick: u32,
    parent: Group,
    pieces: Vec<(u32, usize)>,
}
#[derive(Clone, Default)]
struct Observer {
    // Body rule, 15.0. Parents need four cells and only pieces of two or more count.
    // It changes what is recorded, never what cells do.
    strict: bool,
    // Extra cells required per fragment beyond two, 18.0. Parents need twice the fragment size.
    extra: usize,
    rejected: u32,
    survey: Survey,
    intact_splits: u32,
    intact_pairs: u32,
    intact_max: u32,
    intact_tick: u32,
    intact_id: u32,
    prev: Vec<(u32, Group)>,
    spare: Vec<(u32, Group)>,
    pending: Vec<Split>,
    serial: u32,
    peak: usize,
    oldest: u32,
    splits: u32,
    paired: u32,
    depth: u32,
    singles: u32,
    mixed: u32,
    similar: u32,
    bonded: u64,
    exposure: u64,
    conflict: u64,
    transfers: u64,
    merges: u32,
    best: Option<(Genome, u32, u32)>,
    events: Vec<[u32; 6]>,
}
#[derive(Clone)]
struct World {
    drainage: Drain,
    study: Study,
    silt: [i32; N],
    washed: u32,
    released: u32,
    isolate: bool,
    // Bond release, 17.0. Off in every earlier version.
    cleaving: bool,
    tick: u32,
    seed: u32,
    mask: u32,
    r: Dice,
    env: Dice,
    grid: Vec<Tile>,
    cells: Vec<Option<Cell>>,
    uid: u32,
    births: u32,
    kills: u32,
    generation: u32,
    alive: usize,
    obs: Observer,
}
const SHIELD: u32 = 1;
const SPATIAL: u32 = 2;
const REG: u32 = 4;
const LIFE: u32 = 8;
const CONFLICT: u32 = 16;
const SOLO: u32 = 32;
const CLOSED: u32 = 64;
// One BFS queue for the entire grid. Each component occupies one span.
// Discovery and iteration order match the original nested vectors.
struct Components {
    cells: [usize; N],
    ends: [usize; N],
    count: usize,
    len: usize,
}
impl Components {
    fn iter(&self) -> impl Iterator<Item = &[usize]> {
        self.ends[..self.count].iter().scan(0, |start, &end| {
            let part = &self.cells[*start..end];
            *start = end;
            Some(part)
        })
    }
}
impl World {
    fn new(seed: u32, mask: u32, genome: Genome) -> Self {
        let mut w = World {
            drainage: Drain::default(),
            study: Study::default(),
            silt: [28; N],
            washed: 0,
            released: 0,
            isolate: false,
            cleaving: false,
            tick: 0,
            seed,
            mask,
            r: Dice(seed.max(1)),
            env: Dice((seed ^ 0xe23a41).max(1)),
            grid: vec![[140, 100, 150, 0, 100, 40, 0]; N],
            cells: vec![None; N],
            uid: 0,
            births: 0,
            kills: 0,
            generation: 0,
            alive: 36,
            obs: Observer::default(),
        };
        while w.uid < 36 {
            let i = w.r.draw(N as u32) as usize;
            if w.cells[i].is_none() {
                w.uid += 1;
                w.cells[i] = Some(Cell::new(w.uid, genome.clone()))
            }
        }
        w
    }
    fn fields(&mut self) {
        let old = self.grid.clone();
        let season = ((self.tick % 400) as i32 - 200).abs();
        for i in 0..N {
            let mut t = old[i];
            for k in 0..F {
                let mut delta = 0;
                for d in 0..4 {
                    delta += old[near(i, d)][k] - old[i][k]
                }
                t[k] += delta / 8;
            }
            let (x, y) = ((i % W) as i32, (i / W) as i32);
            let shade = self.cells[i].is_some() as i32;
            let goals = [
                (226 - 10 * y + season / 3 - 55 * shade).max(0),
                0,
                205 - 6 * y,
                0,
                40 + 6 * x + season / 4,
                0,
                0,
            ];
            for k in [0, 2, 4] {
                t[k] += (goals[k] - t[k]) / 4
            }
            t[1] += if (x < 5 && y > 9) || (x > 17 && y < 6) {
                9
            } else {
                (season > 92) as i32
            };
            t[3] -= (t[3] + 23) / 24;
            t[5] -= (t[5] + 63) / 64;
            t[6] -= (t[6] + 9) / 10;
            if self.mask & SPATIAL != 0 {
                t[..6].copy_from_slice(&[145, 85, 155, 8, 105, 24])
            }
            self.grid[i] = t.map(|x| x.clamp(0, 255));
        }
    }
    fn lose(&mut self, i: usize) {
        if let Some(c) = self.cells[i].take() {
            self.grid[i][5] += c.c + 18;
            for d in 0..4 {
                if let Some(p) = &mut self.cells[near(i, d)] {
                    p.b &= !(1 << (d ^ 2))
                }
            }
        }
    }
    fn graze(&mut self, axis: usize, line: usize) {
        let mut i = match axis {
            0 => line * W,
            1 => line,
            2 => line * W + W - 1,
            _ => (H - 1) * W + line,
        };
        loop {
            if self.cells[i].is_some() {
                self.lose(i);
                self.kills += 1;
                if self.mask & SHIELD == 0 {
                    break;
                }
            }
            let j = near(i, axis);
            if j == i {
                break;
            }
            i = j;
        }
    }
    fn links(&mut self) {
        let cut = self.releases();
        let mut net = [(0, 0); N];
        for i in 0..N {
            if self.cells[i].is_none() {
                continue;
            }
            for d in 0..2 {
                let j = near(i, d);
                if i == j {
                    continue;
                }
                let (l, r) = self.cells.split_at_mut(j);
                let (Some(a), Some(b)) = (&mut l[i], &mut r[0]) else {
                    continue;
                };
                let linked = a.b & (1 << d) != 0;
                let affinity =
                    a.trait_at(0).min(b.trait_at(0)) - (a.dna.g[1] - b.dna.g[1]).abs() / 4;
                let elastic = 32 + (a.trait_at(2) + b.trait_at(2)) / 4;
                let tension = (a.radius(d) + b.radius(d) - 64).abs()
                    + (a.stress - b.stress).abs()
                    + (a.trait_at(3) - b.trait_at(3)).abs() / 3;
                let limit = affinity + elastic + (a.trait_at(4) + b.trait_at(4)) / 4;
                let accepts = self.mask & ESTUARY == 0
                    || linked
                    || (a.dna.g[1] - b.dna.g[1]).abs()
                        <= 12 - a.dna.recognition.max(b.dna.recognition) / 4;
                let active = self.mask & SOLO == 0
                    && accepts
                    && cut[i] & (1 << d) == 0
                    && !(self.isolate && (a.tag || b.tag))
                    && if linked {
                        if self.mask & SHOAL != 0 && self.mask & COUPLED == 0 {
                            // A pinched birth joint and a surface contact use the same material
                            // once attached. Surface affinity controls only new external contacts.
                            let joint = a.seam(self.mask).min(b.seam(self.mask)).max(affinity);
                            limit - affinity + joint + modulation(a, b, self.mask) > tension && joint >= -4
                        } else {
                            limit > tension && affinity >= -4
                        }
                    } else {
                        affinity > 0 && self.r.draw(32) < affinity
                    };
                if !active {
                    a.b &= !(1 << d);
                    b.b &= !(1 << (d + 2));
                    continue;
                }
                a.b |= 1 << d;
                b.b |= 1 << (d + 2);
                let pore = if self.mask & CLOSED == 0 {
                    a.trait_at(5).min(b.trait_at(5)).max(0)
                } else {
                    0
                };
                let energy = ((a.e - b.e) * pore / 640).clamp(-b.e / 5, a.e / 5);
                let carbon = ((a.c - b.c) * pore / 640).clamp(-b.c / 5, a.c / 5);
                net[i].0 -= energy;
                net[j].0 += energy;
                net[i].1 -= carbon;
                net[j].1 += carbon;
                self.obs.transfers += (energy.abs() + carbon.abs()) as u64;
                if a.root != b.root {
                    self.obs.conflict += 1
                }
            }
        }
        for (i, c) in self.cells.iter_mut().enumerate() {
            if let Some(c) = c {
                c.e += net[i].0;
                c.c += net[i].1
            }
        }
    }
    fn components(&self) -> Components {
        let mut out = Components {
            cells: [0; N],
            ends: [0; N],
            count: 0,
            len: 0,
        };
        let mut seen = [false; N];
        for i in 0..N {
            if seen[i] || self.cells[i].is_none() {
                continue;
            }
            let mut k = out.len;
            out.cells[k] = i;
            out.len += 1;
            seen[i] = true;
            while k < out.len {
                let j = out.cells[k];
                k += 1;
                let mut bits = self.cells[j].as_ref().unwrap().b;
                while bits != 0 {
                    let z = near(j, bits.trailing_zeros() as usize);
                    bits &= bits - 1;
                    if !seen[z] {
                        seen[z] = true;
                        out.cells[out.len] = z;
                        out.len += 1
                    }
                }
            }
            out.ends[out.count] = out.len;
            out.count += 1;
        }
        out
    }
    fn motion(&mut self) {
        let flow = (self.tick / 70 % 4) as usize;
        let surge = self.surge();
        let storm = if self.mask & ESTUARY != 0 {
            surge
        } else {
            self.tick % 233 < 12
        };
        let mut moving = Vec::new();
        for group in self.components().iter() {
            let mut force = [0i32; 4];
            let mut drag = 0;
            for &i in group {
                let c = self.cells[i].as_ref().unwrap();
                force[c.a as usize] += c.trait_at(6).max(0);
                let exposed = near(i, flow ^ 2) == i || self.cells[near(i, flow ^ 2)].is_none();
                force[flow] += if surge {
                    if exposed {
                        29
                    } else {
                        3
                    }
                } else if storm {
                    22
                } else {
                    2
                };
                if self.anchors(i) {
                    drag += 80 + c.dna.grip.max(0) * 3;
                }
                drag += 6 + c.b.count_ones() as i32 * 2 + c.radius(flow + 1) / 4;
            }
            let d = (0..4).max_by_key(|&d| force[d] - force[d ^ 2]).unwrap();
            if self.r.draw(drag as u32) >= force[d] - force[d ^ 2] {
                continue;
            }
            if surge && d == flow && group.iter().any(|&i| near(i, d) == i) {
                for &i in group {
                    if near(i, d) == i {
                        self.lose(i);
                        self.washed += 1;
                    }
                }
                continue;
            }
            let blocked = group.iter().any(|&i| {
                let j = near(i, d);
                i == j || self.cells[j].is_some() && !group.contains(&j)
            });
            if blocked {
                for &i in group {
                    let c = self.cells[i].as_mut().unwrap();
                    c.stress = (c.stress + 8 + if storm { 28 } else { 0 }).min(90)
                }
            } else {
                if self.mask & MOSAIC != 0 {
                    self.study.crossings += group
                        .iter()
                        .filter(|&&i| region(i) != region(near(i, d)))
                        .count() as u64;
                }
                if group.len() == 1 {
                    let i = group[0];
                    self.cells[near(i, d)] = self.cells[i].take();
                    continue;
                }
                moving.extend(group.iter().map(|&i| (near(i, d), self.cells[i].take())));
                for (i, c) in moving.drain(..) {
                    self.cells[i] = c
                }
            }
        }
    }
    fn step(&mut self) {
        if self.alive == 0 {
            return;
        }
        self.tick += 1;
        self.fields();
        let axis = self.env.draw(4) as usize;
        let line = self.env.draw(if axis % 2 == 0 { H } else { W } as u32) as usize;
        if self.env.draw(10) < 3 {
            self.graze(axis, line)
        }
        if self.mask & ESTUARY != 0 {
            self.water()
        }
        if self.mask & MOSAIC != 0 {
            self.landscape()
        }
        if self.mask & LOOM != 0 {
            for c in self.cells.iter_mut().flatten() {
                c.exports <<= 1;
                c.divisions <<= 1;
            }
        }
        self.links();
        if self.mask & MOSAIC != 0 {
            self.exchange()
        }
        self.motion();
        if self.mask & SHOAL != 0 {
            self.drain()
        }
        let offset = self.r.draw(N as u32) as usize;
        let mut births = vec![];
        for k in 0..N {
            let i = (offset + k) % N;
            let Some(c) = &mut self.cells[i] else {
                continue;
            };
            let t = &mut self.grid[i];
            c.age += 1;
            c.regulate(*t);
            let mut extra = 0;
            if self.mask & MOSAIC != 0 {
                c.develop(self.mask);
                let used = c.provisions(i, self.mask, t);
                self.study.converted += used as u64;
                if self.mask & NO_PATH == 0 {
                    extra = if self.mask & TRADE != 0 { used } else { 2 * used } - 1 - c.dna.program[1].max(0) / 24
                }
            }
            let fixed = (5 + c.trait_at(8) / 10).clamp(0, 10);
            let gather = (3 + c.trait_at(9) / 10).clamp(0, 9);
            let burn = (5 + c.trait_at(10) / 10).clamp(0, 10);
            let photo = (t[0] * fixed / 128).min(t[1] / 3);
            let organic = gather.min(t[5] / 2);
            t[1] -= 3 * photo;
            t[5] -= organic * 2;
            c.c = (c.c + photo + organic).min(100);
            let respiration = burn.min(c.c).min(t[2] / 3);
            c.c -= respiration;
            t[2] -= respiration * 3;
            t[3] += respiration * 2;
            c.job = photo + organic - respiration;
            let release = c.trait_at(11).max(0);
            t[6] += release;
            let upkeep =
                2 + if self.mask & ESTUARY != 0 {
                    (c.dna.enzyme + c.mem[1]).max(0) / 10 + (c.dna.grip + c.mem[2]).max(0) / 16
                } else {
                    0
                } + (fixed + gather + burn) / 9
                    + c.b.count_ones() as i32 / 2
                    + release / 12
                    + c.trait_at(6).max(0) / 12
                    + (c.dna.net.len() as i32 + 1) / 2
                    + (t[4] - 112 - c.trait_at(12)).abs() / 38
                    + t[3] / 48;
            c.e = (c.e + respiration * 3 - upkeep + extra
                - if self.mask & SHOAL != 0 && self.mask & COUPLED == 0 {
                    c.seam(self.mask).max(0) / 24
                } else {
                    0
                })
            .min(190);
            c.stress =
                (c.stress * 2 / 3 + c.b.count_ones() as i32 + (c.trait_at(3).abs() / 8)).min(90);
            if self.r.draw(12) == 0 {
                c.a = self.r.draw(4)
            }
            let expired = match self.mask & (VARIED | UNCAPPED) {
                UNCAPPED => false,
                VARIED => c.age > 32 + (mix9(c.id, self.seed) % 67) as i32,
                _ => c.age > 65,
            };
            if c.e <= 0 || expired {
                self.lose(i);
                continue;
            }
            let life = self.mask & LIFE == 0;
            let threshold = if life { (105 + c.trait_at(13) / 2 + c.tune(self.mask,0)).clamp(73,175) } else { 105 };
            if c.e >= threshold {
                let dir = if life && self.r.draw(64) < c.trait_at(14).abs() {
                    (c.a + if c.trait_at(14) < 0 { 2 } else { 0 }) % 4
                } else {
                    self.r.draw(4)
                };
                let mut dir = dir;
                if self.mask & MOSAIC != 0 {
                    let draw = self.r.draw(64);
                    let orient = c.dna.program[5] + c.mark / 2;
                    if self.mask & RESET_MARK == 0 && draw < orient.abs() {
                        dir = (c.axis + if orient < 0 { 2 } else { 0 }) % 4
                    }
                }
                births.push((i, dir as usize))
            }
        }
        for (i, d) in births {
            let j = near(i, d);
            if self.cells[j].is_some() {
                continue;
            }
            let mut mate = None;
            if self.mask & CONFLICT == 0 {
                let p = self.cells[i].as_ref().unwrap();
                for q in 0..4 {
                    if p.b & (1 << q) != 0 {
                        mate = self.cells[near(i, q)].as_ref().map(|x| x.dna.clone());
                        break;
                    }
                }
            }
            let p = self.cells[i].as_mut().unwrap();
            let mut dna = p.dna.clone();
            if self.mask & LOOM != 0 { p.divisions |= 1; }
            if self.cleaving {
                for (k,v) in dna.cleave.iter_mut().enumerate() {
                    let x=mix9(self.uid+1,self.seed ^ (0x5bd1e995+k as u32));
                    if x%100<6 { *v=(*v+((x/100)%25) as i32-12).clamp(-64,64); }
                }
            }
            if self.mask & PROGRAM != 0 {
                for (k,v) in dna.tuning.iter_mut().enumerate() {
                    let x=mix9(self.uid+1,self.seed ^ (0xd41002b0+k as u32));
                    if x%100<6 { *v=(*v+((x/100)%25) as i32-12).clamp(-64,64); }
                }
            }
            if self.mask & CONFLICT == 0 || p.b == 0 {
                if self.mask & MOSAIC != 0 {
                    for v in &mut dna.program {
                        if self.r.draw(100) < 5 {
                            *v = (*v + self.r.draw(25) - 12).clamp(-64, 64)
                        }
                    }
                }
                if self.mask & SHOAL != 0 {
                    for v in &mut dna.seam {
                        if self.r.draw(100) < 6 {
                            *v = (*v + self.r.draw(25) - 12).clamp(-64, 64)
                        }
                    }
                }
                dna.edit(&mut self.r, mate.as_ref(), self.mask & REG == 0);
                if self.mask & ESTUARY != 0 {
                    for gene in [&mut dna.grip, &mut dna.enzyme, &mut dna.recognition] {
                        if self.r.draw(100) < 5 {
                            *gene = (*gene + self.r.draw(25) - 12).clamp(-64, 64)
                        }
                    }
                }
            }
            if self.mask & RESPONSIVE != 0 {
                let x = mix9(self.uid + 1, self.seed ^ 0x85ebca6b);
                if x % 100 < 6 {
                    dna.response = (dna.response + ((x / 100) % 25) as i32 - 12).clamp(-64, 64);
                }
            }
            self.uid += 1;
            self.births += 1;
            let mut c = Cell::new(self.uid, dna);
            if self.mask & MOSAIC != 0 {
                c.source = p.source;
                for k in 0..2 {
                    c.pool[k] = p.pool[k] / 2;
                    p.pool[k] -= c.pool[k]
                }
                if self.mask & RESET_MARK == 0 {
                    let bias = p.dna.program[6];
                    c.mark = (p.mark * 3 / 4 + bias / 2).clamp(-64, 64);
                    p.mark = (p.mark * 3 / 4 - bias / 2).clamp(-64, 64);
                    c.axis = (d as i32 + bias / 16).rem_euclid(4);
                }
            }
            c.tag = p.tag;
            c.root = p.root;
            c.gen = p.gen + 1;
            c.a = d as i32;
            self.generation = self.generation.max(c.gen);
            let asym = if self.mask & LIFE == 0 {
                p.trait_at(15)
            } else {
                0
            };
            c.e = 45 + asym / 4;
            p.e -= c.e + 6;
            c.c = p.c / 2;
            p.c -= c.c;
            c.mem = p.mem.map(|v| (v * 3 / 4 + asym / 4).clamp(-64, 64));
            p.mem = p.mem.map(|v| v * 3 / 4 - asym / 4);
            if self.mask & SOLO == 0
                && !(self.isolate && p.tag)
                && p.seam(self.mask).min(c.seam(self.mask)) > 0
            {
                p.b |= 1 << d;
                c.b = 1 << (d ^ 2);
            }
            self.cells[j] = Some(c);
        }
        self.observe();
        if self.mask & MOSAIC != 0 {
            self.census_window()
        }
    }
    fn observe(&mut self) {
        let groups = self.components();
        let o = &mut self.obs;
        // A cell's slot indexes the previous census. Body IDs are
        // monotonic and never used as unbounded array indices.
        const EMPTY: usize = N;
        let mut origins = [EMPTY; N];
        let mut tainted = [false; N];
        let mut survivors = [0usize; N];
        let mut first = [EMPTY; N];
        let mut next = [EMPTY; N];
        let mut split_slots = Vec::new();
        self.alive = groups.len;
        for (k, v) in groups.iter().enumerate() {
            let mut merged = false;
            let mut slot = EMPTY;
            for &i in v {
                let c = self.cells[i].as_ref().unwrap();
                if c.body == 0 {
                    continue;
                }
                // Newborns have body zero. Only surviving members carry a previous slot.
                survivors[c.slot] += 1;
                if slot != EMPTY && slot != c.slot {
                    merged = true
                }
                slot = c.slot;
            }
            if merged {
                for &i in v {
                    let c = self.cells[i].as_ref().unwrap();
                    if c.body != 0 {
                        tainted[c.slot] = true
                    }
                }
                o.merges += 1;
            } else if slot != EMPTY {
                origins[k] = slot;
                let prev = first[slot];
                if prev != EMPTY && next[prev] == EMPTY {
                    split_slots.push(slot)
                }
                next[k] = prev;
                first[slot] = k;
            }
        }
        let mut now = std::mem::take(&mut o.spare);
        now.clear();
        o.exposure += self.alive as u64;
        for (k, v) in groups.iter().enumerate() {
            let old = origins[k];
            let keep = old != EMPTY && !tainted[old] && next[first[old]] == EMPTY;
            let id = if keep {
                o.prev[old].0
            } else {
                o.serial += 1;
                o.serial
            };

            let mut b = if keep {
                o.prev[old].1.clone()
            } else {
                Group::default()
            };
            if b.size == 1 && v.len() > 1 {
                b.age = 0
            }
            b.age += 1;
            b.size = v.len();
            b.shape = 0;
            if self.mask & MOSAIC != 0 {
                let (mut x0, mut x1, mut y0, mut y1) = (W, 0, H, 0);
                b.tips = 0;
                for &i in v {
                    x0 = x0.min(i % W);
                    x1 = x1.max(i % W);
                    y0 = y0.min(i / W);
                    y1 = y1.max(i / W);
                    b.tips += usize::from(self.cells[i].as_ref().unwrap().b.count_ones() == 1)
                }
                b.spans = [x1 - x0, y1 - y0];
                b.spans.sort_unstable();
            }
            let mut low = 100;
            let mut high = -100;
            let mut roles=0;
            b.root = self.cells[v[0]].as_ref().unwrap().root;
            for &i in v {
                let c = self.cells[i].as_mut().unwrap();
                if c.root != b.root {
                    b.root = 0
                }
                if c.age == 0 && keep {
                    b.young += 1
                }
                if self.mask & LOOM != 0 {
                    // Ignore actions on the tick of a split or merger.
                    if !keep { c.exports=0; c.divisions=0; }
                    roles |= c.activity();
                }
                c.slot = k;
                c.body = id;
                low = low.min(c.job);
                high = high.max(c.job);
                b.shape += c.b.count_ones() as usize;
            }
            if v.len() > 1 {
                o.bonded += v.len() as u64;
                o.peak = o.peak.max(v.len());
                o.oldest = o.oldest.max(b.age);
                b.mixed = if high - low >= 3 { b.mixed + 1 } else { 0 };
                o.mixed = o.mixed.max(b.mixed);
            }
            if roles==3 && b.age>=5 && b.root!=0 && !b.pattern.seen {
                b.pattern.seen=true;
                o.survey.groups+=1;
                if self.tick>=120000 && o.survey.sample==0 {
                    o.survey.sample=id;
                    o.survey.sample_tick=self.tick;
                }
                o.survey.update(id,&mut b.pattern,self.tick);
            }
            now.push((id, b));
        }
        // Restore the original sorted split order and BFS child order.
        split_slots.sort_unstable_by_key(|&slot| o.prev[slot].0);
        for slot in split_slots {
            let parent = &o.prev[slot].1;
            if tainted[slot] || parent.age < 5 || parent.root == 0 {
                continue;
            }
            let mut pieces = vec![];
            let mut k = first[slot];
            while k != EMPTY {
                pieces.push((now[k].0, now[k].1.size));
                k = next[k]
            }
            pieces.reverse();
            if o.strict {
                pieces.retain(|p: &(u32, usize)| p.1 >= 2 + o.extra);
                if parent.size < 4 + 2 * o.extra || pieces.len() < 2 {
                    o.rejected += 1;
                    continue;
                }
            }
            let intact = survivors[slot] == parent.size;
            o.splits += 1;
            o.intact_splits += intact as u32;
            o.pending.push(Split {
                intact,
                tick: self.tick,
                parent: parent.clone(),
                pieces,
            });
        }
        let mut pending = vec![];
        for f in std::mem::take(&mut o.pending) {
            let mut grown = vec![];
            let mut alive = 0;
            for &(id, n) in &f.pieces {
                if let Some(b) = now.iter().find(|x| x.0 == id).map(|x| &x.1) {
                    alive += 1;
                    if b.age >= 5 && b.size > n && b.young > 0 {
                        grown.push((id, n))
                    }
                }
            }
            if grown.len() < 2 {
                if alive >= 2 && self.tick - f.tick < 65 {
                    pending.push(f)
                }
                continue;
            }
            if self.mask & MOSAIC != 0 {
                self.study.levels[f.parent.depth.min(3) as usize] += 1;
                if f.parent.depth > 0 {
                    self.study.recurrent += 1
                }
            }
            o.paired += 1;
            let depth = f.parent.depth + 1;
            let streak = if f.intact { f.parent.intact_depth + 1 } else { 0 };
            o.intact_pairs += f.intact as u32;
            if streak > o.intact_max {
                o.intact_max = streak;
                o.intact_tick = self.tick;
                o.intact_id = grown[0].0;
            }
            for &(id, n) in &grown {
                let b = now
                    .iter_mut()
                    .find(|x| x.0 == id)
                    .map(|x| &mut x.1)
                    .unwrap();
                b.depth = depth;
                b.intact_depth = streak;
                if f.intact && f.parent.pattern.seen {
                    o.survey.eligible+=1;
                    b.pattern.prior=f.parent.pattern.prior+1;
                    o.survey.update(id,&mut b.pattern,self.tick);
                }
                if self.mask & MOSAIC != 0 {
                    self.study.offspring += 1;
                    if b.shape == f.parent.shape
                        && b.size == f.parent.size
                        && b.spans == f.parent.spans
                        && b.tips == f.parent.tips
                    {
                        self.study.repeat += 1
                    }
                }
                if n == 1 {
                    o.singles += 1
                }
                if b.size.abs_diff(f.parent.size) <= 1 && b.shape.abs_diff(f.parent.shape) <= 2 {
                    o.similar += 1
                }
            }
            let id = grown[0].0;
            if depth > o.depth {
                o.depth = depth;
                let donor = self.cells.iter().flatten().find(|c| c.body == id).unwrap();
                o.best = Some((donor.dna.clone(), self.tick, donor.root));
            }
            o.events
                .push([f.tick, self.tick, f.parent.root, depth, id, grown[1].0]);
        }
        o.pending = pending;
        o.spare = std::mem::replace(&mut o.prev, now);
    }
}
fn panel(p: usize) -> (u32, u32, u32) {
    // mask, target generation, deterministic seed offset
    match p {
        0 => (SHIELD, 1000, 5000),
        1 => (SPATIAL, 1000, 5000),
        2 => (REG, 1000, 5000),
        3 => (LIFE, 1000, 5000),
        4 => (CONFLICT, 1000, 5000),
        5 => (0, 1000, 5000),
        6 => (0, 1000, 6000),
        _ => (0, 10000, 7000),
    }
}
fn advance(w: &mut World, target: u32) {
    while w.alive > 0 && w.generation < target && w.tick < target * 70 {
        w.step()
    }
}
fn digest(w: &World) -> u32 {
    let mut h = 2166136261u32;
    let mut add = |v: u32| h = (h ^ v).wrapping_mul(16777619);
    for a in [
        w.tick,
        w.uid,
        w.kills,
        w.generation,
        w.r.0,
        w.env.0,
        w.obs.depth,
        w.obs.paired,
    ] {
        add(a)
    }
    if w.cleaving {
        for c in w.cells.iter().flatten() { for v in c.dna.cleave { add(v as u32) } }
    }
    if w.mask & SHOAL != 0 {
        add(w.drainage.lost);
        add(w.drainage.held);
        for c in w.cells.iter().flatten() {
            if w.mask & PROGRAM != 0 { for v in c.dna.tuning { add(v as u32) } }
            if w.mask & RESPONSIVE != 0 { add(c.dna.response as u32) }
            for v in c.dna.seam {
                add(v as u32)
            }
        }
    }
    if w.mask & MOSAIC != 0 {
        for c in w.cells.iter().flatten() {
            for x in c
                .dna
                .program
                .into_iter()
                .chain(c.pool)
                .chain([c.axis, c.mark])
            {
                add(x as u32)
            }
        }
    }
    if w.mask & ESTUARY != 0 {
        add(w.washed);
        add(w.released);
        for &s in &w.silt {
            add(s as u32)
        }
        for c in w.cells.iter().flatten() {
            for v in [c.dna.grip, c.dna.enzyme, c.dna.recognition] {
                add(v as u32)
            }
        }
    }
    for (i, t) in w.grid.iter().enumerate() {
        for &x in t {
            add(x as u32)
        }
        if let Some(c) = &w.cells[i] {
            for v in [
                c.id,
                c.root,
                c.gen,
                c.body,
                c.b as u32,
                c.age as u32,
                c.e as u32,
                c.c as u32,
                c.a as u32,
                c.stress as u32,
            ] {
                add(v)
            }
            for v in c.dna.g.iter().chain(&c.mem) {
                add(*v as u32)
            }
            for l in &c.dna.net {
                add(l.src as u32);
                add(l.dst as u32);
                add(l.w as u32)
            }
        }
    }
    h
}
fn trial(seed: u32, mask: u32, dna: Genome) -> [u32; 3] {
    let mut w = World::new(seed, mask, dna);
    for _ in 0..300 {
        w.step()
    }
    [w.births, w.obs.paired, w.alive as u32]
}
fn campaign(p: usize, k: u32) {
    let (mask, target, base) = panel(p);
    let seed = base + k;
    let mut w = World::new(seed, mask, Genome::plain());
    advance(&mut w, target);
    let o = &w.obs;
    let mut row = vec![
        p as u64,
        seed as u64,
        mask as u64,
        target as u64,
        w.tick as u64,
        w.generation as u64,
        w.alive as u64,
        w.births as u64,
        w.kills as u64,
        o.peak as u64,
        o.oldest as u64,
        o.splits as u64,
        o.paired as u64,
        o.depth as u64,
        o.singles as u64,
        o.similar as u64,
        o.mixed as u64,
        o.bonded,
        o.exposure,
        o.transfers,
        o.conflict,
        o.merges as u64,
        digest(&w) as u64,
    ];
    let mut assays = [0u64; 12];
    if let Some((g, t, r)) = &o.best {
        row.extend([*t as u64, *r as u64, g.net.len() as u64]);
        for j in 0..3 {
            let s = 900000 + seed * 3 + j;
            for (a, (m, x)) in [
                (mask, Genome::plain()),
                (mask, g.clone()),
                (mask | SOLO, g.clone()),
                (mask | CLOSED, g.clone()),
            ]
            .into_iter()
            .enumerate()
            {
                let v = trial(s, m, x);
                for i in 0..3 {
                    assays[a * 3 + i] += v[i] as u64
                }
            }
        }
    } else {
        row.extend([0, 0, 0])
    }
    row.extend(assays);
    println!(
        "DATA{}",
        row.iter()
            .map(|x| x.to_string())
            .collect::<Vec<_>>()
            .join(",")
    );
}
#[cfg(not(target_arch = "wasm32"))]
fn main() {
    let args: Vec<_> = std::env::args().collect(); #[cfg(primordia22)] if args[1] == "fixed" { return trials22(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap())); } #[cfg(primordia21)] if args[1] == "again" { return trials21(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap())); } #[cfg(primordia20)] if args[1] == "control" { return trials20(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap())); }
    #[cfg(primordia19)]
    if args[1] == "creature19" {
        creature19(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia19)]
    if args[1] == "long19" {
        long19(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap()));
        return;
    }
    #[cfg(primordia19)]
    if args[1] == "open" {
        trials19(args[2].parse().unwrap(), args[3] == "2", args.get(4).map_or(1, |x| x.parse().unwrap()));
        return;
    }
    #[cfg(primordia18)]
    if args[1] == "creature" {
        creature18(&args[2], args[3].parse().unwrap(), args[4].parse().unwrap());
        return;
    }
    #[cfg(primordia18)]
    if args[1] == "stages" {
        trials18(args[2].parse().unwrap(), args[3] == "2", args.get(4).map_or(1, |x| x.parse().unwrap()));
        return;
    }
    #[cfg(primordia17)]
    if args[1] == "cleave" {
        trials17(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap()));
        return;
    }
    #[cfg(primordia17)]
    if args[1] == "film17" {
        film17(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia16)]
    if args[1] == "common" {
        trials16(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap()));
        return;
    }
    #[cfg(primordia16)]
    if args[1] == "film16" {
        film16(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia15)]
    if args[1] == "bodies" {
        trials15(args[2].parse().unwrap(), args.get(3).map_or(1, |x| x.parse().unwrap()));
        return;
    }
    #[cfg(primordia15)]
    if args[1] == "roles15" {
        roles15(args[2].parse().unwrap());
        return;
    }
    #[cfg(primordia15)]
    if args[1] == "film15" {
        film15(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia14)]
    if args[1] == "film" {
        film14(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia14)]
    if args[1] == "sizes" {
        sizes14(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia14)]
    if args[1] == "trials" {
        trials14(args[2].parse().unwrap(), args[3].parse().unwrap());
        return;
    }
    #[cfg(primordia13)]
    if args[1] == "twin" {
        twin13(args[2].parse().unwrap());
        return;
    }
    #[cfg(primordia13)]
    if args[1] == "breed" {
        breed13(args[2].parse().unwrap(), args[3].parse().unwrap(), args[4].parse().unwrap());
        return;
    }
    #[cfg(arena12)]
    if args[1] == "arena" {
        arena12(args[2].parse().unwrap());
        return;
    }
    if args[1] == "relay" {
        relay(args[2].parse().unwrap());
        return;
    }
    if args[1] == "loom" {
        loom(args[2].parse().unwrap(),args[3].parse().unwrap(),args[4].parse().unwrap());
        return;
    }
    if args[1] == "pulse" {
        pulse(args[2].parse().unwrap(), args[3].parse().unwrap(), args[4].parse().unwrap());
        return;
    }
    if args[1] == "shoal" {
        for seed in args[3].parse::<u32>().unwrap()..=args[4].parse().unwrap() {
            shoal(args[2].parse().unwrap(), seed, args[5].parse().unwrap())
        }
        return;
    }
    if args[1] == "mosaic" {
        for seed in args[3].parse::<u32>().unwrap()..=args[4].parse().unwrap() {
            mosaic(args[2].parse().unwrap(), seed)
        }
        return;
    }
    if args[1] == "tide" || args[1] == "long" {
        for seed in args[3].parse::<u32>().unwrap()..=args[4].parse().unwrap() {
            estuary(
                args[2].parse().unwrap(),
                seed,
                if args[1] == "long" { 5000 } else { 1000 },
            )
        }
        return;
    }
    if args[1] == "check" {
        let mut w = World::new(5021, 0, Genome::plain());
        for _ in 0..1500 {
            w.step()
        }
        println!("{}", digest(&w));
        return;
    }
    let p = args[1].parse().unwrap();
    for k in args[2].parse::<u32>().unwrap()..=args[3].parse().unwrap() {
        campaign(p, k)
    }
}
#[cfg(target_arch = "wasm32")]
mod browser {
    use super::*;
    use std::cell::RefCell;
    thread_local! {
    static SEA:RefCell<World>=RefCell::new(World::new(1,0,Genome::plain()));
    static VIEW:RefCell<Vec<i32>>=RefCell::new(vec![0;EXTRA+8+N*3]);
    static SAVE:RefCell<Option<World>>=RefCell::new(None);
    static GENES:RefCell<Vec<i32>>=RefCell::new(vec![0;65536]);
    static ROLES:RefCell<Vec<i32>>=RefCell::new(vec![0;N*2]);
    }
    #[no_mangle]
    pub extern "C" fn start_basin(seed:u32,mode:usize,side:usize)->u32 {
        if mode>=4 || side>1 {return 0}
        SEA.with(|s| {
            let pair=s.borrow().relay_pair();
            if let Some((a,b))=pair {
                let flags=[EVEN12,PATCH12,EVEN12|NO_SWAP,PATCH12|NO_SWAP][mode];
                let q=start12(&s.borrow(),[a,b],mix9(seed,812),RELAY|flags,side);
                *s.borrow_mut()=q;
                1
            } else {0}
        })
    }
    #[no_mangle]
    pub extern "C" fn transfer_basin(seed:u32,round:u32) {
        SEA.with(|s| {
            let next=passage12(&s.borrow(),mix9(seed,round+812));
            *s.borrow_mut()=next;
        })
    }
    // 65536 integers for encoded genomes, written by the page before `found`.
    #[no_mangle]
    pub extern "C" fn genes()->*mut i32 { GENES.with(|v| v.borrow_mut().as_mut_ptr()) }
    #[no_mangle]
    pub extern "C" fn found(seed:u32, mask:u32, flags:u32, first:u32, second:u32) {
        let next=GENES.with(|v| {
            let v=v.borrow();
            let mut n=v.iter().copied();
            // Eight founders per line fit the row they start in.
            let mut read=|k:u32|(0..k.min(8)).map(|_|Genome::decode(&mut n)).collect::<Vec<_>>();
            let (a,b)=(read(first),read(second));
            found18(&a,&b,seed,mask,flags)
        });
        SEA.with(|s| *s.borrow_mut()=next);
        SAVE.with(|s| *s.borrow_mut()=None)
    }
    // Allocation from -48 to 48 and founder line of each site.
    #[no_mangle]
    pub extern "C" fn roles()->*const i32 {
        SEA.with(|s| ROLES.with(|v| {
            let w=s.borrow();
            let mut v=v.borrow_mut();
            for (i,c) in w.cells.iter().enumerate() {
                v[2*i]=c.as_ref().map_or(0,|c|c.effort(w.mask));
                v[2*i+1]=c.as_ref().map_or(0,|c|c.root as i32);
            }
            v.as_ptr()
        }))
    }
    #[no_mangle]
    pub extern "C" fn init(seed: u32, mask: u32) {
        SEA.with(|s| *s.borrow_mut() = World::new(seed, mask, Genome::plain()));
        SAVE.with(|s| *s.borrow_mut() = None)
    }
    #[no_mangle]
    pub extern "C" fn run(n: u32) {
        SEA.with(|s| {
            let mut w = s.borrow_mut();
            for _ in 0..n {
                w.step()
            }
        })
    }
    #[no_mangle]
    pub extern "C" fn label(id: u32, cut: u32) {
        SEA.with(|s| {
            let mut w = s.borrow_mut();
            w.mark(id);
            w.isolate = cut == 1;
            w.mask &= !SILENT;
            if cut==2 { w.mask|=SILENT; }
        })
    }
    #[no_mangle]
    pub extern "C" fn transplant(id:u32, env:u32, mode:u32) -> u32 {
        SEA.with(|s| {
            let next=s.borrow().transplant(id,env,mode);
            if let Some(q)=next { *s.borrow_mut()=q; 1 } else { 0 }
        })
    }
    #[no_mangle]
    pub extern "C" fn active_group() -> u32 {
        SEA.with(|s| s.borrow().active_group())
    }
    #[no_mangle]
    pub extern "C" fn fingerprint() -> u32 {
        SEA.with(|s| digest(&s.borrow()))
    }
    #[no_mangle]
    pub extern "C" fn save() {
        SEA.with(|s| SAVE.with(|v| *v.borrow_mut() = Some(s.borrow().clone())))
    }
    #[no_mangle]
    pub extern "C" fn restore() {
        SAVE.with(|v| {
            if let Some(w) = &*v.borrow() {
                SEA.with(|s| *s.borrow_mut() = w.clone())
            }
        })
    }
    #[no_mangle]
    pub extern "C" fn intervene(i: usize, k: u32) {
        if i >= N {
            return;
        }
        SEA.with(|s| {
            let mut w = s.borrow_mut();
            if k == 1 {
                w.grid[i][1] = 255;
                w.grid[i][5] = 255
            }
            if k == 2 {
                w.lose(i);
                w.obs.pending.clear();
                w.obs.prev.clear();
                for c in w.cells.iter_mut().flatten() {
                    c.body = 0
                }
                w.alive = w.cells.iter().flatten().count()
            }
        })
    }
    #[no_mangle]
    pub extern "C" fn view() -> *const i32 {
        SEA.with(|s| {
            VIEW.with(|v| {
                let w = s.borrow();
                let o = &w.obs;
                let mut data = v.borrow_mut();
                data.fill(0);
                if w.mask & LOOM != 0 {
                    let s=&o.survey;
                    for (i,n) in [s.groups,s.eligible,s.repeats,s.best,s.tick,s.id,s.sample_tick,s.sample].iter().enumerate() {
                        data[EXTRA+i]=*n as i32;
                    }
                    for (i,c) in w.cells.iter().enumerate() {
                        if let Some(c)=c {
                            let j=EXTRA+8+i*3;
                            data[j]=c.activity() as i32;
                            data[j+1]=c.exports.count_ones() as i32;
                            data[j+2]=c.divisions.count_ones() as i32;
                        }
                    }
                }
                let vals = [
                    w.tick,
                    w.alive as u32,
                    w.generation,
                    w.births,
                    w.kills,
                    o.peak as u32,
                    o.paired,
                    o.depth,
                    o.singles,
                    o.mixed,
                    o.transfers as u32,
                    o.merges,
                    o.splits,
                    o.oldest,
                    o.similar,
                    w.seed,
                    w.mask,
                    o.prev.iter().filter(|(_, x)| x.size > 1).count() as u32,
                    o.prev.iter().map(|(_, x)| x.size).max().unwrap_or(0) as u32,
                ];
                for (i, x) in vals.iter().enumerate() {
                    data[i] = *x as i32
                }
                let at = 32 + N * 30;
                let s = &w.study;
                let fields = [
                    s.flux as u32,
                    s.converted as u32,
                    s.crossings as u32,
                    s.offspring,
                    s.repeat,
                    s.recurrent,
                    s.windows,
                ];
                for (k, v) in fields.iter().enumerate() {
                    data[at + k] = *v as i32
                }
                for k in 0..4 {
                    data[at + 7 + k] = s.levels[k] as i32;
                    data[at + 11 + k] =
                        (s.sums[k] * 1000000. / s.windows.max(1) as f64).round() as i32;
                    data[at + 15 + k] = (s.last[k] * 1000000.).round() as i32;
                }
                if w.mask & SHOAL != 0 {
                    let d = &w.drainage;
                    let every = period(w.mask);
                    data[at + 19] = every as i32;
                    data[at + 20] = d.pulses as i32;
                    data[at + 21] = d.lost as i32;
                    data[at + 22] = d.held as i32;
                    data[at + 23] = w.obs.merges as i32;
                    data[at + 24] = w.obs.intact_splits as i32;
                    data[at + 25] = w.obs.intact_pairs as i32;
                    data[at + 26] = w.obs.intact_max as i32;
                    data[at + 27] = w.obs.intact_tick as i32;
                    data[at + 28] = w.obs.intact_id as i32;
                    for i in 0..N {
                        let p = at + 32 + 4 * N + 2 * i;
                        data[p] = i32::from(
                            w.mask & DRY == 0 && open_pore(w.seed, 1 + w.tick / every, i),
                        );
                        if let Some(c) = &w.cells[i] {
                            data[p + 1] = c.seam(w.mask)
                        }
                    }
                }
                data[26] = w.washed as i32;
                data[27] = w.released as i32;
                data[28] = i32::from(w.surge());
                let (tagged, clusters) = w.tagged_counts();
                data[29] = tagged as i32;
                data[30] = clusters as i32;
                data[31] = (w.tick / 70 % 4) as i32;
                if let Some(e) = o.events.last() {
                    for (i, x) in e.iter().enumerate() {
                        data[20 + i] = *x as i32
                    }
                }
                for i in 0..N {
                    let base = 32 + 24 * N + 6 * i;
                    data[base] = i32::from(rock(i, w.seed));
                    data[base + 1] = w.silt[i];
                    if let Some(c) = &w.cells[i] {
                        let u = at + 32 + 4 * i;
                        data[u..u + 4].copy_from_slice(&[c.pool[0], c.pool[1], c.mark, c.axis]);
                        data[base + 2] = i32::from(w.anchors(i));
                        data[base + 3] = i32::from(c.tag);
                        data[base + 4] = c.dna.grip;
                        data[base + 5] = c.dna.enzyme;
                    }
                    let p = 32 + 24 * i;
                    data[p..p + 7].copy_from_slice(&w.grid[i]);
                    if let Some(c) = &w.cells[i] {
                        let b = o.prev.get(c.slot).map(|x| &x.1);
                        data[p + 7..p + 24].copy_from_slice(&[
                            c.id as i32,
                            c.root as i32,
                            c.gen as i32,
                            c.e,
                            c.c,
                            c.b as i32,
                            c.job,
                            c.radius(0),
                            c.radius(1),
                            c.body as i32,
                            c.stress,
                            c.dna.net.len() as i32,
                            c.age,
                            c.mem[0],
                            b.map_or(1, |b| b.size as i32),
                            b.map_or(0, |b| b.depth as i32),
                            c.trait_at(0),
                        ]);
                    }
                }
                data.as_ptr()
            })
        })
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn unselected() {
        let w = World::new(31, 0, Genome::plain());
        assert!(w
            .cells
            .iter()
            .flatten()
            .all(|c| c.b == 0 && c.dna.net.is_empty() && c.dna.g == [0; 16]))
    }
    #[test]
    fn shielding() {
        let mut w = World::new(2, 0, Genome::plain());
        w.cells.fill(None);
        for i in 2..5 {
            w.cells[i] = Some(Cell::new(i as u32, Genome::plain()))
        }
        w.graze(0, 0);
        assert!(w.cells[2].is_none() && w.cells[3].is_some());
        w.mask = 1;
        w.graze(0, 0);
        assert!(w.cells[4].is_none())
    }
    #[test]
    fn repeat() {
        let mut w = World::new(5021, 0, Genome::plain());
        for _ in 0..234 {
            w.step()
        }
        let mut q = w.clone();
        q.obs.depth = 650;
        for _ in 0..100 {
            w.step();
            q.step()
        }
        q.obs.depth = w.obs.depth;
        assert_eq!(digest(&w), digest(&q))
    }
    #[test]
    fn bonds() {
        for mask in [0, SOLO, CLOSED, REG] {
            let mut w = World::new(5003, mask, Genome::plain());
            for _ in 0..400 {
                w.step();
                for (i, x) in w.cells.iter().enumerate() {
                    if let Some(c) = x {
                        assert!(c.e > 0 && c.c >= 0);
                        for d in 0..4 {
                            if c.b & (1 << d) != 0 {
                                assert_ne!(
                                    w.cells[near(i, d)].as_ref().unwrap().b & (1 << (d ^ 2)),
                                    0
                                )
                            }
                        }
                        if mask == REG {
                            assert!(c.dna.net.is_empty())
                        }
                    }
                }
            }
            if mask == SOLO {
                assert_eq!(w.obs.peak, 0)
            }
            if mask == CLOSED {
                assert_eq!(w.obs.transfers, 0)
            }
        }
    }
}

include!("tide.rs");

include!("mosaic.rs");

include!("shoal.rs");

include!("pulse.rs");

include!("loom.rs");

include!("relay.rs");

#[cfg(any(arena12,target_arch="wasm32"))]
include!("arena12.rs");

// Build with --cfg arena12 --cfg primordia13. Twin contests reuse the Basin rounds.
#[cfg(primordia13)]
include!("select13.rs");

#[cfg(primordia14)]
include!("select14.rs");

#[cfg(primordia15)]
include!("select15.rs");

#[cfg(primordia16)]
include!("select16.rs");

#[cfg(primordia17)]
include!("select17.rs");

#[cfg(primordia18)]
include!("select18.rs");

#[cfg(primordia19)]
include!("select19.rs");

#[cfg(primordia20)]
include!("select20.rs");

#[cfg(primordia21)]
include!("select21.rs");

#[cfg(primordia22)]
include!("select22.rs");
