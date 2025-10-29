'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, Search, Settings, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/feed', icon: Home, label: 'Feed' },
  { href: '/search', icon: Search, label: 'Search' },
  { href: '/create', icon: PlusSquare, label: 'Create' },
  { href: '/chat', icon: MessageCircle, label: 'Chat' },
  { href: '/profile', icon: User, label: 'Profile', isProfile: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 h-20 border-t border-white/10 bg-background/50 backdrop-blur-lg">
      <nav className="mx-auto grid h-full max-w-lg grid-cols-5 items-center">
        {navItems.map((item) => {
          const href = item.isProfile ? `/profile/${user?.uid}` : item.href;
          const isActive = item.isProfile ? pathname.startsWith('/profile') : pathname === item.href;

          return (
            <Link
              key={item.label}
              href={href}
              className="flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary"
            >
              <item.icon
                className={cn(
                  'h-6 w-6',
                  isActive && 'text-primary'
                )}
              />
              <span
                className={cn(
                  'text-xs font-medium',
                  isActive && 'text-primary'
                )}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </footer>
  );
}
