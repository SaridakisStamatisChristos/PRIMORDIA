"""Control 20.0 analysis as fixed in PLAN20.md, stdlib Python 3."""
import csv
from collections import Counter
from pathlib import Path
from statistics import mean, median

SOURCES = [24002, 24006, 24009, 24010, 24011, 24014, 24015, 24016, 24017, 24020, 24021, 24022]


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
    with Path(__file__).with_name(name).open() as f:
        return {tuple(map(int, r[:3])): list(map(int, r[3:])) for r in list(csv.reader(f))[1:]}


old, new = read('garden18.csv'), read('garden20.csv')
assert [s for s in sorted({k[0] for k in old}) if (s, 0, 0) in old] == SOURCES
assert {k[0] for k in new} == set(SOURCES) and {k[1] for k in new} <= {4, 5}
# The identity check: stage one repeats the archive exactly.
assert all(new[s, 4, 0] == old[s, 4, 0] for s in SOURCES)
garden = {**old, **new}


def divided(line, assay=0):
    out = []
    for s in SOURCES:
        r = garden.get((s, line, assay), [0]*18)
        out.append(round(10000*r[5]/r[4]) if r[4] else 0)  # basis points keep the tests exact
    return out


small_on, large_on, large_off, small_off = (divided(k) for k in (0, 1, 3, 5))


def row(name, d):
    return [name, len(d), mean(d)/100, median(d)/100, sum(x > 0 for x in d), exact(d)]


tests = [
    row('Four-cell rule, release off v on', [a-b for a, b in zip(small_off, small_on)]),
    row('Cost of release, four-cell minus six-cell rule', [(d-c)-(b-a) for a, b, c, d in zip(large_on, large_off, small_on, small_off)]),
    row('Release off, six-cell v four-cell rule', [a-b for a, b in zip(large_off, small_off)]),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test, points of divided groups | n | Mean difference | Median | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals), '|')

print('\n| Divided groups % | Release on | Sources at 10%+ | Release off | Sources at 10%+ |\n|---|---:|---:|---:|---:|')
for name, a, b in (('Four-cell rule', small_on, small_off), ('Six-cell rule', large_on, large_off)):
    print(f'| {name} | {mean(a)/100:.1f} | {sum(x >= 1000 for x in a)}/12 | {mean(b)/100:.1f} | {sum(x >= 1000 for x in b)}/12 |')

persist = mean(small_off) >= 1000 and sum(x >= 1000 for x in small_off) >= 6
cause = persist and tests[0][2] > 0 and tests[0][-1] <= .05
shield = cause and tests[1][2] > 0 and tests[1][-1] <= .05
print(f'\nSpecialists persist without release: {persist}\nControlled division destroys them: {cause}\nLarger bodies protect against it specifically: {shield}')

print('\n| Source | Stage one | Four-cell, on | Four-cell, off | Six-cell, on | Six-cell, off |\n|---|---:|---:|---:|---:|---:|')
for s, *v in zip(SOURCES, divided(4), small_on, small_off, large_on, large_off):
    print('|', s, '|', ' | '.join(f'{x/100:.1f}' for x in v), '|')

print('\n| Line, release off | Mean mature group | Six-cell cycles per world | Exchange cut |\n|---|---:|---:|---:|')
for name, line in (('Four-cell rule', 5), ('Six-cell rule', 3)):
    get = lambda assay, k: [garden.get((s, line, assay), [0]*18)[k] for s in SOURCES]
    print(f'| {name} | {sum(get(0, 6))/max(1, sum(get(0, 4))):.2f} | {mean(get(0, 0))/32:.1f} | {mean(get(1, 0))/32:.1f} |')
