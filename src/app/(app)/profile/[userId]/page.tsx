'use client';

import { useDoc, useFirestore, useMemoFirebase, useUser, useStorage } from '@/firebase';
import { collection, doc, query, where, updateDoc, writeBatch, arrayUnion, arrayRemove, getDocs, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Settings, UserPlus, MessageCircle, Edit, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ProfileImageCropper } from '@/components/profile-image-cropper';
import { useToast } from '@/hooks/use-toast';


// Mock User type for structure, will be replaced by Firestore data
type User = {
  id: string;
  name: string;
  username: string;
  avatarId?: string;
  avatarUrl?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
};

export default function UserProfilePage() {
  const { userId } = useParams();
  const firestore = useFirestore();
  const storage = useStorage();
  const { user: currentUser } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const isCurrentUserProfile = currentUser?.uid === userId;
  const [isCropperOpen, setIsCropperOpen] = useState(false);

  const userDocRef = useMemoFirebase(
    () => (userId ? doc(firestore, 'users', userId as string) : null),
    [firestore, userId]
  );
  
  const { data: user, isLoading } = useDoc<User>(userDocRef);
  
  const { data: currentUserDoc } = useDoc<User>(
    useMemoFirebase(() => (currentUser ? doc(firestore, 'users', currentUser.uid) : null), [
      firestore,
      currentUser,
    ])
  );

  const avatarPlaceholder = PlaceHolderImages.find(p => p.id === user?.avatarId) || PlaceHolderImages.find(p => p.id === 'avatar-1');
  
  const finalAvatarUrl = user?.avatarUrl || avatarPlaceholder?.imageUrl;
  
  const isFollowing = currentUserDoc?.following?.includes(userId as string);

  const handleAvatarUpdate = async (blob: Blob) => {
    if (!currentUser || !firestore || !storage) return;
    
    const avatarPath = `avatars/${currentUser.uid}/profile.jpg`;
    const avatarRef = ref(storage, avatarPath);
    
    try {
      await uploadBytes(avatarRef, blob);
      const downloadURL = await getDownloadURL(avatarRef);
      const userRef = doc(firestore, 'users', currentUser.uid);
      await updateDoc(userRef, { 
        avatarUrl: downloadURL,
        avatarStoragePath: avatarPath, // Save storage path for future reference
      });
      setIsCropperOpen(false);
      toast({
        title: 'Immagine del profilo aggiornata!',
        description: 'La tua nuova immagine è ora visibile.',
      });
      // The useDoc hook will automatically reflect the change.
    } catch (error: any) {
        console.error("Errore durante l'aggiornamento dell'immagine del profilo:", error);
        if (error.code === 'storage/unauthorized' || error.code === 'storage/unknown') {
            toast({
                variant: 'destructive',
                title: 'Errore di Permesso (CORS)',
                duration: 20000,
                description: (
                    <div>
                        <p className='mb-2'>Impossibile caricare l'immagine a causa di un problema di configurazione CORS di Firebase Storage. Per risolvere, segui questi passaggi:</p>
                        <ol className="list-decimal list-inside space-y-1 text-sm">
                            <li>Apri la console Firebase → Storage e copia l'URL del bucket (es. `gs://nome-progetto.appspot.com`).</li>
                            <li>Apri il link qui sotto per avviare una Cloud Shell con un tutorial.</li>
                            <li>Quando richiesto, incolla l'URL esatto del tuo bucket.</li>
                        </ol>
                        <a 
                          href={`https://shell.cloud.google.com?cloudshell_git_repo=https://github.com/firebase/firebase-tools.git&cloudshell_tutorial=./docs/storage-cors-fix/tutorial.md`}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="mt-3 inline-block text-blue-400 underline"
                        >
                          Apri Cloud Shell per risolvere il problema CORS
                        </a>
                    </div>
                ),
            });
        } else {
             toast({
                variant: 'destructive',
                title: 'Caricamento fallito',
                description: "Impossibile aggiornare l'immagine del profilo. Riprova.",
            });
        }
    }
  };
  
  const handleFollow = async () => {
    if (!currentUser || !firestore || !user) return;

    const targetUserId = user.id;
    const batch = writeBatch(firestore);
    const currentUserRef = doc(firestore, 'users', currentUser.uid);
    const targetUserRef = doc(firestore, 'users', targetUserId);

    try {
      if (isFollowing) {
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

  const handleMessage = async () => {
    if (!currentUser || !firestore || !user) return;
    const targetUserId = user.id;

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


  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Caricamento profilo...</div>;
  }
  
  if (!user) {
    return <div className="flex min-h-screen items-center justify-center">Utente non trovato.</div>;
  }


  return (
    <>
      <ProfileImageCropper
        isOpen={isCropperOpen}
        onClose={() => setIsCropperOpen(false)}
        onSave={handleAvatarUpdate}
      />
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative">
            <Avatar className="h-32 w-32 border-4 border-background">
              {finalAvatarUrl && (
                 <AvatarImage src={finalAvatarUrl} alt={user.name} data-ai-hint={'person portrait'} />
              )}
              <AvatarFallback className="text-4xl">{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
             {isCurrentUserProfile && (
              <button 
                onClick={() => setIsCropperOpen(true)} 
                className="absolute bottom-1 right-1"
                aria-label="Modifica immagine del profilo"
              >
                  <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                      <Edit className="h-4 w-4" />
                  </div>
              </button>
             )}
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground">@{user.username}</p>
            <p className="mt-2 max-w-md text-sm">{user.bio}</p>
          </div>

          {!isCurrentUserProfile && (
              <div className='flex space-x-2'>
                  <Button onClick={handleFollow} variant={isFollowing ? 'secondary' : 'default'} disabled={!currentUserDoc}>
                    {isFollowing ? <UserCheck className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                    {isFollowing ? 'Seguendo' : 'Segui'}
                  </Button>
                  <Button variant="secondary" onClick={handleMessage}><MessageCircle className="mr-2 h-4 w-4" /> Messaggio</Button>
              </div>
          )}

          <div className="grid grid-cols-3 gap-4 text-center w-full max-w-sm">
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-muted-foreground">Momenti</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{user.followers?.length || 0}</p>
              <p className="text-sm text-muted-foreground">Follower</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{user.following?.length || 0}</p>
              <p className="text-sm text-muted-foreground">Seguiti</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
