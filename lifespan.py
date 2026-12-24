"""Controlled sensitivity experiments on the release simulation.

Build isolated variants in temporary directories. The fixed build uses the
unchanged release source. Never modify production sources or write the WASM.
"""
import argparse
import pathlib
import tempfile
import subprocess
import csv

ROOT = pathlib.Path(__file__).resolve().parent
LIMIT = 'c.age > 65'
RULES = {
    'fixed': LIMIT,
    # Hash immutable cell ID and seed without drawing on the dynamics RNG.
    'varied': 'c.age > 32 + (age_mix(c.id, self.seed) % 67) as i32',
    'uncapped': 'false',
}
MIX = """
fn age_mix(id:u32,seed:u32)->u32{
    let mut x=id ^ seed.wrapping_mul(0x9e3779b9);
    x=(x^(x>>16)).wrapping_mul(0x7feb352d);
    x=(x^(x>>15)).wrapping_mul(0x846ca68b);
    x^(x>>16)
}
"""


def run(args):
    with tempfile.TemporaryDirectory() as work:
        path = pathlib.Path(work)
        for file in ('tide.rs', 'mosaic.rs', 'shoal.rs', 'pulse.rs', 'loom.rs', 'relay.rs'):
            (path / file).write_bytes((ROOT / file).read_bytes())
        src = (ROOT / 'world.rs').read_text()
        assert src.count(LIMIT) == 1
        src = src.replace(LIMIT, RULES[args.rule])
        if args.rule == 'varied':
            src += MIX
        (path / 'world.rs').write_text(src)
        subprocess.run(['rustc', '--edition', '2021', '-O', 'world.rs'], cwd=path, check=True)
        cmd = [path / 'world', 'shoal', str(args.panel), str(args.first), str(args.last), '5000']
        output = subprocess.check_output(cmd, text=True).splitlines()
        assert len(output) == args.last - args.first + 1
        for line in output:
            assert line.startswith('DATA')
            row = line[4:].split(',')
            assert len(row) == 61
            if args.check:
                reference = 'shoal.csv' if args.rule == 'fixed' else 'lifespan.csv'
                with (ROOT / reference).open() as f:
                    data = list(csv.reader(f))[1:]
                expected = row if args.rule == 'fixed' else [args.rule] + row
                assert expected in data
            print('DATA' + args.rule + ',' + ','.join(row))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rule', choices=RULES)
    parser.add_argument('panel', type=int, choices=[0,5])
    parser.add_argument('first', type=int)
    parser.add_argument('last', type=int)
    parser.add_argument('--check', action='store_true')
    run(parser.parse_args())
