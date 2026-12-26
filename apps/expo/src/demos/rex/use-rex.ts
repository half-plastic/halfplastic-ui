import { useMemo, useState } from 'react';

import { makeHosts } from './data';
import { makePane, makeTab, newId, type Host, type Pane, type Tab } from './model';

/** What a tab holds at most: any more and the strip of panes runs off the screen. */
export const MAX_PANES = 6;

const NAMES = ['amber-cove', 'slow-lantern', 'north-window', 'paper-boat', 'silver-gull', 'low-tide'];

const mapTabs = (hosts: Host[], change: (tab: Tab) => Tab | null) =>
  hosts.map((h) => ({
    ...h,
    sessions: h.sessions
      .map((s) => ({ ...s, tabs: s.tabs.map(change).filter((t) => t !== null) }))
      .filter((s) => s.tabs.length > 0),
  }));

export type Place = { host: Host; session: number; index: number; tab: Tab };

/** Finds a tab again by its id: its machine, session and position move as others come and go. */
export function locate(hosts: Host[], id: string | null): Place | null {
  for (const host of hosts) {
    for (const [session, s] of host.sessions.entries()) {
      const index = s.tabs.findIndex((t) => t.id === id);
      if (index >= 0) return { host, session, index, tab: s.tabs[index] };
    }
  }
  return null;
}

/** Every machine and what runs on it, and the ways to change that. */
export function useRex() {
  const [hosts, setHosts] = useState(makeHosts);
  const act = useMemo(() => {
    const editTab = (id: string, change: (tab: Tab) => Tab | null) => setHosts((all) => mapTabs(all, (t) => (t.id === id ? change(t) : t)));
    return {
      setActive: (id: string, active: number) => editTab(id, (t) => (t.active === active ? t : { ...t, active })),
      editPane: (id: string, change: (pane: Pane) => Pane) =>
        editTab(id, (t) => ({ ...t, panes: t.panes.map((p, i) => (i === t.active ? change(p) : p)) })),
      addPane: (id: string) =>
        editTab(id, (t) =>
          t.panes.length >= MAX_PANES ? t : { ...t, panes: [...t.panes, makePane('shell', t.panes[t.active].cwd)], active: t.panes.length },
        ),
      closePane: (id: string) =>
        editTab(id, (t) => (t.panes.length < 2 ? t : { ...t, panes: t.panes.filter((_, i) => i !== t.active), active: Math.max(0, t.active - 1) })),
      closeTab: (id: string) => editTab(id, () => null),
      /** A new shell in one of a machine's sessions, or in a session of its own. */
      addTab: (hostId: string, sessionId?: string) => {
        const tab = makeTab([makePane('shell', '~')]);
        setHosts((all) =>
          all.map((h) => {
            if (h.id !== hostId) return h;
            if (sessionId) return { ...h, sessions: h.sessions.map((s) => (s.id === sessionId ? { ...s, tabs: [...s.tabs, tab] } : s)) };
            const name = NAMES.find((n) => !h.sessions.some((s) => s.name === n)) ?? `session-${h.sessions.length + 1}`;
            return { ...h, sessions: [...h.sessions, { id: newId(), name, tabs: [tab] }] };
          }),
        );
        return tab;
      },
    };
  }, []);
  return { hosts, act };
}

export type Actions = ReturnType<typeof useRex>['act'];
