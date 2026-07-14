import { findForbiddenRepositoryPaths } from './validation-rules.mjs';

const root = process.cwd();
const violations = await findForbiddenRepositoryPaths(root);

if (violations.length > 0) {
  console.error('Validación de privacidad fallida:');
  violations.forEach((violation) => console.error(`- ${violation}`));
  process.exit(1);
}

console.log('Validación de privacidad aprobada: sin carpetas privadas ni extensiones documentales prohibidas.');
