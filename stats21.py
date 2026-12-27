"""Replication 21.0 analysis as fixed in PLAN21.md, stdlib Python 3."""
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
    with Path(__file__).with_name(name+'21.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
stage = read('stage')
garden = {tuple(r[:3]): r[3:] for r in read('garden')}
SOURCES = [r[0] for r in stage if r[3]]
N = len(SOURCES)
# Consecutive seeds, entry by the screen alone, and collection stopped at the 36th entry.
assert [r[0] for r in stage] == list(range(31001, 31001+len(stage))) and len(stage) <= 120
for seed, *_, entered in stage:
    r = garden.get((seed, 4, 0))
    assert entered == int(bool(r and r[4] and 10*r[5] >= r[4]))
assert N == 36 and stage[-1][3] or N < 36 and len(stage) == 120


def value(s, line, assay, k):
    return garden.get((s, line, assay), [0]*18)[k]


def divided(line, assay=0):
    out = []
    for s in SOURCES:
        a, b = value(s, line, assay, 5), value(s, line, assay, 4)
        out.append(round(10000*a/b) if b else 0)  # basis points keep the tests exact
    return out


small_on, small_off, large_on, large_off = (divided(k) for k in (0, 5, 1, 3))


def row(name, d):
    half = 1.96*stdev(d)/len(d)**.5
    return [name, len(d), mean(d)/100, (mean(d)-half)/100, (mean(d)+half)/100, median(d)/100, sum(x > 0 for x in d), exact(d)]


tests = [
    row('Four-cell rule, release off v on', [a-b for a, b in zip(small_off, small_on)]),
    row('Release on, six-cell v four-cell rule', [a-b for a, b in zip(large_on, small_on)]),
    row('Cost of release, four-cell minus six-cell rule', [(b-a)-(d-c) for a, b, c, d in zip(small_on, small_off, large_on, large_off)]),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test, points of divided groups | n | Mean difference | 95% low | 95% high | Median | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.3g}' for v in vals), '|')

print('\n| Divided groups % | Release on | Sources at 10%+ | Release off | Sources at 10%+ |\n|---|---:|---:|---:|---:|')
for name, a, b in (('Four-cell rule', small_on, small_off), ('Six-cell rule', large_on, large_off)):
    print(f'| {name} | {mean(a)/100:.1f} | {sum(x >= 1000 for x in a)}/{N} | {mean(b)/100:.1f} | {sum(x >= 1000 for x in b)}/{N} |')

good = lambda r: r[2] > 0 and r[-1] <= .05
loss = mean(small_off) >= 1000 and 2*sum(x >= 1000 for x in small_off) >= N and good(tests[0])
print(f'\nThe loss replicates: {loss}\nLarger bodies keep specialists with release available: {good(tests[1])}\n'
      f'Larger bodies protect against release specifically: {good(tests[0]) and good(tests[2])}')

print('\n| Line | Mean mature group | Six-cell cycles per world | Exchange cut | Release disabled | Divided % with release disabled |\n|---|---:|---:|---:|---:|---:|')
for name, line in (('Four-cell, on', 0), ('Four-cell, off', 5), ('Six-cell, on', 1), ('Six-cell, off', 3)):
    get = lambda assay, k: [value(s, line, assay, k) for s in SOURCES]
    on = line in (0, 1)
    print(f'| {name} | {sum(get(0, 6))/max(1, sum(get(0, 4))):.2f} | {mean(get(0, 0))/32:.1f} | {mean(get(1, 0))/32:.1f} '
          f'| {f"{mean(get(2, 0))/32:.1f}" if on else "—"} | {f"{mean(divided(line, 2))/100:.1f}" if on else "—"} |')

print('\n| Source | Founders | Four-cell, on | Four-cell, off | Six-cell, on | Six-cell, off |\n|---|---:|---:|---:|---:|---:|')
for s, *v in zip(SOURCES, divided(4), small_on, small_off, large_on, large_off):
    print('|', s, '|', ' | '.join(f'{x/100:.1f}' for x in v), '|')

track = {}
for r in read('lines'):
    if r[1] in (0, 5):
        track.setdefault((r[1], r[2]), []).append(r[8]/r[7] if r[7] else 0)
marks = (0, 5, 10, 20, 40, 60, 80, 99)
print('\n| Divided groups % by breeding generation | '+' | '.join(map(str, marks))+' |\n|---|'+'---:|'*len(marks))
for line, name in ((0, 'Four-cell, on'), (5, 'Four-cell, off')):
    print(f'| {name} | '+' | '.join(f'{100*mean(track[line, g]):.1f}' for g in marks)+' |')
print(f'\nScreen: {len(stage)} sources, {sum(r[2] > 0 for r in stage)} with a donor, {N} entered.')
