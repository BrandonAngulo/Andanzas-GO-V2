import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';
import { Image as ImageIcon } from 'lucide-react';
import type { CategoryKey } from '../../lib/categories';
import { isIllustration, tintBackground } from '../../lib/tints';
import { getImageFallback } from '../../lib/route-media';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    fallbackSrc?: string;
    textFallback?: string;
    /** Categoría del sitio: da el fondo pastel a las ilustraciones (dirección C). */
    tint?: CategoryKey;
}

export const LazyImage: React.FC<LazyImageProps> = ({
    src,
    alt,
    className,
    fallbackSrc,
    textFallback,
    tint,
    style,
    loading = 'lazy',
    onLoad,
    onError,
    ...props
}) => {
    // State machine: 'loading' | 'loaded' | 'error'
    const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
    const [resolvedSrc, setResolvedSrc] = useState(src);
    const imgRef = useRef<HTMLImageElement>(null);

    // Reset status when src changes. Site cards with no source still receive a
    // category-safe editorial cover instead of rendering an empty error block.
    useEffect(() => {
        const initialSrc = src || fallbackSrc || (tint ? getImageFallback(src) : undefined);
        setResolvedSrc(initialSrc);
        setStatus(initialSrc ? 'loading' : 'error');
    }, [src, fallbackSrc, tint]);

    // Una imagen en caché puede terminar de cargar antes de que corra el efecto anterior (que la
    // devolvía a 'loading' y la dejaba en el esqueleto para siempre): se vuelve a comprobar aquí.
    useEffect(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) setStatus('loaded');
    }, [resolvedSrc]);

    const handleLoad: React.ReactEventHandler<HTMLImageElement> = (event) => {
        setStatus('loaded');
        onLoad?.(event);
    };

    const handleError: React.ReactEventHandler<HTMLImageElement> = (event) => {
        const effectiveFallback = fallbackSrc || (tint ? getImageFallback(resolvedSrc) : undefined);
        if (effectiveFallback && resolvedSrc !== effectiveFallback) {
            setResolvedSrc(effectiveFallback);
            setStatus('loading');
            return;
        }
        setStatus('error');
        onError?.(event);
    };

    const illustration = isIllustration(resolvedSrc);

    return (
        <div
            className={cn("relative overflow-hidden bg-muted isolate", className)}
            style={illustration ? { backgroundColor: tintBackground(tint) } : undefined}
        >
            {/* 1. Loading Skeleton */}
            {status === 'loading' && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted animate-pulse z-10">
                    <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
                </div>
            )}

            {/* 2. Error State (Creative Banner or Fallback) */}
            {status === 'error' && (
                <div className="absolute inset-0 h-full w-full z-20 flex flex-col">
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-paper p-3 text-center text-muted-foreground">
                        <ImageIcon className="h-7 w-7 opacity-60" aria-hidden="true" />
                        {textFallback && <span className="line-clamp-2 text-caption font-semibold text-foreground/80">{textFallback}</span>}
                    </div>
                </div>
            )}

            {/* 3. Real Image (Always rendered to trigger load/error events, hidden if error) */}
            {resolvedSrc && (
                <img
                    ref={imgRef}
                    src={resolvedSrc}
                    alt={alt}
                    loading={loading}
                    decoding="async"
                    onLoad={handleLoad}
                    onError={handleError}
                    className={cn(
                        "h-full w-full transition-opacity duration-500",
                        illustration ? 'object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl' : 'object-cover',
                        status === 'loaded' ? 'opacity-100' : 'opacity-0'
                    )}
                    style={{ ...(style || {}), ...(status === 'error' ? { display: 'none' } : {}) }}
                    {...props}
                />
            )}
        </div>
    );
};
