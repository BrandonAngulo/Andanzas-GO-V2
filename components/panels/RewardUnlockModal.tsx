import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';
import { AndiMark } from '../layout/AndiMark';
import ReactConfetti from 'react-confetti';

import { useI18n } from '../../i18n';
interface RewardUnlockModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rewardType: 'banner' | 'badge';
    rewardName: string;
    description: string;
    onActionClick?: () => void;
}

export const RewardUnlockModal: React.FC<RewardUnlockModalProps> = ({ 
    open, 
    onOpenChange, 
    rewardType, 
    rewardName, 
    description,
    onActionClick
}) => {
    const [showConfetti, setShowConfetti] = useState(false);
    const { t } = useI18n();

    useEffect(() => {
        if (open) {
            setShowConfetti(true);
            const timer = setTimeout(() => setShowConfetti(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[450px] text-center overflow-hidden">
                {showConfetti && (
                    <div className="absolute inset-0 pointer-events-none z-50">
                        <ReactConfetti width={450} height={450} recycle={false} numberOfPieces={200} />
                    </div>
                )}
                
                <DialogHeader className="flex flex-col items-center pt-4 pb-2">
                    <AndiMark size={92} pose="celebra" className="mb-2" />
                    <DialogTitle className="font-heading text-2xl font-semibold text-primary">{t('reward.new')}</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <h4 className="font-heading text-xl font-semibold">{rewardName}</h4>
                    <p className="text-muted-foreground">{description}</p>
                    
                    <div className="bg-accent p-4 rounded-xl text-sm text-left mt-6">
                        <p className="font-semibold mb-2">{t('reward.keepEarning')}</p>
                        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                            <li>{t('reward.tip1')}</li>
                            <li>{t('reward.tip2')}</li>
                            <li>{t('reward.tip3')}</li>
                            <li>{t('reward.tip4')}</li>
                        </ul>
                    </div>
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
                    <Button variant="outline" className="w-full sm:w-1/2" onClick={() => onOpenChange(false)}>
                        {t('mode.close')}
                    </Button>
                    <Button 
                        className="w-full sm:w-1/2"
                        onClick={() => {
                            onOpenChange(false);
                            if (onActionClick) setTimeout(onActionClick, 300);
                        }}
                    >
                        {t('reward.see')} <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
