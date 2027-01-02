// A single reversible lease on the portrait shell. No second render loop.
// session: the game's own turn of play (garden-games.js claim). sample(dt) says ready while it's waiting for you, and done when it's over.
// play: what's drawn and touched. handles, name, touch (the button's words), hint, draw(sample, dt, button) and accept(dx, dy), which
// gives the way a finger sent it, or nothing for a miss. drag(dx) and release() if it needs them. stroke(x, y), across and down the screen from
// 0 to 1, for something you do for as long as your finger's down. It gets nothing at all once your finger's gone.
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
  const send=way=>{
    if (phase!=='ready') return;
    try {
      if (!session.send(way||0,play.lean?.())) return close();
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
      if (phase==='replying' && sample.ready) {      // your go again
        phase='ready'; button.disabled=false;
        button.focus({preventScroll:true});      // a tap on the spent button will have left it on the stage
      }
      const text=play.draw(sample,dt,button);
      if (phase!=='entering' && cue.textContent!==text) cue.textContent=text;
    } catch(e) { close(false,e); }
  }
  try {
    renderer.stage.borrow(play.handles,defer);
    if (play.release) defer(play.release);
    for (const n of [...root.children,...document.body.children]) {
      if (n!==box && !n.contains(box) && n!==$('nearby-test') && !n.inert) attr(n,'inert','');
    }
    for (const n of [box,root]) attr(n,'class',n.className);
    attr(stage,'role','group'); attr(stage,'tabindex','-1');
    attr(stage,'aria-label',play.name); attr(box,'aria-labelledby',null); attr(box,'aria-label',play.name);
    attr(exit,'aria-label','Back to garden');
    const label=exit.textContent;
    defer(()=>{exit.textContent=label; box.hidden=true; button.remove(); cue.remove(); style.remove();});
    const style=document.createElement('style');
    style.textContent=`
      #game.playing #spot-stage{position:static;flex:1;cursor:auto}
      .playing :is(.spot-kit,.spot-views,#closer-body,#caption){display:none!important}
      .playing .spot-close{top:calc(env(safe-area-inset-top) + 8px);right:calc(env(safe-area-inset-right) + 10px);z-index:2}
      #play-touch{position:absolute;transform:translate(-50%,-50%);border:0;background:transparent;box-shadow:none;border-radius:50%;touch-action:none}
      #play-touch:focus-visible{outline:3px solid #704c87;box-shadow:0 0 0 6px white}
      .playing:not(.keys) #play-touch.wide{outline:0;box-shadow:none}
      .playing [role=status]{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 6px);left:50%;transform:translateX(-50%);width:max-content;max-width:92%;padding:6px 14px;border-radius:18px;background:var(--paper);color:var(--ink);text-align:center;font-weight:800}`;
    document.head.append(style);
    button.id='play-touch'; button.setAttribute('aria-label',play.touch);
    cue.setAttribute('role','status'); stage.append(button,cue);
    exit.textContent='Back to garden'; root.classList.add('spot','playing'); backdrop(); box.hidden=false;
    const fade=()=>{if (!still) $('scene').animate([{opacity:.35},{opacity:1}],{duration:150});};
    button.disabled=true;exit.focus({preventScroll:true});
    const stop=renderer.afterPicture(()=>{
      if (phase!=='entering') return;
      stop();
      phase='ready'; button.disabled=false;
      cue.textContent=play.hint;
      button.focus({preventScroll:true}); fade();
    });
    defer(stop);
    defer(()=>{if (!document.hidden) fade();});
    on(exit,'click',e=>{e.stopImmediatePropagation();close(true);});
    on(button,'click',e=>{e.stopPropagation();if (!e.detail) send();});
    on(button,'mousedown',e=>e.preventDefault());
    on(window,'keydown',e=>{
      e.stopImmediatePropagation();root.classList.add('keys');      // somebody using keys needs to see where they are
      if (e.key==='Escape') {e.preventDefault();close(true);}
      if (e.key==='Tab') {e.preventDefault();(sent||document.activeElement===button?exit:button).focus();}
    });
    const cancel=()=>{
      if (pointer && button.hasPointerCapture(pointer.pointerId)) button.releasePointerCapture(pointer.pointerId);
      pointer=null; play.drag?.(0); play.stroke?.();
    };
    defer(cancel);
    const under=e=>{ if (phase==='ready') play.stroke?.(e.clientX/innerWidth,e.clientY/innerHeight); };
    on(window,'pointerdown',e=>{
      if (pointer || !e.isPrimary) return cancel();
      if (e.target===button && e.button===0) {pointer=e;button.setPointerCapture(e.pointerId);under(e);}
    });
    on(window,'pointermove',e=>{if (pointer?.pointerId===e.pointerId && phase==='ready') {play.drag?.(e.clientX-pointer.clientX);under(e);}});
    on(stage,'pointerdown',e=>e.stopImmediatePropagation());
    on(window,'resize',cancel);
    on(stage,'wheel',e=>e.stopImmediatePropagation());
    on(button,'pointercancel',cancel); on(button,'lostpointercapture',cancel);
    on(button,'pointerup',e=>{
      if (pointer?.pointerId!==e.pointerId) return;
      const way=play.accept(e.clientX-pointer.clientX,e.clientY-pointer.clientY);
      if (way!=null) send(way);
      cancel();
    });
    for (const type of ['pagehide','webglcontextlost','error','unhandledrejection']) on(window,type,()=>close());
    on(document,'visibilitychange',()=>{if(document.hidden) close();});
    tick(0);
  } catch(e) { close(false,e); }
  return {tick,close,send,get face(){return face;},get phase(){return phase;}};
}
