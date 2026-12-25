"""Bodies 15.0 analysis as fixed in PLAN15.md, stdlib Python 3."""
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
    with Path(__file__).with_name(name+'15.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
donors = read('donors')
assert [r[0] for r in donors] == list(range(21001, 21017))
sources = [r[0] for r in donors if r[2]]
chains = {tuple(r[:3]): r[3:] for r in read('chains')}
rivals = {tuple(r[:5]): r[5:] for r in read('rivals')}
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
both = [s for s in sources if (s, 0, 0, 0, 0) in rivals]
assert len(rivals) == len(both)*64 and len(chains) % 64 == 0

worlds = lambda s, line: [chains[s, line, w] for w in range(64) if (s, line, w) in chains]
best = lambda s, line, k=3: max((w[k] for w in worlds(s, line)), default=0)
cycles = lambda s, line: sum(w[2] for w in worlds(s, line))
late = lambda s, fast, solo, arm: sum(rivals[s, fast, solo, k, side][arm] for k in range(8) for side in range(2))
body = lambda s, line, cut: garden.get((s, line, cut), [0]*7)[0]


def divided(s, line):
    g = garden.get((s, line, 0))
    return round(10000*g[5]/g[4]) if g and g[4] else 0  # basis points keep the test exact


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, sum(x > 0 for x in d), exact(d)]


C = 16*1500  # mean living cells per contest
gap = {(f, solo): [late(s, f, solo, 0)-late(s, f, solo, 1) for s in both] for f in range(2) for solo in range(2)}
tests = [
    paired('Longest body chain, body line v random', [best(s, 2) for s in sources], [best(s, 0) for s in sources]),
    paired('Longest body chain, body line v original-rule line', [best(s, 2) for s in sources], [best(s, 1) for s in sources]),
    paired('Body cycles per world, body line v original-rule line', [cycles(s, 2) for s in sources], [cycles(s, 1) for s in sources], 64),
    paired('Rivals, fast drainage with bonds, cells', [late(s, 1, 0, 0) for s in both], [late(s, 1, 0, 1) for s in both], C),
    paired('Fast drainage, advantage with bonds v without', gap[1, 0], gap[1, 1], C),
    paired('Standard drainage, advantage with bonds v without', gap[0, 0], gap[0, 1], C),
    paired('Trade-off body cycles per deme, exchange on v off', [body(s, 3, 0) for s in sources], [body(s, 3, 1) for s in sources], 32),
    paired('Divided groups %, exchange open v blocked', [divided(s, 4) for s in sources], [divided(s, 5) for s in sources], 100),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals), '|')

print('\n| Line | Mean longest body chain | Best | Worlds at 20+ | Body cycles per world | Splits that qualify | Of those, both halves regrow | Mean mature group |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for line, name in enumerate(['Random', 'Original rule', 'Body rule']):
    w = [x for s in sources for x in worlds(s, line)]
    t = [sum(x[k] for x in w) for k in range(9)]
    print('|', name, f'| {mean(best(s, line) for s in sources):.4g} | {max(x[3] for x in w)} | {sum(x[3] >= 20 for x in w)}/{len(w)} '
          f'| {t[2]/len(w):.1f} | {100*t[5]/(t[5]+t[6]):.1f}% | {100*t[2]/t[5]:.1f}% | {t[7]/t[8]:.2f} |')

print('\n| How chains end | Body split | Shed single cells | Other split | Merged | Died |\n|---|---:|---:|---:|---:|---:|')
for line, name in enumerate(['Random', 'Original rule', 'Body rule']):
    t = [sum(x[9+k] for s in sources for x in worlds(s, line)) for k in range(5)]
    print('|', name, '|', ' | '.join(f'{100*x/sum(t):.1f}%' for x in t), '|')

print('\n| Trade-off line | Body cycles per deme, exchange on | Off | Divided groups % | Sources at 10%+ |\n|---|---:|---:|---:|---:|')
for line, name in [(3, 'Evolved from scratch'), (4, 'Seeded'), (5, 'Seeded, exchange blocked')]:
    print('|', name, f'| {mean(body(s, line, 0) for s in sources)/32:.1f} | {mean(body(s, line, 1) for s in sources)/32:.1f} '
          f'| {mean(divided(s, line) for s in sources)/100:.2f} | {sum(divided(s, line) >= 1000 for s in sources)}/{len(sources)} |')
