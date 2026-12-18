import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { ArrowLeft, FileText } from "lucide-react";
import { LegalDocumentViewer } from "./LegalDocumentViewer";

import { useI18n } from '../../i18n';
export default function TermsOfService() {
    const { t } = useI18n();
    const goBack = () => {
        window.history.pushState({}, '', '/');
        window.location.reload();
    };

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={goBack} className="mb-4">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    {t('legal.volverALaa8f')}
                </Button>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <FileText className="h-6 w-6 text-primary" />
                            </div>
                            <CardTitle className="text-2xl">{t('legal.terminosDeServicio5a6')}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <LegalDocumentViewer 
                            documentType="terms_of_service" 
                            fallbackContent={
                                <div className="p-6 text-center text-muted-foreground">
                                    {t('legal.noSePudieron4ba')}
                                </div>
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
