"""Common ground 16.0 analysis as fixed in PLAN16.md, stdlib Python 3."""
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
    with Path(__file__).with_name(name+'16.csv').open() as f:
        return [list(map(int, r)) for r in list(csv.reader(f))[1:]]


assert exact([0, 0]) == 1 and exact([1, 1, 1]) == .25
donors = read('donors')
assert [r[0] for r in donors] == list(range(22001, 22017))
sources = [r[0] for r in donors if r[2]]
meetings = {tuple(r[:4]): r[4:] for r in read('meetings')}
chains = {tuple(r[:3]): r[3:] for r in read('chains')}
garden = {tuple(r[:2]): r[2:] for r in read('garden')}
roles = {tuple(r[:2]): r[2:] for r in read('roles')}
assert len(meetings) % 16 == 0 and len(chains) % 64 == 0

worlds = lambda s, line: [chains[s, line, w] for w in range(64) if (s, line, w) in chains]
best = lambda s, line: max((w[3] for w in worlds(s, line)), default=0)
body = lambda s, cut: garden.get((s, cut), [0]*6)[0]
late = lambda s, m, arm: sum(meetings[s, m, k, side][arm] for k in range(8) for side in range(2))


def divided(s):
    g = garden.get((s, 0))
    return 100*g[5]/g[4] if g and g[4] else 0


def paired(name, a, b, scale=1):
    d = [x-y for x, y in zip(a, b)]
    return [name, len(d), mean(a)/scale, mean(b)/scale, mean(d)/scale, sum(x > 0 for x in d), exact(d)]


def meeting(name, m):
    has = [s for s in sources if (s, m, 0, 0) in meetings]
    return paired(name, [late(s, m, 0) for s in has], [late(s, m, 1) for s in has], 16*1500)  # mean living cells


tests = [
    meeting('Shared v random, fast drainage', 0),
    meeting('Shared v ancestor, fast drainage', 1),
    meeting('Shared v solitary twin, fast drainage', 2),
    meeting('Shared v solitary twin, standard drainage', 3),
    paired('Longest body chain, clean v ancestor', [best(s, 1) for s in sources], [best(s, 0) for s in sources]),
    meeting('Trade-off line v exchange-cut twin', 6),
    paired('Trade-off body cycles per deme, exchange on v off', [body(s, 0) for s in sources], [body(s, 1) for s in sources], 32),
]
p = 0
for i, r in enumerate(sorted(tests, key=lambda r: r[-1])):
    p = max(p, min(1, (len(tests)-i)*r[-1]))
    r.append(p)
print('| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for name, *vals in tests:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals), '|')

print('\n| Description only | n | First | Second | Difference | Sources up |\n|---|---:|---:|---:|---:|---:|')
for name, *vals in [meeting('Ancestor v solitary twin, fast drainage', 4), meeting('Shared v random, no bonds for either', 5)]:
    print('|', name, '|', ' | '.join(str(v) if isinstance(v, int) else f'{v:.4g}' for v in vals[:-1]), '|')

print('\n| Line | Mean longest body chain | Best | Worlds at 20+ | Body cycles per world | Splits that qualify | Of those, both halves regrow | Chains ended by shedding |\n|---|---:|---:|---:|---:|---:|---:|---:|')
for line, name in enumerate(['Ancestor', 'Clean']):
    w = [x for s in sources for x in worlds(s, line)]
    t = [sum(x[k] for x in w) for k in range(12)]
    print('|', name, f'| {mean(best(s, line) for s in sources):.4g} | {max(x[3] for x in w)} | {sum(x[3] >= 20 for x in w)}/{len(w)} '
          f'| {t[2]/len(w):.1f} | {100*t[5]/(t[5]+t[6]):.1f}% | {100*t[2]/t[5]:.1f}% | {100*t[8]/sum(t[7:12]):.1f}% |')

high = [s for s in sources if divided(s) >= 10]
print(f'\nDivided groups {mean(divided(s) for s in sources):.2f}% on average. At 10%+ in {len(high)} of {len(sources)} sources.')
if high:
    share = lambda k: 100*mean(roles[s, 0][k]/roles[s, 0][1] for s in high)
    print(f'Committed cells in those sources: never reversed {share(2):.1f}%, half of life in one role {share(3):.1f}%, '
          f'four fifths {share(4):.1f}%, four fifths and never reversed {share(5):.1f}%')
