# AstroCraft 维护规范

这份说明同时适用于宿主博客仓库和导出的独立 AstroCraft 模板仓库。

- 带 `starter/` 目录的是宿主仓库：所有页面共用像素书房，旧分页的条目数由 `legacyPageSize` 保持兼容，关于页和友链说明分别在 `source/about/index.md`、`source/friends/index.md`，独立模板的示例数据放在 `starter/`。不带 `starter/` 的是导出的独立模板仓库，直接拿书房当首页。
- 运行环境统一用 **Node.js 24** 和 **npm**。改代码前先看一眼 `package.json`、`craft.config.ts` 和当前未提交改动。两边共用的代码只维护一份，不要把个人域名、账号、私人文章或统计脚本带进公共模块和模板；改完源码重新跑构建，不要直接手动改 `dist/`。

## 代码位置

| 要改的内容 | 位置 |
| :--- | :--- |
| 站点资料、导航、项目、歌单、分页、开关与场景参数 | 根目录 `craft.config.ts` |
| 窗景 | `src/craft/scenery/<id>/index.ts` |
| 书房物件、装饰、工具栏按钮、弹窗面板、常驻浮层 | `src/craft/components/<id>/` |
| 组件接口定义、配置校验、自动发现规则 | `src/craft/component.ts`、`config.ts`、`discovery.ts` |
| 书房外层结构、客户端事件、Canvas 绘制与镜头动画 | `src/craft/` 下的 `Room.astro`、`client.ts`、`scene.ts`、`opening.ts` |
| 文章与友链 | 宿主仓：`source/_posts/`、`source/_data/links.yml`<br>独立模板：`src/content/posts/`、`craft.config.ts` 里的 `friends` |

## 配置与自动发现

- `craft.config.ts` 默认导出满足 `CraftConfig` 的普通对象（用 `import type` 引类型）。Astro 启动时读原始 `site.url`，页面统一从 `src/craft/theme.ts` 拿校验后的主题配置。保持 `import.meta.glob` 留在 Vite 模块图内；Node 脚本如果要调主题解析逻辑，参考 `tools/craft-audit.mjs` 用 Vite 的 `runnerImport`。
- 每个窗景或组件各占一个一级子目录，目录名就是它的固定 ID（匹配 `^[a-z][a-z0-9-]*$`，保留名见发现入口和 `discovery.ts`）。入口统一为 `index.ts` 的默认导出，私有资源放同目录的 `assets/`。复制目录时记得改目录名；删组件时直接移走整个目录，并把 `craft.config.ts` 里的相关引用清干净。
- 新增单个窗景或组件靠目录自动发现，不需要改注册表、核心点击分支或页面静态导入，只有多个模块都要用的能力才往核心层放。构建和检查脚本会加载所有扩展模块，模块顶层不能有副作用——不要在加载阶段碰 DOM、发请求或开定时器。
- 全局开关走 `features[id]`；组件自己的参数放 `components[id].settings`，由组件提供默认值和 `validate`；需要前置数据的组件用 `available` 判断，缺数据时自动藏起入口。配置会打进前端静态网页，绝对不能放密钥。新增公共配置项时，记得把类型、默认值、校验、示例、文档和测试一起补齐。
- 标牌、工具栏和旧版快捷栏分别按 `scene.pins`、`scene.toolbar`、`scene.hotbar` 排序；前两项不写时按组件里的 `pin` 和 `toolbar` 数字排，显式传数组则覆盖默认列表。改界面文字用 `scene.labels`，代码里不要拿显示文字当 ID 用。

## 窗景与组件编写注意

- 窗景默认导出 `WindowScene` 对象，含 `title`、`sky`、`distant`、`near` 和 `animate`。前三层静景按“场景 + 昼夜”做离屏缓存，每帧变化写进 `animate`。加载页与书房共用同一次选景。仓库里至少留一个有效窗景，增删候选窗景后顺带核对 `scene.window`。
- 组件默认导出 `CraftComponent` 对象，具体写法可参考 `pot`（自定义 `settings` 与点击提示）、`compass`（弹窗面板）、`projects`（常驻覆盖层）、`music`（按条件启用）。纯装饰物加上 `decorative: true`。要挂标牌或点按的物件在 `draw` 里调 `hit(x, y, w, h)`，让绘制、点击热区和标牌共用坐标；层级和位置偏移交给 `layer`、`order`、`offset`，别在绘制函数里重复加偏移或手算屏幕坐标。
- `Panel.astro` 只写弹窗里面的内容，外层 `<section>` 和关闭按钮由 `Room.astro` 包裹。没写 `activate` 时点热区默认打开同目录面板；需要自定义动作时用 `activate` 里的 `open`、`tell` 等方法。常驻 UI 写进 `Overlay.astro`。`setup` 在客户端只初始化一次（可返回面板打开时的回调），别在里面重复绑事件或另起动画循环。
- 参考画布尺寸固定为 `640 × 360`。静态像素图尽量用 `sprite` 缓存，动画读取传入的时间 `t` 和 `night` 状态，保证像素边缘清晰、视差正常并遵循系统的 `prefers-reduced-motion`。书架、桌书、信封和地图的特写机位由共享镜头控制；挪动这些物件时要连同取景机位、热区和开合动画一起改，并测试退回全景是否正常。
- 文章靠站内永久链接（`/posts/<slug>/`）绑定，数组下标只代表当次列表顺序。改阅读器时别破坏既有链接、Markdown 排版、目录跳转、上下篇翻阅，以及 `Esc` 中断动画和关闭面板的行为。

