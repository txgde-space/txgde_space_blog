// Inspect the same Vite module graph used by Astro. No network requests or builds.
import { existsSync, readdirSync } from 'node:fs';
import { runnerImport } from 'vite';

const {
  module: { default: theme, components, scenery, settings },
} = await runnerImport('./src/craft/theme.ts', { configFile: false });
const root = 'src/craft/';
const warnings = [];
for (const dir of ['components', 'scenery', 'locales']) {
  for (const file of readdirSync(root + dir, { withFileTypes: true })) {
    if (file.isDirectory() && !existsSync(root + dir + '/' + file.name + '/index.ts'))
      warnings.push(dir + '/' + file.name + ' 缺少 index.ts');
  }
}
const { features = {}, components: overrides = {}, scene = {} } = settings;
const references = new Set([
  ...Object.keys(features),
  ...Object.keys(overrides),
  ...Object.keys(scene.labels ?? {}),
  ...(scene.toolbar ?? []),
  ...(scene.pins ?? []),
  ...(scene.hotbar ?? []),
]);
for (const id of references) if (!components[id]) warnings.push('配置引用了未安装的组件 ' + id);
console.log('界面语言', theme.options.languages.join(' / '), '默认', theme.site.lang);
console.log('窗景', Object.keys(scenery).length, '个，当前候选', theme.options.windows.join(' / '));
console.log('发现', Object.keys(components).length, '个组件，配置启用', theme.enabled.length, '个');
for (const [id, item] of Object.entries(components)) {
  const has = (file) => existsSync(root + 'components/' + id + '/' + file + '.astro');
  const status = features[id] === false ? '关闭' : theme.enabled.includes(id) ? '启用' : '条件未满足';
  const parts = [
    item.draw && (item.layer ?? 'desk'),
    item.draw && (['shelf', 'archive', 'table', 'map', 'book', 'letter'].includes(id)
      ? 'layout.' + (id === 'archive' ? 'shelf' : id)
      : item.fixed ? '固定' : '可移动'),
    has('Panel') && '面板',
    has('Overlay') && '覆盖层',
    theme.pins.some((i) => i.id === id) && '标牌',
    theme.toolbar.some((i) => i.id === id) && '工具栏',
    theme.hotbar.some((i) => i.id === id) && '快捷栏',
  ].filter(Boolean);
  console.log(status, id, item.label, parts.join(' / '));
  if (!item.decorative && !item.activate && !has('Panel') && !has('Overlay'))
    warnings.push(id + ' 没有点击处理或面板，请添加 activate 或设 decorative: true');
}
for (const message of warnings) console.warn('提示：' + message);
console.log('以上为构建前配置，项目架等依赖内容的入口还会按实际数据隐藏。');
