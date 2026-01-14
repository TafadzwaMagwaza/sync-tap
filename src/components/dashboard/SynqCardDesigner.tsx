// src/components/dashboard/SynqCardDesigner.tsx

// ❗ IMPORTANT: Run this command in your terminal: 
// npm install html2canvas

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Info,
  Palette,
  CreditCard,
  Save,
  Calendar,
  Sparkles,
  RotateCcw,
  Download,
  Eye,
  TrendingUp,
  Users,
  Star,
  Loader2,
  Mail,
  Cloud,
  CloudOff,
  RefreshCw,
  Wifi,
  WifiOff
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QRCodeSVG } from "qrcode.react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import html2canvas from "html2canvas";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";

// Types
interface CardDesign {
  frontColor: string;
  backColor: string;
  logo: string | null;
  name: string;
  title: string;
  designNote: string;
  quantity: string;
  matchColors: boolean;
  lastSaved: string;
  gradient: boolean;
  gradientDirection: string;
  fontStyle: string;
  cornerStyle: string;
  finish: string;
  version: number;
}

interface Template {
  name: string;
  frontColor: string;
  backColor: string;
  gradient: boolean;
  gradientDirection: string;
  preview: string;
}

// Storage keys for local cache
const STORAGE_KEYS = {
  DESIGN: 'synq_card_design',
  AUTO_SAVE: 'synq_auto_save_enabled',
  LAST_SYNC: 'synq_last_sync',
};

// Local storage utilities (for offline cache)
const LocalStorageUtils = {
  save: (key: string, data: unknown): boolean => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Failed to save ${key}:`, error);
      return false;
    }
  },

  load: <T,>(key: string, defaultValue: T): T => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) as T : defaultValue;
    } catch (error) {
      console.error(`Failed to load ${key}:`, error);
      return defaultValue;
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove ${key}:`, error);
    }
  },

  saveUserDesign: (userId: string, design: CardDesign): boolean => {
    return LocalStorageUtils.save(`${STORAGE_KEYS.DESIGN}_${userId}`, design);
  },

  loadUserDesign: (userId: string, defaultDesign: CardDesign): CardDesign => {
    return LocalStorageUtils.load<CardDesign>(`${STORAGE_KEYS.DESIGN}_${userId}`, defaultDesign);
  },
};

