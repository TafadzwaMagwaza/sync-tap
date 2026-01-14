// src/pages/Profile.tsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { PublicProfilesRow } from "@/integrations/supabase/extended-types";
import { motion, AnimatePresence } from "framer-motion";
import Tilt from "react-parallax-tilt";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShareProfileDialog from "@/components/ShareProfileDialog";

import {
  User,
  Building,
  Phone,
  Mail,
  Globe,
  Download,
  Share2,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Loader2,
  MapPin,
  MessageCircle,
  Youtube,
  MessageSquare,
  ExternalLink,
  Video,
  FileText,
  Play,
  Sparkles,
  Link as LinkIcon,
  Github,
  GitBranch,
  Code2,
  AtSign,
  Cloud,
  Rocket,
  ArrowRight,
  Calendar,
  DollarSign,
  ShoppingCart,
  BookOpen,
  Newspaper,
  Briefcase,
  Check,
  AlertCircle,
  Zap,
} from "lucide-react";

import "../styles/profile-3d.css";

// ==================== TYPES ====================
type SocialLinkEntry = {
  platform: string;
  url: string;
  displayName: string;
};

interface EmbeddedContent {
  enabled: boolean;
  type?: "video" | "promotion" | "social" | "custom";
  url?: string;
  title?: string;
  customHtml?: string;
  customImage?: string;
  autoplay?: boolean;
  showControls?: boolean;
}

interface LocationData {
  country: string | null;
  city: string | null;
  region: string | null;
  formatted_location: string | null;
}

// ==================== MUSIC ICON ====================
const MusicIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
    />
  </svg>
);

// ==================== SOCIAL ICONS MAP ====================
const socialIcons: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  x: Twitter,
  linkedin: Linkedin,
  threads: AtSign,
  bluesky: Cloud,
  reddit: MessageSquare,
  pinterest: ExternalLink,
  snapchat: MessageSquare,
  whatsapp: MessageCircle,
  telegram: MessageCircle,
  discord: MessageCircle,
  signal: MessageCircle,
  youtube: Youtube,
  tiktok: Video,
  vimeo: Video,
  spotify: MusicIcon,
  apple_music: MusicIcon,
  soundcloud: MusicIcon,
  tidal: MusicIcon,
  deezer: MusicIcon,
  github: Github,
  gitlab: GitBranch,
  bitbucket: GitBranch,
  stack_overflow: Code2,
  devto: FileText,
  hashnode: FileText,
  medium: FileText,
  codepen: Code2,
  dribbble: Sparkles,
  behance: Sparkles,
  product_hunt: Rocket,
  linkedin_company: Linkedin,
  google_business: MapPin,
  crunchbase: Briefcase,
  indeed: Briefcase,
  glassdoor: Briefcase,
  calendly: Calendar,
  calcom: Calendar,
  paypal_me: DollarSign,
  buymeacoffee: DollarSign,
  patreon: DollarSign,
  shopify: ShoppingCart,
  etsy: ShoppingCart,
  google_maps: MapPin,
  blog: BookOpen,
  substack: Newspaper,
  property24: Building,
  privateproperty: Building,
  website_2: Globe,
  portfolio: Globe,
  link_aggregator: LinkIcon,
  shortener: LinkIcon,
};

// Platform gradients
const platformGradients: Record<string, string> = {
  instagram:
    "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
  linkedin: "linear-gradient(135deg, #0077b5 0%, #00a0dc 100%)",
  github: "linear-gradient(135deg, #24292e 0%, #40464d 100%)",
  twitter: "linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%)",
  x: "linear-gradient(135deg, #000000 0%, #434343 100%)",
  facebook: "linear-gradient(135deg, #3b5998 0%, #8b9dc3 100%)",
  youtube: "linear-gradient(135deg, #ff0000 0%, #cc0000 100%)",
  tiktok: "linear-gradient(135deg, #000000 0%, #fe2c55 50%, #00f2ea 100%)",
  spotify: "linear-gradient(135deg, #1db954 0%, #1ed760 100%)",
  whatsapp: "linear-gradient(135deg, #25d366 0%, #128c7e 100%)",
  default: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
};

