
import esMore from './es.more';
import { deepMerge } from './deepMerge';

const esBase = {
    // General
    loading: "Cargando...",
    close: "Cerrar",
    seeMore: "Ver más",
    seeLess: "Ver menos",
    save: "Guardar",
    saving: "Guardando...",
    share: "Compartir",
    delete: "Eliminar",
    edit: "Editar",
    cancel: "Cancelar",
    send: "Enviar",
    shareText: "¡Descubrí Cali con Andanzas GO! Una app para explorar la cultura de la ciudad.",
    shareNotSupported: "La función de compartir no es compatible con tu navegador.",
    termsOfService: "Términos de Servicio",
    privacyPolicy: "Política de Privacidad",
    loginTitle: "Iniciar Sesión / Registrarse",

    // Header
    openMenu: "Abrir menú",
    nav: {
        today: "Hoy",
        discover: "Descubrir",
        map: "Mapa",
        explore: "Sitios",
        routes: "Rutas",
        news: "Noticias",
        events: "Eventos",
        games: "Jugar",
        aprende: "Aprende",
        places: "Lugares",
        agenda: "Agenda",
        learn: "Aprender",
    },
    searchPlaceholder: "Buscar museos, teatros, murales…",
    ai: "IA",
    accessibility: "Accesibilidad",
    focusModeOn: "Activar modo enfoque",
    focusModeOff: "Desactivar modo enfoque",

    // Panels
    panelTitles: {
        hoy: "Hoy en Cali",
        mapa: "Mapa vivo",
        explorar: "Lugares",
        aprender: "Aprender",
        eventos: "Eventos",
        tendencias: "Tendencias",
        favoritos: "Favoritos",
        reseñas: "Mis reseñas",
        rutas: "Mis rutas",
        perfil: "Mi perfil",
        configuracion: "Configuración",
        sobre: "Sobre Andanzas GO",
        soporte: "Soporte y Ayuda",
        noticias: "Noticias y Novedades",
        juegos: "Entretenimiento",
        diccionario: "Diccionario de jergas y culturas",
        publica: "Publicá en Andanzas",
        admin: "Panel de Administración"
    },

    // Explicaciones contextuales por panel (ícono "?" junto al título)
    panelInfo: {
        mapa: {
            title: "El mapa vivo",
            body: [
                "Es un mapa interactivo de los sitios culturales de Cali: museos, teatros, murales, iglesias, bibliotecas y más.",
                "Usá los filtros para acotar por categoría, valoración o accesibilidad, y tocá un pin para ver los detalles del lugar.",
                "Con el botón «Vivir / Crear Ruta» podés armar tu propio recorrido o seguir una ruta guiada paso a paso."
            ]
        },
        favoritos: {
            title: "Tus favoritos",
            body: [
                "Aquí se guardan los sitios que marcaste con el corazón.",
                "Usalos como tu lista personal para volver rápido o armar una ruta a tu medida."
            ]
        },
        reseñas: {
            title: "Mis reseñas",
            body: [
                "Reúne todas las opiniones y valoraciones que has dejado en los sitios.",
                "Tus aportes ayudan a la comunidad y suman puntos a tu perfil."
            ]
        },
        tendencias: {
            title: "Tendencias",
            body: [
                "Lo que está sonando en la ciudad ahora mismo: los sitios y planes más visitados y comentados por la comunidad."
            ]
        },
        noticias: {
            title: "Noticias y novedades",
            body: [
                "Anuncios, novedades culturales y avisos del equipo de Andanzas.",
                "Entérate de nuevos eventos, rutas y funciones de la app."
            ]
        },
        diccionario: {
            title: "Diccionario de jergas y culturas",
            body: [
                "Un glosario del habla y la cultura, organizado en capítulos por territorio.",
                "El primer capítulo es la caleñidad; elegí un capítulo para explorar sus palabras.",
                "Tocá cualquier palabra resaltada en la app para conocer su significado."
            ]
        },
        perfil: {
            title: "Tu perfil",
            body: [
                "Tu cuaderno de andanzas: nivel, puntos, insignias, sellos, rutas y aportes.",
                "Completá tu perfil para guardar rutas, ganar recompensas y personalizar tu experiencia."
            ]
        }
    },

    // Explicación del sistema de puntos/economía en el perfil
    economyHelp: {
        title: "Tu progreso en Andanzas",
        intro: "Cada cosa que hacés en la app suma. Así funciona tu progreso:",
        levelTitle: "Nivel y XP",
        levelBody: "Ganás experiencia (XP) con tu actividad y subís de nivel, desde «Explorador Novato» hasta «Leyenda de Cali». Tu nivel se muestra junto a tu avatar.",
        pointsTitle: "Puntos Andanzas",
        pointsBody: "Son tu puntaje principal como explorador y reflejan todo lo que has recorrido y aportado.",
        coinsTitle: "Monedas y Gemas",
        coinsBody: "Son recompensas que acumulás con tu actividad en la app.",
        earnTitle: "Cómo ganar puntos y recompensas",
        earn: [
            "Completar rutas guiadas",
            "Dejar reseñas en los sitios que visitás",
            "Jugar trivias y retos en la Zona de Juegos",
            "Asistir a eventos culturales",
            "Guardar sitios en favoritos",
            "Compartir tus descubrimientos"
        ],
        soonLabel: "Próximamente",
        soonBody: "Podrás canjear tus Monedas y Gemas por beneficios y experiencias exclusivas."
    },

    // Map
    createRoute: "Crear ruta",
    myLocation: "Mi ubicación",
    locating: "Ubicando…",
    adjustToResults: "Ajustar a resultados",
    filter: "Filtrar",
    categories: "Categorías",
    clear: "Limpiar",
    noPlacesFound: "No hay lugares para mostrar.",
    mappedSites: "{{count}} sitios en el mapa",
    showAll: "Mostrar todo",

    // Sidebar
    menu: "Menú",
    arExperiences: "Experiencias AR",
    exploreArMural: "Explorar murales en AR",
    activateImmersiveGuide: "Activar guía inmersiva",
    logOutTitle: "Cerrar sesión",
    logOutButton: "Salir",

    // Profile Panel
    profile: {
        level: "Nivel",
        noviceExplorer: "Explorador Novato",
        culturePoints: "Puntos de Cultura",
        myStats: "Mis Estadísticas",
        favorites: "Favoritos",
        reviews: "Reseñas",
        routesCreated: "Rutas Creadas",
        routesInProgress: "Rutas en Curso",
        routesCompleted: "Rutas Completadas",
        badges: "Insignias",
        viewBadgeCollection: "Ver mi colección de Insignias",
        accountSettings: "Configuración de la Cuenta",
        username: "Nombre de usuario",
        email: "Correo Electrónico",
        notSpecified: "No especificado",
        culturalInterests: "Intereses culturales",
        interests: "Intereses",
        interestsPlaceholder: "Salsa, museos, arte urbano…",
        enableNotifications: "Activar notificaciones",
        saveChanges: "Guardar Cambios",
    },

    // Configuration Panel
    config: {
        appearance: "Apariencia",
        theme: "Tema",
        light: "Claro",
        dark: "Oscuro",
        system: "Sistema",
        language: "Idioma",
        spanish: "Español",
        english: "Inglés",
        notifications: "Notificaciones",
        pushNotifications: "Notificaciones Push",
        emailNotifications: "Correos electrónicos",
        dataAndPrivacy: "Datos y Privacidad",
        clearCache: "Borrar caché local",
        cacheCleared: "Caché borrada",
    },

    // Accessibility Menu
    accessibilityOptions: "Opciones de Accesibilidad",
    fontSize: "Tamaño de fuente",
    lineHeight: "Interlineado",
    highContrast: "Alto Contraste",
    grayscale: "Escala de Grises",
    resetOptions: "Restablecer Opciones",
    language: "Idioma",
    fontLabels: {
        small: "Pequeño",
        normal: "Normal",
        large: "Grande"
    },

    // Bottom Nav
    bottomNav: {
        today: "Hoy",
        map: "Mapa",
        explore: "Descubrir",
        routes: "Rutas",
        games: "Jugar",
        favs: "Favs",
        profile: "Perfil"
    },

    // Right Rail
    rightRail: {
        smartSuggestions: "Sugerencias inteligentes",
        recommendedByAndanzas: "Recomendados por Andanzas GO",
        recommendedRoute: "🧭 Recomendado: <b>Ruta del Arte Moderno</b> hoy 4:00 pm cerca de ti.",
        eventSuggestion: "💃 Evento: <b>Clase abierta de Salsa</b> a 800 m · 6:30 pm.",
        ticketSuggestion: "🎟️ Sugerencia: Compra tus entradas del <b>Ciclo Latino</b> con descuento.",
        activateAi: "Activá IA para ver recomendaciones personalizadas.",
        visits: "visitas"
    },

    // Add Review
    addReview: {
        writeReview: "Escribir reseña",
        reviewFor: "Reseña: {{siteName}}",
        rating: "Calificación",
        yourExperience: "Tu experiencia (máx. 600 caracteres)",
        placeholder: "¿Qué te gustó? ¿Qué mejorarías?",
        photos: "Fotos (hasta 3)",
    },

    // Full View
    fullView: {
        remove: "Quitar",
        save: "Guardar",
        viewOnMap: "Ver en mapa",
        addToRoute: "Agregar a ruta",
        culturalImportance: "Importancia Cultural",
        recognitions: "Reconocimientos",
        historicalFacts: "Datos Históricos",
        funFacts: "Datos Curiosos",
        estimatedDuration: "Duración estimada: {{duration}} minutos",
        routePoints: "Puntos de la ruta",
        mustSeeRecommendations: "Recomendaciones Imperdibles",
        startRoute: "Iniciar Ruta",
        completeRoute: "Completar Ruta",
        routeCompleted: "¡Ruta Completada!",
        viewRouteOnMap: "Ver ruta en mapa",
    },

    // Favorites Panel
    favorites: {
        emptyTitle: "Aún no tenés favoritos.",
        emptyDescription: "Guardá lugares desde el mapa o eventos.",
        removeAria: "Eliminar de favoritos",
    },

    // Reviews Panel
    reviews: {
        emptyTitle: "Aún no has escrito reseñas.",
        emptyDescription: "Añádelas desde las fichas de lugares.",
    },

    // Routes Panel
    routes: {
        suggestedRoutes: "Rutas sugeridas",
        myRoutes: "Mis rutas",
        createOwnRoute: "Crear ruta propia",
        emptyMyRoutes: "Aún no tenés rutas creadas. ¡Creá una en la pestaña 'Crear ruta propia'!",
        points: "puntos",
        minutes: "min",
        public: "Pública",
        private: "Privada",
        newCustomRoute: "Nueva ruta personalizada",
        newRouteDescription: "Buscá y añadí puntos de interés para construir tu recorrido.",
        searchPlaceholder: "Buscar punto de interés...",
        noSitesFound: "No se encontraron sitios.",
        addedPoints: "Puntos añadidos ({{count}})",
        noPointsAdded: "No has añadido puntos aún.",
        remove: "Eliminar",
        routeName: "Nombre de la ruta",
        routeNamePlaceholder: "Ej: Mi recorrido por el centro",
        routeDescription: "Descripción (opcional, máx. 100 palabras)",
        routeDescriptionPlaceholder: "Añadí una breve descripción sobre tu ruta...",
        saveRoute: "Guardar Ruta",
        deleteConfirmTitle: "Confirmar Eliminación",
        deleteConfirmDescription: "¿Estás seguro de que querés eliminar la ruta \"{{routeName}}\"? Esta acción no se puede deshacer.",
        editRouteTitle: "Editar Ruta",
        editRouteDescription: "Modificá el nombre y la descripción de tu ruta.",
        saveChanges: "Guardar Cambios",
        completed: "¡Completada!",
        start: "Iniciar"
    },

    // Guided Route Modal
    guidedRoute: {
        point: "Punto",
        of: "de",
        testYourKnowledge: "¡Poné a prueba tu conocimiento!",
        checkAnswer: "Verificar Respuesta",
        correct: "¡Correcto!",
        funFact: "Dato Curioso Imperdible:",
        explorerChallenge: "Reto del Explorador:",
        previous: "Anterior",
        next: "Siguiente",
        error: "No pudimos cargar la información de este punto.",
        imHere: "Resolver Desafío",
        activeRoute: "Ruta Activa",
        reviewPrompt: "¿Qué te pareció este lugar? Compartí tu aventura.",
        cancel: "Cancelar ruta"
    },

    // Insignias Modal
    insignias: {
        title: "Salón de la Fama",
        description: "¡Coleccioná insignias explorando, creando y compartiendo!",
        earned: "Tu Colección",
        locked: "Por Descubrir",
        progress: "Progreso Total",
        howToEarn: "¿Cómo ganarla?",
        congrats: "¡Conseguida!"
    },

    // Notificacions Panel
    notifications: {
        title: "Notificaciones",
        markAllAsRead: "Marcar todas como leídas",
        noNotifications: "No tenés notificaciones.",
        read: "Leído",
    },

    // Eventos Panel
    eventosFilters: {
        all: "Todos",
        today: "Hoy",
        week: "Esta Semana",
        category: "Categoría",
        allCategories: "Todas las categorías",
        noEvents: "No se encontraron eventos con los filtros seleccionados."
    },

    // Sobre Panel
    about: {
        missionTitle: "Nuestra Misión",
        missionText: "Conectar a las personas —habitantes y visitantes de Cali— con el alma cultural de la ciudad, democratizando el acceso al arte, la historia y las expresiones comunitarias. Buscamos hacer visible lo invisible, acercando a todos al patrimonio vivo que hace de Cali un territorio tan diverso como poderoso.",
        whatIsTitle: "¿Qué es Andanzas GO?",
        whatIsText: "Andanzas GO es una Plataforma Web Progresiva (PWA) que funciona como un mapa vivo de la cultura caleña. A través de una interfaz intuitiva y accesible, permite descubrir sitios culturales, recorrer territorios simbólicos, escuchar relatos comunitarios y explorar memorias escondidas entre calles, murales, bibliotecas, teatros, casas culturales y mucho más.",
        whoIsTitle: "¿Quién está detrás del proyecto?",
        whoIsText: "Andanzas GO es una creación original de Andanzas Centro Cultural, un colectivo artístico y pedagógico con sede en Cali que impulsa procesos de transformación social desde el arte, la cultura y la educación comunitaria.",
        projectOf: "Un proyecto de Andanzas Centro Cultural",
        visitWebsite: "Visitá nuestro sitio web",
    },

    // Soporte Panel
    support: {
        helpCenter: "Centro de ayuda",
        contactSupport: "Contactar Soporte",
        faq: "Preguntas frecuentes",
        faq1_q: "¿Cómo creo una ruta personalizada?",
        faq1_a: "Andá al panel 'Mis rutas', usá el constructor de 'Nueva ruta' para añadir puntos de interés desde el mapa o la lista rápida, dale un nombre y guardala.",
        faq2_q: "¿Puedo usar la app sin conexión a internet?",
        faq2_a: "Sí, Andanzas GO es una PWA (Progressive Web App). Podés acceder al mapa y a tus rutas guardadas sin conexión. Las funciones que requieren datos en tiempo real, como la búsqueda o eventos nuevos, no estarán disponibles.",
        faq3_q: "¿Cómo se calculan los 'Puntos de cultura'?",
        faq3_a: "Ganás puntos al visitar lugares, escribir reseñas, completar rutas y compartir tus descubrimientos. ¡Mientras más explorás, más puntos acumulás!",
        faq4_q: "¿Mis datos de ubicación son privados?",
        faq4_a: "Absolutamente. Tu ubicación solo se usa para funciones como 'Cerca de ti' o 'Mi ubicación' en el mapa y no se comparte con terceros. Revisá nuestras 'Preferencias de privacidad' en tu perfil para más control.",
        moreHelp: "¿Necesitás más ayuda?",

        // Call Me Back
        callMeBackTitle: "¿Te llamamos?",
        callMeBackDesc: "Déjanos tus datos y te contactaremos en las próximas 48 horas.",
        nameLabel: "Nombre",
        phoneLabel: "Teléfono",
        reasonLabel: "Motivo",
        requestCallback: "Solicitar llamada",
        successCallback: "¡Solicitud recibida! Te llamaremos pronto.",

        // Write Us
        writeUsTitle: "Escríbenos",
        emailLabel: "Correo electrónico",
        messageLabel: "Mensaje",
        contactPlaceholder: "Contanos cómo podemos ayudarte...",
        send: "Enviar mensaje",
        successMessage: "Mensaje enviado. Revisá tu correo.",

        chat: "Chat en vivo"
    },

    // SOS Dialog
    sos: {
        title: "Líneas de Emergencia Nacionales",
        description: "Los siguientes botones te conectarán directamente con los servicios de emergencia del Estado (Policía, Bomberos, etc.). Estas líneas son públicas y no son operadas por Andanzas GO.",
        disclaimer: "Usá estas líneas solo en caso de emergencia real. Andanzas GO no gestiona estos servicios.",
        emergencyLine: "Línea Nacional 123 (Policía/Bomberos)",
        touristLine: "Policía de Turismo",
        understood: "Entendido",
    },

    // Privacy Banner
    privacyBanner: {
        text1: "Andanzas GO protege tus datos. Administra preferencias en",
        text2: "Configuración & Privacidad",
        review: "Revisar",
        accept: "Aceptar"
    },

    // News Panel
    noticias: {
        emptyTitle: "No hay noticias todavía.",
        emptyDescription: "Volvé más tarde para ver las últimas actualizaciones.",
        userReview: "Reseña de usuario",
        postedAt: "publicó en",
        announcement: "Anuncio",
        sitePost: "Publicación del sitio",
        justNow: "justo ahora",
        minutesAgo: "hace {{count}} min",
        hoursAgo: "hace {{count}} h",
        daysAgo: "hace {{count}} d",
    },

    // Mission Mode
    mission: {
        start: "INICIAR MISIÓN",
        briefing: "Informe de Misión",
        time: "TIEMPO",
        challenges: "DESAFÍOS",
        nextObjective: "SIGUIENTE OBJETIVO",
        goTo: "Dirigite a este lugar. Una vez allí, confirmá tu llegada para desbloquear el desafío.",
        imHere: "Ya estoy aquí",
        verifyGps: "Confirmar Llegada (GPS)",
        verifying: "Verificando GPS...",
        checkLocation: "Verificar mi Ubicación",
        gpsHint: "Debés estar a menos de 50 metros del punto.",
        activeChallenge: "Desafío Activo",
        earn: "Ganá {{points}} puntos",
        confirmAnswer: "Confirmar Respuesta",
        completed: "¡Completado!",
        pointsWon: "Puntos ganados",
        nextPoint: "Siguiente Punto",
        finishRoute: "Finalizar Ruta",
        cancel: "Cancelar Misión"
    },


};

const es = deepMerge(esMore, esBase) as typeof esBase & typeof esMore;

export type Translations = typeof es;

export default es;
