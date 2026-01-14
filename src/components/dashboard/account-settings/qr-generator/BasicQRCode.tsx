// src/components/dashboard/account-settings/qr-generator/BasicQRCode.tsx
import { forwardRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Download, Share2, Loader2, FileText, Smartphone } from "lucide-react";

interface BasicQRCodeProps {
  profileUrl: string;
  profileImage?: string;
  firstName?: string;
  downloading: boolean;
  onDownload: () => void;
}

const BasicQRCode = forwardRef<HTMLDivElement, BasicQRCodeProps>(({
  profileUrl,
  profileImage,
  firstName,
  downloading,
  onDownload
}, ref) => {
  const shareQRCode = (method: 'email' | 'sms' | 'whatsapp') => {
    const text = `Check out my digital business card: ${profileUrl}`;
    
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
  };

  return (
    <div className="space-y-4">
      <div 
        ref={ref}
        className="flex flex-col items-center p-6 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-card-border space-y-4"
      >
        <div className="relative w-64 h-64 bg-white rounded-xl flex items-center justify-center shadow-xl p-4">
          <QRCodeCanvas
            value={profileUrl}
            size={224}
            bgColor="#ffffff"
            fgColor="#000000"
            level="H"
            includeMargin={true}
          />
          {profileImage && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-16 h-16 bg-white rounded-full p-1 shadow-lg ring-4 ring-white">
                <img
                  src={profileImage}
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
            {profileUrl}
          </p>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button 
              onClick={onDownload} 
              variant="default" 
              className="w-full"
              disabled={downloading}
            >
              {downloading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" /> 
                  Download
                </>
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
        <Button
          variant="outline"
          size="sm"
          onClick={() => shareQRCode('email')}
          className="flex items-center gap-2"
        >
          <FileText className="w-4 h-4" />
          Email
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => shareQRCode('sms')}
          className="flex items-center gap-2"
        >
          <Smartphone className="w-4 h-4" />
          SMS
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => shareQRCode('whatsapp')}
          className="flex items-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          WhatsApp
        </Button>
      </div>
    </div>
  );
});

BasicQRCode.displayName = 'BasicQRCode';

export default BasicQRCode;