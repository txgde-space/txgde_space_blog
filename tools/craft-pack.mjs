import fs from 'node:fs';
import { load } from 'cheerio';
const file = (path) => fs.readFileSync('dist' + path, 'utf8');
const uri = (path, type) =>
  'data:' + type + ';base64,' + fs.readFileSync('dist' + path).toString('base64');
const $ = load(file('/craft/index.html'));
const books = JSON.parse($('#books').text());
const pages = books.map(({ url }) => {
  const post = load(file(decodeURIComponent(url) + 'index.html'));
  const prose = post('.reading .prose').prop('outerHTML');
  return '<div class="reading">' + prose + '</div>';
});
const css = file($('link[rel=stylesheet]').attr('href')).replace(
  /url\((\/_astro\/[^)]+\.woff2)\)/g,
  (_, path) => 'url(' + uri(path, 'font/woff2') + ')',
);
$('link[rel=stylesheet]').replaceWith($('<style>').text(css));
$('link[rel=icon]').attr('href', uri('/cat.svg', 'image/svg+xml'));
$('script[src="/js/site-counter.js"]').remove();
$('.islands img[src^="/"]').each((_, el) => $(el).attr('src', uri($(el).attr('src'), 'image/jpeg')));
$('a[href^="/"]').each((_, el) => $(el).attr('href', 'https://blog.txgde.space' + $(el).attr('href')));
const script = $('script[type="module"]');
const code = file(script.attr('src'));
script.before(
  $('<script type="application/json" id="local-pages">').text(
    JSON.stringify(pages).replaceAll('<', '\\u003c'),
  ),
);
script.removeAttr('src').text(code.replace(/<\/script/gi, '<\\/script'));
const out = process.argv[2] || 'dist/Thous-Craft.html';
fs.writeFileSync(out, $.html());
console.log('Bundled', pages.length, 'posts in', out);
