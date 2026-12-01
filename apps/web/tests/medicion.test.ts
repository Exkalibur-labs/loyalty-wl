import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * El pixel de Meta se enciende solo con `NEXT_PUBLIC_META_PIXEL_ID`, que se lee
 * al cargar el módulo; por eso cada caso vuelve a importarlo.
 */
async function cargar(id: string | undefined) {
  vi.resetModules();
  if (id === undefined) vi.stubEnv('NEXT_PUBLIC_META_PIXEL_ID', '');
  else vi.stubEnv('NEXT_PUBLIC_META_PIXEL_ID', id);
  return import('../src/lib/medicion');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('medición con el pixel de Meta', () => {
  it('está apagada sin ID', async () => {
    const m = await cargar(undefined);
    expect(m.PIXEL_META).toBeNull();
    expect(m.MEDICION_ACTIVA).toBe(false);
    expect(m.cargarPixel()).toBe(false);
  });

  it('se enciende con el ID y conserva solo los dígitos', async () => {
    const m = await cargar(' 1440053817786058\n');
    expect(m.PIXEL_META).toBe('1440053817786058');
    expect(m.MEDICION_ACTIVA).toBe(true);
  });

  it('un ID sin dígitos la deja apagada', async () => {
    const m = await cargar('abc');
    expect(m.MEDICION_ACTIVA).toBe(false);
  });

  it('apagada, medir() no hace nada ni toca el navegador', async () => {
    const m = await cargar(undefined);
    expect(() => m.medir('PageView')).not.toThrow();
  });
});

/**
 * GA4 se enciende solo con `NEXT_PUBLIC_GA_MEASUREMENT_ID`, que también se lee
 * al cargar el módulo.
 */
async function cargarGoogle(id: string | undefined, pixel = '') {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', id ?? '');
  vi.stubEnv('NEXT_PUBLIC_META_PIXEL_ID', pixel);
  return import('../src/lib/medicion');
}

/** Un navegador mínimo: lo que usa el código base de gtag.js. */
function navegadorFalso() {
  const scripts: { src?: string; async?: boolean }[] = [];
  const ventana: Record<string, unknown> = {};
  vi.stubGlobal('window', ventana);
  vi.stubGlobal('document', {
    createElement: () => ({}),
    head: { appendChild: (s: { src?: string }) => scripts.push(s) },
  });
  const capa = () =>
    ((ventana.dataLayer as unknown[]) ?? []).map((a) => Array.from(a as ArrayLike<unknown>));
  return { scripts, ventana, capa };
}

describe('medición con Google Analytics 4', () => {
  it('está apagada sin ID y no toca el navegador', async () => {
    const m = await cargarGoogle(undefined);
    expect(m.GA_ID).toBeNull();
    expect(m.MEDICION_GOOGLE).toBe(false);
    expect(m.MEDICION_ACTIVA).toBe(false);
    expect(m.cargarGoogle()).toBe(false);
    expect(() => m.medir('Lead')).not.toThrow();
  });

  it('se enciende con un ID de medición válido y lo normaliza', async () => {
    const m = await cargarGoogle(' g-ab12cd34ef ');
    expect(m.GA_ID).toBe('G-AB12CD34EF');
    expect(m.MEDICION_GOOGLE).toBe(true);
    expect(m.MEDICION_ACTIVA).toBe(true);
  });

  it('un valor que no es un ID de medición la deja apagada (p. ej. un ID de Universal Analytics)', async () => {
    for (const malo of ['UA-123456-1', 'abc', 'G-', '123456']) {
      const m = await cargarGoogle(malo);
      expect(m.MEDICION_GOOGLE, malo).toBe(false);
    }
  });

  it('carga gtag una sola vez, sin página automática, y manda el embudo con nombres de GA4', async () => {
    const m = await cargarGoogle('G-AB12CD34EF');
    const { scripts, capa } = navegadorFalso();
    m.medir('PageView');
    m.medir('AsistentePaso2', { origen: 'cafeterias' });
    m.medir('Lead', { content_name: 'cafeterias' });
    m.medir('CompleteRegistration', {
      content_name: 'cafeterias',
      currency: 'MXN',
      value: 0,
      predicted_ltv: 2699,
    });

    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe('https://www.googletagmanager.com/gtag/js?id=G-AB12CD34EF');
    const eventos = capa();
    expect(eventos[1]).toEqual(['config', 'G-AB12CD34EF', { send_page_view: false }]);
    expect(eventos.slice(2)).toEqual([
      ['event', 'page_view', {}],
      ['event', 'asistente_paso_2', { content_name: 'cafeterias' }],
      ['event', 'generate_lead', { content_name: 'cafeterias' }],
      ['event', 'sign_up', { content_name: 'cafeterias', method: 'asistente' }],
    ]);
  });

  it('los eventos sin par en GA4 no se mandan (la visita la cuenta page_view, el alta sign_up)', async () => {
    const m = await cargarGoogle('G-AB12CD34EF');
    const { capa } = navegadorFalso();
    m.medir('ViewContent', { content_name: 'belleza' });
    m.medir('StartTrial', { currency: 'MXN' });
    expect(capa()).toEqual([]);
  });

  it('con Meta y Google encendidas, cada una recibe lo suyo', async () => {
    const m = await cargarGoogle('G-AB12CD34EF', '1440053817786058');
    const { ventana, capa } = navegadorFalso();
    m.medir('Lead', { content_name: 'belleza' }, 'alta-1');
    const fbq = ventana.fbq as { queue: unknown[][] };
    expect(fbq.queue.map((a) => a.slice(0, 3))).toContainEqual([
      'track',
      'Lead',
      { content_name: 'belleza' },
    ]);
    expect(capa().some((e) => e[1] === 'generate_lead')).toBe(true);
  });
});
