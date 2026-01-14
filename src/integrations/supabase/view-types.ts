// src/integrations/supabase/view-types.ts
export type PublicProfilesRow = {
  id: string;
  user_id: string | null;
  slug: string | null;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  role_title: string | null;
  business_name: string | null;
  profile_image_url: string | null;
  banner_image_url: string | null;
  about: string | null;
  website_url: string | null;
  email: string | null;
  phone: string | null;
  social_links: any | null;       // jsonb
  embedded_content: any | null;   // jsonb
  created_at: string;
};