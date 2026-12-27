# AstroCraft 配置与扩展指南

🌏 [English](configuration.md) / **简体中文**

AstroCraft 用 Astro 生成纯静态页面，不需要数据库或后端。文章链接（`/posts/<slug>/`）直接打开正文。目录（`/posts/`）、分类（`/categories/`）、标签（`/tags/`）和归档（`/archives/`）会打开相应文章列表，关闭后回到首页。每个地址都保留静态 HTML，禁用脚本也可阅读。RSS 地址为 `/rss.xml`。默认部署在域名根路径（`/`）。

## 本地开发与构建

需要 **Node.js 24.x**，在项目根目录运行：

```sh
npm ci
npm run dev
```

正式上线前一般改这几处：

1. 打开 `craft.config.ts`，把 `site.url` 改成线上完整根域名，换掉示例站名、个人资料和外链。
2. 删掉或替换 `src/content/posts/` 下的几篇示例文章。
3. 跑一遍 `npm run check` 检查类型并生成 `dist/`，可以用 `npm run preview` 在本地预览。

## 全局配置

配置文件由 `src/craft/theme.ts` 里的 `defineCraftConfig` 校验，必填项只有 `site.title` 和 `site.url`。最精简的配置长这样：

```ts
import type { CraftConfig } from './src/craft/config.ts';

export default {
  site: { title: '山间随笔', url: 'https://example.org' },
  navigation: [{ name: 'RSS', url: '/rss.xml', icon: 'beacon' }],
  features: { music: false, map: false },
} satisfies CraftConfig;
```

生产构建根据 `site.url` 和发布页面生成 `/robots.txt` 与 `/sitemap.xml`，并为文章输出 BlogPosting、面包屑及分享卡片。请替换 `public/share.png` 或改用自己的图片地址。若省略 `seo.image`，分享图回退到个人头像。

图片 Markdown 单独占一行即可独立居中，句子中的图标保持行内显示。建议在方括号内写明图片内容。主题只为常见的自动生成文件名补上章节或文章标题与序号，保留手写说明和空替代文本。

### 顶层字段一览

| 字段 | 作用 |
| :--- | :--- |
| `site` | 站名 `title`、根域名 `url`、简介 `description`、标签页图标 `favicon`。站名前的 `logo` 可用图片地址、`true`（内置方块）或 `false`（隐藏）。 |
| `i18n` | `defaultLocale` 默认 zh-CN，`languages` 可限制语言和切换顺序。 |
| `siteInfo` | 配置站点木牌及建站时间 `since`。省略此项可隐藏木牌。 |
| `analytics` | 正式域名的 Vercount 和自定义统计脚本。 |
| `profile` | 作者 `name`、头像 `avatar`、签名 `bio`。仅「关于我」面板读取 `links: [{ name, url, label? }]`。省略或留空时隐藏链接区。 |
| `navigation` | 物品栏按数组顺序显示 `{ name, url, icon?, label? }`。留空隐藏。 |
| `footer` | 版权、链接、备案、署名、`customHtml` 和 `scripts`。 |
| `posts` | 分页与数量限制：`perPage` 每页篇数（1–30，默认 `6`）；`shelfSize` 书架每层最多摆几本书（1–8，默认 `8`，完整索引不受此限制）；`historyLimit` 本地最多保留多少条阅读记录（1–500，默认 `30`）。 |
| `license` | 文章正文下方的许可链接，字段为 `enable`、`name`、`url`。省略或关闭即可隐藏。 |
| `projects` | 右墙项目展示架，可手填列表，也可在构建时自动拉取 GitHub 公开仓库。 |
| `friends` | 友链数组 `{ name, url, avatar?, description?, label? }[]`，地图以作者头像为中心。 |
| `letter` | `url` 指定信封打开的站内文章，`label` 单独设置悬停提示。 |
| `music` | 桌面唱片机配置，填好 `api` 歌单地址后出现。`volume` 范围 `0`–`1`（默认 `0.4`），`loop` 控制列表循环（默认 `true`）。 |
| `features` | 按组件 ID 开关对应物件（如 `{ cat: false }`）。其中 `music`、`notice`、`projects` 需要填了对应数据才会出现，其余默认开启。关掉首页入口不会删除文章页，直接访问网址依然能看。 |
| `seo` | `image` 指定分享预览图，默认示例为 `/share.png`。可选的 `verification.google`、`verification.bing`、`verification.baidu` 只填各站长平台公开验证标签的 `content` 值，留空不输出。 |

