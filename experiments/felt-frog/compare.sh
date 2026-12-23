# The sheet's four views above, the model's below: compare.sh out.png
cd "$(dirname "$0")"; T=$(mktemp -d)
node shots.cjs $T/m.png 4 480 400 '{"yaw":0,"pitch":0.05,"zoom":1.0}' '{"yaw":-0.75,"pitch":0.08,"zoom":1.0}' '{"yaw":-1.5708,"pitch":0.03,"zoom":1.0}' '{"yaw":3.1416,"pitch":0.05,"zoom":1.0}' 2>/dev/null
python3 - $T/m.png $1 <<'P'
import sys
from PIL import Image
a=Image.open('../../concept-art/environment/WLD-005-anatomy-motion-r01.png').convert('RGB'); m=Image.open(sys.argv[1]).convert('RGB'); o=Image.new('RGB',(1920,360+m.height),(253,238,220))
for i,x in enumerate((179,461,718,995)): o.paste(a.crop((x-120,102,x+120,282)).resize((480,360),Image.LANCZOS),(i*480,0))
o.paste(m,(0,360)); o.save(sys.argv[2])
P
