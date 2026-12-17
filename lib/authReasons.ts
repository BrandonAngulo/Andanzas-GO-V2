/**
 * Motivos por los que se invita a iniciar sesión. Cada uno explica, en concreto, qué gana la persona
 * con su cuenta en ese momento (en lugar del mensaje genérico).
 */
export type AuthReason =
  | 'favorite'
  | 'review'
  | 'route'
  | 'createRoute'
  | 'story'
  | 'publish'
  | 'dictionary';

type Copy = { es: { title: string; description: string }; en: { title: string; description: string } };

export const AUTH_REASONS: Record<AuthReason, Copy> = {
  favorite: {
    es: { title: 'Guardá tus lugares', description: 'Con tu cuenta guardás tus favoritos y los encontrás después en tu Cuaderno, desde cualquier dispositivo. Es gratis.' },
    en: { title: 'Save your places', description: 'With your account you save favorites and find them later in your Notebook, on any device. It is free.' },
  },
  review: {
    es: { title: 'Contá cómo te fue', description: 'Con tu cuenta dejás tu reseña, sumás puntos y ayudás a otras personas a decidir a dónde ir. Es gratis.' },
    en: { title: 'Tell us how it went', description: 'With your account you leave reviews, earn points and help others decide where to go. It is free.' },
  },
  route: {
    es: { title: 'Recorré rutas y ganá sellos', description: 'Con tu cuenta seguís tu avance en cada ruta, completás retos y sumás sellos en tu Cuaderno. Es gratis.' },
    en: { title: 'Walk routes and earn stamps', description: 'With your account you track your progress on each route, complete challenges and collect stamps in your Notebook. It is free.' },
  },
  createRoute: {
    es: { title: 'Armá tu propia ruta', description: 'Con tu cuenta creás rutas con los lugares que querés, las guardás y las compartís. Es gratis.' },
    en: { title: 'Build your own route', description: 'With your account you create routes with the places you want, save them and share them. It is free.' },
  },
  story: {
    es: { title: 'Seguí leyendo con tu cuenta', description: 'Con tu cuenta leés todas las historias completas, descubrís sus datos curiosos y jugás la trivia de cada una. Es gratis.' },
    en: { title: 'Keep reading with your account', description: 'With your account you read every full story, discover its fun facts and play its trivia. It is free.' },
  },
  publish: {
    es: { title: 'Publicá en Andanzas', description: 'Para proponer un lugar, una experiencia o un evento necesitamos poder escribirte. Creá tu cuenta gratis y seguí el avance de tus propuestas.' },
    en: { title: 'Publish on Andanzas', description: 'To suggest a place, experience or event we need to be able to contact you. Create your free account and follow your submissions.' },
  },
  dictionary: {
    es: { title: 'Leé la ficha completa', description: 'Con tu cuenta ves cada palabra con su historia, ejemplos y fuentes, y descubrís toda la jerga y cultura caleña. Es gratis.' },
    en: { title: 'Read the full entry', description: 'With your account you see every word with its story, examples and sources, and discover all Cali slang and culture. It is free.' },
  },
};
