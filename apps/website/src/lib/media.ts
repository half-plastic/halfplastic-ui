import type { ImageMetadata } from 'astro';

import type { Demo } from './data';

const icons = import.meta.glob<ImageMetadata>('../generated/icons/*', { eager: true, import: 'default' });
const stills = import.meta.glob<ImageMetadata>('../generated/previews/*.webp', { eager: true, import: 'default' });
const videos = import.meta.glob<string>('../generated/previews/*.mp4', { eager: true, import: 'default', query: '?url' });

export const iconFile = (demo: Demo) => icons[`../generated/icons/${demo.icon}`];
export const stillFile = (demo: Demo) => stills[`../generated/previews/${demo.slug}.webp`];
export const videoFile = (demo: Demo) => videos[`../generated/previews/${demo.slug}.mp4`];
