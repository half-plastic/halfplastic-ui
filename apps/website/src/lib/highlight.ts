import fs from 'node:fs';
import path from 'node:path';

import { createHighlighter, type ThemeRegistrationRaw } from 'shiki';

/** Colours and the class each is written as, which keeps the pages a third of the size of inline styles. */
const INK = '#dddcd4';
const CLASSES: Record<string, string> = {
  '#92928c': 'c', // comments
  '#9fb9c4': 'k', // keywords
  '#ecc48f': 's', // strings
  '#f2a78d': 'n', // numbers, constants
  '#7ddcee': 'f', // functions, components
  '#c5d3a0': 't', // types
};
const [comment, keyword, string, number, fn, type] = Object.keys(CLASSES);

const theme: ThemeRegistrationRaw = {
  name: 'halfplastic',
  type: 'dark',
  colors: { 'editor.background': '#0e0e0e', 'editor.foreground': INK },
  settings: [
    { settings: { foreground: INK } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: comment } },
    { scope: ['keyword', 'storage', 'keyword.operator.new', 'keyword.operator.expression'], settings: { foreground: keyword } },
    { scope: ['keyword.operator'], settings: { foreground: INK } },
    { scope: ['string', 'punctuation.definition.string', 'string.regexp'], settings: { foreground: string } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character'], settings: { foreground: number } },
    { scope: ['entity.name.function', 'support.function', 'entity.name.tag', 'support.class.component'], settings: { foreground: fn } },
    { scope: ['entity.name.type', 'support.type.primitive', 'support.type.builtin', 'entity.other.inherited-class'], settings: { foreground: type } },
    { scope: ['meta.template.expression', 'punctuation.definition.template-expression'], settings: { foreground: INK } },
  ],
};

const highlighter = createHighlighter({ themes: [theme], langs: ['tsx'] });
const done = new Map<string, Promise<string>>();

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function run(file: string): Promise<string> {
  // The scripts in package.json always run from apps/website.
  const code = fs.readFileSync(path.resolve(process.cwd(), '../..', file), 'utf8').trimEnd();
  const lines = (await highlighter).codeToTokensBase(code, { lang: 'tsx', theme });
  return lines
    .map((tokens) => {
      let html = '';
      let open = '';
      for (const { content, color } of tokens) {
        // Spaces have no colour, so they join whatever is open.
        const name = content.trim() ? (CLASSES[color?.toLowerCase() ?? ''] ?? '') : open;
        if (name !== open) html += `${open && '</span>'}${name && `<span class=${name}>`}`;
        open = name;
        html += escape(content);
      }
      return html + (open && '</span>');
    })
    .join('\n');
}

/** A source file, by its path in the repo, as coloured HTML for inside a `<code>`. */
export function highlight(file: string): Promise<string> {
  let html = done.get(file);
  if (!html) done.set(file, (html = run(file)));
  return html;
}
