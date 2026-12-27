import type { Label } from './component';

export function hintText(value: Label, night: boolean) {
  return typeof value === 'object' ? (night ? value.night : value.day) : value || '';
}

export function hintAttrs(value?: Label, fallback?: string) {
  if (value === false) return {};
  if (typeof value !== 'object') return { title: value ?? fallback };
  return { title: value.day, 'data-hint-day': value.day, 'data-hint-night': value.night };
}
