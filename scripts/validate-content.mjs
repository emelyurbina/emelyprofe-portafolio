import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { findForbiddenPublicFields, walk } from './validation-rules.mjs';

const root = process.cwd();
const contentRoot = path.join(root, 'src', 'content');
const requiredCollections = ['projects', 'cases', 'profile'];
const errors = [];

for (const collection of requiredCollections) {
  try {
    await access(path.join(contentRoot, collection));
  } catch {
    errors.push(`Falta la colección vacía src/content/${collection}.`);
  }
}

const { files } = await walk(contentRoot, { ignore: new Set() });
for (const file of files.filter((candidate) => /\.(md|mdx)$/i.test(candidate))) {
  const content = await readFile(file, 'utf8');
  if (/\binternalNotes\s*:/i.test(content)) errors.push(`${path.relative(root, file)} contiene internalNotes.`);
  if (/editorialStatus\s*:\s*published/i.test(content) && /(?:status|claimStatus)\s*:\s*pending/i.test(content)) {
    errors.push(`${path.relative(root, file)} intenta publicar contenido pending.`);
  }
}

try {
  const distViolations = await findForbiddenPublicFields(path.join(root, 'dist'));
  errors.push(...distViolations.map((item) => `Campo interno en dist: ${item}`));
} catch {
  // dist es opcional antes del primer build; Astro valida los esquemas durante check/build.
}

if (errors.length > 0) {
  console.error('Validación de contenido fallida:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log(`Validación de contenido aprobada: ${requiredCollections.length} colecciones, ${files.filter((file) => /\.(md|mdx)$/i.test(file)).length} entradas reales.`);
