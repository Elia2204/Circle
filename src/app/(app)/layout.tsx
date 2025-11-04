import type { ReactNode } from 'react';
import { BottomNav } from '@/components/bottom-nav';
import { AuthGuard } from '@/firebase';
import { Header } from '@/components/header';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className='flex min-h-screen flex-col'>
        <Header />
        <main className='flex-1 pb-24'>{children}</main>
        <BottomNav />
      </div>
    </AuthGuard>
  );
}
