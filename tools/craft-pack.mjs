import fs from 'node:fs';
import { load } from 'cheerio';
const file = (path) => fs.readFileSync('dist' + path, 'utf8');
const uri = (path, type) =>
  'data:' + type + ';base64,' + fs.readFileSync('dist' + path).toString('base64');
const $ = load(file('/index.html'));
const origin = new URL($('link[rel=canonical]').attr('href')).origin;
const books = JSON.parse($('#books').text());
const pages = books.map(({ url }) => {
  const post = load(file(decodeURIComponent(url) + 'index.html'));
  const prose = post('.reading .prose').prop('outerHTML');
  return '<div class="reading">' + prose + '</div>';
});
$('link[rel=stylesheet][href^="/"]').each((_, el) => {
  const css = file($(el).attr('href')).replace(
    /url\((\/_astro\/[^)]+\.woff2)\)/g,
    (_, path) => 'url(' + uri(path, 'font/woff2') + ')',
  );
  $(el).replaceWith($('<style>').text(css));
});
const embed = (path) => {
  if (!path?.startsWith('/') || path.startsWith('//')) return path;
  const type = {
    svg: 'image/svg+xml',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
  }[path.split('.').pop().toLowerCase()];
  return type ? uri(decodeURIComponent(path), type) : origin + path;
};
$('link[rel=icon]').each((_, el) => $(el).attr('href', embed($(el).attr('href'))));
$('script[data-craft-analytics]').remove();
$('img[src^="/"]').each((_, el) => $(el).attr('src', embed($(el).attr('src'))));
$('a[href^="/"],link[rel=alternate][href^="/"]').each((_, el) =>
  $(el).attr('href', origin + $(el).attr('href')),
);
$(".project-rack [data-icon^='/']").each((_, el) => $(el).attr("data-icon", embed($(el).attr("data-icon"))));
$("script[data-footer-script][src^='/']").each((_, el) => $(el).attr("src", origin + $(el).attr("src")));
const config = JSON.parse($('#craft-options').text());
if (config.music.api) config.music.api = new URL(config.music.api, origin).href;
$('#craft-options').text(JSON.stringify(config).replaceAll('<', '\\u003c'));
const scripts = $('script[type="module"][src^="/"]');
scripts
  .first()
  .before(
    $('<script type="application/json" id="local-pages">').text(
      JSON.stringify(pages).replaceAll('<', '\\u003c'),
    ),
  );
scripts.each((_, el) => {
  const code = file($(el).attr('src'));
  $(el)
    .removeAttr('src')
    .text(code.replace(/<\/script/gi, '<\\/script'));
});
const out = process.argv[2] || 'dist/AstroCraft.html';
fs.writeFileSync(out, $.html());
console.log('Bundled', pages.length, 'posts in', out);
