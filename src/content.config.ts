import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pedagogicalCaseSchema, profileSchema, projectSchema } from './schemas/content';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: projectSchema,
});

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: pedagogicalCaseSchema,
});

const profile = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/profile' }),
  schema: profileSchema,
});

export const collections = { projects, cases, profile };
