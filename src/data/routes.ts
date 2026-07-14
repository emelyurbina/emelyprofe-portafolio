export interface RouteLink {
  href: string;
  label: string;
}

export interface ProjectAnchor {
  id: 'investigacion-accion' | 'creatividad-fluidos' | 'investigacion-ia-arduino';
  title: string;
}

export interface ProjectRoute {
  slug: 'fisica-investigada' | 'simuladores' | 'red-profesores-fisica' | 'esul';
  href: string;
  title: string;
  summary: string;
  anchors?: readonly ProjectAnchor[];
}

export const primaryNavigation: readonly RouteLink[] = [
  { href: '/', label: 'Inicio' },
  { href: '/proyectos/', label: 'Proyectos' },
  { href: '/proyectos/simuladores/', label: 'Simuladores' },
  { href: '/sobre-mi/', label: 'Sobre mí' },
  { href: '/contacto/', label: 'Contacto' },
  { href: 'https://emelyprofe.cl/', label: 'emelyprofe.cl' },
];

export const projectRoutes: readonly ProjectRoute[] = [
  {
    slug: 'fisica-investigada',
    href: '/proyectos/fisica-investigada/',
    title: 'Física que se investiga, crea y experimenta',
    summary: 'Ruta creada para validar la estructura del primer eje. El contenido editorial permanece pendiente de aprobación.',
    anchors: [
      { id: 'investigacion-accion', title: 'Investigación-acción' },
      { id: 'creatividad-fluidos', title: 'Creatividad y fluidos' },
      { id: 'investigacion-ia-arduino', title: 'Investigación, IA y Arduino' },
    ],
  },
  {
    slug: 'simuladores',
    href: '/proyectos/simuladores/',
    title: 'Simuladores para hacer visible la Física',
    summary: 'Ruta temporal para comprobar navegación y jerarquía. La ficha se completará en una fase posterior.',
  },
  {
    slug: 'red-profesores-fisica',
    href: '/proyectos/red-profesores-fisica/',
    title: 'Red de Profesores de Física',
    summary: 'Ruta temporal para comprobar navegación y jerarquía. La ficha se completará en una fase posterior.',
  },
  {
    slug: 'esul',
    href: '/proyectos/esul/',
    title: 'ESUL',
    summary: 'Ruta temporal para comprobar navegación y jerarquía. La ficha se completará en una fase posterior.',
  },
];

export const expectedStaticRoutes = [
  '/',
  '/proyectos/',
  ...projectRoutes.map((project) => project.href),
  '/sobre-mi/',
  '/contacto/',
  '/404.html',
] as const;
