# Astro Theme Craft

一个使用 Astro 生成静态页面的像素书房博客。首页是可交互的书房，文章另有独立网址、纯文字目录和 RSS。无需数据库。目标部署位置为域名根路径。

## 跑起来

使用 Node.js 24，在项目根目录执行下列命令。

```sh
npm ci
npm run dev
```

编辑 `craft.config.ts`，把 `site.url` 改成自己的完整域名，把站名、资料和示例链接换成自己的。首次部署前替换或删除 `src/content/posts/` 下的示例。执行 `npm run check` 检查类型并构建，发布 `dist/` 目录即可。用 `npm run preview` 查看构建结果。

## 站点配置

站点配置由 `defineCraftConfig` 校验。必填项只有 `site.title` 与 `site.url`。例如下面是最小的双入口书房。

```ts
import { defineCraftConfig } from './src/craft/config.ts';

export default defineCraftConfig({
  site: { title: '山间藏书室', url: 'https://example.org' },
  scene: { hotbar: ['book', 'shelf'], pins: ['book'], lighting: 'auto' },
  features: { music: false, map: false },
});
```

| 配置 | 作用 |
| --- | --- |
| `site` | `title` 同时用于窗口标题与书房招牌。可设 `description`、`lang`、`favicon`。lang 设置页面语言标记，界面文案为简体中文。 |
| `profile` | `name`、`avatar`、`bio` 与 `links: [{ name, url }]` 显示在站长来信中。 |
| `navigation` | `home` 是右上角的外部主页入口，`rss` 是订阅地址，`exchange` 是友链申请地址。可用 `links` 给站长来信增加项目、留言板等自定义链接。 |
| `posts` | `perPage` 每页 1–30 篇，默认 6。每层最多展示 `shelfSize` 本，范围 1–8。完整索引保留所有标签。`historyLimit` 保留最近 1–500 篇，默认 30。 |
| `features` | 用下表中的道具 ID 开关对应入口。默认开启。已有场景装饰可能保留。关闭归档等入口不会删除文章或限制访问。 |
| `scene` | `lighting` 为 day、night 或 auto，auto 跟随首次打开时的系统配色。读者的选择优先。`parallax` 控制鼠标视差。`hotbar` 与 `pins` 分别排列底部道具和场景标牌。用 `labels: { book: '目录' }` 改显示文字。 |
| `friends` | 每项为 `{ name, link, avatar?, description? }`。按数组顺序自动分配地标。横版每张最多四处，窄屏竖版两处。 |
| `music` | `volume` 为 0–1。`loop` 控制歌单循环。`allowLocal` 允许读者选择本地文件，只在当前页面播放。若关闭本地文件且歌单为空，自动关闭唱片机。 |

| 道具 ID | 场景入口 | 道具 ID | 场景入口 |
| --- | --- | --- | --- |
| shelf | 书架分类与标签 | archive | 抽屉归档 |
| book | 桌上新帖目录 | map | 墙上友链地图 |
| chest | 收藏箱 | compass | 随机读一篇 |
| clock | 阅读足迹 | letter | 关于、社交与订阅 |
| music | 唱片机 | | |

数字 1–9 按实际快捷栏顺序分配。标牌与快捷栏可分别留空。问号打开全部已启用的道具，按 / 搜索，Esc 关闭。读者的收藏、足迹、阅读位置和昼夜设置保存在本机浏览器。足迹可以在座钟中清空。

## 写文章

在 `src/content/posts/` 新建一个 Markdown 文件，子目录也会被读取。网址为 `/posts/文件名/`，可用唯一的 `slug` 覆盖文件名。日期请使用 ISO 格式，带时间时建议写明时区。

```md
---
title: 风车旁的小路
date: '2025-05-04'
categories: [旅行]
tags: [徒步, 湖畔]
description: 记下沿途所见。
draft: false
---

从这里开始写正文。
```

日期还可写为 `published`、`pubDate` 或 `pubDatetime`。支持 `category` 或 `categories`，标签可填单个字符串或数组。简介也可用 `summary` 或 `excerpt`。草稿不会进入构建。模板不需要短标题、手工书脊或每篇文章的配图配置。

## 音乐和资源

把拥有使用权的音频放到 `public/music/`，在配置中添加如下歌单项。模板不附带音乐，播放由读者主动触发。

```ts
music: {
  allowLocal: true, volume: 0.35, loop: true,
  tracks: [{ title: '湖畔', artist: '演奏者', src: '/music/lake.mp3' }],
},
```

站内静态文件从 `public/` 根目录引用，路径以 / 开头。也可以填写完整的 HTTP 或 HTTPS 地址。联系链接支持 mailto。配置及内容会进入网页，请勿放入私钥或访问令牌。

构建后执行 `npm run craft:pack -- ./Craft.html` 可生成单文件演示，包含文章、主题、站内头像和常用格式的站内音频。外链、RSS 与正文引用的图片仍需原站或网络。站内音频会增加文件大小。

## 接入现有 Astro 项目

复用 `src/craft/Room.astro` 组件，传入 `theme` 与按新到旧排列的 `entries`，可传入 `friends` 覆盖配置。文章通过 `normalizePost(frontmatter, url, minutes)` 转为统一数据。内容页的 HTML 需提供 `.reading .prose`，书房在打开文章时按同源 URL 加载。可在 `tracking` 插槽放入自己的统计组件。模板默认没有统计脚本。

`normalizeFriends(data)` 接受普通数组或包含 `list` 的分组数组，兼容 `title/name`、`url/link`、`logo/avatar`、`desc/description/bio`。配置和数据类型见 `src/craft/config.ts` 与 `src/craft/catalog.ts`。本模板支持常见字段映射，其他主题的专用组件、插件与整份配置文件需要另行适配。

站点分组与作者资料的设计参考了 [Fuwari 的配置](https://github.com/saicaca/fuwari/blob/main/src/config.ts)。配置入口、分页和开关的设计参考了 [AstroPaper 的配置](https://github.com/satnaing/astro-paper/blob/main/astro-paper.config.ts)。
