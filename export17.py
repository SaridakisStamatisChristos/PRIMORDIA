"""Collect native 17.0 output files into the archived CSVs. Usage: export17.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'donors17': 'seed,tick,pattern',
    'lines17': 'seed,line,generation,score,eligible,cycles,bodySplits,otherSplits,depth,matureGroupTicks,dividedGroupTicks,'
               'energyGeneSum,bondGeneSum,markGeneSum',
    'chains17': 'seed,assay,world,ticks,cells,cycles,depth,lossFreeDepth,bodySplits,otherSplits,matureCellTicks,matureGroupTicks,'
                'endBodySplit,endShed,endOtherSplit,endMerged,endDied,digest',
    'meetings17': 'seed,pair,side,lateRelease,lateZeroed,endRelease,endZeroed,digest',
    'garden17': 'seed,release,cut,cycles,births,cells,reactions,groupTicks,dividedTicks,'
                'lives,committed,neverReversed,half,fourFifths,lifelong',
}
KIND = {'PAIR':'donors17','LINE':'lines17','CHAIN':'chains17','MEET':'meetings17','GARDEN':'garden17'}


def split(text):
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word == 'MISS':
            out['donors17'].append(rest+',0')
        elif word != 'LOST':
            out[KIND[word]].append(rest)
    return out


if __name__ == '__main__':
    tables = {name: [] for name in HEAD}
    for seed in range(23001,23017):
        for name, rows in split((Path(sys.argv[1]) / f'h{seed}').read_text()).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