文末信息框显示标题、作者、创建时间、原文链接和版权声明。可在 Markdown 中用 `author` 覆盖默认作者。填写 `updated` 且与创建时间不同，才会显示更新时间。请按自己的文章授权修改它。主题源码仍遵循 MIT 许可。

```ts
license: {
  enable: true,
  name: 'CC BY-NC-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
},
```


### 外观与交互配置

高级配置放在根目录 [config/](../config/)。每个文件默认导出对应设置对象，无需在主文件导入。任意文件都可删除，缺少的字段使用内置默认值。

| 文件 | 内容 |
| --- | --- |
| `scene.ts` | window, lighting, parallax, mobileLandscape, loading, pins, toolbar |
| `appearance.ts` | fontFamily, day/night (paper, ink, accent, tint) |
| `animation.ts` | enabled, turnSpeed, cameraSpeed |
| `reader.ts` | maxWidth, maxHeight, fontSize, drawerWidth, outlineOpen, showProgress |
| `layout.ts` | shelf, table, book, rightWall, map, letter |
| `components.ts` | name, label, offset, order, settings |

```ts
// config/reader.ts
import type { AdvancedConfig } from '../src/craft/config.ts';

export default {
  fontSize: 18,
  outlineOpen: false,
  drawerWidth: 860,
} satisfies AdvancedConfig['reader'];
```

- `appearance` 留空沿用主题样式。`fontFamily` 使用浏览器可用的 CSS 字体列表，像素标题保留专用字体。`paper`、`ink`、`accent` 使用 `#RRGGBB`，分别调整书页底色、正文和强调色。`tint` 用 `#RRGGBBAA` 为整个场景叠色，最后两位表示透明度。
- `turnSpeed` 控制书页翻动，`cameraSpeed` 控制聚焦、打开和收回。范围均为 `0.25–4`，默认 `1`，值越大越快。`enabled: false` 跳过动效并停用倾斜和旋转提示。系统减弱动态效果始终生效。进站提示另由 `scene.loading` 控制。
- 文章列表、正文和地图默认跟随窗口宽高。可选填 `maxWidth`（680–3000 px）和 `maxHeight`（320–2400 px）限制文章外框宽度和内页高度。右下角显示阅读百分比，点击回到顶部。设 `showProgress: false` 可隐藏此按钮。正文字号范围 12–28 px，省略时自适应。宽屏默认展开目录，读者操作后以本地偏好为准。横向可用屏宽不超过 `drawerWidth` 时使用侧拉目录，默认 820 px（600–1400）。
- `layout` 使用 640 × 360 参考画布上的 `[右移, 下移]`。负值向左或向上。`shelf` 带动抽屉和书脊，`table` 带动桌面物品，`book` 和 `letter` 在此基础上继续偏移。`rightWall` 同时移动项目展示、友链地图、站点信息和墙灯，`map` 在此基础上单独调整地图。标牌、点击区域与镜头跟随。其他摆件用 `components.<id>.offset`。位置不自动避让，请预览检查遮挡。
- `analytics.vercount: true` 启用站点和文章计数。接入其他服务时可填 `scripts: [{ src: '/stats.js', attributes: { 'data-site': 'demo' } }]`。只使用可信的 HTTPS 地址或站内路径，附加属性仅接受 `data-*` 字符串。脚本只在 `site.url` 同源页面加载，离线包会移除它们。第三方脚本需要自行处理阅读事件 `craft:read`，文章地址在 `event.detail.url`。

### 新增界面语言

默认发现 `src/craft/locales/*/index.ts` 下的全部语言包。可复制 `en` 目录，或新建 `src/craft/locales/fr/index.ts`。目录名用语言标签的小写形式。

