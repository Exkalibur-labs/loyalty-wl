import { afterEach, describe, expect, it, vi } from 'vitest';
import { enlaceWhatsAppServicio, numeroWhatsAppServicio } from '../src/lib/contacto';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('WhatsApp del servicio (única fuente: WL_CONTACTO_WHATSAPP)', () => {
  it('el enlace sale de la variable y lleva el mensaje codificado', () => {
    vi.stubEnv('WL_CONTACTO_WHATSAPP', '522283620264');
    expect(enlaceWhatsAppServicio('Hola, quiero más info')).toBe(
      'https://wa.me/522283620264?text=Hola%2C%20quiero%20m%C3%A1s%20info',
    );
  });

  it('limpia espacios y signos de la variable', () => {
    vi.stubEnv('WL_CONTACTO_WHATSAPP', ' +52 228 362 0264 ');
    expect(numeroWhatsAppServicio()).toBe('522283620264');
  });

  it('no usa ningún número escrito en el código: sin variable, el enlace queda en «#»', () => {
    vi.stubEnv('WL_CONTACTO_WHATSAPP', '');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(numeroWhatsAppServicio()).toBeNull();
    expect(enlaceWhatsAppServicio('Hola')).toBe('#');
    expect(log).toHaveBeenCalled();
  });

  it('rechaza valores que no parecen un número de WhatsApp', () => {
    expect(numeroWhatsAppServicio('123')).toBeNull();
    expect(numeroWhatsAppServicio('1'.repeat(16))).toBeNull();
    expect(numeroWhatsAppServicio('522283620264')).toBe('522283620264');
  });

  it('el número anterior ya no aparece en el código fuente', async () => {
    const { readFileSync } = await import('node:fs');
    const fuente = readFileSync(new URL('../src/lib/contacto.ts', import.meta.url), 'utf8');
    expect(fuente).not.toContain('2222551373');
  });
});
