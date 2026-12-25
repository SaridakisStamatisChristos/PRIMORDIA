"""Collect native 14.0 output files into the archived CSVs. Usage: export14.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'donors14': 'seed,tick,pattern',
    'lines14': 'seed,line,generation,score,eligible,cycles,births,depth,lossFreeDepth,matureGroupTicks,dividedGroupTicks',
    'chains14': 'seed,line,world,ticks,cells,cycles,depth,lossFreeDepth,digest',
    'rivals14': 'seed,noBonds,pair,side,lateSelected,lateRandom,endSelected,endRandom,digest',
    'garden14': 'seed,line,cut,cycles,births,cells,reactions,groupTicks,dividedTicks,alive',
}
KIND = {'PAIR':'donors14','LINE':'lines14','CHAIN':'chains14','RIVAL':'rivals14','GARDEN':'garden14'}


def split(text):
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word == 'MISS':
            out['donors14'].append(rest+',0')
        elif word != 'LOST':
            out[KIND[word]].append(rest)
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    for seed in range(20001,20021):
        for name, rows in split((Path(sys.argv[1]) / f'c{seed}').read_text()).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
