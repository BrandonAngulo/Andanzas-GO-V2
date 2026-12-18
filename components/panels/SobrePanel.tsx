import React from 'react';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Instagram, Facebook, Globe, Heart, Sun, Map, Users, Info, Loader2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import Logo from '../layout/Logo';
import { institutionalService } from '../../services/institutional.service';
import { InstitutionalContent } from '../../types';
import { SupportUsModal } from './SupportUsModal';
import { AlliancesModal } from './AlliancesModal';

const SobrePanel: React.FC = () => {
    const { t } = useI18n();
    const [content, setContent] = React.useState<Record<string, InstitutionalContent>>({});
    const [loading, setLoading] = React.useState(true);
    const [isSupportModalOpen, setIsSupportModalOpen] = React.useState(false);
    const [isAlliancesModalOpen, setIsAlliancesModalOpen] = React.useState(false);

    React.useEffect(() => {
        const load = async () => {
            const data = await institutionalService.getAllContent();
            const contentMap: Record<string, InstitutionalContent> = {};
            data.forEach(item => contentMap[item.id] = item);
            setContent(contentMap);
            setLoading(false);
        };
        load();
    }, []);

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <ScrollArea className="h-full">
            <div className="mx-auto flex max-w-[78rem] flex-col gap-5 p-4 md:p-5">

                {/* Hero Section */}
                <div className="flex flex-col items-center justify-center rounded-3xl border bg-card py-10 shadow-sm">
                    <div className="mb-4 scale-150">
                        <Logo />
                    </div>
                    <Button
                        onClick={() => setIsSupportModalOpen(true)}
                        className="mt-6 gap-2"
                    >
                        <Heart className="h-5 w-5" aria-hidden="true" />
                        ¡Apóyanos!
                    </Button>
                </div>

                <div className="grid gap-4 lg:grid-cols-3 [[data-menu-pane]_&]:!grid-cols-1">
                    {/* Mission */}
                    <Card>
                        <CardHeader className="flex flex-row items-center gap-4 pb-2 pt-6">
                            <div className="grid h-11 w-11 place-items-center rounded-full bg-accent text-primary">
                                <Sun className="h-6 w-6" />
                            </div>
                            <CardTitle className="text-heading">{content['mission']?.title || t('about.missionTitle')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-label leading-relaxed text-muted-foreground whitespace-pre-wrap">
                                {content['mission']?.content_text || t('about.missionText')}
                            </p>
                        </CardContent>
                    </Card>

                    {/* What Is */}
                    <Card>
                        <CardHeader className="flex flex-row items-center gap-4 pb-2 pt-6">
                            <div className="grid h-11 w-11 place-items-center rounded-full bg-accent text-primary">
                                <Map className="h-6 w-6" />
                            </div>
                            <CardTitle className="text-heading">{content['what_is']?.title || t('about.whatIsTitle')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-label leading-relaxed text-muted-foreground whitespace-pre-wrap">
                                {content['what_is']?.content_text || t('about.whatIsText')}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Who Is */}
                    <Card>
                        <CardHeader className="flex flex-row items-center gap-4 pb-2 pt-6">
                            <div className="grid h-11 w-11 place-items-center rounded-full bg-accent text-primary">
                                <Users className="h-6 w-6" />
                            </div>
                            <CardTitle className="text-heading">{content['who_is']?.title || t('about.whoIsTitle')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-label leading-relaxed text-muted-foreground whitespace-pre-wrap">
                                {content['who_is']?.content_text || t('about.whoIsText')}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Footer */}
                <section className="text-center pt-6 pb-8 space-y-6">
                    <div className="flex flex-col items-center gap-4">
                        <Button asChild className="h-12 w-full max-w-sm">
                            <a href={content['website']?.content_text || "http://www.andanzascentrocultural.com"} target="_blank" rel="noopener noreferrer">
                                <Globe className="h-5 w-5 mr-2" />
                                {content['website']?.title || t('about.visitWebsite')}
                            </a>
                        </Button>

                        <div className="flex justify-center items-center gap-4">
                            <a href={content['instagram']?.content_text || "https://www.instagram.com/andanzas_centrocultural/"} target="_blank" rel="noopener noreferrer"
                                className="grid h-11 w-11 place-items-center rounded-full border bg-card text-foreground transition-colors hover:bg-accent"
                                aria-label="Instagram">
                                <Instagram className="h-5 w-5" />
                            </a>
                            <a href={content['facebook']?.content_text || "https://www.facebook.com/andanzascentrocultural"} target="_blank" rel="noopener noreferrer"
                                className="grid h-11 w-11 place-items-center rounded-full border bg-card text-foreground transition-colors hover:bg-accent"
                                aria-label="Facebook">
                                <Facebook className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground/50 uppercase tracking-widest mt-8">
                        <span>{t('about.projectOf')}</span>
                        <Heart className="h-3 w-3 fill-current text-warm" aria-hidden="true" />
                    </div>
                </section>
            </div>
            
            <SupportUsModal
                isOpen={isSupportModalOpen}
                onClose={() => setIsSupportModalOpen(false)}
                onOpenAlliances={() => { setIsSupportModalOpen(false); setTimeout(() => setIsAlliancesModalOpen(true), 150); }}
            />
            <AlliancesModal isOpen={isAlliancesModalOpen} onClose={() => setIsAlliancesModalOpen(false)} />
        </ScrollArea>
    );
};

export default SobrePanel;
