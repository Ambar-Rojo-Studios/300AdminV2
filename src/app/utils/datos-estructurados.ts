import { idEstablecimiento } from '../models/establecimiento.model';

const DIAS = [
  ['Monday', 'fldLunes'], ['Tuesday', 'fldMartes'], ['Wednesday', 'fldMiercoles'], ['Thursday', 'fldJueves'],
  ['Friday', 'fldViernes'], ['Saturday', 'fldSabado'], ['Sunday', 'fldDomingo'],
] as const;

export function datosEstructurados(est: idEstablecimiento, imagenes: string[]): Record<string, unknown> {
  const lat = parseFloat(est.fldCoordLatitud);
  const lng = parseFloat(est.fldCoordLongitud);
  const dias = DIAS.filter(([, campo]) => est[campo]).map(([dia]) => dia);
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: est.fldNombre,
    description: est.fldDescripcion || undefined,
    image: imagenes.length ? imagenes : undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: est.fldDireccion,
      addressLocality: est.fldCiudad,
      addressRegion: est.fldEstado,
      addressCountry: 'MX',
    },
    geo: Number.isFinite(lat) && Number.isFinite(lng)
      ? { '@type': 'GeoCoordinates', latitude: lat, longitude: lng }
      : undefined,
    openingHoursSpecification: dias.length && est.fldHorarioApertura && est.fldHorarioCierre
      ? {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: dias,
          opens: String(est.fldHorarioApertura).slice(0, 5),
          closes: String(est.fldHorarioCierre).slice(0, 5),
        }
      : undefined,
  };
}
