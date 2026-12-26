import type { Line, Pane, Run } from './model';

/** Folders are objects, files are their text. All of it is made up. */
type Folder = { [name: string]: Folder | string };

const FILES: Folder = {
  code: {
    tidepool: {
      '.gitignore': 'node_modules\ndist',
      LICENSE: 'MIT License',
      'README.md': '# tidepool\nTide tables for places without a harbour.\n\n  npm run dev',
      'package.json': '{\n  "name": "tidepool",\n  "version": "0.4.2",\n  "type": "module"\n}',
      src: { 'forecast.ts': 'export function forecast() {}', 'harmonics.ts': 'export const M2 = 28.984;', 'index.ts': "import './forecast';" },
      stations: { 'cove.json': '{ "m2": 1.42, "s2": 0.51 }', 'north-pier.json': '{ "m2": 1.08, "s2": 0.33 }', 'saltmarsh.json': '{ "m2": 0.94, "s2": 0.29 }' },
      test: { 'forecast.test.ts': "test('high water', () => {});" },
    },
    lanterns: {
      'Cargo.toml': '[package]\nname = "lanterns"\nversion = "0.1.0"',
      'README.md': '# lanterns\nA string of lights you can program.',
      src: { 'main.rs': 'fn main() {}' },
    },
  },
  journal: { 'december.md': '# December', 'garden.md': '# Garden\nGarlic in by the 10th.', 'reading.md': '# Reading' },
  music: { 'demos.txt': 'low tide (take 3)\nferry song' },
  'todo.txt': '[x] renew library card\n[ ] fix the gate\n[ ] call the boatyard',
};

const COMMANDS = ['ls', 'cd', 'pwd', 'echo', 'cat', 'clear', 'help', 'git', 'whoami', 'date', 'exit'];

/** `~/code/x` plus `../y`, without looking whether it exists. */
function resolve(cwd: string, to: string) {
  const parts = to.startsWith('~') ? [] : cwd.split('/').slice(1);
  for (const step of to.replace(/^~\/?/, '').split('/')) {
    if (step === '' || step === '.') continue;
    if (step === '..') parts.pop();
    else parts.push(step);
  }
  return ['~', ...parts].join('/');
}

function find(path: string): Folder | string | undefined {
  let at: Folder | string | undefined = FILES;
  for (const step of path.split('/').slice(1)) {
    if (typeof at !== 'object' || !Object.hasOwn(at, step)) return undefined;
    at = at[step];
  }
  return at;
}

/** The line as zsh colours it while you type: the command by whether it exists, arguments underlined if they are paths. */
export function highlight(text: string, cwd: string): Line {
  return (text.match(/\s+|"[^"]*"?|'[^']*'?|[^\s]+/g) ?? []).map((t, i): Run => {
    if (i === 0) return COMMANDS.includes(t) ? { t, c: 'green' } : { t, c: 'red', b: true };
    if (/^["']/.test(t)) return { t, c: 'amber' };
    return /\S/.test(t) && find(resolve(cwd, t)) !== undefined ? { t, u: true } : { t };
  });
}

const say = (t: string): Line => [{ t }];

/** Names in columns, filled downwards, folders in blue. */
function table(folder: Folder, cols: number, all: boolean): Line[] {
  const names = Object.keys(folder)
    .filter((n) => all || !n.startsWith('.'))
    .sort((a, b) => a.localeCompare(b));
  if (names.length === 0) return [];
  const width = Math.max(...names.map((n) => n.length)) + 2;
  const across = Math.max(1, Math.floor((cols + 2) / width));
  const down = Math.ceil(names.length / across);
  return Array.from({ length: down }, (_, row) =>
    names
      .filter((_name, i) => i % down === row)
      .map((n): Run => ({ t: n.padEnd(width), c: typeof folder[n] === 'object' ? 'blue' : 'fg' })),
  );
}

function git(args: string[], cwd: string): { out: Line[]; ok: boolean } {
  const repo = cwd.split('/').slice(0, 3).join('/');
  if (!/^~\/code\/[^/]+$/.test(repo)) return { out: [say('fatal: not a git repository')], ok: false };
  switch (args[0]) {
    case undefined:
    case 'status':
      return {
        ok: true,
        out: [
          say('On branch main'),
          say('Changes not staged for commit:'),
          [{ t: '        modified:   src/forecast.ts', c: 'red' }],
          say('Untracked files:'),
          [{ t: '        stations/saltmarsh.json', c: 'red' }],
        ],
      };
    case 'branch':
      return { ok: true, out: [[{ t: '* ' }, { t: 'main', c: 'green' }], say('  neap-tides')] };
    case 'log':
      return {
        ok: true,
        out: [
          [{ t: '4be19c2 ', c: 'amber' }, { t: 'Round high water to the minute' }],
          [{ t: 'a07d3f8 ', c: 'amber' }, { t: 'Add the cove station' }],
          [{ t: '91c5e60 ', c: 'amber' }, { t: 'First tide table' }],
        ],
      };
    default:
      return { ok: false, out: [say(`git: '${args[0]}' is not a git command.`)] };
  }
}

function run(text: string, cwd: string, cols: number): { out: Line[]; ok: boolean; cwd?: string; clear?: boolean } {
  const [name, ...args] = (text.match(/"[^"]*"|'[^']*'|[^\s]+/g) ?? []).map((w) => w.replace(/^["']|["']$/g, ''));
  const target = args.find((a) => !a.startsWith('-'));
  const path = resolve(cwd, target ?? '');
  switch (name) {
    case 'ls': {
      const at = find(path);
      if (at === undefined) return { out: [say(`ls: ${target}: No such file or directory`)], ok: false };
      return { out: typeof at === 'string' ? [say(target ?? '')] : table(at, cols, args.some((a) => /^-\w*a/.test(a))), ok: true };
    }
    case 'cd': {
      const to = target ? path : '~';
      const at = find(to);
      if (at === undefined) return { out: [say(`cd: no such file or directory: ${target}`)], ok: false };
      if (typeof at === 'string') return { out: [say(`cd: not a directory: ${target}`)], ok: false };
      return { out: [], ok: true, cwd: to };
    }
    case 'pwd':
      return { out: [say(cwd.replace('~', '/Users/juniper'))], ok: true };
    case 'echo':
      return { out: [say(args.join(' '))], ok: true };
    case 'cat': {
      const at = target ? find(path) : undefined;
      if (typeof at === 'string') return { out: at.split('\n').map(say), ok: true };
      return { out: [say(`cat: ${target ?? ''}: ${at ? 'Is a directory' : 'No such file or directory'}`)], ok: false };
    }
    case 'whoami':
      return { out: [say('juniper')], ok: true };
    case 'date':
      return { out: [say(new Date().toString().slice(0, 24))], ok: true };
    case 'git':
      return git(args, cwd);
    case 'help':
      return { out: [say('A pretend shell. It knows:'), [{ t: COMMANDS.join('  '), c: 'green' }]], ok: true };
    case 'clear':
      return { out: [], ok: true, clear: true };
    default:
      return { out: [say(`zsh: command not found: ${name}`)], ok: false };
  }
}

