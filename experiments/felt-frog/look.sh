# Makes look.jpg: the sheet, the model from the same sides, the hop, and the pond.
cd "$(dirname "$0")"; T=$(mktemp -d); H=; for t in 0 0.24 0.36 0.52 0.68 0.95; do H="$H {\"trip\":$t,\"yaw\":-1.5708,\"pitch\":0.06,\"v\":\"away\",\"zoom\":0.9}"; done
bash compare.sh $T/a.png & node shots.cjs $T/b.png 6 320 300 $H 2>/dev/null & wait
node shots.cjs $T/c.png 4 480 420 '{"yaw":0.5,"pitch":0.2,"puff":1,"zoom":1.1}' '{"w":"dusk","yaw":0.5,"zoom":1.1}' '{"w":"dusk","v":"away","yaw":0.6,"trip":0.52,"zoom":0.8}' '{"w":"night","yaw":-0.4,"zoom":1.1}' 2>/dev/null
python3 - $T <<'P'
import sys
from PIL import Image
a,b,c=(Image.open(f'{sys.argv[1]}/{n}.png').convert('RGB') for n in 'abc'); o=Image.new('RGB',(1920,a.height+b.height+c.height)); y=0
for i in (a,b,c): o.paste(i,(0,y)); y+=i.height
o.save('look.jpg',quality=88)
P
