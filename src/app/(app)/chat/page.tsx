import Link from 'next/link';
import Image from 'next/image';
import { users } from '@/lib/placeholder-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function ChatPage() {
  const otherUsers = users.slice(1, 4); // Exclude the main user
  const avatarPlaceholders = PlaceHolderImages.filter(p => p.id.startsWith('avatar-'));

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Chats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            {otherUsers.map((user, index) => (
              <Link href="#" key={user.id}>
                <div className="flex items-center space-x-4 rounded-lg p-3 transition-colors hover:bg-muted">
                  <Avatar>
                    <AvatarImage src={avatarPlaceholders[index+1]?.imageUrl} alt={user.name} data-ai-hint="person portrait" />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Hey, how's it going?
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">2m ago</span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
