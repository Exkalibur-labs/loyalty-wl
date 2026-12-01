import {
  origenDeCampana,
  origenDeLaDireccion,
  traeCampana,
  type OrigenDeCampana,
} from '@wl/domain';

/**
 * Origen de la visita al sitio (solo en el navegador).
 *
 * Los anuncios llevan `utm_source`, `utm_medium`, `utm_campaign` y `utm_content`
 * en la dirección. Quien llega a `/cafeterias?utm_…` puede pasar por otras
 * páginas antes de crear su club, así que las etiquetas y la página de entrada
 * se guardan en `sessionStorage` (solo esta pestaña, se borran al cerrarla; no
 * son cookies). El asistente las manda con el alta y el servidor las guarda en
 * el club (`settings.alta`). Nunca hay datos de la persona: solo etiquetas.
 *
 * Reglas:
 * - La dirección actual con etiquetas manda: es un anuncio nuevo.
 * - Sin etiquetas en la dirección, sigue lo guardado en esta visita.
 * - Si no hay nada guardado, se guarda solo la página de entrada.
 */
const CLAVE = 'wl-origen';

const VACIO: OrigenDeCampana = { utm: {}, entrada: '' };

function guardado(): OrigenDeCampana | null {
  try {
    const crudo = sessionStorage.getItem(CLAVE);
    if (!crudo) return null;
    const dato = JSON.parse(crudo) as { utm?: Record<string, unknown>; entrada?: unknown } | null;
    if (!dato || typeof dato !== 'object') return null;
    // Lo guardado se limpia como todo lo que viene del navegador.
    return origenDeCampana((k) => (k === 'entrada' ? dato.entrada : dato.utm?.[k]));
  } catch {
    return null;
  }
}

/**
 * Registra el origen de esta página en la visita y lo devuelve. Se llama al
 * abrir cualquier página del sitio y al enviar el asistente; es idempotente.
 */
export function origenDeLaVisita(): OrigenDeCampana {
  if (typeof window === 'undefined') return VACIO;
  const deLaDireccion = origenDeLaDireccion(window.location.search, window.location.pathname);
  const previo = guardado();
  const actual = traeCampana(deLaDireccion) ? deLaDireccion : (previo ?? deLaDireccion);
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(actual));
  } catch {
    // Sin almacenamiento (navegación privada estricta): vale lo de esta página.
  }
  return actual;
}
