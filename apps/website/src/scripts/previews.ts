/**
 * Plays the recordings that are on screen, and only those. A video is made when
 * its phone first comes into view; until it has a frame the still is there.
 * With reduced motion or data saving, or after "Pause previews", nothing plays
 * until its own play button is pressed.
 */
const KEY = 'previews';
/** Videos kept after they have left the screen. */
const KEEP = 16;

const root = document.documentElement;
const screens = [...document.querySelectorAll<HTMLElement>('[data-video]')];
const toggle = document.querySelector<HTMLButtonElement>('[data-previews]');

const visible = new Set<HTMLElement>();
/** Started or stopped by hand, whatever the rest do. */
const byHand = new Map<HTMLElement, boolean>();
/** Made so far, the one longest unseen first. */
const made = new Map<HTMLElement, HTMLVideoElement>();

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

function chosen(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const byDefault = () => !calm.matches && !connection?.saveData;
let playing = (chosen() ?? (byDefault() ? 'on' : 'off')) === 'on';

const buttonOf = (screen: HTMLElement) => screen.closest('[data-slug]')?.querySelector<HTMLButtonElement>('[data-play]');
const wants = (screen: HTMLElement) => byHand.get(screen) ?? playing;

function videoIn(screen: HTMLElement): HTMLVideoElement {
  let video = made.get(screen);
  if (video) {
    made.delete(screen);
  } else {
    video = document.createElement('video');
    const el = video;
    el.muted = el.loop = el.playsInline = true;
    el.disablePictureInPicture = true;
    el.tabIndex = -1;
    // The still beside it has the description.
    el.setAttribute('aria-hidden', 'true');
    el.addEventListener('playing', () => el.setAttribute('data-ready', ''), { once: true });
    el.src = screen.dataset.video!;
    screen.append(el);
  }
  made.set(screen, video);
  return video;
}

function tidy() {
  for (const [screen, video] of made) {
    if (made.size <= KEEP + visible.size) return;
    if (visible.has(screen)) continue;
    // Lets go of the decoder and the download, not only of the element.
    video.removeAttribute('src');
    video.load();
    video.remove();
    made.delete(screen);
  }
}

function update(screen: HTMLElement) {
  const on = wants(screen);
  const button = buttonOf(screen);
  if (button) {
    button.toggleAttribute('data-on', on);
    button.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${button.dataset.label}`);
  }
  if (on && visible.has(screen) && !document.hidden) {
    videoIn(screen)
      .play()
      .catch((error: DOMException) => {
        // A phone saving power refuses to play by itself: give it the buttons.
        if (error.name === 'NotAllowedError' && playing) setPlaying(false);
      });
  } else {
    made.get(screen)?.pause();
  }
}

function setPlaying(on: boolean) {
  playing = on;
  byHand.clear();
  root.dataset.motion = on ? 'on' : 'off';
  if (toggle) toggle.textContent = on ? 'Pause previews' : 'Play previews';
  screens.forEach(update);
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const screen = target as HTMLElement;
      if (isIntersecting) visible.add(screen);
      else visible.delete(screen);
      update(screen);
    }
    tidy();
  },
  { threshold: 0.12 },
);

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('[data-play]');
  const screen = button?.closest('[data-slug]')?.querySelector<HTMLElement>('[data-video]');
  if (!screen) return;
  byHand.set(screen, !wants(screen));
  update(screen);
});

toggle?.addEventListener('click', () => {
  setPlaying(!playing);
  try {
    localStorage.setItem(KEY, playing ? 'on' : 'off');
  } catch {
    // Private windows may not keep it.
  }
});
calm.addEventListener('change', () => chosen() ?? setPlaying(byDefault()));
document.addEventListener('visibilitychange', () => visible.forEach(update));

setPlaying(playing);

// Text, fonts and stills go first.
const start = () => screens.forEach((screen) => observer.observe(screen));
if (document.readyState === 'complete') start();
else addEventListener('load', start, { once: true });

// A module, so its names stay its own.
export {};
