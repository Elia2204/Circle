'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Camera, Loader2 } from 'lucide-react';
import { useAuth, useFirestore, useStorage } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function CreatePage() {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();
  const storage = useStorage();
  const { user } = useAuth();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile || !user) {
      toast({
        variant: 'destructive',
        title: 'Missing information',
        description: 'Please select an image and ensure you are logged in.',
      });
      return;
    }

    setIsUploading(true);

    try {
      // 1. Upload image to Firebase Storage
      const imageRef = ref(storage, `posts/${user.uid}/${Date.now()}_${imageFile.name}`);
      await uploadBytes(imageRef, imageFile);

      // 2. Get the download URL
      const downloadURL = await getDownloadURL(imageRef);

      // 3. Create a new post document in Firestore
      const postsCollectionRef = collection(firestore, 'users', user.uid, 'posts');
      await addDoc(postsCollectionRef, {
        userId: user.uid,
        content: content,
        contentUrl: downloadURL,
        createdAt: serverTimestamp(),
        likes: [],
        comments: [],
      });

      toast({
        title: 'Moment Created!',
        description: 'Your moment has been shared.',
      });
      router.push('/feed');
    } catch (error) {
      console.error('Error creating moment:', error);
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: 'Could not create your moment. Please try again.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Create a new Moment</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Your Moment</Label>
              <div className="aspect-square w-full rounded-md border-2 border-dashed border-muted-foreground flex items-center justify-center bg-muted/20 relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Selected moment" className="h-full w-full object-cover rounded-md" />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Camera className="mx-auto h-12 w-12" />
                    <p className="mt-2">Click to upload an image</p>
                  </div>
                )}
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                  disabled={isUploading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Caption</Label>
              <Textarea
                id="content"
                placeholder="Add a caption to your moment..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                disabled={isUploading}
              />
            </div>

            <Button type="submit" className="w-full" disabled={!imagePreview || isUploading}>
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sharing...
                </>
              ) : (
                'Share Moment'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
