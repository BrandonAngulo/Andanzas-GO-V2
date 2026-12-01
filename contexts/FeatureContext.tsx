import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppFeature } from '../types';
import { dictionaryService, isFeaturePublic } from '../services/dictionary.service';

interface FeatureContextValue {
  dictionaryFeature: AppFeature | null;
  dictionaryVisible: boolean;
  loadingFeatures: boolean;
  refreshDictionaryFeature: () => Promise<void>;
}

const FeatureContext = createContext<FeatureContextValue | undefined>(undefined);

const FEATURE_CACHE_KEY = 'andanzas_feature_dictionary_v1';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Último estado conocido: si la consulta falla un instante, el diccionario no desaparece de la interfaz. */
const readCachedFeature = (): AppFeature | null => {
  try {
    const raw = localStorage.getItem(FEATURE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as AppFeature) : null;
  } catch {
    return null;
  }
};

export function FeatureProvider({ children }: React.PropsWithChildren): JSX.Element {
  const [dictionaryFeature, setDictionaryFeature] = useState<AppFeature | null>(readCachedFeature);
  const [loadingFeatures, setLoadingFeatures] = useState(true);

  const refreshDictionaryFeature = useCallback(async () => {
    // Reintenta: cortes momentáneos de red/Supabase no deben ocultar el diccionario.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const feature = await dictionaryService.getFeature();
        setDictionaryFeature(feature);
        try {
          if (feature) localStorage.setItem(FEATURE_CACHE_KEY, JSON.stringify(feature));
          else localStorage.removeItem(FEATURE_CACHE_KEY);
        } catch { /* sin almacenamiento: no pasa nada */ }
        setLoadingFeatures(false);
        return;
      } catch (error) {
        if (attempt === 2) console.error('No se pudo consultar la función del diccionario:', error);
        else await wait(600 * 2 ** attempt);
      }
    }
    // Tras agotar los reintentos se conserva el último estado conocido (no se pone en null).
    setLoadingFeatures(false);
  }, []);

  useEffect(() => { void refreshDictionaryFeature(); }, [refreshDictionaryFeature]);

  const value = useMemo(() => ({
    dictionaryFeature,
    dictionaryVisible: isFeaturePublic(dictionaryFeature),
    loadingFeatures,
    refreshDictionaryFeature,
  }), [dictionaryFeature, loadingFeatures, refreshDictionaryFeature]);

  return <FeatureContext.Provider value={value}>{children}</FeatureContext.Provider>;
}

export function useFeatures(): FeatureContextValue {
  const value = useContext(FeatureContext);
  if (!value) throw new Error('useFeatures must be used within a FeatureProvider');
  return value;
}
