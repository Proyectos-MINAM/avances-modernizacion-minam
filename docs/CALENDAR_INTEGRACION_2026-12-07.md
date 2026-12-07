# Agenda de modernización · Google Calendar (7 de diciembre de 2026)

## Alcance y corte

Se consultaron **dos calendarios institucionales** accesibles por una conexión autorizada en ChatGPT:

- Calendario principal OGPP, cuenta institucional autorizada.
- Calendario compartido «Reforma del Sector Ambiental - Proceso de Modernización y Reorganización».

La consulta cubrió desde el **1 de septiembre de 2026 hasta el 31 de diciembre de 2027**, sin resultados de la agenda de modernización posteriores a diciembre de 2026. Se descartaron entradas ajenas a la modernización y reservas de Sala OGPP que no identifican una reunión concreta. En esta lectura se revisaron 94 entradas de origen y se seleccionaron 79 registros de relevancia identificable para el proceso.

**Resultado consolidado:** 58 actividades únicas (8 octubre, 40 noviembre, 10 diciembre), después de agrupar 21 reuniones compartidas entre ambos calendarios. Al inicio del 7 de diciembre: 54 con horario finalizado y 4 programadas; ningún registro de Calendar se elevó automáticamente a «Realizada».

Desglose por categoría: 22 de cooperación, 15 sesiones de mesas técnicas, 10 espacios de diálogo y 11 de coordinación institucional. Las cifras corresponden al **calendario**, no a las reuniones acreditadas en actas. No se suman a las cifras de reuniones y diálogos ya reportadas por la plataforma.

## Implementación en rama

- `/agenda`: explorador visual con todas las actividades anteriores y próximas; filtros por estado temporal, categoría, cooperante y mes; búsqueda y fichas ampliables.
- Enlaces desde Planificación, Mesas / Sesiones, Reuniones con Cooperantes, Espacios de Diálogo y Centro de Reportes.
- `/api/agenda`: endpoint de lectura con datos públicos saneados.
- `src/data/calendar-snapshot.json`: instantánea autorizada y revisada de **solo títulos institucionales, fechas, horas, estado y etiquetas de origen**; sin asistentes, correos, enlaces privados, descripciones, identificadores de eventos ni ubicación. No debe incluirse contenido confidencial ni extender la lista pública sin revisión de seguridad/OGTI.
- `src/lib/calendar-meetings.ts`: filtros, clasificador, eliminación de coincidencias y estados derivados de fecha.
- `src/lib/calendar-server.ts`: conector de servidor preparado para acceso automático Google Calendar API; cae explícitamente a la instantánea si faltan credenciales o la sincronización falla.

**Este despliegue NO tiene sincronización en vivo activada.** La conexión desde ChatGPT no transfiere tokens a Vercel. El frontend muestra una advertencia de lectura guardada hasta que se autorice acceso institucional al servidor.

## Activación segura de lectura automática

Requiere intervención autorizada del administrador de Google Workspace y Vercel. No pedir contraseñas de usuario.

1. Crear una identidad de servicio **específica** del proyecto en Google Cloud, habilitar Google Calendar API y comprobar la política de seguridad/OGTI para claves de servicio. Alternativamente, diseñar OAuth institucional si OGTI no permite claves permanentes.
2. Compartir **expresamente** los dos calendarios necesarios con esa identidad de servicio en modo **ver detalles, solo lectura**. No abrirlos al público y no habilitar delegación para todo el dominio.
3. Guardar las siguientes variables **exclusivamente en el servidor Vercel**, no en `NEXT_PUBLIC_*` ni en Git:
   - `GOOGLE_CALENDAR_SERVICE_ACCOUNT_EMAIL`: correo de la identidad de servicio.
   - `GOOGLE_CALENDAR_PRIVATE_KEY`: clave privada PEM en la configuración secreta, con los saltos de línea escapados si corresponde.
   - `GOOGLE_CALENDAR_IDS`: dos IDs separados por coma, primero calendario principal y luego calendario Reforma.
4. Revisar los títulos de nuevos eventos que pueden aparecer en la agenda pública. **La sincronización en vivo oculta el texto original** y muestra rótulos institucionales genéricos por categoría y organismo para reducir el riesgo de exponer información privada.
5. Una vez configuradas, desplegar y probar contra ambos calendarios: `/api/agenda` mostrará `mode:automatico`; la lectura se refresca en servidor hasta cada 15 minutos, y la interfaz reconsulta periódicamente. Si falla alguno de los dos orígenes, aparece un error visible y se usa la última instantánea.

La integración inicial usa **lectura acotada y revalidación periódica**, no sincronización incremental con `syncToken` ni webhooks. Es suficiente para volúmenes pequeños y acotados; para crecimiento futuro es preferible persistencia, delta sync y trazabilidad de cancelaciones.

## Reglas de consistencia

- **Finalizada en agenda**: el horario terminó; no se considera reunión efectivamente realizada.
- **Programada**: evento futuro con `status=confirmed` de Google; no asegura asistencia.
- **Por confirmar**: evento tentativo.
- **Cancelada**: Google informa cancelación y el evento conserva título identificable.
- **En curso**: horario en progreso.
- Dos eventos con mismo horario/tema/organismo/mesa se agrupan con preservación de las fuentes. **Excepción documental conocida:** el 2 de diciembre, la cita de Unión Europea / Mesa 3 está duplicada con distinta hora final (18:00 frente a 18:30); se señala en la ficha para revisión.
- **Anomalía de fuente:** la reunión de preparación de mesas con SM del 27 de octubre tiene duración superior a 24 horas según Calendar; se muestra como duración por conciliar, sin corregir unilateralmente el registro.
- Los registros oficiales de actas y reuniones de la plataforma siguen siendo la fuente del estado **Realizada**. No se reemplazan ni se suman sin reconciliación documental.

## Validaciones requeridas

- [ ] Validación de nombres/títulos de eventos autorizados para un portal público por OGTI/OGPP.
- [ ] Habilitación de credenciales y acceso de solo lectura para ambos calendarios en Vercel.
- [ ] Conciliación de la hora final de la reunión UE / Mesa 3 del 2 de diciembre.
- [ ] Verificación de duración de la reunión preparatoria del 27 de octubre.
- [ ] Identificar reuniones genéricas sin referencia explícita a la modernización que pueden requerir clasificación de OGPP.
- [ ] Decidir qué reuniones de agenda merecen vinculación a actas y actualizar el estado documental.

## Documentación oficial

- Calendar API `events.list`: https://developers.google.com/workspace/calendar/api/v3/reference/events/list
- OAuth 2.0 para cuentas de servicio: https://developers.google.com/identity/protocols/oauth2/service-account
- Permisos de Google Calendar: https://developers.google.com/workspace/calendar/api/auth

## Actualización: fuente única en vivo

La instantánea histórica conserva dos fuentes; la conexión en vivo consulta exclusivamente Reforma. Configurar `GOOGLE_CALENDAR_IDS` con su único ID explícito (no `primary`). OAuth offline usa `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` y `GOOGLE_OAUTH_REFRESH_TOKEN`. No se consulta el calendario principal. La caída usa la instantánea incluida, no la última lectura exitosa. Las instrucciones anteriores de dos fuentes describen el diseño histórico y quedan sustituidas para la conexión en vivo. La publicación requiere autorización institucional.
