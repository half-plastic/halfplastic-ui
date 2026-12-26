import type { Line, Pane, Run } from './model';
import { highlight, PROMPT } from './shell';

export type Screen = { lines: Line[]; cursor: { row: number; col: number; under: string } };

const length = (line: Line) => line.reduce((n, r) => n + r.t.length, 0);

/** Breaks a line wherever it reaches the edge, mid-word if need be, as terminals do. */
function wrap(line: Line, cols: number): Line[] {
  const rows: Line[] = [[]];
  let col = 0;
  for (const run of line) {
    let t = run.t;
    while (t) {
      if (col === cols) {
        rows.push([]);
        col = 0;
      }
      const piece = t.slice(0, cols - col);
      rows[rows.length - 1].push({ ...run, t: piece });
      col += piece.length;
      t = t.slice(piece.length);
    }
  }
  return rows;
}

/** Breaks between words, for programs that lay out their own text. */
function flow(line: Line, cols: number): Line[] {
  const indent = /^\s*(?:[●•✻-]\s)?/.exec(line.map((r) => r.t).join(''))?.[0].length ?? 0;
  const rows: Line[] = [[]];
  let col = 0;
  for (const run of line) {
    for (const word of run.t.match(/\s+|[^\s]+/g) ?? []) {
      if (col + word.length > cols && col > indent) {
        rows.push(indent ? [{ t: ' '.repeat(indent) }] : []);
        col = indent;
        if (/^\s/.test(word)) continue;
      }
      rows[rows.length - 1].push({ ...run, t: word });
      col += word.length;
    }
  }
  return rows;
}

function cut(line: Line, cols: number): Line {
  let left = cols;
  return line.flatMap((run) => {
    if (left <= 0) return [];
    const t = run.t.slice(0, left);
    left -= t.length;
    return [{ ...run, t }];
  });
}

const charAt = (line: Line | undefined, col: number) => line?.map((r) => r.t).join('')[col] ?? ' ';
const blank = (n: number): Line[] => Array.from({ length: Math.max(0, n) }, () => []);

function shell(pane: Pane, cols: number): Screen {
  const done = pane.lines.flatMap((l) => wrap(l, cols));
  const lead: Line = [{ t: `${pane.cwd} `, c: 'path' }, { t: PROMPT, c: pane.failed ? 'red' : 'pink' }];
  const typed = [...lead, ...highlight(pane.draft, pane.cwd)];
  const at = length(lead) + pane.caret;
  const rows = wrap(typed, cols);
  const row = Math.floor(at / cols);
  if (row >= rows.length) rows.push([]);
  return { lines: [...done, ...rows], cursor: { row: done.length + row, col: at % cols, under: charAt(rows[row], at % cols) } };
}

const GUTTER = 3;

function editor(pane: Pane, cols: number, rows: number): Screen {
  const room = rows - 1;
  const top = Math.max(0, pane.row - room + 1);
  const shown = pane.lines.slice(top, top + room).map((l, i): Line => cut([{ t: `${String(top + i + 1).padStart(GUTTER - 1)} `, c: 'num' }, ...l], cols));
  const rest = blank(room - shown.length).map((): Line => [{ t: '~', c: 'num' }]);
  const where = pane.row === 0 ? 'Top' : pane.row === pane.lines.length - 1 ? 'Bot' : `${Math.round((pane.row / pane.lines.length) * 100)}%`;
  const right = `  main  +12  ${where} `;
  const file = ` ${pane.cwd}/${pane.file ?? ''}`;
  const status: Line = [{ t: file.slice(0, cols - right.length).padEnd(cols - right.length) + right, bg: 'bar' }];
  const row = pane.row - top;
  return { lines: [...shown, ...rest, status], cursor: { row, col: GUTTER + pane.caret, under: charAt(shown[row], GUTTER + pane.caret) } };
}

