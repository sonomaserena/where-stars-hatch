"""Photograph the current default outfit at dry noon on loopback."""
import argparse
import re
from urllib.parse import urlencode

from garden_snapshot import capture

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('outfit', nargs='?', default='default', choices=['default'])
parser.add_argument('--view', choices=['front', 'side', 'back'], default='front')
parser.add_argument('--pose', choices=['Idle', 'Walk', 'Greeting', 'Sit', 'Jog', 'KneelDown', 'Plant'], default='Idle')
parser.add_argument('--skin', default='very-light')
parser.add_argument('--hair', default='buns')
parser.add_argument('--haircolour', default='honey')
args = parser.parse_args()
if not all(re.fullmatch(r'[a-z0-9-]+', key) for key in (args.hair, args.haircolour, args.skin)):
    parser.error('Use keys from src/core/you.js')
query = urlencode(dict(snap='outfit', **vars(args)))
output = f'{args.outfit}-{args.pose}-{args.view}-{args.skin}-{args.hair}-{args.haircolour}.png'
capture(query, output, args.pose)
