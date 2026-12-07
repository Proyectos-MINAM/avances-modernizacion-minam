# Centro de Reportes Ejecutivos · Integración a la plataforma MINAM

**Estado:** implementación funcional lista para revisión de integración en `main`. El reporte generado es de consulta y no constituye certificación institucional de sus cifras.

**Rama de desarrollo:** `feat/reporteria-ejecutiva-preview-20261206`
**Ruta:** `/reporteria`
**Corte de las fuentes:** 04/12/2026, según los registros existentes de la plataforma.

## Contenido de esta versión

1. **Panorama:** narrativa ejecutiva, 17/24 hitos registrados como realizados (no «71 % de avance físico»), 11 mesas, 12 diagnósticos, 7 encuentros y 89 participaciones registradas.
2. **Mesas:** fichas interactivas de las 11 mesas, sus responsables y cooperantes, sin afirmar una ponderación ni un % de avance.
3. **Participación:** gráfico por sesión de 7 eventos y tres fotografías existentes del Drive que ya estaban publicadas. La suma 89 no implica personas únicas.
4. **Cooperación:** cinco organismos, 25 reuniones en el registro, barras y estados diferenciados de realizadas, pendientes de confirmación y programadas. Interacción por organismo.
5. **Decisiones:** cuatro hitos estratégicos pendientes/en curso y diferencias documentales de H-11, H-17, H-19 y H-20.

## Funciones

- El menú de **Planificación** presenta `Cronograma → Centro de Reportes → Ayuda Memoria`, sin etiqueta «Nuevo» ni sección separada.
- La interfaz y los metadatos de página usan nombres institucionales, sin avisos de demostración o fase de diseño.

### Segunda iteración: información desmenuzada sin sobrecargar las láminas

- **Panorama:** botón «Desglosar las etapas del proceso» abre los tres componentes del seguimiento (diagnóstico, participación y decisiones), los conteos de hitos y la fuente exacta. No se afirma porcentaje de avance físico.
- **Mesas:** ficha visual por mesa con el último estado documental (recorte de lectura), y panel ampliado con el problema priorizado del informe de los 70 días, avances documentados, responsable y enlaces a diagnóstico, carpeta de evidencias y narrativa. No se da a entender que todos los archivos prueban todas las causas.
- **Participación:** las barras señalan el actor y la fecha; al pulsar se ve objetivo, modalidad, facilitación y participaciones de cada uno de los siete encuentros. Las dos discrepancias de asistencia ED-02 y ED-03 figuran expresamente, sin publicar nóminas nominales.
- **Cooperación:** el gráfico sigue comparando organismos; la ficha seleccionada indica el último registro por fecha, y «Desglosar reuniones y acuerdos» muestra la bitácora seleccionable de reuniones, sus temas, estados y acuerdos tal como constan en la fuente, sin incluir contactos ni invitaciones privadas.
- **Decisiones:** cada uno de los cuatro hitos y cada alerta H-11/H-17/H-19/H-20 abre una ficha con fecha, responsable, descripción, discrepancias y enlaces a documentos de referencia.
- Los detalles se muestran mediante **panel lateral contextual** que puede cerrarse con botón o tecla Escape. En la impresión/PDF se mantienen las cinco láminas limpias; la capa exploratoria es exclusiva de la web.

Esta iteración conserva el mismo corte documental y no marca actividades adicionales como realizadas.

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
- La rama puede abrirse como solicitud de integración a `main`. La decisión de fusionar y publicar en producción queda separada de la preparación del cambio.

## Validaciones que deben pasar antes de fusionar

- Cinco pestañas y pager; modo completo contiene todas las láminas.
- Los 11 registros de mesas son seleccionables; cambio de ficha.
- Cinco cooperantes se pueden filtrar y restablecer.
- Layout en desktop y móvil sin desbordamiento.
- Impresión muestra las cinco láminas con notas/corte.
- No aparecen formularios de actualización ni conexiones Calendar.
- Los menús deben mostrar «Centro de Reportes» debajo de «Cronograma» y encima de «Ayuda Memoria», sin entradas duplicadas.
- La ruta `/reporteria` no debe tener textos de presentación como «Vista previa de diseño», «Producto en revisión» ni distintivos «Nuevo». Se mantienen las notas de fuentes y el corte de datos.
