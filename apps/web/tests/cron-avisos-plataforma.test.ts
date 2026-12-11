import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const tomar = vi.hoisted(() => vi.fn(async (): Promise<string[]> => []));
vi.mock('@wl/database', () => ({
  anotarPlataforma: vi.fn(),
  leerAvisoPlataforma: vi.fn(),
  tomarAvisosQueTocan: tomar,
}));
vi.mock('../src/lib/avisos-plataforma', () => ({ despacharAviso: vi.fn() }));

import { GET } from '../src/app/api/cron/avisos-plataforma/route';

const pedir = () =>
  GET(
    new Request('http://x/api/cron/avisos-plataforma', {
      headers: { authorization: 'Bearer s3creto' },
    }),
  );

const ENV = ['CRON_SECRET', 'CRON_AVISOS_DISABLED'] as const;
const respaldo: Record<string, string | undefined> = {};

beforeEach(() => {
  tomar.mockClear();
  for (const k of ENV) respaldo[k] = process.env[k];
  process.env.CRON_SECRET = 's3creto';
  delete process.env.CRON_AVISOS_DISABLED;
});
afterEach(() => {
  for (const k of ENV) {
    if (respaldo[k] === undefined) delete process.env[k];
    else process.env[k] = respaldo[k];
  }
});

describe('cron avisos-plataforma (FinOps Neon)', () => {
  it('vercel.json lo programa 3 veces al día, no cada 15 minutos', () => {
    const cfg = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
      crons: { path: string; schedule: string }[];
    };
    const cron = cfg.crons.find((c) => c.path === '/api/cron/avisos-plataforma');
    expect(cron?.schedule).toBe('0 14,18,22 * * *');
  });

  it('sin autorización responde 401 sin tocar la base', async () => {
    const r = await GET(new Request('http://x'));
    expect(r.status).toBe(401);
    expect(tomar).not.toHaveBeenCalled();
  });

  it('sin avisos pendientes sale rápido', async () => {
    const r = await pedir();
    expect(await r.json()).toEqual({ ok: true, avisos: 0, resultado: {} });
    expect(tomar).toHaveBeenCalledTimes(1);
  });

  it('CRON_AVISOS_DISABLED=true no consulta la base', async () => {
    process.env.CRON_AVISOS_DISABLED = 'true';
    const r = await pedir();
    expect(await r.json()).toMatchObject({ ok: true, avisos: 0, omitido: true });
    expect(tomar).not.toHaveBeenCalled();
  });
});
