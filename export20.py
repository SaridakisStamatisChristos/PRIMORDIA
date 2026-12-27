"""Collect native 20.0 output files into the archived CSVs. Usage: export20.py DIRECTORY"""
from pathlib import Path
import sys

from export18 import HEAD as HEAD18

HEAD = {'garden20': HEAD18['garden18'], 'lines20': HEAD18['lines18']}


def split(text):
    """Stage-one breeding rows repeat 15.0 line 3 and are not archived."""
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        assert word in ('PAIR','LINE','GARDEN','LOST'), line
        if word == 'GARDEN':
            out['garden20'].append(rest)
        elif word == 'LINE' and rest.split(',')[1] == '5':
            out['lines20'].append(rest)
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    for path in sorted(Path(sys.argv[1]).glob('c24*')):
        for name, rows in split(path.read_text()).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
