import { discover } from '../discovery';
import { depths, type CraftComponent } from '../component';

export const components: Record<string, CraftComponent> = discover<CraftComponent>(
  import.meta.glob<CraftComponent>('./*/index.ts', { eager: true, import: 'default' }),
  '组件',
  (item) =>
    typeof item.label === 'string' &&
    !!item.label.trim() &&
    (!item.layer || Object.hasOwn(depths, item.layer)) &&
    (!item.draw || typeof item.draw === 'function') &&
    (!item.activate || typeof item.activate === 'function') &&
    [item.setup, item.available, item.validate].every(
      (f) => f === undefined || typeof f === 'function',
    ) &&
    [item.order, item.toolbar, item.pin].every((n) => n === undefined || Number.isFinite(n)),
);
for (const id of Object.keys(components)) {
  if (
    /^(window|friends|panel|panel-title|listing|reading|world|generation|books|craft-options|chapter-nav|local-pages|row\d+)$/.test(
      id,
    )
  )
    throw Error('组件目录使用了保留名称：' + id);
}
