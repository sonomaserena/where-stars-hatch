// One progress dialog for every batch action (M4c). Steps run one at a time; a failure is recorded and the
// batch carries on; "Retry failed" reruns only those steps; "Stop" finishes the current step and stops. The
// dialog stays until closed, so on a phone the outcome can be read after switching apps and back.
export function createBatchUI({ $, esc }) {
  let current = null;

  function render() {
    const b = current;
    if (!b) return;
    const done = b.steps.filter((s) => s.state === 'done').length, failed = b.steps.filter((s) => s.state === 'failed').length;
    const finished = !b.running;
    $('batch-dialog').hidden = false;
    $('batch-dialog').innerHTML = `<div class="bd-card" role="document">
      <header><b>${esc(b.title)}</b><span class="muted" aria-live="polite">${finished ? (failed ? `Finished: ${done} done, ${failed} failed` : b.stopped ? `Stopped: ${done} of ${b.steps.length} done` : `Finished: all ${done} done`) : `Working: ${done + failed + 1} of ${b.steps.length}`}</span></header>
      <div class="bd-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${b.steps.length}" aria-valuenow="${done + failed}"><span style="width:${(100 * (done + failed)) / Math.max(1, b.steps.length)}%"></span></div>
      <ol class="bd-steps">${b.steps.map((s) => `<li class="bd-${s.state}"><span class="bd-dot" aria-hidden="true"></span><span class="t">${esc(s.label)}${s.message ? `<span class="muted">${esc(s.message)}</span>` : ''}</span><span class="bd-st">${{ pending: 'waiting', running: 'working…', done: 'done', failed: 'failed', skipped: 'skipped' }[s.state]}</span></li>`).join('')}</ol>
      ${finished && b.summary ? `<p class="bd-summary">${esc(b.summary)}</p>` : ''}
      <footer>${finished ? `${failed && b.retryable !== false ? '<button id="bd-retry">Retry failed</button>' : ''}<button id="bd-close" class="primary">Close</button>` : '<button id="bd-stop">Stop after this step</button>'}</footer></div>`;
  }

  async function runSteps(list) {
    const b = current;
    b.running = true; b.stopped = false; render();
    for (const s of list) {
      if (b.stopRequested) { s.state = 'skipped'; continue; }
      s.state = 'running'; s.message = ''; render();
      try { const msg = await s.run(); s.state = 'done'; s.message = typeof msg === 'string' ? msg : ''; }
      catch (err) { s.state = 'failed'; s.message = err?.message ?? String(err); }
      render();
    }
    b.stopped = !!b.stopRequested; b.stopRequested = false; b.running = false;
    try { b.summary = (await b.finish?.(b.steps)) ?? ''; } catch (err) { b.summary = 'Could not finish: ' + err.message; }
    render();
  }

  // steps: [{ label, run: async () => optional message }]; finish(steps) returns a summary line.
  async function run(title, steps, { finish, retryable = true } = {}) {
    if (current?.running) throw Error('Another batch is still running');
    current = { title, steps: steps.map((s) => ({ ...s, state: 'pending', message: '' })), finish, retryable };
    await runSteps(current.steps);
    return current.steps;
  }

  $('batch-dialog').addEventListener('click', async (e) => {
    const t = e.target.closest('button');
    if (!t || !current) return;
    if (t.id === 'bd-close') { $('batch-dialog').hidden = true; current = null; }
    if (t.id === 'bd-stop') { current.stopRequested = true; t.disabled = true; t.textContent = 'Stopping…'; }
    if (t.id === 'bd-retry') await runSteps(current.steps.filter((s) => s.state === 'failed' || s.state === 'skipped'));
  });

  return { run, get running() { return !!current?.running; } };
}
