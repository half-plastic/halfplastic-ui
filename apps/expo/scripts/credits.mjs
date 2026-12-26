/**
 * Writes docs/credits.md: who made the original of every animation, and which
 * pictures have to be credited by licence.
 *
 *   node apps/expo/scripts/credits.mjs
 *
 * Reads src/data/credits.ts (makers and links), src/data/demos.ts (which app
 * each animation is from) and every assets/<demo>/SOURCES.md. Run it again after
 * changing any of them; don't edit docs/credits.md by hand. Needs Node 22.18 or
 * newer, which can import TypeScript files.
 *
 * In SOURCES.md it finds the works under CC BY and CC BY-SA in three forms:
 *   - a table with a licence column;
 *   - a table without one, under a paragraph that names the licence;
 *   - a list item: `file.webp`: [Title](link) by Author, CC BY 4.0.
 * It stops with an error if a file mentions such a licence and nothing was found.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { creditFor } from '../src/data/credits.ts';
import { project } from '../src/data/project.ts';

const expo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(expo, '../../docs/credits.md');

/** Folders without a SOURCES.md. All but `luma` hold pictures that are not free to reuse. */
const WITHOUT_SOURCES = {
  'binders-decks': 'Disney Lorcana cards. The artwork and names belong to Disney and Ravensburger.',
  district: 'Film posters, stills, cast photographs and trailer clips, found through TMDB and YouTube. They belong to the studios and photographers.',
  luma: 'Event posters drawn for this demo.',
  mrmr: 'Community pictures, as shown in the app.',
  nfts: 'Cut from a recording of the Family app. The art belongs to its makers.',
};
/** Folders in assets/ that belong to the gallery itself. */
const NOT_DEMOS = ['icons', 'images', 'previews'];

const BY = /CC BY/;
const LICENCES = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 2.5': 'https://creativecommons.org/licenses/by/2.5/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
};

// ---- makers ----------------------------------------------------------------

const demosSource = readFileSync(path.join(expo, 'src/data/demos.ts'), 'utf8');
const demos = [...demosSource.matchAll(/slug: '([^']+)',\s*app: '([^']+)',\s*title: '([^']+)'/g)].map((m) => ({
  slug: m[1],
  app: m[2],
  title: m[3],
}));
const apps = [...new Set(demos.map((d) => d.app))].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

const LINK_NAMES = { store: 'App Store', beta: 'TestFlight', post: 'the original post' };
const cell = (text) => text.replaceAll('|', '\\|').replace(/\s+/g, ' ').trim();

const makers = apps.map((app) => {
  const credit = creditFor(app);
  if (!credit) throw new Error(`No credit for ${app} in src/data/credits.ts`);
  const links = credit.links.map((l) => `[${LINK_NAMES[l.kind] ?? l.label}](${l.url})`).join(' · ');
  const own = demos.filter((d) => d.app === app).map((d) => `[${d.title}](../${project.folder(d.slug)})`);
  const about = credit.about ? `<br>${credit.about}` : '';
  return `| **${cell(app.split(':')[0])}**${about} | ${cell(credit.by)} | ${links} | ${own.join('<br>')} |`;
});

// ---- pictures --------------------------------------------------------------

const cells = (row) =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());

const licenceName = (text) => text.match(/CC BY(?:-SA)? \d\.\d/)?.[0];
const linkIn = (text) => text.match(/\]\((\S+)\)(?=[\s|,.;]|$)/)?.[1] ?? text.match(/<(https?:[^>]+)>/)?.[1];
const plain = (text) =>
  text
    .replace(/\[(.*)\]\(\S+\)/, '$1')
    .replace(/<a [^>]*>?|<\/a>/g, '')
    .replace(/, treated the same way$/, '')
    .trim();

/** Author fields copied from Commons sometimes carry a cut-off link. */
function author(text) {
  const clean = plain(text).replace(/\s+at$/, '').replace(/^The original uploader was /, '');
  return clean || 'not named';
}

function siteAuthor(url) {
  if (url.includes('openfoodfacts')) return 'Open Food Facts contributors';
  if (url.includes('openbeautyfacts')) return 'Open Beauty Facts contributors';
  if (url.includes('openproductsfacts')) return 'Open Products Facts contributors';
  return 'see the source';
}

