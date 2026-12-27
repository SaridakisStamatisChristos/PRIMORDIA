"""Mechanism 22.0 analysis as fixed in PLAN22.md, stdlib Python 3."""
import csv
from collections import Counter
from pathlib import Path
from statistics import mean, median, stdev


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
    with Path(__file__).with_name(name+'.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


SOURCES = [r[0] for r in read('stage21') if r[3]]
old = {tuple(r[:3]): r[3:] for r in read('garden21')}
new = {tuple(r[:3]): r[3:] for r in read('assay22')}
assert len(SOURCES) == 36 and {k[0] for k in new} == set(SOURCES)
# The identity check: founders repeat the archive exactly. Order is cycles, group, divided and cell ticks.
for s in SOURCES:
    a, b = old[s, 4, 0], new[s, 4, 0]
    assert [a[0], a[4], a[5], a[6]] == b[3:]


def ratio(d, n):
    return round(10000*d/n) if n else 0  # basis points keep the tests exact


def fixed(line, assay=0):
    return [ratio(r[5], r[4]) for r in (new.get((s, line, assay), [0]*7) for s in SOURCES)]


blocked = [ratio(old[s, 5, 0][5], old[s, 5, 0][4]) for s in SOURCES]
four4, four6, six4, six6, bare6 = (fixed(k) for k in range(6, 11))


def row(name, a, b):
    d = [x-y for x, y in zip(a, b)]
    half = 1.96*stdev(d)/len(d)**.5
    return [name, len(d), mean(d)/100, (mean(d)-half)/100, (mean(d)+half)/100, median(d)/100,
            sum(x > 0 for x in d), sum(x < 0 for x in d), exact(d)]


tests = [
    row('Program: six-cell v four-cell program, six-cell rule', six6, four6),
    row('Rule: six-cell v four-cell rule, six-cell program', six6, six4),
    row('Link to the mark: kept v removed, six-cell rule', six6, bare6),
    row('No sweep: release blocked v fixed four-cell program, four-cell rule', blocked, four4),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test, points of divided groups | n | Mean difference | 95% low | 95% high | Median | Sources up | Sources down | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.3g}' for v in vals), '|')

LINES = ((6, 'Four-cell program, four-cell rule'), (7, 'Four-cell program, six-cell rule'), (8, 'Six-cell program, four-cell rule'),
         (9, 'Six-cell program, six-cell rule'), (10, 'Six-cell program without mark, six-cell rule'))
barren = Counter((r[1]) for r in read('select22') if r[3] == 0)
print('\n| Line | Divided groups % | Sources at 10%+ | With release disabled % | Mean mature group | Six-cell cycles per world | Generations with no score % |\n|---|---:|---:|---:|---:|---:|---:|')
for k, name in LINES:
    rows = [new.get((s, k, 0), [0]*7) for s in SOURCES]
    d = fixed(k)
    print(f'| {name} | {mean(d)/100:.1f} | {sum(x >= 1000 for x in d)}/36 | {mean(fixed(k, 2))/100:.1f} '
          f'| {sum(r[6] for r in rows)/max(1, sum(r[4] for r in rows)):.2f} | {mean(r[3] for r in rows)/32:.1f} | {100*barren[k]/3600:.1f} |')

print('\n| Six-cell program, six-cell rule | Sources | Divided groups % | Mark removed % | Program under four-cell rule % |\n|---|---:|---:|---:|---:|')
for name, test in (('Absolute mark weight 32 or more', lambda w: w >= 32), ('Below 32', lambda w: w < 32)):
    pick = [i for i, s in enumerate(SOURCES) if test(abs(new[s, 9, 0][2]))]
    print(f'| {name} | {len(pick)} | ' + ' | '.join(f'{mean(v[i] for i in pick)/100:.1f}' for v in (six6, bare6, six4)) + ' |')

print('\n| Source | Six-cell program (energy, bonds, mark) | Founders | Four, four | Four, six | Six, four | Six, six | Six without mark, six |\n|---|---|---:|---:|---:|---:|---:|---:|')
for i, s in enumerate(SOURCES):
    print(f'| {s} | {new[s, 9, 0][:3]} | ' + ' | '.join(f'{v[i]/100:.1f}' for v in (fixed(4), four4, four6, six4, six6, bare6)) + ' |')
