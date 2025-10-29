'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import type { User as UserType } from '@/lib/placeholder-data';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Search as SearchIcon } from 'lucide-react';
import Link from 'next/link';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const firestore = useFirestore();
  const { user: currentUser } = useUser();
  const router = useRouter();

  const usersCollectionRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);

  const { data: users, isLoading } = useCollection<UserType>(usersCollectionRef);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(
      (user) =>
        (user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (user as any).name?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        user.id !== currentUser?.uid
    );
  }, [users, searchTerm, currentUser]);
  
  const handleFollow = async (targetUserId: string) => {
    if (!currentUser) return;

    const currentUserRef = doc(firestore, 'users', currentUser.uid);
    const targetUserRef = doc(firestore, 'users', targetUserId);
    
    // This is a temporary check and will be improved with real-time data
    const tempIsFollowing = currentUser?.reloadUserInfo?.customAttributes?.following?.includes(targetUserId);

    if (tempIsFollowing) {
      // Unfollow
      await updateDoc(currentUserRef, {
        following: arrayRemove(targetUserId)
      });
      await updateDoc(targetUserRef, {
        followers: arrayRemove(currentUser.uid)
      });
    } else {
      // Follow
      await updateDoc(currentUserRef, {
        following: arrayUnion(targetUserId)
      });
      await updateDoc(targetUserRef, {
        followers: arrayUnion(currentUser.uid)
      });
    }
  };

  const handleMessage = (userId: string) => {
    // This will be updated to handle Realtime Database chat creation
    router.push(`/chat?userId=${userId}`);
  };

  const getAvatar = (avatarId: string | undefined) => {
    const avatar = PlaceHolderImages.find((p) => p.id === avatarId);
    if (avatar) {
      return {
        imageUrl: avatar.imageUrl,
        imageHint: avatar.imageHint,
      }
    }
    // Return a default if no specific avatar is found
    const defaultAvatar = PlaceHolderImages.find(p => p.id === 'avatar-1');
    return {
      imageUrl: defaultAvatar?.imageUrl || '',
      imageHint: defaultAvatar?.imageHint || 'person portrait',
    }
  };

  // This is a temporary way to check following status until we get real-time user doc updates
  const isFollowing = (targetUserId: string) => {
     // This is a simplified check. A better implementation would use the real-time user document
    return false;
  };


  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <div className="relative mb-6">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search for users..."
          className="w-full rounded-full bg-muted pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading && <p>Loading users...</p>}

      <div className="flex flex-col space-y-4">
        {filteredUsers.map((user) => {
          const avatar = getAvatar(user.avatarId);
          return (
            <div key={user.id} className="flex items-center space-x-4 rounded-lg bg-card p-3">
              <Link href={`/profile/${user.id}`} className='flex items-center space-x-4 flex-1'>
                <Avatar>
                  <AvatarImage src={avatar.imageUrl} alt={(user as any).name} data-ai-hint={avatar.imageHint} />
                  <AvatarFallback>{(user as any).name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">{(user as any).name}</p>
                  <p className="text-sm text-muted-foreground">@{user.username}</p>
                </div>
              </Link>
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  variant={isFollowing(user.id) ? "outline" : "default"}
                  onClick={() => handleFollow(user.id)}
                >
                  {isFollowing(user.id) ? 'Unfollow' : 'Follow'}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => handleMessage(user.id)}>
                  Message
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
