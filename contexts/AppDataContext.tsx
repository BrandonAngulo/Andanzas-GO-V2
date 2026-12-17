import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Site, Evento, Ruta, FeedItem, Insignia, LearnEntry } from '../types';
import { sitesService } from '../services/sites.service';
import { eventsService } from '../services/events.service';
import { routesService } from '../services/routes.service';
import { gamificationService } from '../services/gamification.service';
import { newsService } from '../services/news.service';
import { learningService } from '../services/learning.service';
import { useAuth } from './AuthContext';

interface AppDataContextType {
    sites: Site[];
    eventos: Evento[];
    rutasTematicas: Ruta[];
    allInsignias: Insignia[];
    feed: FeedItem[];
    learnEntries: LearnEntry[];
    isLoading: boolean;
    refreshData: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [sites, setSites] = useState<Site[]>([]);
    const [eventos, setEventos] = useState<Evento[]>([]);
    const [rutasTematicas, setRutasTematicas] = useState<Ruta[]>([]);
    const [allInsignias, setAllInsignias] = useState<Insignia[]>([]);
    const [feed, setFeed] = useState<FeedItem[]>([]);
    const [learnEntries, setLearnEntries] = useState<LearnEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isAuthenticated } = useAuth();

    /** Las historias cambian según haya cuenta o no (las cerradas llegan recortadas), así que se recargan al iniciar o cerrar sesión. */
    const loadLearnEntries = async () => {
        const l = await learningService.getForReader();
        const now = Date.now();
        setLearnEntries(l.filter((item: LearnEntry) => item.status === 'published' || item.status === undefined || (item.status === 'scheduled' && !!item.publish_at && new Date(item.publish_at).getTime() <= now)));
    };

    const loadStaticData = async (retryCount = 0) => {
        setIsLoading(true);

        try {
            // 1. Load critical data
            const [s, r, i, f] = await Promise.all([
                sitesService.getAll(),
                routesService.getAll(),
                gamificationService.getAllBadges(),
                newsService.getFeed()
            ]);

            // Filter out unpublished content so normal users (and even admins in public view) don't see drafts
            setSites(s.filter((item: Site) => item.status === 'published' || item.status === undefined));
            setRutasTematicas(r.filter((item: Ruta) => item.status === 'published' || item.publico === true));
            setAllInsignias(i);
            setFeed(f.filter((item: FeedItem) => item.status === 'published' || item.status === undefined));
            loadLearnEntries();

            // Retry if we only got local sites (fallback mode) and we haven't retried yet
            if (s.length <= 40 && retryCount < 2) {
                console.warn(`AppData: Only ${s.length} sites loaded. Retrying fetch in 2s...`);
                setTimeout(() => loadStaticData(retryCount + 1), 2000);
                return; // Exit current execution, let the retry handle state update
            }

        } catch (error) {
            console.error("Failed to load critical static data", error);
        }

        // 2. Load Events separately (tolerant failure)
        try {
            console.log("AppData: Requesting events...");
            const e = await eventsService.getAll();
            console.log("AppData: Events received:", e.length);
            setEventos(e.filter((item: Evento) => item.status === 'published' || item.status === undefined));
        } catch (evError) {
            console.error("AppData: Failed to load events safely", evError);
        }

        setIsLoading(false);
    };

    useEffect(() => {
        loadStaticData();
    }, []);

    useEffect(() => {
        loadLearnEntries();
    }, [isAuthenticated]);

    return (
        <AppDataContext.Provider value={{
            sites,
            eventos,
            rutasTematicas,
            allInsignias,
            feed,
            learnEntries,
            isLoading,
            refreshData: () => loadStaticData(0)
        }}>
            {children}
        </AppDataContext.Provider>
    );
};

export const useAppData = () => {
    const context = useContext(AppDataContext);
    if (!context) {
        throw new Error('useAppData must be used within an AppDataProvider');
    }
    return context;
};
