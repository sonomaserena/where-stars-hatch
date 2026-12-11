// Findings → one verdict and a plain report. The verdict separates three questions that are easy to blur:
// is the composition complete, did the Studio's own checks pass in a real browser, and what does the Studio's
// readiness review say (which always waits for the founder's panel reviews on an agent-made sheet).

const MB = (n) => `${(n / 1048576).toFixed(1)} MB`;

export function verdict(findings, inspection) {
  const missingRequired = (findings.missing ?? []).filter((m) => m.required).length;
  const blocking = (findings.warnings ?? []).filter((w) => ['clipped', 'hidden-required', 'protected', 'intake-refused'].includes(w.code)).length;
  const composition = missingRequired ? 'incomplete' : blocking ? 'needs-attention' : 'complete';
  let visual = 'pending';
  const issues = [];
  if (inspection) {
    const overflow = inspection.pages.flatMap((p) => p.overflow);
    const unverified = Object.entries(inspection.sourceStatus).filter(([, s]) => s !== 'verified');
    if (overflow.length) issues.push(`${overflow.length} text box${overflow.length > 1 ? 'es overflow' : ' overflows'}`);
    if (unverified.length) issues.push(`${unverified.length} source${unverified.length > 1 ? 's' : ''} not verified`);
    if (inspection.errors.length) issues.push(`${inspection.errors.length} project error${inspection.errors.length > 1 ? 's' : ''}`);
    if (!inspection.roundTrip.slots || !inspection.roundTrip.sources || inspection.roundTrip.parked.length) issues.push('the Studio did not reopen the file unchanged');
    if (inspection.browserErrors.length) issues.push(`${inspection.browserErrors.length} browser error${inspection.browserErrors.length > 1 ? 's' : ''}`);
    for (const d of inspection.devices ?? []) if (!d.opened || !d.sourcesVerified || !d.roundTrip || d.projectErrors?.length) issues.push(`did not open cleanly on ${d.device} emulation`);
    visual = issues.length ? 'issues' : 'passed';
  }
  return { composition, visual, issues, readiness: inspection?.readiness?.state ?? findings.readiness?.state ?? null, missingRequired };
}

