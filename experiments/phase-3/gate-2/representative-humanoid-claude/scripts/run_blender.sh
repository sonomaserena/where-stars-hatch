#!/usr/bin/env bash
# Runs one Blender step and appends its wall time to the machine meter log.
# usage: run_blender.sh LABEL LOGFILE [master.blend] script.py -- args...
label=$1; log=$2; shift 2
pre=()
if [[ "$1" == *.blend ]]; then pre=("$1"); shift; fi
t0=$(date +%s.%N)
blender -b "${pre[@]}" --factory-startup --python-exit-code 1 --python "$@"; rc=$?
t1=$(date +%s.%N)
printf '%s\t%s\t%.1f\t%s\n' "$(date -u +%FT%TZ)" "$label" "$(python3 -c "print($t1 - $t0)")" "$rc" >> "$log"
exit $rc
