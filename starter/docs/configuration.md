# AstroCraft Configuration & Extension Guide

🌏 **English** / [简体中文](configuration.zh-CN.md)

AstroCraft generates a static site with Astro—no database or backend needed. Each post URL (`/posts/<slug>/`) opens the reader in the study. The list (`/posts/`), categories (`/categories/`), tags (`/tags/`) and archive (`/archives/`) open the corresponding book. Closing the book returns to `/`. Each route includes readable static HTML for browsers without JavaScript. The feed remains at `/rss.xml`. It assumes root-path (`/`) hosting by default.

## Local Setup & Build

With **Node.js 24.x** installed, run:

```sh
npm ci
npm run dev
```

Before deploying for the first time:

1. Open `craft.config.ts`, set `site.url` to your production root domain, and replace the placeholder title, author profile, and links.
2. Delete or replace the sample posts under `src/content/posts/`.
3. Run `npm run check` to type-check and build static files into `dist/`. Use `npm run preview` to test the build locally.

## Global Configuration

`craft.config.ts` is validated by `defineCraftConfig` in `src/craft/theme.ts`. Only `site.title` and `site.url` are required. A minimal setup looks like this:

```ts
import type { CraftConfig } from './src/craft/config.ts';

export default {
  site: { title: 'Mountain Study', url: 'https://example.org' },
  navigation: { rss: '/rss.xml' },
  scene: { pins: ['book'], lighting: 'auto' },
  features: { music: false, map: false },
} satisfies CraftConfig;
```

### Top-Level Fields

