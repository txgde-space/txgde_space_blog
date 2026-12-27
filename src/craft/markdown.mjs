import { satteri } from '@astrojs/markdown-satteri';

// A soft line break is part of a text node. Split only image-only lines, never
// inline icons, code samples or ordinary wrapped text. Keep image links intact.
const isImage = (node) => node.type === 'image' || node.type === 'imageReference';
const lineStart = (node) =>
  !node || node.type === 'break' || (node.type === 'text' && /\n[ \t]*$/.test(node.value));
const lineEnd = (node) =>
  !node || node.type === 'break' || (node.type === 'text' && /^[ \t]*\n/.test(node.value));

function splitPictures(node, ctx) {
  const { children } = node;
  if (children.length < 2) return;
  const blocks = [];
  let start = 0;
  function prose(end) {
    const run = children.slice(start, end);
    if (run[0]?.type === 'break') run.shift();
    if (run.at(-1)?.type === 'break') run.pop();
    if (run.some((part) => part.type !== 'text' || part.value.trim()))
      blocks.push({ type: 'paragraph', children: run });
  }
  children.forEach((part, i) => {
    const linked = ['link', 'linkReference'].includes(part.type) &&
      part.children.length === 1 && isImage(part.children[0]);
    if ((!linked && !isImage(part)) || !lineStart(children[i-1]) || !lineEnd(children[i+1])) return;
    prose(i);
    blocks.push({ type: 'paragraph', children: [part] });
    start = i+1;
  });
  if (!blocks.length) return;
  prose(children.length);
  ctx.replaceNode(node, blocks);
}

// Each document gets independent heading and illustration counters.
function typography() {
  let heading = '', number = 0;
  return {
    name: 'craft-typography',
    element: {
      filter: ['p', 'li', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      visit(node, ctx) {
        if (node.tagName.startsWith('h')) {
          heading = ctx.textContent(node).trim();
          number = 0;
          if (node.tagName === 'h1') ctx.setField(node, 'tagName', 'h2');
          return;
        }
        if (node.tagName === 'p' || node.tagName === 'li') {
          const parts = node.children.filter((child) => child.type !== 'text' || child.value.trim());
          if (parts.length !== 1) return;
          const [only] = parts;
          const image = only.tagName === 'a' && only.children.length === 1 ? only.children[0] : only;
          if (image.tagName === 'img') {
            if (node.tagName === 'p') ctx.setField(node, 'tagName', 'figure');
            else ctx.setProperty(image, 'data-picture', 'true');
          }
          return;
        }
        ctx.setProperty(node, 'loading', 'lazy');
        ctx.setProperty(node, 'decoding', 'async');
        const { alt, title } = node.properties;
        // Keep authored text (including intentional alt=""). Only substitute
        // auto-generated names, using real document context rather than guessing.
        if (!/^image[-_]?(?:(?:\d{6,})|(?:\d+-\d+x\d+))(?:\.\w+)?$/i.test(alt ?? '')) return;
        const context = heading || ctx.data.astro.frontmatter?.title;
        const label = /[\u3400-\u9fff]/.test(ctx.data.astro.frontmatter?.title || context) ? '图 ' : 'Figure ';
        if (title || context) ctx.setProperty(node, 'alt', title || context + ' · ' + label + (++number));
      },
    },
  };
}

export const craftMarkdown = satteri({
  mdastPlugins: [{ name: 'craft-pictures', paragraph: splitPictures }],
  hastPlugins: [typography],
});
