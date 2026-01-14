// src/pages/ProfileMeRedirect.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export default function ProfileMeRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) {
        navigate('/login');
        return;
      }

      // If you created the ensure_profile RPC:
      const { data, error } = await supabase.rpc('ensure_profile');
      if (error || !data?.slug) {
        navigate('/dashboard'); // fallback if something's off
        return;
      }

      navigate(`/profile/${data.slug}`, { replace: true });
    })();
  }, [navigate]);

  return null;
}