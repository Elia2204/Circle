'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AuthCard } from '@/components/auth/auth-card';
import { SignupForm } from '@/components/auth/signup-form';
import { Logo } from '@/components/logo';
import { useUser } from '@/firebase';

export default function SignupPage() {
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
          Crea un account
        </h1>
        <p className="text-sm text-muted-foreground">
          Inserisci i tuoi dati qui sotto per creare il tuo account
        </p>
      </div>
      <SignupForm />
      <p className="px-8 text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="underline underline-offset-4 hover:text-primary"
        >
          Hai già un account? Accedi
        </Link>
      </p>
    </AuthCard>
  );
}
