import { useEffect, useMemo, useState } from 'react';

import { dayEnds, minutesNow, startToday, type Task } from './data';

/** The tasks, which day is picked and what time it is. */
export function usePlanner() {
  const [day, setDay] = useState(startToday);
  const [now, setNow] = useState(minutesNow);
  const [added, setAdded] = useState<Record<number, Task[]>>({});
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    const clock = setInterval(() => setNow(minutesNow()), 5000);
    return () => clearInterval(clock);
  }, []);

  const tasksOf = useMemo(
    () => (of: number) => {
      const [rise, rest] = dayEnds(of);
      return [rise, ...(added[of] ?? []), rest].sort((a, b) => a.start - b.start);
    },
    [added],
  );

  return {
    day,
    setDay,
    now,
    done,
    tasksOf,
    add: (of: number, task: Omit<Task, 'id'>) =>
      setAdded((all) => ({ ...all, [of]: [...(all[of] ?? []), { ...task, id: `${of}:${(all[of]?.length ?? 0) + 1}` }] })),
    toggle: (id: string) =>
      setDone((all) => {
        const next = new Set(all);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
  };
}

export type Planner = ReturnType<typeof usePlanner>;