export const PROMPT = '❯ ';

/** Return was pressed. Once run, a prompt is cut down to its arrow, as the app's shell does. */
function enter(pane: Pane, cols: number): Pane {
  const text = pane.draft.trim();
  const arrow: Run = { t: PROMPT, c: pane.failed ? 'red' : 'pink' };
  const echoed: Line = [arrow, ...highlight(pane.draft, pane.cwd)];
  const fresh = { ...pane, draft: '', caret: 0 };
  if (!text) return { ...fresh, lines: [...pane.lines, [arrow]] };
  const { out, ok, cwd = pane.cwd, clear } = run(text, pane.cwd, cols);
  const past = [...pane.past, text];
  return { ...fresh, cwd, failed: !ok, past, recall: past.length, lines: clear ? [] : [...pane.lines, echoed, ...out].slice(-300) };
}

export type Key = 'enter' | 'up' | 'down' | 'left' | 'right' | 'tab' | 'escape' | 'interrupt' | 'clear';

/** An agent takes the message and says it will get to it. */
function ask(pane: Pane): Pane {
  const text = pane.draft.trim();
  if (!text) return pane;
  const lines: Line[] = [[{ t: `❯ ${text}`, c: 'dim' }], [], [{ t: '● ', c: 'green' }, { t: 'Queued. I’ll pick that up once the tests are done.' }], []];
  return { ...pane, draft: '', caret: 0, lines: [...pane.lines, ...lines] };
}

function complete(pane: Pane): Pane {
  const word = pane.draft.match(/[^\s]*$/)?.[0] ?? '';
  const cut = word.lastIndexOf('/') + 1;
  const at = find(resolve(pane.cwd, word.slice(0, cut)));
  const first = word === pane.draft;
  const from = first ? COMMANDS : typeof at === 'object' ? Object.keys(at) : [];
  const hit = word ? from.find((n) => n.startsWith(word.slice(cut))) : undefined;
  if (!hit) return pane;
  const draft = pane.draft.slice(0, pane.draft.length - word.length + cut) + hit + (typeof at === 'object' && typeof at[hit] === 'object' ? '/' : ' ');
  return { ...pane, draft, caret: draft.length };
}

/** A key that isn't text, for whatever is running in the pane. */
export function press(pane: Pane, key: Key, cols: number): Pane {
  if (pane.program === 'neovim' || pane.program === 'git') {
    const by = { up: [-1, 0], down: [1, 0], enter: [1, 0], left: [0, -1], right: [0, 1] }[key as string];
    if (!by) return pane;
    const row = Math.min(pane.lines.length - 1, Math.max(0, pane.row + by[0]));
    const length = pane.lines[row].reduce((n, r) => n + r.t.length, 0);
    return { ...pane, row, caret: Math.min(Math.max(0, length - 1), Math.max(0, pane.caret + by[1])) };
  }
  switch (key) {
    case 'enter':
      return pane.program === 'shell' ? enter(pane, cols) : ask(pane);
    case 'left':
      return { ...pane, caret: Math.max(0, pane.caret - 1) };
    case 'right':
      return { ...pane, caret: Math.min(pane.draft.length, pane.caret + 1) };
    case 'up':
    case 'down': {
      const recall = Math.min(pane.past.length, Math.max(0, pane.recall + (key === 'up' ? -1 : 1)));
      const draft = pane.past[recall] ?? '';
      return { ...pane, recall, draft, caret: draft.length };
    }
    case 'tab':
      return pane.program === 'shell' ? complete(pane) : pane;
    case 'interrupt':
      if (pane.program !== 'shell') return { ...pane, draft: '', caret: 0 };
      return { ...pane, draft: '', caret: 0, lines: [...pane.lines, [{ t: PROMPT, c: 'pink' }, ...highlight(pane.draft, pane.cwd), { t: '^C' }]] };
    case 'clear':
      return pane.program === 'shell' ? { ...pane, lines: [] } : pane;
    case 'escape':
      return pane;
  }
}
