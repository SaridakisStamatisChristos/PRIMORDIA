"""Collect native 15.0 output files into the archived CSVs. Usage: export15.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'donors15': 'seed,tick,pattern',
    'lines15': 'seed,line,generation,score,eligible,cycles,births,depth,lossFreeDepth,matureGroupTicks,dividedGroupTicks',
    'chains15': 'seed,line,world,ticks,cells,cycles,depth,lossFreeDepth,bodySplits,otherSplits,matureCellTicks,matureGroupTicks,'
                'endBodySplit,endShed,endOtherSplit,endMerged,endDied,digest',
    'rivals15': 'seed,fast,noBonds,pair,side,lateBred,lateRandom,endBred,endRandom,digest',
    'garden15': 'seed,line,cut,cycles,births,cells,reactions,groupTicks,dividedTicks,alive',
}
KIND = {'PAIR':'donors15','LINE':'lines15','CHAIN':'chains15','RIVAL':'rivals15','GARDEN':'garden15'}


def split(text):
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word == 'MISS':
            out['donors15'].append(rest+',0')
        elif word != 'LOST':
            out[KIND[word]].append(rest)
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    for seed in range(21001,21017):
        for name, rows in split((Path(sys.argv[1]) / f'd{seed}').read_text()).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
