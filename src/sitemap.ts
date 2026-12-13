import { environment } from './environments/environments';
import { rutaLugar, slug } from './app/utils/slug';

const UNA_HORA = 3_600_000;
let cache: { xml: string; vence: number } | null = null;

export function robots(): string {
  return ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /mi-lugar', 'Disallow: /login', 'Disallow: /registro',
    `Sitemap: ${environment.siteUrl}/sitemap.xml`, ''].join('\n');
}

async function pedir<T>(ruta: string): Promise<T> {
  const res = await fetch(`${environment.apiBaseUrl}/api/establecimientosPublic/${ruta}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${ruta}: ${res.status}`);
  return ((await res.json()) as { cuerpoDeRespuesta: T }).cuerpoDeRespuesta;
}

/** Se arma desde la base: cada lugar, categoría o menú nuevo aparece solo. */
export async function sitemap(): Promise<string> {
  if (cache && cache.vence > Date.now()) return cache.xml;
  // ponytail: un solo archivo y 1000 lugares; índice de sitemaps si se pasa de 50 000 URLs.
  const [lugares, tipos, conMenu] = await Promise.all([
    pedir<Array<{ idEstablecimiento: number; fldNombre: string; fkIdTipoEstablecimiento: number }>>('list?fldPageNumber=1&fldPageSize=1000'),
    pedir<Array<{ id: number; nombre: string }>>('tipos'),
    pedir<number[]>('con-menu'),
  ]);
  const usados = new Set(lugares.map((l) => Number(l.fkIdTipoEstablecimiento)));
  const rutas = [
    '/',
    '/mapa',
    ...tipos.filter((t) => usados.has(t.id)).map((t) => `/lugares/${slug(t.nombre)}`),
    ...lugares.map(rutaLugar),
    ...conMenu.map((id) => `/menu/${id}`),
  ];
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + rutas.map((ruta) => `<url><loc>${environment.siteUrl}${ruta}</loc></url>`).join('\n')
    + '\n</urlset>\n';
  cache = { xml, vence: Date.now() + UNA_HORA };
  return xml;
}
