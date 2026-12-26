# AstroCraft 配置指南

一个使用 Astro 生成静态页面的像素书房博客。首页是可交互的书房，文章另有独立网址、纯文字目录和 RSS。无需数据库。目标部署位置为域名根路径。

## 跑起来

使用 Node.js 24，在项目根目录执行下列命令。

```sh
npm ci
npm run dev
```

编辑 `craft.config.ts`，把 `site.url` 改成自己的完整域名，把站名、资料和示例链接换成自己的。首次部署前替换或删除 `src/content/posts/` 下的示例。执行 `npm run check` 检查类型并构建，发布 `dist/` 目录即可。用 `npm run preview` 查看构建结果。

## 站点配置

站点配置在 `src/craft/theme.ts` 由 `defineCraftConfig` 校验。必填项只有 `site.title` 与 `site.url`。例如下面是带 RSS 订阅入口的书房。

```ts
import type { CraftConfig } from './src/craft/config.ts';

export default {
  site: { title: '山间藏书室', url: 'https://example.org' },
  navigation: { rss: '/rss.xml' },
  scene: { pins: ['book'], lighting: 'auto' },
  features: { music: false, map: false },
} satisfies CraftConfig;
```

| 配置 | 作用 |
| --- | --- |
| `site` | `title` 同时用于窗口标题与书房招牌。可设 `description`、`lang`、`favicon`。将 `showTitleIcon` 设为 `false` 可单独隐藏书房站名前的方块图标，默认显示。lang 设置页面语言标记，界面文案为简体中文。 |
| `projects` | 地图上方的展示架每次显示最多三个项目，可手选或从 GitHub 获取。 |
| `siteInfo` | 在地图下显示木牌，可配置建站时间、访问统计与备案链接。删除此项可隐藏木牌。 |
| `profile` | `name`、`avatar`、`bio` 与 `links: [{ name, url }]` 显示在「关于我」中。 |
| `navigation` | `rss` 是订阅地址。可用 `links` 给「关于我」增加项目、留言板等自定义链接。 |
| `posts` | `perPage` 每页 1–30 篇，默认 6。每层最多展示 `shelfSize` 本，范围 1–8。完整索引保留所有标签。`historyLimit` 保留最近 1–500 篇，默认 30。 |
| `features` | 用下表中的道具 ID 开关对应入口。唱片机需要接口，木牌需要 `siteInfo`，展示框需要项目数据，其余入口默认开启。装饰可以单独开关。关闭归档等入口不会删除文章或限制访问。 |
| `scene` | `lighting` 为 day、night 或 auto，auto 跟随首次打开时的系统配色。读者的选择优先。设置 `loading: false` 可以跳过世界生成动画。`parallax` 控制鼠标视差。`linkBar` 控制底部链接，`pins` 控制场景标牌。用 `labels: { book: '目录' }` 改显示文字。`labels.map` 同时设置地图标牌、悬停提示和标题，默认显示「Steves & Alexs」。 |
| `friends` | 每项为 `{ name, link, avatar?, description? }`。以作者头像为中心，向每个好友地标单独连线。未设置头像时回退到站点图标或首字。所有地标都在同一张可缩放的地图上。 |
| `music` | 配置 `api` 后显示唱片机。`volume` 范围 0–1，`loop` 控制歌单循环。`features.music: false` 可强制隐藏。 |

| 道具 ID | 场景入口 | 道具 ID | 场景入口 |
| --- | --- | --- | --- |
| shelf | 书架分类与标签 | archive | 抽屉归档 |
| book | 桌上新帖目录 | map | 墙上友链地图 |
| compass | 关于我、社交与订阅 | clock | 阅读足迹 |
| letter | 拆信阅读指定文章 | music | 唱片机 |
| search | 桌面放大镜与 / 快捷键 | notice | 站点信息 |
| projects | 项目展示架和完整列表 | | |

桌书左页是一幅小屋插画，右页是 `src/craft/runes.ts` 绘制的像素符文。点击后镜头推近，从符文页开始连续翻过五页，露出最新文章目录。关闭时沿原路翻回。桌书的排版和镜头投影在 `src/craft/desk-book.ts` 中维护。点「藏书架」聚焦整架，点三层木牌或归档抽屉聚焦对应层。点右下角按钮可查看完整书目或该层全部分组。只有点具体书脊时，才会从对应位置抽出那本书并打开。按 Esc 可中止，启用系统减少动态效果时会直接显示目录。

