'use client';

import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { users } from '@/lib/placeholder-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Settings, UserPlus, MessageCircle } from 'lucide-react';
import Link from 'next/link';

export default function UserProfilePage() {
  const { userId } = useParams();
  const firestore = useFirestore();
  const { user: currentUser } = useUser();

  const isCurrentUserProfile = currentUser?.uid === userId;

  const userDocRef = useMemoFirebase(
    () => (userId ? doc(firestore, 'users', userId as string) : null),
    [firestore, userId]
  );
  
  const { data: user, isLoading } = useDoc(userDocRef);

  // Fallback to placeholder data for display purposes
  const displayUser = user || users.find(u => u.id === 'user-1');
  const avatarPlaceholder = PlaceHolderImages.find(p => p.id === displayUser?.avatarId);


  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading profile...</div>;
  }
  
  if (!displayUser) {
    return <div className="flex min-h-screen items-center justify-center">User not found.</div>;
  }


  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-col items-center space-y-6">
        <div className="relative">
          <Avatar className="h-32 w-32 border-4 border-background">
            {avatarPlaceholder && (
               <AvatarImage src={avatarPlaceholder.imageUrl} alt={(displayUser as any).name} data-ai-hint={avatarPlaceholder.imageHint} />
            )}
            <AvatarFallback className="text-4xl">{(displayUser as any).name.charAt(0)}</AvatarFallback>
          </Avatar>
           {isCurrentUserProfile && (
            <Link href="/settings" className="absolute bottom-1 right-1">
                <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full">
                    <Settings className="h-4 w-4" />
                </Button>
            </Link>
           )}
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold">{(displayUser as any).name}</h1>
          <p className="text-muted-foreground">@{displayUser.username}</p>
          <p className="mt-2 max-w-md text-sm">{(displayUser as any).bio}</p>
        </div>

        {!isCurrentUserProfile && (
            <div className='flex space-x-2'>
                <Button><UserPlus className="mr-2 h-4 w-4" /> Follow</Button>
                <Button variant="secondary"><MessageCircle className="mr-2 h-4 w-4" /> Message</Button>
            </div>
        )}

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

         {isCurrentUserProfile && (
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
         )}
      </div>
    </div>
  );
}
