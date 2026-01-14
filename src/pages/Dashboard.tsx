// src/pages/Dashboard.tsx
import { useState, useEffect, lazy, Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Settings,
  BarChart3,
  CreditCard,
  Share2,
  Eye,
  Download,
  Link,
  X,
  Facebook,
  Linkedin,
  MessageCircle,
  ChevronDown,
  TrendingUp,
  Zap,
  UserCheck,
  Sparkles,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import ProfileEditor from "@/components/dashboard/ProfileEditor";
import CardPreview from "@/components/dashboard/CardPreview";
import SynqCardDesigner from "@/components/dashboard/SynqCardDesigner";
import AccountSettings from "@/components/dashboard/account-settings";
import { useProfile } from "@/hooks/useProfile";
import { useAnalyticsData } from "@/hooks/use-analytics-data";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";

// ============================================
// 🚀 LAZY LOADED COMPONENTS (Heavy charts)
// ============================================
const AnalyticsDashboard = lazy(() => import("@/components/dashboard/AnalyticsDashboard"));

// ============================================
// Loading Fallbacks
// ============================================
const AnalyticsLoader = () => (
  <div className="space-y-4">
    <Card className="bg-gradient-card border-card-border">
      <CardContent className="p-8">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground text-sm">Loading analytics...</p>
          <p className="text-muted-foreground text-xs mt-1">Preparing your charts and insights</p>
        </div>
      </CardContent>
    </Card>
  </div>
);

// ============================================
// TYPES
// ============================================
interface UserType {
  id: string;
  email?: string;
}

type SharePlatform = "facebook" | "linkedin" | "twitter" | "whatsapp" | "messenger" | "email";

// ============================================
// MAIN COMPONENT
// ============================================
const Dashboard = () => {
  const { toast } = useToast();
  const { profile, loading, updateProfile, refetch } = useProfile();
  const [user, setUser] = useState<UserType | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("7d");
  const [activeTab, setActiveTab] = useState("profile");

  const { data: analyticsData } = useAnalyticsData({
    profileId: profile?.id,
    timeRange,
  });

  // ============================================
  // GET USER
  // ============================================
  useEffect(() => {
    const getUser = async () => {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();
        if (error) {
          console.error("Error getting user:", error);
          return;
        }
        setUser(user);
      } catch (error) {
        console.error("Error in getUser:", error);
      } finally {
        setUserLoading(false);
      }
    };
    getUser();
  }, []);

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  const getProfileUrl = () => {
    if (!profile?.first_name) {
      return `${window.location.origin}/profile/${profile?.id}`;
    }

    const firstNameSlug = profile.first_name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/\s+/g, "-");

    return `${window.location.origin}/profile/${firstNameSlug}`;
  };

  const getShareMessage = () => {
    return `Check out my digital business card! Connect with me and save my contact details instantly.`;
  };

  // ============================================
  // SHARE HANDLERS
  // ============================================
  const handleShareProfile = () => {
    if (profile) {
      const profileUrl = getProfileUrl();
      navigator.clipboard.writeText(profileUrl);
      toast({
        title: "Profile link copied!",
        description: "Share this link to let others view your digital card.",
      });
    } else {
      toast({
        title: "Error",
        description: "Please create your profile first.",
        variant: "destructive",
      });
    }
  };

  const handleSocialShare = (platform: SharePlatform) => {
    if (!profile) {
      toast({
        title: "Error",
        description: "Please create your profile first.",
        variant: "destructive",
      });
      return;
    }

    const profileUrl = getProfileUrl();
    const message = getShareMessage();
    const encodedMessage = encodeURIComponent(`${message} ${profileUrl}`);
    const encodedUrl = encodeURIComponent(profileUrl);

    const shareUrls: Record<SharePlatform, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodedMessage}`,
      whatsapp: `https://wa.me/?text=${encodedMessage}`,
      messenger: `fb-messenger://share/?link=${encodedUrl}`,
      email: `mailto:?subject=My Digital Business Card&body=${encodedMessage}`,
    };

    const url = shareUrls[platform];
    if (url) {
      if (platform === "email") {
        window.location.href = url;
      } else {
        window.open(url, "_blank", "width=600,height=400");
      }
    }

    toast({
      title: `Sharing on ${platform.charAt(0).toUpperCase() + platform.slice(1)}`,
      description: "Opening share dialog...",
    });
  };

  const handleDownloadVCard = () => {
    if (!profile) {
      toast({
        title: "Error",
        description: "Please create your profile first.",
        variant: "destructive",
      });
      return;
    }

    const userEmail = profile.email || user?.email || "";

    const vCard = `BEGIN:VCARD
VERSION:3.0
FN:${profile.first_name || ""} ${profile.last_name || ""}
N:${profile.last_name || ""};${profile.first_name || ""};;;
ORG:${profile.business_name || ""}
TITLE:${profile.role_title || ""}
TEL;TYPE=CELL:${profile.phone || ""}
EMAIL:${userEmail}
URL:${profile.website || ""}
NOTE:${profile.about || ""}
REV:${new Date().toISOString()}
END:VCARD`;

    const blob = new Blob([vCard], { type: "text/vcard" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${profile?.first_name || "contact"}_${profile?.last_name || "card"}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast({
      title: "vCard downloaded!",
      description: "Contact file saved to your device.",
    });
  };

  const handleShareProfileWithLink = () => {
    if (!profile) {
      toast({
        title: "Error",
        description: "Please create your profile first.",
        variant: "destructive",
      });
      return;
    }

    const profileUrl = getProfileUrl();
    window.open(profileUrl, "_blank", "noopener,noreferrer");

    toast({
      title: "Profile opened!",
      description: "Your profile has been opened in a new tab.",
    });
  };

  // ============================================
  // ANALYTICS CALCULATIONS
  // ============================================
  const calculateTotals = () => {
    if (!analyticsData?.engagementData) {
      return { views: 0, taps: 0, saves: 0, shares: 0 };
    }

    return {
      views: analyticsData.engagementData.reduce((sum, day) => sum + day.views, 0),
      taps: analyticsData.engagementData.reduce((sum, day) => sum + day.taps, 0),
      saves: analyticsData.engagementData.reduce((sum, day) => sum + day.saves, 0),
      shares: analyticsData.engagementData.reduce((sum, day) => sum + day.shares, 0),
    };
  };

  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const totals = calculateTotals();

  // ============================================
  // PROFILE COMPLETION & NEXT STEPS
  // ============================================
  const getProfileCompletion = () => {
    if (!profile) return 0;

    let hasSocialLinks = false;
    const raw = profile.social_links;
    if (raw && typeof raw === "object") {
      let map: Record<string, string> | null = null;

      if ("links" in (raw as any) && (raw as any).links) {
        map = (raw as any).links as Record<string, string>;
      } else {
        map = raw as Record<string, string>;
      }

      hasSocialLinks = Object.values(map || {}).some(
        (v) => v && String(v).trim() !== ""
      );
    }

    const fields = [
      profile.first_name,
      profile.last_name,
      profile.role_title,
      profile.business_name,
      profile.phone,
      profile.email || user?.email,
      profile.website,
      profile.about,
      profile.profile_image_url,
      profile.banner_image_url,
      hasSocialLinks ? "social" : "",
    ];

    const totalFields = fields.length;
    const filledFields = fields.filter((v) => v && String(v).trim() !== "").length;
    const percentage = Math.round((filledFields / totalFields) * 100);

    return Math.min(100, Math.max(0, percentage));
  };

  const profileCompletion = getProfileCompletion();

  const nextSteps: string[] = [];
  if (!profile?.profile_image_url) nextSteps.push("Upload a profile photo");
  if (!profile?.about) nextSteps.push("Add a short bio");
  if (!profile?.website) nextSteps.push("Link your website");
  if (!profile?.social_links || Object.keys(profile.social_links || {}).length === 0) {
    nextSteps.push("Add at least one social link");
  }

  const handleProfileUpdate = async (data: any) => {
    try {
      await updateProfile(data);
      await refetch();
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast({
        title: "Update failed",
        description: "Could not save profile changes. Please try again.",
        variant: "destructive",
      });
    }
  };

  const displayName = profile?.first_name || user?.email?.split('@')[0] || "User";
  const displayInitial = (profile?.first_name?.[0] || user?.email?.[0] || "U").toUpperCase();

  // ============================================
  // LOADING STATE
  // ============================================
  if (loading || userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-lg text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // AUTH CHECK
  // ============================================
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-center">Authentication Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">Please log in to access your dashboard.</p>
            <Button onClick={() => (window.location.href = "/login")} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background relative">
      {/* Soft background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(139,92,246,0.12),_transparent_55%)]" />

      {/* ============================================ */}
      {/* HEADER SECTION */}
      {/* ============================================ */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
        <div className="w-full px-4 sm:px-6 py-4">
          {/* Welcome Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#2DD4BF] text-black font-bold text-xl flex-shrink-0 shadow-sm">
                {displayInitial}
              </div>
              
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-white truncate">
                  <span className="bg-gradient-to-r from-[#2DD4BF] to-[#10B981] bg-clip-text text-transparent">
                    Welcome back, {displayName}!
                  </span>
                </h1>
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Manage your digital identity, tune your card design, and track your reach.
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-row gap-2 w-full lg:w-auto mt-4 lg:mt-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-primary/20 hover:bg-primary/10 flex-1 lg:flex-none"
                    disabled={!profile}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Share</span>
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel>Share Profile</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleShareProfileWithLink}>
                    <Link className="w-4 h-4 mr-2" />
                    Open Profile Link
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleShareProfile}>
                    <Download className="w-4 h-4 mr-2" />
                    Copy Profile URL
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleSocialShare("facebook")}>
                    <Facebook className="w-4 h-4 mr-2 text-blue-600" />
                    Share on Facebook
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSocialShare("linkedin")}>
                    <Linkedin className="w-4 h-4 mr-2 text-blue-700" />
                    Share on LinkedIn
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSocialShare("twitter")}>
                    <X className="w-4 h-4 mr-2" />
                    Share on X
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSocialShare("whatsapp")}>
                    <MessageCircle className="w-4 h-4 mr-2 text-green-600" />
                    Share via WhatsApp
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadVCard}
                className="border-secondary/20 hover:bg-secondary/10 flex-1 lg:flex-none"
                disabled={!profile}
              >
                <Download className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Save</span>
              </Button>
            </div>
          </div>

          {/* ============================================ */}
          {/* MAIN NAVIGATION TABS */}
          {/* ============================================ */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5 gap-1 bg-muted/30 h-auto p-1 rounded-lg">
              <TabsTrigger
                value="profile"
                className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                <User className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger
                value="designer"
                className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                <CreditCard className="w-4 h-4 flex-shrink-0" />
                <span className="hidden lg:inline">Designer</span>
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                <BarChart3 className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Stats</span>
              </TabsTrigger>
              <TabsTrigger
                value="preview"
                className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                <Eye className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Preview</span>
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                <Settings className="w-4 h-4 flex-shrink-0" />
                <span className="hidden lg:inline">Settings</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* ============================================ */}
      {/* MAIN CONTENT AREA */}
      {/* ============================================ */}
      <div className="w-full px-4 sm:px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* ============================================ */}
          {/* PROFILE TAB */}
          {/* ============================================ */}
          <TabsContent value="profile" className="mt-0 space-y-6">
            {/* Profile Health Card */}
            <Card className="border-card-border bg-gradient-to-r from-primary/10 via-background to-secondary/10 shadow-lg shadow-primary/10">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                  {/* Avatar */}
                  <div className="flex items-center justify-center">
                    {profile?.profile_image_url ? (
                      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary/60 shadow-md shadow-primary/30">
                        <img
                          src={profile.profile_image_url}
                          alt={`${profile.first_name} ${profile.last_name}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-background text-xl font-semibold shadow-md shadow-primary/30">
                        {displayInitial}
                      </div>
                    )}
                  </div>

                  {/* Progress + Info */}
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Profile health
                        </p>
                        <p className="text-sm sm:text-base font-semibold truncate">
                          {profile?.first_name} {profile?.last_name}
                        </p>
                      </div>
                      {profileCompletion >= 80 ? (
                        <Badge
                          variant="secondary"
                          className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px] flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          Great shape
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-amber-500/10 text-amber-400 border-amber-500/30 text-[10px]"
                        >
                          {profileCompletion}% complete
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Profile completeness</span>
                        <span>{profileCompletion}%</span>
                      </div>
                      <Progress value={profileCompletion} className="h-2" />
                    </div>

                    {nextSteps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {nextSteps.slice(0, 3).map((step) => (
                          <Badge
                            key={step}
                            variant="outline"
                            className="border-primary/20 text-xs text-muted-foreground bg-background/60"
                          >
                            {step}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-row md:flex-col gap-2 md:items-end">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-primary/40 hover:bg-primary/10 w-full md:w-auto"
                      onClick={handleShareProfileWithLink}
                      disabled={!profile}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View public card
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-foreground w-full md:w-auto"
                      onClick={handleShareProfile}
                      disabled={!profile}
                    >
                      <Link className="w-4 h-4 mr-2" />
                      Copy link
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Card className="bg-gradient-card border-card-border shadow-card hover:shadow-glow transition-shadow">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground mb-1 truncate">Profile Views</p>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="text-lg sm:text-xl font-bold text-primary truncate">
                          {totals.views.toLocaleString()}
                        </span>
                        {totals.views > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-primary/10 text-primary text-xs px-1"
                          >
                            <TrendingUp className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                            +{getPercentageChange(totals.views, totals.views * 0.8)}%
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Eye className="w-5 h-5 sm:w-6 sm:h-6 text-primary/50 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-card-border shadow-card hover:shadow-glow transition-shadow">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground mb-1 truncate">NFC Taps</p>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="text-lg sm:text-xl font-bold text-secondary truncate">
                          {totals.taps.toLocaleString()}
                        </span>
                        {totals.taps > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-secondary/10 text-secondary text-xs px-1"
                          >
                            <TrendingUp className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                            +{getPercentageChange(totals.taps, totals.taps * 0.8)}%
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-secondary/50 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-card-border shadow-card hover:shadow-glow transition-shadow">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground mb-1 truncate">Contact Saves</p>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="text-lg sm:text-xl font-bold text-accent truncate">
                          {totals.saves.toLocaleString()}
                        </span>
                        {totals.saves > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-accent/10 text-accent text-xs px-1"
                          >
                            <TrendingUp className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                            +{getPercentageChange(totals.saves, totals.saves * 0.8)}%
                          </Badge>
                        )}
                      </div>
                    </div>
                    <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-accent/50 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-card-border shadow-card hover:shadow-glow transition-shadow">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground mb-1 truncate">Profile Shares</p>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="text-lg sm:text-xl font-bold text-purple-500 truncate">
                          {totals.shares.toLocaleString()}
                        </span>
                        {totals.shares > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-purple-500/10 text-purple-500 text-xs px-1"
                          >
                            <TrendingUp className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                            +{getPercentageChange(totals.shares, totals.shares * 0.8)}%
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Share2 className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500/50 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Editor and Preview */}
            <div className="grid lg:grid-cols-2 gap-6 items-start">
              <ProfileEditor profile={profile} onUpdate={handleProfileUpdate} />
              <div className="lg:sticky lg:top-32 lg:self-start">
                <CardPreview profile={profile} userEmail={user?.email} />
              </div>
            </div>
          </TabsContent>

          {/* ============================================ */}
          {/* CARD DESIGNER TAB */}
          {/* ============================================ */}
          <TabsContent value="designer" className="mt-0 space-y-6">
            <SynqCardDesigner />
          </TabsContent>

          {/* ============================================ */}
          {/* ANALYTICS TAB - LAZY LOADED */}
          {/* ============================================ */}
          <TabsContent value="analytics" className="mt-0 space-y-6">
            {/* Summary Stats Cards (always load immediately) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-card border-card-border shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Eye className="w-8 h-8 text-primary/50" />
                    {totals.views > 0 && (
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +{getPercentageChange(totals.views, totals.views * 0.8)}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-primary">{totals.views.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total Profile Views</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-card-border shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Zap className="w-8 h-8 text-secondary/50" />
                    {totals.taps > 0 && (
                      <Badge variant="secondary" className="bg-secondary/10 text-secondary">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +{getPercentageChange(totals.taps, totals.taps * 0.8)}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-secondary">{totals.taps.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total NFC Taps</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-card-border shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <UserCheck className="w-8 h-8 text-accent/50" />
                    {totals.saves > 0 && (
                      <Badge variant="secondary" className="bg-accent/10 text-accent">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +{getPercentageChange(totals.saves, totals.saves * 0.8)}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-accent">{totals.saves.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total Contact Saves</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-card-border shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Share2 className="w-8 h-8 text-purple-500/50" />
                    {totals.shares > 0 && (
                      <Badge variant="secondary" className="bg-purple-500/10 text-purple-500">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +{getPercentageChange(totals.shares, totals.shares * 0.8)}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-purple-500">{totals.shares.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total Profile Shares</p>
                </CardContent>
              </Card>
            </div>

            {/* Heavy Charts Component - LAZY LOADED */}
            <Suspense fallback={<AnalyticsLoader />}>
              <AnalyticsDashboard profileId={profile?.id} />
            </Suspense>
          </TabsContent>

          {/* ============================================ */}
          {/* PREVIEW TAB */}
          {/* ============================================ */}
          <TabsContent value="preview" className="mt-0 space-y-6">
            <div className="max-w-md mx-auto">
              <Card className="bg-gradient-card border-card-border shadow-float">
                <CardHeader>
                  <CardTitle className="text-center">Your Digital Identity</CardTitle>
                  <p className="text-center text-muted-foreground text-sm">
                    This is how your card appears when shared
                  </p>
                </CardHeader>
                <CardContent>
                  <CardPreview profile={profile} isPreview userEmail={user?.email} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ============================================ */}
          {/* SETTINGS TAB */}
          {/* ============================================ */}
          <TabsContent value="settings" className="mt-0 space-y-6">
            <AccountSettings user={user} profile={profile} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;