function agent(pane: Pane, cols: number, rows: number): Screen {
  const said = pane.lines.flatMap((l) => flow(l, cols));
  const rule: Line = [{ t: '─'.repeat(cols), c: 'rule' }];
  const lead = pane.program === 'claude' ? '❯ ' : '› ';
  const typed = wrap([{ t: lead, c: pane.program === 'claude' ? 'dim' : 'blue' }, { t: pane.draft }], cols);
  const at = lead.length + pane.caret;
  const row = Math.floor(at / cols);
  if (row >= typed.length) typed.push([]);
  const foot: Line =
    pane.program === 'claude'
      ? [{ t: '  ▸▸ auto mode on', c: 'amber' }, { t: ' (shift+tab to cycle)', c: 'dim' }]
      : [{ t: '  ? for shortcuts', c: 'dim' }, { t: `${pane.cwd} `.padStart(cols - 17), c: 'dim' }];
  const gap = blank(rows - said.length - typed.length - 3);
  const above = [...said, ...gap, rule];
  return { lines: [...above, ...typed, rule, foot], cursor: { row: above.length + row, col: at % cols, under: charAt(typed[row], at % cols) } };
}

/** The program's picture of the terminal, one entry per row, and where its cursor is. */
export function draw(pane: Pane, cols: number, rows: number): Screen {
  switch (pane.program) {
    case 'shell':
      return shell(pane, cols);
    case 'neovim':
      return editor(pane, cols, rows);
    case 'git':
      return changes(pane, cols, rows);
    default:
      return agent(pane, cols, rows);
  }
}

/** Lines between a titled box's edges. */
function box(title: string, body: Line[], cols: number, on = false): Line[] {
  const edge = on ? 'green' : 'rule';
  const inner = cols - 2;
  const side: Run = { t: '│', c: edge };
  return [
    [{ t: `╭─${title}`, c: edge, b: on }, { t: `${'─'.repeat(inner - title.length - 1)}╮`, c: edge }],
    ...body.map((l): Line => {
      const kept = cut(l, inner);
      return [side, ...kept, { t: ' '.repeat(inner - length(kept)), bg: kept[0]?.bg }, side];
    }),
    [{ t: `╰${'─'.repeat(inner)}╯`, c: edge }],
  ];
}

function changes(pane: Pane, cols: number, rows: number): Screen {
  const files = pane.lines.map((l, i): Line => (i === pane.row ? [{ t: l.map((r) => r.t).join('').padEnd(cols - 2), bg: 'bar' }] : l));
  const branches: Line[] = [
    [{ t: ' * ', c: 'green' }, { t: 'main', c: 'green', b: true }, { t: ' ↑2', c: 'dim' }],
    [{ t: '   neap-tides' }, { t: ' 3d', c: 'dim' }],
    [{ t: '   offline-cache' }, { t: ' 1w', c: 'dim' }],
  ];
  const log = ['4be19c2 Round high water to the minute', 'a07d3f8 Add the cove station', 'c36f1aa Merge branch neap-tides', '0d94b7e Fix a slack tide off by one', '7e2ac05 Cache tables for a week', 'b1187f3 Draw the curve under the table', '58fd0c9 Read stations from disk', '2ac6e41 Move harmonics to their own file', '91c5e60 First tide table'];
  const commits = log.map((l): Line => [{ t: ` ${l.slice(0, 8)}`, c: 'amber' }, { t: l.slice(8) }]);
  const upper = [
    ...box('[1]-Status', [[{ t: ' ✓ ', c: 'green' }, { t: 'tidepool → ' }, { t: 'main', c: 'green' }]], cols),
    ...box('[2]-Files', files, cols, true),
    ...box('[3]-Local branches', branches, cols),
  ];
  const lower = box('[4]-Commits', [...commits, ...blank(rows - upper.length - commits.length - 3)], cols);
  const foot: Line = [{ t: ' Stage: space  Commit: c  Push: P  Keys: ?', c: 'blue' }];
  return { lines: [...upper, ...lower, foot], cursor: { row: 4 + pane.row, col: 2 + pane.caret, under: charAt(files[pane.row], 1 + pane.caret) } };
}
