import Image from 'next/image';
import Link from 'next/link';

import { qrSvg } from '@/lib/lealtad/qr';
import { precios, textoPrecio } from '@/lib/precios';

import { ArcadeDemo } from './ArcadeDemo';
import { IconoSitio, iconoPara, type NombreIconoSitio } from './Iconos';
import { Cierre, Marco } from './Marco';

/**
 * Inicio de club-lealtad.com (rediseño de nov 2026, «Lila, lima y violeta»).
 *
 * Le habla al dueño de un negocio pequeño o mediano. Va de lo más importante a
 * lo menos: la tarjeta en la Wallet del cliente, cómo se sella, lo que trae el
 * club (sellos, juegos y novedades), los juegos para probar, y al final giros,
 * planes y preguntas. Poco texto: el detalle de cada tarjeta aparece al pasar
 * el cursor o al tocarla.
 */

/** A dónde lleva el QR de las tarjetas de muestra. */
const URL_QR = 'https://club-lealtad.com/empezar';

const INK = '#26252B';
const VIOLETA = '#6C63F0';
const LIMA = '#DEEF5D';

interface MarcaPase {
  readonly nombre: string;
  readonly fondo: string;
  readonly sobreFondo: string;
  readonly acento: string;
  readonly sellos: number;
  readonly premio: string;
}

/** Dos negocios de muestra, con colores que acompañan a los del sitio. */
const PASES: readonly [MarcaPase, MarcaPase] = [
  {
    nombre: 'Tu Cafetería',
    fondo: VIOLETA,
    sobreFondo: '#FFFFFF',
    acento: LIMA,
    sellos: 6,
    premio: 'Te faltan 4 sellos para tu café gratis.',
  },
  {
    nombre: 'Tu Barbería',
    fondo: LIMA,
    sobreFondo: INK,
    acento: VIOLETA,
    sellos: 8,
    premio: 'Te faltan 2 sellos para tu corte gratis.',
  },
];

const POSICIONES = 10;

/**
 * Un sello del pase, con el mismo dibujo que `lib/wallet/imagenes.tsx`: lleno
 * con palomita, vacío con aro tenue y estrella en la posición del premio.
 */
