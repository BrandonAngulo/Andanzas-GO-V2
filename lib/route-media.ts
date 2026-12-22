import { Ruta, Site } from '../types';

interface RouteVisual {
  image: string;
  overlay: string;
  accent: string;
}

const ROUTE_VISUALS: Array<{ keywords: string[]; visual: RouteVisual }> = [
  {
    keywords: ['histor', 'colonial'],
    visual: {
      image: '/images/rutas/ruta_historica.png',
      overlay: 'from-amber-950/5 via-orange-950/20 to-[#3b1f10]/95',
      accent: 'text-amber-200',
    },
  },
  {
    keywords: ['pincel', 'mural', 'arte', 'calle'],
    visual: {
      image: '/images/rutas/pinceles_calle.png',
      overlay: 'from-fuchsia-950/5 via-violet-950/20 to-[#29104d]/95',
      accent: 'text-fuchsia-200',
    },
  },
  {
    keywords: ['clave', 'barrio', 'salsa', 'musica'],
    visual: {
      image: '/images/rutas/salsa_obrero.png',
      overlay: 'from-rose-950/5 via-red-950/20 to-[#3b1015]/95',
      accent: 'text-rose-200',
    },
  },
  {
    keywords: ['naturaleza', 'verde', 'ecolog'],
    visual: {
      image: '/routes/ruta_naturaleza.jpg',
      overlay: 'from-emerald-950/5 via-green-950/20 to-[#0b3927]/95',
      accent: 'text-emerald-200',
    },
  },
  {
    keywords: ['papel', 'liter', 'libro', 'letra'],
    visual: {
      image: '/images/editorial/v1/route-cali-de-papel-v1.webp',
      overlay: 'from-sky-950/5 via-blue-950/20 to-[#102a43]/95',
      accent: 'text-sky-200',
    },
  },
  {
    keywords: ['fogon', 'gastronom', 'cocina', 'sabor'],
    visual: {
      image: '/images/fogones_memoria.png',
      overlay: 'from-orange-950/5 via-amber-950/25 to-[#3a2109]/95',
      accent: 'text-orange-200',
    },
  },
];

const DEFAULT_ROUTE_VISUAL: RouteVisual = {
  image: '/routes/ruta_historica.jpg',
  overlay: 'from-emerald-950/5 via-teal-950/20 to-[#042e2b]/95',
  accent: 'text-emerald-200',
};

const SITE_IMAGES: Record<string, string> = {
  s15: '/images/editorial/v1/site-biblioteca-departamental-v1.webp',
  s3: '/images/editorial/v1/site-bulevar-del-rio-v1.webp',
  s8: '/images/editorial/v1/site-gato-de-tejada-v1.webp',
  s11: '/images/editorial/v1/site-loma-de-la-cruz-v1.webp',
  s14: '/images/editorial/v1/site-teatro-la-mascara-v1.webp',
  s21: '/images/editorial/v1/site-plazoleta-jairo-varela-v1.webp',
  s39: '/images/editorial/v1/site-plaza-de-cayzedo-v1.webp',
  s40: '/images/editorial/v1/site-torre-de-cali-v1.webp',
  s52: '/images/editorial/v1/site-monumento-jovita-v1.webp',
  s65: '/images/editorial/v1/site-cerro-tres-cruces-v1.webp',
  s108: '/images/editorial/v1/site-edificio-otero-v1.webp',
  s122: '/images/editorial/v1/site-universidad-del-valle-v1.webp',
  s137: '/images/editorial/v1/site-estadio-pascual-guerrero-v1.webp',
  s139: '/images/editorial/v1/site-iglesia-la-merced-v1.webp',
  s140: '/images/editorial/v1/site-san-francisco-torre-mudejar-v1.webp',
  s12: '/images/imperdibles/banner_ruta_colonial.png',
  s57: '/images/imperdibles/banner_ruta_colonial.png',
  s2: '/images/imperdibles/banner_ruta_colonial.png',
  s19: '/images/capilla_san_antonio.png',
  // La ruta de naturaleza conserva imágenes locales aun si una URL editorial expira.
  s20: '/routes/ruta_naturaleza.jpg',
  s30: '/routes/ruta_naturaleza.jpg',
  s5: '/images/editorial/v1/site-sebastian-belalcazar-v1.webp',
  s48: '/images/editorial/v1/site-parque-del-ingenio-v1.webp',
  s117: '/images/editorial/v1/site-colegio-santa-librada-v1.webp',
  s118: '/images/editorial/v1/site-teatro-la-concha-v1.webp',
  s123: '/images/editorial/v1/site-espacio-t-v1.webp',
  s124: '/images/editorial/v1/site-fundacion-aescena-v1.webp',
  s125: '/images/editorial/v1/site-acuaparque-cana-v1.webp',
  s126: '/images/editorial/v1/site-orquideorama-v1.webp',
  s127: '/images/editorial/v1/site-cementerio-central-cali-v1.webp',
  s128: '/images/editorial/v1/site-estrella-siloe-v1.webp',
  s129: '/images/editorial/v1/site-comfandi-pance-v1.webp',
  s131: '/images/editorial/v1/site-club-canasgordas-comfenalco-v1.webp',
  s132: '/images/editorial/v1/site-teatro-casa-naranja-v1.webp',
  s133: '/images/editorial/v1/site-instituto-popular-cultura-v1.webp',
  s134: '/images/editorial/v1/site-teatro-titeres-castillo-sol-luna-v1.webp',
  s135: '/images/editorial/v1/site-colectivo-teatral-infinito-v1.webp',
  s136: '/images/editorial/v1/site-iglesia-san-nicolas-v1.webp',
};

