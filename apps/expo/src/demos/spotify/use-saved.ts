import { useCallback, useMemo, useState } from 'react';

import { LIKED, playlists, SONG, type Playlist } from './data';

/**
 * Which playlists the song is in. Ticks count at once; `before` is how things
 * stood when the sheet came up, for Cancel and for saying what has changed.
 */
export function useSaved() {
  const [lists, setLists] = useState(playlists);
  const [saved, setSaved] = useState<string[]>([LIKED]);
  const [before, setBefore] = useState<{ lists: Playlist[]; saved: string[] }>({ lists, saved });

  const begin = useCallback(() => setBefore({ lists, saved }), [lists, saved]);
  const toggle = useCallback((id: string) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])), []);
  const cancel = useCallback(() => {
    setLists(before.lists);
    setSaved(before.saved);
  }, [before]);
  const create = useCallback((name: string) => {
    const id = `new-${Date.now()}`;
    setLists((l) => [{ id, name, songs: 0, cover: SONG.cover }, ...l]);
    setSaved((s) => [...s, id]);
  }, []);

  /** What to say once the sheet has gone. Nothing if nothing changed. */
  const news = useMemo(() => {
    const added = saved.filter((id) => !before.saved.includes(id));
    const removed = before.saved.filter((id) => !saved.includes(id));
    if (!added.length && !removed.length) return null;
    if (added.length + removed.length > 1) return 'Changes saved';
    const id = added[0] ?? removed[0];
    const name = id === LIKED ? 'Liked Songs' : lists.find((l) => l.id === id)?.name;
    return added.length ? `Added to ${name}` : `Removed from ${name}`;
  }, [saved, before, lists]);

  return { lists, saved, begin, toggle, cancel, create, news };
}
