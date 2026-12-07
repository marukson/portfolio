/*
 * Conexión con WordPress (API REST).
 * Equivale al WP_Query de page-home.php, pero pidiendo los datos por HTTP.
 *
 * En `npm run dev` se ejecuta en cada recarga: si editás un proyecto en WordPress, lo ves al instante.
 * En `npm run build` se ejecuta una vez y el resultado queda como HTML estático.
 */

const WP_URL = import.meta.env.WP_URL;

// Lo que devuelve WordPress (solo los campos que pedimos con _fields)
interface WPProyecto {
  id: number;
  title: { rendered: string };
  acf: { url?: string } | []; // ACF devuelve [] cuando el grupo no está en la API
  _embedded?: { 'wp:featuredmedia'?: { source_url?: string; media_details?: { sizes?: { large?: { source_url?: string } } } }[] };
}

// Lo que usa el sitio: más simple y con nombres propios
export interface Proyecto {
  id: number;
  titulo: string; // viene con entidades HTML (ej. &#038; en vez de &): mostrar con set:html
  url: string;
  preview: string; // imagen del hover: imagen destacada o captura automática
}

const captura = (url: string) => `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=1200&h=750&vpw=1440&vph=900`;

export async function getProyectos(): Promise<Proyecto[]> {
  const endpoint = new URL('/wp-json/wp/v2/portfolio', WP_URL);
  endpoint.searchParams.set('per_page', '100'); // por defecto son 10
  endpoint.searchParams.set('acf_format', 'standard');
  endpoint.searchParams.set('_fields', 'id,title,acf,_links,_embedded'); // solo lo que usamos: respuesta más liviana
  endpoint.searchParams.set('_embed', 'wp:featuredmedia'); // imagen destacada
  endpoint.searchParams.set('orderby', 'menu_order'); // el orden de Simple Custom Post Order
  endpoint.searchParams.set('order', 'asc');

  let res: Response;
  try {
    res = await fetch(endpoint);
  } catch (error) {
    throw new Error(`No pude conectar con WordPress en ${WP_URL}. ¿Está iniciado el sitio en LocalWP?`, { cause: error });
  }
  if (!res.ok) {
    throw new Error(`WordPress respondió ${res.status} al pedir ${endpoint}`);
  }

  const data: WPProyecto[] = await res.json();

  return data
    .map((p) => ({
      id: p.id,
      titulo: p.title.rendered,
      url: Array.isArray(p.acf) ? '' : (p.acf.url ?? ''),
      preview: ((m) => m?.media_details?.sizes?.large?.source_url ?? m?.source_url ?? '')(p._embedded?.['wp:featuredmedia']?.[0]),
    }))
    .map((p) => ({ ...p, preview: p.preview || (p.url ? captura(p.url) : '') }))
    .filter((p) => p.url); // sin link no hay nada que mostrar
}

/*
 * Contenido de la home: campos ACF del grupo "Inicio" (página de inicio).
 * Es lo mismo que lee templates/pages/page-home.php en el tema.
 */
const INICIO_ID = 2; // ID de la página "Inicio" en WordPress (el grupo de ACF "Inicio" está asignado a esta página)

// Lo que devuelve WordPress. ACF manda false, '' o [] cuando un campo está vacío.
interface WPInicio {
  acf:
    | {
        presentation?: { title?: string; description?: string };
        projects?: { title?: string };
        experience?: { items?: WPCanal[] | false | '' };
        cv?: { url?: string } | false | '';
        contact?: { title?: string; email?: string; whatsapp?: string };
      }
    | [];
}
interface WPCanal {
  label?: string;
  title?: string;
  description?: string;
  tags?: string;
  show_cv?: boolean;
}

// Lo que usa el sitio. Los textos son texto plano: se formatean con src/lib/texto.ts
export interface Canal {
  nombre: string;
  titulo: string;
  texto: string;
  etiquetas: string;
  mostrarCV: boolean;
}
export interface Inicio {
  presentacion: { titulo: string; texto: string };
  proyectosTitulo: string;
  canales: Canal[];
  cv: string; // URL del PDF, o '' si todavía no se subió ninguno
  contacto: { titulo: string; email: string; whatsapp: string };
}

export async function getInicio(): Promise<Inicio> {
  const endpoint = new URL(`/wp-json/wp/v2/pages/${INICIO_ID}`, WP_URL);
  endpoint.searchParams.set('acf_format', 'standard');
  endpoint.searchParams.set('_fields', 'acf');

  let res: Response;
  try {
    res = await fetch(endpoint);
  } catch (error) {
    throw new Error(`No pude conectar con WordPress en ${WP_URL}. ¿Está iniciado el sitio en LocalWP?`, { cause: error });
  }
  if (!res.ok) {
    throw new Error(`WordPress respondió ${res.status} al pedir ${endpoint}`);
  }

  const data: WPInicio = await res.json();
  const acf = Array.isArray(data.acf) ? {} : data.acf;
  const items = Array.isArray(acf.experience?.items) ? acf.experience.items : [];
  const cv = acf.cv;

  return {
    presentacion: { titulo: acf.presentation?.title ?? '', texto: acf.presentation?.description ?? '' },
    proyectosTitulo: acf.projects?.title ?? '',
    canales: items.map((c) => ({
      nombre: c.label ?? '',
      titulo: c.title ?? '',
      texto: c.description ?? '',
      etiquetas: c.tags ?? '',
      mostrarCV: Boolean(c.show_cv),
    })),
    cv: cv && typeof cv === 'object' ? (cv.url ?? '') : '',
    contacto: {
      titulo: acf.contact?.title ?? '',
      email: acf.contact?.email ?? '',
      whatsapp: (acf.contact?.whatsapp ?? '').replace(/\D/g, ''),
    },
  };
}
