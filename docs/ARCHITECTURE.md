# Arquitectura

- Este es un repositorio independiente.
- La base utiliza Astro como sitio estático multipágina y TypeScript estricto.
- El sitio futuro está previsto en `https://portafolio.emelyprofe.cl`.
- La configuración de Cloudflare permanece pendiente.
- Los contenidos y el diseño permanecen pendientes.
- No se puede comenzar ninguna fase posterior sin autorización expresa.

## Fase 2

La segunda fase incorporó el layout base, los tokens visuales, los estilos globales, Header, Footer,
SkipLink y una página temporal visual. Inter se aloja localmente en WOFF2 y Georgia permanece como
fuente de sistema para titulares. No se incorporaron rutas ni contenidos de fases posteriores.

## Fase 3

La tercera fase incorporó el modelo de contenido tipado, las colecciones vacías `projects`, `cases` y
`profile`, esquemas y validadores, utilidades de vista pública y una base de pruebas unitarias. La vista
pública elimina la trazabilidad interna antes de entregar datos a futuros componentes. No se añadió
contenido editorial real ni se crearon rutas nuevas.

## Fase 4

La cuarta fase incorporó el mapa estático de rutas, navegación global con enlaces reales, portada e
índice temporales, cuatro fichas de proyecto neutras, Sobre mí, Contacto y una página 404. Las fichas
usan breadcrumbs y navegación anterior/siguiente. El primer eje incluye tres anclas estables. Todo el
contenido sigue marcado como temporal, sin datos editoriales reales y sin JavaScript cliente.

## Fase 5

La quinta fase incorporó once componentes editoriales reutilizables con contratos de props públicas.
Los componentes no aceptan trazabilidad interna y se integraron temporalmente en portada, índice,
fichas y contacto mediante marcadores neutros. No se implementaron imágenes, galerías ni activos.

## Fase 6

La sexta fase incorpora un flujo de imágenes preparado, pero vacío:

- `src/assets/images/approved/` es la única raíz autorizada para futuros activos.
- Cada proyecto dispone de carpetas `cover` y `gallery`; `shared/portrait` queda reservado para un
  retrato compartido que requerirá aprobación posterior.
- `src/data/image-assets.json` es el manifiesto validado y permanece vacío.
- `SafeImage.astro` acepta sólo un DTO público cuya fuente es `ImageMetadata`, es decir, una importación
  local resuelta por Astro, no una ruta arbitraria.
- `Gallery.astro` muestra de cero a cuatro imágenes en una grilla accesible, sin carrusel, lightbox ni
  JavaScript cliente.
- El modelo interno se valida antes de transformarse mediante `sanitizePublicImageData`; el DTO público
  no expone trazabilidad, permisos ni decisiones de privacidad.

No se incorporaron imágenes reales, documentos, videos ni contenido profesional. La salida sigue siendo
estática y no hay adaptadores, funciones servidor ni integración con Cloudflare.
