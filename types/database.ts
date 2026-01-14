export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          first_name: string | null;
          last_name: string | null;
          role_title: string | null;
          business_name: string | null;
          address: string | null;
          phone: string | null;
          email: string | null;
          website: string | null;
          profile_image_url: string | null;
          banner_image_url: string | null;
          social_links: Json | null;
          about: string | null;
          embedded_content: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          first_name?: string | null;
          last_name?: string | null;
          role_title?: string | null;
          business_name?: string | null;
          address?: string | null;
          phone?: string | null;
          email?: string | null;
          website?: string | null;
          profile_image_url?: string | null;
          banner_image_url?: string | null;
          social_links?: Json | null;
          about?: string | null;
          embedded_content?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          first_name?: string | null;
          last_name?: string | null;
          role_title?: string | null;
          business_name?: string | null;
          address?: string | null;
          phone?: string | null;
          email?: string | null;
          website?: string | null;
          profile_image_url?: string | null;
          banner_image_url?: string | null;
          social_links?: Json | null;
          about?: string | null;
          embedded_content?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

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