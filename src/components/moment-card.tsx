'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from './ui/button';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

// Define types based on expected Firestore data
type User = {
  id: string;
  name: string;
  username: string;
  avatarId?: string;
};

type Moment = {
  id: string;
  userId: string;
  contentUrl: string; // The primary image for the moment
  content?: string; // The caption
  createdAt: any;
};

type MomentCardProps = {
  moment: Moment & { user: User };
};

export function MomentCard({ moment }: MomentCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [sliderValue, setSliderValue] = useState(0);

  const userAvatar = PlaceHolderImages.find((img) => img.id === moment.user.avatarId) || PlaceHolderImages.find(p => p.id === 'avatar-1');
  const momentImage = { imageUrl: moment.contentUrl, imageHint: 'user moment' }; // Direct URL from Firestore
  const coverImage = PlaceHolderImages.find((img) => img.id === 'moment-cover');

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setSliderValue(value);
    if (value >= 95 && !isRevealed) {
      setSliderValue(100);
      setIsRevealing(true);
      setTimeout(() => {
        setIsRevealed(true);
        setIsRevealing(false);
      }, 500);
    }
  };
  
  const handleSliderRelease = () => {
    if (sliderValue < 95) {
      setSliderValue(0);
    }
  };
  
  const sliderStyle = {
    '--value': sliderValue,
    background: `linear-gradient(to right, hsl(var(--accent)) 0%, hsl(var(--accent)) ${sliderValue}%, hsla(var(--accent) / 0.3) ${sliderValue}%, hsla(var(--accent) / 0.3) 100%)`
  } as React.CSSProperties;


  return (
    <Card className="w-full max-w-md overflow-hidden border-none bg-card shadow-xl transition-all duration-300 ease-out hover:scale-105 hover:-translate-y-2">
      <CardHeader className="flex flex-row items-center space-x-3 p-4">
        <Avatar>
          {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt={moment.user.name} data-ai-hint={userAvatar.imageHint} />}
          <AvatarFallback>{moment.user.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold">{moment.user.name}</p>
          <p className="text-sm text-muted-foreground">@{moment.user.username}</p>
        </div>
      </CardHeader>
      <CardContent className="relative aspect-[3/4] p-0">
        {isRevealed ? (
          <div className="h-full w-full animate-in fade-in-0 duration-500">
             {momentImage && (
              <Image
                src={momentImage.imageUrl}
                alt={moment.content || 'Momento utente'}
                fill
                className="object-cover"
                data-ai-hint={momentImage.imageHint}
                unoptimized
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <p className="absolute bottom-4 left-4 text-white">{moment.content}</p>
          </div>
        ) : (
          <div className="relative h-full w-full">
            {coverImage && (
               <Image
                src={coverImage.imageUrl}
                alt="Momento nascosto"
                fill
                className="object-cover transition-opacity duration-500"
                style={{ opacity: isRevealing ? 0 : 1 }}
                data-ai-hint={coverImage.imageHint}
              />
            )}
             <div className="absolute inset-0 bg-black/30" />
            {momentImage && (
              <Image
                src={momentImage.imageUrl}
                alt={moment.content || 'Momento utente'}
                fill
                className="object-cover transition-opacity duration-500"
                style={{ opacity: isRevealing ? 1 : 0 }}
                data-ai-hint={momentImage.imageHint}
                unoptimized
              />
            )}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/80 to-transparent transition-all duration-500 ${isRevealing ? 'opacity-100' : 'opacity-0'}`} />
            <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center px-6">
                <div className="relative w-full h-12">
                     <input
                        type="range"
                        min="0"
                        max="100"
                        value={sliderValue}
                        onChange={handleSliderChange}
                        onMouseUp={handleSliderRelease}
                        onTouchEnd={handleSliderRelease}
                        style={sliderStyle}
                        className={cn(
                            "w-full h-12 appearance-none rounded-full cursor-pointer m-0 bg-white/10 backdrop-blur-sm",
                            "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-12 [&::-webkit-slider-thumb]:w-12 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-none",
                            "[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:h-12 [&::-moz-range-thumb]:w-12 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-accent [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-none"
                        )}
                     />
                     <span 
                        className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-accent-foreground pointer-events-none transition-opacity duration-200"
                        style={{ opacity: 1 - (sliderValue / 50) }}
                     >
                        Scorri per rivelare
                    </span>
                </div>
            </div>
          </div>
        )}
      </CardContent>
      {isRevealed && (
        <CardFooter className="flex items-center space-x-2 p-4 animate-in fade-in-0">
          <Button variant="ghost" size="icon">
            <Heart className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <MessageCircle className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Send className="h-5 w-5" />
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
