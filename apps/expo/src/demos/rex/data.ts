import { makePane, makeTab, newId, type Host, type Line, type Run } from './model';
import type { Ink } from './theme';

/** `{green|text}`, or `{green.b|text}` for bold (`u` underlined, `i` italic). */
function rich(text: string): Line {
  return text.split(/(\{\w*(?:\.\w+)?\|[^}]*\})/).flatMap((part): Run[] => {
    const m = /^\{(\w*)(?:\.(\w+))?\|([^}]*)\}$/.exec(part);
    if (!m) return part ? [{ t: part }] : [];
    const how = m[2] ?? '';
    return [{ t: m[3], c: (m[1] || undefined) as Ink | undefined, b: how.includes('b'), u: how.includes('u'), i: how.includes('i') }];
  });
}
const page = (text: string) => text.replace(/^\n|\n$/g, '').split('\n').map(rich);
const plain = (text: string): Line[] => text.replace(/^\n|\n$/g, '').split('\n').map((t) => (t ? [{ t }] : []));

const TOKENS = /(\/\/.*$)|('[^']*'|`[^`]*`)|\b(import|from|export|const|let|function|return|for|of|if|type|async|await|new)\b|\b(\d[\d_.]*)\b|\b([A-Z]\w+)\b/g;

function code(text: string): Line[] {
  return text
    .replace(/^\n|\n$/g, '')
    .split('\n')
    .map((line) => {
      const runs: Run[] = [];
      let at = 0;
      for (const m of line.matchAll(TOKENS)) {
        if (m.index > at) runs.push({ t: line.slice(at, m.index) });
        runs.push({ t: m[0], c: m[1] ? 'dim' : m[2] ? 'green' : m[3] ? 'violet' : m[4] ? 'amber' : 'blue' });
        at = m.index + m[0].length;
      }
      if (at < line.length) runs.push({ t: line.slice(at) });
      return runs;
    });
}

const FORECAST = code(`
import { constituents } from './harmonics';
import type { Station, Tide } from './types';

const HOUR = 3_600_000;
const STEP = HOUR / 10;

// Height above datum, in metres.
export function heightAt(s: Station, t: number) {
  let h = s.datum;
  for (const c of constituents) {
    const amp = s.amps[c.name] ?? 0;
    h += amp * Math.cos(c.speed * t - c.phase);
  }
  return h;
}

export function forecast(s: Station, days = 7) {
  const tides: Tide[] = [];
  const from = startOfDay(Date.now());
  const until = from + days * 24 * HOUR;

  let before = heightAt(s, from - STEP);
  let now = heightAt(s, from);
  for (let t = from; t < until; t += STEP) {
    const after = heightAt(s, t + STEP);
    // A turn is where the slope changes sign.
    if (now > before && now >= after) {
      tides.push({ kind: 'high', at: t, height: now });
    }
    if (now < before && now <= after) {
      tides.push({ kind: 'low', at: t, height: now });
    }
    before = now;
    now = after;
  }
  return tides.map(roundToMinute);
}

function roundToMinute(tide: Tide): Tide {
  const at = Math.round(tide.at / 60_000) * 60_000;
  return { ...tide, at };
}

function startOfDay(ms: number) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
`);

const DECEMBER = plain(`
December

the week
- finish the tide curve before the 20th
- post the parcels, both of them
- ask Wren about the boat cover

tidepool
three stations work, the cove is still an
hour out on neaps. probably the phase of S2.
check against the harbour master's table.

someone wrote in to say the app got them home
before the causeway closed. printed that one.

garden
garlic is up. the fig needs wrapping before
the first real frost.

reading
the sea around us, slowly. a chapter a night.

--------------------------------------------

songs
low tide    needs a second verse
ferry song  slower, lose the bridge

swim: 6 minutes, 9 degrees

--------------------------------------------

next year
- a week with no laptop
- learn to scull properly
- fix the gate. really fix it.

calls
boatyard, the dentist, Mum on Sunday
`);

const READING = plain(`
Reading

now
The Sea Around Us
A Field Guide to Tides

next
Waves and Beaches
The Shell Collector
Notes on a small harbour

papers
Harmonic analysis in one afternoon
Why neaps are late in long inlets
Least squares for people in boats

courses
Celestial navigation, evenings
Type for small screens
Rust, again, properly this time

finished
How to Read Water
The Wager
Salt
Sextant
The Old Ways

quotes
"The edge of the sea is a strange and
beautiful place."

lent out
Salt, to Wren, since June
`);

const HISTORY = page(`
{pink|❯} {green|cd} {.u|~/code/tidepool}
{pink|❯} {green|ls}
{blue|src}       {blue|test}     package.json
{blue|stations}  LICENSE  README.md
{pink|❯} {green|git} branch
* {green|main}
  neap-tides
{pink|❯} {green|cat} {.u|README.md}
# tidepool
Tide tables for places without a harbour.

  npm run dev
{pink|❯} {green|cd} {.u|stations}
`);

