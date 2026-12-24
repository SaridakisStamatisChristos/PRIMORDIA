set -eu
sed -e '/^struct Observer {/a\    attempts: [u32;2],' \
    -e '/o.splits += 1;/a\            if parent.root<=2 {o.attempts[(parent.root-1) as usize]+=1;}' \
    -e 's/arena12(args/ study(args/' world.rs > study.rs
echo 'include!("study_stats.rs");' >> study.rs
rustc --edition 2021 -O --cfg arena12 study.rs -o study
