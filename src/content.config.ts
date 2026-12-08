import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    ai: z.string(),
    task: z.string(),
    mark: z.enum(['◎', '○', '△', '×', '未']).default('未'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
