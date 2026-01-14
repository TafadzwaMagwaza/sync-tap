import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

interface Profile {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  role_title: string | null;
  business_name: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  profile_image_url: string | null;
  banner_image_url: string | null;
  company_logo_url: string | null;
  about: string | null;
  social_links: Json | null;
  embedded_content: Json | null;
  is_public: boolean | null;
  email_public: boolean | null;
  phone_public: boolean | null;
  slug: string | null;
  created_at: string;
  updated_at: string;
}

// List of known valid columns in your profiles table
const VALID_PROFILE_COLUMNS = [
  'id',
  'user_id',
  'first_name',
  'last_name',
  'role_title',
  'business_name',
  'phone',
  'email',
  'website',
  'profile_image_url',
  'banner_image_url',
  'company_logo_url',
  'about',
  'social_links',
  'embedded_content',
  'is_public',
  'email_public',
  'phone_public',
  'slug',
  'created_at',
  'updated_at'
];

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProfile = async () => {
    try {
      setLoading(true);
      
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) {
        console.error('Error getting user:', userError);
        return;
      }

      if (!user) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching profile:', error);
        toast({
          title: "Error Loading Profile",
          description: "Failed to load your profile data.",
          variant: "destructive"
        });
        return;
      }

      setProfile(data);
    } catch (error) {
      console.error('Unexpected error fetching profile:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred while loading your profile.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<Profile>): Promise<Profile> => {
    try {
      // Get the current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        throw new Error('User not authenticated');
      }

      // Filter updates to only include valid columns
      const safeUpdates = Object.keys(updates)
        .filter(key => VALID_PROFILE_COLUMNS.includes(key))
        .reduce((acc, key) => {
          acc[key] = (updates as any)[key];
          return acc;
        }, {} as any);

      // Log filtered updates for debugging
      console.log('Filtered updates:', safeUpdates);

      // Use upsert to handle both insert and update
      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          ...safeUpdates,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase error updating profile:', error);
        throw new Error(`Failed to update profile: ${error.message}`);
      }

      if (!data) {
        throw new Error('No data returned after update');
      }

      setProfile(data);
      
      toast({
        title: "Success",
        description: "Profile updated successfully!",
        variant: "default"
      });

      return data;
    } catch (error) {
      console.error('Error updating profile:', error);
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'An unexpected error occurred while updating your profile.';

      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive"
      });
      
      throw error;
    }
  };

  useEffect(() => {
    fetchProfile();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        fetchProfile();
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    profile,
    loading,
    updateProfile,
    refetch: fetchProfile
  };
};