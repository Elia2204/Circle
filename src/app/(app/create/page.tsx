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
import { useFirestore, useStorage, useUser } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function CreatePage() {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = useStorage();
  const { user } = useUser();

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
        title: 'Informazioni mancanti',
        description: "Seleziona un'immagine e assicurati di aver effettuato l'accesso.",
      });
      return;
    }

    setIsUploading(true);

    try {
      // 1. Create a dynamic and unique path in Firebase Storage
      const imagePath = `posts/${user.uid}/${Date.now()}_${imageFile.name}`;
      const imageRef = ref(storage, imagePath);

      // 2. Upload image to Firebase Storage
      await uploadBytes(imageRef, imageFile);

      // 3. Get the download URL
      const downloadURL = await getDownloadURL(imageRef);

      // 4. Create a new post document in Firestore
      const postsCollectionRef = collection(firestore, 'users', user.uid, 'posts');
      await addDoc(postsCollectionRef, {
        userId: user.uid,
        content: content,
        contentUrl: downloadURL,
        storagePath: imagePath, // Save the path for future management (e.g., deletion)
        createdAt: serverTimestamp(),
        likes: [],
        comments: [],
      });

      toast({
        title: 'Momento Creato!',
        description: 'Il tuo momento è stato condiviso.',
      });
      router.push('/feed');
    } catch (error: any) {
      console.error('Errore durante la creazione del momento:', error);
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
                description: 'Impossibile creare il tuo momento. Per favore, riprova.',
            });
        }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Crea un nuovo Momento</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Il tuo Momento</Label>
              <div className="aspect-square w-full rounded-md border-2 border-dashed border-muted-foreground flex items-center justify-center bg-muted/20 relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Momento selezionato" className="h-full w-full object-cover rounded-md" />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Camera className="mx-auto h-12 w-12" />
                    <p className="mt-2">Clicca per caricare un'immagine</p>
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
              <Label htmlFor="content">Didascalia</Label>
              <Textarea
                id="content"
                placeholder="Aggiungi una didascalia al tuo momento..."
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
                  Condivisione...
                </>
              ) : (
                'Condividi Momento'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