function worksIn(markdown) {
  const works = [];
  const blocks = markdown.split(/\n(?=\s*\n)/).map((b) => b.replace(/^\s*\n/, ''));
  let before = '';
  for (const block of blocks) {
    const lines = block.split('\n').filter((l) => l.trim());
    if (lines[0]?.startsWith('|')) {
      const head = cells(lines[0]).map((h) => h.toLowerCase());
      const at = (...names) => head.findIndex((h) => names.includes(h));
      const licence = at('licence');
      const file = at('file', 'used in', 'tile');
      const work = at('photograph', 'map', 'picture', 'product');
      const by = at('by', 'made by', 'owner', 'made or owned by', 'who made it, and the licence');
      const source = at('source', 'page');
      for (const line of lines.slice(2)) {
        const c = cells(line);
        const name = licenceName(licence >= 0 ? c[licence] : before);
        if (!name || !BY.test(licence >= 0 ? c[licence] : before)) continue;
        const url = linkIn(c[work]) ?? linkIn(c[source] ?? '');
        works.push({
          title: plain(c[work]),
          url,
          by: by >= 0 ? author(c[by]) : siteAuthor(url),
          licence: name,
          files: head[file] === 'tile' ? `the "${c[file]}" tile` : c[file],
        });
      }
    } else {
      // List items, each with the lines that continue it.
      const items = lines.reduce((all, line) => {
        if (/^- /.test(line)) all.push(line.slice(2));
        else if (all.length && /^\s/.test(line)) all[all.length - 1] += ` ${line.trim()}`;
        return all;
      }, []);
      for (const item of items) {
        const m = item.match(/^(.+?): (?:\[(.+?)\]\((\S+)\)|"(.+?)") by (.+?), (CC BY(?:-SA)? \d\.\d)/);
        if (m) works.push({ title: m[2] ?? m[4], url: m[3] ?? linkIn(item), by: m[5], licence: m[6], files: m[1] });
      }
    }
    before = block;
  }
  return works;
}

const folders = readdirSync(path.join(expo, 'assets'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !NOT_DEMOS.includes(d.name))
  .map((d) => d.name)
  .sort();

const overview = [];
const lists = [];
let total = 0;
for (const folder of folders) {
  const file = path.join(expo, 'assets', folder, 'SOURCES.md');
  if (!existsSync(file)) {
    if (!WITHOUT_SOURCES[folder]) throw new Error(`assets/${folder} has no SOURCES.md and no note in this script`);
    overview.push(`| \`${folder}\` | ${WITHOUT_SOURCES[folder]} | | ${folder === 'luma' ? '' : 'yes'} |`);
    continue;
  }
  const markdown = readFileSync(file, 'utf8');
  const works = worksIn(markdown);
  if (BY.test(markdown) && !works.length) throw new Error(`assets/${folder}/SOURCES.md names CC BY, but no work could be read from it`);
  for (const w of works) if (!w.url) throw new Error(`assets/${folder}/SOURCES.md: no link for "${w.title}"`);
  const link = `[SOURCES.md](../apps/expo/assets/${folder}/SOURCES.md)`;
  const restricted = /not free|isn't free|not freely|None of these (are|pictures)|trademark/i.test(markdown);
  overview.push(`| \`${folder}\` | ${link} | ${works.length || ''} | ${restricted ? 'yes' : ''} |`);
  if (!works.length) continue;
  total += works.length;
  const rows = works.map((w) => {
    const share = w.licence.includes('-SA');
    const licence = LICENCES[w.licence.replace('-SA', '')].replace('/by/', share ? '/by-sa/' : '/by/');
    const title = cell(w.title).replaceAll('[', '\\[').replaceAll(']', '\\]');
    return `| [${title}](${w.url}) | ${cell(w.by)} | [${w.licence}](${licence}) | ${cell(w.files)} |`;
  });
  lists.push(
    `<details>\n<summary><b>${folder}</b>: ${works.length} ${works.length === 1 ? 'work' : 'works'}</summary>\n\n` +
      `| Work | By | Licence | Used in |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n\n</details>`
  );
}

// ---- the page --------------------------------------------------------------

writeFileSync(
  out,
  `<!-- Written by apps/expo/scripts/credits.mjs. Change credits.ts or a SOURCES.md and run it again. -->

# Credits

The interactions in this project were designed by the people below. The code here is a rebuild, written from watching the apps. halfplastic ui is not affiliated with, or endorsed by, any of them.

- [Apps and their makers](#apps-and-their-makers)
- [Picture licences](#picture-licences)
- [Works credited by licence](#works-credited-by-licence)

## Apps and their makers

| App | Made by | Links | Animations here |
| --- | --- | --- | --- |
${makers.join('\n')}

## Picture licences

The [MIT licence](../LICENSE) covers the code. It does not cover the pictures. App names, logos and icons, including every file in \`apps/expo/assets/icons\`, are trademarks of their owners and are here only to say which app an animation is from.

Each demo's pictures are in \`apps/expo/assets/<demo>\`, with a \`SOURCES.md\` that says where every file came from, who made it and on what terms. Read it before you use a picture for anything else. The stills in \`docs/media\` and the recordings in \`apps/expo/assets/previews\` show the same pictures, on the same terms.

| Folder | Where the pictures come from | Works to credit | Has pictures or logos that are not free to reuse |
| --- | --- | --- | --- |
${overview.join('\n')}

Map data in \`places\` and the park outlines in \`corner\` are © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, under the Open Database License.

## Works credited by licence

These ${total} entries are under Creative Commons licences that ask for credit. Most were cropped, scaled or cut out; each \`SOURCES.md\` says what was changed. Changed versions of CC BY-SA works stay under the same licence.

${lists.join('\n\n')}
`
);
console.log(`docs/credits.md: ${apps.length} apps, ${total} works to credit`);
