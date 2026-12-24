// After the founder approves a finished sheet and its plan records it: list the exact pictures she approved, so the
// Studio counts her approval on every panel (D-110).
//   node concept-art/studio/tools/record-approval.mjs PROJECT.wsh-studio.json
// Use the very project she was shown. Refuses unless the plan's review record says she approved and names that project.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pictureKey } from '../src/approvals.js';

const root = new URL('../../../', import.meta.url), file = new URL('../approvals.json', import.meta.url);
export const NOTE = 'The founder\'s approvals of finished sheets, panel by panel (D-110). Written by tools/record-approval.mjs from the project she was shown. Do not edit by hand.';
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// { project, date } from a plan's "Generation and review record", or null when it records no approved shared project.
export function approvalInPlan(markdown) {
  const project = /shared Projects as `([^`]+)`/.exec(markdown)?.[1];
  const m = /Founder artistic verdict:\s*approved, (\w+) (\d{1,2}), (\d{4})/i.exec(markdown);
  const month = m ? MONTHS.indexOf(m[1].toLowerCase()) + 1 : 0;
  return project && month ? { project, date: `${m[3]}-${String(month).padStart(2, '0')}-${m[2].padStart(2, '0')}` } : null;
}

export function approvalEntry(project, planPath, markdown) {
  const rec = approvalInPlan(markdown);
  if (!rec) throw Error(`${planPath} does not record a dated founder approval that names a shared project.`);
  if (rec.project !== project.id) throw Error(`She approved ${rec.project}, not ${project.id}.`);
  const panels = Object.fromEntries(Object.keys(project.slots).sort().map((id) => [id, pictureKey(project, id)]).filter(([, key]) => key));
  if (!Object.keys(panels).length) throw Error(`${project.id} holds no pictures.`);
  return { assignment: project.production.identity.assignment, project: project.id, plan: planPath, date: rec.date, panels };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  try {
    if (process.argv.length < 3) throw Error('Name the project file the founder approved.');
    const record = existsSync(file) ? JSON.parse(readFileSync(file)) : { format: 'wsh-studio-approvals', note: NOTE, sheets: [] };
    for (const arg of process.argv.slice(2)) {
      const project = JSON.parse(readFileSync(arg)), plan = project.asset.plan;
      const entry = approvalEntry(project, plan, readFileSync(new URL(plan, root), 'utf8'));
      record.sheets = [...record.sheets.filter((s) => s.project !== entry.project), entry].sort((a, b) => a.project.localeCompare(b.project));
      console.log(`${entry.project}: ${Object.keys(entry.panels).length} approved pictures, ${entry.date}`);
    }
    writeFileSync(file, JSON.stringify(record, null, 1) + '\n');
  } catch (e) { console.error(`Refused; nothing was written. ${e.message}`); process.exit(1); }
}
