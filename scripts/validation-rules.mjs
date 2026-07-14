import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export const forbiddenExtensions = new Set([
  '.heic', '.heif', '.pdf', '.doc', '.docx', '.xml', '.zip', '.rar', '.7z', '.psd', '.ai', '.indd',
  '.pages', '.key', '.numbers',
]);
export const allowedPublicImageExtensions = new Set(['.avif', '.webp', '.jpg', '.jpeg', '.png', '.svg']);
export const forbiddenDirectories = new Set([
  'original', 'originals', 'raw', 'private', 'privado', 'evidencias', 'certificados', 'documentos', 'revisar',
]);
export const riskyFilenameTerms = [
  'original', 'raw', 'sin-editar', 'sin_editar', 'certificado', 'documento', 'rut', 'estudiante', 'alumno', 'alumna',
];
export const ignoredDirectories = new Set(['.git', '.astro', 'node_modules', 'dist']);

const hasRiskyFilename = (file) => {
  const stem = path.basename(file, path.extname(file)).toLowerCase();
  return riskyFilenameTerms.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[-_.])${escaped}([-_.]|$)`, 'i').test(stem);
  });
};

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
    if (forbiddenExtensions.has(path.extname(file).toLowerCase()) || hasRiskyFilename(file)) {
      violations.push(path.relative(root, file));
    }
  }

  return violations;
}

export async function findUnsafeApprovedAssets(root) {
  const approvedRoot = path.join(root, 'src', 'assets', 'images', 'approved');
  const { files } = await walk(approvedRoot, { ignore: new Set() });
  const violations = [];

  for (const file of files) {
    if (path.basename(file) === '.gitkeep') continue;
    const relative = path.relative(root, file);
    const extension = path.extname(file).toLowerCase();
    if (!allowedPublicImageExtensions.has(extension)) violations.push(`${relative}: formato no permitido`);
    if (hasRiskyFilename(file)) violations.push(`${relative}: nombre riesgoso`);
    if (extension === '.svg') {
      const source = await readFile(file, 'utf8');
      if (/<script\b|\bon[a-z]+\s*=|<foreignObject\b|(?:href|src)\s*=\s*["']https?:/i.test(source)) {
        violations.push(`${relative}: SVG no sanitizado`);
      }
    }
  }

  return violations;
}

export function validateMediaManifest(records) {
  if (!Array.isArray(records)) return ['src/data/image-assets.json debe contener un arreglo.'];
  const errors = [];
  for (const [index, image] of records.entries()) {
    const label = image?.id ?? `registro ${index + 1}`;
    const issue = (message) => errors.push(`${label}: ${message}`);
    if (!image || typeof image !== 'object') {
      issue('registro inválido');
      continue;
    }
    const requiredFields = [
      'id', 'src', 'projectSlug', 'purpose', 'alt', 'caption', 'width', 'height', 'aspectRatio', 'formats',
      'sizes', 'loading', 'privacyClass', 'treatment', 'treatmentApplied', 'treatmentApproved',
      'permissionStatus', 'metadataStripped', 'publicationApproved', 'sourceRefs', 'reviewedAt',
    ];
    for (const field of requiredFields) {
      if (!(field in image)) issue(`falta el campo requerido ${field}`);
    }
    if (image.privacyClass === 'T5') issue('T5 está bloqueada');
    if (image.metadataStripped !== true) issue('metadataStripped debe ser true');
    if (image.publicationApproved !== true) issue('publicationApproved debe ser true');
    if (image.permissionStatus === 'pending' || image.permissionStatus === 'rejected') issue('permiso no publicable');
    if (['T2', 'T3', 'T4'].includes(image.privacyClass)
      && (image.treatment === 'none' || image.treatmentApplied !== true || image.treatmentApproved !== true)) {
      issue('requiere tratamiento aplicado y aprobado');
    }
    if (['T3', 'T4'].includes(image.privacyClass) && image.permissionStatus !== 'approved') {
      issue('requiere permiso aprobado');
    }
    if (image.purpose === 'decorative') {
      if (image.alt !== '') issue('una imagen decorativa requiere alt vacío');
    } else {
      if (!image.alt?.trim()) issue('falta alt informativo');
      if (!image.caption?.trim()) issue('falta pie informativo');
      if (!image.creditId && image.creditNotRequired !== true) issue('falta crédito');
    }
    const src = typeof image.src === 'string' ? image.src.replaceAll('\\', '/') : '';
    if (!src.startsWith('src/assets/images/approved/')) issue('ruta fuera de approved');
    if (!allowedPublicImageExtensions.has(path.extname(src).toLowerCase())) issue('formato público no permitido');
    if (hasRiskyFilename(src)) issue('nombre riesgoso');
    if ((src.toLowerCase().endsWith('.svg') || image.formats?.includes('svg')) && image.svgSanitized !== true) {
      issue('SVG sin aprobación de sanitización');
    }
    if (image.fetchPriority === 'high' && (image.purpose !== 'cover' || image.loading !== 'eager')) {
      issue('prioridad alta no autorizada');
    }
  }
  return errors;
}

export async function findForbiddenPublicFields(root) {
  const { files } = await walk(root, { ignore: new Set() });
  const searchable = files.filter((file) => /\.(html|json|js|mjs|css|txt)$/i.test(file));
  const forbidden = [
    'internalNotes', 'sourceRefs', 'permissionRef', 'reviewedByOwner', 'reviewedAt', 'publicationApproved',
    'permissionStatus', 'privacyClass', 'treatment', 'treatmentApplied', 'treatmentApproved', 'metadataStripped',
    'creditId', 'svgSanitized',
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
