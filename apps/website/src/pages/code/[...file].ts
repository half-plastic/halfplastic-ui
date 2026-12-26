import type { APIRoute, GetStaticPaths } from 'astro';

import { codePath, demos } from '../../lib/data';
import { highlight } from '../../lib/highlight';

/**
 * Every source file once, coloured, for the switcher on the animations' pages.
 * A .txt because it is a piece of a page rather than a page, and because some
 * hosts redirect .html.
 */
export const getStaticPaths: GetStaticPaths = () => {
  const files = new Map(demos.flatMap((d) => d.files.map((f) => [f.path, f] as const)));
  return [...files.values()].map((f) => ({ params: { file: `${codePath(f)}.txt` }, props: { path: f.path } }));
};

export const GET: APIRoute = async ({ props }) =>
  new Response(await highlight(props.path), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
