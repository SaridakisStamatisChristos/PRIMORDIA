"""Rerun the published campaign in parallel, resuming at world boundaries."""
import argparse
import csv
import hashlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
SOURCES = ['baseline.mjs','core.wasm','engine.mjs','multicell.mjs','evolution.mjs',
           'observe.mjs','world.rs','tide.rs','mosaic.rs','shoal.rs', 'pulse.rs', 'loom.rs', 'relay.rs','shoal.csv','confirm.csv','mosaic.csv','extended.csv','estuary.csv','reference.csv','campaign.csv']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jobs', type=int, default=4)
    parser.add_argument('--panels', default='ABCDEFGHIJKLMNOPQRSTUVWX01234567')
    parser.add_argument('--seed', type=int)
    args = parser.parse_args()
    version = hashlib.sha256()
    for path in SOURCES:
        version.update((ROOT / path).read_bytes())
    cache = ROOT / '.campaign' / version.hexdigest()
    cache.mkdir(parents=True, exist_ok=True)
    exe = cache / 'world'
    subprocess.run(['rustc','--edition','2021','-O','world.rs','-o',exe], cwd=ROOT,check=True)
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
    if not tasks:
        parser.error('No matching worlds')

    def check(task):
        panel, seed, command, expected = task
        record = cache / f'{panel}-{seed}.csv'
        if record.exists() and record.read_text().strip() == expected:
            return True
        actual = subprocess.check_output(command,cwd=ROOT,text=True).strip().removeprefix('DATA')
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
