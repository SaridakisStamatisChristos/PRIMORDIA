"""Collect native 22.0 output files into the archived CSVs. Usage: export22.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'assay22': 'seed,line,assay,energyWeight,bondWeight,markWeight,cycles,groupTicks,dividedTicks,matureCellTicks',
    'select22': 'seed,line,generation,score,eligible,matureGroups,dividedGroups,shareSum,parents,parentShareSum',
}


def split(text):
    """Stage-one breeding rows repeat 15.0 line 3 and are not archived."""
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word == 'ASSAY':
            out['assay22'].append(rest)
        elif word == 'SELECT':
            out['select22'].append(rest)
        else:
            assert word in ('PAIR', 'LINE', 'LOST'), line
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    for path in sorted(Path(sys.argv[1]).glob('3*[0-9]')):
        for name, rows in split(path.read_text()).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name], *rows])+'\n')
        print(name, len(rows))
