'use client';

import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const auth = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    auth.signOut();
    router.push('/login');
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Impostazioni</CardTitle>
          <CardDescription>Gestisci le impostazioni del tuo account e le preferenze.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">Generali</h3>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="notifications" className="flex flex-col space-y-1">
                <span>Notifiche Push</span>
                <span className="font-normal leading-snug text-muted-foreground">
                  Ricevi notifiche per nuovi messaggi e momenti.
                </span>
              </Label>
              <Switch id="notifications" defaultChecked />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="privacy" className="flex flex-col space-y-1">
                <span>Account Privato</span>
                <span className="font-normal leading-snug text-muted-foreground">
                  Solo i tuoi amici possono vedere i tuoi momenti.
                </span>
              </Label>
              <Switch id="privacy" />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Tema</h3>
            <div className="flex flex-col sm:flex-row justify-around gap-2 rounded-lg border p-3">
              <Button
                variant={theme === 'titanium' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setTheme('titanium')}
              >
                Titanio
              </Button>
              <Button
                variant={theme === 'graphite' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setTheme('graphite')}
              >
                Grafite
              </Button>
              <Button
                variant={theme === 'midnight' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setTheme('midnight')}
              >
                Mezzanotte
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Informazioni</h3>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label>
                <span>Versione</span>
              </Label>
              <span className="text-muted-foreground">1.0.0</span>
            </div>
          </div>
          <Button variant="destructive" className="w-full" onClick={handleLogout}>
            Esci
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