export function reportMarkdown({ project, template, subject, findings, inspection, verdict: v, files, intakeAnalysis }) {
  const L = [];
  const plan = subject.plan;
  L.push(`# ${project.asset?.code ?? ''} — ${project.asset?.title ?? project.id} · agent composition report`, '');
  L.push(`- **Deliverable:** \`${files.project}\` (${MB(files.projectBytes)}), project id \`${project.id}\`, revision ${project.revision}.`);
  L.push(`- **Sheet:** ${template.title} (\`${template.id}@${template.revision}\`), ${template.pages?.length ?? 1} page${(template.pages?.length ?? 1) > 1 ? 's' : ''}.`);
  L.push(`- **Plan:** ${plan ? `${plan.id}, ${plan.status}${plan.statusDate ? ' ' + plan.statusDate : ''}` : 'none linked'}. Register assignment ${subject.assignment ?? 'unresolved'}.`);
  L.push(`- **Made by:** ${project.agent.actor} with studio-agent ${project.agent.toolVersion}, ${project.agent.composedAt}, at repository commit \`${project.agent.repository.commit?.slice(0, 12) ?? 'unknown'}\`${project.agent.repository.canonicalSourcesClean === false ? ' (with uncommitted changes to canonical sources)' : ''}.`);
  L.push('');
  L.push(`**Composition: ${v.composition}.** **Browser check: ${v.visual}${v.issues.length ? ` (${v.issues.join('; ')})` : ''}.** Studio readiness: ${v.readiness ?? 'not run'}${v.readiness === 'in-review' ? ', which is expected: every panel waits for the founder\'s review' : ''}.`, '');
  L.push('Nothing here approves, accepts or validates art. Plan approval, panel reviews and Asset Foundry checks stay where they are.', '');

  L.push('## For the founder', '');
  L.push(`1. In the Studio: **Projects → Open a project file**, then choose \`${files.project.split('/').pop()}\`.`);
  L.push('2. Review each page. Change anything by hand as usual; the agent kept nothing locked.');
  if (v.missingRequired) L.push(`3. ${v.missingRequired} required panel${v.missingRequired > 1 ? 's have' : ' has'} no artwork yet. The list below says exactly what each needs.`);
  L.push('');

  const missing = findings.missing ?? [];
  if (missing.length) {
    L.push('## Artwork still needed', '');
    L.push('| Page | Section | Panel | Shape | Supply at least | What belongs there |', '| --- | --- | --- | --- | --- | --- |');
    for (const m of missing) L.push(`| ${m.pageTitle ?? m.page ?? ''} | ${m.section} | ${m.label}${m.required ? '' : ' (optional)'} | ${m.shape} | ${m.minPixels.width} × ${m.minPixels.height} px | ${m.expect ?? 'see the plan'} |`);
    L.push('');
  }

  if (inspection) {
    L.push('## What the Studio saw', '');
    L.push(`Opened through Projects → Open a project file in ${inspection.device}.`);
    const n = Object.keys(inspection.sourceStatus).length, ok = Object.values(inspection.sourceStatus).filter((s) => s === 'verified').length;
    L.push(`- Sources: ${ok} of ${n} verified by checksum.`);
    L.push(`- Project check: ${inspection.errors.length ? inspection.errors.join('; ') : 'matches its template'}.`);
    L.push(`- Reopened unchanged: ${inspection.roundTrip.slots && inspection.roundTrip.sources && !inspection.roundTrip.parked.length ? 'yes' : 'no'}.`);
    for (const d of inspection.devices ?? []) L.push(`- ${d.device} emulation: ${d.opened ? (d.sourcesVerified && d.roundTrip && !d.projectErrors?.length ? 'opened cleanly' : 'opened with problems') : 'did not open: ' + d.error}.`);
    for (const p of inspection.pages) {
      L.push(`- Page ${p.page ?? 'sheet'} (${p.title}): ${p.overflow.length ? `${p.overflow.length} text overflow${p.overflow.length > 1 ? 's' : ''}` : 'all text inside its boxes'}.`);
      for (const o of p.overflow) L.push(`  - \`${o.slot}\` “${o.text.slice(0, 60)}” runs past its box by ${Object.entries(o.by).map(([k, x]) => `${x} units ${k}`).join(', ')} (box ${o.box.w} × ${o.box.h}).`);
    }
    if (inspection.browserErrors.length) L.push(`- Browser errors: ${inspection.browserErrors.join('; ')}`);
    if (inspection.files?.previews?.length) L.push(`- Previews: ${inspection.files.previews.map((f) => `\`${f}\``).join(', ')}.`);
    if (inspection.files?.exports?.length) L.push(`- Exports (made by the Studio's own export code): ${inspection.files.exports.map((f) => `\`${f}\``).join(', ')}.`);
    L.push('');
    const r = inspection.readiness;
    if (r) {
      L.push('### Readiness review (the Studio\'s Handoff check)', '');
      for (const b of r.blockers) L.push(`- Blocker: ${b.text}`);
      for (const w of r.warnings) L.push(`- Note: ${w.text}`);
      L.push('');
    }
  } else {
    L.push('## Browser check pending', '', 'No browser was available, so text fit, decoding and exports were not measured. The file is valid against its template; open it in the Studio and look before relying on it.', '');
  }

  const w = findings.warnings ?? [], notes = findings.notes ?? [];
  if (w.length || notes.length) {
    L.push('## Composition notes', '');
    for (const x of w) L.push(`- ⚠ ${x.text}`);
    for (const x of notes) L.push(`- ${x.text}`);
    L.push('');
  }
  if (intakeAnalysis) {
    const blank = Object.entries(intakeAnalysis.analysis).filter(([, a]) => a.decoded && a.blank);
    const edge = Object.entries(intakeAnalysis.analysis).filter(([, a]) => a.decoded && a.touchesEdge && Object.values(a.touchesEdge).some(Boolean));
    const bad = Object.entries(intakeAnalysis.analysis).filter(([, a]) => !a.decoded);
    if (blank.length || bad.length || edge.length) {
      L.push('## Intake', '');
      const name = (sha) => intakeAnalysis.numbering.find((x) => x.sha256 === sha)?.file ?? sha.slice(0, 12);
      for (const [sha] of bad) L.push(`- ${name(sha)} could not be decoded.`);
      for (const [sha] of blank) L.push(`- ${name(sha)} looks blank against its border colour.`);
      for (const [sha, a] of edge) L.push(`- ${name(sha)}: the subject touches the ${Object.entries(a.touchesEdge).filter(([, v]) => v).map(([k]) => k).join(' and ')} edge, so it may be cut off in the original.`);
      L.push('');
    }
  }
  return L.join('\n');
}
