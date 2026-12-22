"""Her blink, open to shut, then a look over her glasses with her eyes shut. python3 blink.py out.jpg"""
import sys
from shot import *
if __name__ == '__main__':
    im = shots([('Idle', 0, {'view': {'yaw': 10, 'zoom': 3.2, 'y': 1.42}, 'blink': b, 'peek': k}) for b, k in ((0, 0), (.5, 0), (1, 0), (1, 1))], w=700, h=600); s = Image.new('RGB', (1400, 1200)); [s.paste(m, (700 * (i % 2), 600 * (i // 2))) for i, m in enumerate(im)]; s.save(sys.argv[1], quality=92)
