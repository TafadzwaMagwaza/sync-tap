import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Palette, 
  Sun, 
  Moon, 
  Type, 
  Sparkles,
  Zap,
  Waves,
  Flame,
  Leaf,
  Crown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/contexts/ThemeContext";
import type { Theme, ThemeMode, ColorScheme, FontFamily } from "@/contexts/ThemeContext"; // Import the types



interface ThemeCustomizerProps {
  onThemeChange?: (theme: any) => void;
}

const ThemeCustomizer = ({ onThemeChange }: ThemeCustomizerProps) => {
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  const colorSchemes = [
    {
      id: 'synq-default' as ColorScheme,
      name: 'Synq Tech',
      icon: Zap,
      description: 'Teal & Emerald',
      colors: {
        primary: '180 80% 50%',
        secondary: '160 70% 45%',
        accent: '140 80% 55%'
      },
      gradient: 'linear-gradient(135deg, hsl(180 80% 50%), hsl(160 70% 45%), hsl(140 80% 55%))'
    },
    {
      id: 'ocean-wave' as ColorScheme,
      name: 'Ocean Wave',
      icon: Waves,
      description: 'Blue & Cyan',
      colors: {
        primary: '200 90% 55%',
        secondary: '190 85% 50%',
        accent: '210 80% 60%'
      },
      gradient: 'linear-gradient(135deg, hsl(200 90% 55%), hsl(190 85% 50%), hsl(210 80% 60%))'
    },
    {
      id: 'sunset-fire' as ColorScheme,
      name: 'Sunset Fire',
      icon: Flame,
      description: 'Orange & Red',
      colors: {
        primary: '15 90% 60%',
        secondary: '30 85% 55%',
        accent: '0 80% 65%'
      },
      gradient: 'linear-gradient(135deg, hsl(15 90% 60%), hsl(30 85% 55%), hsl(0 80% 65%))'
    },
    {
      id: 'forest-green' as ColorScheme,
      name: 'Forest Green',
      icon: Leaf,
      description: 'Green & Nature',
      colors: {
        primary: '120 70% 45%',
        secondary: '100 60% 40%',
        accent: '140 75% 50%'
      },
      gradient: 'linear-gradient(135deg, hsl(120 70% 45%), hsl(100 60% 40%), hsl(140 75% 50%))'
    },
    {
      id: 'royal-purple' as ColorScheme,
      name: 'Royal Purple',
      icon: Crown,
      description: 'Purple & Violet',
      colors: {
        primary: '270 80% 60%',
        secondary: '260 70% 55%',
        accent: '280 85% 65%'
      },
      gradient: 'linear-gradient(135deg, hsl(270 80% 60%), hsl(260 70% 55%), hsl(280 85% 65%))'
    }
  ];

  const fontOptions = [
    { id: 'inter' as FontFamily, name: 'Inter', description: 'Modern & Clean' },
    { id: 'poppins' as FontFamily, name: 'Poppins', description: 'Friendly & Round' },
    { id: 'roboto' as FontFamily, name: 'Roboto', description: 'Professional' },
    { id: 'playfair' as FontFamily, name: 'Playfair Display', description: 'Elegant & Serif' }
  ];

  const loadGoogleFont = (fontName: string) => {
    if (fontName === 'inter') return;
    
    const fontId = fontName.toLowerCase().replace(' ', '-');
    if (document.querySelector(`link[href*="${fontId}"]`)) return;
    
    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(' ', '+')}:wght@300;400;500;600;700&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  };

  const handleColorSchemeChange = (schemeId: string) => {
    // Use type assertion to ensure TypeScript knows this is a valid ColorScheme
    const newTheme: Theme = {
      ...theme,
      colorScheme: schemeId as ColorScheme
    };
    setTheme(newTheme);
    
    toast({
      title: "Theme updated!",
      description: `Applied ${colorSchemes.find(s => s.id === schemeId)?.name} color scheme.`
    });
  };

  const handleModeToggle = (isDark: boolean) => {
    const newTheme: Theme = {
      ...theme,
      mode: isDark ? 'dark' : 'light'
    };
    setTheme(newTheme);
    
    toast({
      title: `${isDark ? 'Dark' : 'Light'} mode enabled!`,
      description: "Your theme preference has been saved."
    });
  };

  const handleFontChange = (fontId: string) => {
    const font = fontOptions.find(f => f.id === fontId);
    if (font && font.name !== 'Inter') {
      loadGoogleFont(font.name);
    }
    
    const newTheme: Theme = {
      ...theme,
      fontFamily: fontId as FontFamily
    };
    setTheme(newTheme);
    
    toast({
      title: "Font updated!",
      description: `Applied ${font?.name} font family.`
    });
  };

  const resetToDefault = () => {
    const defaultTheme: Theme = {
      mode: 'dark',
      colorScheme: 'synq-default',
      fontFamily: 'inter',
      animationLevel: 'medium'
    };
    
    setTheme(defaultTheme);
    
    toast({
      title: "Theme reset!",
      description: "Restored default Synq Tech theme."
    });
  };

  return (
    <Card className="bg-gradient-card border-card-border shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          Theme Customization
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            <Sparkles className="w-3 h-3 mr-1" />
            Pro
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Dark/Light Mode Toggle */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Appearance Mode</h4>
            <p className="text-sm text-muted-foreground">
              Switch between dark and light themes
            </p>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">Light</span>
            </div>
            <Switch
              checked={theme.mode === 'dark'}
              onCheckedChange={handleModeToggle}
            />
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-blue-400" />
              <span className="text-sm">Dark</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Color Schemes */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Color Schemes</h4>
            <p className="text-sm text-muted-foreground">
              Choose from premium color palettes
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {colorSchemes.map((scheme) => (
              <Button
                key={scheme.id}
                variant={theme.colorScheme === scheme.id ? "default" : "outline"}
                onClick={() => handleColorSchemeChange(scheme.id)}
                className={`h-auto p-4 justify-start ${
                  theme.colorScheme === scheme.id 
                    ? "bg-gradient-hero text-primary-foreground" 
                    : "bg-gradient-card border-card-border hover:bg-gradient-glass"
                }`}
              >
                <div className="flex items-center gap-3 w-full">
                  <scheme.icon className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">{scheme.name}</div>
                    <div className="text-xs opacity-70">{scheme.description}</div>
                  </div>
                  <div 
                    className="w-8 h-8 rounded-full ml-auto"
                    style={{ background: scheme.gradient }}
                  />
                </div>
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Font Selection */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium flex items-center gap-2">
              <Type className="w-4 h-4" />
              Typography
            </h4>
            <p className="text-sm text-muted-foreground">
              Select your preferred font family
            </p>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            {fontOptions.map((font) => (
              <Button
                key={font.id}
                variant={theme.fontFamily === font.id ? "default" : "outline"}
                onClick={() => handleFontChange(font.id)}
                className={`justify-start ${
                  theme.fontFamily === font.id 
                    ? "bg-gradient-hero text-primary-foreground" 
                    : "bg-gradient-card border-card-border hover:bg-gradient-glass"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="text-left">
                    <div className="font-medium">{font.name}</div>
                    <div className="text-xs opacity-70">{font.description}</div>
                  </div>
                  {theme.fontFamily === font.id && (
                    <Badge variant="secondary" className="bg-white/20 text-white">
                      Active
                    </Badge>
                  )}
                </div>
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Theme Preview */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Preview</h4>
            <p className="text-sm text-muted-foreground">
              See how your theme looks
            </p>
          </div>
          
          <div className="bg-gradient-card border border-card-border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-hero rounded-full flex items-center justify-center">
                <span className="text-lg font-bold text-primary-foreground">ST</span>
              </div>
              <div>
                <h5 className="font-semibold">Synq Tech</h5>
                <p className="text-sm text-muted-foreground">Digital Business Cards</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button size="sm" className="bg-gradient-hero text-primary-foreground">
                Primary Button
              </Button>
              <Button size="sm" variant="outline" className="border-card-border">
                Secondary
              </Button>
            </div>
            
            <div className="text-xs text-muted-foreground">
              This is how text appears with your selected theme
            </div>
          </div>
        </div>

        <Separator />

        {/* Reset Button */}
        <Button 
          variant="outline" 
          onClick={resetToDefault}
          className="w-full bg-gradient-card border-card-border hover:bg-gradient-glass"
        >
          Reset to Default Theme
        </Button>
      </CardContent>
    </Card>
  );
};

export default ThemeCustomizer;