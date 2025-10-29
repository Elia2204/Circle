'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, Search, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/feed', icon: Home, label: 'Feed' },
  { href: '/chat', icon: MessageCircle, label: 'Chat' },
  { href: '/create', icon: PlusSquare, label: 'Create' },
  { href: '/search', icon: Search, label: 'Search' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 h-20 border-t border-white/10 bg-background/50 backdrop-blur-lg">
      <nav className="mx-auto grid h-full max-w-lg grid-cols-5 items-center">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-accent"
          >
            <item.icon
              className={cn(
                'h-6 w-6',
                pathname === item.href && 'text-accent'
              )}
            />
            <span
              className={cn(
                'text-xs font-medium',
                pathname === item.href && 'text-accent'
              )}
            >
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
    </footer>
  );
}
