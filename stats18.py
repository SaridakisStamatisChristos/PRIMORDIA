"""Room for two 18.0 analysis as fixed in PLAN18.md, stdlib Python 3."""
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
    with Path(__file__).with_name(name+'18.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
stage = read('stage')
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
meetings = {tuple(r[:3]): r[3:] for r in read('meetings')}
sources = [r[0] for r in stage if r[3]]
value = lambda s, line, assay, k: garden.get((s, line, assay), [0]*18)[k]


def share(s, line, top, bottom, assay=0):
    a, b = value(s, line, assay, top), value(s, line, assay, bottom)
    return round(10000*a/b) if b else 0  # basis points keep the tests exact


divided = lambda s, line, assay=0: share(s, line, 5, 4, assay)
# The screen: consecutive seeds, and exactly the first twelve at 10% or more.
assert [r[0] for r in stage] == list(range(24001, 24001+len(stage)))
passed = [r[0] for r in stage if value(r[0], 4, 0, 4) and 10*value(r[0], 4, 0, 5) >= value(r[0], 4, 0, 4)]
assert sources == passed[:12] and (len(sources) == 12 or len(stage) == 60)
both = [s for s in sources if (s, 0, 0) in meetings]
late = lambda s, arm: sum(meetings[s, k, side][arm] for k in range(8) for side in range(2))


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, sum(x > 0 for x in d), exact(d)]


column = lambda f, *args: [f(s, *args) for s in sources]
tests = [
    paired('Divided groups %, six-cell v four-cell rule', column(divided, 1), column(divided, 0), 100),
    paired('Divided groups %, eight-cell v four-cell rule', column(divided, 2), column(divided, 0), 100),
    paired('Longest six-cell chain, release v no release', column(value, 1, 0, 7), column(value, 3, 0, 7)),
    paired('Six-cell cycles per world, release on v disabled', column(value, 1, 0, 0), column(value, 1, 2, 0), 32),
    paired('Six-cell cycles per world, exchange on v cut', column(value, 1, 0, 0), column(value, 1, 1, 0), 32),
    paired('Meetings, line v exchange-cut twin, cells', [late(s, 0) for s in both], [late(s, 1) for s in both], 16*1500),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals), '|')

print('\n| Line | Divided groups % | Sources at 10%+ | Six-cell cycles per world | Exchange cut | Release disabled | Cycles from parents with both % | Best chain | Mean mature group | Lifelong roles % |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for line, name in [(4, 'Stage one'), (0, 'Four-cell rule'), (1, 'Six-cell rule'), (2, 'Eight-cell rule'), (3, 'Six-cell rule, no release')]:
    c = [f'{mean(column(value, line, a, 0))/32:.1f}' if any((s, line, a) in garden for s in sources) else '—' for a in range(3)]
    size = sum(column(value, line, 0, 6))/max(1, sum(column(value, line, 0, 4)))
    print('|', name, f'| {mean(column(divided, line))/100:.1f} | {sum(x >= 1000 for x in column(divided, line))}/{len(sources)} | {c[0]} | {c[1]} | {c[2]} '
          f'| {mean(share(s, line, 8, 0) for s in sources)/100:.1f} | {max(column(value, line, 0, 7))} | {size:.2f} | {mean(share(s, line, 17, 13) for s in sources)/100:.1f} |')

last = {}
for r in read('lines'):
    last[r[0], r[1]] = r[9:12]
print('\nMean release genes in the last generation, energy, bonds, mark')
for line, name in enumerate(['Four-cell', 'Six-cell', 'Eight-cell']):
    v = [[x/64 for x in last[s, line]] for s in sources if (s, line) in last]
    print(name, ' '.join(f'{mean(x[k] for x in v):.1f} (up in {sum(x[k] > 0 for x in v)}/{len(v)})' for k in range(3)))
print(f'\nScreen: {len(stage)} sources, {sum(r[2] > 0 for r in stage)} with a donor, {len(passed)} at 10%+ divided after stage one.')
