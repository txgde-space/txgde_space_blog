// Angles in radians, clockwise from the positive x axis. Never accumulate frame time.
export function handAngles(local: Date) {
  const seconds = local.getSeconds();
  const minutes = local.getMinutes() + seconds / 60;
  const hours = (local.getHours() % 12) + minutes / 60;
  const angle = (fraction: number) => (fraction - 0.25) * 2 * Math.PI;
  return { hour: angle(hours / 12), minute: angle(minutes / 60), second: angle(seconds / 60) };
}
export function uptime(start: number, now: number) {
  const elapsed = Math.max(0, Math.floor((now - start) / 1000));
  const two = (n: number) => String(n).padStart(2, '0');
  const days = Math.floor(elapsed / 86400);
  const clock = [Math.floor(elapsed / 3600) % 24, Math.floor(elapsed / 60) % 60, elapsed % 60]
    .map(two)
    .join(':');
  return { days, clock };
}
