/**
 * Reads the app's own data files and writes what the site needs from them to
 * `src/generated/` (git-ignored). Runs before `dev`, `build` and `check`.
 *
 * The data files are TypeScript that imports React Native components and
 * `require()`s assets. Each one is compiled on its own and run with a small
 * `require` of ours: data files are followed, an asset becomes its path, and
 * everything else becomes a stand-in that only knows its own name.
 */
import { build, transformSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SITE, '../..');
const EXPO = path.join(REPO, 'apps/expo');
const SRC = path.join(EXPO, 'src');
const DATA = path.join(SRC, 'data');
const OUT = path.join(SITE, 'src/generated');
/** Rasters of the icons that are components in the app, by slug. */
const DRAWN_ICONS = path.join(SITE, 'src/assets/icons');
/** Pages of the site that an animation can't be called. */
const TAKEN = ['about', 'try', 'code', '404'];

const fail = (message) => {
  console.error(`\nprepare: ${message}\n`);
  process.exit(1);
};
const inRepo = (file) => path.relative(REPO, file).split(path.sep).join('/');
const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

// --- The data -------------------------------------------------------------

const loaded = new Map();

function load(file) {
  if (loaded.has(file)) return loaded.get(file).exports;
  const module = { exports: {} };
  loaded.set(file, module);
  const { code } = transformSync(fs.readFileSync(file, 'utf8'), { loader: 'ts', format: 'cjs', target: 'node22', sourcefile: file });
  new Function('module', 'exports', 'require', code)(module, module.exports, (id) => requireFrom(file, id));
  return module.exports;
}

function requireFrom(file, id) {
  if (id.startsWith('@/assets/')) return { asset: path.join(EXPO, id.slice(2)) };
  const target = id.startsWith('@/') ? path.join(SRC, id.slice(2)) : id.startsWith('.') ? path.resolve(path.dirname(file), id) : null;
  if (target && path.dirname(target) === DATA) return load(`${target}.ts`);
  return new Proxy({}, { get: (_, name) => (name === '__esModule' ? true : { component: String(name), from: id }) });
}

const data = (name) => load(path.join(DATA, `${name}.ts`));
const { demos } = data('demos');
const { filterKinds, filtersOf } = data('filters');
const { creditFor } = data('credits');
const { project } = data('project');
/** Slug to screen; a screen here is the name of a component and the file it is in. */
const { demoScreens } = load(path.join(SRC, 'demos/registry.ts'));

if (!demos?.length) fail('found no animations in apps/expo/src/data/demos.ts');

// --- The code -------------------------------------------------------------

const CODE = /\.(tsx?|jsx?)$/;
const ENDINGS = ['.tsx', '.ts', '/index.tsx', '/index.ts'];
/** The same component again for one platform: glass.tsx and glass.ios.tsx. */
const PLATFORMS = ['ios', 'android', 'native', 'web'];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : CODE.test(entry.name) ? [full] : [];
  });
}

/** What a file imports, comments and types included: good enough to list files by. */
const importsOf = (code) => [
  ...[...code.matchAll(/^\s*(?:import|export)\b[^'"`;]*?from\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ...[...code.matchAll(/^\s*import\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ...[...code.matchAll(/\b(?:require|import)\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]),
];

function resolveCode(from, id) {
  const base = id.startsWith('@/') ? path.join(SRC, id.slice(2)) : path.resolve(path.dirname(from), id);
  const stem = ENDINGS.map((e) => base + e).find(isFile);
  const found = stem ? [stem] : [];
  for (const p of PLATFORMS) found.push(...['.tsx', '.ts'].map((e) => `${base}.${p}${e}`).filter(isFile));
  return found;
}

const packageOf = (id) => id.split('/').slice(0, id.startsWith('@') ? 2 : 1).join('/');
const demoFolders = demos.map((d) => path.join(REPO, project.folder(d.slug)));
const inside = (file, folder) => file.startsWith(folder + path.sep);

/**
 * An animation's files: its folder, without the folders of other animations
 * inside it, and whatever its screen and those files import from the rest of
 * the app. Two animations of one app can share most of their code.
 */
function codeOf(slug) {
  const folder = path.join(REPO, project.folder(slug));
  if (!fs.existsSync(folder)) fail(`no folder ${project.folder(slug)} for "${slug}" (see apps/expo/src/data/project.ts)`);
  const screen = demoScreens[slug];
  const entry = screen && resolveCode(path.join(SRC, 'demos/registry.ts'), screen.from)[0];
  if (!entry) fail(`"${slug}" is not in apps/expo/src/demos/registry.ts`);

  const nested = demoFolders.filter((f) => inside(f, folder));
  const files = new Set([entry, ...walk(folder).filter((f) => !nested.some((n) => inside(f, n)))]);
  const packages = new Set();
  const assets = new Set();
  // Grows while it is read, until nothing new is imported.
  for (const file of files) {
    for (const id of importsOf(fs.readFileSync(file, 'utf8'))) {
      if (id.startsWith('@/assets/')) assets.add(id.split('/')[2]);
      else if (id.startsWith('.') || id.startsWith('@/')) for (const f of resolveCode(file, id)) files.add(f);
      else packages.add(packageOf(id));
    }
  }

  // crouton for both crouton/scaling and crouton/steps.
  const demosDir = path.join(SRC, 'demos');
  const root = path.join(demosDir, path.relative(demosDir, folder).split(path.sep)[0]);
  const list = [...files].map((file) => {
    const text = fs.readFileSync(file, 'utf8');
    const local = inside(file, root);
    return {
      path: inRepo(file),
      /** As shown: from the app's folder in `demos`, or from `src` for what the whole project shares. */
      name: path.relative(local ? root : SRC, file).split(path.sep).join('/'),
      local,
      lines: text.trimEnd().split('\n').length,
      bytes: Buffer.byteLength(text),
    };
  });
  const rank = (f) => [f.path !== inRepo(entry), !f.local, !inside(path.join(REPO, f.path), folder), f.name.split('/').length].map(Number);
  list.sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    const at = x.findIndex((v, i) => v !== y[i]);
    return at < 0 ? a.name.localeCompare(b.name, 'en') : x[at] - y[at];
  });
  return {
    root: inRepo(root),
    files: list,
    packages: [...packages].filter((p) => p !== 'react' && p !== 'react-native').sort(),
    assets: [...assets].filter((a) => a !== 'icons' && a !== 'previews').sort(),
  };
}

// --- The pictures ---------------------------------------------------------

const written = new Set();

/** Copies a file if it isn't there already, as a clone where the disk can do that. */
function copy(from, folder, name) {
  if (!isFile(from)) fail(`missing file ${inRepo(from)}`);
  const to = path.join(OUT, folder, name);
  written.add(to);
  const a = fs.statSync(from);
  const b = fs.statSync(to, { throwIfNoEntry: false });
  if (b?.size === a.size && b.mtimeMs >= a.mtimeMs) return;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to, fs.constants.COPYFILE_FICLONE);
  fs.utimesSync(to, a.atime, new Date(Math.ceil(a.mtimeMs) + 1));
}

