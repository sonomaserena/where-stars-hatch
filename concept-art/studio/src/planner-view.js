// Batch planning (Batch Concept Planner P3): the planner's reconciled state, inside the Plans view. Overview says
// what can be planned now and what is held, and why. Select picks a batch of 3–5 from the recommendation. Request
// builds the portable request offline, pinned to this build's commit, to copy, view or save. Results checks a
// returned results file on this device and hands it to the command line, which writes the files. Review shows
// each batch's saved revisions and composes the founder's decision as a message.
//
// Read-only over the repository. Nothing here writes a plan, records an approval, starts a generation, spends or
// stores a credential: requests, results and decision drafts stay on this device until someone acts on them.
import { DISPOSITIONS, ORDER, recommend, renderRequest, guideStub, studioRequestId, precheckResults, decisionMessage, RESULTS_MAX } from './planner-core.js';
import { guideRequest } from './panel-guide.js';
import { resolveTemplate } from './catalog.js';

const KEY = 'wsh-studio-planner';
const REPO_URL = 'https://github.com/sonomaserena/where-stars-hatch';
const HELD = { 'active-writer': 'protected', 'preserve-accepted': 'protected', 'verify-reference': 'blocked', 'await-dependency': 'blocked', 'artwork-correction': 'blocked', deferred: 'deferred', 'resume-plan': 'founder' };
const STATE_TEXT = {
  prepared: 'prepared, not drafted', drafted: 'drafted, not yet valid', invalid: 'needs fixing', stale: 'inputs changed', conflict: 'conflict with other work',
  validated: 'valid, not committed', saved: 'committed, not verified on main', 'on-main': 'on main, awaiting your decision', approved: 'approved',
  blocked: 'blocked', withdrawn: 'withdrawn',
};

