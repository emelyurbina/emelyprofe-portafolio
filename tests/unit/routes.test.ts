import { describe, expect, it } from 'vitest';
import { expectedStaticRoutes, primaryNavigation, projectRoutes } from '../../src/data/routes';

describe('arquitectura de rutas temporal', () => {
  it('define exactamente los cuatro slugs aprobados', () => {
    expect(projectRoutes.map((project) => project.slug)).toEqual([
      'fisica-investigada',
      'simuladores',
      'red-profesores-fisica',
      'esul',
    ]);
  });

  it('mantiene trailing slash en todas las rutas navegables', () => {
    const navigableRoutes = expectedStaticRoutes.filter((route) => route !== '/404.html');
    expect(navigableRoutes.every((route) => route.endsWith('/'))).toBe(true);
  });

  it('define las tres anclas estables del primer eje', () => {
    const firstProject = projectRoutes.find((project) => project.slug === 'fisica-investigada');
    expect(firstProject?.anchors?.map((anchor) => anchor.id)).toEqual([
      'investigacion-accion',
      'creatividad-fluidos',
      'investigacion-ia-arduino',
    ]);
  });

  it('incluye todos los destinos obligatorios en la navegación global', () => {
    expect(primaryNavigation.map((item) => item.href)).toEqual([
      '/',
      '/proyectos/',
      '/proyectos/simuladores/',
      '/sobre-mi/',
      '/contacto/',
      'https://emelyprofe.cl/',
    ]);
  });
});
