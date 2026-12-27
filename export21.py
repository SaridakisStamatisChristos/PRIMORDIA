"""Collect native 21.0 output files into the archived CSVs. Usage: export21.py DIRECTORY"""
from pathlib import Path
import sys

from export18 import HEAD as HEAD18

HEAD = {'stage21': 'seed,tick,pattern,entered', 'garden21': HEAD18['garden18'], 'lines21': HEAD18['lines18']}
ENOUGH, FIRST, LAST = 36, 31001, 31120


def split(text):
    """Stage-one breeding rows repeat 15.0 line 3 and are not archived."""
    out = {name: [] for name in HEAD}
    seen = False
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word in ('PAIR','MISS'):
            out['stage21'].append(rest+(',0' if word == 'MISS' else ''))
        elif word == 'GARDEN':
            seen = True
            out['garden21'].append(rest)
        elif word == 'LINE' and seen:
            out['lines21'].append(rest)
        else:
            assert word in ('LINE','LOST'), line
    # A source enters when its founders pass the 10% screen.
    first = [list(map(int,r.split(','))) for r in out['garden21'][:1]]
    entered = bool(first and first[0][7] and 10*first[0][8] >= first[0][7])
    assert entered or len(out['garden21']) <= 1
    out['stage21'] = [r+f',{int(entered)}' for r in out['stage21']]
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    count = 0
    for seed in range(FIRST,LAST+1):
        if count == ENOUGH:
            break
        found = split((Path(sys.argv[1]) / f'{seed}').read_text())
        count += int(found['stage21'][0][-1])
        for name, rows in found.items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
