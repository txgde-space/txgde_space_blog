// All references use the position in the newest-first feed, including in the HTML export.
export type Entry = {
  title: string;
  day: string;
  url: string;
  description: string;
  categories: string[];
  tags: string[];
  minutes: number;
};
export const shelves = ['文章分类', '热门标签', '年度归档'];
export function catalog(articles: Entry[], shelfSize = 8) {
  const groups = [new Map<string, number[]>(), new Map<string, number[]>(), new Map<string, number[]>()];
  articles.forEach((post, index) => {
    const values = [post.categories, post.tags, [post.day.slice(0, 4)]];
    values.forEach((labels, row) => {
      for (const label of new Set(labels)) {
        if (!label) continue;
        if (!groups[row].has(label)) groups[row].set(label, []);
        groups[row].get(label)!.push(index);
      }
    });
  });
  const all = groups.map((group, row) =>
    [...group]
      .map(([label, items]) => ({ row, label, items }))
      .sort((a, b) => (row === 2 ? b.label.localeCompare(a.label) : b.items.length - a.items.length)),
  );
  // Keep a fixed visual density in the room. The book index always contains every entry.
  const bindings = all.flatMap((group, row) => {
    const choices = row === 1 ? group.filter((g) => !groups[0].has(g.label)) : group;
    return (choices.length ? choices : group).slice(0, shelfSize).map((g, order) => ({ ...g, order }));
  });
  return { all, bindings };
}
