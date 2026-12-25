"""Cleavage 17.0 analysis as fixed in PLAN17.md, stdlib Python 3."""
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
    with Path(__file__).with_name(name+'17.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
donors = read('donors')
assert [r[0] for r in donors] == list(range(23001, 23017))
sources = [r[0] for r in donors if r[2]]
chains = {tuple(r[:3]): r[3:] for r in read('chains')}
meetings = {tuple(r[:3]): r[3:] for r in read('meetings')}
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
both = [s for s in sources if (s, 0, 0) in meetings]
assert len(meetings) == len(both)*16 and len(chains) % 64 == 0

worlds = lambda s, a: [chains[s, a, w] for w in range(64) if (s, a, w) in chains]
best = lambda s, a, k=3: max((w[k] for w in worlds(s, a)), default=0)
cycles = lambda s, a: sum(w[2] for w in worlds(s, a))
late = lambda s, arm: sum(meetings[s, k, side][arm] for k in range(8) for side in range(2))


def share(s, on, top, bottom):
    g = garden.get((s, on, 0))
    return round(10000*g[top]/g[bottom]) if g and g[bottom] else 0  # basis points keep the test exact


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, sum(x > 0 for x in d), exact(d)]


tests = [
    paired('Longest body chain, release line v control line', [best(s, 1) for s in sources], [best(s, 0) for s in sources]),
    paired('Longest body chain, release on v disabled', [best(s, 1) for s in sources], [best(s, 2) for s in sources]),
    paired('Body cycles per world, release line v control line', [cycles(s, 1) for s in sources], [cycles(s, 0) for s in sources], 64),
    paired('Meetings, release line v zeroed twin, cells', [late(s, 0) for s in both], [late(s, 1) for s in both], 16*1500),
    paired('Divided groups %, release v control', [share(s, 1, 5, 4) for s in sources], [share(s, 0, 5, 4) for s in sources], 100),
    paired('Lifelong roles %, release v control', [share(s, 1, 11, 7) for s in sources], [share(s, 0, 11, 7) for s in sources], 100),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals), '|')

print('\n| Assay | Mean longest | Best | Best loss-free | Worlds at 20+ | Sources at 20+ | Worlds at 10+ | Body cycles per world |\n|---|---:|---:|---:|---:|---:|---:|---:|')
names = ['Control line', 'Release line', 'Release line, disabled']
for a, name in enumerate(names):
    w = [x for s in sources for x in worlds(s, a)]
    print('|', name, f'| {mean(best(s, a) for s in sources):.4g} | {max(x[3] for x in w)} | {max(x[4] for x in w)} '
          f'| {sum(x[3] >= 20 for x in w)}/{len(w)} | {sum(best(s, a) >= 20 for s in sources)}/{len(sources)} '
          f'| {sum(x[3] >= 10 for x in w)}/{len(w)} | {sum(x[2] for x in w)/len(w):.1f} |')

print('\n| Assay | Splits that qualify | Of those, both halves regrow | Chains ended by shedding | Mean mature group |\n|---|---:|---:|---:|---:|')
for a, name in enumerate(names):
    w = [x for s in sources for x in worlds(s, a)]
    t = [sum(x[k] for x in w) for k in range(14)]
    print('|', name, f'| {100*t[5]/(t[5]+t[6]):.1f}% | {100*t[2]/t[5]:.1f}% | {100*t[10]/sum(t[9:14]):.1f}% | {t[7]/t[8]:.2f} |')

print('\n| Trade-off line | Body cycles per deme | With exchange cut | Divided groups % | Lifelong % of committed |\n|---|---:|---:|---:|---:|')
for on, name in enumerate(['Control', 'Release']):
    print('|', name, '|', ' | '.join(f'{mean(garden.get((s, on, cut), [0])[0] for s in sources)/32:.1f}' for cut in range(2)),
          f'| {mean(share(s, on, 5, 4) for s in sources)/100:.2f} | {mean(share(s, on, 11, 7) for s in sources)/100:.1f} |')

last = {}
for r in read('lines'):
    last[r[0], r[1]] = r[11:14]
print('\nMean release genes in the last generation, energy, bonds, mark')
for line, name in [(1, 'Relay'), (3, 'Trade-off')]:
    v = [[x/64 for x in last[s, line]] for s in sources if (s, line) in last]
    print(name, ' '.join(f'{mean(x[k] for x in v):.1f} (up in {sum(x[k] > 0 for x in v)}/{len(v)})' for k in range(3)))
