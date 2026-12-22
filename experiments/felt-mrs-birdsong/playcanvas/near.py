"""The four close looks Serena asked about, at the sharpness of her phone: cheek, white strands, knit, bun."""
import sys
from shot import *
LOOKS = [('Idle', 0, {'view': {'yaw': 22, 'zoom': 4.2, 'y': 1.38}}), ('Idle', 0, {'view': {'yaw': -8, 'zoom': 4.2, 'y': 1.72}}), ('Idle', 0, {'view': {'yaw': 14, 'zoom': 4.2, 'y': .80}}), ('Idle', 0, {'view': {'yaw': 150, 'zoom': 3.2, 'y': 1.62}})]
if __name__ == '__main__':
    im = shots(LOOKS, w=1000, h=1000); s = Image.new('RGB', (2000, 2000)); [s.paste(m, (1000 * (i % 2), 1000 * (i // 2))) for i, m in enumerate(im)]; s.save(sys.argv[1], quality=92)
