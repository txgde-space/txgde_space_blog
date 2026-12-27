# AstroCraft

A Minecraft-inspired pixel art static blog theme built with Astro.

🌏 **English** / [简体中文](docs/README.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/snow-night.png">
  <img src="docs/valley-day.png" alt="AstroCraft Preview" width="100%">
</picture>

## ✨ Features

- Automatic sitemap, robots.txt, structured data and social cards. Standalone Markdown images are centered between paragraphs.
- Built with Astro as a pure static site
- Interactive Canvas pixel-art study room on the home page
- Automatic landscape layout on phones, with a short rotation hint, larger books and compact reading controls
- Pinch to frame the room, tilt your phone for parallax and return to the same view after reading
- Switch between English and Simplified Chinese or add a language pack under `src/craft/locales/`.
- [Configure the reader, colors, motion and object positions](docs/configuration.md#display-and-interaction-settings). Analytics are opt-in.
- Post links open the reader in the room. Browse `/posts/`, `/categories/`, `/tags/` or `/archives/`, read without JavaScript, or subscribe via `/rss.xml`.
- Light / dark mode with 4 built-in parallax window scenes
- Three-tier bookshelf (categories, tags, years) and instant search (`/`)
- Zoomable friend-link map, project frames (manual or GitHub sync), and online playlist jukebox
- Collapsible table of contents with a saved desktop preference, local reading progress and browsing history
- Shared footer for posts, the envelope and the site board, configurable in `craft.config.ts`
- Drop-in directory discovery for custom scenes/components and single-file offline HTML export

## 🚀 Getting Started

1. [Generate a new repository](https://github.com/txgde-space/astro-craft/generate) from this template or clone it locally (requires **Node.js 24**):
   ```sh
   git clone https://github.com/txgde-space/astro-craft.git
   cd astro-craft
   npm ci
   npm run dev
   ```
2. Edit [`craft.config.ts`](craft.config.ts) to customize your site profile, friend links, and room features (see the [Configuration Guide](docs/configuration.md); never put private keys or tokens in `craft.config.ts`). Tune the room, colors, motion, reader, layout and components in [config/](config/). Set the post license in `license`. See the [migration table](docs/configuration.md#upgrading-from-earlier-versions) when upgrading.
3. Add or edit Markdown posts in `src/content/posts/`.
4. Update `site.url` in `craft.config.ts`, build with `npm run check`, and deploy `./dist/` to Vercel, Cloudflare Pages, Netlify, or any static host.

## 📝 Frontmatter of Posts

```yaml
---
title: My First Blog Post
date: '2026-04-08'
description: The first post on my new Astro blog.
categories: [Notes]
tags: [Astro, Blog]
draft: false
slug: first-post # Optional; defaults to filename if omitted
---
```

## ⚡ Commands

All commands are run from the root of the project:

| Command | Action |
| :--- | :--- |
| `npm ci` | Install dependencies |
| `npm run dev` | Start local dev server at `http://localhost:4321/` |
| `npm run check` | Run type checks and build the production site to `./dist/` |
| `npm run preview` | Preview the build locally before deploying |
| `npm run craft:audit` | Inspect discovered scenes, component states, and config references |
| `npm run craft:pack` | Bundle the built site and posts into `./dist/AstroCraft.html` |

## ✏️ Contributing & Credits

See the [Configuration Guide](docs/configuration.md) for configuration options and examples of custom scenes and components.

Inspired by [Astro](https://astro.build/), [Fuwari](https://github.com/saicaca/fuwari), [AstroPaper](https://github.com/satnaing/astro-paper), and [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus).

## License

AstroCraft is available under the [MIT License](LICENSE). You can use, modify, and distribute the theme, including commercially. Keep the copyright and license notices with copies or substantial portions of the theme.

You choose the license for your own posts and media. Third-party dependencies and fonts retain their respective licenses.

<sub>AstroCraft is an independent, unofficial theme and is not affiliated with Mojang or Microsoft.</sub>