// ==================== RIPPLE EFFECT ====================
const createRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
  const button = e.currentTarget;
  const ripple = document.createElement("span");
  const rect = button.getBoundingClientRect();

  ripple.style.left = `${e.clientX - rect.left}px`;
  ripple.style.top = `${e.clientY - rect.top}px`;
  ripple.classList.add("ripple-effect");

  button.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
};

// ==================== DARK BACKGROUND ====================
const DarkBackground: React.FC = React.memo(() => (
  <div className="fixed inset-0 -z-10">
    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black" />
    <div
      className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
        `,
        backgroundSize: "50px 50px",
      }}
    />
    <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
  </div>
));

DarkBackground.displayName = "DarkBackground";

// ==================== GEOLOCATION FUNCTION ====================
const LOCATION_CACHE_KEY = "synq_location_cache";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

const getLocationFromIP = async (): Promise<LocationData | null> => {
  // Check cache first
  try {
    const cached = localStorage.getItem(LOCATION_CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      const age = Date.now() - timestamp;

      if (age < CACHE_DURATION) {
        return data;
      }
    }
  } catch (err) {
    // Ignore cache errors
  }

  // Helper to format location data
  const formatLocation = (data: {
    country?: string | null;
    city?: string | null;
    region?: string | null;
  }): LocationData => {
    const country = data.country || null;
    const city = data.city || null;
    const region = data.region || null;

    const parts = [];
    if (city) parts.push(city);
    if (region && region !== city) parts.push(region);
    if (country) parts.push(country);

    const formatted_location = parts.length > 0 ? parts.join(", ") : null;

    return { country, city, region, formatted_location };
  };

  // Try ipapi.co (Free, 1,000 requests/day, no API key needed)
  try {
    const response = await fetch("https://ipapi.co/json/");

    if (response.ok) {
      const data = await response.json();

      if (!data.error) {
        const location = formatLocation({
          country: data.country_name,
          city: data.city,
          region: data.region,
        });

        // Cache the result
        localStorage.setItem(
          LOCATION_CACHE_KEY,
          JSON.stringify({
            data: location,
            timestamp: Date.now(),
          })
        );

        return location;
      }
    }
  } catch (err) {
    // fallback
  }

  return null;
};

// ==================== ANALYTICS TRACKING ====================
const trackAnalyticsEvent = async (
  profileId: string,
  eventType: "view" | "tap" | "contact_save" | "profile_share",
  metadata?: Record<string, any>
) => {
  try {
    const userAgent = navigator.userAgent;
    const referrer = document.referrer;
    const url = window.location.href;

    // Detect device type
    let deviceType = "other";
    if (/iPhone|iPad|iPod/i.test(userAgent)) deviceType = "ios";
    else if (/Android/i.test(userAgent)) deviceType = "android";
    else if (/Windows|Mac|Linux/i.test(userAgent)) deviceType = "desktop";

    // Get source from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const source = urlParams.get("source") || urlParams.get("utm_source");

    // ✅ GET LOCATION DATA
    const locationData = await getLocationFromIP();

    const eventData = {
      profile_id: profileId,
      event_type: eventType,
      user_agent: userAgent,
      device_type: deviceType,
      source: source || undefined,
      referrer: referrer || undefined,

      // ✅ ADD LOCATION FIELDS
      country: locationData?.country || null,
      city: locationData?.city || null,
      region: locationData?.region || null,
      formatted_location: locationData?.formatted_location || null,

      metadata: {
        ...metadata,
        url,
        timestamp: new Date().toISOString(),
        // Also store in metadata for redundancy
        location: locationData,
      },
    };

    const { error } = await supabase.from("analytics_events").insert(eventData);

    if (error) {
      console.error("❌ Analytics tracking error:", error);
      // Store in localStorage for retry
      const pending = JSON.parse(
        localStorage.getItem("pending_analytics") || "[]"
      );
      pending.push(eventData);
      localStorage.setItem("pending_analytics", JSON.stringify(pending));
    }
  } catch (err) {
    console.error("💥 Analytics tracking failed:", err);
  }
};

// Retry pending analytics events
const retryPendingAnalytics = async () => {
  try {
    const pending = JSON.parse(
      localStorage.getItem("pending_analytics") || "[]"
    );
    if (pending.length === 0) return;

    for (const event of pending) {
      const { error } = await supabase.from("analytics_events").insert(event);

      if (!error) {
        const updated = pending.filter((e: any) => e !== event);
        localStorage.setItem("pending_analytics", JSON.stringify(updated));
      }
    }
  } catch (err) {
    // Silent fail on retry
  }
};

// ==================== UTILITY FUNCTIONS ====================
const detectNFCTap = (): boolean => {
  const urlParams = new URLSearchParams(window.location.search);
  const source = urlParams.get("source");
  const medium = urlParams.get("medium");
  const utm_source = urlParams.get("utm_source");
  const utm_medium = urlParams.get("utm_medium");

  return (
    source === "nfc" ||
    medium === "tap" ||
    medium === "nfc_tap" ||
    utm_source === "nfc" ||
    utm_medium === "nfc_tap"
  );
};

const formatPhoneNumber = (
  phone: string | null | undefined,
  countryCode?: string | null
): string | null => {
  if (!phone) return null;
  if (phone.startsWith("+")) return phone;
  const cleanPhone = phone.replace(/\s+/g, "");
  return countryCode ? `${countryCode}${cleanPhone}` : `+${cleanPhone}`;
};

// ==================== MAIN COMPONENT ====================
const ProfilePage: React.FC = () => {
  const { firstName } = useParams<{ firstName: string }>();
  const { toast } = useToast();

  const [profile, setProfile] = useState<PublicProfilesRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);
  const [analyticsTracked, setAnalyticsTracked] = useState(false);

  // Hide navigation
  useEffect(() => {
    const nav = document.querySelector("nav");
    if (nav) nav.style.display = "none";
    return () => {
      const navBack = document.querySelector("nav");
      if (navBack) navBack.style.display = "block";
    };
  }, []);

  // ==================== FETCH PROFILE ====================
  useEffect(() => {
    if (!firstName) {
      toast({
        title: "Invalid profile",
        description: "Profile name is missing.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const input = decodeURIComponent(firstName).trim();
        const slug = input.toLowerCase();

        // ✅ Public query (includes 'about')
        const publicSelectFields =
          "id,user_id,slug,first_name,last_name,role_title,business_name,profile_image_url,banner_image_url,about,email,phone,website_url,social_links,embedded_content,created_at";

        let { data, error } = await supabase
          .from("public_profiles" as any)
          .select(publicSelectFields)
          .ilike("slug", slug)
          .maybeSingle();

        if (!data) {
          const r2 = await supabase
            .from("public_profiles" as any)
            .select(publicSelectFields)
            .ilike("first_name", `%${input}%`)
            .limit(1)
            .maybeSingle();
          data = r2.data;
          error = r2.error;
        }

        // Fallback: Try getting profile if user is owner (removed slug check on profiles to fix TS error)
        if (!data) {
          const { data: auth } = await supabase.auth.getUser();
          if (auth?.user) {
             // NOTE: We do NOT select slug here to avoid the error if the column doesn't exist on 'profiles'
             // Only fetch public fields that definitely exist or join if needed.
             // For now, we rely on the public_profiles view which is standard.
          }
        }

        if (error && !data) {
          toast({
            title: "Error",
            description: "Failed to load profile.",
            variant: "destructive",
          });
          return;
        }

        if (!data) {
          toast({ title: "Profile not found", variant: "destructive" });
          setProfile(null);
          return;
        }

        let row = data as any;

        const { data: auth } = await supabase.auth.getUser();
        if (auth?.user && auth.user.id === row.user_id) {
          const rFull = await supabase
            .from("profiles")
            .select(
              "phone,email,address,website_url,phone_country_code,work_phone,work_phone_country_code"
            )
            .eq("id", row.id)
            .single();

          if (!rFull.error && rFull.data) {
            // ✅ FIXED: Type assertion to object
            row = { ...row, ...(rFull.data as object) };
          }
        }

        setProfile(row as PublicProfilesRow);
      } catch (outerError: any) {
        console.error("💥 Unexpected error:", outerError);
        toast({
          title: "Error",
          description: "An unexpected error occurred.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [firstName, toast]);

  // ==================== TRACK PAGE VIEW ====================
  useEffect(() => {
    if (!profile || analyticsTracked) return;

    const trackPageView = async () => {
      const isTap = detectNFCTap();
      const eventType = isTap ? "tap" : "view";

      await trackAnalyticsEvent(profile.id, eventType, {
        subtype: isTap ? "nfc_scan" : "page_view",
        page_view_type: isTap ? "nfc_tap" : "direct_view",
        referrer: document.referrer,
        path: window.location.pathname,
        search: window.location.search,
      });

      await retryPendingAnalytics();
      setAnalyticsTracked(true);
    };

    trackPageView();
  }, [profile, analyticsTracked]);

  // ==================== MEMOIZED DATA ====================
  const embeddedContent: EmbeddedContent = useMemo(() => {
    if (!profile?.embedded_content) return { enabled: false };
    try {
      return typeof profile.embedded_content === "string"
        ? JSON.parse(profile.embedded_content)
        : (profile.embedded_content as any);
    } catch {
      return { enabled: false };
    }
  }, [profile?.embedded_content]);

  const socialLinks: SocialLinkEntry[] = useMemo(() => {
    const sl = profile?.social_links;
    if (!sl) return [];

    const map =
      sl &&
      typeof sl === "object" &&
      "links" in sl &&
      (sl as any).links &&
      typeof (sl as any).links === "object"
        ? ((sl as any).links as Record<string, string>)
        : (sl as Record<string, string>);

    return Object.entries(map || {})
      .filter(([_, url]) => !!url && String(url).trim() !== "")
      .map(([platform, url]) => ({
        platform,
        url: String(url),
        displayName: platform.replace(/_/g, " "),
      }));
  }, [profile?.social_links]);

  const contactInfo = useMemo(() => {
    if (!profile) return null;

    const p = profile as any;
    return {
      personalPhone: formatPhoneNumber(p.phone, p.phone_country_code),
      workPhone: formatPhoneNumber(p.work_phone, p.work_phone_country_code),
      address: p.address,
      email: profile.email,
      website: profile.website_url,
    };
  }, [profile]);

  const profileUrl = useMemo(() => window.location.href, []);

  // ==================== EVENT HANDLERS ====================
  const handleShareProfile = useCallback(async () => {
    if (!profile) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${profile.first_name} ${profile.last_name}`,
          text: `Check out ${profile.first_name}'s digital card`,
          url: profileUrl,
        });

        await trackAnalyticsEvent(profile.id, "profile_share", {
          method: "native_share",
          shared_url: profileUrl,
        });
      } else {
        await navigator.clipboard.writeText(profileUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);

        await trackAnalyticsEvent(profile.id, "profile_share", {
          method: "clipboard",
          shared_url: profileUrl,
        });

        toast({
          title: "Link copied!",
          description: "Profile link copied to clipboard",
        });
      }
    } catch (err) {
      console.error("Share failed:", err);
      toast({
        title: "Share failed",
        description: "Unable to share profile",
        variant: "destructive",
      });
    }
  }, [profile, profileUrl, toast]);

  const handleDownloadVCard = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      createRipple(e);
      if (!profile || !contactInfo) return;

      setSaving(true);
      try {
        const { personalPhone, workPhone, address, email, website } =
          contactInfo;

        let vcard = "BEGIN:VCARD\r\nVERSION:3.0\r\n";
        vcard += `FN:${profile.first_name || ""} ${
          profile.last_name || ""
        }\r\n`;
        vcard += `N:${profile.last_name || ""};${
          profile.first_name || ""
        };;;\r\n`;

        if (profile.business_name) vcard += `ORG:${profile.business_name}\r\n`;
        if (profile.role_title) vcard += `TITLE:${profile.role_title}\r\n`;
        if (address) vcard += `ADR;TYPE=WORK:;;${address};;;;\r\n`;
        if (personalPhone) vcard += `TEL;TYPE=CELL:${personalPhone}\r\n`;
        if (workPhone) vcard += `TEL;TYPE=WORK:${workPhone}\r\n`;
        if (email) vcard += `EMAIL:${email}\r\n`;
        if (website) vcard += `URL:${website}\r\n`;
        if (profile.profile_image_url)
          vcard += `PHOTO;VALUE=URL:${profile.profile_image_url}\r\n`;

        vcard += "END:VCARD\r\n";

        const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${profile.first_name || "contact"}_${
          profile.last_name || "card"
        }.vcf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        setContactSaved(true);
        setTimeout(() => setContactSaved(false), 2000);

        await trackAnalyticsEvent(profile.id, "contact_save", {
          method: "vcard_download",
          file_name: link.download,
        });

        toast({
          title: "Contact saved!",
          description: "Contact card downloaded successfully.",
        });
      } catch (e) {
        console.error("Error generating vCard:", e);
        toast({
          title: "Error",
          description: "Failed to save contact.",
          variant: "destructive",
        });
      } finally {
        setSaving(false);
      }
    },
    [profile, contactInfo, toast]
  );

  const handleSocialClick = useCallback(
    (platform: string, url: string) => {
      if (!profile) return;
      console.log("🔵 Social link clicked:", platform);
      trackAnalyticsEvent(profile.id, "tap", {
        subtype: "link_click",
        link_type: "social",
        platform,
        destination_url: url,
      });
    },
    [profile]
  );

  const handleContactClick = useCallback(
    (type: "phone" | "email" | "website", value: string) => {
      if (!profile) return;
      console.log("📞 Contact clicked:", type);
      trackAnalyticsEvent(profile.id, "tap", {
        subtype: "contact_click",
        contact_type: type,
        contact_value: type === "email" ? value : undefined,
      });
    },
    [profile]
  );

  const getEmbeddedContentPreview = useCallback(() => {
    if (!embeddedContent?.enabled || !embeddedContent.url) return null;
    try {
      switch (embeddedContent.type) {
        case "video":
          if (embeddedContent.url.includes("youtube.com") || embeddedContent.url.includes("youtu.be")) {
            const videoId = embeddedContent.url.match(
              /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
            );
            if (videoId) {
              const params = new URLSearchParams();
              if (embeddedContent.autoplay) params.append("autoplay", "1");
              if (!embeddedContent.showControls) params.append("controls", "0");
              params.append("modestbranding", "1");
              return `https://www.youtube.com/embed/${videoId[1]}?${params.toString()}`;
            }
          } else if (embeddedContent.url.includes("vimeo.com")) {
            const videoId = embeddedContent.url.match(/vimeo\.com\/(\d+)/);
            if (videoId) {
              const params = new URLSearchParams();
              if (embeddedContent.autoplay) params.append("autoplay", "1");
              return `https://player.vimeo.com/video/${videoId[1]}?${params.toString()}`;
            }
          }
          return null;
        default:
          return null;
      }
    } catch (error) {
      console.error("Error generating embedded content preview:", error);
      return null;
    }
  }, [embeddedContent]);

  // ==================== LOADING STATE ====================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <DarkBackground />
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  // ==================== NOT FOUND STATE ====================
  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <DarkBackground />
        <Card className="max-w-md w-full bg-black/50 backdrop-blur-md border-white/10">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-red-400 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Profile Not Found</h2>
            <p className="text-white/60 mb-6">This profile doesn't exist or is not publicly available.</p>
            <Link to="/">
              <Button className="bg-white/10 hover:bg-white/20 text-white border border-white/20">
                Go Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const profileFirstName = profile.first_name || "";

  // ==================== MAIN RENDER ====================
  return (
    <div className="flex justify-center items-center min-h-screen bg-black/90 py-4 px-4 sm:px-0">
      <DarkBackground />
      
      {/* Profile Card Container (No Phone Frame) */}
      <div className="w-full max-w-md mx-auto">
        
        <Tilt
          tiltMaxAngleX={5}
          tiltMaxAngleY={5}
          scale={1.01}
          transitionSpeed={1500}
          glareEnable={true}
          glareMaxOpacity={0.05}
          glareColor="#ffffff"
          glarePosition="all"
          className="dark-glass-card rounded-3xl shadow-2xl overflow-hidden border border-white/10 pb-32"
        >
          
          {/* Banner */}
          <div className="relative h-40 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
            {profile.banner_image_url ? (
              <img src={profile.banner_image_url} alt="Profile banner" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
                <Building className="w-12 h-12 text-white/50" />
              </div>
            )}

            {/* Avatar with 3D Ring */}
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
              <div className="avatar-3d-wrapper">
                <div className="avatar-ring"></div>
                <div className="avatar-inner w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  {profile.profile_image_url ? (
                    <img
                      src={profile.profile_image_url}
                      alt={`${profile.first_name} ${profile.last_name}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <User className="w-10 h-10 text-white" />
                  )}
                </div>
              </div>
            </div>
            
            {/* Share Button (Top Right) */}
            <div className="absolute top-4 right-4 z-30">
               <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50"
                onClick={handleShareProfile}
               >
                 {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
               </Button>
            </div>
          </div>

          <div className="px-6 pt-16 pb-8">
            
            {/* Name/Role */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-8"
            >
              <h2 className="text-2xl font-bold text-white mb-1">
                {profile.first_name} {profile.last_name}
              </h2>
              {profile.role_title && <p className="text-blue-300 text-sm font-medium">{profile.role_title}</p>}

              {profile.business_name && (
                <div className="flex items-center justify-center gap-1 mt-2">
                  <Building className="w-3 h-3 text-white/60" />
                  <p className="text-white/60 text-sm">{profile.business_name}</p>
                </div>
              )}

              {contactInfo?.address && (
                <div className="flex items-center justify-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-white/60" />
                  <p className="text-white/60 text-xs">{contactInfo.address}</p>
                </div>
              )}

              {profile.about && (
                <div className="mt-4 text-sm text-white/80 leading-relaxed px-2">
                  <p>{profile.about}</p>
                </div>
              )}
            </motion.div>

            {/* Social Links as Orbs */}
            {socialLinks.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-8"
              >
                <div className="flex flex-wrap gap-4 justify-center">
                  {socialLinks.map(({ platform, url, displayName }, index) => {
                    const IconComponent = socialIcons[platform] || ExternalLink;
                    const gradient = platformGradients[platform] || platformGradients.default;
                    
                    return (
                      <motion.a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 + index * 0.05 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSocialClick(platform, url)}
                      >
                        <div 
                          className="flex items-center justify-center w-12 h-12 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300"
                          style={{ 
                            background: gradient,
                            color: 'white'
                          }}
                          title={displayName}
                        >
                          <IconComponent className="w-6 h-6" />
                        </div>
                      </motion.a>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Enhanced Contact Cards */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="space-y-3 mb-8"
            >
              {contactInfo?.personalPhone && (
                <motion.a
                  href={`tel:${contactInfo.personalPhone}`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="block"
                  onClick={() => handleContactClick("phone", contactInfo.personalPhone!)}
                >
                  <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 flex items-center gap-4 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/50">Mobile</p>
                      <p className="text-sm font-medium text-white truncate">{contactInfo.personalPhone}</p>
                    </div>
                    <div className="text-white/20">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.a>
              )}

              {contactInfo?.workPhone && (
                <motion.a
                  href={`tel:${contactInfo.workPhone}`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="block"
                  onClick={() => handleContactClick("phone", contactInfo.workPhone!)}
                >
                  <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 flex items-center gap-4 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/50">Work</p>
                      <p className="text-sm font-medium text-white truncate">{contactInfo.workPhone}</p>
                    </div>
                  </div>
                </motion.a>
              )}

              {contactInfo?.email && (
                <motion.a
                  href={`mailto:${contactInfo.email}`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="block"
                  onClick={() => handleContactClick("email", contactInfo.email!)}
                >
                  <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 flex items-center gap-4 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/50">Email</p>
                      <p className="text-sm font-medium text-white truncate">{contactInfo.email}</p>
                    </div>
                    <div className="text-white/20">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.a>
              )}

              {contactInfo?.website && (
                <motion.a
                  href={contactInfo.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="block"
                  onClick={() => handleContactClick("website", contactInfo.website!)}
                >
                  <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 flex items-center gap-4 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/50">Website</p>
                      <p className="text-sm font-medium text-white truncate">{contactInfo.website.replace(/^https?:\/\//, '')}</p>
                    </div>
                    <div className="text-white/20">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.a>
              )}
            </motion.div>

            {/* --- Featured Content (From Profile Editor) --- */}
            {embeddedContent?.enabled && (
              <>
                <div className="my-6 flex items-center gap-2">
                  <Separator className="flex-1 bg-white/10" />
                  <span className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">Featured</span>
                  <Separator className="flex-1 bg-white/10" />
                </div>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="space-y-4"
                >
                  {embeddedContent.title && (
                    <h5 className="font-medium text-sm text-white pl-1">{embeddedContent.title}</h5>
                  )}

                  {/* Video */}
                  {embeddedContent.type === "video" && (() => {
                    const preview = getEmbeddedContentPreview();
                    return preview ? (
                      <div className="aspect-video bg-black rounded-xl overflow-hidden border border-white/10 relative shadow-lg">
                        <iframe
                          src={preview}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="Embedded video"
                        />
                      </div>
                    ) : null;
                  })()}

                  {/* Promotion */}
                  {embeddedContent.type === "promotion" && (
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 rounded-xl overflow-hidden shadow-lg">
                      {embeddedContent.customImage && (
                        <div className="w-full h-40 overflow-hidden">
                          <img
                            src={embeddedContent.customImage}
                            alt="Promotion"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div className="p-5">
                        <div className="flex items-start justify-between mb-2">
                          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-[10px] px-1.5 py-0">
                            PROMO
                          </Badge>
                        </div>

                        <h6 className="font-bold text-base text-white mb-2">
                          {embeddedContent.title || "Special Offer"}
                        </h6>

                        {embeddedContent.customHtml && (
                          <p className="text-sm text-white/70 mb-4 line-clamp-3">
                            {embeddedContent.customHtml}
                          </p>
                        )}

                        {embeddedContent.url && (
                          <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm h-10 font-medium" asChild>
                            <a href={embeddedContent.url} target="_blank" rel="noopener noreferrer">
                              Check it out
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </>
            )}

            {/* Branding Footer */}
            <div className="mt-10 pb-6 flex justify-center">
               <div className="flex items-center gap-1.5 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center text-[8px] text-black font-bold">
                    {(firstName?.[0] || "U").toUpperCase()}
                  </div>
                  <span className="text-[10px] text-white font-medium">
                    {profile?.username || firstName}
                  </span>
               </div>
            </div>

          </div>
        </Tilt>
      </div>

      {/* FIXED Save Contact Button */}
      <div className="fixed bottom-6 left-0 right-0 z-50 px-4 flex justify-center pointer-events-none">
        <div className="w-full max-w-md pointer-events-auto">
           <Button
              className="w-full rounded-full bg-white text-black hover:bg-white/90 font-bold h-16 shadow-[0_0_25px_rgba(255,255,255,0.2)] transform active:scale-95 transition-all text-xl"
              onClick={handleDownloadVCard}
              disabled={saving}
            >
              {contactSaved ? (
                <>
                  <Check className="w-6 h-6 mr-3" />
                  Saved to Contacts
                </>
              ) : (
                <>
                  <Download className="w-6 h-6 mr-3" />
                  Save Contact
                </>
              )}
            </Button>
        </div>
      </div>

      {/* Share Dialog */}
      <ShareProfileDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        url={profileUrl}
        name={`${profile.first_name} ${profile.last_name}`}
        handle={profile.slug || undefined}
        title={profile.role_title || undefined}
        avatarUrl={profile.profile_image_url ?? null}
        bannerUrl={profile.banner_image_url ?? null}
        onTrack={(channel) => {
          if (profile) {
            trackAnalyticsEvent(profile.id, "profile_share", {
              method: channel,
              shared_url: profileUrl,
            });
          }
        }}
      />
    </div>
  );
};

export default ProfilePage;