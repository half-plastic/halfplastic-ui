# Pictures for the README

Everything here is made from the recordings in [`apps/expo/assets/previews`](../../apps/expo/assets/previews). The pictures inside them keep their own licences: see [credits](../credits.md#picture-licences).

| File | What it is |
| --- | --- |
| `gallery/<slug>.webp` | One tile of the grid, 480 x 900, shown 148 wide |
| `hero.webp` | The banner: five phones, 1664 x 666, 186 frames at 30 a second |
| `hero-phone.webp` | The same with three phones, 1008 x 666, for narrow screens |
| `hero-still.webp` | One frame of the banner, for people who have asked for less motion |

## A gallery tile

Designed at 160 x 300 and rendered at three times that, on a transparent background.

- Card: `#FEFFF3`, corners 16, a 1 px border of `rgba(22, 22, 22, 0.12)` so that it shows on a white page.
- Phone: 104 x 221, `#0B0B0B`, corners 18.5, with a 3 px bezel. The screen is 98 x 215, corners 15.5. The frame is a moment from the preview that shows what the animation does, not always the first one.
- Text: Outfit. The app's name in 600 at 14 px, `#161616`. The title in 400 at 11.5 px, `#66665E`, two lines at most.
- Saved with `cwebp -q 84 -sharp_yuv`.

In the README the tiles are inline pictures with a fixed width and no table, so a row holds two on a phone and five or six on a desktop.

## The banner

- Every clip is cut to the same 6.2 seconds, so the whole picture loops without a jump. Shorter clips hold their last frame. Longer ones fade back into their first.
- Panel `#161616`, corners 52, with stages in `#FEFFF3`. Each screen is 240 x 522.
- Frames are joined with `img2webp -loop 0 -kmin 0 -kmax 0 -lossy -q 80 -m 4 -sharp_yuv -d 33`.
- Animated WebP was chosen over GIF: 5.7 MB against 26 MB for a smaller GIF with 256 colours.
