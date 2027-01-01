# pieces, model and page, in order.  go.sh [pieces to remake, or - for none]
set -e; cd "$(dirname "$0")"; [ -n "$1" ] && python3 pieces.py "$@" 2>&1 | grep -E "Error|Trace|open edges [1-9]" || true; python3 build_model.py | tail -1 | cut -c1-120; bash build.sh 2>/dev/null