const REVIEW = page(`
{dim|▸ Thought for 6s}

  Reading {blue|src/forecast.ts} first, then I'll check
  the new station against last week's table.

{green|●} {.b|Read}{dim|(src/forecast.ts)}
  {dim|└ 48 lines}
{green|●} {.b|Read}{dim|(stations/cove.json)}
  {dim|└ 9 lines}
{green|●} {.b|Bash}{dim|(npm test -- cove)}
  {dim|└ 11 passed, 1 failed (0.8s)}

  High water at the cove is {.b|52 minutes late} on
  neaps and right on springs, so the fault is in
  one constituent, not in the sum.

{green|●} {.b|Update}{dim|(src/harmonics.ts)}
  {dim|└ 1 addition, 1 removal}
  {red|- S2: phase 148.2}
  {green|+ S2: phase 174.6}
{green|●} {.b|Bash}{dim|(npm test)}
  {dim|└} {green|✓ 31 passed} {dim|(2.1s)}

  {.b|What changed}
  - The phase for {blue|S2} was copied from the row
    above it in the almanac.
  - The cove now agrees with the printed table to
    within {.b|four minutes} on every tide.

  {.b|Worth knowing}
  - {blue|saltmarsh.json} isn't in git yet.
  - Nothing else reads the old value.

{dim|✻ Worked for 1m 48s}
`);

const TESTS = page(`
{pink|❯} {green|npm} test

{dim|> tidepool@0.4.2 test}

 {green|✓} test/harmonics.test.ts {dim|(14)}
 {green|✓} test/forecast.test.ts {dim|(12)}
 {green|✓} test/stations.test.ts {dim|(5)}

 {dim|Tests}  {green|31 passed} {dim|(31)}
 {dim|Time}   2.14s
`);

const BUILD = page(`
{blue.b|>_ Codex}
{dim|directory: ~/code/lanterns}

{dim|› Make the string fade instead of blinking.}

• The driver writes whole frames, so I can fade by
  mixing the last frame with the next one.

{green|•} {.b|Explored}
  {dim|└ Read main.rs, frame.rs}
{green|•} {.b|Edited} {blue|src/frame.rs} {dim|(+22 -4)}
{green|•} {.b|Ran} {dim|cargo test}
  {dim|└} {green|ok. 9 passed}

• Each light now eases to its next colour over
  240 ms. The timing is one constant at the top of
  {blue|frame.rs} if you want it slower.
`);

const LANTERNS = page(`
{pink|❯} {green|cargo} run --release
    {green.b|Finished} release in 0.41s
     {green.b|Running} target/release/lanterns
{dim|60 lights on /dev/tty.lantern}
{dim|frame 0412   16.6 ms}
{dim|frame 0413   16.6 ms}
{red|^C}
`);

const FILES_CHANGED: Line[] = [
  [{ t: ' M ', c: 'red' }, { t: 'src/forecast.ts' }],
  [{ t: ' M ', c: 'red' }, { t: 'src/harmonics.ts' }],
  [{ t: ' A ', c: 'green' }, { t: 'stations/saltmarsh.json' }],
  [{ t: ' M ', c: 'red' }, { t: 'test/forecast.test.ts' }],
];

const DEPLOY = page(`
{pink|❯} {green|git} log
{amber|4be19c2} Round high water to the minute
{amber|a07d3f8} Add the cove station
{amber|91c5e60} First tide table
`);

/** Machines, sessions, files and output are all invented. Built fresh each time the demo opens. */
export function makeHosts(): Host[] {
  return [
    {
      id: newId(),
      name: 'Juniper’s MacBook',
      kind: 'laptop',
      sessions: [
        {
          id: newId(),
          name: 'quiet-harbor',
          tabs: [
            makeTab([makePane('neovim', '~/journal', { lines: DECEMBER, file: 'december.md' })], { status: 'december.md', ago: '4m' }),
            makeTab([makePane('neovim', '~/code/tidepool', { lines: FORECAST, file: 'src/forecast.ts' })], { status: 'forecast.ts', ago: '9m' }),
            makeTab([makePane('shell', '~/code/tidepool/stations', { lines: HISTORY, past: ['ls', 'git branch', 'cat README.md'], recall: 3 })], { ago: '1m' }),
            makeTab([makePane('neovim', '~/journal', { lines: READING, file: 'reading.md' })], { status: 'reading.md', ago: '2h' }),
          ],
        },
        {
          id: newId(),
          name: 'tidepool',
          tabs: [
            makeTab(
              [
                makePane('claude', '~/code/tidepool', { lines: REVIEW }),
                makePane('shell', '~/code/tidepool', { lines: TESTS }),
              ],
              { name: 'Review', status: 'Fixed the cove station', ago: '1m' },
            ),
            makeTab([makePane('git', '~/code/tidepool', { lines: FILES_CHANGED })], { status: '4 files changed', ago: '3m' }),
          ],
        },
        {
          id: newId(),
          name: 'lanterns',
          tabs: [
            makeTab(
              [
                makePane('codex', '~/code/lanterns', { lines: BUILD }),
                makePane('shell', '~/code/lanterns', { lines: LANTERNS }),
              ],
              { name: 'Build', status: 'Lights fade now', ago: '26m' },
            ),
          ],
        },
      ],
    },
    { id: newId(), name: 'juniper@heron', kind: 'laptop', warning: 'Can’t reach juniper@heron. It may be asleep.', sessions: [] },
    {
      id: newId(),
      name: 'Boathouse',
      kind: 'server',
      sessions: [{ id: newId(), name: 'deploys', tabs: [makeTab([makePane('shell', '~/code/tidepool', { lines: DEPLOY })], { status: 'Idle', ago: '1d' })] }],
    },
    { id: newId(), name: 'Attic NAS', kind: 'server', sessions: [] },
  ];
}
