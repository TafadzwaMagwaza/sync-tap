// src/hooks/usePublicDirectory.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type PublicProfileCard = {
  id: string;
  user_id: string;
  slug: string | null;
  first_name: string | null;
  last_name: string | null;
  role_title: string | null;
  business_name: string | null;
  profile_image_url: string | null;
  website_url: string | null;
  email: string | null; // only if email_public = true (enforced in view)
  phone: string | null; // only if phone_public = true (enforced in view)
  created_at?: string;
};

export function usePublicDirectory(page = 0, pageSize = 20) {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  return useQuery<PublicProfileCard[], Error>({
    queryKey: ['public-directory', page, pageSize] as const,
    queryFn: async () => {
      const client: any = supabase; // temporary until Supabase types include the view

      const { data, error } = await client
        .from('public_profiles')
        .select(
          'id,user_id,slug,first_name,last_name,role_title,business_name,profile_image_url,website_url,email,phone,created_at'
        )
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;
      return (data ?? []) as PublicProfileCard[];
    },
    staleTime: 60_000,
    // v5 replacement for keepPreviousData
    placeholderData: (prev: PublicProfileCard[] | undefined) => prev ?? [],
  });
}