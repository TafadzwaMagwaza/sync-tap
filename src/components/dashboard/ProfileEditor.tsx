import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Upload,
  Save,
  User,
  Building,
  Phone,
  Mail,
  Globe,
  Camera,
  X,
  AlertCircle,
  CheckCircle,
  Image as ImageIcon,
  MapPin,
  Plus,
  Music,
  Video,
  MessageCircle,
  Share2,
  FileText,
  Play,
  Eye,
  EyeOff,
  Code,
  Link,
  ExternalLink,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import React from "react";
import { updateProfile } from "@/lib/profile-utils";

// Banner Component
interface BannerProps {
  type?: "info" | "warning" | "success" | "error";
  message: string;
  actionText?: string;
  onAction?: () => void;
  dismissible?: boolean;
  autoDismiss?: number;
}

const countries = [
  { name: "South Africa", code: "za", dialCode: "+27" },
  { name: "Namibia", code: "na", dialCode: "+264" },
  { name: "Botswana", code: "bw", dialCode: "+267" },
  { name: "Zimbabwe", code: "zw", dialCode: "+263" },
  { name: "Mozambique", code: "mz", dialCode: "+258" },
  { name: "Zambia", code: "zm", dialCode: "+260" },
  { name: "Lesotho", code: "ls", dialCode: "+266" },
  { name: "Eswatini", code: "sz", dialCode: "+268" },
  { name: "Malawi", code: "mw", dialCode: "+265" },
  { name: "Angola", code: "ao", dialCode: "+244" },
  { name: "United States", code: "us", dialCode: "+1" },
  { name: "United Kingdom", code: "gb", dialCode: "+44" },
  { name: "India", code: "in", dialCode: "+91" },
  { name: "Nigeria", code: "ng", dialCode: "+234" },
  { name: "Kenya", code: "ke", dialCode: "+254" },
  { name: "Ghana", code: "gh", dialCode: "+233" },
  { name: "Uganda", code: "ug", dialCode: "+256" },
  { name: "Australia", code: "au", dialCode: "+61" },
];

const Banner = ({
  type = "info",
  message,
  actionText,
  onAction,
  dismissible = true,
  autoDismiss
}: BannerProps) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (autoDismiss && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, autoDismiss);

      return () => clearTimeout(timer);
    }
  }, [autoDismiss, isVisible]);

  if (!isVisible) return null;

  const getStyles = () => {
    const baseStyles = "border-l-4 p-3 sm:p-4 mb-4 sm:mb-6 shadow-md";

    switch (type) {
      case "success":
        return cn(baseStyles, "bg-green-50 border-green-400 text-green-700");
      case "warning":
        return cn(baseStyles, "bg-yellow-50 border-yellow-400 text-yellow-700");
      case "error":
        return cn(baseStyles, "bg-red-50 border-red-400 text-red-700");
      default:
        return cn(baseStyles, "bg-blue-50 border-blue-400 text-blue-700");
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />;
      case "warning":
      case "error":
        return <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />;
      default:
        return <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />;
    }
  };

  return (
    <Card className={getStyles()}>
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
          <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 mt-0.5">
              {getIcon()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium break-words">{message}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-4">
            {actionText && onAction && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onAction}
                className="text-current hover:bg-current/10 h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm flex-1 sm:flex-none"
              >
                {actionText}
              </Button>
            )}
            
            {dismissible && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
                className="text-current hover:bg-current/10 h-7 sm:h-8 w-7 sm:w-8 p-0 flex-shrink-0"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Profile Banners Component
const ProfileBanners = ({ profileData }: { profileData: any }) => {
  const [showWelcome, setShowWelcome] = useState(true);
  
  const calculateCompletion = () => {
    const fields = [
      profileData?.first_name,
      profileData?.last_name,
      profileData?.role_title,
      profileData?.business_name,
      profileData?.email,
      profileData?.address,
      profileData?.profile_image_url,
      profileData?.about
    ];

    const filledFields = fields.filter(field => field && field.trim() !== '').length;
    return Math.round((filledFields / fields.length) * 100);
  };

  const completionPercentage = calculateCompletion();
  const isProfileComplete = completionPercentage >= 80;

  const handleGetStarted = () => {
    const inputs = document.querySelectorAll('input, textarea');
    const firstEmptyField = Array.from(inputs).find(field => {
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        return !field.value || field.value.trim() === '';
      }
      return false;
    });

    if (firstEmptyField) {
      firstEmptyField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (firstEmptyField as HTMLElement).focus();
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {showWelcome && completionPercentage < 20 && (
        <Banner 
          type="info" 
          message="Welcome to your profile! Complete your profile to make the most of your experience." 
          actionText="Get Started" 
          onAction={handleGetStarted} 
          autoDismiss={8000} 
        />
      )}

      {isProfileComplete && (
        <Banner
          type="success"
          message="Great! Your profile is complete and looking professional."
          autoDismiss={5000}
        />
      )}
    </div>
  );
};

// Smart URL truncation function
const truncateUrl = (url: string, maxLength: number = 35): string => {
  if (!url) return "Not set";
  if (url.length <= maxLength) return url;

  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname;
    if (domain.length >= maxLength - 6) {
      return domain.substring(0, maxLength - 3) + '...';
    }
    return domain + '/...';
  } catch {
    return url.substring(0, maxLength - 3) + '...';
  }
};

// Utility function to parse full phone number
const parsePhoneNumber = (fullPhone: string | null | undefined, defaultCountryCode: string = '+27'): { countryCode: string; localNumber: string } => {
  if (!fullPhone) {
    return { countryCode: defaultCountryCode, localNumber: '' };
  }

  const cleanPhone = fullPhone.replace(/[^\d+]/g, '');
  const matchedCountry = countries.find(country => cleanPhone.startsWith(country.dialCode.replace('+', '')));
  
  if (matchedCountry) {
    const code = matchedCountry.dialCode;
    const local = cleanPhone.substring(code.length - 1);
    return { countryCode: code, localNumber: local };
  }

  if (cleanPhone.startsWith('27')) {
    return { countryCode: '+27', localNumber: cleanPhone.substring(2) };
  }

  return { countryCode: defaultCountryCode, localNumber: cleanPhone };
};

// Embedded Content Types
type EmbedType = "video" | "social" | "promotion" | "custom";

interface EmbeddedContent {
  enabled: boolean;
  type: EmbedType;
  title: string;
  url: string;
  customHtml?: string;
  customImage?: string;
  autoplay: boolean;
  showControls: boolean;
  isPublic: boolean;
}

// Image Upload Section Component - RESPONSIVE
interface ImageUploadSectionProps {
  embeddedContent: EmbeddedContent;
  onEmbedChange: (field: keyof EmbeddedContent, value: any) => void;
}

