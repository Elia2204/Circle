'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import {
  collection,
  doc,
  writeBatch,
  arrayUnion,
  arrayRemove,
  query,
  where,
  getDocs,
  addDoc,
} from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Search as SearchIcon } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

type UserType = {
  id: string;
  name: string;
  username: string;
  avatarId?: string;
  avatarUrl?: string;
  followers?: string[];
  following?: string[];
};

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const firestore = useFirestore();
  const { user: currentUser } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const usersCollectionRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);

  const { data: users, isLoading } = useCollection<UserType>(usersCollectionRef);

  const { data: currentUserDoc } = useDoc<UserType>(
    useMemoFirebase(() => (currentUser ? doc(firestore, 'users', currentUser.uid) : null), [
      firestore,
      currentUser,
    ])
  );

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(
      (user) =>
        (user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.name?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        user.id !== currentUser?.uid
    );
  }, [users, searchTerm, currentUser]);

  const handleFollow = async (targetUserId: string) => {
    if (!currentUser || !firestore) return;

    const batch = writeBatch(firestore);
    const currentUserRef = doc(firestore, 'users', currentUser.uid);
    const targetUserRef = doc(firestore, 'users', targetUserId);

    const isCurrentlyFollowing = currentUserDoc?.following?.includes(targetUserId);

    try {
      if (isCurrentlyFollowing) {
        // Unfollow logic
        batch.update(currentUserRef, { following: arrayRemove(targetUserId) });
        batch.update(targetUserRef, { followers: arrayRemove(currentUser.uid) });
      } else {
        // Follow logic
        batch.update(currentUserRef, { following: arrayUnion(targetUserId) });
        batch.update(targetUserRef, { followers: arrayUnion(currentUser.uid) });
      }
      await batch.commit();
    } catch (error) {
      console.error("Errore nel seguire/smettere di seguire l'utente:", error);
      toast({
        variant: 'destructive',
        title: 'Qualcosa è andato storto',
        description: "Impossibile seguire/smettere di seguire l'utente. Riprova.",
      });
    }
  };

  const handleMessage = async (targetUserId: string) => {
    if (!currentUser || !firestore) return;

    // Check if a chat already exists
    const chatsRef = collection(firestore, 'chats');
    const q = query(
      chatsRef,
      where('participants', 'array-contains', currentUser.uid)
    );

    const querySnapshot = await getDocs(q);
    let existingChatId: string | null = null;

    querySnapshot.forEach((doc) => {
      const chat = doc.data();
      if (chat.participants.includes(targetUserId)) {
        existingChatId = doc.id;
      }
    });

    if (existingChatId) {
      router.push(`/chat/${existingChatId}`);
    } else {
      // Create a new chat
      try {
        const newChatRef = await addDoc(chatsRef, {
          participants: [currentUser.uid, targetUserId],
          createdAt: new Date(),
        });
        router.push(`/chat/${newChatRef.id}`);
      } catch (error) {
        console.error("Errore nella creazione della chat:", error);
        toast({
          variant: 'destructive',
          title: 'Errore',
          description: 'Impossibile avviare una nuova chat.',
        });
      }
    }
  };

  const getAvatar = (user: UserType) => {
    if (user.avatarUrl) {
        return { imageUrl: user.avatarUrl, imageHint: 'person portrait' };
    }
    const avatar = PlaceHolderImages.find((p) => p.id === user.avatarId);
    if (avatar) {
      return {
        imageUrl: avatar.imageUrl,
        imageHint: avatar.imageHint,
      };
    }
    // Return a default if no specific avatar is found
    const defaultAvatar = PlaceHolderImages.find((p) => p.id === 'avatar-1');
    return {
      imageUrl: defaultAvatar?.imageUrl || '',
      imageHint: defaultAvatar?.imageHint || 'person portrait',
    };
  };

  const isFollowing = (targetUserId: string) => {
    return !!currentUserDoc?.following?.includes(targetUserId);
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <div className="relative mb-6">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Cerca utenti..."
          className="w-full rounded-full bg-muted pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading && <p>Caricamento utenti...</p>}

      <div className="flex flex-col space-y-4">
        {filteredUsers.map((user) => {
          const avatar = getAvatar(user);
          return (
            <div key={user.id} className="flex items-center space-x-4 rounded-lg bg-card p-3">
              <Link href={`/profile/${user.id}`} className="flex items-center space-x-4 flex-1">
                <Avatar>
                  <AvatarImage src={avatar.imageUrl} alt={user.name} data-ai-hint={avatar.imageHint} />
                  <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-muted-foreground">@{user.username}</p>
                </div>
              </Link>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant={isFollowing(user.id) ? 'outline' : 'default'}
                  onClick={() => handleFollow(user.id)}
                  disabled={!currentUserDoc} // Disable if current user data isn't loaded
                >
                  {isFollowing(user.id) ? 'Non seguire' : 'Segui'}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => handleMessage(user.id)}>
                  Messaggio
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
