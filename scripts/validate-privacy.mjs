import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  findForbiddenPublicFields,
  findForbiddenRepositoryPaths,
  findUnsafeApprovedAssets,
  validateMediaManifest,
} from './validation-rules.mjs';

const root = process.cwd();
const errors = [
  ...(await findForbiddenRepositoryPaths(root)).map((item) => `Ruta prohibida: ${item}`),
  ...(await findUnsafeApprovedAssets(root)).map((item) => `Activo no seguro: ${item}`),
];

const manifestPath = path.join(root, 'src', 'data', 'image-assets.json');
try {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  errors.push(...validateMediaManifest(manifest).map((item) => `Manifiesto: ${item}`));
} catch (error) {
  errors.push(`No se pudo validar src/data/image-assets.json: ${error instanceof Error ? error.message : String(error)}`);
}

const distRoot = path.join(root, 'dist');
try {
  await access(distRoot);
  errors.push(...(await findForbiddenPublicFields(distRoot)).map((item) => `Campo interno en dist: ${item}`));
} catch {
  // dist es opcional antes del primer build.
}

if (errors.length > 0) {
  console.error('Validación de privacidad fallida:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log('Validación de privacidad aprobada: manifiesto vacío, rutas seguras y sin campos internos públicos.');