```ts
import type { Locale } from '../../i18n';

export default {
  tag: 'fr', name: 'Français', short: 'FR',
  messages: { '最新文章': 'Articles', '文章分类': 'Catégories', '{n} 篇': '{n} articles' },
  singular: { '{n} 篇': '{n} article' },
} satisfies Locale;
```

未提供的译文回退到中文，保留原有占位符。省略 `i18n.languages` 自动启用所有语言。显式列表按顺序循环，须包含 `i18n.defaultLocale` 对应语言，仅启用一种时隐藏按钮。运行 `npm run craft:audit` 检查识别结果。

### 场景与交互

以下选项写在 `config/scene.ts` 中。

- `lighting`：可选 `'day'`、`'night'` 或 `'auto'`。`'auto'` 在首次打开时跟随系统深浅色，读者手动点过右上角的灯之后，以读者的选择为准。切到夜晚会点亮灯笼和蜡烛，阅读面板也会跟着变成深色。
- **界面语言**。在 `i18n.defaultLocale` 设置默认语言，简体中文用 `'zh-CN'`（默认），英文用 `'en'`。点击右上角的 **EN** 或 **中** 即时切换。首页、归档和独立文章页共用浏览器本地存储中的 `craft:language`。禁用存储时，当前页面仍可切换。设置 `features.language: false` 可固定使用站点默认语言。如果自定义了 `scene.toolbar`，需要加入 `'language'` 才会显示按钮。
- 语言切换会更新书架标牌、搜索、翻页和阅读时长等界面文字。文章、标签、分类名、项目名、友链描述、自定义链接与 `label` 保留原文。扩展组件时，给需要翻译的界面元素加 `data-i18n`，动态文案调用 `src/craft/i18n.ts` 里的 `t()`。
- 在首页双指捏合或张开，镜头围绕两指中点缩放。两指一起移动可以调整构图，合书时镜头回到原来的位置。地图打开后有独立的缩放和平移操作。
- **倾斜视差**在支持设备方向的触屏设备上可用，建议使用 HTTPS。浏览器需要授权时，按平时阅读的角度握好手机，点右上角的手机图标申请权限。首次采样的角度作为基准，转到横屏后会自动重新校准，即使锁定竖屏也能使用。方向数据只在本机处理，页面隐藏时停止监听。设 `features.tilt: false` 可单独关闭手机视差。关闭 `scene.parallax` 或开启系统减少动态效果也会停用倾斜视差，双指缩放仍然可用。
- 在 `config/components.ts` 中设置 `book.settings.float` 控制桌书的悬浮和轻微倾斜（默认 `true`），`book.settings.pageInterval` 控制空闲时自动翻一页的间隔（默认 7 秒，设为 `0` 关闭）。两项可独立调整。自动翻页只影响桌上的书，不会切换正在阅读的文章。开启减少动态效果时，桌书保持静止。
- 在 `config/components.ts` 中配置 `map.settings.seed`。留空（`''`）、省略或设为 `null` 时，每次加载页面随机生成一次。填入整数（0–4294967295，例如 `164`）可固定世界，`0` 也是有效种子。缩放、调整窗口或重新打开地图会沿用本次的地形。种子和换图按钮不会出现在页面上。
- 村庄避开水域与河滩，并按当地地形选材。拖动地图可以继续探索，点「全图」回到全部友链。固定种子时，在 `friends` 末尾追加友链会保留已有村庄的世界坐标。调整顺序或网址可能改变选址。
- `components.tilt.settings.defaultOn` 默认为 `true`。设为 `false` 可默认关闭视差并保留手机按钮。读者手动切换后，浏览器会优先沿用上次选择。需要授权时，点手机按钮才会发起权限请求。
- 竖屏打开首页时，像素手机向左转 90° 提示横屏阅读。每次加载最多显示一次，轻触、切到横屏或等待 3.6 秒即可收起。开启减少动态效果时图标保持静止。设置 `features: { 'rotate-hint': false }` 可单独关闭提示。
- `mobileLandscape` 默认为 `true`。竖屏触控设备宽度不超过 600 CSS 像素时，加载画面、场景、弹窗和触控坐标一起旋转，即使关闭自动旋转也能横屏使用。屏幕已横放时不会再旋转。设为 `false` 可跟随窗口方向。独立文章页仍按窗口宽度排版。
- `loading` 与 `parallax`：`loading: false` 可跳过开场的“世界生成”加载画面；`parallax`（默认 `true`）控制鼠标移动时的画面视差。首帧绘制完成后，若字体等待超过 180 毫秒才显示世界生成动画。百分比表示已绘制的动画区块比例。字体就绪或加载失败时立即显示场景，最多等待 1.5 秒。系统开启减少动态效果时自动跳过动画。
- 在 `config/scene.ts` 中按组件 ID 设置 `pins` 和 `toolbar` 数组，覆盖标牌和工具栏的默认顺序。

