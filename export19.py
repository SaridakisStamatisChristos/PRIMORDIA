"""Collect native 19.0 output files into the archived CSVs. Usage: export19.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'sources19': 'seed,tick,pattern,entered',
    'screen19': 'seed,bred,groupTicks,dividedTicks',
    'land19': 'seed,arm,period,basinsAlive,cells,groups,divided,groupCells,groupsOfSix,bondGeneSum',
    'garden19': 'seed,arm,assay,cycles,births,cells,groupTicks,dividedTicks,matureCellTicks,depth,worldsAlive',
    'meetings19': 'seed,test,pair,side,lateOpen,lateRival,endOpen,endRival,digest',
}
KIND = {'SCREEN':'screen19','LAND':'land19','GARDEN':'garden19','MEET':'meetings19'}


def split(text, second):
    """Breeding rows repeat the 18.0 procedure and are not archived."""
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word in ('PAIR','MISS'):
            out['sources19'].append(rest+(',0' if word == 'MISS' else '')+f',{int(second)}')
        elif word in KIND:
            out[KIND[word]].append(rest)
        else:
            assert word in ('LINE','LOST','READY'), line
    return out


if __name__ == '__main__':
    root = Path(sys.argv[1])
    picked = set((root / 'picked').read_text().split())
    tables = {name: [] for name in HEAD}
    for seed in range(25001,max(map(int,picked))+1):
        second = str(seed) in picked
        for name, rows in split((root / f'{"j" if second else "i"}{seed}').read_text(),second).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
