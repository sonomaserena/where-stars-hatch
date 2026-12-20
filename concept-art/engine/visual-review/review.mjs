import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const dimensions = ['folkcraft', 'atlas', 'material', 'continuity', 'structure', 'panels', 'artifacts', 'atmosphere', 'handoff'];
const sha = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const pin = x => typeof x === 'string' && /^[a-f0-9]{40}$/.test(x);
const notes = x => typeof x === 'string' && !!x.trim();
export const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex');

export function reviewGate(record) {
  const errors = [];
  const add = (test, reason) => { if (!test) errors.push(reason); };
  const { kind, scope, plan, producer, references, attempts, independent } = record;
  add(['production', 'calibration'].includes(kind) && notes(scope), 'Missing scope or invalid kind');
  if (kind === 'production') {
    add(notes(plan?.assignment) && notes(plan?.path) && pin(plan?.commit) && plan?.status === 'approved', 'Need exact approved plan');
    add(Array.isArray(plan?.requiredPanels) && plan.requiredPanels.length > 0 &&
      plan.requiredPanels.every(notes) && new Set(plan.requiredPanels).size === plan.requiredPanels.length, 'Record required panels from the plan');
  }
  add(notes(producer), 'Missing producer');
  add(Array.isArray(references) && references.length > 0 && references.every(r =>
    pin(r.commit) && notes(r.path) && notes(r.role) && sha(r.sha256) && r.viewed === true), 'References must be pinned and visually opened');
  add(Array.isArray(attempts) && attempts.length >= 1 && attempts.length <= 3, 'Budget: one generation and at most two corrections');
  const seen = new Set();
  for (const [i, a] of (Array.isArray(attempts) ? attempts : []).entries()) {
    const previous = attempts[i-1];
    add(sha(a.sha256) && !seen.has(a.sha256) && a.viewed === true, 'Each distinct output must be visually opened');
    seen.add(a.sha256);
    add(notes(a.observation) && ['pass', 'revise', 'hold'].includes(a.verdict), 'Attempt lacks visual finding or verdict');
    if (previous) add(previous.verdict === 'revise' && a.parent === previous.sha256 &&
      notes(a.change) && notes(a.preserve) && notes(a.likelyCause), 'Correction needs a revisable parent, diagnosis and preservation targets');
    if (a.verdict === 'revise') add(notes(a.defect) && notes(a.likelyCause), 'Revision requires a located defect and likely cause');
  }
  const last = attempts?.at(-1);
  add(last?.verdict === 'pass', 'Candidate has not passed visual review');
  for (const d of dimensions) {
    const check = record.rubric?.[d];
    add(!!check && notes(check.note) && ['pass', 'not-applicable'].includes(check.result) &&
      (check.result !== 'not-applicable' || !['folkcraft','continuity','artifacts','atmosphere','handoff'].includes(d)) &&
      !(kind === 'production' && d === 'panels' && check.result !== 'pass'), 'Rubric unresolved: ' + d);
  }
  if (kind === 'production') {
    const outcomes = record.panelEvidence;
    add(Array.isArray(plan?.requiredPanels) && !!outcomes && plan.requiredPanels.every(p =>
      outcomes[p]?.result === 'pass' && notes(outcomes[p]?.note)), 'One or more required panels lack a visual pass');
  }
  add(notes(independent?.reviewer) && independent?.reviewer.toLowerCase() !== producer?.toLowerCase() &&
    independent?.viewed === true && independent?.sha256 === last?.sha256 &&
    independent?.verdict === 'pass' && notes(independent?.observation), 'Need separate visual review of exact candidate');
  if ('founderAccepted' in record || 'productionReady' in record) errors.push('Use existing founder and Foundry gates');
  return { status: errors.length ? 'hold' : kind === 'calibration' ? 'calibration-pass' : 'ready-for-founder-review', errors };
}

export function searchReferences(anchors, register, query = '') {
  const byId = new Map(register.assets.map(a => [a.id,a.name]));
  const accepted = register.sheetAssignments.filter(a => a.status === 'art-approved' && a.referencePaths?.length)
    .map(a => ({ id: a.id, title: (a.subjects ?? []).map(s => byId.get(s) ?? s).join(', ') || a.id,
      authority: 'founder-accepted-art', tags:[a.category,a.purpose,...(a.subjects ?? [])],
      sources:a.referencePaths, plans:a.planPaths ?? [] }));
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return [...anchors,...accepted].filter(row => words.every(w => JSON.stringify(row).toLowerCase().includes(w)));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const get = file => JSON.parse(readFileSync(file,'utf8'));
  const here = n => fileURLToPath(new URL(n,import.meta.url));
  const [, , command, ...args] = process.argv;
  if (command === 'find') {
    console.log(JSON.stringify(searchReferences(get(here('references.json')),get(here('../../../design/asset-register.json')),args.join(' ')),null,2));
  } else if (command === 'check') {
    const record=get(args[0]), outcome=reviewGate(record);
    if (args[1] && digest(args[1]) !== record.attempts?.at(-1)?.sha256) {
      outcome.status='hold'; outcome.errors.push('Candidate bytes do not match receipt');
    }
    console.log(JSON.stringify(outcome,null,2));
    process.exitCode = Number(outcome.errors.length > 0);
  } else {
    console.error('Usage: node review.mjs find [words] | check receipt.json [candidate.png]');
    process.exitCode=2;
  }
}
