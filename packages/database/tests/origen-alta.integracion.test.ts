import { randomBytes } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { DIAS_PRUEBA, origenDeCampana, origenParaGuardar, vencimientoDePrueba } from '@wl/domain';

import * as db from '../src/index';
import { CON_BD, comoDuenio, negocioDePrueba } from './ayuda';

/**
 * El alta guarda en el club (`tenant.settings → alta`) de qué anuncio llegó el
 * dueño y por qué página entró, y la prueba nace con los días de `DIAS_PRUEBA`.
 * Reproduce lo que hace `crearClub` (apps/web/src/app/empezar/acciones.ts).
 */
describe.skipIf(!CON_BD)('origen del club y duración de la prueba al crearlo', () => {
  const creados: string[] = [];
  const datosDelAlta = () => ({
    correo: `origen-${randomBytes(4).toString('hex')}@ejemplo.mx`,
    whatsapp: `52228${Math.floor(1000000 + Math.random() * 8999999)}`,
  });

  afterAll(async () => {
    for (const id of creados) await db.borrarNegocio(id);
    await db.desconectar();
    await db.desconectarPlataforma();
  });

  it('un club que llega de un anuncio conserva etiquetas y entrada, y su prueba dura DIAS_PRUEBA', async () => {
    const campana = origenDeCampana(
      (k) =>
        ({
          utm_source: 'facebook',
          utm_medium: 'paid_social',
          utm_campaign: 'cafeterias-dic',
          utm_content: 'video-1',
          entrada: '/cafeterias',
        })[k],
    );
    const inicio = new Date();
    const club = await negocioDePrueba({
      slug: 'prueba-origen-anuncio',
      nombre: 'Cafetería con anuncio',
      prefijoCodigo: 'PO',
      ajustes: {
        plan: 'LITE',
        pruebaVence: vencimientoDePrueba(inicio),
        alta: {
          giro: 'cafeteria',
          ...datosDelAlta(),
          origen: 'cafeterias',
          ...origenParaGuardar(campana),
          legal: '',
        },
      },
      sucursales: [{ slug: 'principal', nombre: 'Principal', participa: true }],
    });
    creados.push(club.id);

    // Lo que queda en la base: dentro de `settings.alta`, sin datos personales.
    const [fila] = await comoDuenio<{ alta: Record<string, unknown> }>(
      "SELECT settings->'alta' AS alta FROM tenant WHERE id = $1",
      [club.id],
    );
    expect(fila?.alta).toMatchObject({
      origen: 'cafeterias',
      entrada: '/cafeterias',
      utm: {
        utm_source: 'facebook',
        utm_medium: 'paid_social',
        utm_campaign: 'cafeterias-dic',
        utm_content: 'video-1',
      },
    });

    // Y lo que lee la aplicación.
    const leido = (await db.negocioPorSlug('prueba-origen-anuncio'))!;
    expect(leido.ajustes.alta?.utm).toEqual({
      utm_source: 'facebook',
      utm_medium: 'paid_social',
      utm_campaign: 'cafeterias-dic',
      utm_content: 'video-1',
    });
    expect(leido.ajustes.alta?.entrada).toBe('/cafeterias');

    // La prueba de un club nuevo dura los días de la constante única.
    const dias = (Date.parse(leido.ajustes.pruebaVence!) - inicio.getTime()) / 86_400_000;
    expect(Math.round(dias)).toBe(DIAS_PRUEBA);
    expect(db.estadoComercialDe(leido)).toBe('PRUEBA');
  });

  it('un club sin anuncio guarda solo la entrada; uno anterior a la medición no inventa nada', async () => {
    const sinAnuncio = await negocioDePrueba({
      slug: 'prueba-origen-directo',
      nombre: 'Club directo',
      prefijoCodigo: 'PD',
      ajustes: {
        pruebaVence: vencimientoDePrueba(),
        alta: {
          giro: 'barberia',
          ...datosDelAlta(),
          origen: 'belleza',
          ...origenParaGuardar(origenDeCampana((k) => (k === 'entrada' ? '/belleza' : undefined))),
          legal: '',
        },
      },
      sucursales: [{ slug: 'principal', nombre: 'Principal', participa: true }],
    });
    creados.push(sinAnuncio.id);
    const a = (await db.negocioPorSlug('prueba-origen-directo'))!.ajustes.alta!;
    expect(a.utm).toBeUndefined();
    expect(a.entrada).toBe('/belleza');

    // Un alta guardada antes de esta medición (sin `utm` ni `entrada`) se lee igual que siempre.
    const antiguo = await negocioDePrueba({
      slug: 'prueba-origen-antiguo',
      nombre: 'Club anterior',
      prefijoCodigo: 'PA',
      ajustes: {
        pruebaVence: vencimientoDePrueba(),
        alta: { giro: 'barberia', ...datosDelAlta(), origen: 'belleza', legal: '' },
      },
      sucursales: [{ slug: 'principal', nombre: 'Principal', participa: true }],
    });
    creados.push(antiguo.id);
    const b = (await db.negocioPorSlug('prueba-origen-antiguo'))!.ajustes.alta!;
    expect(b.utm).toBeUndefined();
    expect(b.entrada).toBeUndefined();
    expect(b.origen).toBe('belleza');
  });

  it('lo guardado se vuelve a limpiar al leerlo: una fila manipulada no saca otra cosa que etiquetas', async () => {
    const club = await negocioDePrueba({
      slug: 'prueba-origen-sucio',
      nombre: 'Club sucio',
      prefijoCodigo: 'PS',
      ajustes: {
        pruebaVence: vencimientoDePrueba(),
        alta: { giro: 'barberia', ...datosDelAlta(), origen: 'belleza', legal: '' },
      },
      sucursales: [{ slug: 'principal', nombre: 'Principal', participa: true }],
    });
    creados.push(club.id);
    await comoDuenio(
      `UPDATE tenant SET settings = jsonb_set(settings, '{alta}', (settings->'alta') || $2::jsonb) WHERE id = $1`,
      [
        club.id,
        JSON.stringify({
          utm: { utm_source: '<b>x</b>', utm_medium: 'a@b.com', otra: 'no', utm_content: 7 },
          entrada: 'https://malo.example/',
        }),
      ],
    );
    const a = (await db.negocioPorSlug('prueba-origen-sucio'))!.ajustes.alta!;
    expect(a.utm).toEqual({ utm_source: 'bx/b' });
    expect(a.entrada).toBeUndefined();
  });
});
