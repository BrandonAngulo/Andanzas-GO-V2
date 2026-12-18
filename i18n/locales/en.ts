
import enMore from './en.more';
import { deepMerge } from './deepMerge';

const enBase = {
    // General
    loading: "Loading...",
    close: "Close",
    seeMore: "See more",
    seeLess: "See less",
    save: "Save",
    saving: "Saving...",
    share: "Share",
    delete: "Delete",
    edit: "Edit",
    cancel: "Cancel",
    send: "Send",
    shareText: "Discover Cali with Andanzas GO! An app to explore the city's culture.",
    shareNotSupported: "The share feature is not supported by your browser.",
    termsOfService: "Terms of Service",
    privacyPolicy: "Privacy Policy",
    loginTitle: "Login / Register",

    // Header
    openMenu: "Open menu",
    nav: {
        today: "Today",
        discover: "Discover",
        map: "Map",
        explore: "Sites",
        routes: "Routes",
        news: "News",
        events: "Events",
        games: "Play",
        aprende: "Learn",
        places: "Places",
        agenda: "Agenda",
        learn: "Learn",
    },
    searchPlaceholder: "Search museums, theaters, murals…",
    ai: "AI",
    accessibility: "Accessibility",
    focusModeOn: "Activate focus mode",
    focusModeOff: "Deactivate focus mode",

    // Panels
    panelTitles: {
        hoy: "Today in Cali",
        mapa: "Live Map",
        explorar: "Places",
        aprender: "Learn",
        eventos: "Events",
        tendencias: "Trends",
        favoritos: "Favoritos",
        reseñas: "My Reviews",
        rutas: "My Routes",
        perfil: "My Profile",
        configuracion: "Settings",
        sobre: "About Andanzas GO",
        soporte: "Support",
        noticias: "News & Updates",
        juegos: "Play Zone",
        diccionario: "Slang & Culture Dictionary",
        publica: "Publish on Andanzas",
        admin: "Admin Dashboard"
    },

    // Contextual per-panel explanations (the "?" icon next to the title)
    panelInfo: {
        mapa: {
            title: "The live map",
            body: [
                "An interactive map of Cali's cultural sites: museums, theaters, murals, churches, libraries and more.",
                "Use the filters to narrow by category, rating or accessibility, and tap a pin to see a place's details.",
                "With the \"Live / Create Route\" button you can build your own tour or follow a guided route step by step."
            ]
        },
        favoritos: {
            title: "Your favorites",
            body: [
                "The sites you marked with a heart are saved here.",
                "Use them as your personal list to come back quickly or build a route your way."
            ]
        },
        reseñas: {
            title: "My reviews",
            body: [
                "All the opinions and ratings you have left on sites, in one place.",
                "Your contributions help the community and earn points for your profile."
            ]
        },
        tendencias: {
            title: "Trends",
            body: [
                "What's buzzing in the city right now: the sites and plans most visited and talked about by the community."
            ]
        },
        noticias: {
            title: "News & updates",
            body: [
                "Announcements, cultural news and messages from the Andanzas team.",
                "Find out about new events, routes and app features."
            ]
        },
        diccionario: {
            title: "Slang & Culture Dictionary",
            body: [
                "A glossary of local slang and culture, organised into chapters by territory.",
                "The first chapter is caleñidad; pick a chapter to explore its words.",
                "Tap any highlighted word in the app to learn what it means."
            ]
        },
        perfil: {
            title: "Your profile",
            body: [
                "Your Andanzas notebook: level, points, badges, stamps, routes and contributions.",
                "Complete your profile to save routes, earn rewards and personalize your experience."
            ]
        }
    },

    // Explanation of the points / economy system in the profile
    economyHelp: {
        title: "Your progress in Andanzas",
        intro: "Everything you do in the app counts. Here's how your progress works:",
        levelTitle: "Level & XP",
        levelBody: "You earn experience (XP) through your activity and level up, from \"Novice Explorer\" to \"Legend of Cali\". Your level shows next to your avatar.",
        pointsTitle: "Andanzas Points",
        pointsBody: "Your main explorer score, reflecting everything you have toured and contributed.",
        coinsTitle: "Coins & Gems",
        coinsBody: "Rewards you accumulate through your activity in the app.",
        earnTitle: "How to earn points and rewards",
        earn: [
            "Complete guided routes",
            "Leave reviews on the sites you visit",
            "Play trivia and challenges in the Play Zone",
            "Attend cultural events",
            "Save sites to favorites",
            "Share your discoveries"
        ],
        soonLabel: "Coming soon",
        soonBody: "You'll be able to redeem your Coins and Gems for exclusive benefits and experiences."
    },

    // Map
    createRoute: "Create route",
    myLocation: "My location",
    locating: "Locating…",
    adjustToResults: "Fit to results",
    filter: "Filter",
    categories: "Categories",
    clear: "Clear",
    noPlacesFound: "No places to show.",
    mappedSites: "{{count}} sites on map",
    showAll: "Show all",

    // Sidebar
    menu: "Menu",
    arExperiences: "AR Experiences",
    exploreArMural: "Explore murals in AR",
    activateImmersiveGuide: "Activate immersive guide",
    logOutTitle: "Log Out",
    logOutButton: "Exit",

    // Profile Panel
    profile: {
        level: "Level",
        noviceExplorer: "Novice Explorer",
        culturePoints: "Culture Points",
        myStats: "My Statistics",
        favorites: "Favorites",
        reviews: "Reviews",
        routesCreated: "Routes Created",
        routesInProgress: "Routes in Progress",
        routesCompleted: "Routes Completed",
        badges: "Badges",
        viewBadgeCollection: "View my Badge Collection",
        accountSettings: "Account Settings",
        username: "Username",
        email: "Email Address",
        notSpecified: "Not specified",
        culturalInterests: "Cultural Interests",
        interests: "Interests",
        interestsPlaceholder: "Salsa, museums, urban art…",
        enableNotifications: "Enable notifications",
        saveChanges: "Save Changes",
    },

    // Configuration Panel
    config: {
        appearance: "Appearance",
        theme: "Theme",
        light: "Light",
        dark: "Dark",
        system: "System",
        language: "Language",
        spanish: "Spanish",
        english: "English",
        notifications: "Notifications",
        pushNotifications: "Push Notifications",
        emailNotifications: "Emails",
        dataAndPrivacy: "Data & Privacy",
        clearCache: "Clear local cache",
        cacheCleared: "Cache cleared",
    },

    // Accessibility Menu
    accessibilityOptions: "Accessibility Options",
    fontSize: "Font Size",
    lineHeight: "Line Spacing",
    highContrast: "High Contrast",
    grayscale: "Grayscale",
    resetOptions: "Reset Options",
    language: "Language",
    fontLabels: {
        small: "Small",
        normal: "Normal",
        large: "Large"
    },

    // Bottom Nav
    bottomNav: {
        today: "Today",
        map: "Map",
        explore: "Discover",
        routes: "Routes",
        games: "Play",
        favs: "Favs",
        profile: "Profile"
    },

    // Right Rail
    rightRail: {
        smartSuggestions: "Smart suggestions",
        recommendedByAndanzas: "Recommended by Andanzas GO",
        recommendedRoute: "Recommended: <b>Modern Art Route</b> today 4:00 pm near you.",
        eventSuggestion: "💃 Event: <b>Open Salsa Class</b> 800m away · 6:30 pm.",
        ticketSuggestion: "🎟️ Tip: Buy your <b>Latin Cycle</b> tickets with a discount.",
        activateAi: "Activate AI to see personalized recommendations.",
        visits: "visits"
    },

    // Add Review
    addReview: {
        writeReview: "Write a review",
        reviewFor: "Review for: {{siteName}}",
        rating: "Rating",
        yourExperience: "Your experience (max 600 characters)",
        placeholder: "What did you like? What could be improved?",
        photos: "Photos (up to 3)",
    },

    // Full View
    fullView: {
        remove: "Remove",
        save: "Save",
        viewOnMap: "View on map",
        addToRoute: "Add to route",
        culturalImportance: "Cultural Importance",
        recognitions: "Recognitions",
        historicalFacts: "Historical Facts",
        funFacts: "Fun Facts",
        estimatedDuration: "Estimated duration: {{duration}} minutes",
        routePoints: "Route points",
        mustSeeRecommendations: "Must-See Recommendations",
        startRoute: "Start Route",
        completeRoute: "Complete Route",
        routeCompleted: "Route Completed!",
        viewRouteOnMap: "View route on map",
    },

    // Favorites Panel
    favorites: {
        emptyTitle: "You don't have any favorites yet.",
        emptyDescription: "Save places from the map or events.",
        removeAria: "Remove from favorites",
    },

    // Reviews Panel
    reviews: {
        emptyTitle: "You haven't written any reviews yet.",
        emptyDescription: "Add them from the place details.",
    },

    // Routes Panel
    routes: {
        suggestedRoutes: "Suggested routes",
        myRoutes: "My routes",
        createOwnRoute: "Create own route",
        emptyMyRoutes: "You haven't created any routes yet. Create one in the 'Create own route' tab!",
        points: "points",
        minutes: "min",
        public: "Public",
        private: "Private",
        newCustomRoute: "New custom route",
        newRouteDescription: "Search and add points of interest to build your tour.",
        searchPlaceholder: "Search for a point of interest...",
        noSitesFound: "No sites found.",
        addedPoints: "Added points ({{count}})",
        noPointsAdded: "You haven't added any points yet.",
        remove: "Remove",
        routeName: "Route name",
        routeNamePlaceholder: "e.g., My downtown tour",
        routeDescription: "Description (optional, max 100 words)",
        routeDescriptionPlaceholder: "Add a brief description of your route...",
        saveRoute: "Save Route",
        deleteConfirmTitle: "Confirm Deletion",
        deleteConfirmDescription: "Are you sure you want to delete the route \"{{routeName}}\"? This action cannot be undone.",
        editRouteTitle: "Edit Route",
        editRouteDescription: "Modify the name and description of your route.",
        saveChanges: "Save Changes",
        completed: "Completed!",
        start: "Start"
    },

    // Guided Route Modal
    guidedRoute: {
        point: "Point",
        of: "of",
        testYourKnowledge: "Test your knowledge!",
        checkAnswer: "Check Answer",
        correct: "Correct!",
        funFact: "Must-See Fun Fact:",
        explorerChallenge: "Explorer's Challenge:",
        previous: "Previous",
        next: "Next",
        error: "We could not load information for this point.",
        imHere: "Take Challenge",
        activeRoute: "Active Route",
        reviewPrompt: "What did you think of this place? Share your adventure.",
        cancel: "Cancel Route"
    },

    // Insignias Modal
    insignias: {
        title: "Hall of Fame",
        description: "Collect badges by exploring, creating, and sharing!",
        earned: "Your Collection",
        locked: "To Discover",
        progress: "Total Progress",
        howToEarn: "How to earn?",
        congrats: "Achieved!"
    },

    // Notificacions Panel
    notifications: {
        title: "Notifications",
        markAllAsRead: "Mark all as read",
        noNotifications: "You have no notifications.",
        read: "Read",
    },

    // Eventos Panel
    eventosFilters: {
        all: "All",
        today: "Today",
        week: "This Week",
        category: "Category",
        allCategories: "All categories",
        noEvents: "No events found with the selected filters."
    },

    // Sobre Panel
    about: {
        missionTitle: "Our Mission",
        missionText: "To connect people—residents and visitors of Cali—with the cultural soul of the city, democratizing access to art, history, and community expressions. We seek to make the invisible visible, bringing everyone closer to the living heritage that makes Cali a territory as diverse as it is powerful.",
        whatIsTitle: "What is Andanzas GO?",
        whatIsText: "Andanzas GO is a Progressive Web Platform (PWA) that functions as a living map of Cali's culture. Through an intuitive and accessible interface, it allows users to discover cultural sites, tour symbolic territories, listen to community stories, and explore hidden memories among streets, murals, libraries, theaters, cultural houses, and much more.",
        whoIsTitle: "Who is behind the project?",
        whoIsText: "Andanzas GO is an original creation of Andanzas Centro Cultural, an artistic and pedagogical collective based in Cali that promotes social transformation processes through art, culture, and community education.",
        projectOf: "A project by Andanzas Centro Cultural",
        visitWebsite: "Visit our website",
    },

    // Soporte Panel
    support: {
        helpCenter: "Help Center",
        contactSupport: "Contact Support",
        faq: "Frequently Asked Questions",
        faq1_q: "How do I create a custom route?",
        faq1_a: "Go to the 'My Routes' panel, use the 'New Route' builder to add points of interest from the map or the quick list, give it a name, and save it.",
        faq2_q: "Can I use the app without an internet connection?",
        faq2_a: "Yes, Andanzas GO is a PWA (Progressive Web App). You can access the map and your saved routes offline. Features that require real-time data, like search or new events, will not be available.",
        faq3_q: "How are 'Culture Points' calculated?",
        faq3_a: "You earn points by visiting places, writing reviews, completing routes, and sharing your discoveries. The more you explore, the more points you accumulate!",
        faq4_q: "Is my location data private?",
        faq4_a: "Absolutely. Your location is only used for features like 'Near You' or 'My Location' on the map and is not shared with third parties. Check our 'Privacy Preferences' in your profile for more control.",
        moreHelp: "Need more help?",

        // Call Me Back
        callMeBackTitle: "Call me back?",
        callMeBackDesc: "Leave us your details and we will contact you within the next 48 hours.",
        nameLabel: "Name",
        phoneLabel: "Phone",
        reasonLabel: "Reason",
        requestCallback: "Request Call",
        successCallback: "Request received! We'll call you soon.",

        // Write Us
        writeUsTitle: "Write to us",
        emailLabel: "Email Address",
        messageLabel: "Message",
        contactPlaceholder: "Tell us how we can help you...",
        send: "Send message",
        successMessage: "Message sent. Check your email.",

        chat: "Live Chat"
    },

    // SOS Dialog
    sos: {
        title: "National Emergency Lines",
        description: "The following buttons will connect you directly with government emergency services (Police, Firefighters, etc.). These lines are public and are NOT operated by Andanzas GO.",
        disclaimer: "Use these lines only in case of a real emergency. Andanzas GO does not manage these services.",
        emergencyLine: "National Emergency 123",
        touristLine: "Tourist Police",
        understood: "Understood",
    },

    // Privacy Banner
    privacyBanner: {
        text1: "Andanzas GO protects your data. Manage preferences in",
        text2: "Settings & Privacy",
        review: "Review",
        accept: "Accept"
    },

    // News Panel
    noticias: {
        emptyTitle: "No news yet.",
        emptyDescription: "Check back later for the latest updates.",
        userReview: "User review",
        postedAt: "posted at",
        announcement: "Announcement",
        sitePost: "Site post",
        justNow: "just now",
        minutesAgo: "{{count}}m ago",
        hoursAgo: "{{count}}h ago",
        daysAgo: "{{count}}d ago",
    },

    // Mission Mode
    mission: {
        start: "START MISSION",
        briefing: "Mission Briefing",
        time: "TIME",
        challenges: "CHALLENGES",
        nextObjective: "NEXT OBJECTIVE",
        goTo: "Proceed to this location. Once there, confirm your arrival to unlock the challenge.",
        imHere: "I'm Here",
        verifyGps: "Confirm Arrival (GPS)",
        verifying: "Verifying GPS...",
        checkLocation: "Check my Location",
        gpsHint: "You must be within 50 meters of the point.",
        activeChallenge: "Active Challenge",
        earn: "Earn {{points}} points",
        confirmAnswer: "Confirm Answer",
        completed: "Completed!",
        pointsWon: "Points earned",
        nextPoint: "Next Point",
        finishRoute: "Finish Route",
        cancel: "Cancel Mission"
    },


};

const en = deepMerge(enMore, enBase) as typeof enBase & typeof enMore;

export default en;
