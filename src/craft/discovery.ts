// One directory is one package. Its name is also its persistent configuration key.
export function discover<T>(modules: Record<string, T>, kind: string, check: (item: T) => boolean) {
  const result: Record<string, T> = Object.create(null);
  for (const [path, entry] of Object.entries(modules)) {
    const id = path.split('/').at(-2)!;
    if (
      !/^[a-z][a-z0-9-]*$/.test(id) ||
      Object.hasOwn(Object.prototype, id) ||
      Object.hasOwn(result, id)
    )
      throw Error(`${kind}目录名无效或重复：${path}`);
    if (!entry || !check(entry)) throw Error(`${kind}入口无效：${path}，请检查默认导出`);
    result[id] = entry;
  }
  return result;
}
