'use client';
import { MomentCard } from '@/components/moment-card';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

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

  // A real-world query would be more complex, probably filtering by friends/followers
  // For now, we fetch all posts from all users for demonstration
  const postsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'posts'), orderBy('createdAt', 'desc')) : null),
    [firestore]
  );
  
  const { data: posts, isLoading: postsLoading } = useCollection<Post>(postsQuery);

  const usersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);

  if (postsLoading || usersLoading) {
    return <div className="flex justify-center items-center h-screen">Loading moments...</div>;
  }

  // A simple client-side join to attach user data to posts
  // NOTE: This is not efficient for large datasets. In a real app, you'd use denormalization
  // or more optimized queries.
  const moments: MomentWithUser[] = posts?.map(post => {
    const user = users?.find(u => u.id === post.userId);
    return {
      ...post,
      // Provide a fallback user object if not found
      user: user || { id: 'unknown', name: 'Unknown User', username: 'unknown' }
    };
  }) || [];


  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <div className="flex flex-col items-center space-y-12">
        {moments.length === 0 && !postsLoading && (
          <p className='text-muted-foreground'>No moments yet. Be the first to share!</p>
        )}
        {moments.map((moment) => (
          <MomentCard key={moment.id} moment={moment} />
        ))}
      </div>
    </div>
  );
}
