# AstroCraft

A Minecraft-inspired pixel art static blog theme built with Astro.

🌏 **English** / [简体中文](docs/README.zh-CN.md)

[Use this template](https://github.com/txgde-space/astro-craft/generate) · [Gallery](#gallery) · [Configuration guide](docs/configuration.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/snow-night.png">
  <img src="docs/valley-day.png" alt="AstroCraft home page with a windmill and a lakeside village" width="100%">
</picture>

[Windmill Valley · Day](docs/valley-day.png) · [Snowy Cabin · Night](docs/snow-night.png)

## Gallery

These screenshots use sample posts, projects and friends. Select an image to see it at full size.

<table>
  <tr>
    <td width="50%" align="center">
      <a href="docs/gallery/en/index.webp"><img src="docs/gallery/en/index.webp" alt="Browse recent posts by category, tag or year" width="100%"></a><br>
      <strong>Post index</strong>
    </td>
    <td width="50%" align="center">
      <a href="docs/gallery/en/reading.webp"><img src="docs/gallery/en/reading.webp" alt="A Markdown post with a collapsible outline and reading progress" width="100%"></a><br>
      <strong>Night reader</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="docs/gallery/en/map.webp"><img src="docs/gallery/en/map.webp" alt="Roads connect four blogs across snowy hills, forests and sand" width="100%"></a><br>
      <strong>Friend map</strong>
    </td>
    <td width="50%" align="center">
      <a href="docs/gallery/en/projects.webp"><img src="docs/gallery/en/projects.webp" alt="Three project frames with arrows to browse more projects" width="100%"></a><br>
      <strong>Project carousel</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="docs/gallery/en/cherry-day.webp"><img src="docs/gallery/en/cherry-day.webp" alt="Daylight through the window over Cherry Creek" width="100%"></a><br>
      <strong>Cherry Creek · Day</strong>
    </td>
    <td width="50%" align="center">
      <a href="docs/gallery/en/coast-night.webp"><img src="docs/gallery/en/coast-night.webp" alt="A lighthouse on the coast at night" width="100%"></a><br>
      <strong>Cape Lighthouse · Night</strong>
    </td>
  </tr>
</table>

## ✨ Features

- Automatic sitemap, robots.txt, structured data and social cards. Standalone Markdown images are centered between paragraphs.
- Built with Astro as a pure static site
- Interactive Canvas pixel art on the home page
- Automatic landscape layout on phones, with a short rotation hint, larger books and compact reading controls
- Pinch to frame the scene, tilt your phone for parallax and return to the same view after reading
- Switch between English and Simplified Chinese or add a language pack under `src/craft/locales/`.
- [Configure the reader, colors, motion and object positions](docs/configuration.md#display-and-interaction-settings). Analytics are opt-in.
- Post links open the reader directly. Browse `/posts/`, `/categories/`, `/tags/` or `/archives/`, read without JavaScript, or subscribe via `/rss.xml`.
- Light / dark mode with 4 built-in parallax window scenes
- Three-tier bookshelf (categories, tags, years) and instant search (`/`)
- Explore a procedurally generated friend map. Leave the seed empty for a new world on each visit or set a number to keep the same terrain.
- Showcase projects manually or sync from GitHub. The carousel adds arrows when there are more than three projects.
- Configure an online playlist to enable the jukebox.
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
2. Edit [`craft.config.ts`](craft.config.ts) to customize your site profile, friend links, and features (see the [Configuration Guide](docs/configuration.md); never put private keys or tokens in `craft.config.ts`). Tune the scene, colors, motion, reader, layout and components in [config/](config/). Set the post license in `license`. See the [migration table](docs/configuration.md#upgrading-from-earlier-versions) when upgrading.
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
