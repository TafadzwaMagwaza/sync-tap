// src/components/dashboard/account-settings/qr-generator/index.tsx
import { useState, useRef } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  QrCode, 
  Sparkles, 
  Download, 
  Share2, 
  Loader2, 
  FileText, 
  Smartphone,
  Palette,
  Image,
  Brush,
  Eye,
  Save,
  History,
  Highlighter,
  Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QRCodeGeneratorProps {
  user: any;
  profile: any;
}

interface QRCodeCustomization {
  fgColor: string;
  bgColor: string;
  gradient: boolean;
  gradientStart: string;
  gradientEnd: string;
  gradientDirection: number;
  includeLogo: boolean;
  logoSize: number;
  logoBackground: string;
  addShine: boolean;
  addFrame: boolean;
  frameText: string;
  size: number;
  quality: 'standard' | 'high' | 'print';
}

const QRCodeGenerator = ({ user, profile }: QRCodeGeneratorProps) => {
  const { toast } = useToast();
  const [activeQRTab, setActiveQRTab] = useState('basic');
  const [downloadingQR, setDownloadingQR] = useState(false);
  const [savingQR, setSavingQR] = useState(false);
  const [qrCodeName, setQrCodeName] = useState('');
  const [showQRHistory, setShowQRHistory] = useState(false);

  const [qrCustomization, setQrCustomization] = useState<QRCodeCustomization>({
    fgColor: '#000000',
    bgColor: '#ffffff',
    gradient: false,
    gradientStart: '#667eea',
    gradientEnd: '#764ba2',
    gradientDirection: 45,
    includeLogo: true,
    logoSize: 25,
    logoBackground: '#ffffff',
    addShine: false,
    addFrame: false,
    frameText: 'Scan Me',
    size: 256,
    quality: 'high'
  });

  const qrRef = useRef<HTMLDivElement>(null);
  const basicQrRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const qrTemplates = [
    { name: "Professional", icon: "💼", description: "Clean and corporate", fgColor: '#1e40af', bgColor: '#ffffff', gradient: false, addShine: false },
    { name: "Creative", icon: "🎨", description: "Vibrant gradient", fgColor: '#7c3aed', bgColor: '#faf5ff', gradient: true, gradientStart: '#8b5cf6', gradientEnd: '#ec4899', addShine: true },
    { name: "Minimal", icon: "⚡", description: "Simple black & white", fgColor: '#000000', bgColor: '#ffffff', gradient: false, addShine: false },
    { name: "Premium", icon: "👑", description: "Luxury gold theme", fgColor: '#92400e', bgColor: '#fef3c7', gradient: true, gradientStart: '#f59e0b', gradientEnd: '#d97706', addShine: true },
  ];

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

  const shareQRCode = (method: 'email' | 'sms' | 'whatsapp') => {
    const url = getProfileUrl();
    const text = `Check out my digital business card: ${url}`;
    
    switch(method) {
      case 'email':
        window.location.href = `mailto:?subject=My Digital Business Card&body=${encodeURIComponent(text)}`;
        break;
      case 'sms':
        window.location.href = `sms:?body=${encodeURIComponent(text)}`;
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
        break;
    }
    
    toast({
      title: "Share opened",
      description: `Opening ${method} to share your profile`
    });
  };

  const applyTemplate = (template: any) => {
    setQrCustomization(prev => ({
      ...prev,
      ...template,
      includeLogo: true
    }));
    toast({
      title: "Template applied!",
      description: `Applied ${template.name} template`,
      duration: 2000
    });
  };

  const downloadBasicQR = async () => {
    setDownloadingQR(true);
    try {
      const canvas = basicQrRef.current?.querySelector("canvas");
      if (!canvas) throw new Error('QR code canvas not found');

      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = `${profile?.first_name || 'profile'}-qr-code.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "QR Code downloaded!",
        description: "Your QR code has been saved successfully."
      });
    } catch (error) {
      console.error('Error downloading QR code:', error);
      toast({
        title: "Download failed",
        description: "There was an error generating the QR code",
        variant: "destructive"
      });
    } finally {
      setDownloadingQR(false);
    }
  };

  const downloadBrandedQR = async (format: 'png' | 'svg' = 'png') => {
    setDownloadingQR(true);
    try {
      if (format === 'svg') {
        const svg = svgRef.current;
        if (!svg) throw new Error('SVG not found');

        const svgData = new XMLSerializer().serializeToString(svg);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);
        
        const link = document.createElement('a');
        link.href = svgUrl;
        link.download = `${profile?.first_name || 'profile'}-branded-qr.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(svgUrl);
      } else {
        const qrCanvas = qrRef.current?.querySelector('canvas');
        if (!qrCanvas) throw new Error('QR code canvas not found');

        const pngUrl = qrCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `${profile?.first_name || 'profile'}-branded-qr.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
      toast({
        title: "QR Code downloaded!",
        description: `Your branded QR code has been saved as ${format.toUpperCase()}`
      });
    } catch (error) {
      console.error('Error downloading QR code:', error);
      toast({
        title: "Download failed",
        description: "There was an error generating the QR code",
        variant: "destructive"
      });
    } finally {
      setDownloadingQR(false);
    }
  };

  const saveQRCode = async () => {
    if (!qrCodeName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for your QR code",
        variant: "destructive"
      });
      return;
    }

    setSavingQR(true);
    try {
      // In production, save to database
      toast({
        title: "QR Code saved!",
        description: "Your QR code design has been saved to your library"
      });
      setQrCodeName('');
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Could not save QR code",
        variant: "destructive"
      });
    } finally {
      setSavingQR(false);
    }
  };

  return (
    <Card className="bg-gradient-card border-card-border shadow-card overflow-hidden">
      <div className="bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-pink-500/10 p-1">
        <CardHeader className="bg-gradient-card">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-primary" />
                QR Code Generator
                <Badge variant="secondary" className="ml-2 bg-premium/10 text-premium">
                  <Sparkles className="w-3 h-3 mr-1" />
                  PRO
                </Badge>
              </CardTitle>
              <CardDescription>
                Create stunning, branded QR codes for your digital profile
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowQRHistory(!showQRHistory)}
              className="flex items-center gap-2"
            >
              <History className="w-4 h-4" />
              {showQRHistory ? 'Hide' : 'Show'} History
            </Button>
          </div>
        </CardHeader>
      </div>
      
      <CardContent className="space-y-6 pt-6">
        <Tabs value={activeQRTab} onValueChange={setActiveQRTab} className="space-y-4">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="basic" className="flex items-center gap-2">
              <QrCode className="w-4 h-4" />
              Basic QR
            </TabsTrigger>
            <TabsTrigger value="branded" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Branded QR
              <Badge variant="secondary" className="ml-1 bg-premium/10 text-premium text-xs px-1 py-0">
                PRO
              </Badge>
            </TabsTrigger>
          </TabsList>
          
          {/* Basic QR Tab */}
          <TabsContent value="basic" className="space-y-4">
            <div 
              ref={basicQrRef}
              className="flex flex-col items-center p-6 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-card-border space-y-4"
            >
              <div className="relative w-64 h-64 bg-white rounded-xl flex items-center justify-center shadow-xl p-4">
                <QRCodeCanvas
                  value={getProfileUrl()}
                  size={224}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="H"
                  includeMargin={true}
                />
                {profile?.profile_image_url && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-16 h-16 bg-white rounded-full p-1 shadow-lg ring-4 ring-white">
                      <img
                        src={profile.profile_image_url}
                        alt="Logo"
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="text-center space-y-2 w-full">
                <p className="text-sm font-semibold">Scan to view profile</p>
                <p className="text-xs text-muted-foreground truncate max-w-[300px] mx-auto">
                  {getProfileUrl()}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Button 
                    onClick={downloadBasicQR} 
                    variant="default" 
                    className="w-full"
                    disabled={downloadingQR}
                  >
                    {downloadingQR ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Downloading...</>
                    ) : (
                      <><Download className="w-4 h-4 mr-2" /> Download</>
                    )}
                  </Button>
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => shareQRCode('whatsapp')}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </div>

            {/* Share Options */}
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={() => shareQRCode('email')} className="flex items-center gap-2">
                <FileText className="w-4 h-4" /> Email
              </Button>
              <Button variant="outline" size="sm" onClick={() => shareQRCode('sms')} className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" /> SMS
              </Button>
              <Button variant="outline" size="sm" onClick={() => shareQRCode('whatsapp')} className="flex items-center gap-2">
                <Share2 className="w-4 h-4" /> WhatsApp
              </Button>
            </div>
          </TabsContent>
          
          {/* Branded QR Tab */}
          <TabsContent value="branded" className="space-y-4">
            <div className="space-y-6 p-4 sm:p-6 border rounded-lg bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
              {/* Quick Templates */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-base">
                  <Highlighter className="w-4 h-4" />
                  Premium Templates
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {qrTemplates.map((template) => (
                    <Tooltip key={template.name}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          onClick={() => applyTemplate(template)}
                          className="h-auto py-3 flex flex-col gap-2 hover:scale-105 transition-transform"
                        >
                          <div 
                            className="w-10 h-10 rounded-lg border-2 shadow-md"
                            style={{
                              background: template.gradient 
                                ? `linear-gradient(45deg, ${template.gradientStart}, ${template.gradientEnd})`
                                : template.fgColor
                            }}
                          />
                          <div className="text-center">
                            <span className="text-lg">{template.icon}</span>
                            <p className="text-xs font-medium mt-1">{template.name}</p>
                          </div>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{template.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Customization Options */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Colors */}
                <div className="space-y-4">
                  <Label className="flex items-center gap-2 text-base">
                    <Palette className="w-4 h-4" />
                    Colors
                  </Label>
                  <div className="space-y-3 p-4 bg-background/50 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Label className="text-sm w-24 shrink-0">Foreground</Label>
                      <Input
                        type="color"
                        value={qrCustomization.fgColor}
                        onChange={(e) => setQrCustomization(prev => ({ ...prev, fgColor: e.target.value }))}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={qrCustomization.fgColor}
                        onChange={(e) => setQrCustomization(prev => ({ ...prev, fgColor: e.target.value }))}
                        className="flex-1 text-xs font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <Label className="text-sm w-24 shrink-0">Background</Label>
                      <Input
                        type="color"
                        value={qrCustomization.bgColor}
                        onChange={(e) => setQrCustomization(prev => ({ ...prev, bgColor: e.target.value }))}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={qrCustomization.bgColor}
                        onChange={(e) => setQrCustomization(prev => ({ ...prev, bgColor: e.target.value }))}
                        className="flex-1 text-xs font-mono"
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                      <Label className="text-sm font-medium">Use Gradient</Label>
                      <Switch
                        checked={qrCustomization.gradient}
                        onCheckedChange={(value) => setQrCustomization(prev => ({ ...prev, gradient: value }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Logo */}
                <div className="space-y-4">
                  <Label className="flex items-center gap-2 text-base">
                    <Image className="w-4 h-4" />
                    Logo & Branding
                  </Label>
                  <div className="space-y-3 p-4 bg-background/50 rounded-lg border">
                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                      <Label className="text-sm font-medium">Include Logo</Label>
                      <Switch
                        checked={qrCustomization.includeLogo}
                        onCheckedChange={(value) => setQrCustomization(prev => ({ ...prev, includeLogo: value }))}
                      />
                    </div>
                    
                    {!profile?.profile_image_url && (
                      <div className="text-xs text-amber-700 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400 p-3 rounded-lg flex items-start gap-2">
                        <Info className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">No profile picture</p>
                          <p className="text-xs opacity-90">Upload a profile picture to use as logo</p>
                        </div>
                      </div>
                    )}
                    
                    {qrCustomization.includeLogo && profile?.profile_image_url && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">Logo Size</Label>
                          <span className="text-xs font-medium text-muted-foreground px-2 py-1 bg-muted/30 rounded">
                            {qrCustomization.logoSize}%
                          </span>
                        </div>
                        <Slider
                          value={[qrCustomization.logoSize]}
                          onValueChange={([value]) => setQrCustomization(prev => ({ ...prev, logoSize: value }))}
                          max={40}
                          min={15}
                          step={1}
                          className="py-2"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Effects */}
              <div className="space-y-4">
                <Label className="flex items-center gap-2 text-base">
                  <Brush className="w-4 h-4" />
                  Effects
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between p-3 bg-background/50 rounded-lg border">
                    <div>
                      <Label className="text-sm font-medium">Shine Effect</Label>
                      <p className="text-xs text-muted-foreground">Add glossy overlay</p>
                    </div>
                    <Switch
                      checked={qrCustomization.addShine}
                      onCheckedChange={(value) => setQrCustomization(prev => ({ ...prev, addShine: value }))}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-background/50 rounded-lg border">
                    <div>
                      <Label className="text-sm font-medium">Add Frame</Label>
                      <p className="text-xs text-muted-foreground">Bottom text banner</p>
                    </div>
                    <Switch
                      checked={qrCustomization.addFrame}
                      onCheckedChange={(value) => setQrCustomization(prev => ({ ...prev, addFrame: value }))}
                    />
                  </div>
                </div>
                
                {qrCustomization.addFrame && (
                  <div className="space-y-2">
                    <Label className="text-sm">Frame Text</Label>
                    <Input
                      value={qrCustomization.frameText}
                      onChange={(e) => setQrCustomization(prev => ({ ...prev, frameText: e.target.value }))}
                      placeholder="Scan Me"
                      maxLength={30}
                      className="text-sm"
                    />
                  </div>
                )}
              </div>

              <Separator />

              {/* Preview & Download */}
              <div className="space-y-4">
                <Label className="flex items-center gap-2 text-base">
                  <Eye className="w-4 h-4" />
                  Live Preview
                </Label>
                <div className="border-2 border-dashed border-primary/20 rounded-xl p-6 bg-gradient-to-br from-background/80 to-muted/30">
                  <div className="flex flex-col items-center space-y-4">
                    <div 
                      ref={qrRef}
                      className="relative rounded-lg shadow-lg flex items-center justify-center"
                      style={{ 
                        background: qrCustomization.gradient 
                          ? `linear-gradient(${qrCustomization.gradientDirection}deg, ${qrCustomization.gradientStart}, ${qrCustomization.gradientEnd})`
                          : qrCustomization.bgColor,
                        width: qrCustomization.size + 32,
                        height: qrCustomization.size + 32,
                        padding: '16px'
                      }}
                    >
                      <QRCodeCanvas
                        value={getProfileUrl()}
                        size={qrCustomization.size}
                        level="H"
                        includeMargin={true}
                        bgColor={qrCustomization.gradient ? "transparent" : qrCustomization.bgColor}
                        fgColor={qrCustomization.fgColor}
                      />
                      
                      {qrCustomization.includeLogo && profile?.profile_image_url && (
                        <div 
                          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center rounded-full shadow-lg"
                          style={{
                            width: `${(qrCustomization.size * qrCustomization.logoSize) / 100}px`,
                            height: `${(qrCustomization.size * qrCustomization.logoSize) / 100}px`,
                            backgroundColor: qrCustomization.logoBackground,
                            padding: '4px'
                          }}
                        >
                          <img
                            src={profile.profile_image_url}
                            alt="Logo"
                            className="w-full h-full object-cover rounded-full"
                            crossOrigin="anonymous"
                          />
                        </div>
                      )}
                      
                      {qrCustomization.addShine && (
                        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/20 to-transparent rounded-lg pointer-events-none" />
                      )}
                    </div>
                    
                    <div className="hidden">
                      <QRCodeSVG 
                        ref={svgRef}
                        value={getProfileUrl()}
                        size={qrCustomization.size * 2}
                        level="H"
                        includeMargin={true}
                        bgColor={qrCustomization.gradient ? "transparent" : qrCustomization.bgColor}
                        fgColor={qrCustomization.fgColor}
                      />
                    </div>
                    
                    {qrCustomization.addFrame && (
                      <div className="text-center p-3 bg-muted/30 rounded-lg border w-full max-w-xs">
                        <p className="font-semibold">{qrCustomization.frameText}</p>
                        <p className="text-xs text-muted-foreground mt-1">📱 Tap to connect</p>
                      </div>
                    )}
                    
                    {/* Save QR Design */}
                    <div className="w-full space-y-2">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Name your QR code design..."
                          value={qrCodeName}
                          onChange={(e) => setQrCodeName(e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          onClick={saveQRCode}
                          variant="outline"
                          disabled={savingQR || !qrCodeName.trim()}
                        >
                          {savingQR ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <><Save className="w-4 h-4 mr-2" /> Save</>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Download Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                      <Button 
                        onClick={() => downloadBrandedQR('png')} 
                        className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                        disabled={downloadingQR}
                      >
                        {downloadingQR ? (
                          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Downloading...</>
                        ) : (
                          <><Download className="w-4 h-4 mr-2" /> Download PNG</>
                        )}
                      </Button>
                      <Button 
                        onClick={() => downloadBrandedQR('svg')} 
                        className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        disabled={downloadingQR}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download SVG
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default QRCodeGenerator;