// Full-frame editorial fallback. Banner artwork reserves space for copy and must
// never be reused in cards or place details, where it renders as a dark half-image.
export const DEFAULT_SITE_IMAGE = '/images/editorial/v1/site-fallback-cultural-v1.webp';
export const DEFAULT_EVENT_IMAGE = '/images/banners/unified/eventos-v2.webp';

const LEGACY_IMAGE_FALLBACKS: Record<string, string> = {
  '/images/Biblioteca_Mario_Carvajal_Univalle.jpg': '/images/editorial/v1/site-universidad-del-valle-v1.webp',
  '/images/Bulevar_del_Rio_Cali.jpg': '/images/editorial/v1/site-bulevar-del-rio-v1.webp',
  '/images/Cerro_de_las_Tres_Cruces_Cali.jpg': '/images/editorial/v1/site-cerro-tres-cruces-v1.webp',
  '/images/Complejo_Religioso_San_Francisco.jpg': '/images/editorial/v1/site-san-francisco-torre-mudejar-v1.webp',
  '/images/Edificio_Otero.jpg': '/images/editorial/v1/site-edificio-otero-v1.webp',
  '/images/Estadio_Olimpico_Pascual_Guerrero.jpg': '/images/editorial/v1/site-estadio-pascual-guerrero-v1.webp',
  '/images/Gato_de_Tejada.jpg': '/images/editorial/v1/site-gato-de-tejada-v1.webp',
  '/images/Monumento_a_Jovita_Feijoo.jpg': '/images/editorial/v1/site-monumento-jovita-v1.webp',
  '/images/Monumento_a_Sebasti%C3%A1n_de_Belalc%C3%A1zar%2C_Cali.jpg': '/images/editorial/v1/site-sebastian-belalcazar-v1.webp',
  '/images/Parque_Artesanal_Loma_de_la_Cruz.jpg': '/images/editorial/v1/site-loma-de-la-cruz-v1.webp',
  '/images/Plaza_de_Cayzedo.jpg': '/images/editorial/v1/site-plaza-de-cayzedo-v1.webp',
  '/images/Plazoleta_Jairo_Varela%2C_Cali.jpg': '/images/editorial/v1/site-plazoleta-jairo-varela-v1.webp',
  '/images/Torre_de_Cali_2.jpg': '/images/editorial/v1/site-torre-de-cali-v1.webp',
};

export function getCuratedSiteImage(siteId?: string | null) {
  return siteId ? SITE_IMAGES[siteId] : undefined;
}

export function getImageFallback(src?: string | null) {
  if (!src) return DEFAULT_SITE_IMAGE;
  const editorialMatch = src.match(/\/content\/editorial\/v1\/([^?]+)/i);
  if (editorialMatch) return `/images/editorial/v1/${editorialMatch[1]}`;
  return Object.entries(LEGACY_IMAGE_FALLBACKS)
    .find(([legacyPath]) => src.includes(legacyPath))?.[1]
    || DEFAULT_SITE_IMAGE;
}

export function normalizeMediaName(name = '') {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function getRouteVisual(route: Pick<Ruta, 'nombre'>): RouteVisual {
  const normalizedName = normalizeMediaName(route.nombre);
  return ROUTE_VISUALS.find(({ keywords }) =>
    keywords.some(keyword => normalizedName.includes(keyword)),
  )?.visual || DEFAULT_ROUTE_VISUAL;
}

function findCuratedRouteVisual(route: Pick<Ruta, 'nombre'>) {
  const normalizedName = normalizeMediaName(route.nombre);
  return ROUTE_VISUALS.find(({ keywords }) =>
    keywords.some(keyword => normalizedName.includes(keyword)),
  )?.visual;
}

/** Supabase/editorial data is primary; the curated local artwork is the offline fallback. */
export function getRouteImage(route: Pick<Ruta, 'nombre' | 'image_url' | 'coverUrl'>) {
  return route.image_url
    || route.coverUrl
    || findCuratedRouteVisual(route)?.image
    || DEFAULT_ROUTE_VISUAL.image;
}

export function getRouteFallbackImage(route: Pick<Ruta, 'nombre'>) {
  return findCuratedRouteVisual(route)?.image || DEFAULT_ROUTE_VISUAL.image;
}

export function getSiteImage(site: Site | undefined, route?: Pick<Ruta, 'nombre' | 'image_url' | 'coverUrl'>) {
  if (!site) return route ? getRouteImage(route) : DEFAULT_ROUTE_VISUAL.image;
  const editorialImage = site.fotos?.find(Boolean)
    || site.logoUrl
    || getCuratedSiteImage(site.id);
  if (editorialImage) {
    const legacyFallback = Object.entries(LEGACY_IMAGE_FALLBACKS)
      .find(([legacyPath]) => editorialImage.includes(legacyPath))?.[1];
    return legacyFallback || editorialImage;
  }
  return route ? getRouteImage(route) : DEFAULT_SITE_IMAGE;
}

export function getSiteFallbackImage(site?: Site, route?: Pick<Ruta, 'nombre' | 'image_url' | 'coverUrl'>) {
  return getCuratedSiteImage(site?.id)
    || (route ? getRouteFallbackImage(route) : DEFAULT_SITE_IMAGE);
}
