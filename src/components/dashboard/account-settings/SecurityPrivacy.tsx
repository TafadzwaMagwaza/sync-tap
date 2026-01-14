// src/components/dashboard/account-settings/SecurityPrivacy.tsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Shield, Key, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface SecurityPrivacyProps {
  user: any;
  profile: any;
}

interface Settings {
  notifications: {
    email: boolean;
    push: boolean;
    analytics: boolean;
  };
  privacy: {
    profileVisible: boolean;
    showAnalytics: boolean;
    allowDownloads: boolean;
  };
}

const DEFAULT_SETTINGS: Settings = {
  notifications: { email: true, push: false, analytics: true },
  privacy: { profileVisible: true, showAnalytics: false, allowDownloads: true }
};

const SETTINGS_STORAGE_KEY = 'synq-user-settings';

const SecurityPrivacy = ({ user, profile }: SecurityPrivacyProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [passwordStrength, setPasswordStrength] = useState({ score: 0, message: '' });

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }, []);

  // Password strength checker
  useEffect(() => {
    if (!passwordForm.newPassword) {
      setPasswordStrength({ score: 0, message: '' });
      return;
    }

    let score = 0;
    if (passwordForm.newPassword.length >= 8) score++;
    if (passwordForm.newPassword.length >= 12) score++;
    if (/[a-z]/.test(passwordForm.newPassword) && /[A-Z]/.test(passwordForm.newPassword)) score++;
    if (/\d/.test(passwordForm.newPassword)) score++;
    if (/[^a-zA-Z0-9]/.test(passwordForm.newPassword)) score++;

    const message = score < 2 ? 'Weak' : score < 4 ? 'Medium' : 'Strong';
    setPasswordStrength({ score, message });
  }, [passwordForm.newPassword]);

  const handlePrivacyChange = async (key: string, value: boolean) => {
    const newSettings = {
      ...settings,
      privacy: { ...settings.privacy, [key]: value }
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleNotificationChange = async (key: string, value: boolean) => {
    const newSettings = {
      ...settings,
      notifications: { ...settings.notifications, [key]: value }
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const saveSettings = async (newSettings: Settings) => {
    setSavingSettings(true);
    try {
      // Save to localStorage (no database column needed)
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));

      toast({
        title: "Settings saved",
        description: "Your preferences have been updated.",
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Error saving settings",
        description: "Please try again.",
        variant: "destructive"
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const validatePassword = () => {
    if (!passwordForm.currentPassword) {
      toast({ 
        title: "Current password required", 
        description: "Please enter your current password.",
        variant: "destructive" 
      });
      return false;
    }
    if (passwordForm.newPassword.length < 8) {
      toast({ 
        title: "Password too short", 
        description: "Password must be at least 8 characters long.",
        variant: "destructive" 
      });
      return false;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ 
        title: "Passwords don't match", 
        description: "Please make sure your passwords match.",
        variant: "destructive" 
      });
      return false;
    }
    if (passwordStrength.score < 2) {
      toast({ 
        title: "Password too weak", 
        description: "Please choose a stronger password.",
        variant: "destructive" 
      });
      return false;
    }
    return true;
  };

  const handlePasswordUpdate = async () => {
    if (!validatePassword()) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordForm.newPassword
      });

      if (error) throw error;

      toast({
        title: "Password updated successfully!",
        description: "Your password has been changed."
      });
      
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordFields(false);
    } catch (error: any) {
      toast({
        title: "Error updating password",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength.score < 2) return 'bg-red-500';
    if (passwordStrength.score < 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <Card className="bg-gradient-card border-card-border shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-secondary" />
          Security & Privacy
        </CardTitle>
        <CardDescription>
          Manage your password and privacy settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Change Password Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Change Password</h4>
              <p className="text-sm text-muted-foreground">Update your account password</p>
            </div>
            <Button variant="outline" onClick={() => setShowPasswordFields(!showPasswordFields)}>
              <Key className="w-4 h-4 mr-2" />
              {showPasswordFields ? 'Cancel' : 'Change Password'}
            </Button>
          </div>
          
          {showPasswordFields && (
            <div className="grid grid-cols-1 gap-4 p-4 bg-muted/20 rounded-lg border">
              {/* Current Password */}
              <div className="space-y-2">
                <Label>Current Password</Label>
                <div className="relative">
                  <Input
                    type={passwordVisible.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                    className="pr-10"
                    placeholder="Enter current password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setPasswordVisible(prev => ({ ...prev, current: !prev.current }))}
                  >
                    {passwordVisible.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              
              {/* New Password */}
              <div className="space-y-2">
                <Label>New Password</Label>
                <div className="relative">
                  <Input
                    type={passwordVisible.new ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="pr-10"
                    placeholder="Enter new password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setPasswordVisible(prev => ({ ...prev, new: !prev.new }))}
                  >
                    {passwordVisible.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                {passwordForm.newPassword && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all ${getPasswordStrengthColor()}`}
                          style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">{passwordStrength.message}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Use 8+ characters with mix of letters, numbers & symbols
                    </p>
                  </div>
                )}
              </div>
              
              {/* Confirm Password */}
              <div className="space-y-2">
                <Label>Confirm New Password</Label>
                <div className="relative">
                  <Input
                    type={passwordVisible.confirm ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="pr-10"
                    placeholder="Confirm new password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setPasswordVisible(prev => ({ ...prev, confirm: !prev.confirm }))}
                  >
                    {passwordVisible.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                {passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                  <p className="text-xs text-destructive">Passwords don't match</p>
                )}
              </div>
              
              <Button 
                onClick={handlePasswordUpdate}
                className="w-full"
                disabled={!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword || loading}
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Updating...</>
                ) : (
                  <><Key className="w-4 h-4 mr-2" /> Update Password</>
                )}
              </Button>
            </div>
          )}
        </div>
        
        <Separator />
        
        {/* Privacy Settings */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Privacy Settings</h4>
            <p className="text-sm text-muted-foreground">Control who can see your information</p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">Public Profile</Label>
                <p className="text-sm text-muted-foreground">Make your profile visible to others</p>
              </div>
              <Switch
                checked={settings.privacy.profileVisible}
                onCheckedChange={(value) => handlePrivacyChange('profileVisible', value)}
                disabled={savingSettings}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">Show Analytics</Label>
                <p className="text-sm text-muted-foreground">Display view counts on your profile</p>
              </div>
              <Switch
                checked={settings.privacy.showAnalytics}
                onCheckedChange={(value) => handlePrivacyChange('showAnalytics', value)}
                disabled={savingSettings}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">Allow Downloads</Label>
                <p className="text-sm text-muted-foreground">Let others download your contact info</p>
              </div>
              <Switch
                checked={settings.privacy.allowDownloads}
                onCheckedChange={(value) => handlePrivacyChange('allowDownloads', value)}
                disabled={savingSettings}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Notification Settings */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Notification Preferences</h4>
            <p className="text-sm text-muted-foreground">Manage how you receive updates</p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive updates via email</p>
              </div>
              <Switch
                checked={settings.notifications.email}
                onCheckedChange={(value) => handleNotificationChange('email', value)}
                disabled={savingSettings}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">Get notified instantly on your device</p>
              </div>
              <Switch
                checked={settings.notifications.push}
                onCheckedChange={(value) => handleNotificationChange('push', value)}
                disabled={savingSettings}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">Weekly Analytics</Label>
                <p className="text-sm text-muted-foreground">Weekly summary of your profile performance</p>
              </div>
              <Switch
                checked={settings.notifications.analytics}
                onCheckedChange={(value) => handleNotificationChange('analytics', value)}
                disabled={savingSettings}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SecurityPrivacy;