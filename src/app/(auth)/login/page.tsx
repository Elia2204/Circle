'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AuthCard } from '@/components/auth/auth-card';
import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/logo';
import { useUser } from '@/firebase';

export default function LoginPage() {
  const { user, isUserLoading, isRedirectResultLoading } = useUser();
  const router = useRouter();

  const isLoading = isUserLoading || isRedirectResultLoading;

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/feed');
    }
  }, [user, isUserLoading, router]);

  if (isLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Caricamento...</p>
      </div>
    );
  }
  
  return (
    <AuthCard>
      <div className="flex flex-col items-center space-y-4 text-center">
        <Logo />
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Bentornato
        </h1>
        <p className="text-sm text-muted-foreground">
          Inserisci la tua email qui sotto per accedere al tuo account
        </p>
      </div>
      <LoginForm />
      <p className="px-8 text-center text-sm text-muted-foreground">
        <Link
          href="/signup"
          className="underline underline-offset-4 hover:text-primary"
        >
          Non hai un account? Registrati
        </Link>
      </p>
    </AuthCard>
  );
}
