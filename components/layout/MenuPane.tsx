import React from 'react';
import { Dialog, DialogContent, DialogHeading } from '../ui/dialog';

interface MenuPaneProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ElementType;
  children: React.ReactNode;
}

/**
 * Contenedor único de las entradas del menú (Ajustes, Ayuda, Sobre, Accesibilidad, Alianzas, Apóyanos):
 * en PC un panel a la derecha, en celular una hoja inferior. La pantalla de fondo no cambia.
 */
export const MenuPane: React.FC<MenuPaneProps> = ({ open, onClose, title, icon, children }) => (
  <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
    <DialogContent pane className="max-w-none sm:max-w-xl">
      <DialogHeading icon={icon} title={title} />
      <div data-menu-pane className="-mx-1">{children}</div>
    </DialogContent>
  </Dialog>
);

export default MenuPane;