function iconOf({ slug, icon }) {
  if (icon.kind === 'image') {
    const name = path.basename(icon.source.asset);
    copy(icon.source.asset, 'icons', name);
    return name;
  }
  const drawn = path.join(DRAWN_ICONS, `${slug}.png`);
  if (!isFile(drawn)) {
    fail(`"${slug}" has a drawn icon (${icon.Logo?.component}). Save it as a 256 px PNG, background included, in ${inRepo(drawn)}`);
  }
  copy(drawn, 'icons', `drawn-${slug}.png`);
  return `drawn-${slug}.png`;
}

// --- Out ------------------------------------------------------------------

const list = demos.map((demo) => {
  const { slug, app, title, description, tags, preview } = demo;
  if (TAKEN.includes(slug)) fail(`the slug "${slug}" is a page of the site`);
  if (!preview?.video) fail(`"${slug}" has no preview video in apps/expo/src/data/demos.ts`);
  copy(preview.still.asset, 'previews', `${slug}.webp`);
  copy(preview.video.asset, 'previews', `${slug}.mp4`);
  return {
    slug,
    app,
    title,
    description,
    tags,
    icon: iconOf(demo),
    folder: project.folder(slug),
    credit: creditFor(app) ?? null,
    groups: filtersOf(slug).map((f) => f.id),
    ...codeOf(slug),
  };
});

const urlName = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const kinds = filterKinds.map(({ id, label, groups }) => ({
  id,
  label,
  groups: groups.map((g) => ({
    id: g.id,
    /** Its name in the address: ?effect=glass, ?app=ten-ten. */
    key: urlName(id === 'app' ? g.label : g.id.replace(/^\w+:/, '')),
    label: g.label,
    slugs: demos.filter((d) => g.slugs.includes(d.slug)).map((d) => d.slug),
  })),
}));

copy(path.join(REPO, 'docs/brand/icon.png'), 'brand', 'icon.png');
copy(path.join(REPO, 'docs/brand/icon-rounded.png'), 'brand', 'icon-rounded.png');

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(
  path.join(OUT, 'data.json'),
  JSON.stringify({ project: { name: project.name, repo: project.repo }, demos: list, kinds }, null, 1),
);

// The app's own search, with the list it looks through and nothing of React Native.
const forSearch = demos.map(({ slug, app, title, description, tags }) => ({ slug, app, title, description, tags }));
await build({
  stdin: {
    contents: `import { searchDemos } from './search';\nexport const search = (query) => searchDemos(query).map((d) => d.slug);`,
    resolveDir: DATA,
    loader: 'js',
  },
  outfile: path.join(OUT, 'search.js'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  legalComments: 'none',
  logLevel: 'error',
  plugins: [
    {
      name: 'plain-demos',
      setup(b) {
        b.onResolve({ filter: /^(\.|@\/data)\/demos$/ }, () => ({ path: 'demos', namespace: 'plain' }));
        b.onLoad({ filter: /.*/, namespace: 'plain' }, () => ({ contents: `export const demos = ${JSON.stringify(forSearch)};`, loader: 'js' }));
      },
    },
  ],
});
fs.writeFileSync(path.join(OUT, 'search.d.ts'), 'export function search(query: string): string[];\n');

// Pictures of animations that have gone.
for (const folder of ['previews', 'icons', 'brand']) {
  for (const name of fs.readdirSync(path.join(OUT, folder))) {
    const file = path.join(OUT, folder, name);
    if (!written.has(file)) fs.rmSync(file);
  }
}

const files = new Set(list.flatMap((d) => d.files.map((f) => f.path)));
console.log(`prepare: ${list.length} animations, ${files.size} source files, ${written.size} pictures and videos`);
