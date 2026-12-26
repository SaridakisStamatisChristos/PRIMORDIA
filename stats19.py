"""Open water 19.0 analysis as fixed in PLAN19.md, stdlib Python 3."""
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
    with Path(__file__).with_name(name+'19.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
screened = read('sources')
sources = [r[0] for r in screened if r[3]]
screen = {tuple(r[:2]): r[2:] for r in read('screen')}
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
meetings = {tuple(r[:4]): r[4:] for r in read('meetings')}
passes = lambda s, step: (s, step) in screen and screen[s, step][0] > 0 and 10*screen[s, step][1] >= screen[s, step][0]
# Consecutive seeds, and exactly the first twelve that pass both steps.
assert [r[0] for r in screened] == list(range(25001, 25001+len(screened)))
ready = [r[0] for r in screened if passes(r[0], 0) and passes(r[0], 1)]
assert sources == ready[:12] and (len(sources) == 12 or len(screened) == 80)

value = lambda s, arm, assay, k: garden.get((s, arm, assay), [0]*8)[k]


def ratio(s, arm, top, bottom, scale):
    a, b = value(s, arm, 0, top), value(s, arm, 0, bottom)
    return round(scale*a/b) if b else 0  # integers keep the tests exact


divided = lambda s, arm: ratio(s, arm, 4, 3, 10000)
size = lambda s, arm: ratio(s, arm, 5, 3, 1000)
both = [s for s in sources if (s, 0, 0, 0) in meetings]
late = lambda s, test, arm: sum(meetings[s, test, k, side][arm] for k in range(8) for side in range(2))


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, sum(x > 0 for x in d), exact(d)]


column = lambda f, *args: [f(s, *args) for s in sources]
tests = [
    paired('Divided groups %, open basins v bred line', column(divided, 0), column(divided, 5), 100),
    paired('Divided groups %, large-body pools v bred line', column(divided, 2), column(divided, 5), 100),
    paired('Divided groups %, large-body pools, exchange open v blocked', column(divided, 2), column(divided, 3), 100),
    paired('Mean mature body, large-body v any-group pools', column(size, 2), column(size, 1), 1000),
    paired('Four-cell cycles per world, any-group pools, release on v disabled', column(value, 1, 2, 0), column(value, 1, 3, 0), 32),
    paired('Cells, open-basin survivors v solitary twins', [late(s, 0, 0) for s in both], [late(s, 0, 1) for s in both], 16*1500),
    paired('Cells, open-basin survivors v bred line', [late(s, 1, 0) for s in both], [late(s, 1, 1) for s in both], 16*1500),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals), '|')

print('\n| Line | Divided groups % | Sources at 10%+ | Mean mature body | Six-cell cycles per world | Exchange cut | Four-cell cycles per world | Release disabled |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for arm, name in [(5, 'Bred line'), (0, 'Open basins'), (1, 'Pools, any group'), (2, 'Pools, six cells or more'), (3, 'Same, exchange blocked'), (4, 'Same, from the unbred ancestor')]:
    print('|', name, f'| {mean(column(divided, arm))/100:.1f} | {sum(x >= 1000 for x in column(divided, arm))}/{len(sources)} | {mean(column(size, arm))/1000:.2f} | '
          +' | '.join(f'{mean(column(value, arm, a, 0))/32:.1f}' for a in range(4)), '|')

land = {tuple(r[:3]): r[3:] for r in read('land')}
shown = [1, 5, 10, 20, 40, 60, 80, 100]
print('\n| Divided groups % by period of 600 ticks | '+' | '.join(map(str, shown))+' |\n|---|'+'---:|'*len(shown))
for arm, name in enumerate(['Open basins', 'Pools, any group', 'Pools, six cells or more', 'Same, exchange blocked', 'Same, from the unbred ancestor']):
    cells = []
    for g in shown:
        rows = [land[s, arm, g] for s in sources if (s, arm, g) in land and land[s, arm, g][2]]
        cells.append(f'{100*mean(r[3]/r[2] for r in rows):.1f}' if rows else '—')
    print('|', name, '|', ' | '.join(cells), '|')
print(f'\nScreen: {len(screened)} sources, {sum(passes(r[0], 0) for r in screened)} at 10%+ after stage one, {len(ready)} after both steps.')
print('Arms lost:', {arm: sum((s, arm, 0) not in garden for s in sources) for arm in range(5)})
