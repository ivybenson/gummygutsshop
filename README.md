# Gummy Guts Shop

Portfolio site for Gummy Guts Shop handmade jewelry — [gummygutsshop.com](https://gummygutsshop.com).

Built with [Astro](https://astro.build) and published to GitHub Pages automatically on every push to `main`.

## Everyday edits

| To change… | Edit |
| --- | --- |
| A piece's name, price, description, sold-out status | `src/content/products/<piece>.json` |
| Shop name, tagline, Instagram/email | `src/site.config.ts` |
| Categories (names and order) | `src/site.config.ts` |
| About page text | `src/pages/about.astro` |
| Colors and fonts | `src/styles/global.css` |

Product fields:

```json
{
  "name": "Strawberry Rose Bouquet",
  "category": "flower-vases",
  "images": ["../../assets/products/strawberry-rose-bouquet-1.jpg"],
  "price": 28,
  "soldOut": false,
  "hidden": false,
  "description": "Optional. Line breaks with \\n."
}
```

The first image is the cover photo. Set `"hidden": true` to take a piece off the site without deleting it.

## Adding new photos

```sh
npm run import -- ~/path/to/photos
```

- Sub-folders become categories (`photos/bracelets/…` → `bracelets`), or pass `--category keychains`.
- Photos named `piece-name-1.jpg`, `piece-name-2.jpg` are grouped into one piece.
- Photos are resized to ≤2000px JPEGs so the repo stays small.

## Running locally

Requires Node 22+ (`nvm use` picks the version in `.nvmrc`).

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build into dist/
```
