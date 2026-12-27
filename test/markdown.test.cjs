const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('cheerio');

test('Markdown isolates standalone pictures without breaking links, inline icons or code', async () => {
  const { craftMarkdown } = await import('../src/craft/markdown.mjs');
  const { createSatteriMarkdownProcessor } = await import('@astrojs/markdown-satteri');
  const processor = await createSatteriMarkdownProcessor(craftMarkdown.options);
  const { code } = await processor.render([
    '# 说明', '', '第一步', '![image-20250101012345](/a.png)', '[![下图](/b.png)](/link/)',
    '第二步  ', '![](/c.jpg)', '行内 ![图标](/icon.png) 文字', '', '    ![示例](/demo.png)',
  ].join('\n'));
  const $ = load(code);
  assert.equal($('h2').text(), '说明');
  assert.equal($('figure img').length, 3);
  assert.equal($('figure a[href="/link/"] img').attr('alt'), '下图');
  assert.equal($('figure img').first().attr('alt'), '说明 · 图 1');
  assert.equal($('figure img').last().attr('alt'), '');
  assert.equal($('p img').attr('alt'), '图标');
  assert.match($('pre').text(), /demo\.png/);
  assert.deepEqual($('p').toArray().map(p => $(p).text().trim()), ['第一步', '第二步', '行内  文字']);
});
