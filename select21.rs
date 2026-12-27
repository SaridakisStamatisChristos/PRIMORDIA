// 21.0. Replication of 18.0 and 20.0 on new sources. Compiled with the arena12 and primordia13 to
// primordia21 flags. A source enters when stage one leaves at least 10% of mature groups divided.
// Then the four-cell and six-cell rules are bred with release on and off, by the code of 18.0.
const LINES21: [usize; 4] = [0,5,1,3];

fn trials21(seed:u32, shrink:u32) {
    let Some(wild)=wild15(seed) else {return};
    let Some(first)=evolve15(seed,3,&wild,shrink) else {println!("LOST{seed},4");return};
    let (n,d)=count18(seed,4,0,&first,false,false);
    if n==0 || 10*d<n {return}
    for line in LINES21 {
        let Some(pop)=line18(seed,line,&first,100/shrink) else {continue};
        let on=LINES18[line].1;
        garden18(seed,line,0,&pop,false,on);
        garden18(seed,line,1,&pop,true,on);
        if on {garden18(seed,line,2,&pop,false,false)}
    }
}

#[test]
fn replication_crosses_size_with_release() {
    assert_eq!(LINES21.map(|k|LINES18[k]),[(0,true),(0,false),(1,true),(1,false)]);
}
