import { stats } from '../core/timing.js';

// One sample per application update, attributed to the preceding rendered frame.
// A game with two goes, such as Copycat, has the second answered as soon as it's offered, and both count as one reply.
export function measurePlay(pilot,progress,finish) {
  const report={...pilot.settings(),source:'engine estimates MiB, frame intervals and next-update latency proxies. Process memory, thermal state and presentation unavailable',cycles:[]};
  let phase='idle', started=performance.now(), lastTime=started, cycle, previous=pilot.sample(), frames=[], stopped=false;
  const memory=s=>[s.pictures,s.shapes].map(x=>x/1048576);
  report.beforeMiB=memory(previous);
  report.memoryOrder=['textures','buffers'];
  function next(name) {
    const elapsed=performance.now()-started;
    if (cycle && frames.length) {
      const values=k=>frames.map(x=>x[k]), peak=k=>Math.max(...values(k)), last=frames.at(-1);
      cycle[phase]={...stats(values('dt')),elapsed,hitches:frames.filter(x=>x.dt>.1).length,
        draws:values('drawCalls').reduce((a,b)=>a+b,0)/frames.length,
        submissions:last.submissions-previous.submissions,unrelated:last.unrelated-previous.unrelated,layers:peak('layers'),shadows:peak('shadows'),shadowUpdates:peak('shadowUpdates'),
        world:last.worldTicks-previous.worldTicks,dolls:last.dollSteps-previous.dollSteps,
        beforeMiB:memory(previous),peakMiB:['pictures','shapes'].map(k=>peak(k)/1048576),endMiB:memory(last),
        roots:last.roots,pixels:[last.width,last.height]};
      if (phase==='settled') cycle.driftMiB=memory(last).map((x,i)=>x-report.beforeMiB[i]);
      previous=last;
    }
    frames=[];phase=name;started=performance.now();
  }
  function begin() {
    const i=report.cycles.length;
    cycle={route:i%2 || i===22?'close':'garden',run:i===22?'interrupted':i<2?'first':Math.floor(i/2)};
    report.cycles.push(cycle);
    progress(cycle.route+' · '+(i+1)+' of 23');
  }
  function stop(reason) {
    if (stopped) return;
    stopped=true; next('end'); pilot.cancel(); finish({...report,reason});
  }
  begin();
  return {stop, tick(state) {
    if (stopped) return;
    if (state.away || state.broken || document.hidden) return stop('Interrupted');
    const elapsed=performance.now()-started;
    if (elapsed>30000 || frames.length>=3600) return stop('Blocked at '+phase);
    const now=performance.now(), sample=pilot.sample();
    if (sample.width!==previous.width || sample.height!==previous.height) return stop('Picture size changed');
    frames.push({...sample,dt:(now-lastTime)/1000}); lastTime=now;
    switch(phase) {
      case 'idle':
        if (elapsed<1000) break;
        next('approach'); if (!pilot.start(cycle.route)) stop('Offer unavailable'); break;
      case 'approach':
        if (!state.offer) break;
        if (cycle.route==='close') { next('entry'); pilot.join(); }
        else next('ready');
        break;
      case 'entry':
        if(state.phase==='entering') break;
        if(state.phase!=='ready') return stop('Could not join');
        next('ready');break;
      case 'ready':
        if(elapsed<700) break;
        next('send');pilot.send();break;
      case 'send':
        if(!['return','miss','replying'].includes(state.phase)) return stop('No reply');
        next('reply');break;
      case 'reply':
        if(cycle.run==='interrupted' && elapsed>400) {next('exit');pilot.cancel();}
        else if(['ready','check'].includes(state.phase)) pilot.send();
        else if(!state.phase) next(cycle.route==='close'?'exit':'settled');
        break;
      case 'exit': next('settled');break;
      case 'settled':
        if(elapsed<1000) break;
        next('idle');
        if(report.cycles.length===23) stop('Complete'); else begin();
    }
  }};
}