export function createPlannerView(ctx) {
  const { $, esc } = ctx;
  const ui = { tab: 'overview', category: '', diverse: false, results: null, resultsName: '', check: null };
  let data = null, contexts = null, build = null;

  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; } };
  const keep = (patch) => { try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), ...patch })); } catch { /* private mode: nothing persists */ } };
  const selection = () => new Set(saved().selected ?? []);
  const sha = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

  // The hosted build's commit, or on a local server the checkout's HEAD (marked local).
  const getJson = (path) => fetch(new URL(path, ctx.STUDIO), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const buildCommit = () => getJson(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? 'api/local/head' : 'build.json');

  async function load() {
    const [overview, b] = await Promise.all([ctx.loadJson('library/planner.json'), buildCommit()]);
    data = overview; build = b;
    const byId = new Map(data.rows.map((r) => [r.id, r]));
    // The saved selection keeps only what is still eligible; first use starts from the recommendation.
    const sel = saved().selected;
    keep({ selected: sel ? sel.filter((id) => byId.get(id)?.eligible) : data.recommended.picks });
  }
  const loadContexts = async () => (contexts ??= await ctx.loadJson('library/planner-context.json'));

  // ---------- overview ----------
  function overview() {
    const s = data.summary, d = s.dispositions;
    const group = (kind) => ORDER.filter((k) => HELD[k] === kind && d[k]);
    const line = (k) => `<li><b>${d[k]}</b> ${esc(DISPOSITIONS[k].label.toLowerCase())}</li>`;
    const open = data.batches.filter((b) => b.assignments.some((a) => !['approved', 'withdrawn', 'blocked'].includes(a.state)));
    return `<p class="muted">From the Master Asset Register v${esc(String(s.register.version))}, the saved plans and guides, the coverage audit and the active-work pointers in this build${build?.commit ? ` (<code>${esc(build.commit.slice(0, 12))}</code>${build.local ? ', local checkout' : ''})` : ''}. Counts are records, not estimates.</p>
      <div class="pl-cards">
        <div class="pl-card"><span class="pl-n">${s.eligible.total}</span><span>eligible to plan now</span><span class="muted">${s.eligible.newPlan} new plans · ${s.eligible.addGuide} missing guides</span><button data-ptab="select">Choose a batch</button></div>
        <div class="pl-card"><span class="pl-n">${s.requiredWithoutPlan}</span><span>required sheets without a plan</span><span class="muted">${s.plans.saved} plans saved, ${s.plans.approved} approved</span></div>
        <div class="pl-card"><span class="pl-n">${s.plans.saved - s.plans.validGuides}</span><span>saved plans without a valid guide</span><span class="muted">${d['add-guide'] ?? 0} can get one now</span></div>
      </div>
      <div class="pl-cols">
        <section><h4>Protected</h4><ul class="pl-list">${group('protected').map(line).join('') || '<li class="muted">None.</li>'}</ul></section>
        <section><h4>Blocked until something changes</h4><ul class="pl-list">${group('blocked').map(line).join('') || '<li class="muted">None.</li>'}</ul></section>
        <section><h4>Waiting on you</h4><ul class="pl-list">${[...group('founder'), ...group('deferred')].map(line).join('') || '<li class="muted">None.</li>'}</ul></section>
      </div>
      <p class="muted">Blockers (an assignment can carry several): ${Object.entries(s.blockers).map(([k, n]) => `${esc(k)} ${n}`).join(' · ') || 'none'}.</p>
      <h4>Batches</h4>${data.batches.length ? `<ul class="pl-list">${data.batches.map((b) => `<li><button class="lnk" data-review="${esc(b.id)}">${esc(b.id)}</button> <span class="muted">${esc(b.created.slice(0, 10))} · ${b.assignments.map((a) => `${esc(a.target)}: ${esc(STATE_TEXT[a.state] ?? a.state)}`).join(' · ')}</span></li>`).join('')}</ul>` : '<p class="muted">No planner batches yet.</p>'}
      ${open.length ? '' : '<p class="muted">No batch is waiting on work.</p>'}`;
  }

  // ---------- select ----------
  function select() {
    const sel = selection();
    const pool = data.rows.filter((r) => r.eligible).sort((a, b) => (a.priority.batch ?? 99) - (b.priority.batch ?? 99) || a.priority.order - b.priority.order);
    const cats = [...new Set(pool.map((r) => r.category))].sort();
    const shown = pool.filter((r) => !ui.category || r.category === ui.category);
    const n = sel.size;
    return `<p class="muted">Eligible assignments in backlog priority. The recommendation is the first five; a batch holds at most ${data.maxBatch}. Unticking one excludes it from this batch only.</p>
      <div class="row pl-tools"><button data-recommend>Use the recommendation</button><button data-recommend-diverse>One per category</button><button data-clear>Clear</button>
        <label class="row" style="margin:0">Category <select id="pl-cat">${['', ...cats].map((c) => `<option value="${esc(c)}" ${ui.category === c ? 'selected' : ''}>${c ? esc(c) : 'All'}</option>`).join('')}</select></label></div>
      <p role="status" class="${n > data.maxBatch ? 'warn' : 'muted'}">${n} selected${n > data.maxBatch ? ` — too many; a batch holds at most ${data.maxBatch}` : n && (n < 3 || n > 5) ? ' — batches of 3 to 5 are easiest to review' : ''}.</p>
      <div class="pl-pick">${shown.map((r) => `<label class="pl-row"><input type="checkbox" data-pick="${esc(r.id)}" ${sel.has(r.id) ? 'checked' : ''}>
        <span><b>${esc(r.id)}</b> <span class="muted">→ ${esc(r.target)}</span><br><span class="muted">${esc(r.category)} · ${esc(r.approach)} · backlog batch ${esc(String(r.priority.batch ?? '—'))}${data.recommended.picks.includes(r.id) ? ' · recommended' : ''}</span></span></label>`).join('')}</div>
      <div class="row pl-foot"><button class="primary" data-ptab="request" ${n && n <= data.maxBatch ? '' : 'disabled'}>Prepare the request for ${n || 'no'} assignment${n === 1 ? '' : 's'}</button></div>`;
  }

  // ---------- request ----------
  async function buildRequest() {
    const ids = [...selection()];
    if (!build?.commit) throw Error('This copy of the Studio does not know its commit, so it cannot pin a request. Use the hosted Studio, or ask an agent to run prepare.');
    const ctxs = await loadContexts();
    const missing = ids.filter((id) => !ctxs.contexts[id]);
    if (missing.length) throw Error(`No longer eligible in this build: ${missing.join(', ')}.`);
    const list = [];
    for (const id of ids) {
      const c = ctxs.contexts[id];
      const [tid, rev] = c.family.split('@');
      const { template, layout } = await resolveTemplate({ id: tid, revision: Number(rev) }, ctx.loadJson);
      list.push({ ...c, guideRules: guideRequest(template, layout, guideStub(c), { family: c.family }) });
    }
    const created = new Date().toISOString();
    const id = studioRequestId(created, build.commit, ids);
    const b = { kind: 'studio', id, created, source: { commit: build.commit }, assignments: ids.map((x) => ({ id: x })) };
    const text = renderRequest(b, { ...ctxs.shared, commit: build.commit }, list);
    const record = { id, commit: build.commit, created, ids, assignments: list.map((c) => ({ id: c.id, target: c.target, deliverables: c.deliverables })) };
    keep({ requests: [record, ...(saved().requests ?? []).filter((r) => r.id !== id)].slice(0, 12) });
    return { record, text };
  }
  let pending = null; // the request text being built, so Copy can hand Safari a promise during the tap
  function request() {
    const ids = [...selection()];
    if (!ids.length) return '<p class="muted">Choose assignments first.</p><button data-ptab="select">Choose a batch</button>';
    if (!pending) {
      pending = buildRequest();
      pending.catch((e) => { pending = null; const el = document.getElementById('pl-req-status'); if (el) { el.textContent = e.message; el.className = 'warn'; } });
    }
    const cmd = `node concept-planner/cli.mjs prepare ${ids.join(' ')} --actor "<agent name>"`;
    return `<p>The portable request for <b>${ids.length}</b> assignment${ids.length === 1 ? '' : 's'}: ${ids.map((x) => `<code>${esc(x)}</code>`).join(', ')}.</p>
      <p class="muted">It asks for drafts only: plan, structured brief and panel guide for each. It approves nothing and authorizes no generation, spending or transfer. Give it to any chat; a chat without the repository returns one results file, which you bring back under Results.</p>
      <div class="row"><button class="primary" data-copy-request>Copy request</button><button data-view-request>View</button><button data-save-request>Save as a file</button></div>
      <p class="muted" id="pl-req-status" role="status">${build?.commit ? `Pinned to ${esc(build.commit.slice(0, 12))}${build.local ? ' (local checkout)' : ''}.` : 'This copy of the Studio does not know its commit.'}</p>
      <h4>With repository access</h4><p class="muted">An agent that can work in the repository prepares the batch itself, which freezes the inputs on current main:</p>
      <pre class="pl-cmd">${esc(cmd)}</pre><div class="row"><button data-copy-cmd="${esc(cmd)}">Copy command</button></div>`;
  }

  // ---------- results ----------
  function results() {
    const reqs = saved().requests ?? [];
    const c = ui.check;
    const verdict = c && (c.errors.length ? `<div class="warn" role="status"><b>Not importable.</b><ul>${c.errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`
      : `<div role="status"><b>${c.items.filter((i) => !i.problems.length).length} of ${c.items.length} look ready to import.</b><ul class="pl-list">${c.items.map((i) => `<li><b>${esc(i.id)}</b>: ${i.outcome === 'blocked' ? `reported blocked — ${esc(i.blockers.join(' '))}` : i.problems.length ? `<span class="warn">needs fixing</span><ul>${i.problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : 'drafted; passes the first look'}</li>`).join('')}</ul>
        ${c.note ? `<p class="muted">${esc(c.note)}</p>` : ''}<p class="muted">This is a first look on this device. The command line repeats every check and more, and only it writes files:</p>
        <pre class="pl-cmd">${esc(c.command)}</pre><div class="row"><button data-copy-cmd="${esc(c.command)}">Copy command</button><button data-save-results>Save the results file</button></div></div>`);
    return `<p class="muted">When a chat returns results for a request, paste them or choose the file. Nothing is written anywhere from here.</p>
      ${reqs.length ? `<h4>Requests from this device</h4><ul class="pl-list">${reqs.map((r) => `<li><b>${esc(r.id)}</b> <span class="muted">${esc(r.created.slice(0, 10))} · ${esc(r.commit.slice(0, 12))} · ${r.ids.map(esc).join(', ')}</span></li>`).join('')}</ul>` : ''}
      <textarea id="pl-results" placeholder="Paste the results JSON" spellcheck="false" style="min-height:110px">${esc(ui.results ?? '')}</textarea>
      <div class="row"><button class="primary" data-check-results>Check</button><label class="filebtn">Choose file<input type="file" id="pl-results-file" accept=".json,application/json" hidden></label></div>
      ${verdict ?? ''}`;
  }
  async function checkResults() {
    const text = ui.results ?? '';
    if (text.length > RESULTS_MAX) { ui.check = { errors: [`The results are larger than ${RESULTS_MAX} bytes.`], items: [] }; return; }
    let r; try { r = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch (e) { ui.check = { errors: [`Not readable JSON: ${e.message}`], items: [] }; return; }
    const isStudio = /^SR-/.test(r?.batch ?? '');
    const req = isStudio ? (saved().requests ?? []).find((x) => x.id === r.batch) ?? null : null;
    const batch = !isStudio ? data.batches.find((b) => b.id === r?.batch) : null;
    const against = req ? { id: req.id, commit: req.commit, assignments: req.assignments } : batch ? { id: batch.id, commit: batch.source.commit, assignments: batch.assignments } : null;
    const out = await precheckResults(r, against, { sha });
    let note = null;
    if (!against && !out.errors.length) {
      if (isStudio) note = `${r.batch} was not prepared on this device, so only the format was checked here; the command line can still adopt it.`;
      else out.errors.push(`${r.batch} is not a batch in this build.`);
    }
    ui.resultsJson = r;
    ui.check = { ...out, note, command: isStudio ? 'node concept-planner/cli.mjs import --adopt results.json' : `node concept-planner/cli.mjs import ${r.batch} results.json` };
  }

  // ---------- review ----------
  function review() {
    const decisions = saved().decisions ?? {};
    if (!data.batches.length) return '<p class="muted">No planner batches yet.</p>';
    return data.batches.slice().reverse().map((b) => {
      const mine = decisions[b.id] ?? {};
      const msg = decisionMessage(b.id, Object.entries(mine).map(([target, d]) => ({ target, ...d })));
      return `<section class="pl-batch" id="pl-${esc(b.id)}"><h4>${esc(b.id)} <span class="muted">${esc(b.created.slice(0, 10))} · ${esc(b.actor)}</span></h4>
        ${b.source.request ? `<p class="muted">Adopted from Studio request ${esc(b.source.request)}, written at ${esc((b.source.authoredAt ?? '').slice(0, 12))}.</p>` : ''}
        ${b.assignments.map((a) => {
          const d = mine[a.target];
          const decidable = a.state === 'on-main' && !a.open.some((o) => o.blocking);
          const links = a.verifiedOn ? a.deliverables.map((k) => `<a href="${esc(`${REPO_URL}/blob/${a.verifiedOn.commit}/${a.paths[k]}`)}" target="_blank" rel="noopener">${esc(k)}</a>`).join(' · ') : '';
          return `<div class="pl-item"><div class="row"><b>${esc(a.target)}</b><span class="st">${esc(STATE_TEXT[a.state] ?? a.state)}</span></div>
            <p class="muted">${esc(a.category)} · ${esc(a.family)}${links ? ` · exact revision at <code>${esc(a.verifiedOn.commit.slice(0, 10))}</code>: ${links}` : ''}</p>
            ${a.state !== 'approved' && a.state !== 'withdrawn' ? `<p class="muted">Next: ${esc(a.next)}</p>` : ''}
            ${a.proposals ? `<details><summary>Proposed creative choices</summary><div class="pl-pre">${esc(a.proposals)}</div></details>` : ''}
            ${a.open.length ? `<details><summary>Open items (${a.open.length}${a.open.some((o) => o.blocking) ? ', blocking' : ''})</summary><ul>${a.open.map((o) => `<li>${o.blocking ? '<b>Blocking.</b> ' : ''}${esc(o.text)}</li>`).join('')}</ul></details>` : ''}
            ${decidable ? `<div class="seg pl-dec" role="group" aria-label="Your decision on ${esc(a.target)}">${['approve', 'correct', 'exclude'].map((c) => `<button data-decide="${esc(b.id)}|${esc(a.target)}|${c}" class="${d?.choice === c ? 'sel' : ''}" aria-pressed="${d?.choice === c}">${{ approve: 'Approve', correct: 'Correct', exclude: 'Exclude' }[c]}</button>`).join('')}</div>
              ${d && d.choice !== 'approve' ? `<textarea data-note="${esc(b.id)}|${esc(a.target)}" placeholder="${d.choice === 'correct' ? 'The targeted correction' : 'Why (optional)'}" style="min-height:60px">${esc(d.note ?? '')}</textarea>` : ''}` : ''}
            ${a.state === 'approved' || a.state === 'on-main' ? `<div class="row"><button data-open-plan="${esc(a.target)}">Open in Studio</button></div>` : ''}</div>`;
        }).join('')}
        <div class="row"><button data-packet="${esc(b.id)}">Review packet</button>${msg ? `<button class="primary" data-copy-decision="${esc(b.id)}">Copy my decision</button>` : ''}</div>
        ${msg ? `<pre class="pl-cmd">${esc(msg)}</pre><p class="muted">A draft on this device. It becomes a decision when you send it; the approval is then recorded in each plan file.</p>` : ''}</section>`;
    }).join('');
  }

  // ---------- frame ----------
  function render() {
    const root = $('planner-root');
    if (!data) { root.innerHTML = '<p class="muted">Loading the planner…</p>'; return; }
    const tabs = [['overview', 'Overview'], ['select', 'Select'], ['request', 'Request'], ['results', 'Results'], ['review', 'Review']];
    root.innerHTML = `<nav class="atabs" aria-label="Batch planning">${tabs.map(([k, l]) => `<button data-ptab="${k}" class="${ui.tab === k ? 'sel' : ''}" aria-current="${ui.tab === k ? 'page' : 'false'}">${l}</button>`).join('')}</nav>
      <div class="abody pl-body">${{ overview, select, request, results, review }[ui.tab]()}</div>`;
  }

  function bind() {
    const root = $('planner-root');
    root.addEventListener('click', async (e) => {
      const t = e.target.closest('button,a');
      if (!t || !data || t.tagName === 'A') return;
      try {
        if (t.dataset.ptab) { ui.tab = t.dataset.ptab; render(); root.scrollIntoView({ block: 'start' }); }
        else if ('recommend' in t.dataset) { pending = null; keep({ selected: data.recommended.picks }); render(); }
        else if ('recommendDiverse' in t.dataset) { pending = null; keep({ selected: data.recommended.diverse }); render(); }
        else if ('clear' in t.dataset) { pending = null; keep({ selected: [] }); render(); }
        else if ('copyRequest' in t.dataset) { const p = (pending ??= buildRequest()); await ctx.copyText(p.then((r) => r.text), 'Planning request', { filename: 'planning-request.md' }); }
        else if ('viewRequest' in t.dataset) { const r = await (pending ??= buildRequest()); ctx.textViewer.show(`Planning request ${r.record.id}`, r.text, { filename: `${r.record.id}-request.md` }); }
        else if ('saveRequest' in t.dataset) { const r = await (pending ??= buildRequest()); ctx.deliver(`${r.record.id}-request.md`, new Blob([r.text], { type: 'text/markdown' })); }
        else if (t.dataset.copyCmd) await ctx.copyText(t.dataset.copyCmd, 'Command');
        else if ('checkResults' in t.dataset) { ui.results = $('pl-results').value; await checkResults(); render(); }
        else if ('saveResults' in t.dataset) ctx.deliver('results.json', new Blob([JSON.stringify(ui.resultsJson, null, 2) + '\n'], { type: 'application/json' }));
        else if (t.dataset.review) { ui.tab = 'review'; render(); document.getElementById('pl-' + t.dataset.review)?.scrollIntoView({ block: 'start' }); }
        else if (t.dataset.decide) {
          const [bid, target, choice] = t.dataset.decide.split('|');
          const all = saved().decisions ?? {}, mine = { ...(all[bid] ?? {}) };
          if (mine[target]?.choice === choice) delete mine[target]; else mine[target] = { choice, note: mine[target]?.note ?? '' };
          keep({ decisions: { ...all, [bid]: mine } }); render();
        }
        else if (t.dataset.copyDecision) {
          const b = data.batches.find((x) => x.id === t.dataset.copyDecision);
          const mine = (saved().decisions ?? {})[b.id] ?? {};
          await ctx.copyText(decisionMessage(b.id, Object.entries(mine).map(([target, d]) => ({ target, ...d }))), 'Decision');
        }
        else if (t.dataset.packet) { const b = data.batches.find((x) => x.id === t.dataset.packet); ctx.textViewer.show(`Review packet ${b.id}`, b.packet, { filename: `${b.id}-review-packet.md` }); }
        else if (t.dataset.openPlan) await ctx.newSheetForPlan(t.dataset.openPlan);
      } catch (err) { ctx.toast(err.message); }
    });
    root.addEventListener('change', async (e) => {
      if (e.target.dataset.pick) {
        const sel = selection();
        if (e.target.checked) sel.add(e.target.dataset.pick); else sel.delete(e.target.dataset.pick);
        pending = null; keep({ selected: [...sel] }); render();
      } else if (e.target.id === 'pl-cat') { ui.category = e.target.value; render(); }
      else if (e.target.dataset.note) render(); // the composed message follows the note once it is finished
      else if (e.target.id === 'pl-results-file' && e.target.files[0]) {
        const f = e.target.files[0];
        ui.results = f.size > RESULTS_MAX ? '' : await f.text();
        await checkResults(); render();
      }
    });
    root.addEventListener('input', (e) => {
      if (e.target.dataset.note) {
        const [bid, target] = e.target.dataset.note.split('|');
        const all = saved().decisions ?? {}, mine = { ...(all[bid] ?? {}) };
        if (mine[target]) { mine[target] = { ...mine[target], note: e.target.value }; keep({ decisions: { ...all, [bid]: mine } }); }
      }
    });
  }

  async function show() {
    if (!data) { render(); await load(); }
    render();
  }

  bind();
  return { show, get data() { return data; }, ui };
}
