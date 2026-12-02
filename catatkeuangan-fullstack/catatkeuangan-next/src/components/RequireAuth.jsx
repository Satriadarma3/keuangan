import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { isLoggedIn } from '../api/client';

export default function RequireAuth({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/login');
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) return null;
  return children;
}

