"""Summarize within-world contrasts without treating related fragments as independent."""
import csv
from pathlib import Path
from statistics import median

root = Path(__file__).resolve().parent
with (root/'loom.csv').open() as file:
    runs = list(csv.DictReader(file))
with (root/'matched.tsv').open() as file:
    pairs = list(csv.DictReader(file, delimiter='\t'))
assert len(runs) == len(pairs) == 128
for run, pair in zip(runs, pairs):
    for key in ('panel', 'seed', 'eligibleFragments', 'repeats'):
        assert run[key] == pair[key]
    assert 0 <= int(pair['weight']) <= min(int(pair['otherFragments']),int(pair['eligibleFragments']))
    assert 0 <= float(pair['patterned']) <= int(pair['weight']) + 1e-6
    assert 0 <= float(pair['other']) <= int(pair['weight']) + 1e-6

for i,name in enumerate(['Pulse', 'Loom', 'Division response off']):
    data = [x for x in pairs if int(x['panel'])%4 == i and int(x['weight'])]
    weight = sum(int(x['weight']) for x in data)
    differences = [(float(x['patterned'])-float(x['other']))/int(x['weight']) for x in data]
    print(name, len(data), 'worlds with overlap, weight', weight)
    for k in ('patterned','other'):
        print(k, f'{sum(float(x[k]) for x in data)/weight:.2%}')
    print('positive worlds',sum(d>0 for d in differences),'median difference', f'{median(differences):.2%}')
