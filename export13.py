"""Collect native 13.0 output files into the archived CSVs. Usage: export13.py DIRECTORY"""
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
rounds = 'splitsA,splitsB,cellsA,cellsB,mixedTicks,groupTicksA,groupTicksB,mixedActivity,activityA,activityB,births,carryA,carryB,digest'
genes = ','.join([f'g{k}' for k in range(16)]+[f'program{k}' for k in range(7)]+['seam0','seam1','response','tuning0','tuning1','tuning2','grip','enzyme','recognition','links'])
HEAD = {
    'donors13': 'seed,tick,pattern,control',
    'twins13': 'seed,mode,side,round,'+rounds,
    'lines13': 'seed,line,generation,cycles,eligible,parents,parentCycles,activeDemes,n,x,y,xx,xy,yy',
    'duels13': 'seed,pair,side,round,'+rounds,
    'garden13': 'seed,line,cut,cycles,lossFree,cells,births,patternTicks,alive',
    'chains13': 'seed,line,world,ticks,cells,cycles,depth,lossFreeDepth,digest',
    'genes13': 'seed,line,'+genes,
}
KIND = {'PAIR':'donors13','LINE':'lines13','GARDEN':'garden13','CHAIN':'chains13','GENES':'genes13'}


def split(text, twin):
    """Return {file: rows} for one source. Unmatched and extinct sources leave short rows."""
    out = {name: [] for name in HEAD}
    for line in text.splitlines():
        word = line.rstrip('0123456789,-')
        rest = line[len(word):]
        if word == 'ARENA':
            out['twins13' if twin else 'duels13'].append(rest)
        elif word == 'MISS':
            out['donors13'].append(rest+',0,0')
        elif word != 'LOST':
            assert word in KIND, line
            out[KIND[word]].append(rest+(',0' if word == 'PAIR' and not twin else ''))
    return out


if __name__ == '__main__':
    source = Path(sys.argv[1])
    tables = {name: [] for name in HEAD}
    for kind, seeds in [('t',range(17001,17097)),('b',range(19001,19033))]:
        for seed in seeds:
            for name, rows in split((source / f'{kind}{seed}').read_text(),kind == 't').items():
                tables[name] += rows
    for name, rows in tables.items():
        (root / f'{name}.csv').write_text('\n'.join([HEAD[name],*rows])+'\n')
        print(name,len(rows))