### 首页交互

- 点桌上的摊开书本会翻到最近更新目录；点「藏书架」看整架书，点每层的小木牌或底下抽屉分别聚焦分类、热门标签和年份归档；点单本书脊才会抽出那本书，点右下角按钮能展开完整索引和全部标签。
- 视口宽度不超过 960 像素或高度不超过 480 像素时，文章列表改为单页。点左上角「索引」或从书页左沿向右滑动即可展开分类、标签和年份。选中条目、左滑、轻触遮罩或按 `Esc` 收起。点书架的「完整索引」会直接展开索引。
- 点击列表或正文底部的像素箭头，下一页从右下角卷向左上角，上一页沿原路径展开。页眉、目录、正文和页脚一起翻动。点「文章目录」右侧的小箭头收起目录，点书页左缘的箭头展开。翻页时仍可使用书框上的返回和关闭按钮。切换文章时，等新内容加载好才翻页。开启减少动态效果后直接切换。点击窗户换景时，场景名称会在顶部居中显示。
- 点桌面放大镜或按 `/` 打开搜索（设 `features.search: false` 会连快捷键一起关掉）。阅读面板左边会根据 Markdown 的 `h1`–`h6` 自动生成章节目录，没有小标题时正文会自动铺满；底部支持上一篇/下一篇翻阅，鼠标移上去能预览标题。
- 聚焦某层后，「藏书架」标牌仍然可点，点击回到整架视角。点「项目展示」聚焦展示架，点单个展示框打开项目链接，点右下角「查看全部项目」打开列表。
- 打开桌书、从书架取书、展开地图或拆信时，轻点画面或按 `Esc` 可从当前位置退回。收起途中再点一下可重新展开，保留阅读位置或地图视角。翻动文章列表或切换上下篇时，点反向箭头或按 `Esc` 可以撤回本次翻页。
- 按 `Esc` 逐层返回。先收起展开的目录或索引，再从正文返回原来的文章列表和页码，最后回到打开前的视角。从整架聚焦到某一层时，按 `Esc` 返回整架。用 `Ctrl+K` 或 `⌘K` 临时搜索时，退出搜索可回到原来的页面。点 × 可直接关闭面板，点「全景」可直接复位。桌上的「最新文章」打开时连续向右翻五页，合上时向左翻回，镜头随之拉远。友链地图支持拖拽平移，双指捏合或按住 `Ctrl` 滚轮可以缩放，点「全图」复位。如果系统开了“减少动态效果”，翻书和镜头推拉会直接跳过动画。
- 昼夜偏好、文章读到哪一屏、看过的文章足迹都存在本地浏览器的 `localStorage` 里，足迹可以在窗台日月钟里清空。

## 组件列表与位置微调

### 内置组件 ID

