import React from 'react';
import { Dialog, DialogContent, DialogHeading } from '../ui/dialog';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Type, Rows, Contrast, Palette, RefreshCcw, Languages, Accessibility } from 'lucide-react';
import { useI18n } from '../../i18n';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

interface AccessibilitySettings {
  fontSize: number;
  lineHeight: number;
  highContrast: boolean;
  grayscale: boolean;
}

interface AccessibilityMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: AccessibilitySettings;
  onSettingsChange: React.Dispatch<React.SetStateAction<AccessibilitySettings>>;
  onReset: () => void;
}

const AccessibilityMenu: React.FC<AccessibilityMenuProps> = ({ open, onOpenChange, settings, onSettingsChange, onReset }) => {
  const { language, setLanguage, t } = useI18n();
  const { theme, setTheme } = useTheme();

  const handleSettingChange = <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => {
    onSettingsChange(prev => ({ ...prev, [key]: value }));
  };
  
  const increaseFontSize = () => handleSettingChange('fontSize', Math.min(settings.fontSize + 0.1, 1.5));
  const decreaseFontSize = () => handleSettingChange('fontSize', Math.max(settings.fontSize - 0.1, 0.8));
  
  const increaseLineHeight = () => handleSettingChange('lineHeight', Math.min(settings.lineHeight + 0.1, 1.5));
  const decreaseLineHeight = () => handleSettingChange('lineHeight', Math.max(settings.lineHeight - 0.1, 0.9));
  
  const getLabel = (value: number) => {
      if (value < 0.95) return t('fontLabels.small');
      if (value > 1.05) return t('fontLabels.large');
      return t('fontLabels.normal');
  }

  const row = 'flex min-h-12 items-center justify-between gap-3';
  const label = 'flex items-center gap-2.5 text-label font-medium';
  const stepper = 'h-9 w-9 p-0';

  const Stepper: React.FC<{ value: number; onMinus: () => void; onPlus: () => void; minusLabel: string; plusLabel: string }> = ({ value, onMinus, onPlus, minusLabel, plusLabel }) => (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="sm" className={stepper} onClick={onMinus} aria-label={minusLabel}>-</Button>
      <span className="w-16 text-center text-caption text-muted-foreground">{getLabel(value)}</span>
      <Button variant="outline" size="sm" className={stepper} onClick={onPlus} aria-label={plusLabel}>+</Button>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent pane className="max-w-md">
        <DialogHeading icon={Accessibility} title={t('accessibilityOptions')} description={language === 'es' ? 'Ajusta la app a tu comodidad.' : 'Adjust the app to your comfort.'} />
        <div className="divide-y">
          <div className={row}>
            <span className={label}><Languages className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('language')}</span>
            <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
              <Button variant={language === 'es' ? 'default' : 'ghost'} size="sm" className="h-8 px-3" onClick={() => setLanguage('es')}>Español</Button>
              <Button variant={language === 'en' ? 'default' : 'ghost'} size="sm" className="h-8 px-3" onClick={() => setLanguage('en')}>English</Button>
            </div>
          </div>

          <div className={row}>
            <span className={label}><Type className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('fontSize')}</span>
            <Stepper value={settings.fontSize} onMinus={decreaseFontSize} onPlus={increaseFontSize} minusLabel="Disminuir tamaño de fuente" plusLabel="Aumentar tamaño de fuente" />
          </div>

          <div className={row}>
            <span className={label}><Rows className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('lineHeight')}</span>
            <Stepper value={settings.lineHeight} onMinus={decreaseLineHeight} onPlus={increaseLineHeight} minusLabel="Disminuir interlineado" plusLabel="Aumentar interlineado" />
          </div>

          <div className={row}>
            <label htmlFor="high-contrast-switch" className={label}><Contrast className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('highContrast')}</label>
            <Switch id="high-contrast-switch" checked={settings.highContrast} onChange={(e) => handleSettingChange('highContrast', e.target.checked)} />
          </div>

          <div className={row}>
            <label htmlFor="grayscale-switch" className={label}><Palette className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('grayscale')}</label>
            <Switch id="grayscale-switch" checked={settings.grayscale} onChange={(e) => handleSettingChange('grayscale', e.target.checked)} />
          </div>

          <div className={row}>
            <label htmlFor="dark-mode-switch" className={label}><Contrast className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{language === 'es' ? 'Modo oscuro' : 'Dark mode'}</label>
            <Switch id="dark-mode-switch" checked={theme === 'dark'} onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} />
          </div>
        </div>

        <Button variant="ghost" className="mt-3 w-full" onClick={onReset}>
          <RefreshCcw className="mr-2 h-4 w-4" aria-hidden="true" />
          {t('resetOptions')}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AccessibilityMenu;
