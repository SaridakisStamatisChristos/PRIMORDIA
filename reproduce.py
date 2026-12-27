"""Rerun the published campaigns in parallel, resuming at world boundaries.

Panels: A 4.0, B-I 5.0, J-O 6.0, P-R 6.1, S-X 7.0, 0-7 8.0, a-l 9.0,
m-t 10.0, u 11.0 pilot, v 11.0 initial, w 11.0 repeat, x 12.0,
y 13.0 twins, z 13.0 selection, 8 14.0, 9 15.0,
@ 16.0, % 17.0, + 18.0,
= 19.0, ! 20.0, & 21.0, ^ 22.0.
"""
import argparse
import csv
import hashlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import subprocess
import sys

from export13 import split
from export14 import split as split14
from export15 import split as split15
from export16 import split as split16
from export17 import split as split17
from export18 import split as split18
from export19 import split as split19
from export20 import split as split20
from export21 import split as split21
from export22 import split as split22

ROOT = Path(__file__).resolve().parent
SOURCES = ['baseline.mjs','core.wasm','engine.mjs','multicell.mjs','evolution.mjs',
           'observe.mjs','world.rs','tide.rs','mosaic.rs','shoal.rs', 'pulse.rs', 'loom.rs', 'relay.rs','arena12.rs','select13.rs','export13.py','select14.rs','export14.py','select15.rs','export15.py','select16.rs','export16.py','select17.rs','export17.py','select18.rs','export18.py','select19.rs','export19.py','select20.rs','export20.py','garden20.csv','lines20.csv','select21.rs','export21.py','stage21.csv','garden21.csv','lines21.csv','select22.rs','export22.py','assay22.csv','select22.csv','sources19.csv','screen19.csv','land19.csv','garden19.csv','meetings19.csv','stage18.csv','lines18.csv','garden18.csv','meetings18.csv','donors17.csv','lines17.csv','chains17.csv','meetings17.csv','garden17.csv','donors16.csv','shared16.csv','clean16.csv','trade16.csv','meetings16.csv','chains16.csv','garden16.csv','roles16.csv','donors15.csv','lines15.csv','chains15.csv','rivals15.csv','garden15.csv','donors14.csv','lines14.csv','chains14.csv','rivals14.csv','garden14.csv','donors13.csv','twins13.csv','lines13.csv','duels13.csv','garden13.csv','chains13.csv','genes13.csv','fitness11.py','rust-toolchain.toml',
           'pulse.csv','loom.csv','relay.csv','confirmation11.csv','replication11.csv','donors12.csv','basin12.csv','shoal.csv','confirm.csv','mosaic.csv','extended.csv','estuary.csv','reference.csv','campaign.csv']

# Source worlds per campaign that writes several rows for each seed.
RELAY = {'u': ('relay.csv',range(13001,13049)),
         'v': ('confirmation11.csv',range(14001,14033)),
         'w': ('replication11.csv',range(15001,15065))}


def rows_by_seed(name):
    found = {}
    for line in (ROOT / name).read_text().splitlines()[1:]:
        found.setdefault(int(line.split(',',1)[0]),[]).append(line)
    return found


