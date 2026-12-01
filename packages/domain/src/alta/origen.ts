/**
 * Origen de un club: de qué anuncio llegó el dueño y por qué página entró.
 *
 * Las etiquetas `utm_source`, `utm_medium`, `utm_campaign` y `utm_content`
 * vienen en la dirección de los anuncios. Se conservan durante la visita (en
 * el navegador, ver `lib/origen-visita.ts`) y se guardan en el club al crearlo
 * (`settings.alta.utm` y `settings.alta.entrada`). Son etiquetas de campaña:
 * no llevan ni deben llevar datos de la persona.
 *
 * Todo lo que llega del navegador es dato no confiable: aquí se limpia antes
 * de guardarlo, en el cliente y otra vez en el servidor.
 */

export const CLAVES_UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;
export type ClaveUtm = (typeof CLAVES_UTM)[number];
export type EtiquetasUtm = Readonly<Partial<Record<ClaveUtm, string>>>;

export interface OrigenDeCampana {
  /** Solo las etiquetas que venían con valor. */
  readonly utm: EtiquetasUtm;
  /** Ruta de la primera página del sitio que vio en la visita: "/cafeterias". Vacío si no se sabe. */
  readonly entrada: string;
}

/** Largo máximo de una etiqueta guardada. */
export const MAX_UTM = 80;
const MAX_ENTRADA = 40;

/**
 * Una etiqueta lista para guardar, o null si no sirve: texto sin caracteres
 * raros (solo letras, números, espacio y `_ - . : + | / ( ) #`), sin espacios
 * de sobra y de hasta `MAX_UTM` caracteres. Un valor con «@» se descarta
 * entero: parece un correo, y aquí no se guardan datos de personas.
 */
export function limpiarUtm(valor: unknown): string | null {
  if (typeof valor !== 'string' || valor.includes('@')) return null;
  const limpio = valor
    .replace(/[^\p{L}\p{N} _.:+|/()#-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_UTM)
    .trim();
  return limpio === '' ? null : limpio;
}

/**
 * La ruta de entrada ("/cafeterias"), o "" si no es una ruta del sitio.
 * Sin dirección completa, sin parámetros y sin nada que no sea una ruta normal.
 */
export function limpiarEntrada(valor: unknown): string {
  if (typeof valor !== 'string') return '';
  const ruta = valor.trim().split(/[?#]/)[0]!.toLowerCase();
  if (ruta.length > MAX_ENTRADA) return '';
  if (ruta === '/') return '/';
  return /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(ruta) ? ruta : '';
}

/** Arma el origen con lo que dé `leer` para cada clave, ya limpio. */
export function origenDeCampana(leer: (clave: ClaveUtm | 'entrada') => unknown): OrigenDeCampana {
  const utm: Partial<Record<ClaveUtm, string>> = {};
  for (const clave of CLAVES_UTM) {
    const v = limpiarUtm(leer(clave));
    if (v) utm[clave] = v;
  }
  return { utm, entrada: limpiarEntrada(leer('entrada')) };
}

/**
 * El origen que dice una dirección: sus etiquetas `utm_*` y su ruta como
 * entrada. `consulta` es `location.search`; `ruta`, `location.pathname`.
 */
export function origenDeLaDireccion(
  consulta: string | URLSearchParams,
  ruta: string,
): OrigenDeCampana {
  const params = typeof consulta === 'string' ? new URLSearchParams(consulta) : consulta;
  return origenDeCampana((clave) => (clave === 'entrada' ? ruta : params.get(clave)));
}

/** ¿Trae alguna etiqueta de campaña? */
export function traeCampana(o: OrigenDeCampana): boolean {
  return CLAVES_UTM.some((k) => o.utm[k] !== undefined);
}

/**
 * Lo que se guarda en `settings.alta`: solo lo que hay, sin llaves vacías.
 * `utm` y `entrada` se omiten cuando no hay nada que guardar.
 */
export function origenParaGuardar(o: OrigenDeCampana): {
  utm?: EtiquetasUtm;
  entrada?: string;
} {
  return {
    ...(traeCampana(o) ? { utm: o.utm } : {}),
    ...(o.entrada ? { entrada: o.entrada } : {}),
  };
}

/** «fuente / medio / campaña / contenido» para verlo de un vistazo; vacío si no hay campaña. */
export function resumenDeCampana(utm: EtiquetasUtm | undefined): string {
  if (!utm) return '';
  return CLAVES_UTM.map((k) => utm[k])
    .filter((v): v is string => Boolean(v))
    .join(' / ');
}
