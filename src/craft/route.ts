import type { Entry } from './catalog';

// The page generator owns the permalink format, including legacy and nested paths.
export type Destination =
  | { kind: 'post'; url: string }
  | { kind: 'list'; row?: number; label?: string; urls?: string[] }
  | { kind: 'map' | 'page' };

export interface RoomPage {
  destination?: Destination;
  title?: string;
  description?: string;
  image?: string;
}

// A legacy month, nested category or page can be more specific than a spine.
// Resolve its exact contents by permalink, never by positions saved at build time.
export function routeGroup(destination: Destination, books: Entry[]) {
  if (destination.kind !== 'list' || !destination.label || !destination.urls) return;
  const indices = new Map(books.map(({ url }, i) => [url, i]));
  const items = destination.urls.map((url) => indices.get(url)).filter((i) => i !== undefined);
  return { row: destination.row ?? 0, label: destination.label, items };
}
