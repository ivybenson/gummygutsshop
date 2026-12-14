import { getCollection } from 'astro:content';

/** Prefix a path with the site base (needed while hosted at /gummygutshop/). */
export const url = (path = '') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

/** All visible products, newest first. */
export async function getProducts() {
  const all = await getCollection('products', (p) => !p.data.hidden);
  return all.sort(
    (a, b) =>
      (b.data.added?.getTime() ?? 0) - (a.data.added?.getTime() ?? 0) ||
      a.data.name.localeCompare(b.data.name)
  );
}

export const formatPrice = (n?: number) =>
  n === undefined ? '' : `$${n.toFixed(n % 1 ? 2 : 0)}`;
