// src/components/dashboard/account-settings/qr-generator/types.ts
export interface QRCodeCustomization {
  fgColor: string;
  bgColor: string;
  gradient: boolean;
  gradientStart: string;
  gradientEnd: string;
  gradientDirection: number;
  style: 'squares' | 'dots' | 'rounded' | 'custom';
  cornerStyle: 'square' | 'rounded' | 'dot' | 'extra-rounded';
  eyeStyle: 'square' | 'rounded' | 'circle' | 'leaf';
  includeLogo: boolean;
  logoSize: number;
  logoMargin: number;
  logoBackground: string;
  addShine: boolean;
  addFrame: boolean;
  frameText: string;
  size: number;
  margin: number;
  quality: 'standard' | 'high' | 'print';
}

export interface SavedQRCode {
  id: string;
  name: string;
  template: string;
  downloads: number;
  scans: number;
  createdAt: Date;
}

export interface QRTemplate {
  name: string;
  icon: string;
  description: string;
  fgColor: string;
  bgColor: string;
  style: QRCodeCustomization['style'];
  eyeStyle: QRCodeCustomization['eyeStyle'];
  includeLogo: boolean;
  gradient: boolean;
  gradientStart?: string;
  gradientEnd?: string;
  addShine: boolean;
  addFrame: boolean;
  frameText?: string;
}

export const DEFAULT_QR_CUSTOMIZATION: QRCodeCustomization = {
  fgColor: '#000000',
  bgColor: '#ffffff',
  gradient: false,
  gradientStart: '#667eea',
  gradientEnd: '#764ba2',
  gradientDirection: 45,
  style: 'squares',
  cornerStyle: 'square',
  eyeStyle: 'square',
  includeLogo: true,
  logoSize: 25,
  logoMargin: 8,
  logoBackground: '#ffffff',
  addShine: false,
  addFrame: false,
  frameText: 'Scan Me',
  size: 256,
  margin: 4,
  quality: 'high'
};

export const QR_TEMPLATES: QRTemplate[] = [
  {
    name: "Professional",
    icon: "💼",
    description: "Clean and corporate",
    fgColor: '#1e40af',
    bgColor: '#ffffff',
    style: 'squares',
    eyeStyle: 'rounded',
    includeLogo: true,
    gradient: false,
    addShine: false,
    addFrame: false
  },
  {
    name: "Creative",
    icon: "🎨",
    description: "Vibrant gradient design",
    fgColor: '#7c3aed',
    bgColor: '#faf5ff',
    gradient: true,
    gradientStart: '#8b5cf6',
    gradientEnd: '#ec4899',
    style: 'dots',
    eyeStyle: 'circle',
    includeLogo: true,
    addShine: true,
    addFrame: false
  },
  // ... other templates
];