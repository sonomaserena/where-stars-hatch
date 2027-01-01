for t in short curl sweep; do TAILS=$t OMP_NUM_THREADS=1 timeout 110 python3 check.py "$@" > work/o-$t.txt 2>&1 & done; wait
