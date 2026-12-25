"""Lineage 13.0 analysis as fixed in PLAN13.md, stdlib Python 3."""
import csv
from collections import Counter
from pathlib import Path
from statistics import mean, median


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
    with Path(__file__).with_name(name+'13.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


def table(title, tests, holm):
    p = 0
    for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
        p = max(p, min(1, (len(tests)-i)*r[-1]))
        r.append(p if holm else None)
    print('\n'+title+'\n\n| Test | n | First | Second | Difference | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|')
    for name, *vals in tests:
        print('|', name, '|', ' | '.join('—' if v is None else str(v) if isinstance(v, int) else f'{v:.5g}' for v in vals), '|')


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
donors = read('donors')
assert [r[0] for r in donors] == [*range(17001, 17097), *range(19001, 19033)]
matched = {r[0] for r in donors if r[2]}

# A. Twins
rows = read('twins')
data = {tuple(r[:4]): r[4:] for r in rows}
twins = sorted(s for s in matched if s < 18000)
assert len(rows) == len(data) == len(twins)*64


def contest(data, s, mode, side, arm, cells):
    return data[s, mode, side, 8][2+arm] if cells else sum(data[s, mode, side, k][arm] for k in range(1, 9))


primary, extra = [], []
for cells, label in enumerate(['splits', 'final cells']):
    gap = {}
    for mode, name in enumerate(['Sham', 'Exchange cut', 'Mark responses muted', 'Exchange cut, control genomes']):
        a, b = ([sum(contest(data, s, mode, h, arm, cells) for h in range(2)) for s in twins] for arm in range(2))
        gap[mode] = [x-y for x, y in zip(a, b)]
        (primary if mode in (1, 2) else extra).append([f'{name}, {label}', len(twins), mean(a)/2, mean(b)/2, mean(gap[mode])/2, exact(gap[mode])])
    d = [x-y for x, y in zip(gap[1], gap[3])]
    primary.append([f'Pattern minus control genomes, {label}', len(twins), None, None, mean(d)/2, exact(d)])
table('Twins. First is untreated, second treated. Means per contest.', primary, True)
table('Twins, uncorrected checks.', extra, False)

# B. Selection
sources = sorted(s for s in matched if s > 19000)
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
chains = {tuple(r[:3]): r[3:] for r in read('chains')}
rows = read('duels')
duels = {tuple(r[:4]): r[4:] for r in rows}
both = [s for s in sources if (s, 0, 0, 1) in duels]
assert len(rows) == len(duels) == len(both)*64
cycles = lambda s, line, cut=0: garden.get((s, line, cut), [0])[0]
best = lambda s, line, k: max((chains[s, line, w][k] for w in range(4) if (s, line, w) in chains), default=0)


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, exact(d)]


tests = [paired('Garden cycles per deme, selected v random', [cycles(s, 2) for s in sources], [cycles(s, 1) for s in sources], 32)]
for cells, label in enumerate(['splits', 'final cells']):
    a, b = ([sum(contest(duels, s, k, h, arm, cells) for k in range(4) for h in range(2)) for s in both] for arm in range(2))
    tests.append(paired(f'Duel {label}, selected v random', a, b, 8))
for k, label in [(3, 'Longest chain'), (4, 'Longest loss-free chain')]:
    tests.append(paired(f'{label}, selected v random', [best(s, 2, k) for s in sources], [best(s, 1, k) for s in sources]))
tests.append(paired('Selected garden cycles per deme, exchange on v off', [cycles(s, 2) for s in sources], [cycles(s, 2, 1) for s in sources], 32))
table('Selection. Means per source.', tests, True)

print('\nLine, garden cycles per deme, loss-free share, worlds with depth 20+, loss-free 20+, best depth, best loss-free')
for line, name in enumerate(['Ancestor', 'Random', 'Selected']):
    w = [chains[k] for k in sorted(chains) if k[1] == line]
    g = [garden[k] for k in sorted(garden) if k[1] == line and k[2] == 0]
    print(name, f'{sum(x[0] for x in g)/32/len(sources):.4g}', f'{sum(x[1] for x in g)/max(1, sum(x[0] for x in g)):.3f}',
          f'{sum(x[3] >= 20 for x in w)}/{len(w)}', f'{sum(x[4] >= 20 for x in w)}/{len(w)}', max(x[3] for x in w), max(x[4] for x in w))
print('Sources with a selected world at depth 20+:', sum(best(s, 2, 3) >= 20 for s in sources), 'of', len(sources),
      '· random:', sum(best(s, 1, 3) >= 20 for s in sources))

lines = {}
for r in read('lines'):
    lines.setdefault((r[0], r[1]), []).append(r[3:])
for arm, name in enumerate(['random', 'selected']):
    h2, reg = [], []
    for s in sources:
        g = lines[s, arm]
        diff = sum(r[3]/r[2]-r[0]/16 for r in g[:-1] if r[2])
        if len(g) == 100 and diff:
            h2.append((g[-1][0]-g[0][0])/16/diff)
        n, x, y, xx, xy, yy = (sum(r[5+k] for r in g) for k in range(6))
        if n*xx > x*x:
            reg.append((n*xy-x*y)/(n*xx-x*x))
    print(f'{name}: sources completing 100 generations {sum(len(lines[s, arm]) == 100 for s in sources)}, '
          f'median parent-offspring slope {median(reg):.3f}'+(f', median realized heritability {median(h2):.3f}' if arm else ''))
