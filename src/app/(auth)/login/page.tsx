import Link from 'next/link';
import { AuthCard } from '@/components/auth/auth-card';
import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  return (
    <AuthCard>
      <div className="flex flex-col items-center space-y-4 text-center">
        <Logo />
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your email below to login to your account
        </p>
      </div>
      <LoginForm />
      <p className="px-8 text-center text-sm text-muted-foreground">
        <Link
          href="/signup"
          className="underline underline-offset-4 hover:text-primary"
        >
          Don&apos;t have an account? Sign Up
        </Link>
      </p>
    </AuthCard>
  );
}
