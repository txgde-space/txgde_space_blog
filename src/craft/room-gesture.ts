type Point = { x: number; y: number };
type Pair = Point & { distance: number };

// The room owns touch pairs even if a finger lands on a sign or a project link.
// Dialogs (including the map) are siblings and retain their own gestures.
export function attachPinch(
  room: HTMLElement,
  point: (event: PointerEvent) => Point,
  cancelTap: () => void,
  zoom: (from: Pair, to: Pair) => void,
) {
  const touches = new Map<number, Point>();
  let pinching = false;
  const pair = (): Pair => {
    const [a, b] = touches.values();
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
  };
  room.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'touch') return;
      touches.set(event.pointerId, point(event));
      if (touches.size >= 2) {
        pinching = true;
        cancelTap();
        for (const id of touches.keys()) room.setPointerCapture?.(id);
        event.stopPropagation();
      }
    },
    true,
  );
  room.addEventListener(
    'pointermove',
    (event) => {
      if (!touches.has(event.pointerId)) return;
      const before = touches.size === 2 ? pair() : undefined;
      touches.set(event.pointerId, point(event));
      if (before) zoom(before, pair());
      if (pinching) event.stopPropagation();
    },
    true,
  );
  function end(event: PointerEvent) {
    if (!touches.delete(event.pointerId)) return;
    if (pinching) event.stopPropagation();
    if (!touches.size) pinching = false;
  }
  room.addEventListener('pointerup', end, true);
  room.addEventListener('pointercancel', end, true);
  window.addEventListener('blur', () => {
    touches.clear();
    pinching = false;
    cancelTap();
  });
  return () => touches.size > 0;
}