def build(cache, panels):
    """Compile only the native variants the chosen panels need."""
    def rustc(out, *flags, cwd=ROOT):
        if not out.exists():
            tmp = out.with_suffix('.tmp')
            subprocess.run(['rustc','--edition','2021','-O',*flags,'world.rs','-o',tmp],cwd=cwd,check=True)
            tmp.replace(out)
        return out
    exe = {'world': rustc(cache / 'world')}
    if 'x' in panels:
        exe['arena'] = rustc(cache / 'arena','--cfg','arena12')
    if 'y' in panels or 'z' in panels:
        exe['select'] = rustc(cache / 'select','--cfg','arena12','--cfg','primordia13')
    if '8' in panels:
        exe['trials'] = rustc(cache / 'trials','--cfg','arena12','--cfg','primordia13','--cfg','primordia14')
    if '9' in panels:
        exe['bodies'] = rustc(cache / 'bodies','--cfg','arena12','--cfg','primordia13','--cfg','primordia14','--cfg','primordia15')
    if '@' in panels:
        exe['common'] = rustc(cache / 'common','--cfg','arena12','--cfg','primordia13','--cfg','primordia14','--cfg','primordia15','--cfg','primordia16')
    if '%' in panels:
        exe['cleave'] = rustc(cache / 'cleave',*[x for k in ('arena12',*(f'primordia{n}' for n in range(13,18))) for x in ('--cfg',k)])
    if '+' in panels:
        exe['stages'] = rustc(cache / 'stages',*[x for k in ('arena12',*(f'primordia{n}' for n in range(13,19))) for x in ('--cfg',k)])
    if '=' in panels:
        exe['open'] = rustc(cache / 'open',*[x for k in ('arena12',*(f'primordia{n}' for n in range(13,20))) for x in ('--cfg',k)])
    if '!' in panels:
        exe['control'] = rustc(cache / 'control',*[x for k in ('arena12',*(f'primordia{n}' for n in range(13,21))) for x in ('--cfg',k)])
    if '&' in panels:
        exe['again'] = rustc(cache / 'again',*[x for k in ('arena12',*(f'primordia{n}' for n in range(13,22))) for x in ('--cfg',k)])
    if '^' in panels:
        exe['fixed'] = rustc(cache / 'fixed',*[x for k in ('arena12',*(f'primordia{n}' for n in range(13,23))) for x in ('--cfg',k)])
    if 'v' in panels or 'w' in panels:
        # fitness11.py adds the clone arm and reproduction counts to a private copy.
        copy = cache / 'relay-source'
        if not (cache / 'fitness').exists():
            shutil.rmtree(copy,ignore_errors=True)
            copy.mkdir()
            for source in ROOT.glob('*.rs'):
                shutil.copy(source,copy)
            subprocess.run([sys.executable,ROOT / 'fitness11.py'],cwd=copy,check=True)
        exe['fitness'] = rustc(cache / 'fitness',cwd=copy)
    return exe


