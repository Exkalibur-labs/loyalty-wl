import { DIAS_PRUEBA } from '@wl/domain';

import { PaginaAlta } from '@/components/sitio/PaginaAlta';
import { exigirSitioDelServicio, metadatosDelSitio } from '@/lib/sitio';

export const dynamic = 'force-dynamic';

export const metadata = metadatosDelSitio(
  'Tarjeta de cliente frecuente para cafeterías, panaderías y heladerías',
  `Gánate la lealtad de tus clientes: tarjeta de sellos en su celular para tu cafetería, panadería, repostería, heladería o paletería. ${DIAS_PRUEBA} días gratis.`,
);

/**
 * Entrada de la campaña para comida y bebida de visita frecuente. Misma
 * estructura y mismos eventos de medición que `/belleza` (ver `PaginaAlta`).
 * No promete conexión con la caja registradora ni anuncia la Wallet: eso solo
 * se dice cuando el pase se haya probado en iPhone y Android reales.
 */
export default async function Cafeterias() {
  await exigirSitioDelServicio();
  return (
    <PaginaAlta
      ruta="/cafeterias"
      grupo="cafe"
      etiqueta="Cafeterías, panaderías, reposterías, heladerías y paleterías"
      titulo="Gánate la lealtad de tus clientes."
      texto="La tarjeta de sellos de tu negocio, en el celular de tus clientes. Lista en 5 minutos."
      giros={['Cafeterías', 'Panaderías', 'Reposterías', 'Heladerías', 'Paleterías']}
      ideas={{
        titulo: 'El cartón se pierde. El celular, no.',
        items: [
          [
            'Siempre la traen',
            'Tu cliente siempre trae su celular. La tarjeta de cartón se queda en otro bolsillo, en el coche o en casa.',
            'celular',
          ],
          [
            'Escanea y ya tiene su tarjeta',
            'Pones tu código en el mostrador. Tu cliente lo escanea y su tarjeta queda lista en su celular, sin descargar ninguna app.',
            'escanear',
          ],
          [
            'Sellar toma segundos',
            'Sumas el sello desde la caja de tu panel mientras atiendes. Sin plumón ni sello de goma.',
            'rayo',
          ],
          [
            'Sabes quién dejó de venir',
            'Tu panel te muestra quién lleva 21 días sin venir, para que lo busques antes de perderlo.',
            'personas',
          ],
        ],
      }}
      ejemplos
      pasos={[
        ['Respondes 3 preguntas', 'Tu negocio, tu premio y tu acceso. Entras directo a tu panel.'],
        ['Sacas tu propia tarjeta', 'La pruebas en tu celular antes que nadie.'],
        [
          'Pones tu QR en el mostrador',
          'Tu cliente lo escanea y ya tiene su tarjeta. Cada visita suma un sello y él ve su avance en su celular.',
        ],
      ]}
    />
  );
}
