export function localMinute(local: Date) {
  return local.getHours() * 60 + local.getMinutes();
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
