set -eu
for x in 94 815 1170 437; do
 convert ../../concept-art/companions/CH-30-turnaround-r01.png -crop 302x302+${x}+61 +repage -strip "$x.png"
done
