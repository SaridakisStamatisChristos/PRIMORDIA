// Fixed-width f64 records shared with engine.mjs. No imports or allocator handles
// cross the ABI. Tick reads one snapshot, then settles competing claims in ID order.
const CAP: usize = 3000;
const FOOD: usize = 2200;
const STRIDE: usize = 36;
const START: usize = 16;
const BASE: usize = START + STRIDE * CAP;
const AUX: usize = BASE + FOOD * 2;
// Per-cell extension: steering, thrust, division, exchange, pulse A/B,
// attachment, local stress, source index, bearing, proximity, food gained.
const LEN: usize = AUX + 12 * CAP;
static mut IO: [f64; LEN] = [0.;LEN];

#[no_mangle]
pub extern "C" fn buffer() -> *mut f64 { std::ptr::addr_of_mut!(IO).cast() }

struct Rng(u32);
impl Rng {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        self.0 as f64 / 4294967296.
    }
}

type Cell = [f64;STRIDE];
// Record: x y energy heading memory age id lineage generation partner bondAge
// signalA signalB received transferred reaction, then 20 genes.
const G: usize = 16;
fn bin(x:f64,y:f64)->usize { 16 + (x/100.) as usize + 15*(y/100.) as usize }
fn separated(wall:bool,x:f64,y:f64)->bool { wall && (x<600.) != (y<600.) }
fn move_cell(c:&mut Cell,dx:f64,dy:f64,wall:bool){
    let x=c[0]+dx;
    if separated(wall,c[0],x) || !(4.0..=1196.0).contains(&x) {
        c[3]=std::f64::consts::PI-c[3];
    } else {c[0]=x;}
    let y=c[1]+dy;
    if !(4.0..=836.0).contains(&y){c[3] = -c[3];}else{c[1]=y;}
}
fn mutate(c:&mut Cell,rng:&mut Rng,rad:f64){
    for (i,v) in c[G..].iter_mut().enumerate(){
        let (lo,hi)=match i {0=>(5.,19.),1=>(0.55,2.),2=>(0.,45.),3=>(0.,1.),4=>(30.,95.),_=>(-3.,3.)};
        if rng.next()<0.07+rad/140.{
            *v=(*v+(rng.next()-0.5)*(hi-lo)*(0.1+rad/300.)).clamp(lo,hi);
        }
    }
}

