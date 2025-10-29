export type User = {
  id: string;
  name: string;
  username: string;
  avatarId: string;
  bio: string;
};

export type Moment = {
  id: string;
  userId: string;
  imageId: string;
  content: string;
  createdAt: string;
};

export type MomentWithUser = Moment & { user: User };

export const users: User[] = [
  {
    id: 'user-1',
    name: 'Alex Drake',
    username: 'alexdrake',
    avatarId: 'avatar-1',
    bio: 'Designer & Dreamer. Capturing moments from my perspective.',
  },
  {
    id: 'user-2',
    name: 'Ben Carter',
    username: 'bencarter',
    avatarId: 'avatar-2',
    bio: 'Exploring the world, one city at a time.',
  },
  {
    id: 'user-3',
    name: 'Chloe Garcia',
    username: 'chloegarcia',
    avatarId: 'avatar-3',
    bio: 'Just a girl who loves sunsets and good vibes.',
  },
  {
    id: 'user-4',
    name: 'David Kim',
    username: 'davidkim',
    avatarId: 'avatar-4',
    bio: 'Tech enthusiast. Coffee addict. Night owl.',
  },
];

const rawMoments: Omit<Moment, 'id'>[] = [
  {
    userId: 'user-2',
    imageId: 'moment-1',
    content: 'Found this incredible view on my morning hike!',
    createdAt: '2024-05-20T10:00:00Z',
  },
  {
    userId: 'user-3',
    imageId: 'moment-2',
    content: 'The city lights never get old.',
    createdAt: '2024-05-20T09:30:00Z',
  },
  {
    userId: 'user-4',
    imageId: 'moment-3',
    content: 'Some abstract inspiration for your feed.',
    createdAt: '2024-05-20T08:00:00Z',
  },
   {
    userId: 'user-2',
    imageId: 'moment-4',
    content: 'Peace and quiet.',
    createdAt: '2024-05-19T18:00:00Z',
  },
];

export const moments: MomentWithUser[] = rawMoments.map((moment, i) => {
    const user = users.find(u => u.id === moment.userId);
    if(!user) throw new Error('User not found');
    return {
        ...moment,
        id: `moment-${i+1}`,
        user,
    }
});
