<div align="center">

# AstroCraft

**A Minecraft-inspired interactive pixel art blog theme for Astro.**<br>
把博客装进一间可交互的《我的世界》像素风书房。

[使用此模板](https://github.com/txgde-space/astro-craft/generate) · [快速上手](#-快速上手) · [核心配置](#-核心配置) · [详细配置文档](docs/configuration.md) · [部署](#-构建与部署)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/snow-night.png">
  <img src="docs/valley-day.png" alt="AstroCraft 像素书房，左侧书架按分类、标签和年份排列，桌上摊着一本书，右墙挂着友人地图" width="100%">
</picture>

<sub>预览图跟随系统配色切换 · <a href="docs/valley-day.png">湖谷（日间）</a> / <a href="docs/snow-night.png">雪林（夜间）</a></sub>

</div>

<br>

**AstroCraft** 是一款基于 Astro 构建的静态博客主题。推开书房的门，翻开桌上摊着的书，就能读到最近的更新。想找一篇旧文，去左边的书架上抽一本书。右墙挂着友人地图和项目展示框，点一下窗户，还能把湖畔的风车换成海边的灯塔。

每篇文章都有独立的静态网址。喜欢直接看列表的读者可以访问 `/posts/`，也可以通过 `/rss.xml` 订阅更新。

## ✨ 特性

- **在书架上找文章**　点「藏书架」看整架，点木牌聚焦分类、标签或年份。点具体书脊才会抽出那本书。右下角可查看完整书目，书架上放不下的标签也能找到。
- **搜索与阅读进度**　按 `/` 搜索标题、摘要、分类和标签，按 `Esc` 关闭面板或返回全景。正文目录由 Markdown 标题生成，当前浏览器会记住阅读位置。
- **窗景与昼夜**　内置风车湖谷、樱花溪谷、雪松木屋和海岬灯塔。可固定一景或随机选景，支持昼夜切换，并尊重系统的「减少动态效果」偏好。
- **按需启用的道具**
  - **友人地图与信封**　拖动地图，双指捏合或按住 `Ctrl` 滚动鼠标滚轮缩放。信封可以打开指定文章，例如交换友链指南。
  - **项目展示框**　手动挑选项目，或在构建时读取 GitHub 公开仓库。超过三个项目时显示切换箭头。
  - **网络唱片机**　配置在线歌单接口后，唱片机才会出现在桌面。
- **Markdown 写作**　主题自动读取文章头部的分类、标签和日期来生成书脊，无需再为每篇文章拟一个短标题。
- **离线阅读**　构建后可将书房和文章正文打包成单个 HTML 文件，外部图片和在线歌单仍需联网。
- **目录自动发现**　按约定新建窗景或组件目录，构建时自动加载。详见[窗景接口](docs/configuration.md#窗景)和[组件示例](docs/configuration.md#新增一个可点击的组件)。

## 🚀 快速上手

准备好 **Node.js 24.x** 和 **npm**。点击 **[Use this template](https://github.com/txgde-space/astro-craft/generate)** 创建自己的博客仓库，或直接克隆模板在本地体验。

```bash
git clone https://github.com/txgde-space/astro-craft.git
cd astro-craft
npm ci
npm run dev
```

打开 [本地书房](http://localhost:4321/)。试着在 [`craft.config.ts`](craft.config.ts) 中把 `scene.window` 改成 `'snow'`，保存后看看窗外的变化。

## ⚙ 核心配置

先打开根目录的 [`craft.config.ts`](craft.config.ts)，改好这三处就可以开始写作。

1. **填写站点与个人信息**　设置 `site.title`、`site.url` 和 `profile`。头像等静态资源放在 `public/`，例如 `public/avatar.png` 在配置中写作 `/avatar.png`。将 `site.showTitleIcon` 设为 `false` 可隐藏站名前的方块图标。
2. **替换示例数据**　更新示例文章、友链、项目和建站时间。如果删除了示例友链指南，请将 `letter.url` 改为另一篇文章的站内永久链接，或删除整个 `letter` 配置以隐藏信封。
3. **选择要展示的道具**　在 `features` 中关闭不需要的道具。例如 `features: { cat: false }` 会隐藏窗台上的猫。

> [!WARNING]
> 主题配置会进入公开的静态网页。请勿在 `craft.config.ts` 中填写私密令牌或密码。

完整字段、网络歌单格式、自绘窗景和新增交互组件的方法见 **[配置与扩展指南](docs/configuration.md)**。

## ✍️ 写作与目录结构

在 [`src/content/posts/`](src/content/posts/) 下新建 `first-walk.md`，写入下面的内容。

```markdown
---
title: 沿着湖岸走
date: '2026-04-08'
categories: [随笔]
tags: [春天, 徒步]
description: 从木屋出发，沿湖走到对面的风车。
draft: false
slug: first-walk
---

## 过桥

桥上的雪还没有化。远处的风车已经转了起来。
```

保存后，打开 [文章目录](http://localhost:4321/posts/) 或直接访问 [这篇文章](http://localhost:4321/posts/first-walk/)。将 `draft` 设为 `true` 可隐藏草稿。省略 `slug` 时使用文件名生成网址，显式设置唯一的 `slug` 可以在文件改名后保留原链接。

```text
.
├── public/                  # 头像、图标等静态资源
├── src/
│   ├── content/posts/       # Markdown 文章
│   ├── craft/
│   │   ├── components/      # 道具、面板和交互组件
│   │   └── scenery/         # 独立窗景
│   └── pages/posts/         # 独立文章页与纯文字目录页
├── docs/                    # 预览图和详细配置文档
└── craft.config.ts          # 主题配置
```

## 📦 构建与部署

部署前，将 [`craft.config.ts`](craft.config.ts) 中的 `site.url` 设为正式站点的完整网址，例如 `https://blog.example.com`。模板按域名根路径生成资源和文章链接。若要部署到子目录，需要先调整路径配置和链接生成逻辑。

### 常用命令

| 命令 | 用途 |
| :--- | :--- |
| `npm run dev` | 启动本地开发服务器 |
| `npm run craft:audit` | 检查已发现的窗景、组件、启用状态和失效引用 |
| `npm run check` | 执行 Astro 类型检查并构建静态站点，输出到 `dist/` |
| `npm run preview` | 在本机预览构建结果 |
| `npm run craft:pack` | 构建后生成单文件离线版 `dist/AstroCraft.html` |

### 静态托管平台配置

在 Vercel、Cloudflare Pages 或 Netlify 导入仓库时，使用以下构建参数。

| 设置 | 值 |
| :--- | :--- |
| Node.js 版本 | `24` |
| 安装命令 | `npm ci` |
| 构建命令 | `npm run check` |
| 输出目录 | `dist` |

发布后，访问首页、`/posts/` 和 `/rss.xml`，确认书房、文章目录和订阅源都能打开。

## 🤝 参与开发与致谢

开发约定见 [AGENTS.md](AGENTS.md)，提交信息遵循 [Conventional Commits 规范](AGENTS.md#git-提交规范)。提交涉及书房交互或视觉变化的 PR 时，请附上复现步骤、窗口尺寸和昼夜模式，方便对照测试。

感谢 [Astro](https://astro.build/)、[Fuwari](https://github.com/saicaca/fuwari)、[AstroPaper](https://github.com/satnaing/astro-paper) 和 [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) 提供的工具与主题设计参考。

---

<sub>AstroCraft 是独立创作的非官方主题，与 Mojang 或 Microsoft 无关联。</sub>