阅读和查看地图时镜头停在近景，关闭面板后自动回到全景。手动缩放后可点「全景」或按 Esc 复位。关闭书籍时，书架上的书放回原位，桌面上的书随镜头缩回原位。地图打开后会自动取景以显示全部友链。双指捏合或按住 Ctrl 滚动鼠标滚轮可缩放地图，拖动可平移，点「全图」复位。

右上角默认显示昼夜切换与全屏按钮。昼夜切换同时改变书房、桌书与阅读面板的配色。灯笼与蜡烛在夜间点亮。设置 `features.search: false` 会同时关闭桌面放大镜与搜索快捷键。地图手势、放大镜、开合动画与夜间配色分别在 `src/craft/` 下的 `map-view.ts`、`magnifier.ts`、`opening.ts` 和 `night.css` 中维护。

书房阅读界面左侧按 Markdown 的一级至六级标题生成目录，点标题可跳转到右侧正文的相应章节，滚动时目录会高亮当前章节。窄屏点「目录」展开，选中章节后自动收起。没有小标题时正文占满阅读区。「上一篇」和「下一篇」按当前列表顺序翻阅，悬停或用键盘聚焦可预览标题。

显式设置 `scene.hotbar` 可恢复旧版道具栏和数字快捷键，取代链接栏。点第二层木牌后选择「全部标签」浏览完整标签列表，点放大镜或按 / 搜索，Esc 关闭。读者的足迹、阅读位置和昼夜设置保存在本机浏览器。足迹可以在日月钟中清空。

## 组件与自动发现

在项目根目录执行 `npm run craft:audit` 列出窗景、组件、条件启用状态、可移动性和配置中引用的未安装项目。自动发现发生在开发和构建阶段。新增或移走目录后重新构建并发布静态站点。包是可执行代码，请先审查来源。

```ts
// 以下字段放进 craft.config.ts 的默认导出对象
features: { cat: false, dust: false },
components: {
  pot: { offset: [6, 0], order: 15, settings: { day: '你好，旅行者！' } },
},
scene: {
  window: 'random',
  toolbar: ['lamp', 'full'],
  labels: { pot: '蓝花' },
},
```

- `features` 用目录名开关组件。`components` 中的 `offset` 是参考画布上向右和向下的像素数，命中区域一起移动。`order` 控制同层绘制顺序，数值越大越靠前。`settings` 的可用字段由组件定义。
- 常用装饰包括 `cat`、`pot`、`vines`、`lantern`、`wall-light`、`candles`、`ink`、`dust`、`crystal`。桌面 `table` 和木墙 `wall` 可单独替换或隐藏。关闭桌面不会连带关闭桌上的物品。
- `lamp` 和 `full` 控制工具按钮，`links` 控制默认链接栏。省略 `scene.toolbar` 或 `scene.pins` 时按组件声明的顺序展示，显式数组只显示列表中的入口。删除目录后对应入口自动消失，审查命令会提示清理旧引用。
- 固定在镜头上的书架、归档、桌书、信封、地图以及墙和桌面的整体位置不能直接偏移。自定义纹理、绘制和新交互需要编写组件代码。

### 新增一个可点击的组件

新建 `src/craft/components/guestbook/index.ts`。目录名使用小写字母开头，后续可含数字和连字符。

