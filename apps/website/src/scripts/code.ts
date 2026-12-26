/** Switches the file in the code viewer. The first one is in the page, the rest load when they are asked for. */
const viewer = document.querySelector<HTMLElement>('[data-code]');

if (viewer) {
  const part = <T extends HTMLElement>(name: string) => viewer.querySelector<T>(`[data-${name}]`)!;
  const [body, numbers, name, scroll, said] = ['body', 'numbers', 'name', 'scroll', 'said'].map((n) => part(n));
  const pick = part<HTMLSelectElement>('pick');
  const links = [...viewer.querySelectorAll<HTMLAnchorElement>('[data-file]')];

  const current = () => links.find((l) => l.hasAttribute('aria-current'))!;
  const loaded = new Map([[current().dataset.file!, body.innerHTML]]);
  // Some browsers put back an earlier choice on reload.
  pick.value = current().dataset.file!;
  let latest = 0;

  async function open(link: HTMLAnchorElement) {
    const turn = ++latest;
    const file = link.dataset.file!;
    const label = link.textContent!.trim();
    for (const l of links) l.toggleAttribute('aria-current', false);
    link.setAttribute('aria-current', 'true');
    pick.value = file;

    let html = loaded.get(file);
    if (html === undefined) {
      scroll.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(`${viewer!.dataset.code}${file}.txt`);
        if (!response.ok) throw new Error(String(response.status));
        html = await response.text();
        loaded.set(file, html);
      } catch {
        if (turn === latest) {
          scroll.removeAttribute('aria-busy');
          name.textContent = label;
          numbers.textContent = '';
          body.textContent = 'This file didn’t load. Choose it again to retry.';
          said.textContent = body.textContent;
        }
        return;
      }
      if (turn !== latest) return;
      scroll.removeAttribute('aria-busy');
    }
    // Our own build wrote it, from the repo's files.
    body.innerHTML = html;
    numbers.textContent = Array.from({ length: Number(link.dataset.lines) }, (_, i) => i + 1).join('\n');
    name.textContent = label;
    scroll.setAttribute('aria-label', label);
    scroll.scrollTo(0, 0);
    said.textContent = `${label} is open`;
  }

  viewer.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('[data-file]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void open(link);
  });
  pick.addEventListener('change', () => void open(links.find((l) => l.dataset.file === pick.value)!));
}

// A module, so its names stay its own.
export {};
