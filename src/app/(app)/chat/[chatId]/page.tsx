'use client';

import { useState, useMemo, FormEvent, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowLeft, Paperclip, Mic, Send } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  collection,
  doc,
  serverTimestamp,
  addDoc,
  query,
  orderBy,
} from 'firebase/firestore';

type User = {
  id: string;
  name: string;
  username: string;
  avatarId?: string;
  avatarUrl?: string;
};

type Chat = {
  id: string;
  participants: string[];
};

type Message = {
  id: string;
  senderId: string;
  text: string;
  timestamp: any;
};

export default function ChatPage() {
  const { chatId } = useParams();
  const firestore = useFirestore();
  const { user: currentUser } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);


  const chatRef = useMemoFirebase(
    () => (firestore && chatId ? doc(firestore, 'chats', chatId as string) : null),
    [firestore, chatId]
  );
  const { data: chat } = useDoc<Chat>(chatRef);

  const otherUserId = useMemo(
    () => chat?.participants.find((p) => p !== currentUser?.uid),
    [chat, currentUser]
  );

  const otherUserRef = useMemoFirebase(
    () => (firestore && otherUserId ? doc(firestore, 'users', otherUserId) : null),
    [firestore, otherUserId]
  );
  const { data: otherUser } = useDoc<User>(otherUserRef);

  const messagesRef = useMemoFirebase(
    () =>
      firestore && chatId
        ? query(collection(firestore, 'chats', chatId as string, 'messages'), orderBy('timestamp', 'asc'))
        : null,
    [firestore, chatId]
  );
  const { data: messages } = useCollection<Message>(messagesRef);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !currentUser || !messagesRef) return;

    try {
      await addDoc(messagesRef.parent, {
        senderId: currentUser.uid,
        text: newMessage,
        timestamp: serverTimestamp(),
      });
      setNewMessage('');
    } catch (error) {
      console.error('Errore durante l\'invio del messaggio:', error);
    }
  };
  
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

  const otherUserAvatar = getAvatar(otherUser);

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center space-x-4 border-b p-4">
        <Link href="/feed">
          <ArrowLeft className="h-6 w-6 text-foreground" />
        </Link>
        {otherUser && (
            <Avatar>
            <AvatarImage src={otherUserAvatar?.imageUrl} alt={otherUser.name} data-ai-hint={otherUserAvatar?.imageHint} />
            <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
        )}
        <div className="flex-1">
          <p className="font-semibold">{otherUser?.name || 'Caricamento...'}</p>
          <p className="text-xs text-muted-foreground">Online</p>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages?.map((msg, index) => {
          const isCurrentUser = msg.senderId === currentUser?.uid;
          const showAvatar = !isCurrentUser && (index === 0 || messages[index - 1]?.senderId !== msg.senderId);

          return (
            <div
              key={msg.id}
              className={cn('flex items-end gap-2', isCurrentUser ? 'justify-end' : 'justify-start')}
            >
              {!isCurrentUser && (
                <div className="h-8 w-8 shrink-0">
                  {showAvatar && otherUser && (
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={otherUserAvatar.imageUrl} alt={otherUser.name} data-ai-hint={otherUserAvatar.imageHint} />
                       <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              )}

              <div
                className={cn(
                  'max-w-xs rounded-2xl px-4 py-2 shadow-md md:max-w-md',
                  isCurrentUser
                    ? 'rounded-br-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white'
                    : 'rounded-bl-lg bg-[#2C2C2E] text-white'
                )}
              >
                <p className="text-sm">{msg.text}</p>
                 <p className={cn("text-xs mt-1 text-right", isCurrentUser ? 'text-blue-100/70' : 'text-gray-400')}>
                    {msg.timestamp?.toDate().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) || ''}
                  </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Bar */}
      <footer className="border-t bg-background p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" type="button">
            <Paperclip className="h-5 w-5 text-muted-foreground" />
          </Button>
           <Button variant="ghost" size="icon" type="button">
            <Mic className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Input
            type="text"
            placeholder="Messaggio..."
            className="flex-1 rounded-full bg-muted px-4"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button type="submit" size="icon" className="rounded-full bg-gradient-to-r from-sky-500 to-blue-600">
            <Send className="h-5 w-5 text-white" />
          </Button>
        </form>
      </footer>
    </div>
  );
}
