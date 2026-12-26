import { makeMutable, type SharedValue } from 'react-native-reanimated';

import type { Ink } from './theme';

export type Program = 'shell' | 'neovim' | 'claude' | 'codex' | 'git';

/** A stretch of text in one style; a line is a few of them. */
export type Run = { t: string; c?: Ink; b?: boolean; u?: boolean; i?: boolean; bg?: 'bar' };
export type Line = Run[];

export type Pane = {
  id: string;
  program: Program;
  cwd: string;
  /** What the program has printed so far. For Neovim, the file. */
  lines: Line[];
  /** The line being typed, and where in it. In Neovim, the cursor's column and row. */
  draft: string;
  caret: number;
  row: number;
  /** The last command failed, which turns the next prompt red. */
  failed: boolean;
  past: string[];
  recall: number;
  file?: string;
};

export type Tab = {
  id: string;
  /** A name given by hand. Without one it is the program and its folder. */
  name?: string;
  panes: Pane[];
  active: number;
  /** Which pane is showing, as a fraction while it is dragged. */
  slide: SharedValue<number>;
  status: string;
  ago: string;
};

export type Session = { id: string; name: string; tabs: Tab[] };
export type Host = { id: string; name: string; kind: 'laptop' | 'server'; warning?: string; sessions: Session[] };

let next = 0;
export const newId = () => `r${(next += 1)}`;

export function makePane(program: Program, cwd: string, rest: Partial<Pane> = {}): Pane {
  return { id: newId(), program, cwd, lines: [], draft: '', caret: 0, row: 0, failed: false, past: [], recall: 0, ...rest };
}

export function makeTab(panes: Pane[], rest: Partial<Omit<Tab, 'slide' | 'panes'>> = {}): Tab {
  return { id: newId(), panes, active: 0, slide: makeMutable(0), status: 'Idle', ago: 'now', ...rest };
}

const NAMES: Record<Program, string> = { shell: 'zsh', neovim: 'Neovim', claude: 'Claude Code', codex: 'Codex', git: 'Git Changes' };

/** What a tab is called: its own name, or its program and folder. */
export function titleOf(tab: Tab): { name: string; path: string } {
  const pane = tab.panes[tab.active] ?? tab.panes[0];
  return tab.name ? { name: tab.name, path: '' } : { name: NAMES[pane.program], path: pane.cwd };
}
