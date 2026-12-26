import json from '../generated/data.json';

export interface SourceFile {
  /** From the root of the repo. */
  path: string;
  name: string;
  /** In the animation's own part of the app, not something the whole project shares. */
  local: boolean;
  lines: number;
  bytes: number;
}

export type LinkKind = 'store' | 'beta' | 'site' | 'x' | 'post';

export interface Credit {
  by: string;
  about?: string;
  links: { kind: LinkKind; label: string; url: string }[];
}

export interface Demo {
  slug: string;
  app: string;
  title: string;
  description: string;
  tags: string[];
  /** File name in generated/icons. */
  icon: string;
  /** Its code, from the root of the repo. */
  folder: string;
  credit: Credit | null;
  /** The design groups it is in. */
  groups: string[];
  root: string;
  files: SourceFile[];
  packages: string[];
  assets: string[];
}

export interface Group {
  id: string;
  key: string;
  label: string;
  slugs: string[];
}

export interface Kind {
  id: 'design' | 'app' | 'effect';
  label: string;
  groups: Group[];
}

/** Written by scripts/prepare.mjs from the app's data files. */
const data = json as unknown as { project: { name: string; repo: string | null }; demos: Demo[]; kinds: Kind[] };

export const { project, demos, kinds } = data;

/** An address on this site, wherever its root is. */
export const href = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

/** "mrmr: local communities" is mrmr. */
export const shortName = (app: string) => app.split(':')[0];

export const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export const groupHref = (kind: Kind, group: Group) => href(`?${kind.id}=${group.key}`);

/** A folder or a file on GitHub, if the project has an address there. */
export const onGitHub = (path: string, type: 'tree' | 'blob' = 'tree') => (project.repo ? `${project.repo}/${type}/main/${path}` : null);

/** Where a file's coloured code is served, for the switcher to load. */
export const codePath = (file: SourceFile) => file.path.replace(/^apps\/expo\/src\//, '');

export const linkNames: Record<LinkKind, string> = {
  store: 'App Store',
  beta: 'Beta',
  site: 'Website',
  x: 'X',
  post: 'Post',
};

/** The description in short paragraphs, two sentences to each, as the app has it. */
export function paragraphs(text: string): string[] {
  const sentences = text.split(/(?<=[.?!])\s+(?=[A-Z])/);
  return Array.from({ length: Math.ceil(sentences.length / 2) }, (_, i) => sentences.slice(i * 2, i * 2 + 2).join(' '));
}

/** As many whole sentences as fit in a search result. */
export function summary(text: string, max = 158): string {
  let out = '';
  for (const sentence of text.split(/(?<=[.?!])\s+(?=[A-Z])/)) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  return out || `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`;
}
