# Centro de Reportes Ejecutivo · Revisión visual (rama independiente)

**Estado:** prototipo funcional de diseño, no informe oficial del Ministerio del Ambiente.

**Rama:** `feat/reporteria-ejecutiva-preview-20261206`
**Ruta:** `/reporteria`
**Corte de las fuentes:** 04/12/2026, según los registros existentes de la plataforma.

## Contenido de esta versión

1. **Panorama:** narrativa ejecutiva, 17/24 hitos registrados como realizados (no «71 % de avance físico»), 11 mesas, 12 diagnósticos, 7 encuentros y 89 participaciones registradas.
2. **Mesas:** fichas interactivas de las 11 mesas, sus responsables y cooperantes, sin afirmar una ponderación ni un % de avance.
3. **Participación:** gráfico por sesión de 7 eventos y tres fotografías existentes del Drive que ya estaban publicadas. La suma 89 no implica personas únicas.
4. **Cooperación:** cinco organismos, 25 reuniones en el registro, barras y estados diferenciados de realizadas, pendientes de confirmación y programadas. Interacción por organismo.
5. **Decisiones:** cuatro hitos estratégicos pendientes/en curso y diferencias documentales de H-11, H-17, H-19 y H-20.

## Funciones

- Cinco vistas navegables, pestañas, flechas de avance/retroceso y modo «Informe completo».
- Fichas de mesa seleccionables y gráficos de reuniones filtrables por organismo.
- Botón **Imprimir / PDF** que abre el diálogo nativo del navegador. Estilos de impresión preparan las cinco láminas en páginas horizontales; seleccionar «Guardar como PDF» en el navegador.
- Accesos a las fuentes y al catálogo original de la plataforma.
- Diseño adaptable a móvil, sin introducir APIs, llaves, calendarios ni escritura manual.

## Delimitaciones

- **No existe sincronización automática** con Drive ni Calendar. Se muestran solo los datos del corte disponible.
- Los reportes no están aprobados institucionalmente. La cifra 17/24 corresponde al estado del registro, no al avance físico y no certifica actas.
- No se han implementado exportación PPTX ni DOCX ni generación de un archivo PDF en servidor. La funcionalidad PDF es impresión del navegador.
- Antes de presentar al ministro: validar actas/fechas y autorizar la selección de fotografías; una de las cinco láminas incluye documentos y citas.
- Publicar solo en preview de rama. **No fusionar a `main`** hasta revisión del usuario.

## Pruebas de aceptación previstas

- Cinco pestañas y pager; modo completo contiene todas las láminas.
- Los 11 registros de mesas son seleccionables; cambio de ficha.
- Cinco cooperantes se pueden filtrar y restablecer.
- Layout en desktop y móvil sin desbordamiento.
- Impresión muestra las cinco láminas con notas/corte.
- No aparecen formularios de actualización ni conexiones Calendar.