| 组件 ID | 对应物件 | 组件 ID | 对应物件 |
| :--- | :--- | :--- | :--- |
| `shelf` | 左边书架（分类、标签、年份） | `archive` | 书架底下的归档抽屉 |
| `book` | 桌上摊开的书（最近文章） | `map` | 右墙友链地图 |
| `projects` | 地图上方的项目展示架 | `letter` | 桌面信封（打开指定文章） |
| `compass` | 关于我，可选链接来自 `profile.links`。 | `clock` | 窗台日月钟（本地时间与阅读足迹） |
| `search` | 桌面放大镜与 `/` 搜索快捷键 | `music` | 桌面唱片机（需配 `music.api`） |
| `notice` | 地图下方木牌（需配 `siteInfo`） | `lamp` / `full` | 右上角昼夜切换与全屏按钮 |
| `language` | 界面语言切换按钮 | `tilt` | 手机倾斜视差 |

场景里的装饰和背景也都是独立组件，可以用 `features.<id>: false` 单独关掉：

- 装饰物：`cat`（窗台猫）、`pot`（花盆）、`vines`（横梁藤蔓）、`lantern`（吊灯）、`wall-light`（地图壁灯）、`candles`（蜡烛）、`ink`（墨水羽毛笔）、`dust`（浮尘）、`crystal`（紫水晶簇）。
- 背景与底栏：`table`（书桌，关掉桌子不会连带藏起桌上的东西）、`wall`（木墙）、`links`（底部链接栏）。

### 挪动位置与组件参数

在项目根目录跑 `npm run craft:audit`，能列出当前识别到的所有窗景和组件、启用状态、能不能挪位置，以及配置里有没有拼错或已删除的组件名。

```ts
// config/components.ts
export default {
  pot: { offset: [6, 0], order: 15, label: { day: 'Good morning!', night: 'Good night!' } },
  map: { name: 'Friends', label: 'Visit my friends', settings: { seed: '' } },
  lantern: { label: false },
};
```

- `offset: [dx, dy]` 是在 `640 × 360` 参考画布上向右、向下挪动的像素数，点击热区会跟着一起走。书架、桌面、桌书、信封和地图使用 `layout`，归档抽屉跟随书架，墙体固定。
- `order` 决定同一图层（`layer`）里谁画在前面，数字越大越靠前。
- `settings` 传给组件自己用，具体支持哪些字段由对应组件校验。
- 用 `name` 修改常驻名称，用 `label` 修改悬停提示。支持字符串、`{ day, night }` 和 `false`（隐藏）。花盆点击也会显示提示。信封提示统一写在主文件的 `letter.label`。

## 写文章与 Frontmatter

在 `src/content/posts/` 下新建 `.md` 文件就行，放子目录里也能读到。默认网址是 `/posts/<文件名>/`，也可以写唯一的 `slug` 覆盖。日期建议用 ISO 8601 格式（带具体时间的话建议写上时区）。

```markdown
---
title: 把静态博客打包成单个 HTML 文件
date: '2026-05-04'
categories: [技术]
tags: [Astro, 前端]
description: 记录一下离线单文件打包的处理思路。
draft: false
---

正文从这里开始写。
```

为了方便从别的博客主题迁过来，Frontmatter 兼容几种常见字段名：

- 日期：`date`、`published`、`pubDate` 或 `pubDatetime`
- 分类：`categories`（字符串或数组）或 `category`
- 标签：`tags`（字符串或数组）
- 摘要：`description`、`summary` 或 `excerpt`
- 草稿：`draft: true` 的文章不会打进正式构建结果

## 各模块详细设置

### 窗景（`scene.window`）

每次打开页面选一次窗景，开场加载页和首页共用这次结果；切昼夜、翻书或改窗口大小都不会重置窗景。

| 写法 | 效果 |
| :--- | :--- |
| `window: 'random'` | 默认写法，从所有窗景里随机挑一个 |
| `window: 'snow'` | 固定雪景，同时关掉点窗户换景 |
| `window: ['cherry', 'coast', 'valley']` | 只在这几个里面随机，点窗户按数组顺序轮换 |

可选窗景不止一个时，点一下窗户就能换景；刷新页面会用 `sessionStorage` 避开刚才那张景（浏览器禁掉会话存储时退回纯随机）。如果传了空数组、重复项或不存在的名字，构建时会直接报错。

内置 4 套窗景都在 `src/craft/scenery/` 下：

