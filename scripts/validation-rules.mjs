import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export const forbiddenExtensions = new Set(['.heic', '.heif', '.pdf', '.doc', '.docx', '.xml']);
export const forbiddenDirectories = new Set([
  'original', 'originals', 'raw', 'private', 'privado', 'evidencias', 'certificados', 'documentos', 'revisar',
]);
export const ignoredDirectories = new Set(['.git', '.astro', 'node_modules', 'dist']);

export async function walk(root, options = {}) {
  const { ignore = ignoredDirectories } = options;
  const files = [];
  const directories = [];

  async function visit(current) {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (ignore.has(entry.name)) continue;
        directories.push(absolute);
        await visit(absolute);
      } else if (entry.isFile()) {
        files.push(absolute);
      }
    }
  }

  if ((await stat(root)).isDirectory()) await visit(root);
  return { files, directories };
}

export async function findForbiddenRepositoryPaths(root) {
  const { files, directories } = await walk(root);
  const violations = [];

  for (const directory of directories) {
    if (forbiddenDirectories.has(path.basename(directory).toLowerCase())) {
      violations.push(path.relative(root, directory));
    }
  }

  for (const file of files) {
    if (forbiddenExtensions.has(path.extname(file).toLowerCase())) {
      violations.push(path.relative(root, file));
    }
  }

  return violations;
}

export async function findForbiddenPublicFields(root) {
  const { files } = await walk(root, { ignore: new Set() });
  const searchable = files.filter((file) => /\.(html|json|js|mjs|css|txt)$/i.test(file));
  const forbidden = [
    'internalNotes', 'sourceRefs', 'permissionRef', 'reviewedByOwner', 'reviewedAt', 'publicationApproved',
  ];
  const violations = [];

  for (const file of searchable) {
    const content = await readFile(file, 'utf8');
    for (const field of forbidden) {
      if (content.includes(field)) violations.push(`${path.relative(root, file)}: ${field}`);
    }
  }

  return violations;
}
