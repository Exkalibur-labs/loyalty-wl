import { describe, expect, it, vi } from 'vitest';

// `lib/sitio` importa el negocio de la petición, que toca la base; aquí solo
// se prueban las funciones puras de metadatos.
vi.mock('@/lib/negocio', () => ({ negocioDeLaPeticion: async () => null }));
vi.mock('next/navigation', () => ({ notFound: () => undefined }));

import { VERIFICACION_GOOGLE, conVerificacionGoogle, metadatosDelSitio } from '../src/lib/sitio';

describe('verificación de Google Search Console', () => {
  it('el inicio la lleva con el código acordado', () => {
    const m = conVerificacionGoogle(metadatosDelSitio('Inicio', 'Descripción'));
    expect(m.verification?.google).toBe('caYIW_l3rTnGJD_rPEs2p5k8j_k9H7lRYTJc312I54g');
    expect(VERIFICACION_GOOGLE).toBe(m.verification?.google);
  });

  it('las demás páginas del sitio no la llevan', () => {
    expect(metadatosDelSitio('Planes', 'Descripción').verification).toBeUndefined();
  });

  it('no pisa otras verificaciones que ya existan', () => {
    const m = conVerificacionGoogle({ verification: { yandex: 'abc' } });
    expect(m.verification).toMatchObject({ yandex: 'abc', google: VERIFICACION_GOOGLE });
  });
});
