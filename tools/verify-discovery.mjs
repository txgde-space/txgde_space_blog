// Install and uninstall packages in an isolated exported starter, never in the blog.
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { exerciseRoom } from './verify-configured.mjs';

const root = fs.mkdtempSync(path.join(tmpdir(), 'craft-packages-'));
const cwd = path.join(root, 'site'),
  dist = path.join(cwd, 'dist');
const run = (script, ...args) =>
  execFileSync(process.execPath, [script, ...args], { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
const save = (name, content) => {
  const file = path.join(cwd, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};
const build = () => {
  run('node_modules/astro/bin/astro.mjs', 'build');
  run('tools/craft-pack.mjs');
  return exerciseRoom(dist, path.join(dist, 'index.html'));
};
try {
  execFileSync(process.execPath, ['tools/craft-starter.mjs', cwd], { stdio: 'inherit' });
  assert.ok(!fs.readdirSync(cwd, { recursive: true }).some((file) => /^agents?\.md$/i.test(path.basename(file))));
  fs.symlinkSync(path.resolve('node_modules'), path.join(cwd, 'node_modules'), 'dir');
  const scene = 'src/craft/scenery/demo-sky',
    item = 'src/craft/components/demo-button';
  save(
    scene + '/index.ts',
    `import type {WindowScene} from '../landscape';
    export default {title:'Demo sky',sky(c){c.fillStyle='#19facd';c.fillRect(0,0,640,360);},distant(){},near(){},animate(){}} satisfies WindowScene;`,
  );
  save(
    item + '/index.ts',
    `import type {CraftComponent} from '../../component';
    export default {label:'Test', layer:'desk', order:100, pin:5, toolbar:3,
      draw({c,hit}){c.fillStyle='#ff8133';c.fillRect(285,207,20,20);hit(285,207,20,20);},
      setup({panel}){return ()=>{if(panel)panel.dataset.ready='yes'};}
    } satisfies CraftComponent;`,
  );
  save(item + '/Panel.astro', '<b id="demo-body">{Astro.props.settings.message ?? "Demo"}</b>');
  save(item + '/Overlay.astro', '<span id="demo-overlay">Overlay</span>');
  const locale = 'src/craft/locales/fr';
  save(locale + '/index.ts', `export default {
    tag:'fr', name:'Français', short:'FR',
    messages:{'文章分类':'Catégories','最新文章':'Articles','{n} 篇':'{n} articles'}
  };`);
  // No host imports, registration list or config edits.
  let room = build();
  assert.ok(room.options.windows.includes('demo-sky'));
  assert.ok(room.find('.logo svg'));
  assert.ok(!room.find('[data-craft-analytics]'));
  assert.ok(room.options.languages.includes('fr'));
  const language = room.find('header [data-act=language]');
  for (let i = 0; i < room.options.languages.length; i++) {
    if (room.find('html').lang === 'fr') break;
    language.click();
  }
  assert.equal(room.find('html').lang, 'fr');
  assert.equal(room.find('.shelf-signs button').textContent.trim(), 'Catégories');
  assert.equal(room.find('.next-post').textContent.trim(), '下一篇');
  room.find('.pin[data-act=shelf]').click();
  room.frame();
  assert.ok(!room.panel.open && !room.find('.shelf-index').hidden);
  room.find('[data-act=row1]').click();
  room.frame();
  assert.ok(!room.panel.open);
  room.find('.shelf-index').click();
  assert.equal(room.find('.tabs [aria-pressed=true]').dataset.index, '1');
  room.panel.close();
  room.frame();
  assert.ok(!room.find('.overview').hidden && !room.find('.pin[data-act=shelf]').hidden);
  room.find('.overview').click();
  room.frame();
  assert.ok(room.find('.overview').hidden);
  assert.ok(room.find('.pin[data-act=demo-button]') && room.find('header [data-act=demo-button]'));
  room.tap(290, 213);
  assert.equal(room.panel.dataset.view, 'demo-button');
  assert.equal(room.find('#demo-button').dataset.ready, 'yes');
  save('config/appearance.ts', "export default {fontFamily:'system-ui',day:{paper:'#aaccee',tint:'#12345622'},night:{ink:'#ccffaa'}}");
  save('config/reader.ts', "export default {maxWidth:900,maxHeight:550,fontSize:19,drawerWidth:900,outlineOpen:false}");
  save('config/animation.ts', "export default {enabled:false,turnSpeed:2,cameraSpeed:0.5}");
  save('config/layout.ts', "export default {shelf:[8,4],table:[4,-6],book:[-25,1],letter:[-36,3],map:[-34,0]}");
  save('craft.config.ts', "export default {site:{title:'Custom',logo:'/leaf.svg',url:'https://example.org'},letter:{url:'/posts/friend-guide/',label:'Hover'},i18n:{defaultLocale:'fr',languages:['fr']},analytics:{vercount:true,scripts:[{src:'/custom.js',attributes:{'data-id':'abc'}}]},siteInfo:{},friends:[],profile:{name:'Tester',links:[{name:'A',url:'/a/'}]},navigation:[{name:'B',url:'/b/',icon:'/leaf.svg'}],projects:{items:[{name:'Demo',shortName:'D',url:'/b/',icon:'/leaf.svg'}]},footer:{customHtml:'<i>Footer</i>',scripts:[{code:'void 0'},{code:'void 0'}]}}");
  room = build();
  assert.equal(room.find('#compass nav a').getAttribute('href'), '/a/');
  assert.equal(room.find('.link-item').getAttribute('href'), '/b/');
  assert.equal(room.find('.logo img').getAttribute('src'), '/leaf.svg');
  assert.ok(room.find('#letter .custom-footer i'));
  assert.equal(room.find('.craft-footer script'), null);
  assert.equal(room.find('body').querySelectorAll('[data-footer-script]').length, 1);
  assert.equal(room.options.letterHint, 'Hover');
  assert.equal(room.find('.project-rack a').dataset.label, 'D');
  assert.equal(room.find('.project-rack a').dataset.icon, '/leaf.svg');
  assert.equal(room.find('.link-item img').getAttribute('src'), '/leaf.svg');
  assert.equal(room.find('html').lang, 'fr');
  assert.ok(!room.find('header [data-act=language]'));
  assert.ok(room.find('html').hasAttribute('data-motion-off'));
  assert.match(room.find('html').getAttribute('style'), /--day-paper:\s*#aaccee/);
  assert.ok(room.find('.room-tint'));
  assert.equal(room.options.reader.outlineOpen, false);
  assert.equal(room.options.animation.cameraSpeed, 0.5);
  assert.equal(room.find('script[data-craft-analytics]').dataset.counter, 'vercount');
  assert.ok(!fs.readFileSync(path.join(dist, 'AstroCraft.html'), 'utf8').includes('data-craft-analytics'));
  for (const [x, y, view] of [[205,270,'listing'], [490,303,'letter'], [470,150,'friends']]) {
    room.tap(x,y);
    assert.equal(room.panel.dataset.view, view);
    room.panel.close();
    room.frame();
  }
  room.tap(179, 53);
  assert.equal(room.find('.room').dataset.focus, 'shelf');
  fs.renameSync(path.join(cwd, 'config'), path.join(root, 'custom'));
  save('config/scene.ts', "export default {window:'demo-sky',loading:false}");
  save('config/components.ts', "export default {'demo-button':{name:'Custom',label:'Hover',offset:[38,0],settings:{message:'Test settings'}}}");
  const config = `export default {site:{title:'Demo',url:'https://example.org'},i18n:{defaultLocale:'en'},
     features:{language:false,lamp:false,full:false,cat:false,map:false,search:false,shelf:false,clock:false,compass:false,book:false}
}`;
  save('craft.config.ts', config);
  room = build();
  for (const { canvas, find, panel, tap } of [
    room,
    exerciseRoom(dist, path.join(dist, 'AstroCraft.html')),
  ]) {
    assert.equal(canvas.dataset.scenery, 'demo-sky');
    assert.equal(find('.tabs button').textContent, 'Categories');
    assert.equal(find('header [data-act=language]'), null);
    assert.equal(find('#demo-body').textContent, 'Test settings');
    assert.ok(find('#demo-overlay') && find('header [data-act=demo-button]'));
    assert.ok(
      !find('#friends,#compass,.home-base,.shelf-signs,.project-rack,[data-act=full],[data-act=lamp]'),
    );
    tap(43, 250);
    assert.ok(panel.open && panel.dataset.view === 'listing');
    panel.close();
    tap(290, 213);
    assert.ok(!panel.open);
    tap(328, 213);
    assert.ok(panel.open);
    assert.equal(find('#panel-title').textContent, 'Custom');
    panel.close();
    assert.equal(find('header [data-act=demo-button]').title, 'Hover');
    find('header [data-act=demo-button]').click();
    assert.ok(panel.open);
  }
  save('craft.config.ts', config.replace('cat:false', "'demo-button':false,cat:false"));
  room = build();
  assert.ok(!room.find('#demo-overlay,#demo-button,[data-act=demo-button]'));
  room.tap(328, 213);
  assert.ok(!room.panel.open);
  // Remove third-party packages and several built-ins, including a panel and the light switch.
  for (const folder of [
    scene,
    item,
    locale,
    ...[
      'map',
      'compass',
      'clock',
      'lamp',
      'links',
      'projects',
      'letter',
      'language',
      'tilt',
      'music',
      'shelf',
      'cat',
    ].map((s) => 'src/craft/components/' + s),
  ])
    fs.renameSync(path.join(cwd, folder), path.join(root, path.basename(folder)));
  fs.renameSync(path.join(cwd, 'config'), path.join(root, 'partial'));
  save('craft.config.ts', "export default {site:{title:'Clean',url:'https://example.org'}};");
  room = build();
  assert.ok(!room.options.languages.includes('fr'));
  assert.ok(!room.options.windows.includes('demo-sky') && !room.options.enabled.includes('demo-button'));
  assert.ok(!room.find('#friends,#compass,.home-base,.project-rack,.shelf-signs,[data-act=lamp]'));
  console.log(
    'Verified auto-discovery, setup, settings, offsets, click targets, overlays, split configuration, disable and removal.',
  );
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
