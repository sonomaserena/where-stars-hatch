// A picture you've just taken, held up to look at, for Photo mode, Look Closer and the view from far away. Saving goes through the phone's own
// share sheet, which has Save Image in it. ids: the card, its picture, and its two buttons
export function createPrint({ card, img, save, close }) {
  let kept = null;
  const putAway = () => { if (card.hidden) return false; card.hidden = true; URL.revokeObjectURL(img.src); img.removeAttribute('src'); kept = null; return true; };
  save.onclick = async () => {
    if (!kept) return;
    if (navigator.canShare?.({ files: [kept] })) { try { await navigator.share({ files: [kept] }); putAway(); } catch (err) { if (err.name !== 'AbortError') console.error(err); } return; }
    const a = document.createElement('a'); a.href = img.src; a.download = kept.name; a.click();
  };
  close.onclick = putAway;
  return { get up() { return !card.hidden; }, putAway, show(blob) { putAway(); kept = new File([blob], 'where-stars-hatch.jpg', { type: 'image/jpeg' }); img.src = URL.createObjectURL(blob); card.hidden = false; save.focus({ preventScroll: true }); } };
}
