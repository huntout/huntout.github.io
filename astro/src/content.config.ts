import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Shared schema for posts and drafts. `draft: true` entries are never built and
 * never listed; the `drafts` collection is an inbox for AI-generated drafts that
 * are published by moving the file into `posts/` and flipping `draft` to false.
 */
const postSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  description: z.string().optional(),
  draft: z.boolean().default(false),
  comments: z.boolean().default(false),
  photo_url: z.string().optional(),
  photo_title: z.string().optional(),
  wide_layout: z.boolean().default(false),
});

export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
    schema: postSchema,
  }),
  drafts: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drafts' }),
    schema: postSchema,
  }),
};
