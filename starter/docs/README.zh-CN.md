# AstroCraft

基于 Astro 开发的《我的世界》像素风静态博客主题。

🌏 [English](../README.md) / **简体中文**

[使用此模板](https://github.com/txgde-space/astro-craft/generate) · [图廊](#图廊) · [配置指南](configuration.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="gallery/zh-CN/snow-night.png">
  <img src="gallery/zh-CN/valley-day.png" alt="AstroCraft 首页，窗外是风车和湖畔村庄" width="100%">
</picture>

[风车湖谷 · 日间](gallery/zh-CN/valley-day.png) · [雪松木屋 · 夜间](gallery/zh-CN/snow-night.png)

## 图廊

以下截图使用示例文章、项目和友链。点击图片可查看原图。

<table>
  <tr>
    <td width="50%" align="center">
      <a href="gallery/zh-CN/index.webp"><img src="gallery/zh-CN/index.webp" alt="按分类、标签或年份浏览最新文章" width="100%"></a><br>
      <strong>文章索引</strong>
    </td>
    <td width="50%" align="center">
      <a href="gallery/zh-CN/reading.webp"><img src="gallery/zh-CN/reading.webp" alt="Markdown 正文、可折叠目录和阅读进度" width="100%"></a><br>
      <strong>夜间阅读</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="gallery/zh-CN/map.webp"><img src="gallery/zh-CN/map.webp" alt="四个示例站点分布在雪山、森林和沙地之间" width="100%"></a><br>
      <strong>友链地图</strong>
    </td>
    <td width="50%" align="center">
      <a href="gallery/zh-CN/projects.webp"><img src="gallery/zh-CN/projects.webp" alt="聚焦项目展示框，左右箭头可切换项目" width="100%"></a><br>
      <strong>项目展示</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="gallery/zh-CN/cherry-day.webp"><img src="gallery/zh-CN/cherry-day.webp" alt="白天窗外的樱花树和溪谷" width="100%"></a><br>
      <strong>樱花溪谷 · 日间</strong>
    </td>
    <td width="50%" align="center">
      <a href="gallery/zh-CN/coast-night.webp"><img src="gallery/zh-CN/coast-night.webp" alt="夜色下的海岸与灯塔" width="100%"></a><br>
      <strong>海岬灯塔 · 夜间</strong>
    </td>
  </tr>
</table>

## ✨ 功能特性

- 自动生成站点地图、robots.txt、结构化数据与分享卡片。单独占一行的 Markdown 图片自动居中。
- 基于 Astro 构建，无需后端与数据库
- 用 Canvas 绘制的交互式像素风首页
- 手机打开首页即横屏，竖屏时显示转向提示，放大书页并收紧阅读工具栏
- 手机倾斜产生视差，双指可缩放和平移场景，合书后保留打开前的视角
- 在页面右上角切换简体中文和英文，支持从 `src/craft/locales/` 自动发现新语言包
- [自定义阅读器、配色、动效与物件位置](configuration.zh-CN.md#外观与交互配置)，访问统计默认关闭
- 文章链接直达正文，支持目录、分类、标签和年度归档。禁用 JavaScript 仍可阅读，也可通过 `/rss.xml` 订阅。
- 日间 / 夜间模式切换，内置 4 套动态视差窗景
- 按分类、标签、年份整理的藏书架与 `/` 快捷键搜索
- 友链地图可拖动探索，村庄按当地地形选址。种子留空时每次刷新会生成新地图，填入整数即可固定地形。
- 手动选择项目或从 GitHub 同步，超过三个项目时显示轮播箭头。
- 配置在线歌单后启用唱片机。
- 文章目录可收起，桌面端记住展开状态，本地记录阅读进度与浏览足迹
- 文章、信封和站点木牌共用页脚，在 `craft.config.ts` 的 `footer` 中统一设置
- 窗景与组件目录自动发现，支持导出单文件离线 HTML

## 🚀 快速开始

1. [使用此模板](https://github.com/txgde-space/astro-craft/generate)创建新仓库，或直接克隆到本地（需 **Node.js 24**）：
   ```sh
   git clone https://github.com/txgde-space/astro-craft.git
   cd astro-craft
   npm ci
   npm run dev
   ```
2. 编辑根目录的 [`craft.config.ts`](../craft.config.ts) 自定义站点信息、友链与场景开关（完整说明见[配置指南](configuration.zh-CN.md)，请勿在配置中填入私钥或密码）。在 [config/](../config/) 中按需调整场景、配色、动效、阅读器、布局和组件。主文件中的 `license` 控制文章末尾的许可链接。升级前请看[迁移表](configuration.zh-CN.md#从旧版升级)。
3. 在 `src/content/posts/` 下新建或编辑 Markdown 文章。
4. 部署前修改 `craft.config.ts` 中的 `site.url`，使用 `npm run check` 构建并将 `dist` 目录发布到 Vercel、Cloudflare Pages、Netlify 等静态托管平台。

## 📝 文章 Frontmatter

```yaml
---
title: 我的第一篇博客
date: '2026-04-08'
description: 新博客的第一篇文章。
categories: [随笔]
tags: [Astro, 博客]
draft: false
slug: first-post # 可选，省略时默认使用文件名作为路径
---
```

## ⚡ 指令

在项目根目录执行以下命令：

| 指令 | 说明 |
| :--- | :--- |
| `npm ci` | 安装依赖 |
| `npm run dev` | 启动本地开发服务器（`http://localhost:4321/`） |
| `npm run check` | 运行类型检查并构建生产静态站点至 `./dist/` |
| `npm run preview` | 在本地预览构建结果 |
| `npm run craft:audit` | 检查已识别的窗景、组件状态及失效配置引用 |
| `npm run craft:pack` | 构建后打包生成单文件离线版 `./dist/AstroCraft.html` |

## ✏️ 开发与致谢

组件配置、自定义窗景与扩展示例请查看[配置指南](configuration.zh-CN.md)。

感谢 [Astro](https://astro.build/)、[Fuwari](https://github.com/saicaca/fuwari)、[AstroPaper](https://github.com/satnaing/astro-paper) 与 [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus)。

## 开源许可

AstroCraft 采用 [MIT 许可证](../LICENSE)。你可以使用、修改和分发主题，也可以用于商业项目。分发主题副本或其中的实质性部分时，请保留版权声明和许可声明。

你可以自行决定原创文章和图片的授权方式。第三方依赖和字体沿用各自的许可证。

<sub>AstroCraft 为非官方独立创作主题，与 Mojang 或 Microsoft 无关。</sub>
