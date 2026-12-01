/**
 * WhatsApp de contacto de club-lealtad (Exkalibur). ÚNICA fuente: la variable
 * de entorno `WL_CONTACTO_WHATSAPP` (formato wa.me: país y número, sin signos;
 * hoy `522283620264`). No hay número escrito en el código: si cambia el
 * contacto, se cambia la variable en Vercel y se vuelve a publicar.
 *
 * Lo usan todos los botones de contacto del sitio y del panel de cada club.
 * No confundir con el WhatsApp de cada negocio o cliente (`alta.whatsapp`,
 * `contacto.whatsapp`), que viene de sus propios datos.
 */

/** Solo dígitos, entre 10 y 15 (lo que acepta wa.me). Null si falta o no sirve. */
export function numeroWhatsAppServicio(
  valor: string | undefined = process.env.WL_CONTACTO_WHATSAPP,
): string | null {
  const digitos = (valor ?? '').replace(/\D/g, '');
  return digitos.length >= 10 && digitos.length <= 15 ? digitos : null;
}

let avisado = false;

/**
 * Enlace wa.me al WhatsApp del servicio con el texto ya escrito. Si la variable
 * falta (por ejemplo, en una vista previa de Vercel que no la tiene) el enlace
 * queda en «#» y se avisa en el log: es preferible un botón que no abre nada a
 * mandar mensajes a un número equivocado.
 */
export function enlaceWhatsAppServicio(texto: string): string {
  const numero = numeroWhatsAppServicio();
  if (!numero) {
    if (!avisado) {
      avisado = true;
      console.error(
        '[contacto] Falta WL_CONTACTO_WHATSAPP: los botones de WhatsApp no abren nada.',
      );
    }
    return '#';
  }
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
