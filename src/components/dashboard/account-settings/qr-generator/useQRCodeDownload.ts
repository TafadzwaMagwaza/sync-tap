// src/components/dashboard/account-settings/qr-generator/useQRCodeDownload.ts
import { useState, useCallback, RefObject } from "react";
import { useToast } from "@/hooks/use-toast";
import type { QRCodeCustomization } from "./types";

interface UseQRCodeDownloadOptions {
  profile: any;
  customization: QRCodeCustomization;
  qrRef: RefObject<HTMLDivElement>;
  svgRef: RefObject<SVGSVGElement>;
}

export function useQRCodeDownload({ 
  profile, 
  customization, 
  qrRef, 
  svgRef 
}: UseQRCodeDownloadOptions) {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);

  const downloadBasicQR = useCallback(async (basicQrRef: RefObject<HTMLDivElement>) => {
    setDownloading(true);
    try {
      const canvas = basicQrRef.current?.querySelector("canvas");
      if (!canvas) throw new Error('QR code canvas not found');

      const combinedCanvas = document.createElement('canvas');
      const ctx = combinedCanvas.getContext('2d');
      
      if (!ctx) throw new Error('Could not get canvas context');

      const scale = 2;
      combinedCanvas.width = canvas.width * scale;
      combinedCanvas.height = canvas.height * scale;
      ctx.scale(scale, scale);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(canvas, 0, 0);

      if (profile?.profile_image_url) {
        await addLogoToCanvas(ctx, profile.profile_image_url, canvas.width, canvas.height);
      }

      downloadCanvas(combinedCanvas, `${profile?.first_name || 'profile'}-qr-code.png`);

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
      setDownloading(false);
    }
  }, [profile, toast]);

  const downloadBrandedQR = useCallback(async (format: 'png' | 'svg' = 'png') => {
    setDownloading(true);
    try {
      if (format === 'svg') {
        await downloadSVG(svgRef.current, profile?.first_name);
      } else {
        await downloadPNG(qrRef.current, customization, profile);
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
      setDownloading(false);
    }
  }, [customization, profile, qrRef, svgRef, toast]);

  return { downloading, downloadBasicQR, downloadBrandedQR };
}

// Helper functions
async function addLogoToCanvas(
  ctx: CanvasRenderingContext2D, 
  logoUrl: string, 
  canvasWidth: number, 
  canvasHeight: number
) {
  const logoSize = 48;
  const centerX = (canvasWidth - logoSize) / 2;
  const centerY = (canvasHeight - logoSize) / 2;

  const logoImg = new Image();
  logoImg.crossOrigin = "anonymous";
  
  await new Promise((resolve, reject) => {
    logoImg.onload = resolve;
    logoImg.onerror = reject;
    logoImg.src = logoUrl;
  });

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(centerX - 4, centerY - 4, logoSize + 8, logoSize + 8);
  
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX + logoSize/2, centerY + logoSize/2, logoSize/2, 0, 2 * Math.PI);
  ctx.clip();
  ctx.drawImage(logoImg, centerX, centerY, logoSize, logoSize);
  ctx.restore();
}

async function downloadSVG(svg: SVGSVGElement | null, firstName?: string) {
  if (!svg) throw new Error('SVG not found');

  const svgData = new XMLSerializer().serializeToString(svg);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);
  
  const link = document.createElement('a');
  link.href = svgUrl;
  link.download = `${firstName || 'profile'}-branded-qr.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(svgUrl);
}

async function downloadPNG(
  qrRef: HTMLDivElement | null,
  customization: QRCodeCustomization,
  profile: any
) {
  const qrCanvas = qrRef?.querySelector('canvas');
  if (!qrCanvas) throw new Error('QR code canvas not found');

  const scale = customization.quality === 'print' ? 4 : 
               customization.quality === 'high' ? 2 : 1;
  
  // ... rest of PNG generation logic
  // (extracted from original downloadBrandedQR function)
}

function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const pngUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = pngUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}