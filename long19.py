"""Open water 19.0 follow-up. `long19.py DIRECTORY` archives native output. Without arguments it analyses."""
import csv
from collections import Counter
from pathlib import Path
from statistics import mean
import sys

FILE = Path(__file__).with_name('long19.csv')
HEAD = 'seed,exchangeBlocked,period,basinsAlive,cells,groups,divided,groupCells,groupsOfSix,bondGeneSum'


def read(path):
    with path.open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


def exact(d):
    counts = Counter({0: 1})
    for x in d:
        updated = Counter()
        for k, n in counts.items():
            updated[k+x] += n
            updated[k-x] += n
        counts = updated
    return sum(n for k, n in counts.items() if abs(k) >= abs(sum(d))) / 2**len(d)


sources = [r[0] for r in read(FILE.with_name('sources19.csv')) if r[3]]
if len(sys.argv) > 1:
    rows = [line[8:] for s in sources for line in (Path(sys.argv[1]) / f'k{s}').read_text().splitlines() if line.startswith('LONGLAND')]
    FILE.write_text('\n'.join([HEAD, *rows])+'\n')

data = {tuple(r[:3]): r[3:] for r in read(FILE)}
assert set(data) == {(s, b, g) for s in sources for b in range(2) for g in range(10, 501, 10)}
# The first 60,000 ticks with exchange open repeat arm 0 exactly.
for r in read(FILE.with_name('land19.csv')):
    if r[1] == 0 and r[2] % 10 == 0:
        assert data[r[0], 0, r[2]] == r[3:]


def share(s, blocked, first, last):
    v = [data[s, blocked, g] for g in range(first, last+1, 10)]
    return round(mean(10000*r[3]/r[2] if r[2] else 0 for r in v))  # basis points keep the tests exact


late = [share(s, 0, 410, 500) for s in sources]
early = [share(s, 0, 60, 100) for s in sources]
blocked = [share(s, 1, 410, 500) for s in sources]
tests = [['Late share %, exchange open v blocked', late, blocked], ['Late v early share %, exchange open', late, early]]
raw = [exact([x-y for x, y in zip(a, b)]) for _, a, b in tests]
holm = [min(1, 2*min(raw))]*2 if raw[0] == raw[1] else [max(min(1, 2*min(raw)), x) if x == max(raw) else min(1, 2*x) for x in raw]
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for (name, a, b), r, h in zip(tests, raw, holm):
    print(f'| {name} | {len(a)} | {mean(a)/100:.4g} | {mean(b)/100:.4g} | {(mean(a)-mean(b))/100:.4g} | {sum(x > y for x, y in zip(a, b))} | {r:.4g} | {h:.4g} |')
shown = [10, 50, 100, 200, 300, 400, 500]
print('\n| Divided groups %, thousand ticks | '+' | '.join(str(g*6//10) for g in shown)+' |\n|---|'+'---:|'*len(shown))
for b, name in enumerate(['Exchange open', 'Exchange blocked']):
    print('|', name, '|', ' | '.join(f'{mean(share(s, b, g, g) for s in sources)/100:.1f}' for g in shown), '|')
print(f'\nSources at 10%+ late: open {sum(x >= 1000 for x in late)}/{len(late)}, blocked {sum(x >= 1000 for x in blocked)}/{len(late)}. '
      f'Late share by source, open: {", ".join(f"{x/100:.1f}" for x in late)}')
alive = lambda b: sum(data[s, b, 500][0] for s in sources)
print(f'Living basins at the end: open {alive(0)}/{16*len(sources)}, blocked {alive(1)}/{16*len(sources)}')
size = lambda b: sum(data[s, b, 500][4] for s in sources)/sum(data[s, b, 500][2] for s in sources)
print(f'Mean mature body at the end: open {size(0):.2f}, blocked {size(1):.2f}')