function Sello({ n, m }: { n: number; m: MarcaPase }) {
  const llena = n <= m.sellos;
  const premio = n === POSICIONES;
  return (
    <span
      className="pase-s"
      style={{
        background: llena ? m.acento : 'transparent',
        borderColor: llena ? 'transparent' : premio ? m.acento : m.sobreFondo,
        opacity: llena || premio ? 1 : 0.38,
      }}
    >
      {premio ? (
        <svg viewBox="0 0 24 24">
          <path
            d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"
            fill={llena ? m.fondo : m.acento}
          />
        </svg>
      ) : llena ? (
        <svg viewBox="0 0 24 24">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke={m.fondo}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </span>
  );
}

/** La tarjeta como se ve en la Wallet: encabezado, tira de sellos, datos y QR. */
function Pase({ m, qr }: { m: MarcaPase; qr: string }) {
  return (
    <div
      className="pase"
      role="img"
      aria-label={`Tarjeta de ejemplo de ${m.nombre}: ${m.sellos} de ${POSICIONES} sellos`}
      style={{ background: m.fondo, color: m.sobreFondo }}
    >
      <div className="pase-c" aria-hidden="true">
        <span className="pase-i" style={{ background: m.acento, color: m.fondo }}>
          {m.nombre.replace(/^Tu\s+/, '')[0]}
        </span>
        <span className="pase-n">{m.nombre}</span>
        <span style={{ textAlign: 'right', lineHeight: 1.15 }}>
          <span className="pase-e">SELLOS</span>
          <span className="pase-v">
            {m.sellos} DE {POSICIONES}
          </span>
        </span>
      </div>
      <div className="pase-t" aria-hidden="true">
        {Array.from({ length: POSICIONES }, (_, i) => (
          <Sello key={i} n={i + 1} m={m} />
        ))}
      </div>
      <div className="pase-d" aria-hidden="true">
        <span>
          <span className="pase-e">TITULAR</span>Tu cliente
        </span>
        <span>
          <span className="pase-e">TARJETA</span>N.º 1
        </span>
        <span style={{ flex: 1 }}>
          <span className="pase-e">PRÓXIMO PREMIO</span>
          {m.premio}
        </span>
      </div>
      <div className="pase-q" aria-hidden="true">
        <span dangerouslySetInnerHTML={{ __html: qr }} />
        club-lealtad.com/empezar
      </div>
    </div>
  );
}

function Telefono({ m, qr, android = false }: { m: MarcaPase; qr: string; android?: boolean }) {
  return (
    <div className={android ? 'tel b' : 'tel'}>
      <div className="tel-p">
        <span className="tel-c" aria-hidden="true" />
        <Pase m={m} qr={qr} />
      </div>
    </div>
  );
}

/** Tarjeta de ícono y título; el detalle aparece al pasar el cursor o al tocar. */
function Tarjeta({
  icono,
  titulo,
  detalle,
  fondo,
  clase = '',
  disco = '',
  margen = 0,
  chica = false,
}: {
  icono: NombreIconoSitio;
  titulo: string;
  detalle: string;
  fondo: string;
  clase?: string;
  disco?: string;
  margen?: number;
  chica?: boolean;
}) {
  return (
    <button
      type="button"
      className={`tj rise ${chica ? 'ch' : ''} ${clase}`}
      style={{
        flex: chica ? '1 1 170px' : '1 1 230px',
        minHeight: chica ? 150 : 230,
        background: fondo,
        marginTop: margen,
      }}
    >
      {chica ? (
        <IconoSitio nombre={icono} tam={40} />
      ) : (
        <span className={`disco ${disco}`}>
          <IconoSitio nombre={icono} tam={42} />
        </span>
      )}
      <b>{titulo}</b>
      <span className="tj-d">{detalle}</span>
    </button>
  );
}

const GIROS = ['Cafeterías', 'Barberías', 'Uñas', 'Panaderías'] as const;

const DUDAS: readonly [NombreIconoSitio, string, string][] = [
  [
    'escanear',
    '¿Tengo que cambiar mi caja o mi punto de venta?',
    'No. Sellas desde un celular o una tablet.',
  ],
  [
    'ubicacion',
    '¿Sirve si tengo varias sucursales?',
    'Sí. Cada sucursal tiene su cuenta de caja y la tarjeta es la misma en todas.',
  ],
  [
    'sobre',
    '¿Puedo mandarles promociones?',
    'Sí, por correo y solo a quienes aceptaron recibirlas. Máximo una al día, y se dan de baja con un toque.',
  ],
  [
    'cupon',
    '¿Quién decide los cupones de los juegos?',
    'Tú. Cada negocio define y administra sus cupones.',
  ],
];

export async function Inicio() {
  const [lite, qr] = await Promise.all([
    precios().then((p) => textoPrecio(p.lite)),
    qrSvg(URL_QR, INK),
  ]);
  return (
    <Marco>
      <section>
        <div className="wrap row" style={{ gap: 44, paddingTop: 28, paddingBottom: 72 }}>
          <div
            className="col"
            style={{ flex: '1 1 460px', minWidth: 0, gap: 22, alignItems: 'flex-start' }}
          >
            <span className="chip">Club de lealtad para tu negocio</span>
            <h1 className="d h1" style={{ textWrap: 'initial' }}>
              Gánate la
              <br />
              <svg className="chev" viewBox="0 0 92 40" aria-hidden="true">
                <path d="M0 2h10l12 18-12 18H0l12-18zM23 2h10l12 18-12 18H23l12-18zM46 2h10l12 18-12 18H46l12-18zM69 2h10l12 18-12 18H69l12-18z" />
              </svg>
              lealtad
              <br />
              de tus clientes
            </h1>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 500, fontSize: 20 }}>
              La tarjeta de tu club, en la Wallet del celular de cada cliente. Ellos juntan sellos;
              tú premias a tus clientes.
            </p>
            <div className="row" style={{ gap: '14px 20px' }}>
              <Link href="/empezar" className="btn">
                Crea tu club gratis
              </Link>
              <b style={{ fontSize: 15 }}>7 días gratis</b>
            </div>
            <div className="wal">
              <span>
                <Image src="/sitio/apple-wallet.png" alt="" width={44} height={44} />
                Apple Wallet
              </span>
              <span>
                <Image src="/sitio/google-wallet.png" alt="" width={44} height={44} />
                Google Wallet
              </span>
            </div>
          </div>
          <div className="esc">
            <div className="esc-m" aria-hidden="true">
              <span>
                <Image src="/sitio/apple-wallet.png" alt="" width={26} height={26} />
                iPhone
              </span>
              <span>
                <Image src="/sitio/google-wallet.png" alt="" width={26} height={26} />
                Android
              </span>
            </div>
            <div className="tels">
              <Telefono m={PASES[0]} qr={qr} />
              <Telefono m={PASES[1]} qr={qr} android />
            </div>
          </div>
        </div>
      </section>

      <section id="como">
        <div className="wrap">
          <div className="franja">
            <svg viewBox="0 0 1100 300" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M-20 260C80 260 90 60 190 60s110 200 210 200 110-200 210-200 110 200 210 200 110-200 210-200 110 200 210 200"
                fill="none"
                stroke="#EAF59B"
                strokeWidth="30"
                strokeLinecap="round"
              />
            </svg>
            <h2 className="d h2">Así de fácil</h2>
            <div className="row" style={{ justifyContent: 'space-around', gap: 16, width: '100%' }}>
              <Tarjeta
                icono="qr"
                titulo="Muestra su QR"
                detalle="Tu cliente abre su tarjeta desde la Wallet de su celular."
                fondo="transparent"
                disco="vio"
              />
              <Tarjeta
                icono="sello"
                titulo="Tú sellas"
                detalle="Escaneas su QR en caja y la visita queda registrada en segundos."
                fondo="transparent"
                disco="vio"
              />
              <Tarjeta
                icono="regalo"
                titulo="Ganan los dos"
                detalle="Tu cliente se lleva su premio y tú, un cliente que regresa."
                fondo="transparent"
                disco="vio"
              />
            </div>
            <Link href="/como-funciona" className="lk">
              Ver cómo funciona
            </Link>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 88, paddingBottom: 88 }}>
        <div className="wrap col" style={{ gap: 24 }}>
          <div className="row" style={{ justifyContent: 'space-between', gap: 20 }}>
            <h2 className="d h2">Todo lo que trae tu club</h2>
            <div className="etq" aria-hidden="true">
              <span
                style={{
                  background: 'var(--pop)',
                  color: 'var(--on-pop)',
                  transform: 'rotate(-6deg)',
                }}
              >
                Tu logo
              </span>
              <span style={{ background: 'var(--tint)', transform: 'rotate(3deg)' }}>
                Tus colores
              </span>
              <span style={{ background: 'var(--ink)', color: '#fff', transform: 'rotate(8deg)' }}>
                Tus premios
              </span>
            </div>
          </div>
          <div className="row" style={{ alignItems: 'flex-start', gap: 20 }}>
            <Tarjeta
              icono="cartera"
              titulo="Tarjeta de sellos"
              detalle="Tus clientes juntan un sello en cada visita hasta ganarse su premio. Adiós a las tarjetas de cartón."
              fondo="var(--tint)"
              margen={36}
            />
            <Tarjeta
              icono="control"
              titulo="Juegos con tu marca"
              detalle="Tus clientes juegan con tus productos, ganan cupones y se acuerdan de ti."
              fondo="var(--pri)"
            />
            <Tarjeta
              icono="megafono"
              titulo="Novedades a tu club"
              detalle="Comparte tus promociones y novedades con tus clientes leales."
              fondo="var(--pop)"
              clase="vio"
              margen={64}
            />
          </div>
        </div>
      </section>

      <section id="juegos" className="sec dk" style={{ paddingTop: 88, paddingBottom: 88 }}>
        <div className="wrap col" style={{ gap: 32 }}>
          <div className="row" style={{ gap: '28px 48px', alignItems: 'flex-end' }}>
            <div
              className="col"
              style={{ flex: '1 1 380px', minWidth: 0, gap: 18, alignItems: 'flex-start' }}
            >
              <span className="chip" style={{ background: 'var(--surface)' }}>
                Juega y gana
              </span>
              <h2 className="d h2">Tus clientes juegan, ganan y regresan</h2>
            </div>
            <div className="row" style={{ flex: '1 1 520px', minWidth: 0, gap: 12 }}>
              <Tarjeta
                chica
                icono="celular"
                titulo="Bajan tu app"
                detalle="La app de tu negocio queda en el celular de tu cliente."
                fondo="var(--surface)"
              />
              <Tarjeta
                chica
                icono="control"
                titulo="Juegan"
                detalle="Memorama, Atrapa, Sopa de letras y más, con tus productos."
                fondo="var(--surface)"
              />
              <Tarjeta
                chica
                icono="cupon"
                titulo="Ganan cupones"
                detalle="Se divierten, ganan descuentos y los cobran en tu caja."
                fondo="var(--surface)"
              />
            </div>
          </div>
          <div className="row" style={{ gap: 12, fontWeight: 700 }}>
            <span className="disco vio" style={{ width: 48, height: 48 }}>
              <IconoSitio nombre="cupon" tam={26} />
            </span>
            Tú decides los cupones: cuáles, cuántos y hasta cuándo.
          </div>
          <div className="col" style={{ gap: 14 }}>
            <b style={{ fontSize: 20 }}>Pruébalo aquí</b>
            <ArcadeDemo cupon juegos={['memorama', 'atrapa', 'asoma']} />
          </div>
          <Link href="/gamificacion" className="lk" style={{ alignSelf: 'flex-start' }}>
            Ver Juega y gana
          </Link>
        </div>
      </section>

      <section id="novedades" className="sec" style={{ paddingTop: 88, paddingBottom: 88 }}>
        <div className="wrap row" style={{ gap: 36 }}>
          <div
            className="col"
            style={{ flex: '1 1 360px', minWidth: 0, gap: 16, alignItems: 'flex-start' }}
          >
            <span className="disco lima" aria-hidden="true">
              <IconoSitio nombre="megafono" tam={42} />
            </span>
            <h2 className="d h2">Comparte novedades con tu club</h2>
          </div>
          <div className="row" style={{ flex: '1 1 520px', minWidth: 0, gap: 12 }}>
            <Tarjeta
              chica
              icono="personas"
              titulo="Quién viene"
              detalle="Ves a tus clientes frecuentes, por nombre."
              fondo="var(--tint)"
            />
            <Tarjeta
              chica
              icono="reloj"
              titulo="Quién dejó de venir"
              detalle="Invítalos a regresar antes de que se olviden de ti."
              fondo="var(--pri)"
            />
            <Tarjeta
              chica
              icono="megafono"
              titulo="Tu promoción"
              detalle="Mándala por correo a quienes aceptaron recibirla."
              fondo="var(--pop)"
              clase="vio"
            />
          </div>
        </div>
      </section>

      <section id="negocios" style={{ paddingBottom: 88 }}>
        <div className="wrap row" style={{ justifyContent: 'space-between', gap: 20 }}>
          <h2 className="d h2">Un club para cada negocio</h2>
          <div className="row" style={{ gap: 10 }}>
            {GIROS.map((g) => (
              <span key={g} className="giro">
                <IconoSitio nombre={iconoPara(g)} tam={20} />
                {g}
              </span>
            ))}
            <Link href="/negocios" className="lk" style={{ paddingLeft: 8 }}>
              Ver todos
            </Link>
          </div>
        </div>
      </section>

      <section id="planes" style={{ paddingBottom: 88 }}>
        <div className="wrap col" style={{ gap: 28 }}>
          <h2 className="d h2">Dos planes</h2>
          <div className="row" style={{ gap: 20, alignItems: 'stretch' }}>
            <Link
              href="/planes"
              className="tj rise"
              style={{
                flex: '1 1 360px',
                minHeight: 200,
                background: 'var(--surface)',
                border: '1.5px solid var(--tint)',
              }}
            >
              <b style={{ fontSize: 48, letterSpacing: '-.03em' }}>Lite</b>
              <span style={{ fontWeight: 500 }}>Tu club en club-lealtad.com</span>
              <span className="tj-d">
                Tu club en club-lealtad.com/tu-negocio, con tu logo, tus colores y tus premios.
              </span>
            </Link>
            <Link
              href="/planes"
              className="tj rise"
              style={{ flex: '1 1 360px', minHeight: 200, background: 'var(--pri)' }}
            >
              <b style={{ fontSize: 48, letterSpacing: '-.03em' }}>Privada</b>
              <span style={{ fontWeight: 500 }}>Tu club en tu propio dominio</span>
              <span className="tj-d">Tu dominio, diseño a tu medida y te acompañamos en todo.</span>
            </Link>
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 88 }}>
        <div className="wrap col" style={{ maxWidth: 860, gap: 20 }}>
          <h2 className="d h2">Preguntas frecuentes</h2>
          <div style={{ borderBottom: '1.5px solid var(--ink)' }}>
            {DUDAS.map(([icono, pregunta, respuesta]) => (
              <details key={pregunta} className="faq">
                <summary>
                  <IconoSitio nombre={icono} tam={26} />
                  {pregunta}
                </summary>
                <p>{respuesta}</p>
              </details>
            ))}
            <details className="faq">
              <summary>
                <IconoSitio nombre="dinero" tam={26} />
                ¿Cuánto cuesta?
              </summary>
              <p>
                {lite ? `Lite cuesta ${lite}, con IVA.` : 'Pregúntanos por WhatsApp.'} Los primeros
                7 días son gratis.
              </p>
            </details>
          </div>
        </div>
      </section>

      <Cierre titulo="Ve cómo queda tu tarjeta con tu marca" empezar />
    </Marco>
  );
}