| 窗景 ID | 名字 | 画面内容 |
| :--- | :--- | :--- |
| `valley` | 风车湖谷 | 转动的风车、湖面帆船、夜晚的萤火虫 |
| `cherry` | 樱花溪谷 | 落樱、溪上拱桥、远处的塔楼 |
| `snow` | 雪松木屋 | 飘雪、屋顶炊烟、夜晚的极光 |
| `coast` | 海岬灯塔 | 海鸥、海面波光、夜晚扫过海面的灯塔光束 |

### 信封（`letter`）

桌上的信封用来固定打开某篇站内文章（常用来放友链说明或关于页）：

```ts
letter: { url: '/posts/friend-guide/', label: '友链说明' },
```

- `url` 必须是已发布文章的站内路径（`/posts/<slug>/`），写错或目标文章不存在会在构建时报错。
- `label` 不填时默认用那篇文章的 `title`。
- 删掉 `letter` 或设 `features.letter: false` 就能收起信封。

### 项目展示架（`projects`）

右墙上的展示架一次最多并排摆 3 个项目，既可以**手填列表**，也可以**在构建时拉取 GitHub 公开仓库**。只要配了 `items`，就会直接按手动列表走，不再请求 GitHub。

**手填列表：**

```ts
projects: {
  items: [
    { name: 'AstroCraft', shortName: '博客主题', url: '/posts/', icon: 'book', description: '项目文档与更新记录' },
    { name: 'Web Tools', shortName: '小工具', url: 'https://example.org/tools/', icon: 'circuit' },
  ],
},
```

**构建时同步 GitHub 仓库：**

```ts
projects: {
  github: 'your-account',
  limit: 8,
  interval: 6,
  fallback: [
    { name: 'notes', shortName: '学习笔记', url: 'https://github.com/your-account/notes', icon: 'book' },
  ],
},
```

- `shortName` 是框下的短名称。`label` 可自定义悬停内容，默认展示项目名和简介。
- 项目超过 3 个时两边会出现切换箭头，默认每 `interval` 秒（默认 `6`，设 `0` 关掉自动轮播）往后滑一格；鼠标移上去、键盘聚焦或系统开启减少动态效果时会停住。GitHub 模式默认拉最近推送的 100 个公开仓库，筛掉 Fork 和已归档仓库后取前 `limit` 个（默认 `8`）。
- GitHub 模式下如果配了 `fallback`，网址对得上的仓库会沿用里面写好的 `shortName` 和 `icon`；万一构建时连不上 GitHub API，也会直接拿 `fallback` 兜底。
- `icon` 可选值：`book`、`prism`、`circuit`、`clock`、`block`、`compass`、`beacon`、`ore`、`portal`（不填按位置自动分配）。
- 删掉 `projects` 或设 `items: []` 会收起整个展示架。

### 日月钟与站点木牌（`siteInfo`）

窗台上的日月钟跟着访客设备的本地时间走，悬停显示几点几分，点开是阅读足迹。右墙地图底下的木牌由 `siteInfo` 控制，墙上直接显示建站天数，点开能看到精确到秒的运行时长、文章总数和备案链接：

```ts
siteInfo: {
  since: '2026-01-01T00:00:00+08:00',
},
```

- `since` 需要带时区的 ISO 8601 时间字符串。
- 统计服务在 `analytics` 中配置，模板默认关闭。

### 统一页脚（`footer`）

文章正文、信封、站点木牌、单页、文章列表末页和无脚本页面共用这份配置。关闭木牌也会保留其他位置的页脚。

```ts
footer: {
  customHtml: '<span>Made with ♥</span>',
  scripts: [
    { src: '/footer.js' },
    { code: 'document.documentElement.dataset.ready = "true"' },
  ],
  copyright: '© {year} {author}. All Rights Reserved.',
  links: [
    { name: 'RSS', url: '/rss.xml' },
    { name: 'Sitemap', url: '/sitemap.xml' },
  ],
  poweredBy: [
    { name: 'Astro', url: 'https://astro.build/' },
    { name: 'AstroCraft', url: 'https://github.com/txgde-space/astro-craft' },
  ],
  records: [
    { name: '替换为自己的备案号', url: 'https://beian.miit.gov.cn/' },
  ],
},
```

