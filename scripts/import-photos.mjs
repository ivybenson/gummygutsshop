#!/usr/bin/env node
// Import product photos into the site.
//
//   npm run import -- <folder> [--category necklaces]
//
// • Sub-folders become categories:  photos/necklaces/lucy-locket.jpg → category "necklaces"
//   (or pass --category for a flat folder).
// • Photos of the same piece are grouped by name:  lucy-locket-1.jpg, lucy-locket-2.jpg → one product.
// • Every photo is resized to ≤2000px and re-saved as a ~300–500 KB JPEG so the repo stays small.
// • Existing product files are never overwritten — new photos are appended, your edits are kept.

import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const IMG_DIR = path.join(ROOT, 'src/assets/products');
const DATA_DIR = path.join(ROOT, 'src/content/products');
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.tif', '.tiff']);
const MAX_PX = 2000;

const args = process.argv.slice(2);
const catFlag = args.indexOf('--category');
const forcedCategory = catFlag >= 0 ? args.splice(catFlag, 2)[1] : undefined;
const source = args[0];

if (!source) {
  console.error('Usage: npm run import -- <folder-of-photos> [--category <slug>]');
  process.exit(1);
}

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// "Lucy Locket (2)" / "lucy_locket-3" / "lucy-locket 01" → "lucy locket"
const pieceName = (file) =>
  path
    .parse(file)
    .name.replace(/\s*\(\d+\)$/, '')
    .replace(/[\s_-]+\d{1,3}$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (EXTS.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

const srcRoot = path.resolve(source);
const files = (await walk(srcRoot)).sort();
if (!files.length) {
  console.error(`No photos found in ${srcRoot}`);
  process.exit(1);
}

// Group photos into pieces.
const groups = new Map();
for (const file of files) {
  const rel = path.relative(srcRoot, file).split(path.sep);
  const category = forcedCategory ?? (rel.length > 1 ? slugify(rel[0]) : 'uncategorized');
  const name = pieceName(file);
  const slug = slugify(name) || 'piece';
  const key = `${category}/${slug}`;
  if (!groups.has(key)) groups.set(key, { category, name, slug, files: [] });
  groups.get(key).files.push(file);
}

await fs.mkdir(IMG_DIR, { recursive: true });
await fs.mkdir(DATA_DIR, { recursive: true });

let created = 0, updated = 0, photos = 0, bytes = 0;
const skipped = [];

for (const g of groups.values()) {
  const jsonPath = path.join(DATA_DIR, `${g.slug}.json`);
  let data;
  try {
    data = JSON.parse(await fs.readFile(jsonPath, 'utf8'));
  } catch {
    const stat = await fs.stat(g.files[0]);
    data = {
      name: g.name,
      category: g.category,
      images: [],
      added: stat.mtime.toISOString().slice(0, 10),
    };
  }
  const isNew = data.images.length === 0;
  let n = data.images.length;

  for (const file of g.files) {
    const outName = `${g.slug}-${++n}.jpg`;
    try {
      const info = await sharp(file)
        .rotate() // respect phone orientation
        .resize({ width: MAX_PX, height: MAX_PX, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(path.join(IMG_DIR, outName));
      data.images.push(`../../assets/products/${outName}`);
      photos++;
      bytes += info.size;
    } catch (err) {
      n--;
      skipped.push(`${path.relative(srcRoot, file)} (${err.message.split('\n')[0]})`);
    }
  }

  if (data.images.length === 0) continue;
  await fs.writeFile(jsonPath, JSON.stringify(data, null, 2) + '\n');
  isNew ? created++ : updated++;
}

console.log(`\n✿ Imported ${photos} photos → ${created} new pieces, ${updated} updated`);
console.log(`  Added ${(bytes / 1024 / 1024).toFixed(1)} MB to src/assets/products/`);
if (skipped.length) {
  console.log(`\n  Skipped ${skipped.length} file(s):`);
  for (const s of skipped) console.log(`   - ${s}`);
  console.log('  (iPhone HEIC photos: export them as JPEG from Photos, or AirDrop with "Most Compatible".)');
}
console.log('\nNext: edit names/prices in src/content/products/*.json, then `npm run dev` to preview.\n');
