import Image from 'next/image';
import { users } from '@/lib/placeholder-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Settings } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const user = users[0];
  const avatarPlaceholder = PlaceHolderImages.find(p => p.id === 'avatar-1');

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-col items-center space-y-6">
        <div className="relative">
          <Avatar className="h-32 w-32 border-4 border-background">
            {avatarPlaceholder && (
               <AvatarImage src={avatarPlaceholder.imageUrl} alt={user.name} data-ai-hint={avatarPlaceholder.imageHint} />
            )}
            <AvatarFallback className="text-4xl">{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <Link href="/settings" className="absolute bottom-1 right-1">
             <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full">
                <Settings className="h-4 w-4" />
             </Button>
          </Link>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-muted-foreground">@{user.username}</p>
          <p className="mt-2 max-w-md text-sm">{user.bio}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold">12</p>
            <p className="text-sm text-muted-foreground">Moments</p>
          </div>
          <div>
            <p className="text-2xl font-bold">156</p>
            <p className="text-sm text-muted-foreground">Revealed</p>
          </div>
          <div>
            <p className="text-2xl font-bold">42</p>
            <p className="text-sm text-muted-foreground">Friends</p>
          </div>
        </div>

        <Card className="w-full">
            <CardHeader>
                <CardTitle>Theme</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-around">
                <Button variant="default" className="w-24 bg-[#545B64] hover:bg-[#43484F]">Titanium</Button>
                <Button variant="outline" className="w-24">Graphite</Button>
                <Button variant="outline" className="w-24">Midnight</Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
