# Lista de comprobación de privacidad

- Los originales permanecen fuera del repositorio.
- No se admiten fotografías sin tratamiento y aprobación.
- No se admiten certificados, currículum ni datos sensibles.
- No se admiten imágenes T5.
- Las imágenes T3 y T4 requieren tratamiento y aprobación antes de ingresar.

## Fase 2

Esta fase no incorporó imágenes, documentos, certificados, contenido profesional ni datos de
estudiantes. Los únicos canales publicados son el correo y LinkedIn expresamente confirmados para la
página temporal.

## Fase 3

- Las clases de privacidad T1–T5 forman parte del modelo tipado.
- T5 queda bloqueada siempre.
- T3 y T4 quedan bloqueadas sin tratamiento aplicado, aprobado y permiso aprobado.
- Toda imagen futura debe llegar sin metadatos personales y contar con aprobación individual.
- Los originales permanecen fuera del repositorio.
- Está prohibido incorporar certificados o documentos sensibles.
- Ninguna imagen real se incorporó durante esta fase.

## Fase 4

Las nuevas rutas utilizan exclusivamente marcadores neutros. No se incorporaron imágenes, evidencias,
certificados, documentos ni datos de estudiantes. El nombre, correo y LinkedIn siguen siendo los únicos
datos expresamente autorizados.

## Fase 5

Los componentes editoriales reciben únicamente datos públicos ya filtrados. No deben recibir ni mostrar
fuentes privadas, permisos, identificadores de trazabilidad o notas internas. En esta fase no incorporan
imágenes, certificados ni documentos.

## Fase 6: regla de ingreso

- Sólo se admiten futuros archivos AVIF, WebP, JPG/JPEG, PNG y SVG sanitizado dentro de
  `src/assets/images/approved/`.
- Se bloquean HEIC, HEIF, PDF, DOC, DOCX, XML, ZIP, RAR, 7Z, PSD, AI, INDD, Pages, Key y Numbers.
- Se bloquean carpetas de originales, material privado, evidencias, certificados, documentos o revisión.
- Se bloquean nombres que sugieran originales, archivos crudos, documentos, RUT o datos de estudiantes.
- T2 requiere tratamiento aplicado y aprobado.
- T3 y T4 requieren tratamiento aplicado y aprobado, además de permiso aprobado.
- Los metadatos deben estar eliminados y la publicación debe aprobarse individualmente.
- Una imagen informativa requiere `alt`, pie y crédito o una excepción de crédito explícita.
- Una imagen decorativa debe declararse como tal y usar `alt=""`.
- La prioridad alta se reserva a una portada aprobada con carga `eager`; el valor predeterminado es
  carga diferida.
- Los SVG deben estar sanitizados, sin scripts, eventos, `foreignObject` ni recursos remotos.

`sanitizePublicImageData` valida antes de crear el DTO público. Los componentes no reciben fuentes,
permisos, clasificación, tratamiento, revisiones ni aprobación. `validate:privacy` revisa el repositorio,
el manifiesto, los SVG y los campos internos presentes en `dist` cuando existe.

El manifiesto y todas las carpetas aprobadas permanecen vacíos. No se incorporaron fotografías,
documentos, certificados, videos, originales, datos de estudiantes ni otros activos reales.
