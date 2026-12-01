/**
 * Medición de la campaña: pixel de Meta y Google Analytics 4 (GA4), con las
 * mismas reglas.
 *
 * - Cada una está apagada mientras no exista su variable pública
 *   (`NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`). Se leen al
 *   construir: cambiarlas pide volver a publicar.
 * - Solo corren en las páginas del sitio club-lealtad.com (`Marco` y las
 *   pantallas del alta), nunca en las tarjetas ni en los paneles de los
 *   clubes: esos datos son de cada negocio y de sus clientes.
 * - Un solo `medir()` para todo el embudo; cada proveedor recibe lo suyo.
 *
 * Al encenderlas, el aviso de privacidad muestra los apartados de medición de
 * cada una (ver `app/privacidad/page.tsx`) y cambia `VERSION_LEGAL`.
 */

export const PIXEL_META: string | null =
  (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '').replace(/\D/g, '') || null;

/** ID de medición de GA4 («G-» y letras o números); cualquier otra cosa la deja apagada. */
export const GA_ID: string | null = (() => {
  const v = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '').trim().toUpperCase();
  return /^G-[A-Z0-9]{4,20}$/.test(v) ? v : null;
})();

export const MEDICION_META = PIXEL_META !== null;
export const MEDICION_GOOGLE = GA_ID !== null;
/** Alguna medición de terceros está encendida (cambia el aviso de privacidad). */
export const MEDICION_ACTIVA = MEDICION_META || MEDICION_GOOGLE;

/** Eventos estándar de Meta; cualquier otro va como evento propio. */
const ESTANDAR = new Set([
  'PageView',
  'ViewContent',
  'Lead',
  'Contact',
  'CompleteRegistration',
  'StartTrial',
]);

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Carga el pixel una sola vez (código base de Meta, sin `eval`). */
export function cargarPixel(): boolean {
  if (!PIXEL_META || typeof window === 'undefined') return false;
  if (window.fbq) return true;
  const fbq: Fbq = (...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue!.push(args);
  };
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  window.fbq = fbq;
  window._fbq ??= fbq;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  fbq('init', PIXEL_META);
  return true;
}

/**
 * Eventos del embudo en GA4. Los nombres de Meta (que usa todo el sitio) se
 * traducen aquí; los que no tienen par (`ViewContent`, `StartTrial`) no se
 * mandan: la visita ya la cuenta `page_view` y el alta, `sign_up`.
 */
const EVENTO_GOOGLE: Readonly<Record<string, string>> = {
  PageView: 'page_view',
  Lead: 'generate_lead',
  CompleteRegistration: 'sign_up',
  AsistentePaso2: 'asistente_paso_2',
  AsistentePaso3: 'asistente_paso_3',
};

/** Carga GA4 una sola vez (código base de Google, sin `eval`). Sin envío automático de páginas. */
export function cargarGoogle(): boolean {
  if (!GA_ID || typeof window === 'undefined') return false;
  if (window.gtag) return true;
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js espera objetos `arguments` en la capa de datos, no arreglos.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false });
  return true;
}

function medirGoogle(evento: string, datos: Record<string, unknown>): void {
  const nombre = EVENTO_GOOGLE[evento];
  if (!nombre || !cargarGoogle()) return;
  const params: Record<string, unknown> = {};
  if (typeof datos.content_name === 'string') params.content_name = datos.content_name;
  else if (typeof datos.origen === 'string') params.content_name = datos.origen;
  if (nombre === 'sign_up') params.method = 'asistente';
  window.gtag!('event', nombre, params);
}

function medirMeta(evento: string, datos: Record<string, unknown>, id?: string): void {
  if (!cargarPixel()) return;
  window.fbq!(
    ESTANDAR.has(evento) ? 'track' : 'trackCustom',
    evento,
    datos,
    id ? { eventID: id } : {},
  );
}

/**
 * Registra un evento del embudo en las mediciones encendidas. `id` evita
 * contarlo dos veces si la página se recarga (Meta deduplica por `eventID`;
 * GA4 no, por eso `MedirAlCargar` con `unaVez` solo lo manda la primera vez
 * en la pestaña).
 */
export function medir(evento: string, datos: Record<string, unknown> = {}, id?: string): void {
  medirMeta(evento, datos, id);
  medirGoogle(evento, datos);
}
