# Thou の空间 · Astro 版

[Thou's Craft](https://blog.txgde.space/) 使用 AstroCraft 作为正式首页，文章列表在 [/posts/](https://blog.txgde.space/posts/)。使用 Astro、TypeScript、原生 CSS、Shiki 和 Pagefind。保留 Hexo 原有的文章、友链数据、日期路径和 RSS 地址。推送本仓库的 `source` 分支会触发 Vercel 生产部署。

[查看主题图廊](starter/docs/README.zh-CN.md#图廊) · [English gallery](starter/README.md#gallery)

## 在本机预览

需要 Node 24。首次检出时执行以下命令。

```sh
fnm use
npm ci
npm run check
npm run preview -- --host 127.0.0.1 --port 4321
```

在浏览器打开 <http://127.0.0.1:4321/>。预览服务运行期间执行 `npm run build` 可以更新静态文件，刷新页面查看。修改样式时可以另用 `npm run dev` 热更新。Pagefind 索引在构建完成后才生成，全文搜索请用 preview 验证。

## 写文章

在 `source/_posts/` 新建 Markdown 文件，头部可按下面的格式填写。

```yaml
---
title: 新文章
date: '2026-12-26 18:00:00'
description: 一句话概括本文。
tags: [Linux, Ubuntu]
categories: [瞎折腾]
draft: true
---
```

- 设为 `draft: false` 后进入构建。日期按 UTC+8 处理，文件名和日期决定永久链接。保留已有文件名的大小写、空格和标点。可选的 `slug` 可指定最后一段路径。
- `shortTitle` 可用于静态归档和相邻文章链接，阅读器使用完整标题。
- 友链读取 `craft.config.ts` 中的 `friends`，按列表顺序显示。申请说明保存在 `source/friends/index.md`。
- 文章和目录都生成可直接阅读的静态 HTML。禁用 JavaScript 时显示正文和链接，RSS 和原有地址继续可用。
- 场景布局位于 `src/craft/Room.astro`，站点数据由 `src/layouts/Site.astro` 传入，静态阅读样式位于 `src/craft/static.css`。
- 历史文章仍依赖原来的外部图床。执行 `npm run audit:images` 可单独检查图片响应。该操作会访问外部主机，未纳入自动构建。

正文配图单独写一行即可自动居中，句中的图标仍随文字排列。构建时生成 `/robots.txt` 和 `/sitemap.xml`，文章包含结构化数据和分享卡片。`seo.image` 设置预览图，`seo.verification` 只填写各站长平台公开验证标签的 `content` 值。

## 验证与发布

`npm run check` 执行类型检查、统计脚本测试、静态构建、中文索引、站内链接及资源检查、26 个原始永久链接测试、分页、RSS 与友链核对，再用内存 DOM 测试路由直达、翻页、关闭和搜索。浏览器里的搜索可用 Ctrl+K 或 ⌘K 打开。

Vercel 配置使用 Astro、Node 24、`npm ci`、`npm run check` 和输出目录 `dist`。构建和发布均无需 Hexo。原版最后一次提交为 `2b4e760`。正式域名以外不会加载原站统计脚本。历史 Hexo 版本的操作记录见 [旧站维护记录](docs/maintenance-2026-09.md)。

## 主题维护

主文件 `craft.config.ts` 管理站点、语言、文章许可、访问统计等 15 组基础配置。高级配置分为 [config/](config/) 下的 6 个可选文件。参见[配置示例](starter/docs/configuration.zh-CN.md#外观与交互配置)。新语言包放在 `src/craft/locales/<语言标签小写>/index.ts`，运行 `npm run craft:audit` 查看启用列表。

新组件放在 `src/craft/components/<id>/`，新窗景放在 `src/craft/scenery/<id>/`。目录自动发现，示例见[组件配置](starter/docs/configuration.zh-CN.md#扩展开发)。`craft.config.ts` 导出原始配置，页面用 `src/craft/theme.ts` 解析。

- `npm run craft:audit` 查看当前配置和遗留引用。
- `npm run check` 检查宿主站和当前配置下的首页加载。
- `npm run test:room` 在默认博客构建后运行完整的个人站交互回归。
- `npm run test:discovery` 在临时导出版验证新增、移动、禁用和删除扩展。

## Thou's Craft · 互动首页

打开[本地预览](http://127.0.0.1:4321/)。场景用 Canvas 绘制，基于固定视点、分层视差和透视投影。代码在 `src/craft/`，页面入口在 `src/pages/index.astro`。书架和地图使用博客的文章与友链数据。

书架由文章的分类、标签和发布日期自动生成。每层展示最多八本，点「藏书架」聚焦整架，点木牌居中对应层。点书脊抽出那本书并打开该分组的目录，右下角可查看完整索引或该层所有分组。点「全景」可直接复位。点桌上摊开的书查看最新文章。目录每页六篇，按左右键翻页，点标题打开正文。友链地图「Steves & Alexs」以站点头像为中心，分别连向各个友链地标，所有友链在同一张地图上。按住 Ctrl 滚动鼠标滚轮可缩放。手机上左右拖动。底部物品栏可打开 GitHub、邮件和 RSS。「关于我」仅展示头像、昵称、文章与标签数量和签名。填写 `profile.links` 后会在面板中追加链接，与物品栏独立。按 `/` 搜索文章，Esc 返回上一层。右上角切换昼夜。阅读位置和昼夜选择保存在本机浏览器，不会跨域同步。

按 Esc 逐层返回。展开的目录或索引会先收起，正文返回原来的文章列表和页码，文章列表返回打开前的视角。点 × 可直接关闭面板。聚焦某层后，「藏书架」标牌仍可切回整架。点「项目展示」聚焦展示架，右下角可查看全部项目。手动缩放后可点「全景」或按 Esc 复位。关闭书籍时，书架上的书放回原位，桌面上的书随镜头缩回原位。地图打开后会自动取景以显示全部友链。双指捏合或按住 Ctrl 滚动鼠标滚轮可缩放地图，拖动可平移，点「全图」复位。

手机竖持时，场景和阅读面板默认横向显示，不依赖系统自动旋转。竖屏进入时会短暂显示向左旋转手机的提示，轻触即可收起。设置 `features: { 'rotate-hint': false }` 可单独关闭提示。设置 `scene.mobileLandscape: false` 可跟随窗口方向。文章列表和正文使用加大的书页，手机横屏时工具栏会收紧。首页场景与地图分别支持双指缩放与平移。手机倾斜时可产生视差，转到横屏后会重新校准，需要方向权限时点右上角的手机图标开启。手机视差由 `components.tilt.settings.defaultOn` 控制，默认开启，读者选择优先。设置 `features.tilt: false` 可关闭功能并隐藏按钮。

右上角的 **EN** 和 **中** 按钮可即时切换界面语言。默认值由 `i18n.defaultLocale` 指定，浏览器记住读者上次选择。设置 `features.language: false` 可固定使用默认语言。文章内容和自定义标签保留原文。

右上角还有昼夜切换和全屏按钮。昼夜切换同时改变场景、桌书与阅读面板的配色。灯笼与蜡烛在夜间点亮。设置 `features.search: false` 会同时关闭桌面放大镜与搜索快捷键。地图手势、放大镜、开合动画与夜间配色分别在 `src/craft/` 下的 `map-view.ts`、`magnifier.ts`、`opening.ts` 和 `night.css` 中维护。

阅读界面左侧按 Markdown 的一级至六级标题生成目录，点标题可跳转到右侧正文的相应章节，滚动时目录会高亮当前章节。点击「文章目录」右侧的小箭头收起目录，点击书页左缘的箭头展开。窄屏选中章节后自动收起。没有小标题时正文占满阅读区。「上一篇」和「下一篇」按当前列表顺序翻阅，悬停或用键盘聚焦可预览标题。文章与列表使用像素箭头翻页，下一页从右下角卷向左上角，上一页沿原路径展开。页眉、目录、正文和底部页码一起翻动，返回和关闭按钮固定在面板上。桌书打开时连续向右翻五页，合上时向左翻回。窄屏及矮屏可点「索引」或从左缘右滑展开分类、标签和年份。切换窗景时，名称显示在顶部中央。

运行 `npm run check` 后，通过 `npm run craft:pack -- /tmp/Thou-Craft.html` 生成可直接打开的单文件版。场景、交互和文章正文均内嵌在 HTML 中。历史图床、在线头像及外链仍需要联网。用 `node tools/verify-craft.mjs /tmp/Thou-Craft.html` 测试两种版本的按钮与阅读流程。

在 [config/layout.ts](config/layout.ts) 中设置 `rightWall` 可以一起移动项目展示、友链地图、站点信息和墙灯。`map` 可相对这一组位置再微调。点「项目展示」聚焦展示框，点「查看全部项目」打开列表。`craft.config.ts` 中的 `projects.items` 指定项目和顺序。超过三个项目时出现左右箭头，每六秒轮播一次，悬停或聚焦时暂停。也可以在构建时从 GitHub 读取项目，详见[展示框配置](starter/docs/configuration.zh-CN.md#项目展示架projects)。

窗景独立放在 [src/craft/scenery/](src/craft/scenery/)。在 [config/scene.ts](config/scene.ts) 中设置 `window: 'random'`，从风车湖谷、樱花溪谷、雪松木屋和海岬灯塔中随机选择。点窗户可以切换。也可固定为 `window: 'snow'` 或限定为 `window: ['cherry', 'coast']`。见[昼夜对照图](docs/window-scenes.png)和[窗景扩展方法](starter/docs/configuration.zh-CN.md#窗景scenewindow)。

所有入口共用同一个互动场景。直接打开文章地址会展开正文，点左上角回到文章列表，点右上角关闭后回到首页。归档、分类、标签、年月和旧分页地址保留原有文章范围。`src/lib/blog.ts` 保持旧分页每页 10 篇，文章列表分页仍由 `posts.perPage` 控制。关于页和友链说明分别保存在 [source/about/index.md](source/about/index.md) 和 [source/friends/index.md](source/friends/index.md)。

首帧绘制完成后，若字体仍需等待超过 180 毫秒才显示世界生成动画。进度表示动画中已绘制的区块比例。字体就绪或加载失败时立即显示首页，最多等待 1.5 秒。设置 `scene.loading: false` 或开启系统的减少动态效果选项可跳过动画。

窗台上的日月钟按访客设备的本地时间转动，悬停显示时分。地图下的木牌显示已运行天数，点开查看精确到秒的运行时长、文章数、访问量、访客数与备案链接。建站时间沿用原站的北京时间 2021 年 10 月 17 日 11:45:14。访问统计沿用正式域名的 Vercount 脚本，本机预览和单文件版不请求计数服务。

站点名称、个人资料、导航、各层书脊数、每页篇数、道具开关、物品栏和歌单集中在 [craft.config.ts](craft.config.ts)。指南针打开「关于我」，日月钟查看足迹。信封用 `letter: { url: '/friends/' }` 绑定 [交换友链指南](source/friends/index.md)，正文随页面一起生成。要改成已有文章，把 `url` 换成站内永久链接，例如 `/2021/09/09/hello-world/`。删除 `letter` 即可隐藏信封。配置 `music.api` 后，网络唱片机出现在桌面，接口格式见[音乐配置说明](starter/docs/configuration.zh-CN.md#网络唱片机music)。点书脊时对应的书会从原位置抽出，转向读者并打开，桌上的书绘有小屋和像素符文，点击后镜头推近，从符文页开始连续翻过五页，露出最新文章目录。Esc 可随时中止，系统偏好减少动态效果时跳过动画。站点继续使用原有 Markdown 和分组友链。

运行 `npm run craft:starter -- ../astro-craft` 导出独立的 AstroCraft 主题，目标目录应尚不存在。导出只使用公共主题组件、工具和 `starter/` 内的示例，不包含这个博客的文章、友链或个人统计配置。独立版使用 `public/` 存放静态资源，详见 [模板配置与接入说明](starter/README.md)。

## 历史数据与统计

旧站最后一次 Hexo 构建使用的域名与文章地址继续生效。保留 `source/_posts/` 的原文件名、日期和大小写。站点使用 Vercount。正式域名加载的 `src/craft/analytics.js` 负责站点访问量、访客数和独立文章页阅读量。阅读器成功显示正文后发出 `craft:read`，按原文章的 canonical 地址记录一次阅读，沿用首页的访客身份。仅打开目录、搜索、预览和离线阅读不会增加文章阅读量。计数请求失败不影响正文。

旧站已关闭 Twikoo，Git 仓库未包含评论数据库。不要将旧地址直接接入页面，后端情况见 [维护记录](docs/maintenance-2026-09.md)。