```ts
import type { CraftComponent } from '../../component';

export default {
  label: '留言簿',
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

在同一目录新建 `Panel.astro`，写入 `<p>欢迎来信。</p>`。点击物品时会打开该面板。需要常驻内容时增加 `Overlay.astro`。两种文件都能通过 `Astro.props` 读取 `id`、`settings`、`theme` 和 `entries`。组件行为、配置与验证流程见 [AGENTS.md](../AGENTS.md)。

## 窗景

在 `craft.config.ts` 的 `scene` 里设置 `window`。每次进入页面时选一次，加载画面与书房共用这次选择。切换昼夜、开合书本、缩放和调整窗口大小都保留原景。

| 写法 | 效果 |
| --- | --- |
| `window: 'random'` | 默认从全部窗景随机选取 |
| `window: 'snow'` | 固定雪景，关闭点窗切换 |
| `window: ['cherry', 'coast', 'valley']` | 只在指定范围随机，点窗按列表顺序循环 |

可选多景时，点击或轻触窗户就能换景。刷新会避开本标签页刚显示的窗景。浏览器禁止访问会话存储时仍会随机，但可能相邻重复。空列表、重复项或错误名称会在构建时提示。

| 名称 | 文件 | 细节 |
| --- | --- | --- |
| 风车湖谷 | `valley/index.ts` | 转动的风车、帆船与萤火虫 |
| 樱花溪谷 | `cherry/index.ts` | 落樱、拱桥和塔楼 |
| 雪松木屋 | `snow/index.ts` | 飘雪、炊烟与夜间极光 |
| 海岬灯塔 | `coast/index.ts` | 海鸥、波光和夜间扫过海面的灯光 |

所有窗景位于 `src/craft/scenery/`。新增场景时复制一个目录，例如 `snow/`，改名为 `desert/`，在新目录的 `index.ts` 中默认导出满足 `WindowScene` 的对象。构建时自动识别，随机模式自动纳入候选。移除目录后请清理固定选项或候选列表中的同名引用。对象包含中文名 `title`、按昼夜缓存的三层静景 `sky`、`distant`、`near`，以及每帧绘制的 `animate(c, t, night)`。静景函数接收画布上下文和昼夜标志。参考画布为 640 × 360，窗框内为 x=190–453、y=37–222，远景和近景画布高 300。请为视差向四边多画一些，主要景物放在窗框中央。动画时间 `t` 以秒计，系统偏好减少动态效果时停在第 0 秒。

## 信封

在 `craft.config.ts` 中填写一篇已发布文章的站内路径。示例配置指向 `src/content/posts/friend-guide.md`，发布前请更换正文中的邮箱和网址。

```ts
letter: { url: '/posts/friend-guide/' },
```

标题默认取自 Markdown 的 `title`，也可以用 `label` 自定义。路径使用 `/posts/<slug>/`，未填写 `slug` 时使用文件名（去掉 .md）。例如把信封改为欢迎信，只需将路径改成 `/posts/welcome/`。文章按路径匹配，重新排序不会改变内容。构建时会把正文写入书房和单文件版。重复或不存在的路径会报错。

删除 `letter` 或设置 `features.letter: false` 会隐藏信封。指南针单独由 `features.compass` 控制，个人介绍来自 `profile`。

## 项目展示框

在 `craft.config.ts` 中按顺序填写 `projects.items`。木牌优先显示 `label`，建议用四个汉字以内的短名。悬停或用键盘聚焦时会显示完整名称和简介。点击展示框即可打开对应网址。删除 `projects` 或设置 `items: []` 可隐藏展示架。

```ts
projects: {
  items: [
    { name: 'Lake Journal', label: '湖畔手记', url: '/posts/', icon: 'book', description: '旅行记录与读书笔记' },
    { name: 'Lake Tools', label: '小工具', url: 'https://example.org/tools/', icon: 'circuit' },
  ],
},
```

点「项目展示」可一次查看全部项目。标牌由 `scene.pins` 中的 `projects` 控制。展示架一次最多显示三个项目。超过三个时可点两侧箭头逐个循环切换，默认停留六秒后自动滑到下一个项目。鼠标悬停或键盘聚焦时暂停，启用系统减少动态效果时只能手动切换。`interval` 以秒为单位，设为 `0` 可关闭自动切换。`limit` 控制参与轮播的项目总数，手动列表默认全部参与。

图标可用 `book`、`prism`、`circuit`、`clock`、`block`、`compass`、`beacon`、`ore` 和 `portal`。省略图标时按位置分配。

如需自动更新，把整个 `projects` 改成下列配置并替换用户名。构建时从 GitHub 获取最近推送的 100 个公开仓库，跳过 Fork 和已归档仓库，再选前 `limit` 个，默认八个。静态页面随下次构建更新，访客无需访问 API。若提供 `fallback`，同一网址的项目沿用这里的图标和短名，请求失败时直接使用该列表。只要配置了 `items`，就优先按手动列表显示并跳过网络请求。

```ts
projects: {
  github: 'your-account',
  limit: 8,
  interval: 6,
  fallback: [
    { name: 'notes', label: '笔记', url: 'https://github.com/your-account/notes', icon: 'book' },
  ],
},
```

## 日月钟与站点信息

窗台上的日月钟按访客设备的本地时间转动，悬停显示时分，点击查看阅读足迹。地图下方的木牌显示已运行的天数。点开木牌可以查看精确到秒的运行时长、文章数和备案链接。建站时间使用带时区的 ISO 格式。

```ts
siteInfo: {
  since: '2026-01-01T00:00:00+08:00',
  records: [
    { name: '替换为自己的备案号', url: 'https://beian.miit.gov.cn/' },
  ],
},
```

已有 Vercount 统计脚本的站点可在 `siteInfo` 内添加 `counter: 'vercount'`。主题会提供 `busuanzi_value_site_pv` 和 `busuanzi_value_site_uv` 两个数值位置。请在 `src/pages/index.astro` 的 `Room` 组件内通过 `tracking` 插槽加载自己的统计脚本，并限制脚本只在正式域名运行。模板默认不加载统计服务。方块墙和木牌在 `src/craft/timber.ts` 中绘制，详情面板在 `src/craft/components/notice/Panel.astro` 中维护。

## 底部链接物品栏

默认使用 `profile.links` 和 `navigation.rss`，只显示已配置的链接。在个人链接上加 `inBar: false` 可让它只出现在「关于我」中。要自定义次序和外观，在 `scene` 中设置 `linkBar`，去掉旧版的 `hotbar`。空数组会隐藏链接栏。

```ts
linkBar: [
  { name: 'GitHub', url: 'https://github.com/example', icon: 'ore' },
  { name: 'RSS', url: '/rss.xml', icon: 'beacon' },
  { name: '邮件', url: 'mailto:hello@example.org', icon: 'letter' },
],
```

也可选用 `block` 和 `book`。链接物品栏由 `src/craft/components/links/Overlay.astro` 渲染，像素图标在 `icons.ts`，横梁藤蔓、地图壁灯和桌面晶簇在 `decor.ts`。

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

## 网络唱片机

默认没有音乐接口。填写可由浏览器直接访问的 JSON 歌单地址后，唱片机才会出现在桌面上。清空或删除 `api` 可关闭。首次打开时发送 GET 请求，只有读者主动选择歌曲或点击播放后才开始播放。关闭面板可以继续听歌，重新打开时会保留播放进度。

```ts
music: {
  api: 'https://example.org/api/playlist',
  volume: 0.35, loop: true,
},
```

上面是占位地址，请替换为你自己的音乐服务。接口可返回数组，也可以把数组放在 `tracks`、`songs`、`data` 或 `data.tracks`。每项包含 `title` 或 `name` 和可直接播放的 `src` 或 `url`，`artist` 为可选字符串。

```json
{ "tracks": [{ "title": "湖畔", "artist": "演奏者", "src": "https://example.org/audio/lake.mp3" }] }
```

其他结构可在 `music` 中加入 `fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' }`。用点号指定嵌套字段。相对音频地址以歌单响应地址为基准。请只提供已有使用权、浏览器可播放的 HTTP(S) 音频。接口也可用站内绝对路径，如 `/api/playlist`。跨域接口须允许浏览器跨域读取。请求不发送身份凭据，私有密钥请保留在服务端。