#[no_mangle]
pub extern "C" fn tick(){
    // Single-threaded WASM. JS never calls back while this slice is borrowed.
    let io=unsafe {std::slice::from_raw_parts_mut(buffer(), LEN)};
    let n=(io[0] as usize).min(CAP);
    let mut nf=(io[1] as usize).min(FOOD);
    let mut rng=Rng(io[2] as u32);
    let wall=io[3]!=0.;
    let (temp,oxygen,rad)=(io[4],io[5],io[6]);
    let flags=io[11] as u32; // knockouts: sensing, exchange, adhesion
    let mut cells=Vec::<Cell>::with_capacity(n+64);
    let mut ids=std::collections::BTreeMap::new();
    let mut grid: [Vec<usize>;180]=std::array::from_fn(|_|Vec::new());
    for i in 0..n {
        let q=START+i*STRIDE;
        let c:Cell=io[q..q+STRIDE].try_into().unwrap();
        ids.insert(c[6] as u64,i);
        grid[bin(c[0],c[1])].push(i);
        cells.push(c);
    }
    let flow=io[7]/19.;
    nf=(nf+flow.floor() as usize+usize::from(rng.next()<flow.fract())).min(FOOD);
    for j in 0..nf {
        let q=BASE+2*j;
        if j>=io[1] as usize {io[q]=rng.next()*1200.;io[q+1]=rng.next()*840.;}
        grid[bin(io[q],io[q+1])].push(n+j);
    }
    let old=cells.clone();
    let mut force=vec![(0.,0.);n];
    // One possible persistent attachment per child. A parent can have many.
    for i in 0..n {
        let c=old[i];
        cells[i][14]=0.;
        cells[i][9]=0.; cells[i][10]=0.;
        let Some(&j)=ids.get(&(c[9] as u64)) else {continue};
        let p=old[j];
        if flags&4!=0 || j>=i || separated(wall,c[0],p[0]) {continue}
        let (dx,dy)=(p[0]-c[0],p[1]-c[1]);
        let d=dx.hypot(dy).max(0.01);
        let rest=c[G]+p[G];
        let stick=(c[G+17]+io[AUX+12*i+6]).min(p[G+17]+io[AUX+12*j+6]);
        if stick<=0. || d>rest+12.+stick*16. {continue}
        cells[i][9]=p[6];cells[i][10]=c[10]+1.;
        let pull=((d-rest)*(0.09+0.08*stick)).clamp(-1.6,1.6)/d;
        force[i].0+=pull*dx;force[i].1+=pull*dy;
        force[j].0-=pull*dx;force[j].1-=pull*dy;
        cells[i][2]-=0.008;cells[j][2]-=0.008;
    }
    for i in 0..n {
        if cells[i][2]<=0. {continue}
        let c=old[i];
        let g=&c[G..];
        let (sin,cos)=c[3].sin_cos();
        let mut best=g[4]*g[4];
        let mut turn=0.;
        let mut target=None;
        let mut contact=None;
        let mut near=(g[0]+12.).powi(2);
        let mut signal=0.;
        let mut gradient=0.;
        let key=bin(c[0],c[1]);
        for offset in [0,1,2,15,16,17,30,31,32] {
            for &j in &grid[key+offset-16] {
                if j==i {continue}
                let living=j<n;
                let (x,y)=if living {
                    if cells[j][2]<=0. {continue}
                    (old[j][0],old[j][1])
                }else{
                    let q=BASE+2*(j-n);
                    if io[q]<0. || g[3]>0.53 {continue}
                    (io[q],io[q+1])
                };
                if separated(wall,c[0],x){continue}
                let (dx,dy)=(x-c[0],y-c[1]);
                let dist=dx*dx+dy*dy;
                let mut fear=false;
                if living {
                    let p=&old[j];
                    if dist<near {near=dist;contact=Some(j);}
                    if dist<8100. && flags&1==0 {
                        let strength=(p[11]*g[15]+p[12]*g[16])*(1.-dist.sqrt()/90.);
                        signal+=strength;
                        gradient+=strength*(dy*cos-dx*sin)/dist.sqrt().max(1.);
                    }
                    fear=p[G+3]>0.53 && p[G]>g[0]*1.03;
                    if !fear && (g[3]<=0.53 || g[0]<=p[G]*1.03 || p[7]==c[7]){continue}
                }
                if dist<best {
                    best=dist;
                    turn=(dy*cos-dx*sin)/dist.sqrt().max(1.)*if fear {-1.}else{1.};
                    target=if fear {None}else{Some(j)};
                }
            }
        }
        let hunger=1.-c[2]/100.;
        let stim=1.-best.sqrt()/g[4];
        let u=AUX+12*i;
        io[u+9]=turn;io[u+10]=stim;io[u+11]=0.;
        let mut out=cells[i];
        // No predefined meanings. Two channels depend on energy, proximity and
        // internal state. Reception can turn either way or alter motor activity.
        out[11]=(g[11]*(hunger-0.4)+g[12]*stim+g[19]*c[4]+io[u+4]).tanh().max(0.);
        out[12]=(g[13]*(hunger-0.4)+g[14]*stim-g[19]*c[4]+io[u+5]).tanh().max(0.);
        out[13]=signal.tanh();
        out[15]=gradient.tanh();
        out[4]=(g[5]*turn+g[6]*c[4]+g[7]*(rng.next()-0.5)+out[15]).tanh();
        out[3]+=0.27*(g[8]*turn+g[9]*out[4]+g[10]*hunger+out[15]+io[u]).tanh()+(rng.next()-0.5)*0.24;
        let v=g[1]*(0.45+oxygen/125.)*(1.+0.25*out[13]+0.5*io[u+1]);
        let (vy,vx)=out[3].sin_cos();
        move_cell(&mut out,v*vx+force[i].0,v*vy+force[i].1,wall);
        if let Some(j)=target {
            if best<(g[0]*0.8+3.).powi(2){
                if j<n {
                    out[2]+=(cells[j][2]*0.55+14.).min(48.);
                    cells[j][2]=0.;io[10]+=1.;
                }else{
                    io[BASE+2*(j-n)]= -1.;io[u+11]=10.*(1.-g[3]*0.6);out[2]+=io[u+11];
                }
            }
        }
        if let Some(j)=contact {
            if flags&2==0 && cells[j][2]>0. {
                // Outward transport may be wasteful. No credit for recipients'
                // future survival, relatedness, or subsequent transfers.
                let gate=(g[18]*(0.5-hunger)+out[13]+io[u+3]-0.12).tanh().max(0.);
                let flux=(out[2]-cells[j][2]).clamp(0.,40.)*gate*0.04;
                out[2]-=flux; cells[j][2]+=flux*0.92; out[14]=flux;
            }
        }
        out[2]-=io[u+7]+0.045+0.002*g[0]+0.035*g[1].powi(2)+0.00065*(temp-g[2]).powi(2)
            +(100.-oxygen)*0.0008+rad*0.00065+0.028*(out[11]+out[12]);
        out[5]+=1.;
        if out[5]>850.+g[0]*38. {out[2]=0.;}
        if out[2]>105.+32.*io[u+2] && cells.len()<CAP {
            out[2]-=58.;
            let mut child=out;
            child[2]=51.;child[3]=rng.next()*std::f64::consts::TAU;
            child[4]=0.;child[5]=0.;io[8]+=1.;child[6]=io[8];child[8]+=1.;
            child[9..G].fill(0.);
            let (sy,sx)=child[3].sin_cos();
            move_cell(&mut child,sx*g[0],sy*g[0],wall);
            mutate(&mut child,&mut rng,rad);
            if flags&4==0 && g[17]+io[u+6]>0. && child[G+17]+io[u+6]>0. {child[9]=out[6];}
            io[AUX+12*cells.len()+8]=i as f64;
            cells.push(child);io[9]+=1.;
        }
        cells[i]=out;
    }
    io[0]=cells.len() as f64;io[1]=nf as f64;io[2]=rng.0 as f64;
    for (i,c) in cells.iter().enumerate(){
        let q=START+STRIDE*i;
        io[q..q+STRIDE].copy_from_slice(c);
    }
}
