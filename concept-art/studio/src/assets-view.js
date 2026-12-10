// Assets workspace (M4a): the Master Asset Register as a browsable production workspace. Overview answers
// "what is done, what remains, where do I resume"; Browse searches identities and sheet assignments; Collections
// walks group sheets and their focused assignments; Checks lists validation findings. Asset pages gather every
// record that exists for one identity. Read-only over the register: actions here open, copy or prepare; they
// never write the register, a plan or an approval.
import * as R from './register.js';
import { helpTip } from './help.js';

const RECENT_KEY = 'wsh-studio-recent-assets';
const PAGE = 60;
const STAGE_ORDER = ['needs-correction', 'awaiting-review', 'awaiting-generation', 'plan-draft', 'art-approved', 'not-started', 'paused'];
const CATEGORY_NAMES = {
  tree: 'Trees', ground: 'Ground cover', botanical: 'Botanicals', people: 'Player and residents', companion: 'Companions', expression: 'Expressions',
  wardrobe: 'Wearables', natural: 'Natural objects', terrain: 'Terrain and paths', wildlife: 'Wildlife', architecture: 'Architecture',
  furniture: 'Furniture', prop: 'Props', food: 'Food and collectibles', material: 'Materials', decor: 'Decor and seasonal kits',
  lighting: 'Lighting and atmosphere', effect: 'Ambient effects', cosmos: 'Sky and cosmos', branding: 'Brand identity', interface: 'Illustrated interfaces',
};
export const categoryName = (c) => CATEGORY_NAMES[c] ?? c;

