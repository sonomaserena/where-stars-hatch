// Pure result handling: only a successful process can supply passing evidence.
export function issue(result, label) {
  if (result.error || result.signal || result.status == null) {
    const reason = result.error?.code === 'ETIMEDOUT' ? 'timed out' :
      result.signal ? 'was terminated (' + result.signal + ')' :
      'could not run (' + (result.error?.code || 'no exit status') + ')';
    return { status: 'unverified', message: label + ' ' + reason + '.' };
  }
  if (result.status !== 0) return { status: 'failed', message: label + ' failed (exit ' + result.status + ').' };
  return null;
}

// Stop may permit a session to end, but never marks an incomplete check as passed.
// Three repair turns maximum, across changing fingerprints in this session.
export function finishState(state, work, outcome, canRetry = true) {
  const next = { ...state, passed: null, deferred: null };
  if (outcome.status === 'passed') return { exit: 0, next: { ...next, passed: work, tries: 0 } };
  if (outcome.status === 'failed' && canRetry && (state.tries || 0) < 3)
    return { exit: 2, next: { ...next, tries: (state.tries || 0) + 1 } };
  return { exit: 0, next: { ...next, tries: 0, deferred: { work, ...outcome } } };
}

export function cached(state, work) {
  if (state.passed === work) return { status: 'passed' };
  if (state.deferred?.work === work) return state.deferred;
  return null; // old ambiguous 'done' entries are not evidence
}
