# MINAM · Integración documental y reportería ejecutiva — propuesta, NO implementada

**Estado:** diseño técnico preliminar, 06/12/2026. Esta nota no habilita integraciones, sincronizaciones, acceso a calendarios, extracción automática ni generación de reportes.

## Decisión de producto

La plataforma es un **instrumento de consulta de solo lectura**. No se registran avances manualmente en la web. Las fuentes de avance serán documentos oficiales de Drive y, si se autoriza, eventos de Google Calendar. La presentación ejecutiva debe evitar inventar indicadores y acompañar cada dato con **origen, fecha de corte y nivel de validación**.

## Conectividad Google Calendar — factible, pendiente de autorización institucional

En la conexión de Calendar de ChatGPT consultada el 06/12 solo son visibles el calendario personal y el calendario de festivos del Perú; no hay todavía calendario MINAM del proceso conectado en esa superficie. Esto no implica que el calendario institucional no exista, sino que no está disponible en la conexión inspeccionada.

Arquitectura objetivo, **aún no construida**:

1. **Fuente:** Google Calendar institucional, preferentemente calendario compartido de la reforma, o fuentes de SG, OGPP, Cooperación y mesas **solo si hay autorización explícita**. Lista blanca de ID de calendarios; permisos estrictamente de lectura (`calendar.events.readonly`) mediante OAuth institucional o un acceso de Workspace expresamente administrado.
2. **Ingesta de servidor:** eventos obtenidos por Google Calendar API `events.list`, incluyendo instancias recurrentes, cancelaciones y reprogramaciones. Identificar por `calendarId + eventId` (y ocurrencia cuando sea recurrente). No colocar credenciales en el navegador ni ejecutar estas llamadas desde un repositorio público.
3. **Actualización:** `syncToken` para sincronización incremental, con recuperación ante error HTTP 410, complementado con `events.watch` / webhook y revalidación programada (y renovación de canales). La frecuencia debe ajustarse a la infraestructura y permisos institucionales. Una notificación no contiene toda la información: debe consultarse el cambio.
4. **Clasificación:** categorías cooperantes (BID, Banco Mundial, Unión Europea, GIZ, SERVIR), Ministro/Despacho, IDP, Mesas, Espacios de Diálogo y Otros. Priorizar metadatos o etiquetas de calendario institucional; usar equivalencias textuales como segunda opción, con nivel de confianza y clasificación por verificar.
5. **Sin duplicados:** vincular, cuando haya evidencia, los eventos a reuniones ya conocidas por fecha/organismo/instancia; si la coincidencia es ambigua, mostrar el nuevo registro como «coincidencia por revisar», sin doble contabilización.
6. **Publicación segura:** generar un resumen saneado para consulta, sin invitaciones privadas, emails de asistentes, enlaces de Meet, documentos restringidos ni descripciones sensibles. Hoy la web de Vercel es pública: antes de cualquier despliegue con calendario institucional hay que aprobar qué datos pueden ser mostrados.

### Estados propuestos (no inferir realización por hora transcurrida)

| Estado visual | Regla |
|---|---|
| Programada | Evento futuro confirmado en Google Calendar |
| Por confirmar | Evento tentativo, conflicto de datos, o fecha pasada sin constancia |
| Finalizada en calendario, sin acreditar | La hora prevista terminó, pero Calendar no confirma asistencia ni ejecución real |
| Realizada | Existe acta, lista de asistencia o validación institucional suficiente asociada |
| Reprogramada | Calendario cambió fecha/hora: preservar revisión previa para trazabilidad |
| Cancelada | Google Calendar marca evento como cancelado |

**No usar «confirmed» de Google Calendar como sinónimo de «realizada».** `confirmed` es estado del evento/invitación y no certifica que la reunión ocurrió.

### Criterios de aceptación futuros

- Historial consistente de eventos pasados y futuros, cancelados y recurrentes; sincronización sin duplicados.
- Separación clara de reunión «prevista», «finalizada en agenda» y «realizada con evidencia».
- Categorías y filtros por organismo, mesa, ministro, fecha y tipo de actividad, sin acceder a eventos personales no pertinentes.
- No exponer datos personales, invitaciones ni documentación sensible en el sitio público.
- Registrar sincronización reciente, fallas, permisos y cobertura de calendarios.

## Drive — fuente operativa documental, aún sin sincronización

El código actual muestra datos TypeScript estáticos compilados en Next.js. **Modificar un Word, Excel o Google Doc en Drive no actualiza automáticamente los hitos publicados.** Para cumplir el objetivo se requiere una sincronización de solo lectura mediante Google Drive API (`changes.list`, opcionalmente `changes.watch`), una capa de extracción/normalización con reglas para tablas, actas y estados, validación de conflictos y publicación de una instantánea aprobada. Los cambios documentales de una carpeta no deben convertir automáticamente una sesión en realizada.

## Módulo de reportería ejecutiva — propuesta de experiencia, no implementado

**Pantalla «Informe para el Ministro»**: estilo editorial institucional, muy visual, con cuatro acciones principales: período de corte, temática (general / mesas / participación / cooperación), tipo de informe (resumen, informe completo, presentación) y exportación.

**Narrativa recomendada (5 láminas, 16:9):**

1. **Panorama de la reforma:** una línea de tiempo con fases, cinco cifras clave de fuente y una frase de lectura.
2. **Dónde estamos:** semáforo de hitos y once tarjetas de mesa con prioridades, no un falso «% avance» sin medición.
3. **Qué se ha hecho:** actividades verificadas, árboles, diagnósticos, diálogos y fotografías autorizadas.
4. **Cooperación y decisiones:** organismos y distribución de actividad; reuniones Calendar por estado de verificación, sin confundir programadas con realizadas.
5. **Próximas decisiones:** 3–5 hitos críticos, pendientes con responsable y fuente del dato, y fecha prevista.

**Versiones de salida:** visualización web como fuente única de verdad; PDF A4 horizontal o 16:9 para imprimir y compartir; PPTX editable como fase posterior con gráficos de buena resolución; Google Docs opcional para informes extensos con narrativa. Los exportables deben fijar la instantánea (corte, fuentes y estados) para que el PDF/PPT del ministro no cambie retrospectivamente cuando se actualice Drive.

**Orden de fases sugerido:** 1) aprobar fuentes y permisos institucionales; 2) ingesta Drive/Calendar con normalización y privacidad; 3) modelo de datos y pruebas de reconciliación; 4) pantalla de reportería web; 5) PDF imprimible; 6) PPTX opcional y control de compatibilidad Office.

**Fuentes técnicas:** documentación oficial Google Calendar API sobre `events.list`, `syncToken` y notificaciones push; Google Drive API sobre `changes.list` y `changes.watch`. Este documento es diseño, no evidencia de ninguna integración ejecutándose.
