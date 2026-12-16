import React from 'react';
import { cn } from '../../lib/utils';

const buttonVariants = {
  // Objetivo táctil mínimo 44px en tamaño por defecto; foco visible; sin sombras de color.
  base: 'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[0.875rem] text-sm font-semibold ring-offset-background transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:shrink-0',
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      warm: 'bg-warm text-warm-foreground shadow-sm hover:bg-warm/90',
      destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
      outline: 'border border-transparent bg-accent text-primary hover:bg-accent/70 dark:border-input dark:bg-card dark:text-foreground',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/70',
      ghost: 'text-foreground hover:bg-muted',
      link: 'text-primary underline-offset-4 hover:underline',
    },
    size: {
      default: 'h-11 px-5 py-2',
      sm: 'h-9 rounded-xl px-3.5 text-[0.8125rem]',
      lg: 'h-12 px-8 text-base',
      icon: 'h-11 w-11',
    },
  },
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonVariants.variants.variant;
  size?: keyof typeof buttonVariants.variants.size;
  asChild?: boolean;
  /** Muestra un indicador y bloquea el botón mientras se ejecuta una acción. */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', asChild = false, loading = false, disabled, children, ...props }, ref) => {
    if (asChild) {
      const child = React.Children.only(children);
      if (React.isValidElement(child)) {
        return React.cloneElement(child, {
          ...props,
          ref,
          className: cn(
            buttonVariants.base,
            buttonVariants.variants.variant[variant],
            buttonVariants.variants.size[size],
            className,
            (child.props as { className?: string; }).className
          ),
        } as any);
      }
      return <>{children}</>;
    }
    
    return (
      <button
        className={cn(
          buttonVariants.base,
          buttonVariants.variants.variant[variant],
          buttonVariants.variants.size[size],
          className
        )}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button };