站内静态文件从 `public/` 根目录引用，路径以 / 开头。也可以填写完整的 HTTP 或 HTTPS 地址。联系链接支持 mailto。配置及内容会进入网页，请勿放入私钥或访问令牌。

构建后执行 `npm run craft:pack -- ./AstroCraft.html` 可生成单文件演示，包含文章、主题、站内头像。网络歌单与音频不打包。外链、RSS 与正文引用的图片仍需原站或网络。单文件从本机打开时，部分接口可能拒绝来自文件页面的请求。

## 接入现有 Astro 项目

复用 `src/craft/Room.astro` 组件，传入 `theme` 与按新到旧排列的 `entries`，可传入 `friends` 覆盖配置。文章通过 `normalizePost(frontmatter, url, minutes)` 转为统一数据。内容页的 HTML 需提供 `.reading .prose`，书房在打开文章时按同源 URL 加载。可在 `tracking` 插槽放入自己的统计组件。模板默认没有统计脚本。

`normalizeFriends(data)` 接受普通数组或包含 `list` 的分组数组，兼容 `title/name`、`url/link`、`logo/avatar`、`desc/description/bio`。配置和数据类型见 `src/craft/config.ts` 与 `src/craft/catalog.ts`。本模板支持常见字段映射，其他主题的专用组件、插件与整份配置文件需要另行适配。

站点分组与作者资料的设计参考了 [Fuwari 的配置](https://github.com/saicaca/fuwari/blob/main/src/config.ts)。配置入口、分页和开关的设计参考了 [AstroPaper 的配置](https://github.com/satnaing/astro-paper/blob/main/astro-paper.config.ts)。
