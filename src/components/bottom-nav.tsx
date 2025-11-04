'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, Search, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/feed', icon: Home, label: 'Feed' },
  { href: '/search', icon: Search, label: 'Cerca' },
  { href: '/create', icon: PlusSquare, label: 'Crea' },
  { href: '/chat', icon: MessageCircle, label: 'Chat', isChat: true },
  { href: '/profile', icon: User, label: 'Profilo', isProfile: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 h-20 border-t border-white/10 bg-background/50 backdrop-blur-lg">
      <nav className="mx-auto grid h-full max-w-lg grid-cols-5 items-center">
        {navItems.map((item) => {
          let href = item.href;
          let isActive = pathname === item.href;

          if (item.isProfile) {
            href = user ? `/profile/${user.uid}` : '/login';
            isActive = pathname.startsWith('/profile');
          } else if (item.isChat) {
            // Chat link doesn't go anywhere specific from the nav, but can show active state
             isActive = pathname.startsWith('/chat');
             // Make the nav link go to the feed to avoid confusion, as there's no "chat list" page
             href = '/feed'; 
          }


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
