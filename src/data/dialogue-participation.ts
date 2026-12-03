/**
 * Resúmenes institucionales de los 7 espacios realizados.
 *
 * Fuentes entregadas 02/12/2026:
 *   - Espacios_de_dialogo_realizados.docx (consolidado)
 *   - ESPACIOS DE DIÁLOGOS INVITADOS Y ASISTENTES.docx (nóminas separadas)
 *
 * Las nóminas completas NO se alojan en el repositorio o web públicos.
 * Cada representación listada se respalda en el apartado INVITADOS o
 * ASISTENTES del documento detallado, respectivamente.
 * Las cifras proceden del consolidado y deben conciliarse en ED-02 y ED-03.
 */
export interface ParticipacionDialogo {
  invitados: string;
  asistentes: string;
  nota?: string;
}

export const participacionDialogos: Record<string, ParticipacionDialogo> = {
  'ED-01': {
    invitados: 'Entre las organizaciones y redes convocadas figuran Voces por el Futuro Perú, Red Interquorum, LCOY Perú, GYBN Perú y SENAJU.',
    asistentes: 'Entre las representaciones consignadas figuran LCOY Perú, estudiantes de la UNMSM, Jóvenes Peruanos frente al Cambio Climático y promotores ambientales.',
  },
  'ED-02': {
    invitados: 'Entre los invitados figuran Jóvenes por un Medio Ambiente con Justicia, Asociación Civil Vive Psicología, Club Ecologista Futuro Verde y Red Interquorum (Cusco).',
    asistentes: 'El listado menciona GYBN Perú, Red de Jóvenes por la Agrobiodiversidad (Andahuaylas), FERISHAM, la Dirección Desconcentrada de Cultura de San Martín y Asociación Ambiente y Sociedad.',
    nota: 'Diferencia documental: el consolidado registra 20 participaciones, pero la relación nominal contiene 19 entradas. Se requiere conciliación antes de difundir una nómina certificada.',
  },
  'ED-03': {
    invitados: 'Entre las organizaciones convocadas figuran ACCA, APECO, CIMA Cordillera Azul, Conservación Internacional, SPDA, Oceana, Pronaturaleza y TNC.',
    asistentes: 'La relación nominal identifica representaciones de SPDA, Oceana Perú, Pronaturaleza, TNC Perú, ReWild y Forest Trends.',
    nota: 'Diferencia documental: el consolidado reporta 5 asistentes, pero la relación nominal contiene 6 entradas. Se requiere conciliación antes de difundir una nómina certificada.',
  },
  'ED-04': {
    invitados: 'Entre las organizaciones y entidades convocadas figuran DAR, Red Muqui, CARE Perú, AIDER, CIFOR-ICRAF y el Grupo de Diálogo, Minería y Desarrollo Sostenible.',
    asistentes: 'La relación nominal identifica representaciones de Red Muqui, CAAAP, A2G, CIFOR, DAR, Responde Sostenibilidad, MOCICC y Earth Innovation Institute.',
  },
  'ED-05': {
    invitados: 'Se convocó a profesionales de MINAM, OEFA, SENAMHI, SENACE y SERNANP.',
    asistentes: 'El registro de asistentes consigna representaciones de MINAM, OEFA y SENAMHI.',
  },
  'ED-06': {
    invitados: 'Se convocó a universidades, centros de investigación y colegios profesionales, entre ellos PUCP, Universidad Científica del Sur, GRADE y colegios profesionales.',
    asistentes: 'El registro identifica representaciones de UNMSM, Universidad Nacional Federico Villarreal, SPDA, FCDS Perú y Colegio de Biólogos del Perú.',
  },
  'ED-07': {
    invitados: 'Entre las entidades convocadas figuran PCM, SERVIR, INDECOPI, MIDAGRI, MINSA, Defensoría del Pueblo, Poder Judicial, Ministerio Público y CONCYTEC.',
    asistentes: 'La relación consigna representantes de MIDAGRI, Ministerio Público, SENAJU, DIGESA/MINSA, CONCYTEC, SERVIR, Ministerio del Interior, PNP, Poder Judicial, PCM y Defensoría del Pueblo, además de otras organizaciones.',
  },
};
