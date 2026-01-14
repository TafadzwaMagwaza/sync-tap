// src/components/dashboard/account-settings/nfc-card/index.tsx
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  Nfc, 
  Radio, 
  WifiOff, 
  Wifi, 
  Loader2, 
  Link2, 
  Smartphone, 
  FileText, 
  ShoppingBag,
  Clock,
  TrendingUp,
  Sparkles,
  Check,
  Download,
  Share2,
  History
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNFC } from "@/hooks/useNFC";

interface NFCBusinessCardProps {
  user: any;
  profile: any;
}

const NFCBusinessCard = ({ user, profile }: NFCBusinessCardProps) => {
  const { toast } = useToast();
  const [nfcDataFormat, setNfcDataFormat] = useState<'url' | 'vcard' | 'json'>('url');

  const {
    nfcSupported,
    nfcReading,
    nfcWriting,
    lastNfcScan,
    nfcStats,
    readNFCCard,
    writeNFCCard,
    getNFCUnsupportedMessage
  } = useNFC();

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

  const handleWriteNFC = () => {
    const profileUrl = getProfileUrl();
    const profileData = {
      name: `${profile?.first_name || ''} ${profile?.last_name || ''}`,
      company: profile?.company || '',
      title: profile?.job_title || '',
      email: profile?.email || user?.email || '',
      phone: profile?.phone || '',
      website: profile?.website || '',
      profileUrl: profileUrl
    };
    
    writeNFCCard(profileUrl, nfcDataFormat, profileData);
  };

  return (
    <Card className="bg-gradient-card border-card-border shadow-card overflow-hidden">
      <div className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 p-1">
        <CardHeader className="bg-gradient-card">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                <Nfc className="w-5 h-5 text-primary" />
                NFC Business Cards
                <Badge variant="secondary" className="ml-2 bg-blue-500/10 text-blue-600">
                  <Radio className="w-3 h-3 mr-1" />
                  {nfcSupported ? 'ACTIVE' : 'UNAVAILABLE'}
                </Badge>
              </CardTitle>
              <CardDescription>
                Read & Write NFC-powered digital business cards instantly
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </div>
      
      <CardContent className="space-y-6 pt-6">
        {/* NFC Not Supported Warning */}
        {!nfcSupported && (
          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200/50 dark:border-amber-800/50">
            <div className="flex items-start gap-3">
              <WifiOff className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">
                  NFC Not Available
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-200">
                  {getNFCUnsupportedMessage()}
                </p>
                <div className="pt-2">
                  <p className="text-xs font-medium text-amber-900 dark:text-amber-100 mb-2">
                    Alternative Options:
                  </p>
                  <ul className="text-xs text-amber-800 dark:text-amber-200 space-y-1">
                    <li>• Use QR codes instead (supported on all devices)</li>
                    <li>• NFC tags will auto-open links when tapped (iOS)</li>
                    <li>• Switch to Chrome on Android for full NFC support</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NFC Stats Dashboard */}
        {nfcSupported && (
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 rounded-lg border border-green-200/50 dark:border-green-800/50">
              <div className="flex items-center justify-between mb-2">
                <Nfc className="w-5 h-5 text-green-600 dark:text-green-400" />
                <Badge variant="secondary" className="text-xs">Active</Badge>
              </div>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                {nfcStats.totalWrites.toLocaleString()}
              </p>
              <p className="text-xs text-green-700 dark:text-green-300">Cards Written</p>
            </div>
            
            <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
              <div className="flex items-center justify-between mb-2">
                <Radio className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {nfcStats.totalScans.toLocaleString()}
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300">Total Scans</p>
            </div>
            
            <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/10 rounded-lg border border-purple-200/50 dark:border-purple-800/50">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span className="text-xs text-purple-700">Recent</span>
              </div>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                {nfcStats.lastWrite ? new Date(nfcStats.lastWrite).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
              </p>
              <p className="text-xs text-purple-700 dark:text-purple-300">Last Write</p>
            </div>
          </div>
        )}

        {nfcSupported && (
          <>
            <Separator />

            {/* Data Format Selection */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                NFC Data Format
              </Label>
              <Select 
                value={nfcDataFormat} 
                onValueChange={(value: any) => setNfcDataFormat(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="url">
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4" />
                      <div>
                        <p className="font-medium">URL Only</p>
                        <p className="text-xs text-muted-foreground">Simple link (Best compatibility)</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="vcard">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4" />
                      <div>
                        <p className="font-medium">vCard Format</p>
                        <p className="text-xs text-muted-foreground">Contact card for phones</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="json">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      <div>
                        <p className="font-medium">Rich JSON Data</p>
                        <p className="text-xs text-muted-foreground">Full profile information</p>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              
              {/* Format Preview */}
              <div className="p-3 bg-muted/30 rounded-lg border text-xs font-mono">
                <p className="text-muted-foreground mb-1">Preview:</p>
                {nfcDataFormat === 'url' && (
                  <p className="text-primary truncate">{getProfileUrl()}</p>
                )}
                {nfcDataFormat === 'vcard' && (
                  <div className="space-y-0.5 text-muted-foreground">
                    <p>BEGIN:VCARD</p>
                    <p>FN: {profile?.first_name} {profile?.last_name}</p>
                    <p>TEL: {profile?.phone || 'Not set'}</p>
                    <p>EMAIL: {profile?.email || user?.email}</p>
                    <p>URL: {getProfileUrl()}</p>
                    <p>END:VCARD</p>
                  </div>
                )}
                {nfcDataFormat === 'json' && (
                  <div className="space-y-0.5 text-muted-foreground">
                    <p>{`{ "type": "synq-card",`}</p>
                    <p className="ml-4">{`"name": "${profile?.first_name || ''}",`}</p>
                    <p className="ml-4">{`"company": "${profile?.company || ''}",`}</p>
                    <p className="ml-4">{`"url": "${getProfileUrl()}"`}</p>
                    <p>{`}`}</p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* NFC Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Write NFC Card */}
              <div className="p-6 bg-gradient-to-br from-primary/5 via-blue-500/5 to-purple-500/5 rounded-xl border border-primary/20">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Nfc className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">Write NFC Card</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Program a blank NFC tag with your profile
                    </p>
                  </div>
                  <Button 
                    onClick={handleWriteNFC}
                    disabled={nfcWriting || !nfcSupported}
                    className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-700"
                    size="lg"
                  >
                    {nfcWriting ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Hold card near device...</>
                    ) : (
                      <><Wifi className="w-4 h-4 mr-2" /> Write to NFC Card</>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    💡 Use NTAG213/215/216 chips for best results
                  </p>
                </div>
              </div>

              {/* Read NFC Card */}
              <div className="p-6 bg-gradient-to-br from-secondary/5 via-purple-500/5 to-pink-500/5 rounded-xl border border-secondary/20">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center">
                    <Radio className="w-8 h-8 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">Read NFC Card</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Scan someone's business card
                    </p>
                  </div>
                  <Button 
                    onClick={readNFCCard}
                    disabled={nfcReading || !nfcSupported}
                    className="w-full bg-gradient-to-r from-secondary to-purple-600 hover:from-secondary/90 hover:to-purple-700"
                    size="lg"
                    variant="secondary"
                  >
                    {nfcReading ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scanning...</>
                    ) : (
                      <><Radio className="w-4 h-4 mr-2" /> Read NFC Card</>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    📱 Import contacts instantly
                  </p>
                </div>
              </div>
            </div>

            {/* Last Scan Result */}
            {lastNfcScan && (
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <History className="w-4 h-4" />
                  Last Scan Result
                </Label>
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 rounded-lg border border-green-200/50 dark:border-green-800/50">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center shrink-0">
                      <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-green-900 dark:text-green-100">
                        Card Detected
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300 mt-1 font-mono truncate">
                        ID: {lastNfcScan.serialNumber}
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                        {lastNfcScan.timestamp.toLocaleString()}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" variant="outline" className="text-xs">
                          <Download className="w-3 h-3 mr-1" />
                          Save Contact
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs">
                          <Share2 className="w-3 h-3 mr-1" />
                          Share
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <Separator />

            {/* NFC Tips */}
            <div className="p-4 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 dark:from-blue-950/20 dark:via-purple-950/20 dark:to-pink-950/20 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                    NFC Business Card Tips
                  </p>
                  <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• 📱 Works with Android phones (Chrome 89+)</li>
                    <li>• 💳 Recommended tags: NTAG213 (144 bytes), NTAG215 (504 bytes)</li>
                    <li>• 🔒 Once written, cards can be made read-only for security</li>
                    <li>• ⚡ Instant tap-to-share - no app required</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Purchase NFC Cards CTA */}
            <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-200/50">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex-1 text-center sm:text-left">
                  <h4 className="font-semibold flex items-center justify-center sm:justify-start gap-2">
                    <ShoppingBag className="w-4 h-4" />
                    Get Physical NFC Cards
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Pre-programmed premium NFC business cards
                  </p>
                </div>
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Order Cards
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default NFCBusinessCard;