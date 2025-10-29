import { MomentCard } from '@/components/moment-card';
import { moments } from '@/lib/placeholder-data';

export default function FeedPage() {
  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <div className="flex flex-col items-center space-y-12">
        {moments.map((moment) => (
          <MomentCard key={moment.id} moment={moment} />
        ))}
      </div>
    </div>
  );
}
