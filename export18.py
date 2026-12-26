"""Collect native 18.0 output files into the archived CSVs. Usage: export18.py DIRECTORY"""
from pathlib import Path
import sys

HEAD = {
    'stage18': 'seed,tick,pattern,secondStage',
    'lines18': 'seed,line,generation,score,eligible,cycles,depth,matureGroupTicks,dividedGroupTicks,energyGeneSum,bondGeneSum,markGeneSum',
    'garden18': 'seed,line,assay,cycles,births,cells,reactions,groupTicks,dividedTicks,matureCellTicks,depth,cyclesFromBoth,'
                'bodySplits,otherSplits,lossFreeDepth,lives,committed,neverReversed,half,fourFifths,lifelong',
    'meetings18': 'seed,pair,side,lateExchange,lateCut,endExchange,endCut,digest',
}


def split(text, second):
    """Stage-one breeding rows repeat 15.0 line 3 and are not archived."""
    out = {name: [] for name in HEAD}
    seen = False
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word in ('PAIR','MISS'):
            out['stage18'].append(rest+(',0' if word == 'MISS' else '')+f',{int(second)}')
        elif word == 'GARDEN':
            seen = True
            out['garden18'].append(rest)
        elif word == 'LINE' and seen:
            out['lines18'].append(rest)
        elif word == 'MEET':
            out['meetings18'].append(rest)
        else:
            assert word in ('LINE','LOST'), line
    return out


if __name__ == '__main__':
    root = Path(sys.argv[1])
    picked = set((root / 'picked').read_text().split())
    last = max(map(int,picked))
    tables = {name: [] for name in HEAD}
    for seed in range(24001,last+1):
        second = str(seed) in picked
        for name, rows in split((root / f'{"j" if second else "i"}{seed}').read_text(),second).items():
            tables[name] += rows
    for name, rows in tables.items():
        (Path(__file__).resolve().parent / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