const ImageUploadSection = ({ embeddedContent, onEmbedChange }: ImageUploadSectionProps) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (JPEG, PNG, GIF).",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/promotions/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(fileName);

      onEmbedChange("customImage", publicUrl);
      
      toast({
        title: "Image uploaded!",
        description: "Your promotion image has been uploaded successfully."
      });
      
    } catch (error: any) {
      console.error('Upload error:', error);
      const reader = new FileReader();
      reader.onload = (e) => {
        onEmbedChange("customImage", e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      toast({
        title: "Upload completed",
        description: "Image preview is available (local preview)."
      });
    } finally {
      setUploading(false);
    }
  };

  const sampleImages = [
    { url: 'https://picsum.photos/seed/promo1/1200/630', label: 'Business' },
    { url: 'https://picsum.photos/seed/promo2/1200/630', label: 'Technology' },
    { url: 'https://picsum.photos/seed/promo3/1200/630', label: 'Nature' },
    { url: 'https://picsum.photos/seed/promo4/1200/630', label: 'Abstract' },
    { url: 'https://picsum.photos/seed/promo5/1200/630', label: 'Urban' },
    { url: 'https://picsum.photos/seed/promo6/1200/630', label: 'Creative' },
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="space-y-2">
        <Label htmlFor="promotion-image" className="text-xs sm:text-sm font-medium">
          Promotion Image
        </Label>

        {/* Drag & Drop Area - RESPONSIVE */}
        <div
          className={`border-2 border-dashed rounded-lg p-4 sm:p-6 text-center transition-colors ${
            dragOver ? 'border-green-500 bg-green-50' : 'border-gray-300'
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const files = e.dataTransfer.files;
            if (files[0]) handleFileUpload(files[0]);
          }}
        >
          {embeddedContent.customImage ? (
            <div className="flex flex-col items-center gap-3 sm:gap-4">
              <img 
                src={embeddedContent.customImage} 
                alt="Promotion preview" 
                className="w-full max-w-md h-auto object-cover rounded-lg border-2 border-green-200"
              />
              <div className="flex flex-wrap gap-2 justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 text-xs sm:text-sm"
                  disabled={uploading}
                >
                  {uploading ? (
                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
                  )}
                  Change Image
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEmbedChange("customImage", "")}
                  disabled={uploading}
                >
                  <X className="w-3 h-3 sm:w-4 sm:h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
              <p className="text-xs sm:text-sm text-gray-600 px-2">
                Drag & drop an image here, or click to browse
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 text-xs sm:text-sm"
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Select Image"
                )}
              </Button>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            id="promotion-image"
            name="promotion-image"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className="hidden"
          />
        </div>
        
        <p className="text-xs text-muted-foreground px-1">
          Recommended: 1200x630px. JPG, PNG, GIF (max 5MB)
        </p>
      </div>

      {/* Sample Images Grid - RESPONSIVE */}
      <div className="space-y-2">
        <Label className="text-xs sm:text-sm font-medium">Or choose from sample images:</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
          {sampleImages.map((img, index) => (
            <div
              key={index}
              className={`cursor-pointer border-2 rounded-lg overflow-hidden transition-all ${
                embeddedContent.customImage === img.url 
                  ? 'border-green-500 ring-2 ring-green-200' 
                  : 'border-gray-200 hover:border-green-300'
              }`}
              onClick={() => onEmbedChange("customImage", img.url)}
            >
              <img 
                src={img.url} 
                alt={img.label}
                className="w-full h-20 sm:h-24 object-cover"
              />
              <div className="p-1.5 sm:p-2 text-xs text-center text-gray-600 bg-gray-50">
                {img.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Embedded Content Editor Component - RESPONSIVE
interface EmbeddedContentEditorProps {
  embeddedContent: EmbeddedContent;
  onChange: (content: EmbeddedContent) => void;
}

const EmbeddedContentEditor = ({ embeddedContent, onChange }: EmbeddedContentEditorProps) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [socialPreview, setSocialPreview] = useState<{
    image?: string;
    title?: string;
    description?: string;
    type?: string;
    fallback?: boolean;
  } | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const handleEmbedChange = (field: keyof EmbeddedContent, value: any) => {
    const updatedContent = {
      ...embeddedContent,
      [field]: value
    };
    onChange(updatedContent);

    if ((field === 'url' || field === 'autoplay' || field === 'type' || field === 'customHtml' || field === 'customImage') && updatedContent.url) {
      generatePreview(updatedContent);
    }
  };

  const fetchSocialPreview = async (url: string) => {
    setLoadingPreview(true);
    setPreviewError(null);

    try {
      try {
        new URL(url);
      } catch (urlError) {
        throw new Error('Please enter a valid URL (e.g., https://instagram.com/p/...)');
      }

      await generateClientSidePreview(url);
      
    } catch (error: any) {
      console.error('❌ Error generating preview:', error);
      setPreviewError(error.message);
      await generateClientSidePreview(url);
    } finally {
      setLoadingPreview(false);
    }
  };

  const generateClientSidePreview = async (url: string) => {
    try {
      let hostname = 'social platform';
      let fallbackImage = `https://picsum.photos/400/400?random=${Date.now()}`;
      let fallbackTitle = embeddedContent.title || 'Social Media Post';
      let fallbackDescription = 'Enter a valid social media URL to see preview';
      let fallbackType = 'social';

      try {
        const urlObj = new URL(url);
        hostname = urlObj.hostname;
        fallbackDescription = `Content from ${hostname}`;
      } catch (urlError) {
        console.log('⚠️ Invalid URL, using generic fallback');
      }

      if (url.includes('instagram.com')) {
        fallbackTitle = 'Instagram Post';
        fallbackType = 'instagram';
        
        const postIdMatch = url.match(/instagram\.com\/p\/([^\/\?]+)/) || 
                           url.match(/instagram\.com\/reel\/([^\/\?]+)/);
        
        if (postIdMatch) {
          const postId = postIdMatch[1];
          fallbackDescription = `Instagram post: ${postId}`;
          fallbackImage = `https://picsum.photos/seed/instagram${postId}/400/400`;
        } else {
          fallbackImage = 'https://picsum.photos/seed/instagram/400/400';
        }
      } 
      else if (url.includes('youtube.com') || url.includes('youtu.be')) {
        fallbackTitle = 'YouTube Video';
        fallbackType = 'youtube';
        
        const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
        if (videoId) {
          fallbackDescription = `YouTube video: ${videoId}`;
          fallbackImage = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        } else {
          fallbackImage = 'https://picsum.photos/seed/youtube/800/450';
        }
      }
      else if (url.includes('tiktok.com')) {
        fallbackImage = 'https://picsum.photos/seed/tiktok/400/600';
        fallbackTitle = 'TikTok Video';
        fallbackType = 'tiktok';
      }
      else if (url.includes('twitter.com') || url.includes('x.com')) {
        fallbackImage = 'https://picsum.photos/seed/twitter/400/300';
        fallbackTitle = 'Twitter Post';
        fallbackType = 'twitter';
      }
      else if (url.includes('vimeo.com')) {
        fallbackImage = 'https://picsum.photos/seed/vimeo/800/450';
        fallbackTitle = 'Vimeo Video';
        fallbackType = 'vimeo';
      }
      else if (url.includes('facebook.com')) {
        fallbackImage = 'https://picsum.photos/seed/facebook/400/400';
        fallbackTitle = 'Facebook Post';
        fallbackType = 'facebook';
      }
      else if (url.includes('linkedin.com')) {
        fallbackImage = 'https://picsum.photos/seed/linkedin/400/400';
        fallbackTitle = 'LinkedIn Post';
        fallbackType = 'linkedin';
      }

      setSocialPreview({
        image: fallbackImage,
        title: fallbackTitle,
        description: fallbackDescription,
        type: fallbackType,
        fallback: true
      });

    } catch (error) {
      console.error('💥 Client-side preview error:', error);
      setSocialPreview({
        image: `https://picsum.photos/400/400?random=${Date.now()}`,
        title: embeddedContent.title || 'Social Media Post',
        description: 'Social media content preview',
        type: 'social',
        fallback: true
      });
    }
  };

  const generatePreview = async (content = embeddedContent) => {
    if (!content.url && content.type !== 'custom') {
      setPreviewUrl("");
      setShowPreview(false);
      setSocialPreview(null);
      setPreviewError(null);
      return;
    }

    try {
      switch (content.type) {
        case "video":
          if (content.url.includes('youtube.com') || content.url.includes('youtu.be')) {
            const videoId = content.url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
            if (videoId) {
              const params = new URLSearchParams();
              if (content.autoplay) params.append('autoplay', '1');
              if (!content.showControls) params.append('controls', '0');
              params.append('modestbranding', '1');
              setPreviewUrl(`https://www.youtube.com/embed/${videoId[1]}?${params.toString()}`);
              setShowPreview(true);
              setSocialPreview(null);
              setPreviewError(null);
            } else {
              setPreviewError('Invalid YouTube URL');
            }
          } else if (content.url.includes('vimeo.com')) {
            const videoId = content.url.match(/vimeo\.com\/(\d+)/);
            if (videoId) {
              const params = new URLSearchParams();
              if (content.autoplay) params.append('autoplay', '1');
              setPreviewUrl(`https://player.vimeo.com/video/${videoId[1]}?${params.toString()}`);
              setShowPreview(true);
              setSocialPreview(null);
              setPreviewError(null);
            } else {
              setPreviewError('Invalid Vimeo URL');
            }
          } else {
            setPreviewError('Unsupported video platform. Use YouTube or Vimeo URLs.');
          }
          break;

        case "social":
          setPreviewUrl("");
          setShowPreview(true);
          
          if (content.url.includes('instagram.com')) {
            setPreviewError('Instagram preview shows placeholder images due to platform restrictions.');
          }
          
          await fetchSocialPreview(content.url);
          break;

        case "promotion":
          setPreviewUrl("");
          setShowPreview(true);
          setSocialPreview({
            image: content.customImage || `https://picsum.photos/seed/promotion/600/300`,
            title: content.title || 'Special Promotion',
            description: content.customHtml || 'Check out this amazing offer!',
            type: 'promotion'
          });
          setPreviewError(null);
          break;

        case "custom":
          setPreviewUrl("");
          setShowPreview(true);
          setSocialPreview(null);
          setPreviewError(null);
          break;

        default:
          setPreviewUrl("");
          setShowPreview(false);
          setSocialPreview(null);
          setPreviewError(null);
      }
    } catch (error) {
      console.error('Error generating preview:', error);
      setPreviewUrl("");
      setShowPreview(false);
      setSocialPreview(null);
      setPreviewError('Failed to generate preview');
    }
  };

  const handlePreviewClick = async () => {
    await generatePreview();
  };

  const embedTypes = [
    { id: "video" as EmbedType, label: "Video", icon: Video, description: "Embed YouTube, Vimeo videos" },
    { id: "social" as EmbedType, label: "Social Post", icon: Share2, description: "Embed social media posts" },
    { id: "promotion" as EmbedType, label: "Promotion", icon: FileText, description: "Showcase offers" },
    { id: "custom" as EmbedType, label: "Custom HTML", icon: Code, description: "Add custom content" }
  ];

  const renderPreview = () => {
    if (!showPreview) return null;

    switch (embeddedContent.type) {
      case "video":
        return previewUrl ? (
          <div className="aspect-video bg-black rounded-lg overflow-hidden border">
            <iframe
              src={previewUrl}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
              title="Embedded content preview"
            />
          </div>
        ) : (
          <div className="aspect-video bg-gray-100 rounded-lg border flex items-center justify-center p-4">
            <div className="text-center">
              <Video className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 text-xs sm:text-sm">Enter a valid video URL to see preview</p>
              {previewError && (
                <p className="text-red-500 text-xs sm:text-sm mt-2">{previewError}</p>
              )}
            </div>
          </div>
        );

      case "social":
        return (
          <Card className="border-2 border-blue-200 bg-white shadow-sm">
            <CardContent className="p-0">
              {loadingPreview ? (
                <div className="aspect-square sm:aspect-video bg-gray-100 flex items-center justify-center">
                  <div className="text-center p-4">
                    <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 animate-spin mx-auto mb-2" />
                    <p className="text-gray-600 text-xs sm:text-sm">Generating preview...</p>
                  </div>
                </div>
              ) : socialPreview?.image ? (
                <div className="aspect-square sm:aspect-video overflow-hidden relative bg-gray-50">
                  <img 
                    src={socialPreview.image} 
                    alt="Social media preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const platform = socialPreview.type || 'social';
                      e.currentTarget.src = `https://picsum.photos/seed/${platform}/400/300`;
                      e.currentTarget.className = "w-full h-full object-cover bg-gray-200";
                    }}
                  />
                  {socialPreview.type && (
                    <Badge 
                      className="absolute top-2 left-2 bg-black/70 text-white text-xs"
                      variant="secondary"
                    >
                      {socialPreview.type}
                    </Badge>
                  )}
                  {socialPreview.fallback && (
                    <Badge 
                      className="absolute top-2 right-2 bg-orange-500/80 text-white text-xs"
                      variant="secondary"
                    >
                      Preview
                    </Badge>
                  )}
                </div>
              ) : (
                <div className="aspect-square sm:aspect-video bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                  <Share2 className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
                </div>
              )}
              
              <div className="p-3 sm:p-4">
                <div className="flex items-start gap-2 sm:gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm sm:text-base break-words">
                      {socialPreview?.title || embeddedContent.title || "Social Media Post"}
                    </h4>
                    {socialPreview?.description && (
                      <p className="text-gray-600 text-xs sm:text-sm mt-1 line-clamp-2">
                        {socialPreview.description}
                      </p>
                    )}
                    
                    {previewError && (
                      <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-orange-700 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                          <span className="break-words">⚠️ {previewError}</span>
                        </div>
                      </div>
                    )}
                    
                    {embeddedContent.url && (
                      <div className="mt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <Badge variant="secondary" className="bg-gray-100 text-gray-700 text-xs break-all">
                          <ExternalLink className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="truncate">{truncateUrl(embeddedContent.url, 20)}</span>
                        </Badge>
                        <Button 
                          variant="outline" 
                          size="sm"
                          asChild
                          className="text-xs w-full sm:w-auto"
                        >
                          <a 
                            href={embeddedContent.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 justify-center"
                          >
                            View Original
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case "promotion":
        return (
          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 shadow-sm">
            <CardContent className="p-0">
              {(embeddedContent.customImage || socialPreview?.image) && (
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={embeddedContent.customImage || socialPreview?.image} 
                    alt="Promotion preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://picsum.photos/seed/promotion/800/450';
                    }}
                  />
                </div>
              )}
              
              <div className="p-3 sm:p-4">
                <div className="flex items-start gap-2 sm:gap-3">
                  <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-green-900 text-base sm:text-lg break-words">
                      {embeddedContent.title || "Special Promotion"}
                    </h4>
                    
                    {embeddedContent.customHtml && (
                      <p className="text-green-700 text-xs sm:text-sm mt-2 break-words">
                        {embeddedContent.customHtml}
                      </p>
                    )}
                    
                    {embeddedContent.customImage && (
                      <Badge variant="secondary" className="bg-green-100 text-green-700 mt-2 text-xs">
                        <ImageIcon className="w-3 h-3 mr-1" />
                        Custom Image
                      </Badge>
                    )}
                    
                    {embeddedContent.url && (
                      <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs break-all">
                          <Link className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="truncate">{truncateUrl(embeddedContent.url, 20)}</span>
                        </Badge>
                        <Button 
                          size="sm" 
                          className="bg-green-600 hover:bg-green-700 text-white text-xs w-full sm:w-auto"
                          asChild
                        >
                          <a href={embeddedContent.url} target="_blank" rel="noopener noreferrer">
                            Learn More
                          </a>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case "custom":
        return embeddedContent.customHtml ? (
          <div className="border-2 border-purple-200 rounded-lg bg-white p-3 sm:p-4">
            <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2 text-sm sm:text-base">
              <Code className="w-4 h-4 sm:w-5 sm:h-5" />
              Custom HTML Preview
            </h4>
            <div 
              className="prose prose-sm max-w-none bg-gray-50 p-3 sm:p-4 rounded border min-h-[150px] sm:min-h-[200px] overflow-auto"
              dangerouslySetInnerHTML={{ __html: embeddedContent.customHtml }}
            />
          </div>
        ) : (
          <div className="border-2 border-gray-200 rounded-lg bg-gray-50 p-4 sm:p-6 text-center">
            <Code className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 text-xs sm:text-sm">Add custom HTML code to see preview</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Enable/Disable Toggle - RESPONSIVE */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex-1">
          <Label htmlFor="embedded-content-toggle" className="text-base sm:text-lg font-semibold">
            Embedded Content
          </Label>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Add videos, social posts, or custom content to your profile
          </p>
        </div>
        <Button
          id="embedded-content-toggle"
          name="embedded-content-toggle"
          variant={embeddedContent.enabled ? "default" : "outline"}
          onClick={() => handleEmbedChange("enabled", !embeddedContent.enabled)}
          className="w-full sm:w-auto text-sm"
          size="sm"
        >
          {embeddedContent.enabled ? (
            <>
              <Eye className="w-4 h-4 mr-2" />
              Enabled
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4 mr-2" />
              Disabled
            </>
          )}
        </Button>
      </div>

      {embeddedContent.enabled && (
        <>
          {/* Embed Type Selection - RESPONSIVE */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
            {embedTypes.map((type) => (
              <Card 
                key={type.id}
                className={cn(
                  "cursor-pointer transition-all border-2",
                  embeddedContent.type === type.id 
                    ? "border-primary shadow-md" 
                    : "border-border hover:border-primary/50"
                )}
                onClick={() => handleEmbedChange("type", type.id)}
              >
                <CardContent className="p-3 sm:p-4 text-center">
                  <type.icon className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2 text-primary" />
                  <h4 className="font-semibold text-xs sm:text-sm">{type.label}</h4>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 hidden sm:block">
                    {type.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Content Configuration - RESPONSIVE */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">
                {embeddedContent.type === "video" && "Video Settings"}
                {embeddedContent.type === "social" && "Social Post Settings"}
                {embeddedContent.type === "promotion" && "Promotion Settings"}
                {embeddedContent.type === "custom" && "Custom HTML Settings"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="embed-title" className="text-xs sm:text-sm">Title</Label>
                <Input
                  id="embed-title"
                  name="embed-title"
                  value={embeddedContent.title}
                  onChange={(e) => handleEmbedChange("title", e.target.value)}
                  placeholder="Enter a title for your embedded content"
                  className="text-sm"
                />
              </div>

              {/* URL Input */}
              {(embeddedContent.type === "video" || embeddedContent.type === "social" || embeddedContent.type === "promotion") && (
                <div className="space-y-2">
                  <Label htmlFor="embed-url" className="text-xs sm:text-sm">
                    {embeddedContent.type === "video" ? "Video URL" : embeddedContent.type === "social" ? "Post URL" : "Promotion URL"}
                  </Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      id="embed-url"
                      name="embed-url"
                      value={embeddedContent.url}
                      onChange={(e) => handleEmbedChange("url", e.target.value)}
                      placeholder={
                        embeddedContent.type === "video"
                          ? "https://youtube.com/watch?v=..."
                          : embeddedContent.type === "social"
                          ? "https://instagram.com/p/..."
                          : "https://your-promotion.com"
                      }
                      className="flex-1 text-sm"
                    />
                    <Button
                      variant="outline"
                      onClick={handlePreviewClick}
                      disabled={loadingPreview || !embeddedContent.url}
                      className="w-full sm:w-auto sm:min-w-[100px] text-sm"
                      size="sm"
                    >
                      {loadingPreview ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Preview
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* Custom Image Upload for Promotions */}
              {embeddedContent.type === "promotion" && (
                <ImageUploadSection
                  embeddedContent={embeddedContent}
                  onEmbedChange={handleEmbedChange}
                />
              )}

              {/* Custom HTML Input */}
              {embeddedContent.type === "custom" && (
                <div className="space-y-2">
                  <Label htmlFor="custom-html" className="text-xs sm:text-sm">Custom HTML Code</Label>
                  <Textarea
                    id="custom-html"
                    name="custom-html"
                    value={embeddedContent.customHtml}
                    onChange={(e) => handleEmbedChange("customHtml", e.target.value)}
                    placeholder="Paste your HTML embed code here..."
                    rows={6}
                    className="text-sm font-mono"
                  />
                </div>
              )}

              {/* Promotion Content */}
              {embeddedContent.type === "promotion" && (
                <div className="space-y-2">
                  <Label htmlFor="promotion-description" className="text-xs sm:text-sm">Description</Label>
                  <Textarea
                    id="promotion-description"
                    name="promotion-description"
                    value={embeddedContent.customHtml}
                    onChange={(e) => handleEmbedChange("customHtml", e.target.value)}
                    placeholder="Describe your promotion or offer..."
                    rows={3}
                    className="text-sm"
                  />
                </div>
              )}

              {/* Settings - RESPONSIVE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 sm:pt-4 border-t">
                {embeddedContent.type === "video" && (
                  <>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="autoplay"
                        name="autoplay"
                        checked={embeddedContent.autoplay}
                        onChange={(e) => handleEmbedChange("autoplay", e.target.checked)}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                      />
                      <Label htmlFor="autoplay" className="text-xs sm:text-sm font-medium cursor-pointer">
                        Autoplay video
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="show-controls"
                        name="show-controls"
                        checked={embeddedContent.showControls}
                        onChange={(e) => handleEmbedChange("showControls", e.target.checked)}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                      />
                      <Label htmlFor="show-controls" className="text-xs sm:text-sm font-medium cursor-pointer">
                        Show controls
                      </Label>
                    </div>
                  </>
                )}
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is-public"
                    name="is-public"
                    checked={embeddedContent.isPublic}
                    onChange={(e) => handleEmbedChange("isPublic", e.target.checked)}
                    className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                  />
                  <Label htmlFor="is-public" className="text-xs sm:text-sm font-medium cursor-pointer">
                    Publicly visible
                  </Label>
                </div>
              </div>

              {/* Preview Section */}
              {showPreview && (
                <div className="pt-3 sm:pt-4 border-t">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 sm:mb-4 gap-2">
                    <Label className="text-base sm:text-lg font-semibold">Preview</Label>
                    <Badge variant="secondary" className="text-xs">
                      {embeddedContent.type} • {embeddedContent.isPublic ? "Public" : "Private"}
                    </Badge>
                  </div>
                  {renderPreview()}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Settings Status Display - RESPONSIVE */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Current Settings</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium capitalize">{embeddedContent.type}</span>
                  </div>
                  {embeddedContent.type === "video" && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Autoplay:</span>
                      <Badge variant={embeddedContent.autoplay ? "default" : "secondary"} className="text-xs">
                        {embeddedContent.autoplay ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                  )}
                  {embeddedContent.type === "promotion" && embeddedContent.customImage && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Custom Image:</span>
                      <Badge variant="default" className="text-xs">
                        Uploaded
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  {embeddedContent.type === "video" && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Controls:</span>
                      <Badge variant={embeddedContent.showControls ? "default" : "secondary"} className="text-xs">
                        {embeddedContent.showControls ? "Visible" : "Hidden"}
                      </Badge>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Visibility:</span>
                    <Badge variant={embeddedContent.isPublic ? "default" : "secondary"} className="text-xs">
                      {embeddedContent.isPublic ? "Public" : "Private"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

// Social Links Selector Component - RESPONSIVE
interface SocialLink {
  platform: string;
  url: string;
}

interface SocialLinksSelectorProps {
  socialLinks: Record<string, string>;
  onChange: (links: Record<string, string>) => void;
}

const socialCategories = [
  {
    id: "development",
    name: "Development",
    icon: Code,
    platforms: [
      { key: 'github', label: 'GitHub', placeholder: 'https://github.com/yourusername' },
      { key: 'gitlab', label: 'GitLab', placeholder: 'https://gitlab.com/yourusername' },
      { key: 'bitbucket', label: 'Bitbucket', placeholder: 'https://bitbucket.org/yourusername' },
      { key: 'stackoverflow', label: 'Stack Overflow', placeholder: 'https://stackoverflow.com/users/youruserid' },
      { key: 'codepen', label: 'CodePen', placeholder: 'https://codepen.io/yourusername' },
      { key: 'replit', label: 'Replit', placeholder: 'https://replit.com/@yourusername' }
    ]
  },
  {
    id: "tech_professional",
    name: "Tech & Professional",
    icon: Building,
    platforms: [
      { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourprofile' },
      { key: 'github', label: 'GitHub', placeholder: 'https://github.com/yourusername' },
      { key: 'behance', label: 'Behance', placeholder: 'https://behance.net/yourusername' },
      { key: 'dribbble', label: 'Dribbble', placeholder: 'https://dribbble.com/yourusername' },
      { key: 'producthunt', label: 'Product Hunt', placeholder: 'https://www.producthunt.com/@yourusername' },
      { key: 'medium', label: 'Medium', placeholder: 'https://medium.com/@yourusername' }
    ]
  },
  {
    id: "music",
    name: "Music Platforms",
    icon: Music,
    platforms: [
      { key: 'spotify', label: 'Spotify', placeholder: 'https://open.spotify.com/user/yourprofile' },
      { key: 'apple_music', label: 'Apple Music', placeholder: 'https://music.apple.com/profile/yourname' },
      { key: 'soundcloud', label: 'SoundCloud', placeholder: 'https://soundcloud.com/yourprofile' },
      { key: 'tidal', label: 'Tidal', placeholder: 'https://tidal.com/browse/user/yourprofile' },
      { key: 'deezer', label: 'Deezer', placeholder: 'https://deezer.com/profile/yourusername' }
    ]
  },
  {
    id: "video",
    name: "Video Platforms",
    icon: Video,
    platforms: [
      { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@yourchannel' },
      { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@yourusername' },
      { key: 'twitch', label: 'Twitch', placeholder: 'https://twitch.tv/yourusername' },
      { key: 'vimeo', label: 'Vimeo', placeholder: 'https://vimeo.com/yourusername' }
    ]
  },
  {
    id: "real_estate",
    name: "Real Estate",
    icon: Building,
    platforms: [
      { key: 'property24', label: 'Property 24', placeholder: 'https://www.property24.com/agent-profile/yourname' },
      { key: 'privateproperty', label: 'Private Property', placeholder: 'https://www.privateproperty.co.za/agent/yourname' },
      { key: 'lamudi', label: 'Lamudi', placeholder: 'https://lamudi.co.za/agent/yourname' }
    ]
  },
  {
    id: "social",
    name: "Social Media",
    icon: Share2,
    platforms: [
      { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourusername' },
      { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourprofile' },
      { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/yourusername' },
      { key: 'threads', label: 'Threads', placeholder: 'https://threads.net/yourusername' },
      { key: 'bluesky', label: 'Bluesky', placeholder: 'https://bsky.app/profile/yourusername' }
    ]
  },
  {
    id: "messaging",
    name: "Messaging",
    icon: MessageCircle,
    platforms: [
      { key: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/yournumber' },
      { key: 'telegram', label: 'Telegram', placeholder: 'https://t.me/yourusername' },
      { key: 'discord', label: 'Discord', placeholder: 'https://discord.gg/yourserver' },
      { key: 'signal', label: 'Signal', placeholder: 'https://signal.me/yournumber' }
    ]
  },
  {
    id: "business",
    name: "Business Tools",
    icon: FileText,
    platforms: [
      { key: 'calendly', label: 'Calendly', placeholder: 'https://calendly.com/yourusername' },
      { key: 'notion', label: 'Notion', placeholder: 'https://notion.so/yourworkspace' },
      { key: 'slack', label: 'Slack', placeholder: 'https://yourworkspace.slack.com' },
      { key: 'zoom', label: 'Zoom', placeholder: 'https://zoom.us/j/yourmeetingid' },
      { key: 'microsoft_teams', label: 'Microsoft Teams', placeholder: 'https://teams.microsoft.com/l/team/yourteam' }
    ]
  },
  {
    id: "other",
    name: "Other Platforms",
    icon: Globe,
    platforms: [
      { key: 'pinterest', label: 'Pinterest', placeholder: 'https://pinterest.com/yourprofile' },
      { key: 'snapchat', label: 'Snapchat', placeholder: 'https://snapchat.com/add/yourusername' },
      { key: 'reddit', label: 'Reddit', placeholder: 'https://reddit.com/user/yourusername' },
      { key: 'quora', label: 'Quora', placeholder: 'https://quora.com/profile/yourusername' }
    ]
  }
];

const SocialLinksSelector = ({ socialLinks, onChange }: SocialLinksSelectorProps) => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [customPlatforms, setCustomPlatforms] = useState<SocialLink[]>([]);

  const handleAddPlatform = (platformKey: string, placeholder: string) => {
    onChange({
      ...socialLinks,
      [platformKey]: socialLinks[platformKey] || ""
    });
  };

  const handleRemovePlatform = (platformKey: string) => {
    const newLinks = { ...socialLinks };
    delete newLinks[platformKey];
    onChange(newLinks);
  };

  const handleUrlChange = (platformKey: string, url: string) => {
    onChange({
      ...socialLinks,
      [platformKey]: url
    });
  };

  const addCustomPlatform = () => {
    const platformName = prompt("Enter platform name:");
    if (platformName && platformName.trim()) {
      const key = `custom_${Date.now()}`;
      const newCustomPlatform: SocialLink = {
        platform: platformName.trim(),
        url: ""
      };
      setCustomPlatforms(prev => [...prev, newCustomPlatform]);
      handleAddPlatform(key, "");
    }
  };

  const removeCustomPlatform = (index: number) => {
    const platformToRemove = customPlatforms[index];
    const newLinks = { ...socialLinks };
    Object.keys(newLinks).forEach(key => {
      if (key.startsWith('custom_') && newLinks[key] === platformToRemove.url) {
        delete newLinks[key];
      }
    });
    onChange(newLinks);
    setCustomPlatforms(prev => prev.filter((_, i) => i !== index));
  };

  const updateCustomPlatform = (index: number, url: string) => {
    setCustomPlatforms(prev =>
      prev.map((platform, i) =>
        i === index ? { ...platform, url } : platform
      )
    );
    const platformKey = `custom_${index}`;
    handleUrlChange(platformKey, url);
  };

  const activePlatforms = Object.keys(socialLinks).filter(key =>
    socialLinks[key] !== undefined && socialLinks[key] !== ""
  );

  const formatLabel = (name: string) => {
    const words = name.trim().split(/\s+/);
    return words.slice(0, 3).join(' ');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Category Selection - RESPONSIVE */}
      <div className="space-y-3 sm:space-y-4">
        <Label htmlFor="social-links-category" className="text-base sm:text-lg font-semibold">
          Add Social Media Links
        </Label>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Select a category to add specific platform links. Synq Tech supports more platforms than Linktree!
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
          {socialCategories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? 'default' : 'outline'}
              onClick={() => setActiveCategory(activeCategory === category.id ? null : category.id)}
              title={category.name}
              aria-label={category.name}
              className="w-full h-auto min-h-[70px] sm:min-h-[88px] px-2 sm:px-3 py-2 sm:py-3 flex flex-col items-center justify-center gap-1 sm:gap-2 overflow-hidden text-center"
            >
              <category.icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span
                className="w-full px-1 text-[11px] sm:text-[13px] leading-snug font-medium"
                style={{
                  whiteSpace: 'normal',
                  wordBreak: 'keep-all',
                  overflowWrap: 'normal',
                  hyphens: 'none',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {formatLabel(category.name)}
              </span>
            </Button>
          ))}
        </div>
      </div>

      {/* Active Platforms Badges - RESPONSIVE */}
      {activePlatforms.length > 0 && (
        <div className="space-y-2 sm:space-y-3">
          <Label className="text-xs sm:text-sm font-medium">Active Links ({activePlatforms.length})</Label>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {activePlatforms.map(platformKey => {
              const category = socialCategories.find(cat =>
                cat.platforms.some(p => p.key === platformKey)
              );
              const platform = category?.platforms.find(p => p.key === platformKey);

              return (
                <Badge
                  key={platformKey}
                  variant="secondary"
                  className="px-2 sm:px-3 py-1 flex items-center gap-1 sm:gap-2 text-xs"
                >
                  <span className="truncate max-w-[120px] sm:max-w-none">
                    {platform?.label || platformKey.replace('custom_', '')}
                  </span>
                  <button
                    onClick={() => handleRemovePlatform(platformKey)}
                    className="ml-1 hover:text-destructive flex-shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Platforms - RESPONSIVE */}
      {activeCategory && (
        <Card>
          <CardHeader className="p-4 sm:pb-3 sm:px-6 sm:pt-6">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              {socialCategories.find(cat => cat.id === activeCategory)?.icon && (
                React.createElement(socialCategories.find(cat => cat.id === activeCategory)!.icon, { className: "w-4 h-4 sm:w-5 sm:h-5" })
              )}
              <span className="truncate">{socialCategories.find(cat => cat.id === activeCategory)?.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4 p-4 sm:px-6 sm:pb-6">
            {socialCategories
              .find(cat => cat.id === activeCategory)
              ?.platforms.map((platform) => (
                <div key={platform.key} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={platform.key} className="text-xs sm:text-sm font-medium truncate">
                      {platform.label}
                    </Label>
                    {!socialLinks[platform.key] && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAddPlatform(platform.key, platform.placeholder)}
                        className="text-xs flex-shrink-0"
                      >
                        <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        Add
                      </Button>
                    )}
                  </div>

                  {socialLinks[platform.key] !== undefined && (
                    <div className="flex gap-2">
                      <Input
                        id={platform.key}
                        name={platform.key}
                        value={socialLinks[platform.key]}
                        onChange={(e) => handleUrlChange(platform.key, e.target.value)}
                        placeholder={platform.placeholder}
                        className="flex-1 text-sm"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleRemovePlatform(platform.key)}
                        className="flex-shrink-0 h-9 w-9 sm:h-10 sm:w-10"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {/* Custom Platform Addition - RESPONSIVE */}
      <Card>
        <CardHeader className="p-4 sm:px-6 sm:pt-6 sm:pb-4">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Add Custom Platform
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:px-6 sm:pb-6">
          <Button
            variant="outline"
            onClick={addCustomPlatform}
            className="w-full text-sm"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Custom Platform
          </Button>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">
            Can't find your platform? Add any custom platform URL.
          </p>
        </CardContent>
      </Card>

      {/* Active Links Preview - RESPONSIVE */}
      {activePlatforms.length > 0 && (
        <Card>
          <CardHeader className="p-4 sm:px-6 sm:pt-6 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Your Social Links ({activePlatforms.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 sm:space-y-3 p-4 sm:px-6 sm:pb-6">
            {activePlatforms.map(platformKey => {
              const category = socialCategories.find(cat =>
                cat.platforms.some(p => p.key === platformKey)
              );
              const platform = category?.platforms.find(p => p.key === platformKey);
              const url = socialLinks[platformKey];

              return (
                <div key={platformKey} className="flex flex-col sm:flex-row sm:items-center justify-between p-2 sm:p-3 border rounded-lg gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    {category?.icon &&
                      React.createElement(category.icon, {
                        className: "w-4 h-4 text-muted-foreground flex-shrink-0"
                      })
                    }
                    <span className="font-medium text-xs sm:text-sm truncate">
                      {platform?.label || platformKey.replace('custom_', '')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 justify-between sm:justify-end pl-6 sm:pl-0">
                    <span
                      className="text-xs sm:text-sm text-muted-foreground truncate flex-1 sm:flex-none sm:max-w-[150px] lg:max-w-[200px]"
                      title={url}
                    >
                      {truncateUrl(url, 25) || "Not set"}
                    </span>
                    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                      {url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                        >
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemovePlatform(platformKey)}
                        className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                      >
                        <X className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Main ProfileEditor Component - FULLY RESPONSIVE
interface ProfileEditorProps {
  profile: any;
  onUpdate: (data: any) => Promise<void>;
}

const ProfileEditor = ({ profile, onUpdate }: ProfileEditorProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    role_title: '',
    business_name: '',
    address: '',
    phoneCountryCode: '+27',
    phone: '',
    workPhoneCountryCode: '+27',
    workPhone: '',
    email: '',
    website: '',
    banner_image_url: '',
    social_links: {} as Record<string, string>,
    about: '',
    embedded_content: {
      enabled: false,
      type: "video" as EmbedType,
      title: "",
      url: "",
      customHtml: "",
      customImage: "",
      autoplay: false,
      showControls: true,
      isPublic: true
    }
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [profileImage, setProfileImage] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      const { countryCode: phoneCode, localNumber: phoneNum } = parsePhoneNumber(profile.phone, profile.phone_country_code || '+27');
      const { countryCode: workPhoneCode, localNumber: workPhoneNum } = parsePhoneNumber(profile.work_phone, profile.work_phone_country_code || '+27');

      setFormData({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        role_title: profile.role_title || '',
        business_name: profile.business_name || '',
        address: profile.address || '',
        phoneCountryCode: phoneCode,
        phone: phoneNum,
        workPhoneCountryCode: workPhoneCode,
        workPhone: workPhoneNum,
        email: profile.email || '',
        website: profile.website || '',
        banner_image_url: profile.banner_image_url || '',
        social_links: (profile.social_links as Record<string, string>) || {},
        about: profile.about || '',
        embedded_content: profile.embedded_content ? {
          enabled: !!profile.embedded_content.enabled,
          type: (profile.embedded_content.type || "video") as EmbedType,
          title: profile.embedded_content.title || "",
          url: profile.embedded_content.url || "",
          customHtml: profile.embedded_content.customHtml || "",
          customImage: profile.embedded_content.customImage || "",
          autoplay: !!profile.embedded_content.autoplay,
          showControls: profile.embedded_content.showControls ?? true,
          isPublic: profile.embedded_content.isPublic ?? true
        } : {
          enabled: false,
          type: "video" as EmbedType,
          title: "",
          url: "",
          customHtml: "",
          customImage: "",
          autoplay: false,
          showControls: true,
          isPublic: true
        }
      });

      setProfileImage(profile.profile_image_url || '');
      setBannerImage(profile.banner_image_url || '');
    }
  }, [profile]);

  const handleInputChange = (field: string, value: string | any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const updateData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        role_title: formData.role_title,
        business_name: formData.business_name,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        website: formData.website,
        about: formData.about,
        social_links: formData.social_links,
        embedded_content: formData.embedded_content,
        profile_image_url: profileImage,
        banner_image_url: bannerImage,
        phone_country_code: formData.phoneCountryCode,
        work_phone_country_code: formData.workPhoneCountryCode,
        work_phone: formData.workPhone
      };

      const result = await updateProfile(updateData);

      if (result.error) {
        throw result.error;
      }

      if (result.data) {
        await onUpdate(result.data);
      }

      toast({
        title: "Profile updated!",
        description: "Your profile has been saved successfully.",
      });

    } catch (error: any) {
      console.error('❌ Failed to save profile:', error);

      let errorMessage = "Please try again.";
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.code) {
        errorMessage = `Database error: ${error.code}`;
      }

      toast({
        title: "Failed to save profile",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (JPEG, PNG, GIF).",
          variant: "destructive"
        });
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 2MB.",
          variant: "destructive"
        });
        return;
      }

      setUploading(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/profile/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`;

      await onUpdate({
        ...formData,
        profile_image_url: cacheBustedUrl
      });

      setProfileImage('');
      setTimeout(() => {
        setProfileImage(cacheBustedUrl);
      }, 50);
      
      toast({
        title: "Image uploaded!",
        description: "Your profile picture has been updated successfully."
      });

    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleBannerUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (JPEG, PNG, GIF).",
          variant: "destructive"
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 5MB.",
          variant: "destructive"
        });
        return;
      }

      setUploadingBanner(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_banner.${fileExt}`;
      const filePath = `${user.id}/banner/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`;

      await onUpdate({
        ...formData,
        banner_image_url: cacheBustedUrl
      });

      setBannerImage('');
      setTimeout(() => {
        setBannerImage(cacheBustedUrl);
      }, 50);
      
      toast({
        title: "Banner uploaded!",
        description: "Your profile banner has been updated successfully."
      });

    } catch (error: any) {
      console.error('Banner upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload banner. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploadingBanner(false);
      if (bannerFileInputRef.current) {
        bannerFileInputRef.current.value = '';
      }
    }
  };

  const removeProfileImage = async () => {
    try {
      await onUpdate({
        ...formData,
        profile_image_url: null
      });

      setProfileImage('');
      
      toast({
        title: "Image removed",
        description: "Your profile picture has been removed."
      });

    } catch (error: any) {
      console.error('Remove error:', error);
      toast({
        title: "Error",
        description: "Failed to remove image. Please try again.",
        variant: "destructive"
      });
    }
  };

  const removeBannerImage = async () => {
    try {
      await onUpdate({
        ...formData,
        banner_image_url: null
      });

      setBannerImage('');
      
      toast({
        title: "Banner removed",
        description: "Your profile banner has been removed."
      });

    } catch (error: any) {
      console.error('Banner remove error:', error);
      toast({
        title: "Error",
        description: "Failed to remove banner. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      {/* Banners Section */}
      <ProfileBanners profileData={formData} />

      {/* Profile Editor Card - FULLY RESPONSIVE */}
      <Card className="bg-gradient-card border-card-border shadow-card overflow-hidden">
        {/* Banner Wallpaper Section - RESPONSIVE */}
        <div className="relative h-32 sm:h-40 md:h-48 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
          {bannerImage ? (
            <img 
              src={bannerImage} 
              alt="Profile banner" 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
              <ImageIcon className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white/50" />
            </div>
          )}
          
          {/* Banner Upload Controls - RESPONSIVE */}
          <div className="absolute top-2 sm:top-4 right-2 sm:right-4 flex flex-col sm:flex-row gap-1.5 sm:gap-2">
            <input
              type="file"
              ref={bannerFileInputRef}
              onChange={handleBannerUpload}
              accept="image/*"
              className="hidden"
              disabled={uploadingBanner}
              id="banner-upload"
              name="banner-upload"
            />
            <Button 
              variant="secondary"
              size="sm"
              onClick={() => bannerFileInputRef.current?.click()}
              className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm text-xs h-7 sm:h-8 px-2 sm:px-3"
              disabled={uploadingBanner}
            >
              {uploadingBanner ? (
                <>
                  <div className="animate-spin mr-1 sm:mr-2">
                    <Camera className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <span className="hidden sm:inline">Uploading...</span>
                  <span className="sm:hidden">...</span>
                </>
              ) : (
                <>
                  <Camera className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                  <span className="hidden sm:inline">{bannerImage ? 'Change' : 'Add'} Banner</span>
                </>
              )}
            </Button>
            
            {bannerImage && (
              <Button 
                variant="destructive"
                size="sm"
                onClick={removeBannerImage}
                className="bg-red-500/80 text-white hover:bg-red-600/80 backdrop-blur-sm h-7 sm:h-8 w-7 sm:w-8 p-0"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            )}
          </div>

          {/* Profile Image Overlay - RESPONSIVE */}
          <div className="absolute -bottom-10 sm:-bottom-12 md:-bottom-16 left-3 sm:left-4 md:left-6">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-gradient-hero rounded-full flex items-center justify-center shadow-glow overflow-hidden border-2 sm:border-4 border-card">
                {profileImage ? (
                  <img 
                    src={profileImage} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-primary-foreground" />
                )}
              </div>
              {profileImage && (
                <button
                  onClick={removeProfileImage}
                  className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 sm:p-1 shadow-md hover:bg-destructive/90 border border-card"
                >
                  <X className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Information Section - RESPONSIVE */}
        <div className="pt-12 sm:pt-16 md:pt-20 px-3 sm:px-4 md:px-6 pb-4 sm:pb-6">
          {/* Profile Header - RESPONSIVE */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="flex-1 min-w-0 w-full sm:w-auto">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate">
                {formData.first_name || 'First Name'} {formData.last_name || 'Last Name'}
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-0.5 sm:mt-1 truncate">
                {formData.role_title || 'Job Title / Role'}
              </p>
              <p className="text-xs sm:text-sm md:text-base text-muted-foreground truncate">
                {formData.business_name || 'Company / Business'}
              </p>
            </div>
            
            <div className="space-y-1.5 sm:space-y-2 w-full sm:w-auto">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
                disabled={uploading}
                id="profile-image-upload"
                name="profile-image-upload"
              />
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="border-primary/20 hover:bg-primary/10 w-full sm:w-auto text-xs sm:text-sm h-8 sm:h-9"
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <div className="animate-spin mr-1 sm:mr-2">
                      <Camera className="w-3 h-3 sm:w-4 sm:h-4" />
                    </div>
                    <span className="hidden sm:inline">Uploading...</span>
                    <span className="sm:hidden">...</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    Change Photo
                  </>
                )}
              </Button>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center sm:text-right">
                JPG, PNG or GIF (max 2MB)
              </p>
            </div>
          </div>

          <Separator className="my-4 sm:my-6" />

          <CardContent className="p-0 space-y-4 sm:space-y-6">
            {/* Basic Information - RESPONSIVE */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                Profile Information
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="first_name" className="text-xs sm:text-sm font-medium">First Name</Label>
                  <Input
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={(e) => handleInputChange('first_name', e.target.value)}
                    placeholder="John"
                    className="bg-input border-border text-sm h-9 sm:h-10"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="last_name" className="text-xs sm:text-sm font-medium">Last Name</Label>
                  <Input
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={(e) => handleInputChange('last_name', e.target.value)}
                    placeholder="Doe"
                    className="bg-input border-border text-sm h-9 sm:h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="role_title" className="text-xs sm:text-sm font-medium">Job Title / Role</Label>
                <Input
                  id="role_title"
                  name="role_title"
                  value={formData.role_title}
                  onChange={(e) => handleInputChange('role_title', e.target.value)}
                  placeholder="Marketing Director"
                  className="bg-input border-border text-sm h-9 sm:h-10"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="business_name" className="text-xs sm:text-sm font-medium">Company / Business</Label>
                <Input
                  id="business_name"
                  name="business_name"
                  value={formData.business_name}
                  onChange={(e) => handleInputChange('business_name', e.target.value)}
                  placeholder="Synq Tech"
                  className="bg-input border-border text-sm h-9 sm:h-10"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="address" className="text-xs sm:text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                  Address
                </Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="123 Main Street, City, State, ZIP Code"
                  className="bg-input border-border text-sm h-9 sm:h-10"
                />
              </div>

              {/* About Section - RESPONSIVE */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="about" className="text-xs sm:text-sm font-medium">About/Bio</Label>
                <Textarea
                  id="about"
                  name="about"
                  value={formData.about}
                  onChange={(e) => handleInputChange('about', e.target.value)}
                  placeholder="Tell people about yourself, your business, or what you do..."
                  rows={4}
                  className="bg-input border-border resize-none text-sm"
                  maxLength={500}
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {formData.about.length}/500 characters
                </p>
              </div>
            </div>

            <Separator />

            {/* Contact Information - FULLY RESPONSIVE PHONE INPUTS */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                Contact Information
              </h3>

              {/* Phone Number - RESPONSIVE */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="phone" className="text-xs sm:text-sm">Phone Number</Label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex items-center bg-input border border-border px-0 rounded-md h-9 sm:h-10">
                    <select
                      className="appearance-none px-2 sm:px-3 py-2 w-full sm:w-36 md:w-44 bg-input text-xs sm:text-sm rounded-l-md focus:outline-none h-full"
                      value={formData.phoneCountryCode}
                      onChange={(e) => handleInputChange("phoneCountryCode", e.target.value)}
                    >
                      {countries.map(({ dialCode, code, name }) => (
                        <option key={code} value={dialCode}>
                          {`${dialCode} ${name}`}
                        </option>
                      ))}
                    </select>
                    <div className="px-1.5 sm:px-2 border-l border-border flex items-center">
                      <img
                        src={`https://flagcdn.com/h20/${countries.find(c => c.dialCode === formData.phoneCountryCode)?.code || 'un'}.png`}
                        alt="Flag"
                        className="w-5 h-3.5 object-cover rounded-[3px]"
                      />
                    </div>
                  </div>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="e.g. 712 345 678"
                    className="flex-1 bg-input border-border text-sm h-9 sm:h-10"
                  />
                </div>
              </div>

              {/* Work Phone - RESPONSIVE */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="workPhone" className="text-xs sm:text-sm">Work Phone</Label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex items-center bg-input border border-border px-0 rounded-md h-9 sm:h-10">
                    <select
                      className="appearance-none px-2 sm:px-3 py-2 w-full sm:w-36 md:w-44 bg-input text-xs sm:text-sm rounded-l-md focus:outline-none h-full"
                      value={formData.workPhoneCountryCode}
                      onChange={(e) => handleInputChange("workPhoneCountryCode", e.target.value)}
                    >
                      {countries.map(({ dialCode, code, name }) => (
                        <option key={code} value={dialCode}>
                          {`${dialCode} ${name}`}
                        </option>
                      ))}
                    </select>
                    <div className="px-1.5 sm:px-2 border-l border-border flex items-center">
                      <img
                        src={`https://flagcdn.com/h20/${countries.find(c => c.dialCode === formData.workPhoneCountryCode)?.code || 'un'}.png`}
                        alt="Flag"
                        className="w-5 h-3.5 object-cover rounded-[3px]"
                      />
                    </div>
                  </div>
                  <Input
                    id="workPhone"
                    name="workPhone"
                    type="tel"
                    value={formData.workPhone}
                    onChange={(e) => handleInputChange("workPhone", e.target.value)}
                    placeholder="e.g. 11 234 5678"
                    className="flex-1 bg-input border-border text-sm h-9 sm:h-10"
                  />
                </div>
              </div>

              {/* Email - RESPONSIVE */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="email" className="text-xs sm:text-sm">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="you@example.com"
                  className="bg-input border-border text-sm h-9 sm:h-10"
                />
              </div>

              {/* Website - RESPONSIVE */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="website" className="text-xs sm:text-sm">Website</Label>
                <Input
                  id="website"
                  name="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleInputChange("website", e.target.value)}
                  placeholder="https://yourcompany.com"
                  className="bg-input border-border text-sm h-9 sm:h-10"
                />
              </div>
            </div>

            <Separator />

            {/* Embedded Content Section */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                <Video className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                Embedded Content
              </h3>
              
              <EmbeddedContentEditor
                embeddedContent={formData.embedded_content}
                onChange={(content) => handleInputChange('embedded_content', content)}
              />
            </div>

            <Separator />

            {/* Social Links Section */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                Social Media Links
              </h3>
              
              <SocialLinksSelector
                socialLinks={formData.social_links}
                onChange={(links) => handleInputChange('social_links', links)}
              />
            </div>

            {/* Save Button - RESPONSIVE */}
            <div className="pt-3 sm:pt-4">
              <Button 
                onClick={handleSave} 
                disabled={saving}
                className="w-full bg-gradient-hero hover:shadow-glow transition-all duration-300 h-10 sm:h-11 text-sm sm:text-base"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Profile
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
};

export default ProfileEditor;