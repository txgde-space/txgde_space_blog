# AstroCraft 主题维护规范

适用于本仓库和由它导出的独立 Astro 主题。先查看 `package.json`、`craft.config.ts` 和当前改动。含 `starter/` 的仓库是宿主，导出版以书房作为首页。两者使用 Node 24 和 npm。

## 改动放在哪里

| 需求 | 修改位置 |
| --- | --- |
| 站点资料、导航、项目、音乐、分页、开关与场景选择 | 根目录 `craft.config.ts` |
| 新窗景 | `src/craft/scenery/<id>/index.ts` |
| 新道具、装饰、工具按钮、面板、覆盖层 | `src/craft/components/<id>/` |
| 共用契约、配置校验、发现规则 | `src/craft/component.ts`、`config.ts`、`discovery.ts` |
| 书房外壳、客户端交互、绘制与镜头 | `Room.astro`、`client.ts`、`scene.ts`、`opening.ts`，均在 `src/craft/` 内 |
| 文章和友链 | 宿主用 `source/_posts/`、`source/_data/links.yml`，独立版用 `src/content/posts/` 与配置中的 `friends` |

宿主的普通版与书房共享身份信息。普通版专属设置在 `classic`，关于页与友链指南分别在 `source/about/index.md`、`source/friends/index.md`。独立版示例在宿主的 `starter/`，共享代码只维护一份。不要把个人域名、账号、联系方式、文章或统计脚本带入公共模块及模板。改动源码后重新生成产物，避免直接修改 `dist/`。

## 配置和自动发现

- `craft.config.ts` 默认导出满足 `CraftConfig` 的普通数据对象，用 `import type` 引入类型。Astro 启动时读取原始站点 URL。页面通过 `src/craft/theme.ts` 获取解析后的主题。保持 `import.meta.glob` 在 Vite 模块图内。Node 工具要调用解析逻辑时参考 `tools/craft-audit.mjs`。
- 每个包占一个一级子目录，目录名就是稳定 ID，匹配 `^[a-z][a-z0-9-]*$`。入口为 `index.ts`，使用默认导出。资源放包内 `assets/`。保留名见两个发现入口和 `discovery.ts`。复制包时换目录名，卸载时移走整个目录并清理显式配置引用。
- 使用目录自动发现。增加单个包无需改注册表、核心点击分支或页面静态导入。共用能力才进入核心。所有包都会被构建工具读取，顶层保持无副作用，避免在模块加载时访问 DOM、请求网络或启动定时器。只安装已审查的代码。
- 站点开关用 `features[id]`。组件专属选项放 `components[id].settings`，由包提供默认值和 `validate`。用 `available` 判断数据前提，缺少必要数据时隐藏入口。配置会进入静态网页，不能包含密钥。新增公共字段要同步类型、默认值、校验、示例、说明和测试。
- 标牌、工具栏、快捷栏分别由 `scene.pins`、`scene.toolbar`、`scene.hotbar` 排序。省略前两项时读取组件的 `pin` 和 `toolbar` 数值。明确给出的数组覆盖默认列表。用 `scene.labels` 改标签，避免把显示文字当 ID。

## 窗景和道具

- 窗景默认导出满足 `WindowScene` 的对象，包含 `title`、`sky`、`distant`、`near`、`animate`。前三层静景按场景和昼夜缓存，逐帧变化放在 `animate`。书房与加载页共用一次选景。保持至少一个有效窗景，指定单景或候选列表时同步检查 `scene.window`。
- 组件默认导出满足 `CraftComponent` 的对象。参考 `pot` 的设置与点击、`compass` 的面板、`projects` 的覆盖层、`music` 的条件启用。纯装饰标记 `decorative: true`。需要标牌的道具在 `draw` 中调用 `hit(x, y, w, h)`，让绘制、点击和标牌共用坐标。使用 `layer`、`order` 和 `offset`，避免重复加偏移或手工换算屏幕坐标。
- `Panel.astro` 只写面板内容，外层 section 和关闭动作由书房提供。没有 `activate` 时点击默认打开同目录面板。有自定义行为时用 `activate` 的 `open`、`tell` 等接口。`Overlay.astro` 用于常驻 UI。可选的 `setup` 在客户端初始化一次，可返回打开面板时的回调。避免重复绑定事件和创建额外动画循环。
- 场景参考尺寸为 640 × 360。静态绘制优先用 `sprite`，动态效果使用传入的时间和昼夜状态。保持像素边缘、视差与减少动态效果偏好。书架、桌书、信封和地图的取景由共享镜头控制。要改变这些物件的位置，应同步修改取景、命中范围和开合动画，并测试返回全景。
- 文章按站内永久链接绑定，排序序号仅用于当次列表。保护既有链接、Markdown 正文、目录跳转、上一篇与下一篇，以及 Esc 中断和反向关闭行为。

## 验证与交付

1. 运行 `npm run craft:audit` 核对已发现的 ID、启用状态、入口和遗留引用。再运行 `npm run check`。审查命令不会访问项目或音乐接口，实际可见内容还要看构建结果。
2. 宿主改动发现机制或扩展接口后运行 `npm run test:discovery`，它在临时独立模板中验证安装、配置、禁用和卸载。原博客的默认道具和文章数据齐全时，构建后运行 `npm run test:room` 验证完整交互。该套件依赖个人博客内容，独立版使用自己的 `npm run check`。
3. 视觉改动检查桌面与窄屏、白天与夜间、减少动态效果和关闭恢复。禁用或移走包后检查绘制、热区、标牌、快捷键、面板和覆盖层。测试自定义包时还要检查打包后的单文件。
4. `npm run craft:pack -- /tmp/AstroCraft.html` 从已构建页面生成离线演示。宿主可运行 `node tools/verify-configured.mjs /tmp/AstroCraft.html`。导出模板用 `npm run craft:starter -- <新目录>`，在导出目录核对依赖、说明与构建结果。独立模板不依赖宿主路径。
5. 汇报实际验证范围、仍需源码调整的边界和未验证项。不要将发现成功等同于浏览器交互已验证。

## Git 提交规范

博客和独立模板均采用 Conventional Commits。每次提交只处理一个明确目的，标题采用 `type(scope): summary`，范围可省略。使用英文小写类型、半角冒号和一个空格，摘要以动词开头，简洁说明实际变化，末尾不加句号。

| 类型 | 适用范围 |
| --- | --- |
| `fix` | 修复错误或恢复预期交互 |
| `feat` | 增加可见功能、配置项或扩展接口。使用 `feat`，不写 `feature` |
| `docs` | 只改说明、示例文档或维护规范 |
| `refactor`、`perf` | 保持行为的重构、性能优化 |
| `test`、`build`、`ci`、`chore` | 独立测试、构建、持续集成、其他维护 |

范围优先选受影响的模块，如 `shelf`、`room`、`config`。同一修复的回归测试和对应文档随代码提交。独立功能和无关文档拆开提交。需要说明原因、兼容性或验证结果时，空一行写正文。破坏性变更在类型或范围后加 `!`，在正文末尾用 `BREAKING CHANGE:` 说明迁移方法。

```text
fix(shelf): focus the selected row without opening a book
feat(room): make the title icon optional
docs(agents): document commit conventions
```

提交前逐仓检查 `git status --short`、`git diff --cached` 与 `git diff --cached --check`。同步公共改动时保持两仓标题含义一致，个人配置只提交到博客仓库。保留已发布的历史提交。
