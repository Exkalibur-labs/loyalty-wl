'use client';

import { useEffect } from 'react';

import { origenDeLaVisita } from '@/lib/origen-visita';

/**
 * Guarda de dónde llegó la visita (etiquetas del anuncio y página de entrada)
 * para cuando cree su club. Va en las páginas del sitio, nunca en tarjetas ni
 * paneles de clubes. No mide nada ni depende de Meta o Google: funciona aunque
 * la medición esté apagada.
 */
export function RegistrarOrigen() {
  useEffect(() => {
    origenDeLaVisita();
  }, []);
  return null;
}
