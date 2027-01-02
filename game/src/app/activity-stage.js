// A single reversible lease on the portrait shell. No second render loop.
export function activityStage({session, renderer, play, backdrop, restore, still, failed}) {
  const undo=[], defer=f=>undo.push(f), events=new AbortController();
  const on=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal,capture:true});
  let phase='entering', face, pointer, sent=false;
  function close(leave=false,error) {
    if (phase==='idle'||phase==='restoring') return;
    phase='restoring';
    events.abort();
    try { session.finish(leave); }
    finally {
      for (const f of undo.reverse()) try { f(); } catch(e) { error ||= e; }
      phase='idle';
      if (error) failed(error);
      restore(sent,leave);
    }
  }
  const send=()=>{
    if (phase!=='ready') return;
    try {
      if (!session.send()) return close();
      sent=true; phase='replying'; button.disabled=true; exit.focus();
    } catch(e) { close(false,e); }
  };
  function attr(node,key,value) {
    const old=node.getAttribute(key);
    defer(()=>old==null?node.removeAttribute(key):node.setAttribute(key,old));
    if (value==null) node.removeAttribute(key); else node.setAttribute(key,value);
  }
  const $=id=>document.getElementById(id), root=$('game'), box=$('spotlight'), stage=$('spot-stage');
  const exit=stage.querySelector('[data-close]'), button=document.createElement('button'), cue=document.createElement('div');
  function tick(dt) {
    if (phase==='idle'||phase==='restoring') return;
    try {
      if (!session.valid() || document.hidden) return close();
      const sample=session.sample(dt);
      if (sample.done) return close(true);
      face=sample.face;
      const text=play.draw(sample,dt,button);
      if (phase!=='entering' && cue.textContent!==text) cue.textContent=text;
    } catch(e) { close(false,e); }
  }
  try {
    renderer.stage.borrow(play.handles,defer);
    for (const n of [...root.children,...document.body.children]) {
      if (n!==box && !n.contains(box) && n!==$('nearby-test') && !n.inert) attr(n,'inert','');
    }
    for (const n of [box,root]) attr(n,'class',n.className);
    attr(stage,'role','group'); attr(stage,'tabindex','-1');
    attr(stage,'aria-label','Pebble play'); attr(box,'aria-labelledby',null); attr(box,'aria-label','Pebble play');
    attr(exit,'aria-label','Back to garden');
    const label=exit.textContent;
    defer(()=>{exit.textContent=label; box.hidden=true; button.remove(); cue.remove(); style.remove();});
    const style=document.createElement('style');
    style.textContent=`
      #game.pebble #spot-stage{position:static;flex:1;cursor:auto}
      .pebble :is(.spot-kit,.spot-views,#closer-body,#caption){display:none!important}
      .pebble .spot-close{top:calc(env(safe-area-inset-top) + 8px);right:calc(env(safe-area-inset-right) + 10px);z-index:2}
      #roll-stone{position:absolute;transform:translate(-50%,-50%);border:0;background:transparent;box-shadow:none;border-radius:50%;touch-action:none}
      #roll-stone:focus-visible{outline:3px solid #704c87;box-shadow:0 0 0 6px white}
      .pebble [role=status]{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 6px);left:50%;transform:translateX(-50%);width:max-content;max-width:92%;padding:6px 14px;border-radius:18px;background:var(--paper);color:var(--ink);text-align:center;font-weight:800}`;
    document.head.append(style);
    button.id='roll-stone'; button.setAttribute('aria-label','Roll the pebble back');
    cue.setAttribute('role','status'); stage.append(button,cue);
    exit.textContent='Back to garden'; root.classList.add('spot','pebble'); backdrop(); box.hidden=false;
    const fade=()=>{if (!still) $('scene').animate([{opacity:.35},{opacity:1}],{duration:150});};
    button.disabled=true;exit.focus({preventScroll:true});
    const stop=renderer.afterPicture(()=>{
      if (phase!=='entering') return;
      stop();
      phase='ready'; button.disabled=false;
      cue.textContent='Tap the pebble to roll it back.';
      button.focus({preventScroll:true}); fade();
    });
    defer(stop);
    defer(()=>{if (!document.hidden) fade();});
    on(exit,'click',e=>{e.stopImmediatePropagation();close(true);});
    on(button,'click',e=>{e.stopPropagation();if (!e.detail) send();});
    on(button,'mousedown',e=>e.preventDefault());
    on(window,'keydown',e=>{
      e.stopImmediatePropagation();
      if (e.key==='Escape') {e.preventDefault();close(true);}
      if (e.key==='Tab') {e.preventDefault();(sent||document.activeElement===button?exit:button).focus();}
    });
    const cancel=()=>{
      if (pointer && button.hasPointerCapture(pointer.pointerId)) button.releasePointerCapture(pointer.pointerId);
      pointer=null;
    };
    defer(cancel);
    on(window,'pointerdown',e=>{
      if (pointer || !e.isPrimary) return cancel();
      if (e.target===button && e.button===0) {pointer=e;button.setPointerCapture(e.pointerId);}
    });
    on(stage,'pointerdown',e=>e.stopImmediatePropagation());
    on(window,'resize',cancel);
    on(stage,'wheel',e=>e.stopImmediatePropagation());
    on(button,'pointercancel',cancel); on(button,'lostpointercapture',cancel);
    on(button,'pointerup',e=>{
      if (pointer?.pointerId!==e.pointerId) return;
      const x=Math.abs(e.clientX-pointer.clientX), y=e.clientY-pointer.clientY;
      cancel();
      if (x<Math.max(36,-y*.65) && y<32 && y>-innerHeight*.55) send();
    });
    for (const type of ['pagehide','webglcontextlost','error','unhandledrejection']) on(window,type,()=>close());
    on(document,'visibilitychange',()=>{if(document.hidden) close();});
    tick(0);
  } catch(e) { close(false,e); }
  return {tick,close,send,get face(){return face;},get phase(){return phase;}};
}
