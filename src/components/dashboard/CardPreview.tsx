// src/components/CardPreview.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import {
  User,
  Building,
  Phone,
  Mail,
  Globe,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Download,
  Share2,
  Zap,
  X,
  Smartphone,
  MapPin,
  Link as LinkIcon,
  Play,
  FileText,
  Video,
  MessageCircle,
  MessageSquare,
  Youtube,
  Sparkles,
  ArrowRight,
  Github,
  GitBranch,
  Code2,
  Briefcase,
  Calendar,
  DollarSign,
  BookOpen,
  Newspaper,
  AtSign,
  Cloud,
  Rocket,
  ExternalLink,
  Check
} from "lucide-react";
import React from "react";

// ✅ CORRECT
import "../../styles/profile-3d.css";

// Inline music glyph for platforms without native icons in lucide
const Music = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
  </svg>
);

interface EmbeddedContent {
  enabled: boolean;
  type?: "video" | "social" | "promotion" | "custom";
  url?: string;
  title?: string;
  autoplay?: boolean;
  showControls?: boolean;
  customHtml?: string;
  customImage?: string;
  isPublic?: boolean;
}

interface CardPreviewProps {
  profile: any;
  isPreview?: boolean;
  userEmail?: string;
}

const CardPreview = ({ profile, isPreview = false, userEmail }: CardPreviewProps) => {
  const [showNFCSimulation, setShowNFCSimulation] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);

  if (!profile) {
    return (
      <div className="relative mx-auto border-gray-900 bg-gray-900 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-white/10 rounded-full mx-auto mb-4 flex items-center justify-center">
            <User className="w-8 h-8 text-white/60" />
          </div>
          <p className="text-white/60 text-sm">Complete your profile to see your digital card preview</p>
        </div>
      </div>
    );
  }

  // Full icon map
  const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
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
    spotify: Music,
    apple_music: Music,
    soundcloud: Music,
    tidal: Music,
    deezer: Music,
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
    shopify: DollarSign,
    etsy: DollarSign,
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

  // Platform gradients for social orbs
  const platformGradients: Record<string, string> = {
    instagram: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
    linkedin: 'linear-gradient(135deg, #0077b5 0%, #00a0dc 100%)',
    github: 'linear-gradient(135deg, #24292e 0%, #40464d 100%)',
    twitter: 'linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%)',
    x: 'linear-gradient(135deg, #000000 0%, #434343 100%)',
    facebook: 'linear-gradient(135deg, #3b5998 0%, #8b9dc3 100%)',
    youtube: 'linear-gradient(135deg, #ff0000 0%, #cc0000 100%)',
    tiktok: 'linear-gradient(135deg, #000000 0%, #fe2c55 50%, #00f2ea 100%)',
    spotify: 'linear-gradient(135deg, #1db954 0%, #1ed760 100%)',
    default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  };

  // Helper function to format phone numbers with country codes
  const formatPhoneNumber = (phone: string, countryCode?: string) => {
    if (!phone) return null;
    if (phone.startsWith('+')) return phone;
    const cleanPhone = phone.replace(/\s+/g, '');
    return countryCode ? `${countryCode}${cleanPhone}` : `+${cleanPhone}`;
  };

  // Safe values
  const firstName = profile?.first_name || "First";
  const lastName = profile?.last_name || "Last";
  const roleTitle = profile?.role_title;
  const businessName = profile?.business_name;
  const address = profile?.address;

  const phoneCountryCode = profile?.phone_country_code || profile?.phoneCountryCode || '+27';
  const rawPhone = profile?.phone;
  const phone = formatPhoneNumber(rawPhone, phoneCountryCode);

  const workPhoneCountryCode = profile?.work_phone_country_code || profile?.workPhoneCountryCode || '+27';
  const rawWorkPhone = profile?.work_phone || profile?.workPhone;
  const workPhone = formatPhoneNumber(rawWorkPhone, workPhoneCountryCode);

  const displayEmail = profile?.email || userEmail;
  const website = profile?.website;
  const profileImage = profile?.profile_image_url;
  const bannerImage = profile?.banner_image_url;
  const about = profile?.about;

  // Resolve social_links
  const rawSocialLinks = profile?.social_links || {};
  const socialLinksMap: Record<string, string> =
    rawSocialLinks && typeof rawSocialLinks === "object" && rawSocialLinks.links
      ? (rawSocialLinks.links as Record<string, string>)
      : (rawSocialLinks as Record<string, string>);

  const socialLinks = Object.entries(socialLinksMap)
    .filter(([_, url]) => !!url && String(url).trim() !== '')
    .map(([platform, url]) => ({
      platform,
      url: String(url),
      displayName: platform.replace(/_/g, ' '),
    }));

  // Parse embedded content
  let embeddedContent: EmbeddedContent = { enabled: false };
  try {
    if (profile?.embedded_content) {
      embeddedContent =
        typeof profile.embedded_content === "string"
          ? JSON.parse(profile.embedded_content)
          : (profile.embedded_content as EmbeddedContent);
    }
  } catch (e) {
    console.error("Error parsing embedded content:", e);
    embeddedContent = { enabled: false };
  }

  const getProfileUrl = () => {
    if (!profile?.first_name) return `${window.location.origin}/profile/${profile?.id}`;
    const firstNameSlug = profile.first_name.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/\s+/g, "-");
    return `${window.location.origin}/profile/${firstNameSlug}`;
  };

  const handleShareProfile = () => {
    const profileUrl = getProfileUrl();
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadVCard = () => {
    console.log("Download vCard functionality");
    setContactSaved(true);
    setTimeout(() => setContactSaved(false), 2000);
  };

  const handleTapSimulation = () => setShowNFCSimulation(true);

  const getEmbeddedContentPreview = () => {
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
  };

  return (
    <div className="flex justify-center items-center py-8">
      {/* Phone Device Container */}
      <div className="relative mx-auto border-gray-900 dark:border-gray-900 bg-gray-900 border-[14px] rounded-[2.5rem] h-[700px] w-[340px] shadow-2xl">
        
        {/* Phone Camera/Speaker (The Notch) */}
        <div className="w-[120px] h-[25px] bg-black absolute top-0 left-1/2 -translate-x-1/2 rounded-b-[1rem] z-20 flex items-center justify-center space-x-2">
           <div className="w-16 h-1.5 bg-gray-800 rounded-full opacity-50"></div>
           <div className="w-2 h-2 bg-gray-800 rounded-full opacity-50"></div>
        </div>

        {/* Phone Screen */}
        <div className="h-full w-full bg-[#121212] rounded-[2rem] overflow-hidden relative">
          
          {/* Scrollable Content Area */}
          <div className="h-full overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden relative pb-24">
            
            {/* --- Content Start --- */}
            <div className="dark-glass-card min-h-full border-0 rounded-none shadow-none">
              
              {/* Banner */}
              <div className="relative h-36 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
                {bannerImage ? (
                  <img src={bannerImage} alt="Profile banner" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
                    <Building className="w-12 h-12 text-white/50" />
                  </div>
                )}

                {/* Avatar with 3D Ring */}
                <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2">
                  <div className="avatar-3d-wrapper">
                    <div className="avatar-ring"></div>
                    <div className="avatar-inner w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt={`${firstName} ${lastName}`}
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
                <div className="absolute top-4 right-4">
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

              <div className="px-5 pt-14 pb-4">
                {/* Live Preview Badge (Visible only to owner) */}
                {!isPreview && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center justify-center mb-4"
                  >
                    <Badge className="bg-blue-500/10 text-blue-300 border-blue-500/20 text-[10px]">
                      <Zap className="w-3 h-3 mr-1" />
                      Live Preview
                    </Badge>
                  </motion.div>
                )}

                {/* Name/Role */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-center mb-6"
                >
                  <h2 className="text-xl font-bold text-white">
                    {firstName} {lastName}
                  </h2>
                  {roleTitle && <p className="text-blue-300 text-sm font-medium mt-1">{roleTitle}</p>}

                  {businessName && (
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <Building className="w-3 h-3 text-white/60" />
                      <p className="text-white/60 text-sm">{businessName}</p>
                    </div>
                  )}

                  {address && (
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-white/60" />
                      <p className="text-white/60 text-xs">{address}</p>
                    </div>
                  )}

                  {about && (
                    <div className="mt-4 text-sm text-white/80 leading-relaxed px-2">
                      <p>{about}</p>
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
                    <div className="flex flex-wrap gap-3 justify-center">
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
                          >
                            <div 
                              className="flex items-center justify-center w-10 h-10 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300"
                              style={{ 
                                background: gradient,
                                color: 'white'
                              }}
                              title={displayName}
                            >
                              <IconComponent className="w-5 h-5" />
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
                  className="space-y-3 mb-6"
                >
                  {phone && (
                    <motion.a
                      href={`tel:${phone}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="block"
                    >
                      <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-3 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-white/50">Mobile</p>
                          <p className="text-sm font-medium text-white truncate">{phone}</p>
                        </div>
                        <div className="text-white/20">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.a>
                  )}

                  {workPhone && (
                    <motion.a
                      href={`tel:${workPhone}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="block"
                    >
                      <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-3 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-white/50">Work</p>
                          <p className="text-sm font-medium text-white truncate">{workPhone}</p>
                        </div>
                      </div>
                    </motion.a>
                  )}

                  {displayEmail && (
                    <motion.a
                      href={`mailto:${displayEmail}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="block"
                    >
                      <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-3 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                          <Mail className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-white/50">Email</p>
                          <p className="text-sm font-medium text-white truncate">{displayEmail}</p>
                        </div>
                        <div className="text-white/20">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.a>
                  )}

                  {website && (
                    <motion.a
                      href={website}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="block"
                    >
                      <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-3 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-white/50">Website</p>
                          <p className="text-sm font-medium text-white truncate">{website.replace(/^https?:\/\//, '')}</p>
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
                            <div className="w-full h-32 overflow-hidden">
                              <img
                                src={embeddedContent.customImage}
                                alt="Promotion"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          <div className="p-4">
                            <div className="flex items-start justify-between mb-1">
                              <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-[10px] px-1.5 py-0">
                                PROMO
                              </Badge>
                            </div>

                            <h6 className="font-bold text-sm text-white mb-1">
                              {embeddedContent.title || "Special Offer"}
                            </h6>

                            {embeddedContent.customHtml && (
                              <p className="text-xs text-white/70 mb-3 line-clamp-2">
                                {embeddedContent.customHtml}
                              </p>
                            )}

                            {embeddedContent.url && (
                              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs h-8" asChild>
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
            </div>
            {/* --- Content End --- */}

          </div>
          
          {/* Sticky Bottom Action Bar */}
          <div className="absolute bottom-0 left-0 right-0 p-4 pb-6 bg-gradient-to-t from-[#000000] via-[#121212] to-transparent z-30">
             <Button
                className="w-full rounded-full bg-white text-black hover:bg-white/90 font-semibold h-12 shadow-[0_0_20px_rgba(255,255,255,0.15)] transform active:scale-95 transition-all"
                onClick={handleDownloadVCard}
              >
                {contactSaved ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Saved to Contacts
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Save Contact
                  </>
                )}
              </Button>
          </div>

          {/* Phone Bottom Indicator */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[100px] h-[4px] bg-white/20 rounded-full pointer-events-none z-40"></div>
        </div>
      </div>

      {/* NFC Simulation Modal (Kept outside phone structure) */}
      {showNFCSimulation && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-gray-900 rounded-xl p-6 max-w-md w-full shadow-2xl border border-white/10"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-white">NFC Tap Preview</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowNFCSimulation(false)} 
                className="h-8 w-8 p-0 text-white/60 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="bg-black/50 p-4 rounded-lg border border-white/10 text-center">
                <Zap className="w-12 h-12 text-blue-400 mx-auto mb-2" />
                <p className="text-white text-sm">This simulates the notification appearing on a phone when your card is tapped.</p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CardPreview;