// src/hooks/usePublicProfile.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type PublicProfile = {
  id: string;
  user_id: string;
  slug: string | null;
  first_name: string | null;
  last_name: string | null;
  role_title: string | null;
  business_name: string | null;
  profile_image_url: string | null;
  banner_image_url: string | null;
  about: string | null;
  email: string | null;        // only present if email_public = true (from view logic)
  phone: string | null;        // only present if phone_public = true (from view logic)
  website_url: string | null;  // normalized in the view
  social_links: Record<string, string> | null; // jsonb -> object
  embedded_content: {
    url?: string;
    type?: string;
    title?: string;
    autoplay?: boolean;
    showControls?: boolean;
  } | null;
  created_at: string;
};

export function usePublicProfile(slug?: string) {
  return useQuery<PublicProfile | null>({
    queryKey: ['public-profile', slug],
    enabled: !!slug,
    queryFn: async () => {
      // Cast just this call so TS doesn't block the 'public_profiles' view
      const client: any = supabase;

      const { data, error } = await client
        .from('public_profiles')
        .select(
          'id,user_id,slug,first_name,last_name,role_title,business_name,profile_image_url,banner_image_url,about,email,phone,website_url,social_links,embedded_content,created_at'
        )
        .eq('slug', slug!)
        .single();

      // PGRST116 = no rows found
      if (error) {
        if ((error as any).code === 'PGRST116') return null;
        throw error;
      }
      return data as PublicProfile;
    },
    staleTime: 60_000,
  });
}