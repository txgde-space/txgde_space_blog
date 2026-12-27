import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2] || 'dist/astro-craft');
if (fs.existsSync(out)) throw Error('请指定一个新目录，避免覆盖已有站点');
const copyOptions = {
  recursive: true,
  filter: (file) => !/^agents?\.md$/i.test(path.basename(file)),
};
fs.cpSync('starter', out, copyOptions);
fs.cpSync('src/craft', path.join(out, 'src/craft'), copyOptions);
for (const file of [
  '.gitignore',
  'tsconfig.json',
  'tools/craft-pack.mjs',
  'tools/craft-audit.mjs',
]) {
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
  fs.copyFileSync(file, path.join(out, file));
}
const { dependencies, engines } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const packages = [
  'astro',
  '@astrojs/check',
  '@astrojs/markdown-satteri',
  '@astrojs/rss',
  '@fontsource/jersey-10',
  'cheerio',
  'typescript',
  'vite',
];
const pkg = {
  name: 'astro-craft',
  license: 'MIT',
  version: '0.1.0',
  private: true,
  type: 'module',
  engines,
  scripts: {
    dev: 'astro dev',
    check: 'astro check && astro build',
    build: 'astro build',
    preview: 'astro preview',
    'craft:audit': 'node tools/craft-audit.mjs',
    'craft:pack': 'node tools/craft-pack.mjs',
  },
  dependencies: Object.fromEntries(packages.map((name) => [name, dependencies[name]])),
};
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
// Reuse the host's exact resolved versions without bundling its dependencies.
const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
const required = new Set(['']);
function visit(key) {
  const node = lock.packages[key];
  for (const dep of Object.keys({
    ...node.dependencies,
    ...node.optionalDependencies,
    ...node.peerDependencies,
  })) {
    let parent = key;
    let child;
    do {
      child = (parent ? parent + '/' : '') + 'node_modules/' + dep;
      if (lock.packages[child] || !parent) break;
      parent = parent.split('node_modules/').slice(0, -1).join('node_modules/').replace(/\/$/, '');
    } while (true);
    if (!lock.packages[child] || required.has(child)) continue;
    required.add(child);
    visit(child);
  }
}
lock.name = pkg.name;
lock.version = pkg.version;
lock.packages[''] = { name: pkg.name, version: pkg.version, license: pkg.license, dependencies: pkg.dependencies, engines };
visit('');
for (const key of Object.keys(lock.packages)) if (!required.has(key)) delete lock.packages[key];
fs.writeFileSync(path.join(out, 'package-lock.json'), JSON.stringify(lock, null, 2) + '\n');
console.log('Created', out);
