"""Collect native 16.0 output files into the archived CSVs. Usage: export16.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'donors16': 'seed,tick,pattern',
    'shared16': 'seed,selected,generation,cellTicks,eligible,parentCellTicks',
    'clean16': 'seed,generation,score,eligible,cycles,bodySplits,otherSplits,depth',
    'trade16': 'seed,line,generation,score,eligible,cycles,births,depth,lossFreeDepth,matureGroupTicks,dividedGroupTicks',
    'meetings16': 'seed,meeting,pair,side,lateFirst,lateSecond,endFirst,endSecond,digest',
    'chains16': 'seed,clean,world,ticks,cells,cycles,depth,lossFreeDepth,bodySplits,otherSplits,'
                'endBodySplit,endShed,endOtherSplit,endMerged,endDied,digest',
    'garden16': 'seed,cut,cycles,births,cells,reactions,groupTicks,dividedTicks',
    'roles16': 'seed,cut,lives,committed,neverReversed,half,fourFifths,lifelong',
}
KIND = {'PAIR':'donors16','SHARED':'shared16','CLEAN':'clean16','LINE':'trade16','MEET':'meetings16',
        'CHAIN':'chains16','GARDEN':'garden16','ROLE':'roles16'}


def split(text):
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word == 'MISS':
            out['donors16'].append(rest+',0')
        elif word != 'LOST':
            out[KIND[word]].append(rest)
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    for seed in range(22001,22017):
        for name, rows in split((Path(sys.argv[1]) / f'e{seed}').read_text()).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