| Field | What it does |
| :--- | :--- |
| `site` | `title` sets the page `<title>` and the room's top nameplate; `url` is your root domain (no subpath). Optional: `description`, `lang` (default interface language, `'zh-CN'` or `'en'`), `favicon`, and `showTitleIcon` (defaults to `true`; `false` hides the pixel block icon next to the title). |
| `profile` | Author info (`name`, `avatar`, `bio`, and `links: [{ name, url, inBar?, icon? }]`) shown inside the Compass ("About") panel. |
| `navigation` | `rss` points to your feed path; `links` adds extra links to the Compass panel. |
| `posts` | List limits: `perPage` (1–30, default `6`); `shelfSize` max book spines drawn per shelf row (1–8, default `8`—the full catalog modal still lists everything); `historyLimit` max reading history entries saved locally (1–500, default `30`). |
| `features` | Turn components on or off by ID (e.g., `{ cat: false }`). `music`, `notice`, and `projects` only show up when their data is configured; everything else is on by default. Hiding a room prop never removes post pages or blocks direct URLs. |
| `components` | Per-component tweaks by ID: pixel shift `offset: [dx, dy]`, same-layer draw priority `order`, and component-specific `settings`. |
| `scene` | Controls window scenery, lighting, floating labels, and the bottom bar. See [Scene & Controls](#scene--controls) below. |
| `letter` | Pinned post opened by clicking the desk envelope: `{ url: '/posts/<slug>/', label?: string }`. |
| `projects` | Wall project frames—either a manual list or fetched from public GitHub repos during build. |
| `friends` | Friend links (`{ name, link, avatar?, description? }[]`), drawn around the author's avatar on a zoomable map. Falls back to site favicon or first character if `avatar` is omitted. |
| `music` | Desk jukebox settings. Appears once `api` is set. `volume` is `0`–`1` (default `0.4`); `loop` toggles playlist looping (default `true`). |
| `siteInfo` | Wooden board below the friend map showing site uptime (`since`), footer/license links (`records`), and optional counter (`counter`). Leave `siteInfo` out to hide the board. |

### Scene & Controls

Common `scene` options:

- `lighting`: `'day'`, `'night'`, or `'auto'`. `'auto'` follows the OS color scheme on first visit; once a visitor clicks the lamp button, their choice is saved and takes priority. Night mode lights up lanterns and candles and switches the reader panel to a dark palette.
- **Language**. Use `site.lang: 'en'` for English or `'zh-CN'` for Simplified Chinese (default). Select **EN** or **中** in the top right to switch instantly. The room, post archive and standalone reader share the `craft:language` preference in local storage. If storage is blocked, the room still switches for the current visit. Set `features.language` to `false` to use only the configured default. If you supply `scene.toolbar`, include `'language'` to show the button.
- The switch changes interface text, including the shelf signs, search, page controls and reading time. Posts, tags, category names, project names, friend descriptions, custom links and `scene.labels` keep their original text. To localize a component, mark its own UI copy with `data-i18n` and use `t()` for dynamic text in `src/craft/i18n.ts`.
- Pinch in the room to zoom around the midpoint of your fingers. Move both fingers together to frame the view. The map has separate zoom controls. Closing a book restores your framing.
- **Tilt parallax** uses device orientation on supported touchscreens over HTTPS. Hold the device comfortably while enabling the phone icon in the top right. When permission is required, tap the icon to request it. The first reading sets the neutral angle. Turning the phone to landscape recalibrates it, even with rotation lock on. Orientation readings stay in the browser and are paused while the page is hidden. Set `features.tilt` to `false` to keep only pointer parallax. Turning off `scene.parallax` or enabling reduced motion disables tilt. Pinch zoom still works.
- `components.tilt.settings.defaultOn` defaults to `true`. Use `false` to start with tilt off while keeping the phone button. A reader’s saved choice takes priority. Browsers requiring permission wait for a tap on the phone button before requesting access.
- In portrait, a pixel phone shows how to turn the device 90° to the left. The hint appears once per page load and disappears on touch, in landscape or after 3.6 seconds. Reduced motion keeps the phone still. Set `features: { 'rotate-hint': false }` to hide the hint while keeping the landscape layout.
- `mobileLandscape` defaults to `true`. On portrait touchscreens up to 600 CSS pixels wide, the room, loader, dialogs and touch coordinates rotate together even with auto-rotate off. The layout follows a landscape viewport directly. Set it to `false` to follow the viewport in both orientations. Standalone posts keep their normal responsive layout.
- `loading` & `parallax`: `loading: false` skips the opening world-generation screen; `parallax` (default `true`) toggles pointer parallax. The opening animation fills a pixel grid from the center over the selected landscape. The percentage tracks the completed tiles. Reduced motion skips this animation.
- `pins`, `toolbar` & `labels`: Pass an array of component IDs to `pins` or `toolbar` to override which floating labels or top-right buttons appear and in what order. Use `labels` to rename UI text by ID (e.g., `labels: { book: 'Index' }`; `labels.map` changes the friend map pin, tooltip, and panel heading, defaulting to `'Steves & Alexs'`).
- `linkBar` & `hotbar`: The bottom bar shows external links (`linkBar`) by default. Setting `scene.hotbar` (an array of component IDs) swaps it back to the legacy item hotbar with `1`–`9` number shortcuts.

How interactions work in the room:

- Clicking the open desk book flips to the latest posts list. Clicking the bookcase header focuses the whole shelf; clicking row signs or the bottom drawer focuses categories, popular tags, or years. Clicking a specific spine pulls out that book, and the bottom-right button opens the complete index across all tags.
- At room widths up to 960 px or heights up to 480 px the index becomes a drawer. Tap **Index** or swipe right from the left edge. Choose an entry, swipe left, tap outside the drawer or press `Esc` to dismiss it. **Full index** opens the drawer directly.
- In the post list and reader, Next curls the lower right corner toward the upper left. Previous unfolds it along the same path. The header, outline, text and footer turn together. Back, Contents and Close stay on the frame and remain usable during the turn. The current post stays visible until its replacement is ready. Reduced motion skips the paper animation. Changing scenery shows the new scene name at the top center.
- Click the desk magnifier or press `/` to search (`features.search: false` disables both). The reader sidebar builds a table of contents from Markdown `h1`–`h6` headings (if a post has no headings, the article body expands to full width) and includes previous/next post links with title previews on hover.
- The bookshelf label stays visible when focusing a row. Click it to see the whole shelf. Select **Projects** to center the rack, open individual links from the frames or choose **All projects** for the list.
- Closing a panel returns to the previous view, including manual zoom. Choose **Room** or press `Esc` with the panel closed to reset. The desk book turns five leaves to the right on opening and turns them back to the left when closed. Drag the friend map to pan, and pinch or hold `Ctrl` + scroll wheel to zoom. If `prefers-reduced-motion` is enabled on the visitor's OS, page flips and camera moves jump straight to the target state.
- Day/night preference, scroll position per post, and reading history live in `localStorage`. History can be cleared from the windowsill clock panel.

## Built-in Components & Positioning

### Component IDs

| Component ID | Room Prop | Component ID | Room Prop |
| :--- | :--- | :--- | :--- |
| `shelf` | Left bookcase (categories, tags, years) | `archive` | Lower bookcase drawer (yearly archive) |
| `book` | Open desk book (recent posts) | `map` | Wall friend-link map |
| `projects` | Wall project showcase frames | `letter` | Desk envelope (pinned post) |
| `compass` | Desk compass (about, social links, RSS) | `clock` | Windowsill sun-moon clock & history |
| `search` | Desk magnifier & `/` shortcut | `music` | Desk jukebox (needs `music.api`) |
| `notice` | Wall site info board (needs `siteInfo`) | `lamp` / `full` | Top-right day/night & fullscreen buttons |
| `language` | Language switcher | `tilt` | Tilt parallax on touchscreens |

Decorations and background pieces are separate components too, so any of them can be hidden with `features.<id>: false`:

- Decorations: `cat` (windowsill cat), `pot` (flowerpot), `vines` (beam vines), `lantern` (hanging lantern), `wall-light` (map sconce), `candles` (candles), `ink` (quill & ink), `dust` (floating dust), `crystal` (amethyst cluster).
- Surfaces & bars: `table` (desk—hiding the table does not hide items sitting on it), `wall` (wooden wall), `links` (bottom link bar).

### Shifting Positions & Passing Settings

Run `npm run craft:audit` to see every discovered window scene and component, whether it's active, whether it can be moved, and any config entries referencing missing IDs.

```ts
// Inside craft.config.ts
features: { cat: false, dust: false },
components: {
  pot: { offset: [6, 0], order: 15, settings: { day: 'Hello, traveler!' } },
},
scene: {
  window: 'random',
  toolbar: ['lamp', 'full', 'language', 'tilt'],
  labels: { pot: 'Orchid' },
},
```

- `offset: [dx, dy]` nudges both the drawing and its click hitbox right and down on the `640 × 360` canvas. Camera-locked props (`shelf`, `archive`, `book`, `letter`, `map`, `wall`, `table`) are marked `fixed: true` and cannot be moved with `offset`.
- `order` sets the draw order within the same `layer` (larger numbers draw on top).
- `settings` passes custom options to that component's own validator.

## Writing Posts & Frontmatter

Drop `.md` files into `src/content/posts/` (subdirectories work too). URLs default to `/posts/<filename>/` unless overridden with a unique `slug`. Use ISO 8601 dates (include a timezone offset if you specify a timestamp).

```markdown
---
title: Packing a Static Blog into One HTML File
date: '2026-05-04'
categories: [Tech]
tags: [Astro, Frontend]
description: Notes on inlining assets and post HTML for offline reading.
draft: false
---

Start writing here.
```

To make migrating from other Astro themes painless, common frontmatter aliases work out of the box:

- Date: `date`, `published`, `pubDate`, or `pubDatetime`
- Categories: `categories` (string or array) or `category`
- Tags: `tags` (string or array)
- Summary: `description`, `summary`, or `excerpt`
- Drafts: `draft: true` skips the post during production builds

## Module Details

### Window Scenery (`scene.window`)

The window scene is picked once when the page loads and shared with the loading screen. Toggling day/night mode, reading posts, or resizing the browser keeps the current scene.

| Value | Effect |
| :--- | :--- |
| `window: 'random'` | Default—picks randomly from all installed scenes |
| `window: 'snow'` | Pins one scene and disables clicking the window to switch |
| `window: ['cherry', 'coast', 'valley']` | Picks randomly from this list; clicking the window cycles in order |

Whenever more than one scene is in rotation, clicking the window switches scenes. Reloading uses `sessionStorage` to avoid picking the exact same scene twice in a row (falling back to plain random if session storage is unavailable). Empty arrays, duplicates, or unknown scene names throw a build error.

Four built-in scenes live under `src/craft/scenery/`:

| Scene ID | Name | Details |
| :--- | :--- | :--- |
| `valley` | 风车湖谷 (Windmill Valley) | Turning windmill, sailboat, and nighttime fireflies |
| `cherry` | 樱花溪谷 (Cherry Creek) | Falling cherry petals, arched bridge, and pagoda |
| `snow` | 雪松木屋 (Cedar Cabin) | Snowfall, chimney smoke, and nighttime aurora |
| `coast` | 海岬灯塔 (Coastal Lighthouse) | Seagulls, water reflections, and sweeping lighthouse beam at night |

### Desk Envelope (`letter`)

Points the desk envelope at a published post (handy for an About page or friend-link guide):

```ts
letter: { url: '/posts/friend-guide/', label: 'Friend Links' },
```

- `url` must match a published `/posts/<slug>/` route, otherwise the build fails.
- `label` defaults to the target post's `title` if omitted.
- Remove `letter` or set `features.letter: false` to hide the envelope.

### Project Showcase (`projects`)

The wall rack shows up to 3 frames side by side. You can either **list projects manually** or **pull public GitHub repos at build time**. If `items` is present, it always wins and skips network calls.

**Manual list:**

```ts
projects: {
  items: [
    { name: 'AstroCraft', label: 'Theme', url: '/posts/', icon: 'book', description: 'Docs and changelog' },
    { name: 'Web Tools', label: 'Tools', url: 'https://example.org/tools/', icon: 'circuit' },
  ],
},
```

**Build-time GitHub sync:**

```ts
projects: {
  github: 'your-account',
  limit: 8,
  interval: 6,
  fallback: [
    { name: 'notes', label: 'Notes', url: 'https://github.com/your-account/notes', icon: 'book' },
  ],
},
```

- `label` sits on the small wooden plaque under each frame, so keep it short; the full `name` and `description` show up on hover or keyboard focus.
- With more than 3 projects, arrow buttons appear and the rack slides every `interval` seconds (default `6`; `0` turns off auto-sliding). Sliding pauses on hover, focus, or `prefers-reduced-motion`. In GitHub mode, the build fetches your 100 most recently pushed public repos, drops forks and archived repos, and takes the first `limit` (default `8`).
- In GitHub mode, matching repo URLs in `fallback` keep their custom `label` and `icon`, and if GitHub's API times out during a build, `fallback` is used as a backup list.
- `icon` choices: `book`, `prism`, `circuit`, `clock`, `block`, `compass`, `beacon`, `ore`, `portal` (auto-assigned when omitted).
- Delete `projects` or pass `items: []` to hide the rack.

### Sun-Moon Clock & Site Board (`siteInfo`)

The windowsill clock runs on the visitor's local time (hover for `HH:MM`, click for reading history). The board under the friend map is driven by `siteInfo`—it shows days online on the wall, and clicking it opens exact uptime, post count, and footer links:

```ts
siteInfo: {
  since: '2026-01-01T00:00:00+08:00',
  records: [
    { name: 'Footer / Registration Link', url: 'https://beian.miit.gov.cn/' },
  ],
},
```

- `since` must be an ISO 8601 timestamp with a timezone offset.
- If you use Vercount analytics, add `counter: 'vercount'` to `siteInfo` (which exposes `#busuanzi_value_site_pv` and `#busuanzi_value_site_uv` in the panel) and pass your script into `<Room>` via the `tracking` slot in `src/pages/index.astro`. No tracking scripts ship with the template by default.

### Bottom Link Bar (`scene.linkBar`)

By default, the bottom bar merges `profile.links` (skipping entries with `inBar: false`) and `navigation.rss`. To control order and icons yourself, set `scene.linkBar` (`[]` hides the bar):

```ts
scene: {
  linkBar: [
    { name: 'GitHub', url: 'https://github.com/example', icon: 'ore' },
    { name: 'RSS', url: '/rss.xml', icon: 'beacon' },
    { name: 'Email', url: 'mailto:hello@example.org', icon: 'letter' },
  ],
}
```

Available icons: `portal`, `ore`, `beacon`, `letter`, `book`, `block`.

### Network Jukebox (`music`)

Hidden until `music.api` is set to a browser-accessible JSON playlist URL. It sends a `GET` request the first time a visitor opens the jukebox and only plays after they pick a track or hit play; closing the panel keeps the music going.

```ts
music: {
  api: 'https://example.org/api/playlist',
  volume: 0.35,
  loop: true,
},
```

The JSON response can be a plain array or wrapped under `tracks`, `songs`, `data`, or `data.tracks`. Tracks default to `title` (or `name`), `src` (or `url`), and optional `artist`:

```json
{
  "tracks": [
    { "title": "Lake Breeze", "artist": "Composer", "src": "https://example.org/audio/lake.mp3" }
  ]
}
```

If your endpoint uses a different shape, map dot-separated paths with `fields`:

```ts
music: {
  api: '/api/playlist',
  fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
}
```

Two things to keep in mind:

- Cross-origin endpoints need CORS headers allowing browser reads. Requests don't send cookies or credentials—keep any secret tokens on your own server proxy.
- Point `src` at browser-playable HTTP(S) audio files that you have permission to host or stream.

## Static Files & Offline Single-File Bundle

- Put local images and icons in `public/` and reference them with `/` paths (e.g., `/avatar.png`), or use full `http(s)://` URLs. Contact links also take `mailto:`.
- After running `npm run check`, `npm run craft:pack` (or `node tools/craft-pack.mjs ./AstroCraft.html`) bundles the study room, every published post, stylesheets, fonts, and local images (as Base64 data URIs) into a single `.html` file.
- External image hosts, RSS, and remote audio aren't bundled into that file. Also note that opening a local file over `file://` may cause strict CORS endpoints to reject requests from a null origin.

## Extending the Theme

Vite's `import.meta.glob` picks up scenery and component folders automatically during dev and build—no central registry to edit. Since extension code runs during the build and in the browser, read through any third-party folder before dropping it in.

### Adding a Clickable Component

1. Create a folder in `src/craft/components/` with a lowercase kebab-case name (`^[a-z][a-z0-9-]*$`), such as `src/craft/components/guestbook/index.ts`:

```ts
import type { CraftComponent } from '../../component';

export default {
  label: 'Guestbook',
  layer: 'desk',
  order: 80,
  pin: 6,
  draw({ c, night, hit }) {
    c.fillStyle = night ? '#97653c' : '#e9b85f';
    c.fillRect(425, 306, 32, 18);
    hit(425, 306, 32, 18);
  },
} satisfies CraftComponent;
```

2. Add `Panel.astro` next to it (e.g., `<p>Leave a note.</p>`). Clicking the hitbox opens that panel inside the room's modal frame.
3. For persistent HUD elements, create `Overlay.astro` instead. Both files receive `id`, `settings`, `theme`, and `entries` on `Astro.props`. See [AGENTS.md](../AGENTS.md) for lifecycle details.

### Adding a Window Scene

Scenes live in `src/craft/scenery/<id>/index.ts`. Copy an existing folder like `snow/` to `desert/` and default-export a `WindowScene` object:

- Provide a `title`, three static layer functions cached per day/night state (`sky`, `distant`, `near`, taking `(ctx, night)`), and a per-frame `animate(c, t, night)` function (`t` is elapsed seconds, fixed at `0` under `prefers-reduced-motion`).
- The room canvas is `640 × 360` and the window cutout sits at `x: 190–453`, `y: 37–222` (`distant` and `near` offscreen buffers are `300` px tall). Paint slightly past the window edges so pointer parallax doesn't reveal empty canvas, keeping focal elements near the center.
- If you delete a scene folder later, remove its ID from `scene.window` in `craft.config.ts`.

### Source File Pointers

If you want to tweak built-in room internals under `src/craft/`:

- Desk book layout & pixel runes: `desk-book.ts`, `runes.ts`
- Camera zoom, map pan/zoom, search magnifier: `opening.ts`, `map-view.ts`, `magnifier.ts`
- Night palette, wood wall & plaques, vines/lights/crystals, pixel icons: `night.css`, `timber.ts`, `decor.ts`, `icons.ts`

## Using Inside an Existing Astro Site

To mount the study room as a page inside an existing Astro blog, reuse `src/craft/Room.astro`:

1. Pass `theme`, newest-first `entries`, and optional `friends` to `<Room>` (use the `tracking` slot for analytics scripts if needed).
2. Format your posts with `normalizePost(frontmatter, url, minutes)`. Opening a post inside the room fetches its same-origin URL and pulls `.reading .prose` out of the HTML, so keep that selector around your article body on standalone post pages.
3. Format friend links with `normalizeFriends(data)`, which handles flat lists or `{ list }` groups and maps `title/name`, `url/link`, `logo/avatar`, and `desc/description/bio` (types live in `src/craft/config.ts` and `src/craft/catalog.ts`).

> Config grouping and author profile fields were inspired by [Fuwari](https://github.com/saicaca/fuwari/blob/main/src/config.ts); pagination and feature toggles were inspired by [AstroPaper](https://github.com/satnaing/astro-paper/blob/main/astro-paper.config.ts).
