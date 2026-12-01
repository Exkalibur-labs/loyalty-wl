import { describe, expect, it } from 'vitest';

import {
  CLAVES_UTM,
  MAX_UTM,
  limpiarEntrada,
  limpiarUtm,
  origenDeCampana,
  origenDeLaDireccion,
  origenParaGuardar,
  resumenDeCampana,
  traeCampana,
} from '../src/alta/origen';

describe('etiquetas de campaña (utm)', () => {
  it('se guardan las cuatro etiquetas y la entrada de una dirección de anuncio', () => {
    const o = origenDeLaDireccion(
      '?utm_source=facebook&utm_medium=paid_social&utm_campaign=cafeterias-dic&utm_content=video-1&fbclid=XYZ',
      '/cafeterias',
    );
    expect(o).toEqual({
      utm: {
        utm_source: 'facebook',
        utm_medium: 'paid_social',
        utm_campaign: 'cafeterias-dic',
        utm_content: 'video-1',
      },
      entrada: '/cafeterias',
    });
    // Solo las cuatro etiquetas acordadas: ningún otro parámetro (fbclid, gclid…) pasa.
    expect(Object.keys(o.utm)).toEqual([...CLAVES_UTM]);
  });

  it('una visita sin anuncio guarda solo la entrada', () => {
    const o = origenDeLaDireccion('', '/belleza');
    expect(o).toEqual({ utm: {}, entrada: '/belleza' });
    expect(traeCampana(o)).toBe(false);
    expect(origenParaGuardar(o)).toEqual({ entrada: '/belleza' });
  });

  it('sin etiquetas ni entrada no queda nada que guardar', () => {
    expect(origenParaGuardar({ utm: {}, entrada: '' })).toEqual({});
  });

  it('conserva letras con acento y espacios, que Meta pone en los nombres de campaña', () => {
    expect(limpiarUtm('Campaña Cafeterías  Puebla')).toBe('Campaña Cafeterías Puebla');
    expect(limpiarUtm('cpc|video (v2)')).toBe('cpc|video (v2)');
  });

  it('quita lo que no es una etiqueta: marcas HTML, comillas, ampersands', () => {
    expect(limpiarUtm('<script>alert(1)</script>')).toBe('scriptalert(1)/script');
    expect(limpiarUtm('a"b\'c&d=e;f,g')).toBe('abcdefg');
  });

  it('descarta el valor entero si parece un correo: aquí no se guardan datos personales', () => {
    expect(limpiarUtm('juan@correo.com')).toBeNull();
    expect(limpiarUtm('campana-juan@x')).toBeNull();
  });

  it('corta a MAX_UTM y descarta vacíos y tipos que no son texto', () => {
    expect(limpiarUtm('a'.repeat(500))).toHaveLength(MAX_UTM);
    expect(limpiarUtm('   ')).toBeNull();
    expect(limpiarUtm('')).toBeNull();
    expect(limpiarUtm(null)).toBeNull();
    expect(limpiarUtm(42)).toBeNull();
    expect(limpiarUtm({ a: 1 })).toBeNull();
  });

  it('un servidor que recibe valores manipulados solo guarda etiquetas limpias', () => {
    const o = origenDeCampana(
      (k) =>
        ({
          utm_source: 'face<b>book',
          utm_medium: 'x@y.com',
          utm_campaign: ' '.repeat(10),
          utm_content: 'ok',
          entrada: 'https://malo.example/cafeterias?x=1',
        })[k],
    );
    expect(o).toEqual({ utm: { utm_source: 'facebbook', utm_content: 'ok' }, entrada: '' });
  });

  it('el resumen junta las etiquetas en orden y queda vacío sin campaña', () => {
    expect(
      resumenDeCampana({ utm_source: 'facebook', utm_medium: 'cpc', utm_content: 'video-1' }),
    ).toBe('facebook / cpc / video-1');
    expect(resumenDeCampana({})).toBe('');
    expect(resumenDeCampana(undefined)).toBe('');
  });
});

describe('página de entrada', () => {
  it('acepta rutas del sitio, en minúsculas y sin parámetros', () => {
    expect(limpiarEntrada('/cafeterias')).toBe('/cafeterias');
    expect(limpiarEntrada('/Belleza?utm_source=x#arriba')).toBe('/belleza');
    expect(limpiarEntrada('/')).toBe('/');
    expect(limpiarEntrada('/empezar/listo')).toBe('/empezar/listo');
  });

  it('rechaza direcciones completas, rutas raras y textos largos', () => {
    expect(limpiarEntrada('https://malo.example/')).toBe('');
    expect(limpiarEntrada('//malo.example')).toBe('');
    expect(limpiarEntrada('/a b')).toBe('');
    expect(limpiarEntrada('/<script>')).toBe('');
    expect(limpiarEntrada(`/${'a'.repeat(60)}`)).toBe('');
    expect(limpiarEntrada('')).toBe('');
    expect(limpiarEntrada(undefined)).toBe('');
  });
});
