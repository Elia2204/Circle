'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useAuth, initiateEmailSignUp, initiateGoogleSignIn } from '@/firebase';

const formSchema = z
  .object({
    email: z.string().email({ message: 'Please enter a valid email.' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export function SignupForm() {
  const auth = useAuth();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    initiateEmailSignUp(auth, values.email, values.password);
    router.push('/feed');
  }

  function onGoogleSignIn() {
    initiateGoogleSignIn(auth);
  }

  return (
    <div className="grid gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="name@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full">
            Create account
          </Button>
        </form>
      </Form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or sign up with
          </span>
        </div>
      </div>
      <Button variant="outline" type="button" onClick={onGoogleSignIn}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          className="mr-2 h-4 w-auto"
          aria-hidden="true"
          focusable="false"
          role="img"
          fill="none"
        >
          <g clipPath="url(#clip0_303_14)">
            <path
              fill="#4285F4"
              d="M15.34 8.18182C15.34 7.63636 15.2955 7.13636 15.2045 6.63636H8V9.63636H12.0227C11.8227 10.5 11.2364 11.2273 10.4227 11.7273V13.6818H12.95C14.4636 12.3182 15.34 10.4091 15.34 8.18182Z"
            />
            <path
              fill="#34A853"
              d="M8 16C10.3364 16 12.2818 15.2273 13.65 14.0455L11.1273 12.0909C10.3364 12.6364 9.28182 12.9545 8 12.9545C5.76364 12.9545 3.91818 11.4545 3.19545 9.5H0.636364V11.4545C1.98182 14.1818 4.76364 16 8 16Z"
            />
            <path
              fill="#FBBC05"
              d="M3.19545 9.5C3.04545 9.04545 2.95455 8.54545 2.95455 8C2.95455 7.45455 3.04545 6.95455 3.19545 6.5V4.54545H0.636364C-0.218182 6.22727 -0.218182 9.77273 0.636364 11.4545L3.19545 9.5Z"
            />
            <path
              fill="#EA4335"
              d="M8 3.04545C9.42727 3.04545 10.6 3.54545 11.55 4.45455L13.7273 2.27273C12.2273 0.863636 10.2273 0 8 0C4.76364 0 1.98182 1.81818 0.636364 4.54545L3.19545 6.5C3.91818 4.54545 5.76364 3.04545 8 3.04545Z"
            />
          </g>
          <defs>
            <clipPath id="clip0_303_14">
              <rect width="16" height="16" fill="white" />
            </clipPath>
          </defs>
        </svg>
        Google
      </Button>
    </div>
  );
}