// Supabase utilities with type assertions to handle missing table types
const SupabaseDesignService = {
  async loadDesign(userId: string): Promise<CardDesign | null> {
    try {
      // Using type assertion to bypass TypeScript check for missing table
      const { data, error } = await (supabase as any)
        .from('card_designs')
        .select('design_data, updated_at')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No design found - this is okay for new users
          return null;
        }
        throw error;
      }

      return data?.design_data as CardDesign || null;
    } catch (error) {
      console.error('Failed to load design from Supabase:', error);
      throw error;
    }
  },

  async saveDesign(userId: string, design: CardDesign): Promise<boolean> {
    try {
      // Using type assertion to bypass TypeScript check for missing table
      const { error } = await (supabase as any)
        .from('card_designs')
        .upsert({
          user_id: userId,
          design_data: design,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save design to Supabase:', error);
      throw error;
    }
  },

  async deleteDesign(userId: string): Promise<boolean> {
    try {
      // Using type assertion to bypass TypeScript check for missing table
      const { error } = await (supabase as any)
        .from('card_designs')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to delete design from Supabase:', error);
      throw error;
    }
  },
};

const SynqCardDesigner = () => {
  const { toast } = useToast();
  
  // Direct Supabase auth state management (no context needed)
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [designHistory, setDesignHistory] = useState<CardDesign[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showTemplates, setShowTemplates] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [lastSaveStatus, setLastSaveStatus] = useState<'saved' | 'saving' | 'error' | 'idle' | 'offline'>('idle');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const defaultDesign: CardDesign = {
    frontColor: "#ffffff",
    backColor: "#000000",
    logo: null,
    name: "",
    title: "",
    designNote: "",
    quantity: "5",
    matchColors: false,
    lastSaved: new Date().toISOString(),
    gradient: false,
    gradientDirection: "135deg",
    fontStyle: "modern",
    cornerStyle: "rounded",
    finish: "matte",
    version: 1,
  };

  const [design, setDesign] = useState<CardDesign>(defaultDesign);

  // Templates
  const templates: Template[] = [
    { name: "Professional Black", frontColor: "#ffffff", backColor: "#000000", gradient: false, gradientDirection: "135deg", preview: "🖤" },
    { name: "Ocean Blue", frontColor: "#3b82f6", backColor: "#1e40af", gradient: true, gradientDirection: "135deg", preview: "🌊" },
    { name: "Sunset", frontColor: "#f97316", backColor: "#dc2626", gradient: true, gradientDirection: "90deg", preview: "🌅" },
    { name: "Forest Green", frontColor: "#22c55e", backColor: "#15803d", gradient: true, gradientDirection: "180deg", preview: "🌲" },
    { name: "Royal Purple", frontColor: "#8b5cf6", backColor: "#6d28d9", gradient: true, gradientDirection: "45deg", preview: "👑" },
    { name: "Elegant Gold", frontColor: "#fbbf24", backColor: "#d97706", gradient: true, gradientDirection: "135deg", preview: "✨" },
  ];

  const colorOptions = [
    { name: "Red", value: "#ef4444", gradient: "#dc2626" },
    { name: "Orange", value: "#f97316", gradient: "#ea580c" },
    { name: "Yellow", value: "#eab308", gradient: "#ca8a04" },
    { name: "Green", value: "#22c55e", gradient: "#16a34a" },
    { name: "Teal", value: "#14b8a6", gradient: "#0d9488" },
    { name: "Blue", value: "#3b82f6", gradient: "#2563eb" },
    { name: "Purple", value: "#8b5cf6", gradient: "#7c3aed" },
    { name: "Pink", value: "#ec4899", gradient: "#db2777" },
    { name: "White", value: "#ffffff", gradient: "#f3f4f6" },
    { name: "Black", value: "#000000", gradient: "#374151" },
  ];

  const quantities = [
    { value: "5", label: "5 Pack", badge: "STARTER", discount: null, price: 99.99, perCard: 20.0 },
    { value: "20", label: "20 Pack", badge: "POPULAR", discount: "SAVE 24%", price: 299.99, perCard: 15.0 },
    { value: "100", label: "100 Pack", badge: "BEST VALUE", discount: "SAVE 48%", price: 999.99, perCard: 10.0 },
  ];

  const fontStyles = [
    { value: "modern", label: "Modern Sans", preview: "Aa" },
    { value: "classic", label: "Classic Serif", preview: "Aa" },
    { value: "bold", label: "Bold Impact", preview: "Aa" },
    { value: "elegant", label: "Elegant Script", preview: "Aa" },
  ];

  const finishes = [
    { value: "matte", label: "Matte", icon: "⬜" },
    { value: "glossy", label: "Glossy", icon: "✨" },
    { value: "metallic", label: "Metallic", icon: "🌟" },
  ];

  // Initialize auth state directly from Supabase
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Online/Offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "🌐 Back online",
        description: "Your changes will now sync to the cloud.",
      });
      // Sync any pending changes when coming back online
      if (hasUnsavedChanges && user?.id) {
        syncToCloud();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setLastSaveStatus('offline');
      toast({
        title: "📴 You're offline",
        description: "Changes will be saved locally and synced when you're back online.",
        variant: "destructive",
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [hasUnsavedChanges, user?.id]);

  // Load user design on mount
  useEffect(() => {
    if (authLoading) return;
    
    if (user?.id) {
      loadUserDesign();
    } else {
      setIsLoading(false);
    }
    
    const savedAutoSave = LocalStorageUtils.load<boolean>(STORAGE_KEYS.AUTO_SAVE, true);
    setAutoSaveEnabled(savedAutoSave);

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [user?.id, authLoading]);

  // Auto-save effect
  useEffect(() => {
    if (!isLoading && autoSaveEnabled && hasUnsavedChanges && user?.id) {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }

      autoSaveTimeoutRef.current = setTimeout(() => {
        autoSaveDesign();
      }, 2000);
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [design, isLoading, autoSaveEnabled, hasUnsavedChanges, user?.id]);

  // Track design changes for history
  useEffect(() => {
    if (!isLoading) {
      addToHistory(design);
      setHasUnsavedChanges(true);
    }
  }, [design.frontColor, design.backColor, design.logo, design.name, design.title, 
      design.designNote, design.quantity, design.matchColors, design.gradient, 
      design.gradientDirection, design.fontStyle, design.cornerStyle, design.finish]);

  const addToHistory = (newDesign: CardDesign) => {
    const newHistory = designHistory.slice(0, historyIndex + 1);
    newHistory.push({ ...newDesign });
    setDesignHistory(newHistory.slice(-20));
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDesign(designHistory[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < designHistory.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDesign(designHistory[historyIndex + 1]);
    }
  };

  const loadUserDesign = useCallback(async () => {
    if (!user?.id) return;
    
    setIsLoading(true);
    try {
      // First, try to load from Supabase (cloud)
      let cloudDesign: CardDesign | null = null;
      
      if (isOnline) {
        try {
          cloudDesign = await SupabaseDesignService.loadDesign(user.id);
        } catch (error) {
          console.error('Cloud load failed, falling back to local:', error);
        }
      }

      // Also load local design for comparison
      const localDesign = LocalStorageUtils.loadUserDesign(user.id, defaultDesign);

      // Determine which design to use
      let finalDesign: CardDesign;
      
      if (cloudDesign && localDesign) {
        // Both exist - use the more recent one
        const cloudDate = new Date(cloudDesign.lastSaved).getTime();
        const localDate = new Date(localDesign.lastSaved).getTime();
        
        if (cloudDate >= localDate) {
          finalDesign = cloudDesign;
          // Update local cache with cloud version
          LocalStorageUtils.saveUserDesign(user.id, cloudDesign);
        } else {
          finalDesign = localDesign;
          // Local is newer - sync to cloud
          if (isOnline) {
            await SupabaseDesignService.saveDesign(user.id, localDesign);
          }
        }
      } else if (cloudDesign) {
        finalDesign = cloudDesign;
        LocalStorageUtils.saveUserDesign(user.id, cloudDesign);
      } else if (localDesign.lastSaved !== defaultDesign.lastSaved) {
        finalDesign = localDesign;
        // Upload local design to cloud
        if (isOnline) {
          await SupabaseDesignService.saveDesign(user.id, localDesign);
        }
      } else {
        finalDesign = defaultDesign;
      }

      // Validate and set design
      const validatedDesign: CardDesign = {
        ...defaultDesign,
        ...finalDesign,
        version: finalDesign.version || 1,
      };
      
      setDesign(validatedDesign);
      setLastSaveStatus(isOnline ? 'saved' : 'offline');
      setDesignHistory([validatedDesign]);
      setHistoryIndex(0);
      setHasUnsavedChanges(false);
      
      if (finalDesign.lastSaved !== defaultDesign.lastSaved) {
        toast({
          title: "✅ Design Restored",
          description: `Your saved design from ${new Date(finalDesign.lastSaved).toLocaleDateString()} has been loaded.`,
        });
      }
    } catch (error) {
      console.error("Failed to load design:", error);
      
      // Fallback to local storage
      const localDesign = LocalStorageUtils.loadUserDesign(user.id, defaultDesign);
      setDesign(localDesign);
      setLastSaveStatus('offline');
      
      toast({
        title: "⚠️ Loaded from local cache",
        description: "Could not sync with cloud. Using locally saved design.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, isOnline, toast, defaultDesign]);

  const syncToCloud = async () => {
    if (!user?.id || !isOnline) return;
    
    setIsSyncing(true);
    try {
      await SupabaseDesignService.saveDesign(user.id, design);
      setLastSaveStatus('saved');
      toast({
        title: "☁️ Synced to cloud",
        description: "Your design is now available on all your devices.",
      });
    } catch (error) {
      console.error('Sync failed:', error);
      toast({
        title: "Sync failed",
        description: "Could not sync to cloud. Changes saved locally.",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const autoSaveDesign = async () => {
    if (!hasUnsavedChanges || !user?.id) return;
    
    setLastSaveStatus('saving');
    try {
      const designToSave: CardDesign = {
        ...design,
        lastSaved: new Date().toISOString(),
        version: (design.version || 0) + 1,
      };
      
      // Always save to local storage first (instant)
      LocalStorageUtils.saveUserDesign(user.id, designToSave);
      
      // Then try to save to cloud if online
      if (isOnline) {
        try {
          await SupabaseDesignService.saveDesign(user.id, designToSave);
          setLastSaveStatus('saved');
        } catch (error) {
          console.error('Cloud auto-save failed:', error);
          setLastSaveStatus('offline');
        }
      } else {
        setLastSaveStatus('offline');
      }
      
      setDesign(prev => ({ ...prev, lastSaved: designToSave.lastSaved, version: designToSave.version }));
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error("Auto-save failed:", error);
      setLastSaveStatus('error');
    }
  };

  const saveDesign = async () => {
    if (!user?.id) {
      toast({
        title: "❌ Not logged in",
        description: "Please log in to save your design.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    setLastSaveStatus('saving');
    
    try {
      const designToSave: CardDesign = {
        ...design,
        lastSaved: new Date().toISOString(),
        version: (design.version || 0) + 1,
      };
      
      // Save to local storage
      LocalStorageUtils.saveUserDesign(user.id, designToSave);
      
      // Save to Supabase if online
      if (isOnline) {
        await SupabaseDesignService.saveDesign(user.id, designToSave);
        setLastSaveStatus('saved');
        toast({
          title: "✅ Design saved to cloud",
          description: "Your card design is synced and available on all your devices.",
        });
      } else {
        setLastSaveStatus('offline');
        toast({
          title: "💾 Saved locally",
          description: "You're offline. Design saved locally and will sync when you're back online.",
        });
      }
      
      setDesign(designToSave);
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('Save failed:', error);
      setLastSaveStatus('error');
      toast({
        title: "❌ Save failed",
        description: "Failed to save to cloud. Design saved locally.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleAutoSave = () => {
    const newValue = !autoSaveEnabled;
    setAutoSaveEnabled(newValue);
    LocalStorageUtils.save(STORAGE_KEYS.AUTO_SAVE, newValue);
    toast({
      title: newValue ? "🔄 Auto-save enabled" : "⏸️ Auto-save disabled",
      description: newValue 
        ? "Your design will be automatically saved as you make changes."
        : "Remember to manually save your design.",
    });
  };

  const resetDesign = async () => {
    if (!user?.id) return;
    
    if (confirm("Are you sure you want to reset your design? This cannot be undone.")) {
      try {
        setDesign(defaultDesign);
        LocalStorageUtils.saveUserDesign(user.id, defaultDesign);
        
        if (isOnline) {
          await SupabaseDesignService.saveDesign(user.id, defaultDesign);
        }
        
        setHasUnsavedChanges(false);
        toast({
          title: "🔄 Design reset",
          description: "Your card design has been reset to defaults.",
        });
      } catch (error) {
        console.error('Reset failed:', error);
        toast({
          title: "Reset failed",
          description: "Could not reset design. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const updateDesign = (updates: Partial<CardDesign>) => {
    setDesign((prev) => ({ ...prev, ...updates }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5000000) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        updateDesign({ logo: event.target?.result as string });
        toast({
          title: "✅ Logo uploaded",
          description: "Your logo has been added to the card.",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorSelect = (color: string) => {
    const updates: Partial<CardDesign> = { backColor: color };
    if (design.matchColors) updates.frontColor = color;
    updateDesign(updates);
  };

  const applyTemplate = (template: Template) => {
    updateDesign({
      frontColor: template.frontColor,
      backColor: template.backColor,
      gradient: template.gradient,
      gradientDirection: template.gradientDirection,
    });
    setShowTemplates(false);
    toast({
      title: "🎨 Template applied",
      description: `${template.name} template has been applied.`,
    });
  };

  const generateImage = async () => {
    if (!exportRef.current) return null;
    try {
      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      return canvas.toDataURL("image/png");
    } catch (error) {
      console.error("Error generating image:", error);
      return null;
    }
  };

  const downloadPreview = async () => {
    setIsGenerating(true);
    const image = await generateImage();
    if (image) {
      const link = document.createElement('a');
      link.href = image;
      link.download = `Synq_Card_Design_${new Date().getTime()}.png`;
      link.click();
      toast({
        title: "Success",
        description: "Card design downloaded successfully.",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to generate image.",
        variant: "destructive",
      });
    }
    setIsGenerating(false);
  };

  const shareDesign = async () => {
    await saveDesign();
    
    setIsGenerating(true);
    const image = await generateImage();
    if (image) {
      const link = document.createElement('a');
      link.href = image;
      link.download = `Synq_Design_Order_${new Date().getTime()}.png`;
      link.click();
      toast({
        title: "Image Downloaded",
        description: "Please attach this image to the email that is opening.",
      });
    }

    const subject = encodeURIComponent(`NFC Card Order: ${design.name}`);
    const bodyText = `
Hi Team,

I would like to place an order for the attached card design.

--- ORDER DETAILS ---
Name: ${design.name}
Title: ${design.title}
Quantity: ${design.quantity} pack
Finish: ${design.finish}
Font Style: ${design.fontStyle}
Notes: ${design.designNote}

--- DESIGN SPECS ---
Front Color: ${design.frontColor}
Back Color: ${design.backColor}
Gradient: ${design.gradient ? 'Yes' : 'No'}
Corner Style: ${design.cornerStyle}

Please confirm receipt and payment details.

Thank you!
    `.trim();

    window.location.href = `mailto:vmanhakait@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
    setIsGenerating(false);
  };

  const getBackgroundStyle = (color: string, isGradient: boolean, direction: string) => {
    if (isGradient) {
      const color2 = colorOptions.find((c) => c.value === color)?.gradient || color;
      return { background: `linear-gradient(${direction}, ${color} 0%, ${color2} 100%)` };
    }
    return { backgroundColor: color };
  };

  const getSaveStatusIcon = () => {
    if (!isOnline) return <WifiOff className="w-3 h-3 text-orange-500" />;
    switch (lastSaveStatus) {
      case 'saving':
        return <Loader2 className="w-3 h-3 animate-spin text-yellow-500" />;
      case 'saved':
        return <Cloud className="w-3 h-3 text-green-500" />;
      case 'error':
        return <CloudOff className="w-3 h-3 text-red-500" />;
      case 'offline':
        return <WifiOff className="w-3 h-3 text-orange-500" />;
      default:
        return <Cloud className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const getSaveStatusText = () => {
    if (!isOnline) return 'Offline - saved locally';
    switch (lastSaveStatus) {
      case 'saving':
        return 'Syncing...';
      case 'saved':
        return hasUnsavedChanges ? 'Unsaved changes' : 'Synced to cloud';
      case 'error':
        return 'Sync failed';
      case 'offline':
        return 'Saved locally';
      default:
        return 'Ready';
    }
  };

  const selectedQuantity = quantities.find((q) => q.value === design.quantity);

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-primary" />
          <div className="text-lg font-semibold">Loading...</div>
        </div>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <CloudOff className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Login Required</h2>
            <p className="text-muted-foreground mb-6">
              Please log in to access the Card Designer and save your designs across all your devices.
            </p>
            <Button onClick={() => window.location.href = '/login'} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-primary" />
          <div className="text-lg font-semibold">Loading your card design...</div>
          <p className="text-sm text-muted-foreground mt-2">
            {isOnline ? "Syncing from cloud..." : "Loading from local cache..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-2 sm:p-4 space-y-4 sm:space-y-6 overflow-x-hidden">
      {/* Online/Offline Banner */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-orange-100 border border-orange-300 text-orange-800 px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
          >
            <WifiOff className="w-4 h-4" />
            <span>You're offline. Changes will be saved locally and synced when you're back online.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 border-2 border-primary/20 shadow-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.5))]"></div>
          <CardContent className="p-4 sm:p-8 relative">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent break-words">
                    NFC Card Designer
                  </h1>
                  <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">
                    Create your perfect business card • Synced to cloud
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                <Button variant="outline" size="sm" onClick={undo} disabled={historyIndex <= 0} className="flex-1 lg:flex-none gap-1 sm:gap-2 text-xs">
                  <RotateCcw className="w-3 h-3" /> Undo
                </Button>
                <Button variant="outline" size="sm" onClick={redo} disabled={historyIndex >= designHistory.length - 1} className="flex-1 lg:flex-none gap-1 sm:gap-2 text-xs">
                  <RotateCcw className="w-3 h-3 scale-x-[-1]" /> Redo
                </Button>
                
                {/* Sync Button */}
                {isOnline && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={syncToCloud} 
                    disabled={isSyncing || !hasUnsavedChanges}
                    className="flex-1 lg:flex-none gap-1 text-xs"
                  >
                    {isSyncing ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    Sync
                  </Button>
                )}
                
                {/* Save Status Indicator */}
                <div className="flex-1 lg:flex-none flex items-center justify-center gap-2 text-xs text-muted-foreground bg-background/80 backdrop-blur px-3 py-2 rounded-lg">
                  {getSaveStatusIcon()}
                  <span className="hidden sm:inline">{getSaveStatusText()}</span>
                </div>
                
                <div className="flex-1 lg:flex-none flex items-center justify-center gap-2 text-xs text-muted-foreground bg-background/80 backdrop-blur px-3 py-2 rounded-lg whitespace-nowrap">
                  <Calendar className="w-3 h-3" />
                  <span className="hidden sm:inline">Saved:</span>
                  <span className="font-semibold">{new Date(design.lastSaved).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* User Info Badge */}
            <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2 bg-background/60 backdrop-blur px-3 py-1.5 rounded-full">
                {isOnline ? (
                  <Wifi className="w-3 h-3 text-green-500" />
                ) : (
                  <WifiOff className="w-3 h-3 text-orange-500" />
                )}
                <span>Logged in as <strong>{user.email}</strong></span>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-6">
              {[
                { icon: TrendingUp, val: "2.5x", label: "Connections", color: "text-green-600" },
                { icon: Users, val: "50K+", label: "Customers", color: "text-blue-600" },
                { icon: Star, val: "4.9", label: "Rating", color: "text-yellow-600" },
              ].map((stat, i) => (
                <div key={i} className="bg-background/60 backdrop-blur rounded-lg p-2 sm:p-4 text-center border border-border/50 flex flex-col items-center justify-center">
                  <div className={`flex items-center justify-center gap-1 ${stat.color} mb-1`}>
                    <stat.icon className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="text-sm sm:text-lg md:text-2xl font-bold">{stat.val}</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Preview Section */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 order-1 lg:order-none">
          <Card className="bg-card shadow-2xl border-2 border-card-border sticky top-4 z-10">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary" />
                  Live Preview
                </h2>
                <div className="flex w-full sm:w-auto gap-2">
                  <Button variant="outline" size="sm" onClick={() => setIsFlipped(!isFlipped)} className="flex-1 sm:flex-none gap-2 text-xs">
                    <RotateCcw className="w-3 h-3" /> Flip
                  </Button>
                  <Button variant="outline" size="icon" onClick={downloadPreview} disabled={isGenerating} className="shrink-0">
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Download className="w-4 h-4" />}
                  </Button>
                  <Button variant="default" size="sm" onClick={shareDesign} disabled={isGenerating} className="flex-1 sm:flex-none gap-2 bg-primary hover:bg-primary/90 text-xs">
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin"/> : <Mail className="w-3 h-3" />}
                    Email Order
                  </Button>
                </div>
              </div>

              {/* 3D Card */}
              <div className="perspective-1000 w-full max-w-[320px] sm:max-w-sm mx-auto aspect-[1.586/1]">
                <motion.div
                  className="relative w-full h-full preserve-3d cursor-pointer"
                  style={{ transformStyle: "preserve-3d" }}
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.6, type: "spring" }}
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-xl sm:rounded-2xl shadow-xl backface-hidden overflow-hidden border border-black/5"
                    style={{
                      ...getBackgroundStyle(design.frontColor, design.gradient, design.gradientDirection),
                      backfaceVisibility: "hidden",
                    }}
                  >
                    <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between">
                      <div className="flex items-start">
                        {design.logo ? (
                          <div className={`w-12 h-12 sm:w-20 sm:h-20 ${design.cornerStyle === "rounded" ? "rounded-xl sm:rounded-2xl" : "rounded-full"} overflow-hidden bg-white shadow-lg ring-2 sm:ring-4 ring-white/50`}>
                            <img src={design.logo} alt="Logo" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className={`w-12 h-12 sm:w-20 sm:h-20 ${design.cornerStyle === "rounded" ? "rounded-xl sm:rounded-2xl" : "rounded-full"} border-2 border-dashed border-white/50 bg-white/20 flex items-center justify-center`}>
                            <span className="text-[10px] sm:text-xs font-mono text-white">LOGO</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <div className={`text-white text-base sm:text-xl md:text-2xl font-bold mb-0.5 sm:mb-1 truncate ${design.fontStyle === "classic" ? "font-serif" : design.fontStyle === "bold" ? "font-black" : design.fontStyle === "elegant" ? "font-light italic" : "font-sans"}`}>
                            {design.name || "Your Name"}
                          </div>
                          <div className="text-white/90 text-[10px] sm:text-xs md:text-sm truncate">
                            {design.title || "Your Title"}
                          </div>
                        </div>
                        <div className="text-xl sm:text-3xl opacity-60">📡</div>
                      </div>
                    </div>
                    {design.finish === "glossy" && <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent pointer-events-none" />}
                    {design.finish === "metallic" && <div className="absolute inset-0 bg-gradient-to-br from-yellow-200/20 via-transparent to-yellow-200/20 animate-pulse pointer-events-none" />}
                  </div>

                  {/* Back */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-xl sm:rounded-2xl shadow-xl backface-hidden overflow-hidden border border-black/5"
                    style={{
                      ...getBackgroundStyle(design.backColor, design.gradient, design.gradientDirection),
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                    }}
                  >
                    <div className="h-full flex items-center justify-center p-4 sm:p-6">
                      <div className="text-center w-full">
                        <div className="bg-white p-2 sm:p-3 rounded-lg sm:rounded-xl mb-2 sm:mb-3 inline-block shadow-xl">
                          <QRCodeSVG
                            value={`https://synqtech.com/profile/${design.name || user.email?.split('@')[0] || 'user'}`}
                            size={80}
                            level="H"
                            bgColor="#ffffff"
                            fgColor="#000000"
                            className="w-16 h-16 sm:w-24 sm:h-24"
                          />
                        </div>
                        <p className="text-[8px] sm:text-[10px] font-bold tracking-wider text-white opacity-80 truncate">
                          POWERED BY SYNQ TECH
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
              <p className="text-center text-xs text-muted-foreground mt-4">
                💡 Click card to flip
              </p>
            </CardContent>
          </Card>

          {/* Price Display */}
          {selectedQuantity && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-2 border-green-500/20">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">Your Investment</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl sm:text-4xl font-bold text-green-600">${selectedQuantity.price}</span>
                        <span className="text-xs sm:text-base text-muted-foreground">(${selectedQuantity.perCard}/card)</span>
                      </div>
                      {selectedQuantity.discount && (
                        <Badge className="mt-1 sm:mt-2 bg-green-600 text-[10px] sm:text-xs">{selectedQuantity.discount}</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 sm:block text-right w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 mt-2 sm:mt-0">
                      <span className="text-sm font-bold sm:hidden">Quantity:</span>
                      <div>
                        <div className="text-xl sm:text-2xl font-bold mb-0 sm:mb-1">{design.quantity}</div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">Cards</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>

        {/* Design Controls Section */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 order-2 lg:order-none">
          {/* Quick Templates */}
          <Card className="bg-card border-2 border-primary/20 shadow-lg">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  Templates
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowTemplates(!showTemplates)} className="text-xs h-8 px-2">
                  {showTemplates ? "Hide" : "Show All"}
                </Button>
              </div>

              <AnimatePresence>
                {showTemplates && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 overflow-hidden"
                  >
                    {templates.map((template, index) => (
                      <motion.button
                        key={template.name}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => applyTemplate(template)}
                        className="group relative aspect-[1.586/1] rounded-md sm:rounded-lg overflow-hidden border border-border hover:border-primary transition-all"
                        style={getBackgroundStyle(template.backColor, template.gradient, template.gradientDirection)}
                      >
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                          <span className="text-xl sm:text-2xl drop-shadow-md">{template.preview}</span>
                        </div>
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Design Tabs */}
          <Card className="bg-card border-card-border shadow-lg">
            <CardContent className="p-4 sm:p-6">
              <Tabs defaultValue="content" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6 h-auto p-1 bg-muted rounded-lg">
                  <TabsTrigger value="content" className="py-2 text-xs sm:text-sm">Content</TabsTrigger>
                  <TabsTrigger value="design" className="py-2 text-xs sm:text-sm">Design</TabsTrigger>
                  <TabsTrigger value="advanced" className="py-2 text-xs sm:text-sm">Advanced</TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs sm:text-sm">Name <span className="text-red-500">*</span></Label>
                      <Input value={design.name} onChange={(e) => updateDesign({ name: e.target.value })} placeholder="John Doe" className="text-sm" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs sm:text-sm">Title <span className="text-red-500">*</span></Label>
                      <Input value={design.title} onChange={(e) => updateDesign({ title: e.target.value })} placeholder="CEO" className="text-sm" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-xs sm:text-sm">
                      <Upload className="w-3 h-3 sm:w-4 sm:h-4" /> Upload Logo
                    </Label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="w-full text-xs sm:text-sm">
                        {design.logo ? "Change Logo" : "Choose File"}
                      </Button>
                      {design.logo && (
                        <Button onClick={() => updateDesign({ logo: null })} variant="destructive" size="icon" className="shrink-0 self-end sm:self-auto">✕</Button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs sm:text-sm">Notes</Label>
                    <Textarea value={design.designNote} onChange={(e) => updateDesign({ designNote: e.target.value })} placeholder="Instructions..." className="min-h-[80px] text-sm" />
                  </div>
                </TabsContent>

                <TabsContent value="design" className="space-y-6">
                  <div>
                    <Label className="flex items-center gap-2 mb-3 text-xs sm:text-sm"><Palette className="w-3 h-3 sm:w-4 sm:h-4" /> Card Colors</Label>
                    <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-4">
                      {colorOptions.map((color) => (
                        <button
                          key={color.value}
                          onClick={() => handleColorSelect(color.value)}
                          className={`aspect-square rounded-lg sm:rounded-xl transition-all relative border ${design.backColor === color.value ? "ring-2 ring-offset-2 ring-primary" : ""}`}
                          style={getBackgroundStyle(color.value, design.gradient, design.gradientDirection)}
                        />
                      ))}
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="flex items-center gap-3 p-2 sm:p-3 border rounded-lg cursor-pointer hover:bg-accent transition-all">
                        <input type="checkbox" checked={design.gradient} onChange={(e) => updateDesign({ gradient: e.target.checked })} className="w-4 h-4 sm:w-5 sm:h-5 rounded" />
                        <span className="text-xs sm:text-sm">Enable Gradient</span>
                      </label>
                      <label className="flex items-center gap-3 p-2 sm:p-3 border rounded-lg cursor-pointer hover:bg-accent transition-all">
                        <input type="checkbox" checked={design.matchColors} onChange={(e) => updateDesign({ matchColors: e.target.checked, ...(e.target.checked ? { frontColor: design.backColor } : {}) })} className="w-4 h-4 sm:w-5 sm:h-5 rounded" />
                        <span className="text-xs sm:text-sm">Match Front & Back</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <Label className="mb-3 block text-xs sm:text-sm">Font Style</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {fontStyles.map((font) => (
                        <button
                          key={font.value}
                          onClick={() => updateDesign({ fontStyle: font.value })}
                          className={`p-3 sm:p-4 border rounded-lg text-center transition-all ${design.fontStyle === font.value ? "border-primary bg-primary/10" : "border-border"}`}
                        >
                          <div className="text-xl sm:text-3xl mb-1">{font.preview}</div>
                          <div className="text-[10px] sm:text-sm font-medium">{font.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className="space-y-6">
                  {design.gradient && (
                    <div className="space-y-2">
                      <Label className="text-xs sm:text-sm">Gradient Direction</Label>
                      <Select value={design.gradientDirection} onValueChange={(val) => updateDesign({ gradientDirection: val })}>
                        <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0deg">↑ Top to Bottom</SelectItem>
                          <SelectItem value="90deg">→ Left to Right</SelectItem>
                          <SelectItem value="135deg">↗ Diagonal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label className="text-xs sm:text-sm">Corner Style</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {["rounded", "circle"].map((style) => (
                        <button
                          key={style}
                          onClick={() => updateDesign({ cornerStyle: style })}
                          className={`p-3 border rounded-lg text-center text-xs sm:text-sm capitalize ${design.cornerStyle === style ? "border-primary bg-primary/10" : "border-border"}`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs sm:text-sm">Finish</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {finishes.map((f) => (
                        <button
                          key={f.value}
                          onClick={() => updateDesign({ finish: f.value })}
                          className={`p-2 border rounded-lg text-center text-[10px] sm:text-sm ${design.finish === f.value ? "border-primary bg-primary/10" : "border-border"}`}
                        >
                          <div className="text-lg sm:text-2xl mb-1">{f.icon}</div>
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Auto-save Toggle */}
                  <div className="pt-4 border-t">
                    <label className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-accent transition-all">
                      <div className="flex items-center gap-3">
                        <Cloud className="w-4 h-4 text-primary" />
                        <div>
                          <span className="text-xs sm:text-sm font-medium">Auto-save to cloud</span>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">Automatically sync changes</p>
                        </div>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={autoSaveEnabled} 
                        onChange={toggleAutoSave} 
                        className="w-4 h-4 sm:w-5 sm:h-5 rounded" 
                      />
                    </label>
                  </div>
                  
                  {/* Reset Design */}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={resetDesign}
                    className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 text-xs"
                  >
                    <RotateCcw className="w-3 h-3 mr-2" />
                    Reset to Default
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Quantity */}
          <Card className="bg-card border-card-border shadow-lg">
            <CardContent className="p-4 sm:p-6">
              <h3 className="text-sm sm:text-lg font-semibold mb-4 flex items-center gap-2">
                <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" /> Select Quantity
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {quantities.map((q) => (
                  <button
                    key={q.value}
                    onClick={() => updateDesign({ quantity: q.value })}
                    className={`relative p-4 border rounded-xl text-center transition-all flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 ${design.quantity === q.value ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border"}`}
                  >
                    {q.badge && (
                      <span className={`absolute -top-2 -right-2 text-[9px] sm:text-[10px] text-white px-2 py-0.5 rounded-full ${q.badge === "POPULAR" ? "bg-blue-600" : q.badge === "BEST VALUE" ? "bg-green-600" : "bg-gray-600"}`}>
                        {q.badge}
                      </span>
                    )}
                    <div className="text-left sm:text-center">
                      <div className="text-lg sm:text-2xl font-bold">{q.value} <span className="text-xs font-normal text-muted-foreground">Cards</span></div>
                    </div>
                    <div className="text-right sm:text-center">
                      <div className="text-sm sm:text-base font-bold">${q.price}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">${q.perCard}/card</div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <Button 
              variant="outline" 
              size="lg" 
              onClick={saveDesign} 
              disabled={isSaving}
              className="h-12 sm:h-14 text-sm sm:text-base gap-2 w-full"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
              ) : (
                <Save className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
              {isSaving ? "Saving..." : "Save to Cloud"}
              {hasUnsavedChanges && !isSaving && (
                <span className="w-2 h-2 bg-yellow-500 rounded-full ml-1"></span>
              )}
            </Button>
            <Button size="lg" onClick={shareDesign} disabled={isGenerating} className="h-12 sm:h-14 text-sm sm:text-base gap-2 bg-gradient-to-r from-green-600 to-emerald-600 w-full">
              {isGenerating ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Mail className="w-4 h-4 sm:w-5 sm:h-5" />}
              Email Order
            </Button>
          </div>
          
          {/* Unsaved Changes Warning */}
          <AnimatePresence>
            {hasUnsavedChanges && !autoSaveEnabled && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-xs sm:text-sm"
              >
                <CloudOff className="w-4 h-4 shrink-0" />
                <span>You have unsaved changes. Click "Save to Cloud" to sync across devices.</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* FAQ Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="bg-card border-card-border shadow-lg mt-8">
          <CardContent className="p-4 sm:p-8">
            <h2 className="text-lg sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 sm:w-6 sm:h-6 text-primary" /> FAQ
            </h2>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="desc">
                <AccordionTrigger className="text-sm sm:text-lg font-semibold">📋 Product Description</AccordionTrigger>
                <AccordionContent className="text-xs sm:text-base text-muted-foreground leading-relaxed">
                  Premium NFC business cards. Tap to share contact info instantly. Works with iPhone & Android. No app needed.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="process">
                <AccordionTrigger className="text-sm sm:text-lg font-semibold">📦 Order Process</AccordionTrigger>
                <AccordionContent className="text-xs sm:text-base text-muted-foreground leading-relaxed">
                  1. Design Card → 2. Submit Order → 3. Proof Approval → 4. Production (5-7 days) → 5. Delivery.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="saving">
                <AccordionTrigger className="text-sm sm:text-lg font-semibold">☁️ How is my design saved?</AccordionTrigger>
                <AccordionContent className="text-xs sm:text-base text-muted-foreground leading-relaxed">
                  Your design is automatically synced to the cloud and saved to your account. This means you can access your design from any device - just log in with the same account! Changes are also cached locally for offline access.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="offline">
                <AccordionTrigger className="text-sm sm:text-lg font-semibold">📴 What happens when I'm offline?</AccordionTrigger>
                <AccordionContent className="text-xs sm:text-base text-muted-foreground leading-relaxed">
                  When you're offline, your changes are saved locally on your device. Once you're back online, your design will automatically sync to the cloud. You'll see an indicator showing your connection status.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </motion.div>

      {/* Hidden Export View */}
      <div ref={exportRef} className="absolute top-0 -left-[9999px] flex gap-8 p-8 bg-white" style={{ width: '1200px' }}>
        <div className="w-[500px] aspect-[1.586/1] relative" style={getBackgroundStyle(design.frontColor, design.gradient, design.gradientDirection)}>
          <div className="absolute inset-0 p-8 flex flex-col justify-between">
            {design.logo && (
              <div className="w-28 h-28 bg-white flex items-center justify-center overflow-hidden rounded-2xl">
                <img src={design.logo} alt="Logo" className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <div className={`text-black text-3xl font-bold mb-2 ${design.fontStyle === "classic" ? "font-serif" : design.fontStyle === "bold" ? "font-black" : "font-sans"}`}>{design.name}</div>
              <div className="text-black/80 text-xl">{design.title}</div>
            </div>
          </div>
        </div>
        <div className="w-[500px] aspect-[1.586/1] relative flex items-center justify-center" style={getBackgroundStyle(design.backColor, design.gradient, design.gradientDirection)}>
          <div className="text-center">
            <div className="bg-white p-4 rounded-xl mb-4 inline-block"><QRCodeSVG value={`https://synqtech.com/profile/${design.name}`} size={150} /></div>
            <p className="text-sm font-bold uppercase" style={{ color: design.backColor === "#000000" ? "#ffffff" : "#000000" }}>POWERED BY SYNQ TECH</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SynqCardDesigner;