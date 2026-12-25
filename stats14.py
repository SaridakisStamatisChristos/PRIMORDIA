"""Threshold 14.0 analysis as fixed in PLAN14.md, stdlib Python 3."""
import csv
from collections import Counter
from pathlib import Path
from statistics import mean


def exact(d):
    counts = Counter({0: 1})
    for x in d:
        updated = Counter()
        for k, n in counts.items():
            updated[k+x] += n
            updated[k-x] += n
        counts = updated
    return sum(n for k, n in counts.items() if abs(k) >= abs(sum(d))) / 2**len(d)


def read(name):
    with Path(__file__).with_name(name+'14.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
donors = read('donors')
assert [r[0] for r in donors] == list(range(20001, 20021))
sources = [r[0] for r in donors if r[2]]
chains = {tuple(r[:3]): r[3:] for r in read('chains')}
rivals = {tuple(r[:4]): r[4:] for r in read('rivals')}
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
both = [s for s in sources if (s, 0, 0, 0) in rivals]
assert len(rivals) == len(both)*32 and len(chains) % 64 == 0

best = lambda s, line, k=3: max((chains[s, line, w][k] for w in range(64) if (s, line, w) in chains), default=0)
late = lambda s, solo, arm: sum(rivals[s, solo, k, side][arm] for k in range(8) for side in range(2))
reactions = lambda s, line, cut: garden.get((s, line, cut), [0]*7)[3]


def divided(s, line):
    g = garden.get((s, line, 0))
    return round(10000*g[5]/g[4]) if g and g[4] else 0  # basis points keep the test exact


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, sum(x > 0 for x in d), exact(d)]


C = 16*1500  # mean living cells per contest
gap = {solo: [late(s, solo, 0)-late(s, solo, 1) for s in both] for solo in range(2)}
tests = [
    paired('Longest chain, depth line v random', [best(s, 2) for s in sources], [best(s, 0) for s in sources]),
    paired('Longest chain, depth line v split line', [best(s, 2) for s in sources], [best(s, 1) for s in sources]),
    paired('Rivals with bonds, cells', [late(s, 0, 0) for s in both], [late(s, 0, 1) for s in both], C),
    paired('Rivals without bonds, cells', [late(s, 1, 0) for s in both], [late(s, 1, 1) for s in both], C),
    paired('Bonds change the advantage, cells', gap[0], gap[1], C),
    paired('Evolved line reactions per deme, exchange on v off', [reactions(s, 3, 0) for s in sources], [reactions(s, 3, 1) for s in sources], 32),
    paired('Divided groups %, exchange open v blocked', [divided(s, 4) for s in sources], [divided(s, 5) for s in sources], 100),
    paired('Seeded line reactions per deme, exchange on v off', [reactions(s, 4, 0) for s in sources], [reactions(s, 4, 1) for s in sources], 32),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.5g}' for v in vals), '|')

print('\n| Line | Mean longest chain | Best | Best loss-free | Worlds at 20+ | Loss-free 20+ | Sources at 20+ |\n|---|---:|---:|---:|---:|---:|---:|')
for line, name in enumerate(['Random', 'Splits', 'Chain depth']):
    w = [v for k, v in chains.items() if k[1] == line]
    print('|', ' | '.join(map(str, [name, f'{mean(best(s, line) for s in sources):.4g}', max(x[3] for x in w), max(x[4] for x in w),
          f'{sum(x[3] >= 20 for x in w)}/{len(w)}', f'{sum(x[4] >= 20 for x in w)}/{len(w)}',
          f'{sum(best(s, line) >= 20 for s in sources)}/{len(sources)}'])), '|')

print('\n| Trade-off line | Reactions per deme, exchange on | Off | Births | Divided groups % |\n|---|---:|---:|---:|---:|')
for line, name in [(3, 'Evolved from scratch'), (4, 'Seeded'), (5, 'Seeded, exchange blocked'), (6, 'Hand-built generalist'), (7, 'Hand-built specialist')]:
    births = mean(garden.get((s, line, 0), [0]*7)[1] for s in sources)/32
    print('|', name, '|', f'{mean(reactions(s, line, 0) for s in sources)/32:,.0f} | {mean(reactions(s, line, 1) for s in sources)/32:,.0f} | {births:,.0f} | {mean(divided(s, line) for s in sources)/100:.2f} |')
