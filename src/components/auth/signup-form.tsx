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
    email: z.string().email({ message: 'Inserisci un\'email valida.' }),
    password: z.string().min(8, { message: 'La password deve contenere almeno 8 caratteri.' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Le password non coincidono",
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
                  <Input placeholder="nome@esempio.com" {...field} />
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
                <FormLabel>Conferma Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full">
            Crea account
          </Button>
        </form>
      </Form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Oppure registrati con
          </span>
        </div>
      </div>
      <Button variant="outline" type="button" onClick={onGoogleSignIn}>
        <svg
          width='24'
          height='24'
          viewBox='0 0 24 24'
          className='mr-2 h-4 w-auto'
          aria-hidden='true'
          focusable='false'
          role='img'
          fill='none'
        >
          <path
            d='M21.8 10.1c.1 1.5.1 3.1 0 4.6-.7 4.2-4.1 7.4-8.3 7.8-4.5.3-8.6-2.6-9.6-7-1.1-4.7 1.8-9.4 6.4-10.4 4.3-1 8.5 1.7 9.8 5.7H12v3.3h9.8Z'
            fill='#EA4335'
          ></path>
          <path
            d='M21.8 10.1c.1 1.5.1 3.1 0 4.6-.7 4.2-4.1 7.4-8.3 7.8-4.5.3-8.6-2.6-9.6-7-1.1-4.7 1.8-9.4 6.4-10.4 4.3-1 8.5 1.7 9.8 5.7H12v3.3h9.8Z'
            fill='url(#a)'
          ></path>
          <path
            d='M3.7 15.3c-1-4.1.8-8.4 4.6-9.9 3.5-1.4 7.6.2 9.5 3.5l-4 2.4c-1-1.3-2.8-1.9-4.5-1.3-1.8.6-2.8 2.6-2.3 4.5.5 1.9 2.5 3 4.5 2.5 1-.2 1.8-.8 2.4-1.5H9.7v-3h9.2c.2 1 .2 2.1 0 3.1-1 4.2-4.6 7-8.9 7.1-4.7.1-8.9-3.3-9-8Z'
            fill='#4285F4'
          ></path>
          <path
            d='M3.7 15.3c-1-4.1.8-8.4 4.6-9.9 3.5-1.4 7.6.2 9.5 3.5l-4 2.4c-1-1.3-2.8-1.9-4.5-1.3-1.8.6-2.8 2.6-2.3 4.5.5 1.9 2.5 3 4.5 2.5 1-.2 1.8-.8 2.4-1.5H9.7v-3h9.2c.2 1 .2 2.1 0 3.1-1 4.2-4.6 7-8.9 7.1-4.7.1-8.9-3.3-9-8Z'
            fill='url(#b)'
          ></path>
          <path
            d='m17.4 9.1-4.6-2.6-2.6 4.6 4.5 2.6c1.8-1.1 2.5-3.3 2.7-5.6Z'
            fill='#34A853'
          ></path>
          <path
            d='m17.4 9.1-4.6-2.6-2.6 4.6 4.5 26c1.8-1.1 2.5-3.3 2.7-5.6Z'
            fill='url(#c)'
          ></path>
          <path
            d='M8.3 8.9 5.7 4.3 3.3 8.8c-1 3.5 1 7.3 4.5 8.4l2.6-4.6-2.1-1.7Z'
            fill='#FBBC05'
          ></path>
          <path
            d='M8.3 8.9 5.7 4.3 3.3 8.8c-1 3.5 1 7.3 4.5 8.4l2.6-4.6-2.1-1.7Z'
            fill='url(#d)'
          ></path>
          <defs>
            <linearGradient
              id='a'
              x1='12.2'
              x2='12.2'
              y1='2.5'
              y2='22.5'
              gradientUnits='userSpaceOnUse'
            >
              <stop stop-color='#1A73E8'></stop>
              <stop offset='1' stop-color='#1967D2'></stop>
            </linearGradient>
            <linearGradient
              id='b'
              x1='7.7'
              x2='7.7'
              y1='3.3'
              y2='21.1'
              gradientUnits='userSpaceOnUse'
            >
              <stop stop-color='#FBCB00'></stop>
              <stop offset='1' stop-color='#F8B500'></stop>f
            </linearGradient>
            <linearGradient
              id='c'
              x1='13.1'
              x2='13.1'
              y1='6.5'
              y2='13.7'
              gradientUnits='userSpaceOnUse'
            >
              <stop stop-color='#34A853'></stop>
              <stop offset='1' stop-color='#1E8E3E'></stop>
            </linearGradient>
            <linearGradient
              id='d'
              x1='5.6'
              x2='5.6'
              y1='4.3'
              y2='17.3'
              gradientUnits='userSpaceOnUse'
            >
              <stop stop-color='#EA4335'></stop>
              <stop offset='1' stop-color='#C5221F'></stop>
            </linearGradient>
          </defs>
        </svg>
        Google
      </Button>
    </div>
  );
}
