// Read-only routing for Momo. Input is a projection of the existing private
// handoff, verified chat and register, not another production queue.
const phrases = {
  'approved': 'approve', 'approve all': 'approve', 'continue': 'continue',
  'redo this one': 'redo', "what's next": 'status', 'whats next': 'status'
};
const digest = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const pin = s => typeof s === 'string' && /^[a-f0-9]{40}$/.test(s);
const normalize = text => (text || '').toLowerCase().replaceAll('’',"'").trim().replace(/[\s.!?\p{Extended_Pictographic}\uFE0F\u200D]+$/u,'').trim();
const exactRefs = r => ['plan','art'].includes(r.scope) && r.targets?.length &&
  r.targets.every(t => t.id && (r.scope==='plan' ? pin(t.revision) : digest(t.revision)));
const reviewCard = reviews => {
  const review = reviews.find(x=>x.active && x.visible && exactRefs(x));
  if (!review) return { action:'nothing-ready', text:'Nothing needs your review right now.' };
  return review.scope === 'art'
    ? { action:'show-review', id:review.id, attachmentsFirst:true, text:'Keep these as concept art?' }
    : { action:'show-review', id:review.id, text:'Approve these plans for rendering?' };
};

export function chooseNext(state) {
  if (state.paused) return {action:'paused',text:'No new sheets started.'};
  for (const j of state.jobs ?? []) {
    if (!j.authorized || j.held || j.activeWriter || j.blocked) continue;
    // Require trusted read-back and current scope before taking any action.
    if (!j.reconciled || !pin(j.plan)) { if(j.stage==='prepare' && j.reconciled) return {action:'prepare', id:j.id}; continue; }
    if (j.stage==='register' && digest(j.candidate) && j.founderAccepted === j.candidate) return {action:'register-exact',id:j.id};
    if (j.stage==='inspect' && digest(j.candidate) && j.bytesVerified) return {action:'inspect-existing',id:j.id};
    if (j.stage==='independent-review' && digest(j.candidate) && j.bytesVerified) return {action:'resume-review',id:j.id};
    // If a provider call may have happened, later items may proceed but this
    // item cannot spend an attempt twice. Reconcile receipts before retry.
    if (j.stage==='render' && j.planApproved && !j.candidate &&
       j.attemptProvenNotStarted===true && Number.isInteger(j.attemptsLeft) && j.attemptsLeft>0) return {action:'render-next',id:j.id};
  }
  const decision = reviewCard(state.reviews ?? []);
  if(decision.action==='show-review') return decision;
  return {action:'wait',text:'Nothing needs your review right now.'};
}

export function routeFounder(input, state) {
  const intent=phrases[normalize(input.text)];
  const reviews=state.reviews ?? [];
  if(intent==='status'){
    const next=chooseNext(state);
    return {action:'summary',next:next.action, id:next.id, ...(next.action==='show-review'?{text:'One batch is ready for your review.'}:{})};
  }
  if(intent==='continue') return chooseNext(state);
  if(intent!=='approve' && intent!=='redo') return {action:'interpret-in-context'};
  const open=reviews.filter(r=>r.active && r.visible && exactRefs(r));
  const exact=input.replyTo ? reviews.find(r=>r.id===input.replyTo) : undefined;
  if(input.replyTo && !exact) return {action:'recover-reply',text:'Find the exact message before applying a decision.'};
  if(exact && (!exact.active || !exact.visible || !exactRefs(exact))) {
    return {action:'no-change',text:exact.alreadyRecorded ? 'Already saved.' : 'That’s an older version. I left the current one unchanged.'};
  }
  const target=exact ?? (open.length===1 ? open[0] : undefined);
  if(!target) return {action:'clarify',text:'Which batch did you mean?',options:open.map(r=>r.label).filter(Boolean)};
  if(intent==='approve') return {action:target.scope==='plan'?'record-plan-approval':'register-exact',targets:target.targets};
  const subjects=input.sheet ? target.targets.filter(t=>t.id===input.sheet) : target.targets;
  if(subjects.length!==1) return {action:'clarify',text:'Which one should I redo?',options:target.targets.map(t=>t.label ?? t.id)};
  if(target.scope!=='art') return {action:'revise-plan',targets:subjects};
  return {action:'repair-one',targets:subjects};
}
