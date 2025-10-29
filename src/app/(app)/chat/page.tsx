'use client';

import { useState } from 'react';
import Image from 'next/image';
import { users } from '@/lib/placeholder-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowLeft, Paperclip, Mic, Send } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Mock messages for a single chat
const mockMessages = [
  { id: 'msg-1', userId: 'user-2', text: "Hey, how's it going?", timestamp: '10:30 AM' },
  { id: 'msg-2', userId: 'user-1', text: 'Great! Just working on the new designs. You?', timestamp: '10:31 AM' },
  { id: 'msg-3', userId: 'user-2', text: "Nice! I'm planning a hike this weekend. Wanna join?", timestamp: '10:31 AM' },
  { id: 'msg-4', userId: 'user-1', text: "Sounds awesome! I'm in. Where are we going?", timestamp: '10:32 AM' },
  { id: 'msg-5', userId: 'user-2', text: 'Thinking about the Redwood trail. The views are incredible there.', timestamp: '10:33 AM' },
  { id: 'msg-6', userId: 'user-2', text: 'I can send you some pics from my last trip.', timestamp: '10:33 AM' },
];

export default function ChatPage() {
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');

  const currentUser = users[0]; // Assuming user-1 is the current user
  const otherUser = users[1]; // Chatting with user-2

  const currentUserAvatar = PlaceHolderImages.find(p => p.id === currentUser.avatarId);
  const otherUserAvatar = PlaceHolderImages.find(p => p.id === otherUser.avatarId);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const message = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      text: newMessage,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, message]);
    setNewMessage('');
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center space-x-4 border-b p-4">
        <Link href="/feed">
          <ArrowLeft className="h-6 w-6 text-foreground" />
        </Link>
        <Avatar>
          <AvatarImage src={otherUserAvatar?.imageUrl} alt={otherUser.name} data-ai-hint={otherUserAvatar?.imageHint} />
          <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-semibold">{otherUser.name}</p>
          <p className="text-xs text-muted-foreground">Online</p>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg, index) => {
          const isCurrentUser = msg.userId === currentUser.id;
          const showAvatar = !isCurrentUser && (index === 0 || messages[index - 1]?.userId !== msg.userId);

          return (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2',
                isCurrentUser ? 'justify-end' : 'justify-start'
              )}
            >
              {!isCurrentUser && (
                <div className="h-8 w-8 shrink-0">
                  {showAvatar && otherUserAvatar && (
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
                 <p className={cn("text-xs mt-1", isCurrentUser ? 'text-blue-100/70' : 'text-gray-400')}>
                    {msg.timestamp}
                  </p>
              </div>

               {isCurrentUser && (
                 <div className="h-8 w-8 shrink-0" />
              )}
            </div>
          );
        })}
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
            placeholder="Message..."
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
