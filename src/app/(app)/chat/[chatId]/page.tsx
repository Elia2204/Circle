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
  updateDoc,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  lastMessage?: string;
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

  const messagesQuery = useMemoFirebase(
    () =>
      firestore && chatId
        ? query(collection(firestore, 'chats', chatId as string, 'messages'), orderBy('timestamp', 'asc'))
        : null,
    [firestore, chatId]
  );
  const { data: messages } = useCollection<Message>(messagesQuery);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Adds a small delay to ensure the DOM is updated
    setTimeout(scrollToBottom, 100);
  }, [messages]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !currentUser || !chatId || !firestore) return;

    const currentChatRef = doc(firestore, 'chats', chatId as string);
    const messagesCollectionRef = collection(firestore, 'chats', chatId as string, 'messages');
    
    const messageData = {
      senderId: currentUser.uid,
      text: newMessage,
      timestamp: serverTimestamp(),
    };
    
    const chatUpdateData = {
      lastMessage: newMessage,
    };

    // No try/catch. Let errors propagate to be caught by the global error handler.
    Promise.all([
      addDoc(messagesCollectionRef, messageData),
      updateDoc(currentChatRef, chatUpdateData),
    ]).catch(async (error) => {
        // Emit a specific error for the chat update failing
        errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: currentChatRef.path,
            operation: 'update',
            requestResourceData: chatUpdateData,
          })
        );
        // And/or a different error for the message creation
         errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: messagesCollectionRef.path,
            operation: 'create',
            requestResourceData: messageData,
          })
        );
    });

    setNewMessage('');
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
    const defaultAvatar = PlaceHolderImages.find((p) => p.id === 'avatar-1');
    return {
      imageUrl: defaultAvatar?.imageUrl || '',
      imageHint: defaultAvatar?.imageHint || 'person portrait',
    };
  };

  const otherUserAvatar = getAvatar(otherUser);

  return (
    <div className='flex h-screen flex-col bg-background text-foreground'>
      {/* Header */}
      <header className='flex shrink-0 items-center space-x-4 border-b border-white/5 bg-background/80 p-4 backdrop-blur-lg sticky top-0 z-10'>
        <Link href='/feed'>
          <Button variant='ghost' size='icon' className='hover:bg-white/10'>
            <ArrowLeft className='h-6 w-6 text-foreground' />
          </Button>
        </Link>
        {otherUser && (
          <div className='relative'>
            <Avatar>
              <AvatarImage
                src={otherUserAvatar?.imageUrl}
                alt={otherUser.name}
                data-ai-hint={otherUserAvatar?.imageHint}
              />
              <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className='absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background animate-pulse' />
          </div>
        )}
        <div className='flex-1'>
          <p className='font-semibold'>{otherUser?.name || 'Caricamento...'}</p>
          <p className='text-xs text-green-400'>Online</p>
        </div>
      </header>

      {/* Messages */}
      <main className='flex-1 overflow-y-auto p-4 md:p-6 space-y-4'>
        {messages?.map((msg, index) => {
          const isCurrentUser = msg.senderId === currentUser?.uid;
          const showAvatar =
            !isCurrentUser && (index === 0 || messages[index - 1]?.senderId !== msg.senderId);

          return (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2 group animate-in slide-in-from-bottom-4 fade-in-0 duration-300',
                isCurrentUser ? 'justify-end' : 'justify-start'
              )}
            >
              {!isCurrentUser && (
                <div className='h-8 w-8 shrink-0'>
                  {showAvatar && otherUser && (
                    <Avatar className='h-8 w-8'>
                      <AvatarImage
                        src={otherUserAvatar.imageUrl}
                        alt={otherUser.name}
                        data-ai-hint={otherUserAvatar.imageHint}
                      />
                      <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              )}

              <div
                className={cn(
                  'max-w-xs rounded-2xl px-4 py-2.5 shadow-md md:max-w-md transition-all',
                  isCurrentUser
                    ? 'rounded-br-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'rounded-bl-lg bg-[#1E1E22] text-white'
                )}
              >
                <p className='text-sm'>{msg.text}</p>
              </div>
              <p
                className={cn(
                  'text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity',
                  isCurrentUser ? 'order-first mr-2' : 'ml-2'
                )}
              >
                {msg.timestamp?.toDate().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) ||
                  ''}
              </p>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Bar */}
      <footer className='shrink-0 border-t border-white/5 bg-[#1B1B1D]/80 p-4 backdrop-blur-lg sticky bottom-0'>
        <form onSubmit={handleSendMessage} className='flex items-center space-x-2 max-w-4xl mx-auto'>
          <Button variant='ghost' size='icon' type='button' className='hover:bg-white/10 rounded-full'>
            <Paperclip className='h-5 w-5 text-muted-foreground' />
          </Button>
          <Button variant='ghost' size='icon' type='button' className='hover:bg-white/10 rounded-full'>
            <Mic className='h-5 w-5 text-muted-foreground' />
          </Button>
          <Input
            type='text'
            placeholder='Messaggio...'
            className='flex-1 rounded-full bg-muted px-4 py-2 border-transparent focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-0 transition-shadow'
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button
            type='submit'
            size='icon'
            className='rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg hover:shadow-purple-500/50 transition-shadow duration-300 active:scale-95'
          >
            <Send className='h-5 w-5' />
          </Button>
        </form>
      </footer>
    </div>
  );
}
