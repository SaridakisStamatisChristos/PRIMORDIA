"""Instrument a disposable checkout only, leaving shipped engine untouched in git."""
from pathlib import Path
p = Path('relay.rs')
s = p.read_text()
assert "mode>2" in s
s = s.replace("mode>2", "mode>3", 1)
assert "let mut q=World::new" in s
s = s.replace("let mut q=World::new", "if mode==3 { let c=donor[mix9(env,91) as usize % donor.len()].1; for (i,p) in donor.iter_mut().enumerate(){ *p=(i,c); } }\n        let mut q=World::new", 1)
assert "mode in 0..3" in s
s = s.replace("mode in 0..3", "mode in 0..4", 1)
assert "digest(&q)]" in s
s = s.replace("digest(&q)]", "digest(&q),q.obs.paired,q.obs.intact_pairs]", 1)
p.write_text(s)
