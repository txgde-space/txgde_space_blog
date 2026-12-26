import fs from 'node:fs';
import { load } from 'cheerio';
const file = (path) => fs.readFileSync('dist' + path, 'utf8');
const uri = (path, type) =>
  'data:' + type + ';base64,' + fs.readFileSync('dist' + path).toString('base64');
const $ = load(file(fs.existsSync('dist/craft/index.html') ? '/craft/index.html' : '/index.html'));
const origin = new URL($('link[rel=canonical]').attr('href')).origin;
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
const embed = (path) => {
  if (!path?.startsWith('/') || path.startsWith('//')) return path;
  const type = {
    svg: 'image/svg+xml',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    m4a: 'audio/mp4',
    flac: 'audio/flac',
  }[path.split('.').pop().toLowerCase()];
  return type ? uri(decodeURIComponent(path), type) : origin + path;
};
$('link[rel=icon]').each((_, el) => $(el).attr('href', embed($(el).attr('href'))));
$('script[src="/js/site-counter.js"]').remove();
$('img[src^="/"]').each((_, el) => $(el).attr('src', embed($(el).attr('src'))));
$('a[href^="/"],link[rel=alternate][href^="/"]').each((_, el) =>
  $(el).attr('href', origin + $(el).attr('href')),
);
const config = JSON.parse($('#craft-options').text());
for (const track of config.music.tracks) track.src = embed(track.src);
$('#craft-options').text(JSON.stringify(config).replaceAll('<', '\\u003c'));
const script = $('script[type="module"]');
const code = file(script.attr('src'));
script.before(
  $('<script type="application/json" id="local-pages">').text(
    JSON.stringify(pages).replaceAll('<', '\\u003c'),
  ),
);
script.removeAttr('src').text(code.replace(/<\/script/gi, '<\\/script'));
const out = process.argv[2] || 'dist/Craft.html';
fs.writeFileSync(out, $.html());
console.log('Bundled', pages.length, 'posts in', out);