- `copyright` 支持纯文本。`{year}` 是构建年份，`{author}` 取自 `profile.name`，未填写时使用 `site.title`。设为 `''` 可隐藏。
- `links`、`records` 和 `poweredBy` 按数组顺序显示，设为 `[]` 可分别隐藏。链接可用站内绝对路径或 HTTP(S) 网址。
- 默认链接为 `/rss.xml` 和 `/sitemap.xml`。默认署名为 Astro 和 AstroCraft。
- `customHtml` 只写站长信任的 HTML。脚本单独写入 `scripts`，每项选择 `{ src }`（站内路径或 HTTPS 地址）或 `{ code }`（不带 script 标签的 JavaScript）。示例的 `/footer.js` 需要自行提供。每次完整加载文档时按顺序执行，相同地址或相同代码去重。翻页和开关面板只复制页脚内容。

### 底部物品栏（`navigation`）

`navigation` 独立于个人资料和页脚。RSS 始终在 `/rss.xml` 生成，并在页面头部声明。

```ts
navigation: [
  { name: 'GitHub', url: 'https://github.com/example', icon: 'ore', label: 'GitHub profile' },
  { name: 'RSS', url: '/rss.xml', icon: 'beacon' },
  { name: 'Mail', url: 'mailto:hello@example.org', icon: '/mail.svg' },
],
```

头像、站标、Logo、分享图和导航及项目图标都能使用以 `/` 开头的路径或完整 HTTP(S) 地址。导航和项目也支持内置图标。 `portal`, `ore`, `beacon`, `letter`, `book`, `block`, `prism`, `circuit`, `clock`, `compass`.

### 网络唱片机（`music`）

默认不显示唱片机。填一个浏览器能直接请求的 JSON 歌单地址后，桌角才会摆出唱片机。第一次点开时发 `GET` 请求拉歌单，点选曲目或按播放键才出声；关掉面板后歌会继续在后台放。

```ts
music: {
  api: 'https://example.org/api/playlist',
  volume: 0.35,
  loop: true,
},
```

接口可以直接返回数组，或者包在 `tracks`、`songs`、`data`、`data.tracks` 里；单首曲目默认读 `title`（或 `name`）、`src`（或 `url`）以及可选的 `artist`：

```json
{
  "tracks": [
    { "title": "Lake Breeze", "artist": "Composer", "src": "https://example.org/audio/lake.mp3" }
  ]
}
```

如果接口返回的字段名不一样，可以用点号路径做映射：

```ts
music: {
  api: '/api/playlist',
  fields: { list: 'data.songs', title: 'name', artist: 'artist.name', src: 'url' },
}
```

有两点留意一下：

- 跨域接口要配好 CORS 头允许前端读取；请求不会带 Cookie 等凭据，有鉴权密钥的话请放在你自己的服务端代理上。
- 音频地址需要是浏览器能直接解码的 HTTP(S) 链接，并注意音频本身的版权使用范围。

## 静态资源与单文件离线打包

- 本地图片、图标统一放进 `public/`，配置里用 `/` 开头的站内路径引用（比如 `public/avatar.png` 写 `/avatar.png`），也支持填完整的 `http(s)://` 网址；联系方式额外支持 `mailto:`。
- 跑完 `npm run check` 构建后，执行 `npm run craft:pack`（或 `node tools/craft-pack.mjs ./AstroCraft.html` 指定路径）可以把首页、所有已发布文章正文、CSS、字体和站内图片全部内联成单个 HTML 文件，方便本地存档或离线演示。
- 外部图床图片、RSS 和在线歌单音频不会打进单文件；另外直接双击用 `file://` 打开本地 HTML 时，部分校验 `Origin` 的外部接口可能会拒绝请求。

## 扩展开发

窗景和组件都在开发与构建阶段靠 Vite 的 `import.meta.glob` 自动发现，加新目录不用改注册表。扩展目录里的代码会直接参与构建并在浏览器端执行，拷入别人写的包之前请先过一遍源码。

