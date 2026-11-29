/**
 * Marca de club-lealtad («Tarjeta negra», paleta lila, lima y violeta de nov
 * 2026): isotipo y logotipo para el sitio, el panel del dueño y la plataforma.
 * Los archivos y las reglas de uso están en `marca/` (raíz del repo). El
 * logotipo necesita la fuente DM Sans (`@fontsource-variable/dm-sans`)
 * cargada en la pantalla que lo use.
 *
 * El ícono de cada club (tarjeta y panel en el celular) lleva la marca del
 * negocio, no esta.
 */

export const COLORES_CLUB = {
  /** Gris carbón: texto y la tarjeta del isotipo. Solo para detalles. */
  tinta: '#26252B',
  lima: '#DEEF5D',
  violeta: '#6C63F0',
  lila: '#E3C2F3',
  claro: '#FBFBFA',
} as const;

/**
 * Isotipo, versión reducida para tamaños chicos: tarjeta gris carbón con filo
 * lima, tres sellos y el premio en lila, con otra tarjeta violeta detrás.
 * `oscuro` pone en lila la tarjeta de atrás, para fondos violeta.
 */
export function IsotipoClub({
  tam = 36,
  oscuro = false,
  className = 'iso',
}: {
  tam?: number;
  oscuro?: boolean;
  className?: string;
}) {
  const { lima, violeta, lila, tinta } = COLORES_CLUB;
  return (
    <svg className={className} width={tam} height={tam} viewBox="0 0 100 100" aria-hidden="true">
      <rect
        x="20"
        y="18"
        width="64"
        height="44"
        rx="10"
        fill={oscuro ? lila : violeta}
        transform="rotate(10 52 40)"
      />
      <g transform="rotate(-7 49 56)">
        <rect
          x="12.9"
          y="30.9"
          width="72.2"
          height="50.2"
          rx="10.2"
          fill={tinta}
          stroke={lima}
          strokeWidth="1.8"
        />
        <rect x="29" y="36" width="17" height="17" rx="4.5" fill={lima} />
        <rect x="52" y="36" width="17" height="17" rx="4.5" fill={lima} />
        <rect x="29" y="59" width="17" height="17" rx="4.5" fill={lima} />
        <rect className="pr" x="52" y="59" width="17" height="17" rx="4.5" fill={lila} />
      </g>
    </svg>
  );
}

/**
 * Logotipo completo: isotipo + «club▪lealtad». Con estilos propios para usarse
 * fuera del sitio (panel, plataforma). `sobre` es el fondo donde va.
 */
export function LogotipoClub({
  tam = 20,
  sobre = 'claro',
}: {
  /** Tamaño de la letra, en px. */
  tam?: number;
  sobre?: 'claro' | 'oscuro';
}) {
  const { tinta, violeta, lima } = COLORES_CLUB;
  return (
    <span
      role="img"
      aria-label="club-lealtad"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(tam * 0.38),
        fontFamily: "'DM Sans Variable', 'DM Sans', ui-sans-serif, system-ui, sans-serif",
        fontWeight: 700,
        fontSize: tam,
        letterSpacing: '-0.02em',
        lineHeight: 1,
        color: sobre === 'claro' ? tinta : '#FFFFFF',
        whiteSpace: 'nowrap',
      }}
    >
      <IsotipoClub tam={Math.round(tam * 1.5)} oscuro={sobre === 'oscuro'} />
      <span aria-hidden="true">
        club
        <span
          style={{
            display: 'inline-block',
            width: '.2em',
            height: '.2em',
            borderRadius: '.05em',
            background: sobre === 'claro' ? violeta : lima,
            margin: '0 .07em',
            verticalAlign: '.14em',
          }}
        />
        lealtad
      </span>
    </span>
  );
}
