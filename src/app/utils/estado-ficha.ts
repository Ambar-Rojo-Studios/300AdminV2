interface DatosFicha {
  imagenesPerfil?: string[] | null;
  fldImgRefs?: string | null;
  imagenesMenu?: string[] | null;
  fldMenu?: string | null;
  fldCoordLatitud?: string | null;
  fldCoordLongitud?: string | null;
  fldDescripcion?: string | null;
  fldHorarioApertura?: string | null;
  fldHorarioCierre?: string | null;
}

export function pendientesFicha(ficha: DatosFicha): string[] {
  const pendientes: string[] = [];
  if (!ficha.imagenesPerfil?.length && !ficha.fldImgRefs) pendientes.push('Fotos');
  if (!ficha.imagenesMenu?.length && !ficha.fldMenu) pendientes.push('Menú');
  const lat = Number(ficha.fldCoordLatitud), lng = Number(ficha.fldCoordLongitud);
  if (!ficha.fldCoordLatitud?.trim() || !ficha.fldCoordLongitud?.trim() || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) pendientes.push('Ubicación');
  if (!ficha.fldDescripcion?.trim()) pendientes.push('Descripción');
  if (!ficha.fldHorarioApertura || !ficha.fldHorarioCierre) pendientes.push('Horario');
  return pendientes;
}

const CAMPOS_PROMO_DIA = [
  'fldPromoLunes', 'fldPromoMartes', 'fldPromoMiercoles', 'fldPromoJueves',
  'fldPromoViernes', 'fldPromoSabado', 'fldPromoDomingo',
] as const;

type DatosFichaBotanero = DatosFicha & Partial<Record<(typeof CAMPOS_PROMO_DIA)[number], string | null>>;

/** Criterio único del portal botanero: el panel y el detalle deben decir lo mismo. */
export function pendientesFichaBotanero(ficha: DatosFichaBotanero): string[] {
  const sinPromos = CAMPOS_PROMO_DIA.every(campo => !ficha[campo]?.trim());
  return [...pendientesFicha(ficha), ...(sinPromos ? ['Promociones'] : [])];
}
