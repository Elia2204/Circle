import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function AuthCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'w-full max-w-sm space-y-6 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-lg animate-in fade-in-0 duration-500',
        className
      )}
    >
      {children}
    </div>
  );
}
