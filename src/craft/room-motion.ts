// A critically damped step gives the camera a soft takeoff and keeps its
// velocity when a second focus target is selected during the move.
export function cameraAxis() {
  let velocity = 0;
  return (position: number, target: number, dt: number, instant: boolean) => {
    const delta = position - target;
    if (instant || Math.abs(delta) < 0.0005) {
      velocity = 0;
      return target;
    }
    // A new target behind the current direction should brake immediately.
    if (delta * velocity > 0) velocity = 0;
    const speed = 14;
    if (Math.abs(velocity) > Math.abs(delta) * speed) velocity = -delta * speed;
    const decay = Math.exp(-speed * dt);
    const tangent = velocity + delta * speed;
    velocity = (velocity - speed * tangent * dt) * decay;
    return target + (delta + tangent * dt) * decay;
  };
}

// Keep just the last composited frame while the new lighting or scenery
// comes through. A second switch starts from what is actually visible.
export function roomFade(context: CanvasRenderingContext2D, reduced: MediaQueryList) {
  let previous: HTMLCanvasElement | undefined;
  let elapsed = 0,
    duration = 0;
  function cancel() {
    previous = undefined;
  }
  function begin(seconds: number) {
    if (reduced.matches) return;
    const source = context.canvas;
    const copy = document.createElement('canvas');
    copy.width = source.width;
    copy.height = source.height;
    const c = copy.getContext('2d');
    if (!c) return;
    c.drawImage(source, 0, 0);
    previous = copy;
    elapsed = 0;
    duration = seconds;
  }
  function paint(dt: number) {
    if (!previous) return;
    elapsed += dt;
    if (reduced.matches || elapsed >= duration) return cancel();
    const t = elapsed / duration;
    context.save();
    context.resetTransform();
    context.globalAlpha = 1 - t * t * (3 - 2 * t);
    context.drawImage(previous, 0, 0);
    context.restore();
  }
  return { begin, paint, cancel, active: () => !!previous };
}
