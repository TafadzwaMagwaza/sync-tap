import { supabase } from '@/integrations/supabase/client';

// Define types locally to avoid import issues
export type EmbeddedContent = {
  enabled: boolean;
  type: "video" | "social" | "promotion" | "custom";
  title: string;
  url: string;
  customHtml?: string;
  autoplay: boolean;
  showControls: boolean;
  isPublic: boolean;
};

// In profile-utils.ts
export const updateProfile = async (updates: any) => {
  try {
    console.log('🔄 Starting updateProfile with data:', updates);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
      console.error('❌ Auth error:', authError);
      throw new Error(`Authentication failed: ${authError.message}`);
    }
    if (!user) {
      throw new Error("User not authenticated");
    }

    console.log('👤 User ID:', user.id);

    // First, check if profile exists
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('id, user_id')
      .eq('user_id', user.id)
      .maybeSingle(); // Use maybeSingle instead of single to avoid throwing on no rows

    console.log('📊 Profile check result:', { existingProfile, fetchError });

    let result;

    if (fetchError) {
      console.error('❌ Error checking profile:', fetchError);
      throw fetchError;
    }

    if (!existingProfile) {
      // Profile doesn't exist - INSERT
      console.log('➕ Creating new profile...');
      const insertData = {
        id: user.id,
        user_id: user.id,
        ...updates,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      console.log('📝 Insert data:', insertData);
      
      result = await supabase
        .from('profiles')
        .insert(insertData)
        .select()
        .single();
    } else {
      // Profile exists - UPDATE
      console.log('✏️ Updating existing profile...');
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString()
      };
      console.log('📝 Update data:', updateData);
      
      result = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', user.id)
        .select()
        .single();
    }

    console.log('✅ Database operation result:', result);

    if (result.error) {
      console.error('❌ Database error:', result.error);
      throw result.error;
    }

    console.log('🎉 Profile update successful:', result.data);
    return { data: result.data, error: null };
    
  } catch (error: any) {
    console.error('💥 Error in updateProfile:');
    console.error('Error code:', error?.code);
    console.error('Error message:', error?.message);
    console.error('Error details:', error?.details);
    console.error('Full error object:', error);
    
    return { data: null, error };
  }
};

export const getProfile = async (userId?: string) => {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.error('Auth error:', authError);
      throw new Error('Authentication failed');
    }
    
    const targetUserId = userId || user?.id;

    if (!targetUserId) {
      throw new Error('User not authenticated');
    }

    console.log('Fetching profile for user:', targetUserId);

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUserId)
      .single();

    if (error) {
      console.error('Supabase fetch error:', error);
      throw error;
    }

    console.log('Profile fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in getProfile:', error);
    throw error;
  }
};

export const validateEmbeddedContent = (content: any): EmbeddedContent => {
  const defaultContent: EmbeddedContent = {
    enabled: false,
    type: "video",
    title: "",
    url: "",
    customHtml: "",
    autoplay: false,
    showControls: true,
    isPublic: true
  };

  if (!content) return defaultContent;

  return {
    enabled: Boolean(content.enabled),
    type: ["video", "social", "promotion", "custom"].includes(content.type) ? content.type : "video",
    title: String(content.title || ""),
    url: String(content.url || ""),
    customHtml: String(content.customHtml || ""),
    autoplay: Boolean(content.autoplay),
    showControls: Boolean(content.showControls),
    isPublic: Boolean(content.isPublic)
  };
};