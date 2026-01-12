import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ 
  className, 
  variant = 'primary', 
  size = 'md',
  ...props 
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        {
          'bg-slate-900 text-slate-50 hover:bg-slate-900/90': variant === 'primary',
          'bg-slate-100 text-slate-900 hover:bg-slate-100/80': variant === 'secondary',
          'border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900': variant === 'outline',
          'hover:bg-slate-100 hover:text-slate-900': variant === 'ghost',
          'bg-red-500 text-slate-50 hover:bg-red-500/90': variant === 'destructive',
        },
        {
          'h-8 px-3 text-sm': size === 'sm',
          'h-10 px-4 py-2': size === 'md',
          'h-11 px-8': size === 'lg',
        },
        className
      )}
      {...props}
    />
  );
}