### 加一个可点击的新组件

1. 在 `src/craft/components/` 下新建目录（小写字母开头，可含数字和连字符），比如 `src/craft/components/guestbook/index.ts`：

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

2. 同目录下新建 `Panel.astro` 写弹窗内容（比如 `<p>欢迎留言。</p>`），外框和关闭按钮由主题自动添加，点画布上的热区就会弹出这个面板。
3. 如果要做一直挂在画面上的 UI，同目录建 `Overlay.astro`。这两个 Astro 文件都能从 `Astro.props` 拿到 `id`、`settings`、`theme` 和 `entries`。

### 画一套新窗景

窗景都在 `src/craft/scenery/<id>/index.ts`。最省事的做法是复制一份现成目录（比如把 `snow/` 拷成 `desert/`），默认导出符合 `WindowScene` 的对象即可：

- 包含中文名 `title`、按昼夜分别缓存的 3 层静态绘制函数 `sky`、`distant`、`near`（参数为 Canvas 上下文和 `night` 布尔值），以及每帧调用的 `animate(c, t, night)`（`t` 单位为秒，系统开启减少动态效果时固定传 `0`）。
- 场景参考画布大小是 `640 × 360`，窗框镂空区域在 `x: 190–453`、`y: 37–222`（远景和近景缓存画布高 `300`）。画背景时往窗框四周多画一圈，免得鼠标视差晃动时露出底色，主景摆在窗框中间。
- 删除窗景后，检查 `config/scene.ts` 的 `window`。

### 内部源码速查

场景源码位于 `src/craft/`，可按需修改以下文件。

- 桌书排版与右页像素符文：`desk-book.ts`、`runes.ts`
- 镜头推拉、地图拖拽缩放、放大镜：`opening.ts`、`map-view.ts`、`magnifier.ts`
- 夜间配色、木墙木牌、藤蔓壁灯晶簇、像素图标：`night.css`、`timber.ts`、`decor.ts`、`icons.ts`

## 接入现有的 Astro 博客

在已有 Astro 站点中，可使用 `src/craft/Room.astro` 作为独立页面。

1. 给 `<Room>` 传入解析后的 `theme`、按时间从新到旧排好的 `entries`，以及可选的 `friends`（统计代码可以通过 `tracking` 插槽塞进去）。
2. 用 `normalizePost(frontmatter, url, minutes)` 把现有文章数据转成阅读器需要的格式。点开文章时会请求同源的文章 URL，抓取页面里的 `.reading .prose` 节点当正文，所以独立文章页模板里要保留这个选择器结构。
3. 传入 `normalizeFriends(data)` 的友链可以是数组或带 `list` 的分组。每项使用 `name` 和 `url`。

> 站点配置分组与作者资料结构参考了 [Fuwari](https://github.com/saicaca/fuwari/blob/main/src/config.ts)，分页与功能开关参考了 [AstroPaper](https://github.com/satnaing/astro-paper/blob/main/astro-paper.config.ts)。

## 从旧版升级

将下表的旧字段替换后运行 `npm run craft:audit` 和 `npm run check`。

| 旧字段 | 新位置 |
| --- | --- |
| `site.showTitleIcon`, `site.lang` | `site.logo`, `i18n.defaultLocale` |
| `siteInfo.counter`, `siteInfo.records` | `analytics.vercount`, `footer.records` |
| `navigation.links`, `navigation.rss`, `scene.linkBar` | `navigation: [{ name, url, icon?, label? }]` |
| `scene.hotbar` | 已移除数字键快捷栏，功能入口可放在 `config/scene.ts` 的 `toolbar`。 |
| `inBar`, `compass.settings.showLinks` | 单独设置 `profile.links` 与 `navigation`。 |
| `friends[].link`, `projects.items[].label`, `projects.fallback[].label` | `url`, `shortName`, `shortName` |
| `scene.labels`, `pot.settings.day/night` | 在 `config/components.ts` 中用 `name` 和 `label` 分别设置名称和提示。 |