## 页面与直达链接

- 所有入口复用 `src/layouts/Site.astro` 和 `src/craft/Room.astro`。页面通过 `destination` 描述书房的初始状态，支持文章、目录、地图和单页。用永久链接传递文章和分组内容，避免在客户端猜测日期、标签或路径格式。
- 静态正文保留在 `#static-page .reading .prose`，供禁用脚本的读者、站内搜索、阅读器和离线打包使用。直达文章复用当前 HTML，不能再次请求自己或额外记录一次虚拟阅读。关闭后地址恢复为根路径。
- 修改路由时检查旧链接、刷新、目录锚点、返回列表、关闭书本、RSS 和无脚本阅读。模板同样需要验证含中文的 slug 和标签。

## 验证与交付

1. 先跑 `npm run craft:audit` 核对识别出的 ID、启用状态、入口文件和残留引用，再跑 `npm run check`。`craft:audit` 不会联网请求 GitHub 或歌单接口，实际显示内容还要看构建产物。
2. 宿主仓改了自动发现或扩展接口后，跑 `npm run test:discovery`（会在临时独立模板里测一遍安装、配置、禁用和卸载）；宿主仓默认道具和文章数据齐全时，构建后跑 `npm run test:room` 测完整交互（独立模板仓跑自己的 `npm run check` 即可）。
3. 改了画面或交互时，分别看下桌面宽屏和手机窄屏、白天和夜晚、开启减少动态效果，以及关面板后的镜头复位；禁用或删掉某个包后，检查绘制、热区、标牌、快捷键、面板和覆盖层有没有清理干净；测自定义包时顺手测一下打包出的单文件 HTML。
4. `npm run craft:pack -- /tmp/AstroCraft.html` 可从 `dist/` 打出单文件离线版（宿主仓可再跑 `node tools/verify-configured.mjs /tmp/AstroCraft.html`）。从宿主导出独立模板用 `npm run craft:starter -- <新目录>`，导出后去新目录核对依赖、文档和构建结果，确保没有绑死宿主路径。
5. 汇报改动时写清楚实际跑了哪些验证、哪些地方还受源码限制、哪些没测到；`craft:audit` 发现通过不代表浏览器里的实际交互已经测过。

## Git 提交规范

两边仓库均使用 Conventional Commits。每次提交只做一件事，标题格式 `type(scope): summary`（`scope` 可省）：英文小写 `type`、半角冒号加一个空格，摘要用英文动词原形开头，简明写出改了什么，末尾不加句号。

| 类型 | 用途 |
| :--- | :--- |
| `fix` | 修 Bug 或恢复预期交互 |
| `feat` | 加新功能、新配置项或扩展接口（用 `feat`，不写 `feature`） |
| `docs` | 只改文档、示例说明或维护规范 |
| `refactor` / `perf` | 不改外部行为的重构或性能优化 |
| `test` / `build` / `ci` / `chore` | 测试、构建脚本、CI 或其他杂项维护 |

- `scope` 优先填模块名，如 `shelf`、`room`、`config`。
- 同一个修复附带的回归测试和文档更新随代码一起提交；互不相干的功能和文档拆开提交。
- 需要交代原因、兼容性或测试结果时，空一行写正文；有破坏性变更时在 `type` 或 `scope` 后加 `!`，并在正文末尾用 `BREAKING CHANGE:` 写明迁移办法。

```text
fix(shelf): focus the selected row without opening a book
feat(room): make the title icon optional
docs(agents): document commit conventions
```

提交前检查 `git status --short`、`git diff --cached` 和 `git diff --cached --check`。往两边同步公共改动时保持提交标题含义一致，个人配置只留在宿主博客仓，已推送的历史提交不要改写。
