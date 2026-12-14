import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One JSON file per piece in src/content/products/.
// Photos live in src/assets/products/ and are referenced relative to the JSON file.
const products = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      category: z.string(),
      images: z.array(image()).min(1),
      price: z.number().optional(),
      soldOut: z.boolean().default(false),
      description: z.string().optional(),
      added: z.coerce.date().optional(), // used for "new in" ordering
      hidden: z.boolean().default(false),
    }),
});

export const collections = { products };
