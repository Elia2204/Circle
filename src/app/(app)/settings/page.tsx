import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ChevronRight } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your account settings and preferences.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">General</h3>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="notifications" className="flex flex-col space-y-1">
                <span>Push Notifications</span>
                <span className="font-normal leading-snug text-muted-foreground">
                  Receive notifications about new messages and moments.
                </span>
              </Label>
              <Switch id="notifications" defaultChecked />
            </div>
             <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="privacy" className="flex flex-col space-y-1">
                <span>Private Account</span>
                <span className="font-normal leading-snug text-muted-foreground">
                  Only your friends can see your moments.
                </span>
              </Label>
              <Switch id="privacy" />
            </div>
          </div>
           <div className="space-y-4">
            <h3 className="font-medium">About</h3>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label>
                <span>Version</span>
              </Label>
              <span className="text-muted-foreground">1.0.0</span>
            </div>
          </div>
          <Button variant="destructive" className="w-full">
            Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
