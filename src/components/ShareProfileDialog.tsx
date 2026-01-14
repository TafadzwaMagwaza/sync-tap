// src/components/ShareProfileDialog.tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  Link as LinkIcon,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Mail,
  X,
} from 'lucide-react';
import React from 'react';

type ShareProfileDialogProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  url: string;                 // e.g. https://your-domain/profile/vespas
  name: string;                // display name
  handle?: string;             // e.g. /vespas
  title?: string;              // e.g. Software Engineer
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  onTrack?: (channel: string) => void;  // optional analytics hook
};

export default function ShareProfileDialog({
  open,
  onOpenChange,
  url,
  name,
  handle,
  title,
  avatarUrl,
  bannerUrl,
  onTrack,
}: ShareProfileDialogProps) {
  const { toast } = useToast();
  const text = `${name} on Synq Tech`;

  const openWindow = (href: string, channel: string) => {
    try {
      window.open(href, '_blank', 'noopener,noreferrer');
      onTrack?.(channel);
    } catch {
      // no-op
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link copied', description: 'Profile link copied to clipboard.' });
      onTrack?.('copy');
    } catch {
      toast({ title: 'Copy failed', description: 'Unable to copy link.', variant: 'destructive' });
    }
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: text, text, url });
        onTrack?.('native-share');
      } catch {
        // user cancelled or not supported
      }
    } else {
      copyLink();
    }
  };

  const links = [
    {
      key: 'x',
      label: 'X',
      icon: X,
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
    {
      key: 'facebook',
      label: 'Facebook',
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      href: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      key: 'email',
      label: 'Email',
      icon: Mail,
      href: `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}`,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>Share Synq Tech</DialogTitle>
        </DialogHeader>

        {/* Preview card */}
        <div className="px-6 pb-4">
          <Card className="overflow-hidden">
            <div className="relative h-32 bg-muted">
              {bannerUrl ? (
                <img src={bannerUrl} alt="banner" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
              )}
              <div className="absolute -bottom-10 left-4">
                <div className="w-20 h-20 rounded-full bg-background ring-4 ring-background overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Share2 className="w-6 h-6" />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="pt-12 px-4 pb-4">
              <div className="text-base font-semibold">{name}</div>
              {(handle || title) && (
                <div className="text-sm text-muted-foreground flex flex-col">
                  {handle && <span>{handle}</span>}
                  {title && <span>{title}</span>}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6">
          {/* Native share / Copy */}
          <div className="flex gap-2 mb-3">
            <Button className="flex-1" onClick={shareNative}>
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
            <Button variant="outline" className="flex-1" onClick={copyLink}>
              <LinkIcon className="w-4 h-4 mr-2" /> Copy Link
            </Button>
          </div>

          {/* Social row */}
          <div className="grid grid-cols-5 gap-2">
            {links.map(({ key, label, icon: Icon, href }) => (
              <Button
                key={key}
                variant="outline"
                className="h-10 justify-center"
                onClick={() => openWindow(href, key)}
                title={label}
                aria-label={label}
              >
                <Icon className="w-4 h-4" />
              </Button>
            ))}
          </div>

          {/* Close */}
          <div className="mt-4 text-center">
            <DialogClose asChild>
              <Button variant="ghost">Close</Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}