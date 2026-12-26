// Rotate the presentation, not the device. The page stays usable without fullscreen or a screen lock.
export function landscapeOnPhone(enabled: boolean, width: number, height: number, touch: boolean) {
  return enabled && touch && width <= 600 && height > width;
}

export function roomPoint(x: number, y: number, rotated: boolean, height: number) {
  return rotated ? { x: y, y: height - x } : { x, y };
}

export function blockStart(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return element.ownerDocument.body.hasAttribute('data-rotated') ? -rect.right : rect.top;
}
