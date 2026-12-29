"""Build and photograph a hairstyle in a private Test room garden."""
import argparse
import re
from urllib.parse import urlencode

from garden_snapshot import capture

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('hair')
parser.add_argument('haircolour')
parser.add_argument('view', choices=['front', 'side', 'back'], nargs='?', default='front')
parser.add_argument('--skin', help='Skin key from src/core/you.js')
args = parser.parse_args()
if not all(re.fullmatch(r'[a-z0-9-]+', key) for key in (args.hair, args.haircolour, args.skin or 'very-light')):
    parser.error('Use hairstyle, colour and skin keys from src/core/you.js')
query = urlencode(dict(snap='hair', **{k: v for k, v in vars(args).items() if v is not None}))
suffix = f'-{args.skin}' if args.skin else ''
capture(query, f'{args.hair}-{args.haircolour}-{args.view}{suffix}.png')
