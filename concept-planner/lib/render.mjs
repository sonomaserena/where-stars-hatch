// The two documents people and agents read: the portable request (everything an authoring agent needs, as one
// Markdown file) and the review packet (exact saved revisions, proposed choices, coverage, validation and open
// items for one consolidated founder decision). Text only; neither runs anything.
import { section } from './check.mjs';
import { DISPOSITIONS } from '../../concept-art/studio/src/planner-core.js';
import { readText, exists } from './evidence.mjs';
import { modeOf } from '../../concept-art/studio/src/panel-guide.js';

const REPO_URL = 'https://github.com/sonomaserena/where-stars-hatch';
const fence = (lang, text) => '```' + lang + '\n' + text.trim() + '\n```';
const list = (xs) => xs.map((x) => `- ${x}`).join('\n');

export { LENSES, renderRequest } from '../../concept-art/studio/src/planner-core.js';

// The review packet: everything the founder needs for one decision about the exact saved revisions in a batch.
export function renderPacket(b) {
  const out = [];
  const ready = b.assignments.filter((a) => a.state === 'on-main' && !a.open?.some((o) => o.blocking));
  const held = b.assignments.filter((a) => !ready.includes(a));
  out.push(`# Review packet ${b.id}`, '');
  out.push(`Batch source commit \`${b.source.commit}\`. ${ready.length} of ${b.assignments.length} assignment(s) are saved, verified on main and free of blocking open items. Batch completion is not approval: each plan becomes approved only when the founder approves that exact revision and the approval is recorded in the plan file.`, '');
  if (ready.length) {
    out.push('## Decision requested', '');
    out.push(`Approve, exclude or correct each revision below. One reply can cover them all, for example: "Approve ${ready.map((a) => a.target).join(', ')}" — or name exclusions and targeted corrections. A material change makes a new revision that is saved and presented again. Approving a plan approves its guide. It does not authorize generation, spending or artwork acceptance.`, '');
  }
  for (const a of b.assignments) {
    out.push(`## ${a.target}`, '');
    out.push(`State: **${a.state}**. Assignment ${a.id} (${a.category}, ${a.family}); disposition ${DISPOSITIONS[a.disposition].label.toLowerCase()}.`, '');
    if (a.verifiedOn) out.push(list(a.deliverables.map((k) => `[${a.paths[k]}](${REPO_URL}/blob/${a.verifiedOn.commit}/${a.paths[k]}) — SHA-256 \`${a.artifacts[k]}\``)), '', `Verified byte for byte on ${a.verifiedOn.ref} at \`${a.verifiedOn.commit}\`.`, '');
    else out.push(`Not verified on main. Next: ${a.next}`, '');
    if (a.proposals) out.push('### Proposed creative choices', '', a.proposals, '');
    const guide = exists(a.paths.guide) ? (() => { try { return JSON.parse(readText(a.paths.guide)); } catch { return null; } })() : null;
    if (guide) {
      const modes = {};
      for (const p of Object.values(guide.panels ?? {})) modes[modeOf(p)] = (modes[modeOf(p)] ?? 0) + 1;
      const groups = Object.keys(guide.groups ?? {}).length;
      out.push('### Panel coverage', '', `${Object.keys(guide.panels ?? {}).length} picture panels: ${Object.entries(modes).map(([m, n]) => `${n} ${m}`).join(', ')}${groups ? `; ${groups} shared picture group(s)` : ''}. References: ${(guide.references ?? []).map((r) => `\`${r.path}\` (${r.role}${r.required ? ', required' : ''})`).join('; ') || 'none'}.`, '');
    }
    if (a.validation) {
      out.push('### Validation', '', a.validation.errors.length ? list(a.validation.errors) : `Passed the plan gate, the Concept Engine compiler and the Studio guide checker against ${a.family} (${a.validation.at.slice(0, 10)}).`, '');
      if (a.validation.warnings.length) out.push('Warnings:', '', list(a.validation.warnings), '');
    }
    const open = a.open ?? [];
    const planOpen = a.paths.plan && exists(a.paths.plan) ? section(readText(a.paths.plan), 'Open items') : null;
    if (open.length || planOpen) {
      out.push('### Open items', '');
      if (open.length) out.push(list(open.map((o) => `${o.blocking ? '**Blocking.** ' : ''}${o.text}`)), '');
      else if (planOpen) out.push(planOpen, '');
    }
    if (a.blockers?.length) out.push('### Blockers', '', list(a.blockers.map((x) => x.text)), '');
    if (a.resolvedBlockers?.length) {
      out.push('### Reported blockers, resolved', '', list(a.resolvedBlockers.map((x) => `${x.text} (reported in ${x.source})`)), '');
      for (const r of [...new Set(a.resolvedBlockers.map((x) => x.resolution).filter(Boolean))]) out.push(`Resolution: ${r}`, '');
    }
    if (a.reviewNotes?.length) out.push('### Review notes', '', list(a.reviewNotes.map((n) => `${n.text} (${n.by}, ${n.at.slice(0, 10)})`)), '');
  }
  if (held.length) out.push('## Not in this decision', '', list(held.map((a) => `${a.target}: ${a.state}. ${a.next}`)), '');
  return out.join('\n') + '\n';
}

export function renderReconciliation(rec, { limit = null } = {}) {
  const s = rec.summary;
  const out = [];
  out.push(`# Concept planning reconciliation`, '');
  out.push(`Derived by \`node concept-planner/cli.mjs reconcile\` at \`${s.commit}\` from the Master Asset Register (v${s.register.version}, SHA-256 \`${s.register.sha256.slice(0, 16)}…\`), the Concept Engine plans and guides, registered artwork, holds and dependencies as the Studio builds them, the D-045 coverage audit (${s.sources.audit?.audit.sourceRevision.slice(0, 7) ?? 'unavailable'}) with its D-046 overlay, and the active-work pointers. Every figure is a count of records; none is an estimate. Register status is a planning pointer, not approval.`, '');
  out.push('| Measure | Count |', '| --- | ---: |');
  out.push(`| Identities / collections | ${s.register.identities} / ${s.register.collections} |`);
  out.push(`| Sheet assignments (required / conditional / optional) | ${s.register.assignments} (${s.register.requirement.required ?? 0} / ${s.register.requirement.conditional ?? 0} / ${s.register.requirement.optional ?? 0}) |`);
  out.push(`| Saved plans (approved) / with a guide | ${s.plans.saved} (${s.plans.approved}) / ${s.plans.validGuides} |`);
  out.push(`| Required assignments without a plan, excluding preserved scope | ${s.requiredWithoutPlan} |`);
  out.push(`| Eligible for planning now (new plans / missing guides) | ${s.eligible.total} (${s.eligible.newPlan} / ${s.eligible.addGuide}) |`, '');
  out.push('| Disposition | All | Required | Who acts |', '| --- | ---: | ---: | --- |');
  for (const [d, n] of Object.entries(s.dispositions)) out.push(`| ${DISPOSITIONS[d].label} | ${n} | ${s.requiredDispositions[d]} | ${DISPOSITIONS[d].who} |`);
  out.push('', `Blockers (an assignment can carry several): ${Object.entries(s.blockers).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}. Active-work pointers: ${s.sources.active.map((a) => `${a.id} (${a.codes.join(', ')}; ${a.verified ? 'verified against its source' : 'NEEDS VERIFICATION'})`).join('; ') || 'none'}.`, '');
  const groups = ['preserve-accepted', 'active-writer', 'artwork-correction', 'resume-plan', 'add-guide', 'verify-reference', 'await-dependency', 'deferred'];
  for (const d of groups) {
    const rows = rec.rows.filter((r) => r.disposition === d);
    if (!rows.length) continue;
    out.push(`## ${DISPOSITIONS[d].label} (${rows.length})`, '');
    out.push('| Assignment | Next action | Evidence |', '| --- | --- | --- |');
    for (const r of rows) out.push(`| ${r.id} | ${r.next.text.replace(/\|/g, '\\|')} | ${[...new Set([...r.blockers.map((b) => b.source), ...r.evidence.map((e) => e.source)].filter(Boolean))].map((p) => `\`${p}\``).join(', ')} |`);
    out.push('');
  }
  const eligible = rec.rows.filter((r) => r.eligible).sort((a, b) => (a.priority.batch ?? 99) - (b.priority.batch ?? 99) || a.priority.order - b.priority.order);
  out.push(`## Eligible for planning (${eligible.length}), in priority order`, '');
  out.push('Priority is the D-045 backlog batch, then register order. Eligible means no usable plan, no protected scope, no unverified reference, no unmet dependency and no other writer.', '');
  out.push('| Batch | Assignment | Category | Approach | Target |', '| ---: | --- | --- | --- | --- |');
  for (const r of (limit ? eligible.slice(0, limit) : eligible)) out.push(`| ${r.priority.batch ?? '—'} | ${r.id} | ${r.category} | ${r.approach} | ${r.target} |`);
  if (limit && eligible.length > limit) out.push(`| | … ${eligible.length - limit} more (\`reconcile --list eligible\`) | | | |`);
  out.push('');
  return out.join('\n') + '\n';
}
