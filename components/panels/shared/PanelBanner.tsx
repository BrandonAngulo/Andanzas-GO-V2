import React, { useEffect, useState } from 'react';
import { bannerService, Banner } from '../../../services/banner.service';
import { imagePositionStyle } from '../../shared/ImagePositioner';
import { AndiGuia } from '../../shared/AndiGuia';
import { cn } from '../../../lib/utils';
import { useI18n } from '../../../i18n';

interface PanelBannerProps {
    panelKey: string;
    defaultImage: string;
    /** Se conserva por compatibilidad: la cabecera ya no pinta un ícono de color por panel. */
    icon?: React.ReactNode;
    /** Título y subtítulo por idioma; se usan cuando el admin no definió un texto en `app_banners`. */
    defaultTitle: string;
    defaultSubtitle: string;
    /** Compatibilidad: la tipografía y el color de la cabecera salen del sistema de diseño. */
    titleClassName?: string;
    gradientClass?: string;
    andiMessage?: string;
    andiTitle?: string;
    andiActionLabel?: string;
    children?: React.ReactNode;
    /** Margen horizontal externo; se alinea con el gutter del panel. */
    marginClass?: string;
    compact?: boolean;
}

/**
 * Cabecera de panel del sistema de diseño: una superficie de tinta, una sola jerarquía de texto y la
 * ilustración del panel a la derecha. El admin puede cambiar imagen y textos desde
 * `app_banners`.
 */
export const PanelBanner: React.FC<PanelBannerProps> = ({
    panelKey,
    defaultImage,
    defaultTitle,
    defaultSubtitle,
    andiMessage,
    andiTitle,
    andiActionLabel,
    children,
    marginClass = 'mx-2',
    compact = false,
}) => {
    const { language } = useI18n();
    const [bgImage, setBgImage] = useState(defaultImage);
    const [banner, setBanner] = useState<Banner | null>(null);

    useEffect(() => {
        let active = true;
        const fetchBanner = async () => {
            const data = await bannerService.getBanner(panelKey);
            if (!active) return;
            setBanner(data);
            if (data?.image_url && data.is_active) setBgImage(data.image_url);
        };
        fetchBanner();
        return () => { active = false; };
    }, [panelKey]);

    const overrideTitle = banner && banner.is_active ? (language === 'es' ? banner.title_es : banner.title_en || banner.title_es) : undefined;
    const overrideSubtitle = banner && banner.is_active ? (language === 'es' ? banner.subtitle_es : banner.subtitle_en || banner.subtitle_es) : undefined;

    const title = overrideTitle && overrideTitle.trim() ? overrideTitle : defaultTitle;
    const subtitle = overrideSubtitle && overrideSubtitle.trim() ? overrideSubtitle : defaultSubtitle;

    return (
        <header
            className={cn(
                'relative mb-4 overflow-hidden rounded-2xl bg-ink text-ink-foreground',
                marginClass === 'mx-2' ? 'mx-0 sm:mx-2' : marginClass
            )}
        >
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5">
                {/* La ilustración es oscura a la izquierda: la máscara la funde con la superficie de tinta. */}
                <img
                    src={bgImage}
                    alt=""
                    className="h-full w-full object-cover object-right opacity-50 [-webkit-mask-image:linear-gradient(to_right,transparent,black_90%)] [mask-image:linear-gradient(to_right,transparent,black_90%)] sm:opacity-100 sm:[-webkit-mask-image:linear-gradient(to_right,transparent,black_55%)] sm:[mask-image:linear-gradient(to_right,transparent,black_55%)]"
                    style={banner?.image_position ? imagePositionStyle(banner.image_position) : undefined}
                />
            </div>

            <div className={cn('relative z-10', compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7')}>
                <div className="max-w-xl">
                    <h2 className="text-balance text-title text-ink-foreground sm:text-display">{title}</h2>
                    <p className="mt-2 text-body text-ink-foreground/80">{subtitle}</p>
                </div>
                {/* El contenido interno (p. ej. categorías) usa todo el ancho, no el del texto. */}
                {children && <div className="mt-4 w-full">{children}</div>}
            </div>

            {andiMessage && (
                <div className="absolute bottom-3 right-3 z-20 md:bottom-5 md:right-6">
                    <AndiGuia message={andiMessage} title={andiTitle} actionLabel={andiActionLabel} variant="tip" />
                </div>
            )}
        </header>
    );
};