def clean(text):
    """Drop record prefixes. An unmatched source leaves only its MISS line."""
    lines = []
    for line in text.splitlines():
        for prefix in ('DATA','ARENA','PAIR'):
            line = line.removeprefix(prefix)
        lines.append(line)
    return '\n'.join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jobs', type=int, default=4)
    parser.add_argument('--panels', default='ABCDEFGHIJKLMNOPQRSTUVWX0123456789@%+=!&^abcdefghijklmnopqrstuvwxyz')
    parser.add_argument('--seed', type=int)
    args = parser.parse_args()
    version = hashlib.sha256()
    for path in SOURCES:
        version.update((ROOT / path).read_bytes())
    cache = ROOT / '.campaign' / version.hexdigest()
    cache.mkdir(parents=True, exist_ok=True)
    binaries = build(cache,args.panels)
    exe = binaries['world']
    tasks = []
    for path in ['reference.csv','campaign.csv','estuary.csv','extended.csv','mosaic.csv','shoal.csv','confirm.csv']:
        with (ROOT / path).open() as f:
            data = csv.reader(f)
            next(data)
            for row in data:
                if path == 'reference.csv':
                    seed = int(row[0])
                    panel = 'A'
                    command = ['node','baseline.mjs',str(seed)]
                elif path in ('shoal.csv','confirm.csv'):
                    p, seed = map(int,row[:2])
                    panel = str(p if path == 'shoal.csv' else (6 if p == 0 else 7))
                    command = [exe,'shoal',str(p),str(seed),str(seed),row[3]]
                elif path == 'mosaic.csv':
                    p, seed = map(int,row[:2])
                    panel = chr(83+p)
                    command = [exe,'mosaic',str(p),str(seed),str(seed)]
                elif path == 'extended.csv':
                    p, seed = map(int,row[:2])
                    panel = chr(80+p//2)
                    command = [exe,'long',str(p),str(seed),str(seed)]
                elif path == 'estuary.csv':
                    p, seed = map(int,row[:2])
                    panel = chr(74+p)
                    command = [exe,'tide',str(p),str(seed),str(seed)]
                else:
                    p, seed = map(int,row[:2])
                    panel = chr(66+p)
                    k = str(seed % 1000)
                    command = [exe,str(p),k,k]
                if panel in args.panels and (args.seed is None or seed == args.seed):
                    tasks.append((panel,seed,command,','.join(row)))
    for path, first in [('pulse.csv','a'),('loom.csv','m')]:
        for line in (ROOT / path).read_text().splitlines()[1:]:
            p, seed = line.split(',')[:2]
            panel = chr(ord(first)+int(p))
            # Extinct worlds stop early, so take the budget and not the final tick.
            budget = '180000' if path == 'pulse.csv' else '240000'
            if panel in args.panels and (args.seed is None or int(seed) == args.seed):
                tasks.append((panel,int(seed),[exe,path[:-4],p,seed,budget],line))
    for panel, (path, seeds) in RELAY.items():
        if panel not in args.panels:
            continue
        found = rows_by_seed(path)
        assert set(found) <= set(seeds)
        for seed in seeds:
            if args.seed is None or seed == args.seed:
                command = [binaries['world' if panel == 'u' else 'fitness'],'relay',str(seed)]
                tasks.append((panel,seed,command,'\n'.join(found.get(seed,[]))or f'MISS{seed},80000'))
    if 'x' in args.panels:
        rounds = rows_by_seed('basin12.csv')
        for seed, (donor,) in rows_by_seed('donors12.csv').items():
            if args.seed is None or seed == args.seed:
                _, tick, pattern, _ = donor.split(',')
                expected = '\n'.join([donor,*rounds[seed]]) if int(pattern) else f'MISS{seed},{tick}'
                tasks.append(('x',seed,[binaries['arena'],'arena',str(seed)],expected))
    if 'y' in args.panels or 'z' in args.panels:
        tables = {name: rows_by_seed(name+'.csv') for name in split('',True)}
        for seed in tables['donors13']:
            panel = 'y' if seed < 18000 else 'z'
            if panel in args.panels and (args.seed is None or seed == args.seed):
                command = [binaries['select'],*(['twin',str(seed)] if panel == 'y' else ['breed',str(seed),'100','600'])]
                tasks.append((panel,seed,command,'\n'.join(row for t in tables.values() for row in t.get(seed,[]))))
    for panel, name, splitter, command in [('8','trials',split14,['trials','{}','100']),('9','bodies',split15,['bodies','{}']),
                                           ('@','common',split16,['common','{}']),
                                           ('%','cleave',split17,['cleave','{}']),
                                           ('!','control',split20,['control','{}']),
                                           ('&','again',split21,['again','{}']),
                                           ('^','fixed',split22,['fixed','{}'])]:
        if panel not in args.panels:
            continue
        tables = [rows_by_seed(table+'.csv') for table in splitter('')]
        for seed in tables[0]:
            if args.seed is None or seed == args.seed:
                tasks.append((panel,seed,[binaries[name],*(word.format(seed) for word in command)],
                              '\n'.join(row for t in tables for row in t.get(seed,[]))))
    for panel, name, splitter, word in [('+','stages',split18,'stages'),('=','open',split19,'open')]:
        if panel not in args.panels:
            continue
        tables = [rows_by_seed(table+'.csv') for table in splitter('',False)]
        for seed, (source,) in tables[0].items():
            if args.seed is None or seed == args.seed:
                stage = '2' if source.endswith(',1') else '1'
                tasks.append((panel,seed,[binaries[name],word,str(seed),stage],
                              '\n'.join(row for t in tables for row in t.get(seed,[]))))
    if not tasks:
        parser.error('No matching worlds')

    def check(task):
        panel, seed, command, expected = task
        record = cache / f'{panel}-{seed}.csv'
        if record.exists() and record.read_text().strip() == expected:
            return True
        actual = subprocess.check_output(command,cwd=ROOT,text=True).strip()
        if panel in '89@%!&^':
            actual = '\n'.join(row for rows in {'8': split14, '9': split15, '@': split16, '%': split17, '!': split20, '&': split21, '^': split22}[panel](actual).values() for row in rows)
        elif panel in '+=':
            actual = '\n'.join(row for rows in {'+': split18, '=': split19}[panel](actual,command[-1] == '2').values() for row in rows)
        elif panel not in 'yz':
            actual = clean(actual)
        if panel in 'yz':
            actual = '\n'.join(row for rows in split(actual,panel == 'y').values() for row in rows)
        tmp = record.with_suffix('.tmp')
        tmp.write_text(actual+'\n')
        tmp.replace(record)
        print(panel,seed,'match' if actual == expected else 'mismatch',flush=True)
        return actual == expected

    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        results = list(pool.map(check,tasks))
    print(sum(results),'of',len(results),'matched')
    raise SystemExit(0 if all(results) else 1)


if __name__ == '__main__':
    main()
