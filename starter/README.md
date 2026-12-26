<div align="center">

# AstroCraft

**A Minecraft-inspired pixel art blog theme for Astro.**<br>
一款受《我的世界》启发的像素风 Astro 博客主题。

[使用此模板](https://github.com/txgde-space/astro-craft/generate) · [快速开始](#快速开始) · [写第一篇文章](#写第一篇文章) · [配置指南](docs/configuration.md) · [扩展组件](docs/configuration.md#组件与自动发现) · [部署](#部署)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/snow-night.png">
  <img src="docs/valley-day.png" alt="像素书房，左侧是分类书架，窗外是风车湖谷或雪夜木屋，桌上摊着一本书，右墙挂着友人地图" width="100%">
</picture>

[湖谷 · 白天](docs/valley-day.png) &nbsp; / &nbsp; [雪林 · 夜晚](docs/snow-night.png)

</div>

## 走进书房

点桌上的书，镜头会推近，几页符文翻过后就是最近更新。想找旧文章，去左边的书架抽一本书。书脊上的分类、标签和年份都来自 Markdown，写作时无需再给每篇文章起一个短标题。

| 看看这里 | 可以做什么 |
| --- | --- |
| 书架和桌书 | 按分类、标签、年份或发布时间找文章。阅读时可按标题跳转，悬停预览相邻文章的标题。 |
| 放大镜和时钟 | 搜索文章，回到最近读过的内容。阅读位置保存在当前浏览器。 |
| [窗户](docs/configuration.md#窗景) | 在风车湖谷、樱花溪谷、雪松木屋和海岬灯塔之间切换。可以随机选景，也可以固定一景。 |
| 地图和[信封](docs/configuration.md#信封) | 拖动、捏合或按住 Ctrl 滚轮缩放友人地图。信封可以打开一篇指定文章。 |
| [展示框](docs/configuration.md#项目展示框) | 自选项目或在构建时读取 GitHub。超过三个项目时出现翻页箭头。 |
| [唱片机](docs/configuration.md#网络唱片机) | 配置网络歌单后才会出现。 |

按 `/` 搜索，按 `Esc` 合上书本或地图。书房支持昼夜切换和系统的减少动态效果偏好。文章另有独立网址、[纯文字目录](src/pages/posts/index.astro)和 RSS。

## 快速开始

准备好 **Node.js 24** 和 npm，然后运行

```sh
git clone https://github.com/txgde-space/astro-craft.git
cd astro-craft
npm ci
npm run dev
```

打开 [本地书房](http://localhost:4321/)。先试着在 [craft.config.ts](craft.config.ts) 的 `scene` 中将 `window` 改为 `'snow'`，保存后就能看到窗外的雪松。

## 写第一篇文章

在 [src/content/posts/](src/content/posts/) 新建 `first-walk.md`。

```md
---
title: 沿着湖岸走
date: '2026-04-08'
categories: [旅行]
tags: [春天, 徒步]
description: 从木屋出发，沿湖走到对面的风车。
---

## 过桥

桥上的雪还没有化。远处的风车已经转了起来。
```

文章会出现在 [最新文章](http://localhost:4321/) 和 [文章目录](http://localhost:4321/posts/)，永久链接为 [本地文章页](http://localhost:4321/posts/first-walk/)。设置 `draft: true` 可暂时隐藏。需要长期保留链接时，用唯一的 `slug` 固定地址。

## 换成你的博客

1. 在 [craft.config.ts](craft.config.ts) 填写 `site.title`、`site.url` 和 `profile`。头像放到 `public/`，例如 `public/avatar.png` 对应 `/avatar.png`。
2. 替换示例文章、友链、项目和建站时间。删除示例友链指南时，记得同步修改或移除 `letter.url` 所在的 `letter` 配置。
3. 在 `features` 中关闭不需要的道具。想自己绘制窗景或增加物件，参考 [窗景接口](docs/configuration.md#窗景) 和 [组件示例](docs/configuration.md#新增一个可点击的组件)。每个扩展一个目录，构建时自动发现。

配置会随静态网页发布，请勿填写令牌或密码。完整字段、网络歌单格式和现有项目接入方式见 [配置指南](docs/configuration.md)。

## 部署

将 `site.url` 设为最终站点的完整域名，例如 `https://blog.example.com`。当前模板按域名根路径生成资源和文章链接。使用子目录部署前需要调整路径。

| 命令 | 用途 |
| --- | --- |
| `npm run craft:audit` | 查看已发现的窗景、组件、启用状态和失效引用 |
| `npm run check` | 执行 Astro 类型检查并构建静态站点 |
| `npm run preview` | 在本机查看刚生成的站点 |
| `npm run craft:pack` | 构建后将书房与正文打包为单个 HTML，外部图片和歌单仍需联网 |

在静态托管平台选择 **Node.js 24**，安装命令填 `npm ci`，构建命令填 `npm run check`，输出目录填 `dist`。发布后检查首页、`/posts/` 和 `/rss.xml`。

## 参与开发

开发约定见 [AGENTS.md](AGENTS.md)。提交信息遵循 [Conventional Commits 规范](AGENTS.md#git-提交规范)。提交交互改动时，请附上复现步骤、窗口尺寸和昼夜模式，方便对照测试。

感谢 [Astro](https://astro.build/)、[Fuwari](https://github.com/saicaca/fuwari)、[AstroPaper](https://github.com/satnaing/astro-paper) 和 [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) 提供的工具与主题设计参考。AstroCraft 是独立创作的非官方主题，与 Mojang 或 Microsoft 无关联。
