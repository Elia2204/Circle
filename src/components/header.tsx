'use client';

import Link from 'next/link';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from './logo';

type User = {
    id: string;
    name: string;
    username: string;
    avatarId?: string;
    avatarUrl?: string;
  };

export function Header() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  
  const { data: userData } = useDoc<User>(userDocRef);

  const getAvatar = (user: User | null | undefined) => {
    if (!user) return { imageUrl: '', imageHint: 'person' };
    if (user.avatarUrl) {
        return { imageUrl: user.avatarUrl, imageHint: 'person portrait' };
    }
    const avatar = PlaceHolderImages.find((p) => p.id === user.avatarId);
    if (avatar) {
        return { imageUrl: avatar.imageUrl, imageHint: avatar.imageHint };
    }
    const defaultAvatar = PlaceHolderImages.find(p => p.id === 'avatar-1');
    return {
        imageUrl: defaultAvatar?.imageUrl || '',
        imageHint: defaultAvatar?.imageHint || 'person portrait',
    };
  };

  const avatar = getAvatar(userData);

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/10 bg-background/50 px-4 backdrop-blur-lg">
      <Link href="/feed">
        <Logo />
      </Link>
      {user && (
        <Link href={`/profile/${user.uid}`}>
          <Avatar className="h-9 w-9">
            <AvatarImage src={avatar.imageUrl} alt={userData?.name} data-ai-hint={avatar.imageHint} />
            <AvatarFallback>{userData?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Link>
      )}
    </header>
  );
}
