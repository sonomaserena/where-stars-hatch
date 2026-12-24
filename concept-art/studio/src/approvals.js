// The founder's recorded approvals (D-110). When she approves a finished sheet, the approval is written in its plan and
// the exact pictures she saw are listed in approvals.json, panel by panel. The Studio then treats those panels as
// approved, so she never has to tick them again. Only the same picture, placed the same way, in the same panel of the
// same sheet counts: other tries stay drafts, and a panel changed afterwards is a draft again. Her own decision in the
// panel review always comes first. Nothing is written into a project. Pure and DOM-free.
let sheets = [];
export function setRecordedApprovals(record) { sheets = record?.sheets ?? []; }

const n = (v) => Math.round((v ?? 0) * 1000) / 1000;
// What was approved: the picture's checksum and how it sits in the panel.
export function pictureKey(project, slotId) {
  const a = project.slots?.[slotId], src = a?.source ? project.sources?.[a.source] : null;
  if (!src?.sha256 || !a.crop || a.placeholder || a.visible === false) return null;
  const { x, y, w, h } = a.crop;
  return [src.sha256.slice(0, 20), [x, y, w, h].map(n).join(','), a.fit ?? 'cover', a.align ?? 'center', n(a.zoom ?? 1), `${n(a.offset?.x)},${n(a.offset?.y)}`, n(a.feather), a.groundY == null ? '' : n(a.groundY)].join('|');
}

const assignmentOf = (p) => p.production?.identity?.assignment ?? p.production?.plan?.assignment ?? p.asset?.sheetAssignment ?? null;
export const approvedProject = (id) => sheets.find((s) => s.project === id) ?? null;
export function sheetApproval(project) {
  const id = assignmentOf(project);
  return approvedProject(project.id) ?? sheets.find((s) => s.assignment === id && Object.entries(s.panels).some(([slot, key]) => pictureKey(project, slot) === key)) ?? null;
}

// The recorded approval of one panel, in the shape of a panel review; null when there is none.
export function recordedReview(project, slotId) {
  const s = sheetApproval(project), key = s?.panels[slotId];
  if (!key) return null;
  return { status: 'approved', note: '', at: `${s.date}T12:00:00`, rev: project.slots[slotId]?.rev ?? 1, by: `founder, recorded in ${s.plan}`, recorded: true, stale: pictureKey(project, slotId) !== key };
}