export function createAssetsView(ctx) {
  const { $, esc } = ctx;
  const ui = { tab: 'overview', show: 'assets', q: '', category: '', stage: '', requirement: '', layout: 'cards', limit: PAGE, asset: null, collection: null,
    level: '', prompt: null };
  let data = null; // { lib, prod, ix, states, byId, drafts, rec }

  const recent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]'); } catch { return []; } };
  const remember = (id) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...recent().filter((x) => x !== id)].slice(0, 8))); } catch { /* private mode */ } };

  async function load() {
    const lib = await ctx.loadLibrary();
    const prod = lib.production;
    let drafts = [];
    try { drafts = await ctx.store.listDrafts(); } catch { /* storage unavailable: repository state only */ }
    const ix = R.indexes(prod);
    const states = R.allStates(prod, ix, drafts);
    data = { lib, prod, ix, states, byId: new Map(states.map((s) => [s.id, s])), drafts, rec: R.recommend(prod, ix, states) };
    return data;
  }

  // ---------- small pieces ----------
  const stagePill = (stage, extra = '') => `<span class="stg stg-${stage}">${esc(R.STAGE[stage].label)}${extra}</span>`;
  const reqPill = (r) => (r === 'required' ? '' : `<span class="st">${esc(r)}</span>`);
  const assetStates = (id) => (data.ix.bySubject.get(id) ?? []).map((a) => data.byId.get(a));
  const assetStage = (id) => {
    const list = assetStates(id);
    if (!list.length) return null;
    return STAGE_ORDER.find((s) => list.some((x) => x.stage === s));
  };
  const thumbOf = (path) => data.lib.artwork.find((a) => a.path === path);
  const href = (p) => esc(new URL(p, ctx.REPO_ROOT).href);
  const name = (id) => data.ix.assets.get(id)?.name ?? id;
  const assetLink = (id) => `<button class="lnk" data-asset="${esc(id)}">${esc(id)}</button>`;

  function assetCard(a) {
    const st = assetStage(a.id), n = (data.ix.bySubject.get(a.id) ?? []).length;
    const reg = assetStates(a.id).some((s) => s.assignment.status === 'reference-registered');
    return `<button class="acard" data-asset="${esc(a.id)}"><span class="code">${esc(a.id)}</span><span class="t"><b>${esc(a.displayName ?? a.name)}</b>
      <span class="muted">${esc(categoryName(a.category))} · ${esc(a.kind)}${a.displayName ? ' · ' + esc(a.name) : ''}</span>
      <span>${st ? stagePill(st) : '<span class="st">no sheet of its own</span>'} <span class="muted">${n ? `${n} sheet${n > 1 ? 's' : ''}` : ''}${reg ? ' · reference registered' : ''}</span></span></span></button>`;
  }
  function assignmentRow(s, { showSubjects = true } = {}) {
    const a = s.assignment;
    return `<button class="arow" data-assignment="${esc(s.id)}"><span class="t"><b>${esc(s.id)}</b> ${reqPill(a.requirement)} <span class="muted">${esc(a.approach)}</span>
      ${showSubjects ? `<span class="muted subj">${esc(a.subjects.slice(0, 4).map((x) => `${x} ${name(x)}`).join(' · '))}${a.subjects.length > 4 ? ` · and ${a.subjects.length - 4} more` : ''}</span>` : ''}
      <span class="muted">${esc(s.next.text)}</span></span>${stagePill(s.stage)}</button>`;
  }

  // ---------- overview ----------
  function overview() {
    const { prod, states, rec, drafts } = data;
    const d = R.dashboard(prod, data.ix, states);
    const src = prod.sources;
    const lastDraft = drafts[0];
    const recents = recent().filter((id) => data.ix.assets.has(id)).slice(0, 5);
    const pick = rec.pick;
    const plan = rec.nextPlanning;
    const total = d.assignments.total;
    const bar = STAGES_BAR.map((s) => d.stages[s] ? `<button class="seg-${s}" style="flex:${d.stages[s]}" data-stage-filter="${s}" title="${esc(R.STAGE[s].label)}: ${d.stages[s]}" aria-label="${esc(R.STAGE[s].label)}: ${d.stages[s]}"></button>` : '').join('');
    const cov = R.coverage(states).sort((a, b) => Object.keys(CATEGORY_NAMES).indexOf(a.key) - Object.keys(CATEGORY_NAMES).indexOf(b.key));
    return `
    <section class="resume">
      <h2>Where to resume</h2>
      <div class="cards3">
        ${lastDraft ? `<div class="rcard"><span class="muted">Last sheet on this device</span><b>${esc(lastDraft.title)}</b><span class="muted">${esc(lastDraft.assignment ?? 'no assignment linked')} · saved ${esc(new Date(lastDraft.updatedAt).toLocaleString())}</span><button class="primary" data-draft="${esc(lastDraft.id)}">Continue</button></div>` : ''}
        ${pick ? `<div class="rcard"><span class="muted">Most actionable now</span><b>${esc(pick.id)}</b><span>${stagePill(pick.stage)}</span><span class="muted">${esc(pick.next.text)}</span><button data-assignment="${esc(pick.id)}">Open</button></div>` : ''}
        ${plan ? `<div class="rcard"><span class="muted">Next new sheet to plan</span><b>${esc(plan.id)}</b><span class="muted">${esc(plan.assignment.subjects.map((x) => `${x} ${name(x)}`).join(', '))}</span><span class="muted">${esc(plan.next.text)}</span><button data-assignment="${esc(plan.id)}">Open</button></div>` : ''}
      </div>
      ${recents.length ? `<p class="muted">Recently opened: ${recents.map((id) => `<button class="lnk" data-asset="${esc(id)}">${esc(id)} ${esc(name(id))}</button>`).join(' · ')}</p>` : ''}
      <details class="why"><summary>Why this order</summary>
        <ul>${rec.reasons.map((r) => `<li>${esc(r)}</li>`).join('')}
        <li>Ranking: work already in motion that can act now (corrections, reviews, approved plans waiting for art), then required sheets in the register's roadmap order. Sheets with registered reference art come after unstarted ones, because their first step is checking the reference, not planning.</li>
        <li>Held: ${rec.heldCount} assignment${rec.heldCount === 1 ? '' : 's'} (${esc(rec.holdsRespected.map((h) => h.replace(/^held: /, '')).join('; ') || 'none')}). Waiting on a prerequisite: ${rec.skipped.filter((x) => !x.why.startsWith('held')).length}. Optional and conditional sheets are never recommended.</li></ul>
      </details>
    </section>
    ${(() => {
      const moving = rec.founderActions.filter((s) => s.stage !== 'not-started');
      const checks = rec.founderActions.filter((s) => s.next.action === 'verify');
      const refs = rec.founderActions.filter((s) => s.next.action === 'verify-reference');
      if (!moving.length && !checks.length && !refs.length) return '';
      return `<section><h2>Waiting on you</h2><div class="alist">${moving.map((s) => assignmentRow(s)).join('')}</div>
        ${checks.length ? `<p class="muted">Before planning, ${checks.length} sheet${checks.length === 1 ? ' needs' : 's need'} you to check for artwork you already hold: ${checks.slice(0, 8).map((s) => `<button class="lnk" data-assignment="${esc(s.id)}">${esc(s.id)}</button>`).join(', ')}${checks.length > 8 ? ` and ${checks.length - 8} more` : ''}.</p>` : ''}
        ${refs.length ? `<p class="muted">${refs.length} required sheet${refs.length === 1 ? ' has' : 's have'} registered reference art to check against coverage before any new plan (for example ${refs.slice(0, 3).map((s) => `<button class="lnk" data-assignment="${esc(s.id)}">${esc(s.id)}</button>`).join(', ')}). <button class="lnk" data-stage-filter="not-started">See all unstarted sheets</button></p>` : ''}</section>`;
    })()}
    <section>
      <h2>The pipeline</h2>
      <div class="pipe" role="group" aria-label="Sheet assignments by stage">${bar}</div>
      <div class="legend">${STAGES_BAR.map((s) => `<button class="lg" data-stage-filter="${s}"><i class="seg-${s}"></i>${esc(R.STAGE[s].label)} <b>${d.stages[s]}</b></button>`).join('')}</div>
      <div class="cards3 qa">
        <div class="rcard"><span class="muted">Completed</span>
          <b>${d.stages['art-approved']} of ${d.assignments.required}</b><span>required sheets have recorded artwork approval${d.stages['art-approved'] ? '' : ' (none recorded yet)'}.</span>
          <span class="muted">${d.plans.approved} plans approved · ${d.referenceRegistered} sheets have registered reference art (not production approval) · ${d.handoff.ready} Studio project${d.handoff.ready === 1 ? '' : 's'} ready for handoff · ${d.foundry.accepted} Foundry acceptances.</span></div>
        <div class="rcard"><span class="muted">Outstanding</span>
          <b>${d.assignments.required - d.requiredStages['art-approved']} required sheets</b>
          <span>${d.requiredStages['not-started']} not started, ${d.requiredStages['plan-draft']} plans awaiting approval, ${d.requiredStages['awaiting-generation']} awaiting artwork, ${d.requiredStages['awaiting-review']} awaiting review, ${d.requiredStages['needs-correction']} needing correction.</span>
          <span class="muted">${d.blocked} wait on a prerequisite sheet.</span></div>
        <div class="rcard"><span class="muted">Paused and deferred</span>
          <b>${d.paused} paused</b><span>${esc(prod.holds.map((h) => h.title).join('; '))}.</span>
          <span class="muted">${d.assignments.optional} optional and ${d.assignments.conditional} conditional sheets are not production orders.</span></div>
      </div>
    </section>
    <section>
      <h2>Coverage by category</h2>
      <div class="covtable" role="table">
        <div class="cvh" role="row"><span>Category</span><span>Required</span><span>Started</span><span>Approved</span><span>Optional</span></div>
        ${cov.map((c) => `<button class="cvr" role="row" data-cat-filter="${esc(c.key)}"><span>${esc(categoryName(c.key))}${c.paused ? ` <span class="stg stg-paused">${c.paused} paused</span>` : ''}</span><span>${c.required}</span><span>${c.started}</span><span>${c.complete}</span><span>${c.optional || ''}</span>
          <i class="cvbar"><i style="width:${c.required ? (100 * c.started / (c.required + c.optional)).toFixed(1) : 0}%"></i></i></button>`).join('')}
      </div>
      <p class="muted">Started means a plan, artwork or review exists. Approved means the founder's artistic approval is recorded. Totals: ${total} sheet assignments for ${d.identities.total} identities in ${d.identities.collections} collections.</p>
    </section>
    <section class="sources">
      <h2>Where these figures come from</h2>
      <p class="muted">Repository records as of this Studio build: register <b>v${esc(src.register.version)}</b> (approved ${esc(src.register.approvedDate)}, SHA-256 ${esc(src.register.sha256.slice(0, 12))}…), ${src.plans.count} Concept Engine plans, ${src.inventory.files} registered artworks, ${prod.projects.length} repository Studio projects, ${src.foundry.records} Asset Foundry record${src.foundry.records === 1 ? '' : 's'}, holds from ${esc(prod.holds.map((h) => h.source.path).join(', '))}. Every push to main that changes these sources rebuilds and redeploys the Studio.</p>
      <p class="muted">Sheets on this device (${data.drafts.length}) are local drafts, read just now; they are not repository records until committed. Nothing here is estimated: where no record exists the Studio says so.</p>
    </section>`;
  }
  const STAGES_BAR = ['art-approved', 'needs-correction', 'awaiting-review', 'awaiting-generation', 'plan-draft', 'not-started', 'paused'];

  // ---------- browse ----------
  function browse() {
    const { ix } = data;
    const cats = [...new Set(data.prod.register.assets.map((a) => a.category))].sort((a, b) => Object.keys(CATEGORY_NAMES).indexOf(a) - Object.keys(CATEGORY_NAMES).indexOf(b));
    const controls = `<div class="filters">
      <input type="search" id="as-q" placeholder="Search name, code, alias or sheet" value="${esc(ui.q)}" aria-label="Search assets">
      <select id="as-cat" aria-label="Category"><option value="">All categories</option>${cats.map((c) => `<option value="${esc(c)}" ${ui.category === c ? 'selected' : ''}>${esc(categoryName(c))}</option>`).join('')}</select>
      <select id="as-stage" aria-label="Stage"><option value="">Any stage</option>${R.STAGES.map((s) => `<option value="${s.id}" ${ui.stage === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select>
      <select id="as-req" aria-label="Requirement"><option value="">Required and optional</option>${['required', 'optional', 'conditional'].map((r) => `<option ${ui.requirement === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
      <span class="seg"><button data-show="assets" class="${ui.show === 'assets' ? 'sel' : ''}">Identities</button><button data-show="sheets" class="${ui.show === 'sheets' ? 'sel' : ''}">Sheets</button></span>
      ${ui.q || ui.category || ui.stage || ui.requirement ? '<button id="as-clear" class="ghost">Clear filters</button>' : ''}
      <span class="seg">${['cards', 'table', 'groups'].map((l) => `<button data-layout="${l}" class="${ui.layout === l ? 'sel' : ''}">${{ cards: 'Cards', table: 'Table', groups: 'By category' }[l]}</button>`).join('')}</span>
    </div>`;
    let body;
    if (ui.show === 'sheets') {
      let list = R.searchAssignments(ix, ui.q).map((a) => data.byId.get(a.id));
      list = list.filter((s) => (!ui.category || s.assignment.category === ui.category) && (!ui.stage || s.stage === ui.stage) && (!ui.requirement || s.assignment.requirement === ui.requirement));
      body = resultList(list, (s) => assignmentRow(s), (s) => s.assignment.category, (rows) => `<div class="tbl" role="table"><div class="th" role="row"><span>Sheet</span><span>Subjects</span><span>Approach</span><span>Need</span><span>Stage</span></div>${rows.map((s) =>
        `<button class="tr" role="row" data-assignment="${esc(s.id)}"><span><b>${esc(s.id)}</b></span><span>${esc(s.assignment.subjects.slice(0, 3).join(', '))}${s.assignment.subjects.length > 3 ? '…' : ''}</span><span>${esc(s.assignment.approach)}</span><span>${esc(s.assignment.requirement)}</span><span>${stagePill(s.stage)}</span></button>`).join('')}</div>`);
    } else {
      let list = R.searchAssets(ix, ui.q);
      list = list.filter((a) => (!ui.category || a.category === ui.category) && (!ui.stage || assetStates(a.id).some((s) => s.stage === ui.stage))
        && (!ui.requirement || assetStates(a.id).some((s) => s.assignment.requirement === ui.requirement)));
      body = resultList(list, assetCard, (a) => a.category, (rows) => `<div class="tbl" role="table"><div class="th" role="row"><span>ID</span><span>Name</span><span>Kind</span><span>Sheets</span><span>Stage</span></div>${rows.map((a) => {
        const st = assetStage(a.id);
        return `<button class="tr" role="row" data-asset="${esc(a.id)}"><span><b>${esc(a.id)}</b></span><span>${esc(a.displayName ?? a.name)}</span><span>${esc(a.kind)}</span><span>${(ix.bySubject.get(a.id) ?? []).length}</span><span>${st ? stagePill(st) : '—'}</span></button>`;
      }).join('')}</div>`);
    }
    return controls + body;
  }
  function resultList(list, card, groupKey, table) {
    const count = `<p class="muted count" role="status">${list.length} ${ui.show === 'sheets' ? 'sheet assignment' : 'identit'}${ui.show === 'sheets' ? (list.length === 1 ? '' : 's') : (list.length === 1 ? 'y' : 'ies')}</p>`;
    if (!list.length) return count + `<p class="muted">Nothing matches${ui.category || ui.stage || ui.requirement ? ' with the current filters' : ''}. Try fewer words${ui.category || ui.stage || ui.requirement ? ' or clear the filters' : ''}.</p>`;
    const shown = list.slice(0, ui.limit);
    const more = list.length > shown.length ? `<div class="row"><button id="as-more">Show ${Math.min(PAGE, list.length - shown.length)} more of ${list.length - shown.length}</button></div>` : '';
    if (ui.layout === 'table') return count + table(shown) + more;
    if (ui.layout === 'groups') {
      const groups = new Map();
      for (const x of list) (groups.get(groupKey(x)) ?? groups.set(groupKey(x), []).get(groupKey(x))).push(x);
      return count + [...groups].map(([k, xs]) => `<details class="grp" ${groups.size <= 3 ? 'open' : ''}><summary><b>${esc(categoryName(k))}</b> <span class="muted">${xs.length}</span></summary><div class="${ui.show === 'sheets' ? 'alist' : 'agrid'}">${xs.map(card).join('')}</div></details>`).join('');
    }
    return count + `<div class="${ui.show === 'sheets' ? 'alist' : 'agrid'}">${shown.map(card).join('')}</div>` + more;
  }

  // ---------- collections ----------
  function collections() {
    const { ix, prod } = data;
    if (ui.collection) {
      const c = ix.collections.get(ui.collection);
      const overview = (ix.byCollection.get(c.id) ?? []).map((id) => data.byId.get(id));
      const focus = c.members.flatMap((m) => (ix.bySubject.get(m) ?? []).map((id) => data.byId.get(id)).filter((s) => s.assignment.approach !== 'group' && !s.assignment.collectionId));
      const done = focus.filter((s) => s.underlying === 'art-approved').length;
      return `<div class="crumbs"><button class="lnk" data-collection="">All collections</button> › ${esc(c.name)}</div>
        <h2>${esc(c.name)} <span class="muted">${esc(c.id)} · ${esc(c.planCode ?? '')}</span></h2>
        <p class="muted">${esc(categoryName(c.category))}${c.additionalCategories ? ' and ' + c.additionalCategories.map(categoryName).join(', ') : ''} · ${c.members.length} members${c.requirement ? ' · ' + esc(c.requirement) : ''}${c.note ? ' · ' + esc(c.note) : ''}</p>
        <h3 class="ph">Group sheets</h3><div class="alist">${overview.map((s) => assignmentRow(s, { showSubjects: false })).join('') || '<p class="muted">No group sheet assigned.</p>'}</div>
        <h3 class="ph">Focused sheets for members</h3><p class="muted">${focus.length} focused or system sheets; ${done} with recorded artwork approval.</p>
        <div class="alist">${focus.map((s) => assignmentRow(s)).join('') || '<p class="muted">Members are covered by the group sheet only.</p>'}</div>
        <h3 class="ph">Members</h3><div class="agrid">${c.members.map((m) => assetCard(ix.assets.get(m))).join('')}</div>`;
    }
    const list = prod.register.collections.filter((c) => !ui.q || `${c.id} ${c.name} ${c.planCode}`.toLowerCase().includes(ui.q.toLowerCase()));
    return `<div class="filters"><input type="search" id="as-cq" placeholder="Search collections" value="${esc(ui.q)}" aria-label="Search collections"></div>
      <div class="alist">${list.map((c) => {
        const sheets = (ix.byCollection.get(c.id) ?? []).map((id) => data.byId.get(id));
        const st = STAGE_ORDER.find((x) => sheets.some((s) => s.stage === x));
        return `<button class="arow" data-collection="${esc(c.id)}"><span class="t"><b>${esc(c.name)}</b> <span class="muted">${esc(c.planCode ?? '')} · ${esc(categoryName(c.category))} · ${c.members.length} members · ${sheets.length} group sheet${sheets.length === 1 ? '' : 's'}</span></span>${st ? stagePill(st) : '<span class="st">no group sheet</span>'}</button>`;
      }).join('')}</div>`;
  }

  // ---------- checks ----------
  function checks() {
    const v = data.prod.validation;
    const items = v.issues.filter((i) => !ui.level || i.level === ui.level);
    return `<p>${v.counts.error} error${v.counts.error === 1 ? '' : 's'}, ${v.counts.warning} warning${v.counts.warning === 1 ? '' : 's'}, ${v.counts.info} note${v.counts.info === 1 ? '' : 's'} across the register, plans, artwork, projects, holds and Foundry records.
      Nothing is corrected automatically: each finding says what to change and where.</p>
      <div class="seg">${['', 'error', 'warning', 'info'].map((l) => `<button data-level="${l}" class="${ui.level === l ? 'sel' : ''}">${l ? l[0].toUpperCase() + l.slice(1) + 's' : 'All'}</button>`).join('')}</div>
      <div class="issues">${items.map((i) => `<div class="iss iss-${i.level}"><b>${esc(i.level)}</b> <span class="muted">${esc(i.code)}</span> · ${data.ix.assets.has(i.subject) ? assetLink(i.subject) : data.byId.has(i.subject) ? `<button class="lnk" data-assignment="${esc(i.subject)}">${esc(i.subject)}</button>` : esc(i.subject)}
        <div>${esc(i.text)}</div><div class="muted">What to do: ${esc(i.action)}</div></div>`).join('') || '<p class="muted">No findings at this level.</p>'}</div>`;
  }

  // ---------- asset page ----------
  function assetPage(id, focusAssignment) {
    const { ix, prod, lib } = data;
    const a = ix.assets.get(id);
    if (!a) return `<p class="warn">${esc(id)} is not in the register.</p>`;
    remember(id);
    const parent = a.parentId ? ix.assets.get(a.parentId) : null;
    const kids = ix.children.get(id) ?? [];
    const cols = ix.memberOf.get(id) ?? [];
    const sts = assetStates(id);
    const refs = [...new Set([...(a.referencePaths ?? []), ...sts.flatMap((s) => [...s.references, ...s.output])])];
    const cov = prod.coverage[a.category];
    return `<div class="crumbs"><button class="lnk" data-back>‹ Back</button> · ${esc(categoryName(a.category))}${parent ? ` › ${assetLink(parent.id)}` : ''}</div>
      <header class="ahead"><span class="code big">${esc(a.id)}</span><div><h2>${esc(a.displayName ?? a.name)}</h2>
        <div class="muted">${a.displayName ? esc(a.name) + ' · ' : ''}${esc(categoryName(a.category))} · ${esc(a.kind)} · identity ${esc(a.identityStatus)}${a.artisticScope ? ' · art: ' + esc(a.artisticScope) : ''}</div></div></header>
      ${a.note ? `<p>${esc(a.note)}</p>` : ''}
      <div class="kv">
        ${parent ? `<div><span>Part of</span>${assetLink(parent.id)} ${esc(parent.name)}</div>` : ''}
        ${kids.length ? `<div><span>Includes</span>${kids.map((k) => `${assetLink(k)} ${esc(name(k))}`).join(', ')}</div>` : ''}
        ${cols.length ? `<div><span>Collections</span>${cols.map((c) => `<button class="lnk" data-collection="${esc(c)}">${esc(ix.collections.get(c).name)}</button>`).join(', ')}</div>` : ''}
        ${(a.relatedIds ?? []).length ? `<div><span>Related</span>${a.relatedIds.map((r) => `${assetLink(r)} ${esc(name(r))}`).join(', ')}</div>` : ''}
        ${a.specification ? `<div><span>Specification</span><a href="${href(a.specification)}" target="_blank" rel="noopener">${esc(a.specification)}</a></div>` : ''}
        ${a.planCode ? `<div><span>Plan files</span>${esc(a.planCode)}-${esc(a.purposePrefix ?? '')}purpose-rNN</div>` : ''}
        <div><span>Destination</span>${esc(R.DESTINATION_TEXT[R.destinationOf(a.category)])}</div>
      </div>
      <h3 class="ph">Sheet assignments</h3>
      ${sts.length ? sts.map((s) => assignmentBlock(s, s.id === (focusAssignment ?? (sts.find((x) => x.assignment.approach !== 'group') ?? sts[0]).id))).join('') : '<p class="muted">No sheet assignment names this identity directly. Coverage comes through its parent, its collection or its children.</p>'}
      ${cov ? `<h3 class="ph">Required coverage · ${esc(cov.category)}</h3><p>${esc(cov.panels)}</p><p class="muted">From concept-art/engine/coverage.json. Status there: ${esc(cov.status ?? 'not recorded')}.</p>` : ''}
      <h3 class="ph">Registered artwork</h3>
      ${refs.length ? `<div class="grid-mini">${refs.map((p) => { const t = thumbOf(p); return t ? `<button class="card" data-art="${esc(p)}"><img src="${esc(new URL(t.thumb, ctx.STUDIO).href)}" alt="" loading="lazy" width="160"><span>${esc(t.code ?? '')} ${esc(t.title)}</span></button>` : `<span class="muted">${esc(p)}</span>`; }).join('')}</div>
        <p class="muted">Registered references and outputs. Being registered is not artistic approval; approval lives in the plan's review record or the inventory.</p>` : '<p class="muted">No artwork registered for this identity.</p>'}`;
  }

  function assignmentBlock(s, open) {
    const a = s.assignment;
    const lib = data.lib;
    const plans = s.plans.map((p) => `<li><button class="lnk" data-open-plan="${esc(p.id)}">${esc(p.id)}</button> · <b>${esc(p.status)}</b>${p.statusDate ? ` <span class="muted">(${esc(p.statusDate)})</span>` : ''}${p.review ? `<br><span class="muted">Review record: agent ${esc(p.review.agent ?? 'not recorded')}, founder ${esc(p.review.founder ?? 'not recorded')}</span>` : ''}</li>`).join('');
    const projects = s.projects.map((p) => `<li><button class="lnk" data-repo-project="${esc(p.path)}">${esc(p.title)}</button> <span class="muted">${esc(p.template)} · readiness ${esc(p.readiness?.state ?? 'not computed')}${p.readiness ? ` (${p.readiness.counts.approved} approved, ${p.readiness.counts.draft} draft, ${p.readiness.counts.missing} missing panels)` : ''} · repository</span></li>`).join('');
    const drafts = s.drafts.map((d) => `<li><button class="lnk" data-draft="${esc(d.id)}">${esc(d.title)}</button> <span class="muted">this device · saved ${esc(new Date(d.updatedAt).toLocaleString())}</span></li>`).join('');
    const foundry = s.foundry.map((f) => `<li>${esc(f.path)} · ${Object.entries(f.gates).map(([g, v]) => `${esc(g)} ${esc(v)}`).join(', ')}</li>`).join('');
    const approved = s.plan && /^(approved|plan-approved)$/.test(s.plan.status);
    const layout = ctx.layoutFor(a);
    return `<details class="ablock" ${open || ui.prompt?.id === s.id ? 'open' : ''} id="asg-${esc(s.id)}">
      <summary><span class="t"><b>${esc(s.id)}</b> <span class="muted">${esc(a.approach)} · ${esc(a.requirement)}</span></span>${stagePill(s.stage)}</summary>
      <div class="next ${s.next.who}"><span class="muted">${s.next.who === 'founder' ? 'Next step, yours' : 'Next step, an agent\'s'}</span><div>${esc(s.next.text)}</div></div>
      ${s.hold ? `<p class="holdnote">${esc(s.hold.summary)} <a href="${href(s.hold.source.path)}" target="_blank" rel="noopener">Source</a>${helpTip('holds')}</p>` : ''}
      <div class="kv">
        <div><span>Register status</span>${esc(a.status)} <span class="muted">(planning pointer, not approval)</span></div>
        ${a.subjects.length > 1 ? `<div><span>Subjects</span>${a.subjects.map((x) => `${assetLink(x)} ${esc(name(x))}`).join(', ')}</div>` : ''}
        ${a.collectionId ? `<div><span>Collection</span><button class="lnk" data-collection="${esc(a.collectionId)}">${esc(data.ix.collections.get(a.collectionId)?.name ?? a.collectionId)}</button></div>` : ''}
        ${a.note ? `<div><span>Note</span>${esc(a.note)}</div>` : ''}
        ${s.blockedBy.length ? `<div><span>Waits for</span>${s.blockedBy.map((b) => `<button class="lnk" data-assignment="${esc(b)}">${esc(b)}</button>`).join(', ')}${helpTip('prerequisites')}</div>` : ''}
        <div><span>Template</span>${layout ? `${esc(layout.title)} <span class="muted">(${esc(layout.reason)})</span>` : '<span class="warn">no Studio layout family for this category yet</span>'}</div>
      </div>
      <h4>Plans and approvals</h4>${plans ? `<ul>${plans}</ul>` : '<p class="muted">No plan saved in the Concept Engine.</p>'}
      <h4>Studio sheets</h4>${projects || drafts ? `<ul>${projects}${drafts}</ul>` : '<p class="muted">No Studio sheet in the repository or on this device.</p>'}
      <h4>Asset Foundry</h4>${foundry ? `<ul>${foundry}</ul>` : `<p class="muted">${s.destination === '3d' ? 'No Foundry record yet. One is seeded, pending, in the production package at handoff.' : 'Not a mesh asset: ' + esc(R.DESTINATION_TEXT[s.destination]) + '.'}</p>`}
      <div class="row">
        <button data-plan-prompt="${esc(s.id)}" ${s.hold ? 'title="Held: shows the hold instead"' : ''}>Start concept plan</button>
        ${approved && !s.hold && layout ? `<button data-new-for-plan="${esc(s.plan.id)}">New Studio sheet from ${esc(s.plan.id)}</button>` : ''}
        ${!approved && !s.hold && !s.blockedBy.length && layout ? `<button class="ghost" data-new-for-assignment="${esc(s.id)}" title="Layout exploration only: briefs stay gated until an approved plan is linked">Blank sheet for this assignment</button>` : ''}${helpTip('start-concept-plan')}
      </div>
      ${ui.prompt?.id === s.id ? promptBox(ui.prompt) : ''}
    </details>`;
  }
  function promptBox(p) {
    return `<div class="prompt">${p.allowed ? `<p class="muted">An agent-ready planning assignment. Copy it into the agent's chat. It is not a plan: the plan exists only once the agent saves it to main and you approve that exact revision.</p>` : '<p class="warn">Held. The Studio prepares no planning assignment for held work; this is the reminder instead.</p>'}
      <pre>${esc(p.text)}</pre><div class="row"><button class="primary" data-copy-prompt>Copy</button>${p.allowed ? `<button data-save-prompt>Save as ${esc(p.file)}-assignment.md</button>` : ''}</div></div>`;
  }

  // ---------- frame ----------
  function render() {
    const root = $('assets-root');
    if (!data) { root.innerHTML = '<p class="muted">Loading the register…</p>'; return; }
    const tabs = [['overview', 'Overview'], ['browse', 'Browse'], ['collections', 'Collections'], ['checks', `Checks${data.prod.validation.counts.error ? ' ⚠' : ''}`]];
    const nav = `<nav class="atabs" aria-label="Assets sections">${tabs.map(([k, l]) => `<button data-atab="${k}" class="${ui.tab === k && !ui.asset ? 'sel' : ''}" aria-current="${ui.tab === k && !ui.asset ? 'page' : 'false'}">${l}</button>`).join('')}</nav>`;
    const body = ui.asset ? assetPage(ui.asset.id, ui.asset.assignment) : { overview, browse, collections, checks }[ui.tab]();
    root.innerHTML = nav + `<div class="abody">${body}</div>`;
    if (ui.asset?.assignment) requestAnimationFrame(() => document.getElementById('asg-' + ui.asset.assignment)?.scrollIntoView({ block: 'start' }));
  }

  function openAsset(id, assignment = null, { push = true } = {}) {
    ui.asset = { id, assignment }; ui.prompt = null;
    if (push) history.pushState({ asset: id, assignment }, '', `#asset=${encodeURIComponent(id)}${assignment ? '&sheet=' + encodeURIComponent(assignment) : ''}`);
    render(); $('assets-root').scrollTop = 0; document.querySelector('#view-assets .page')?.scrollTo(0, 0);
  }
  function openAssignment(id) { const s = data.byId.get(id); if (s) openAsset(s.assignment.subjects[0], id); }

  function bind() {
    const root = $('assets-root');
    root.addEventListener('click', async (e) => {
      const t = e.target.closest('button,a');
      if (!t || !data) return;
      try {
        if (t.dataset.atab) { ui.tab = t.dataset.atab; ui.asset = null; ui.collection = null; ui.q = ''; ui.limit = PAGE; history.replaceState(null, '', location.pathname + location.search); render(); }
        else if (t.dataset.asset) openAsset(t.dataset.asset);
        else if (t.dataset.assignment) openAssignment(t.dataset.assignment);
        else if (t.dataset.collection !== undefined) { ui.asset = null; ui.tab = 'collections'; ui.collection = t.dataset.collection || null; render(); }
        else if (t.dataset.stageFilter) { Object.assign(ui, { tab: 'browse', show: 'sheets', stage: t.dataset.stageFilter, category: '', requirement: '', q: '', asset: null, limit: PAGE }); render(); }
        else if (t.dataset.catFilter) { Object.assign(ui, { tab: 'browse', show: 'sheets', category: t.dataset.catFilter, stage: '', requirement: '', q: '', asset: null, limit: PAGE }); render(); }
        else if (t.dataset.show) { ui.show = t.dataset.show; ui.limit = PAGE; render(); }
        else if (t.dataset.layout) { ui.layout = t.dataset.layout; render(); }
        else if (t.dataset.level !== undefined) { ui.level = t.dataset.level; render(); }
        else if (t.id === 'as-clear') { Object.assign(ui, { q: '', category: '', stage: '', requirement: '', limit: PAGE }); render(); }
        else if (t.id === 'as-more') { ui.limit += PAGE; render(); }
        else if (t.dataset.back !== undefined) { if (history.state?.asset) history.back(); else { ui.asset = null; render(); } }
        else if (t.dataset.planPrompt) {
          const st = data.byId.get(t.dataset.planPrompt);
          ui.prompt = { id: st.id, ...R.planningAssignment(data.prod, data.ix, st) };
          render(); document.querySelector('.prompt')?.scrollIntoView({ block: 'nearest' });
        }
        else if (t.dataset.copyPrompt !== undefined) await ctx.copyText(ui.prompt.text, 'Planning assignment');
        else if (t.dataset.savePrompt !== undefined) ctx.deliver(`${ui.prompt.file}-assignment.md`, new Blob([ui.prompt.text], { type: 'text/markdown' }));
        else if (t.dataset.draft) await ctx.openDraft(t.dataset.draft);
        else if (t.dataset.repoProject) await ctx.openRepoProject(t.dataset.repoProject);
        else if (t.dataset.openPlan) ctx.openPlan(t.dataset.openPlan);
        else if (t.dataset.art) ctx.openArtwork(t.dataset.art);
        else if (t.dataset.newForPlan) await ctx.newSheetForPlan(t.dataset.newForPlan);
        else if (t.dataset.newForAssignment) await ctx.newSheetForAssignment(t.dataset.newForAssignment);
      } catch (err) { ctx.toast(err.message); }
    });
    let qTimer;
    root.addEventListener('input', (e) => {
      if (e.target.id === 'as-q' || e.target.id === 'as-cq') {
        ui.q = e.target.value; ui.limit = PAGE;
        clearTimeout(qTimer);
        qTimer = setTimeout(() => { const pos = e.target.selectionStart; render(); const el = $(e.target.id); el.focus(); el.setSelectionRange(pos, pos); }, 120);
      }
    });
    root.addEventListener('change', (e) => {
      const k = { 'as-cat': 'category', 'as-stage': 'stage', 'as-req': 'requirement' }[e.target.id];
      if (k) { ui[k] = e.target.value; ui.limit = PAGE; render(); }
    });
    window.addEventListener('popstate', (e) => {
      if (ctx.currentView() !== 'assets') return;
      if (e.state?.asset) openAsset(e.state.asset, e.state.assignment, { push: false });
      else { ui.asset = null; render(); }
    });
  }

  async function show() {
    if (!data) render();
    await load();
    const m = /#asset=([^&]+)(?:&sheet=(.+))?/.exec(location.hash);
    if (m && !ui.asset) ui.asset = { id: decodeURIComponent(m[1]), assignment: m[2] ? decodeURIComponent(m[2]) : null };
    render();
  }

  bind();
  return { show, render, openAsset, openAssignment, get data() { return data; }, ui };
}
