# looks.sh OUT FILE.ply size yaw,pitch ... : one picture of several angles
o=$1; f=$2; s=$3; shift 3; blender -b --python "$(dirname "$0")/plycol.py" -- work/_l.png "$f" "$s" "$@" 2>&1 | grep -E "Traceback|Error:" ; python3 - "$o" $# <<'P'
import sys; from PIL import Image
n=int(sys.argv[2]); c=min(n,4) if n!=4 else 2; r=-(-n//c); s=Image.new('RGB',(700*c,700*r))
for i in range(n): s.paste(Image.open(f'work/_l-{i}.png').convert('RGB'),((i%c)*700,(i//c)*700))
s.save(sys.argv[1])
P
