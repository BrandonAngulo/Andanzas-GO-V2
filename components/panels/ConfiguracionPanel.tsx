import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Button } from '../ui/button';
import { Moon, Sun, Monitor, Bell, Globe, Database, Trash2, Shield, ExternalLink, AlertTriangle, Loader2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';

interface ConfiguracionPanelProps {
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

const ConfiguracionPanel: React.FC<ConfiguracionPanelProps> = ({ theme, setTheme }) => {
    const { t, language, setLanguage } = useI18n();
    const { user, logout } = useAuth();

    // Delete Account State
    const [showDeleteModal, setShowDeleteModal] = React.useState(false);
    const [deletePassword, setDeletePassword] = React.useState('');
    const [deleteError, setDeleteError] = React.useState('');
    const [isDeleting, setIsDeleting] = React.useState(false);

    const handleClearCache = () => {
        localStorage.clear();
        window.location.reload();
    };

    const handleDeleteAccount = async () => {
        if (!user || (!user.email && !user.user_metadata.email)) {
            setDeleteError(t('config.noSePudobcf'));
            return;
        }
        setIsDeleting(true);
        setDeleteError('');

        try {
            // 1. Verify password
            const email = user.email || user.user_metadata.email;
            const { error: authError } = await supabase.auth.signInWithPassword({
                email: email,
                password: deletePassword
            });
            if (authError) throw new Error(t('config.contrasenaIncorrectaIntentalo05d'));

            // 2. Delete Profile Data (Soft delete or depend on RLS)
            // Note: Client cannot delete Auth User directly without Admin API. 
            // We delete the profile data to effectively wipe the user's existence in the app.
            const { error: dbError } = await supabase.from('profiles').delete().eq('id', user.id);
            if (dbError) throw new Error("Error eliminando datos: " + dbError.message);

            // 3. Logout
            await logout();
            window.location.reload();
        } catch (err: any) {
            console.error(err);
            setDeleteError(err.message || t('config.errorAlEliminarb24'));
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <ScrollArea className="h-full">
            <div className="mx-auto grid w-full max-w-[78rem] grid-cols-1 gap-4 p-3 md:grid-cols-2 md:p-5 [[data-menu-pane]_&]:!grid-cols-1">

                {/* Appearance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Sun className="h-4 w-4" /> {t('config.appearance')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium">{t('config.theme')}</label>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant={theme === 'light' ? 'default' : 'outline'}
                                    className="flex-1"
                                    onClick={() => setTheme('light')}
                                >
                                    <Sun className="h-4 w-4 mr-2" /> {t('config.light')}
                                </Button>
                                <Button
                                    variant={theme === 'dark' ? 'default' : 'outline'}
                                    className="flex-1"
                                    onClick={() => setTheme('dark')}
                                >
                                    <Moon className="h-4 w-4 mr-2" /> {t('config.dark')}
                                </Button>
                                <Button
                                    variant={theme === 'system' ? 'default' : 'outline'}
                                    className="flex-1"
                                    onClick={() => setTheme('system')}
                                >
                                    <Monitor className="h-4 w-4 mr-2" /> {t('config.system')}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Language */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Globe className="h-4 w-4" /> {t('config.language')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium">{t('language')}</label>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant={language === 'es' ? 'default' : 'outline'}
                                    className="flex-1 justify-start pl-4"
                                    onClick={() => setLanguage('es')}
                                >
                                    <span className="mr-2 text-lg">🇪🇸</span> {t('config.spanish')}
                                </Button>
                                <Button
                                    variant={language === 'en' ? 'default' : 'outline'}
                                    className="flex-1 justify-start pl-4"
                                    onClick={() => setLanguage('en')}
                                >
                                    <span className="mr-2 text-lg">🇺🇸</span> {t('config.english')}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications */}
                {/* Data */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Database className="h-4 w-4" /> {t('config.dataAndPrivacy')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-2">
                            <p className="text-xs text-muted-foreground mb-2">{t('config.siTenesProblemas033')}</p>
                            <Button variant="outline" size="sm" onClick={handleClearCache} className="w-full sm:w-auto">
                                <Database className="h-4 w-4 mr-2" /> {t('config.clearCache')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Legal */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Shield className="h-4 w-4" /> Legal
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 [[data-menu-pane]_&]:!grid-cols-1">
                            <Button variant="outline" className="h-auto justify-start whitespace-normal py-3 text-left" asChild>
                                <a href="/terms" target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-4 w-4 mr-2 text-muted-foreground" />
                                    {t('termsOfService') || "Términos de Servicio"}
                                </a>
                            </Button>
                            <Button variant="outline" className="h-auto justify-start whitespace-normal py-3 text-left" asChild>
                                <a href="/privacy" target="_blank" rel="noopener noreferrer">
                                    <Shield className="h-4 w-4 mr-2 text-muted-foreground" />
                                    {t('privacyPolicy') || "Política de Privacidad"}
                                </a>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Danger Zone */}
                {user && (
                    <Card className="border-destructive/20 bg-destructive/5">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2 text-destructive">
                                <AlertTriangle className="h-4 w-4" /> {t('config.eliminarCuenta85e')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 [[data-menu-pane]_&]:!flex-col [[data-menu-pane]_&]:!items-start">
                                <div className="text-sm text-muted-foreground">
                                    <p className="font-medium text-foreground">{t('config.eliminarCuentaPermanentementeeb0')}</p>
                                    <p>{t('config.estaAccionNo3da')}</p>
                                </div>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => setShowDeleteModal(true)}
                                >
                                    <Trash2 className="h-4 w-4 mr-2" /> {t('config.eliminarCuenta85e')}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
                <DialogContent className="sm:max-w-md border-destructive/20">
                    <DialogHeader>
                        <DialogTitle className="text-destructive flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5" /> {t('config.eliminarCuenta85e')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('config.paraContinuarPorfb9')}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t('config.contrasena6e7')}</label>
                            <Input
                                type="password"
                                value={deletePassword}
                                onChange={(e) => setDeletePassword(e.target.value)}
                                placeholder={t('config.confirmaTuContrasena7ac')}
                            />
                        </div>

                        {deleteError && (
                            <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4" />
                                {deleteError}
                            </div>
                        )}
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>{t('config.cancelar847')}</Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteAccount}
                            disabled={!deletePassword || isDeleting}
                        >
                            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t('config.confirmarEliminacion27b')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </ScrollArea>
    );
};

export default ConfiguracionPanel;
