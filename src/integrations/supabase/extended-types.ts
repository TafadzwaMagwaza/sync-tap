export type PublicProfilesRow = {
id: string;
user_id: string;
slug: string | null;
username?: string | null; // optional (add to view if you want to filter by username)
first_name: string | null;
last_name: string | null;
role_title: string | null;
business_name: string | null;
profile_image_url: string | null;
banner_image_url: string | null;
about: string | null;
website_url: string | null; // preferred public website field
email: string | null; // masked by *_public in the view
phone: string | null; // masked by *_public in the view
social_links: any | null; // jsonb
embedded_content: any | null; // jsonb
created_at: string;
address?: string | null; // optional (add to view if you want to show it)
company_logo_url?: string | null; // optional (add to view if needed)
};