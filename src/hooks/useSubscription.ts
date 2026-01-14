// src/hooks/useSubscription.ts
import { useEffect, useState } from 'react';

// Define the Subscription type locally since the module is missing
type Subscription = {
  plan_name: 'free' | 'pro' | 'business';
  end_date: string | null;
};

type UseSubscriptionReturn = {
  isPro: () => boolean;
  isBusiness: () => boolean;
  loading: boolean;
  subscription: Subscription | null;
};

export function useSubscription(): UseSubscriptionReturn {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await fetch('/api/subscription', { credentials: 'include' });
        if (!res.ok) {
          // Optional dev fallback so UI doesn't explode if API isn't ready:
          // throw new Error(`Subscription fetch failed: ${res.status}`);
          console.warn(`Subscription fetch failed: ${res.status}. Falling back to 'free'.`);
          if (alive) {
            setSubscription({ plan_name: 'free', end_date: null });
          }
          return;
        }
        const data = (await res.json()) as Subscription;
        if (alive) setSubscription(data);
      } catch (e) {
        console.error('useSubscription error:', e);
        if (alive) setSubscription({ plan_name: 'free', end_date: null });
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const isPro = () => subscription?.plan_name === 'pro';
  const isBusiness = () => subscription?.plan_name === 'business';

  return { isPro, isBusiness, loading, subscription };
}