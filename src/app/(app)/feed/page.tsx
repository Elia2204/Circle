'use client';
import { MomentCard } from '@/components/moment-card';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';

// Define types for better type-safety
type Post = {
  id: string;
  userId: string;
  contentUrl: string;
  content?: string;
  createdAt: any; // Firestore timestamp
};

type User = {
  id: string;
  name: string;
  username: string;
  avatarId?: string;
};

// This is a simplified representation. In a real app, you'd fetch this properly.
type MomentWithUser = Post & { user: User };


export default function FeedPage() {
  const firestore = useFirestore();
  const { user: currentUser } = useUser();

  // Fetch posts only for the current user. This aligns with the security rules.
  // In a real app, this would be a more complex query fetching posts from followed users.
  const postsQuery = useMemoFirebase(
    () =>
      firestore && currentUser
        ? query(collection(firestore, 'users', currentUser.uid, 'posts'), orderBy('createdAt', 'desc'))
        : null,
    [firestore, currentUser]
  );
  
  const { data: posts, isLoading: postsLoading } = useCollection<Post>(postsQuery);

  const { data: currentUserDoc, isLoading: userLoading } = useDoc<User>(
    useMemoFirebase(() => (firestore && currentUser ? doc(firestore, 'users', currentUser.uid) : null), [
      firestore,
      currentUser,
    ])
  );

  if (postsLoading || userLoading) {
    return <div className="flex justify-center items-center h-screen">Caricamento momenti...</div>;
  }

  // Since we are only fetching the current user's posts, we can use the current user's doc
  // for all moments. This avoids having to query the entire users collection.
  const moments: MomentWithUser[] = posts?.map(post => {
    return {
      ...post,
      // Provide a fallback user object if not found
      user: currentUserDoc || { id: currentUser!.uid, name: 'Utente Sconosciuto', username: 'sconosciuto' }
    };
  }) || [];


  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <div className="flex flex-col items-center space-y-12">
        {moments.length === 0 && !postsLoading && (
          <p className='text-muted-foreground'>Non hai ancora condiviso nessun momento. Tocca "Crea" per iniziare!</p>
        )}
        {moments.map((moment) => (
          <MomentCard key={moment.id} moment={moment} />
        ))}
      </div>
    </div>
  );
}
