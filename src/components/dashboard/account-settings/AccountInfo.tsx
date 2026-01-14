// src/components/dashboard/account-settings/AccountInfo.tsx
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Settings, Crown, Copy, Check, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AccountInfoProps {
  user: any;
  profile: any;
}

const AccountInfo = ({ user, profile }: AccountInfoProps) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const createProfileSlug = (firstName: string | null) => {
    if (!firstName) return 'user';
    let slug = firstName.toLowerCase().trim().replace(/\s+/g, '-');
    slug = slug.replace(/[^a-z0-9-]/g, '');
    slug = slug.replace(/-+/g, '-');
    slug = slug.replace(/^-+|-+$/g, '');
    if (!slug) return 'user';
    return slug;
  };

  const getProfileUrl = () => {
    const slug = createProfileSlug(profile?.first_name);
    return `${window.location.origin}/profile/${slug}`;
  };

  const copyProfileLink = async () => {
    const url = getProfileUrl();
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    toast({
      title: "Link copied!",
      description: "Your profile link has been copied to clipboard."
    });
  };

  return (
    <Card className="bg-gradient-card border-card-border shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          Account Information
        </CardTitle>
        <CardDescription>
          View and manage your account details
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Email Address</Label>
            <Input 
              value={user?.email || ''} 
              disabled 
              className="bg-muted/50 border-border"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              Profile URL
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>This is your public profile link</p>
                </TooltipContent>
              </Tooltip>
            </Label>
            <div className="flex items-center gap-2">
              <Input
                value={getProfileUrl()}
                disabled
                className="bg-muted/50 border-border text-sm"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={copyProfileLink}
                className="shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Account Status</Label>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                <Crown className="w-3 h-3 mr-1" />
                Pro Plan
              </Badge>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Member Since</Label>
            <Input 
              value={new Date(user?.created_at || Date.now()).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })} 
              disabled 
              className="bg-muted/50 border-border"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccountInfo;