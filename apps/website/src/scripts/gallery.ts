/**
 * The filters and the search. What is chosen lives in the address
 * (?design=sheets, ?app=corner, ?effect=blur, ?q=drawer), so it can be shared
 * and the back button undoes it.
 */
type Group = { key: string; label: string; slugs: string[] };
type Kind = { id: string; groups: Group[] };
type State = { kind: string; group: Group | null; query: string };

const one = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends Element>(selector: string) => [...document.querySelectorAll<T>(selector)];

const kinds: Kind[] = JSON.parse(one('#groups').textContent!);
const gallery = one<HTMLElement>('#gallery');
const grid = one<HTMLElement>('.grid');
const tools = one<HTMLElement>('.tools');
const field = one<HTMLInputElement>('#q');
const clear = one<HTMLButtonElement>('.clear');
const status = one<HTMLElement>('[data-status]');
const nothing = one<HTMLElement>('.nothing');
const rows = all<HTMLElement>('[data-chips]');
const cards = new Map(all<HTMLElement>('.card').map((card) => [card.dataset.slug!, card]));
const order = [...cards.keys()];
const unfiltered = status.textContent!;

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

let state: State = { kind: kinds[0].id, group: null, query: '' };

// The app's search and everything it looks through, once somebody wants it.
let searching: Promise<(query: string) => string[]> | undefined;
const loadSearch = () => (searching ??= import('../generated/search.js').then((m) => m.search));

function read(): State {
  const params = new URLSearchParams(location.search);
  const kind = kinds.find((k) => params.has(k.id));
  return {
    kind: kind?.id ?? state.kind,
    group: kind?.groups.find((g) => g.key === params.get(kind.id)) ?? null,
    query: params.get('q') ?? '',
  };
}

function write({ kind, group, query }: State, how: 'push' | 'replace') {
  const params = new URLSearchParams();
  if (group) params.set(kind, group.key);
  if (query.trim()) params.set('q', query.trim());
  const search = params.size ? `?${params}` : '';
  if (search === location.search) return;
  history[`${how}State`](null, '', location.pathname + search);
}

const animations = (n: number) => `${n} ${n === 1 ? 'animation' : 'animations'}`;

/** Puts exactly these cards in the grid, in this order; the ones that stay glide to their new places. */
function show(slugs: string[]) {
  const onScreen = (r: DOMRect) => r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  const before = new Map([...cards].map(([slug, card]) => [slug, card.getBoundingClientRect()]));

  const chosen = new Set(slugs);
  // Only the ones out of place move in the page: moving a video interrupts it.
  const wanted = [...slugs, ...order.filter((slug) => !chosen.has(slug))];
  let next = grid.firstElementChild;
  for (const slug of wanted) {
    const card = cards.get(slug)!;
    card.hidden = !chosen.has(slug);
    if (card === next) next = next.nextElementSibling;
    else grid.insertBefore(card, next);
  }

  // The start of the new list, if the page was further down.
  if (tools.getBoundingClientRect().top <= 0 && gallery.getBoundingClientRect().top < 0) {
    scrollTo({ top: gallery.getBoundingClientRect().top + scrollY, behavior: 'instant' });
  }
  if (calm.matches) return;

  for (const slug of slugs) {
    const card = cards.get(slug)!;
    const was = before.get(slug)!;
    const is = card.getBoundingClientRect();
    if (!onScreen(is)) continue;
    const [x, y] = [was.left - is.left, was.top - is.top];
    if (onScreen(was) && !x && !y) continue;
    card.getAnimations().forEach((a) => a.cancel());
    if (onScreen(was)) card.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { duration: 320, easing: EASE });
    else card.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
  }
}

let latest = 0;

async function render() {
  const turn = ++latest;
  const { kind, group, query } = state;
  const typed = query.trim();

  for (const button of all<HTMLButtonElement>('[data-kind]')) button.setAttribute('aria-pressed', String(button.dataset.kind === kind));
  for (const row of rows) {
    row.hidden = row.dataset.chips !== kind;
    for (const chip of row.querySelectorAll<HTMLElement>('[data-group]')) {
      if (chip.dataset.group === (group?.key ?? '')) chip.setAttribute('aria-current', 'true');
      else chip.removeAttribute('aria-current');
    }
  }
  if (field.value.trim() !== typed) field.value = query;
  clear.hidden = !field.value;

  let slugs = group ? group.slugs : order;
  if (typed) {
    const found = (await loadSearch())(query);
    // Something newer was typed or tapped meanwhile.
    if (turn !== latest) return;
    slugs = group ? found.filter((slug) => group.slugs.includes(slug)) : found;
  }

  show(slugs);
  document.documentElement.classList.remove('narrowing');
  const where = group ? ` in ${group.label}` : '';
  nothing.hidden = slugs.length > 0;
  one('[data-nothing]').textContent = `Nothing found for “${typed}”${where}`;
  status.textContent = !typed && !group ? unfiltered : `${animations(slugs.length)}${where}${typed ? ` for “${typed}”` : ''}`;
}

function set(change: Partial<State>, how: 'push' | 'replace' = 'push') {
  state = { ...state, ...change };
  write(state, how);
  void render();
}

/** A chip in the middle of its row, where the row scrolls. */
function centre(chip: HTMLElement | null) {
  const row = chip?.closest<HTMLElement>('.chips');
  if (!chip || !row || row.scrollWidth <= row.clientWidth) return;
  const [a, b] = [chip.getBoundingClientRect(), row.getBoundingClientRect()];
  row.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: calm.matches ? 'instant' : 'smooth' });
}

gallery.addEventListener('click', (event) => {
  const target = event.target as Element;

  const kind = target.closest<HTMLElement>('[data-kind]')?.dataset.kind;
  if (kind) {
    if (kind !== state.kind) set({ kind, group: null });
    // From further down, the row it belongs to has to come into view.
    if (gallery.getBoundingClientRect().top < 0) scrollTo({ top: gallery.getBoundingClientRect().top + scrollY, behavior: 'instant' });
    return;
  }

  const chip = target.closest<HTMLElement>('[data-group]');
  if (!chip || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const of = chip.dataset.of ?? state.kind;
  const group = kinds.find((k) => k.id === of)?.groups.find((g) => g.key === chip.dataset.group) ?? null;
  // The chosen one again goes back to all of them. A suggestion starts over without the words that found nothing.
  if (chip.dataset.of) set({ kind: of, group, query: '' });
  else set({ group: group === state.group ? null : group });
  centre(one(`[data-chips="${state.kind}"] [aria-current]`));
});

let typing = false;
field.addEventListener('focus', () => {
  typing = false;
  void loadSearch();
});
field.addEventListener('input', () => {
  // One step back in the history for a search, not one for each letter.
  set({ query: field.value }, typing ? 'replace' : 'push');
  typing = true;
});
field.form!.addEventListener('submit', (event) => {
  event.preventDefault();
  field.blur();
});
clear.addEventListener('click', () => {
  field.value = '';
  set({ query: '' });
  field.focus();
});

addEventListener('popstate', () => {
  state = read();
  field.value = state.query;
  void render();
});

state = read();
// Some browsers put back what was in the field, whatever the address says.
field.value = state.query;
if (state.group || state.query) {
  void render().then(() => centre(document.querySelector(`[data-chips="${state.kind}"] [aria-current]`)));
} else {
  document.documentElement.classList.remove('narrowing');
}

// A module, so its names stay its own.
export {};
