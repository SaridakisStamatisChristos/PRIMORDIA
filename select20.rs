// 20.0. The missing control of 18.0. Compiled with the arena12 and primordia13 to primordia20 flags.
// Line 5 breeds under the four-cell rule with release off, from the same founders, draws and
// environments as lines 0 to 3 of 18.0. The stage-one garden is printed again as an identity check.
fn trials20(seed:u32, shrink:u32) {
    let wild=wild15(seed).unwrap();
    let first=evolve15(seed,3,&wild,shrink).unwrap();
    garden18(seed,4,0,&first,false,false);
    let Some(pop)=line18(seed,5,&first,100/shrink) else {return};
    garden18(seed,5,0,&pop,false,false);
    garden18(seed,5,1,&pop,true,false);
}

#[test]
fn control_differs_from_18_in_one_setting() {
    let (small_on,small_off,large_on,large_off)=(LINES18[0],LINES18[5],LINES18[1],LINES18[3]);
    assert_eq!((small_on.0,small_on.1,small_off.1),(small_off.0,true,false));
    assert_eq!((large_on.0,large_on.1,large_off.1),(large_off.0,true,false));
    assert_eq!((small_off.0,large_off.0),(0,1));
}

#[test]
fn blocked_release_ignores_its_genes() {
    let mut p=vec![Genome::plain();FOUNDERS];
    let mut plain=deme18(&p,5,RELAY|TRADE,false,0);
    for g in &mut p {g.cleave=[64,64,64]}
    let mut armed=deme18(&p,5,RELAY|TRADE,false,0);
    for _ in 0..100 {plain.step();armed.step()}
    let bonds=|w:&World|w.cells.iter().map(|c|c.as_ref().map(|c|(c.id,c.b))).collect::<Vec<_>>();
    assert_eq!(bonds(&plain),bonds(&armed));
}
