'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { Loader2 } from 'lucide-react';

export default function ProfileRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) router.replace(`/u/${user.username}`);
      else router.replace('/login');
    }
  }, [user, loading, router]);

  return (
    <div className="flex items-center justify-center py-32">
      <Loader2 className="h-10 w-10 animate-spin text-rose-500" />
    </div>
  );
}
