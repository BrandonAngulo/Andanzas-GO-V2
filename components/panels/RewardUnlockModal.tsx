import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';
import { AndiMark } from '../layout/AndiMark';
import ReactConfetti from 'react-confetti';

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
                    <AndiMark size={92} className="mb-2" />
                    <DialogTitle className="font-heading text-2xl font-semibold text-primary">¡Nuevo reconocimiento!</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <h4 className="font-heading text-xl font-semibold">{rewardName}</h4>
                    <p className="text-muted-foreground">{description}</p>
                    
                    <div className="bg-accent p-4 rounded-xl text-sm text-left mt-6">
                        <p className="font-semibold mb-2">¿Cómo seguir ganando?</p>
                        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                            <li>Guardá rutas en "Por Andar"</li>
                            <li>Deja reseñas en tus sitios favoritos</li>
                            <li>Completá rutas y desafíos</li>
                            <li>Ganá puntos para subir de nivel</li>
                        </ul>
                    </div>
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
                    <Button variant="outline" className="w-full sm:w-1/2" onClick={() => onOpenChange(false)}>
                        Cerrar
                    </Button>
                    <Button 
                        className="w-full sm:w-1/2"
                        onClick={() => {
                            onOpenChange(false);
                            if (onActionClick) setTimeout(onActionClick, 300);
                        }}
                    >
                        Ver mi premio <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
