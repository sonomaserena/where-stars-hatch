// A leg must advance in game frames. Loading and a blocked renderer get a separate wall deadline.
export function watchLeg(ms, frame, distance) {
  let best = distance, since = ms, last = frame;
  return (now, frames, remaining, reached) => {
    if (reached) return 'arrived';
    if (remaining < best - 0.04) {
      best = remaining;
      since = now;
      last = frames;
    }
    if (Number.isFinite(distance) && now - since > 2500 && frames - last >= 20) return 'movement stall';
    if (now - ms > 240000) {
      if (frames - frame < 20 || (Number.isFinite(distance) && frames - last < 20))
        return 'slow rendering';
      return Number.isFinite(distance) ? 'movement timeout' : 'transition timeout';
    }
  };
}

// One stick update per new picture. Scene waits and repeated polls send no input.
export function stickBudget(limit = 1500) {
  let sent = 0, previous;
  return frame => {
    if (previous === frame) return false;
    if (++sent > limit) throw Error('stick input budget exhausted');
    previous = frame;
    return true;
  };
}
