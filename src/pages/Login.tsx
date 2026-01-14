import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Mail, Chrome, Facebook, Linkedin } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleResendConfirmation = async () => {
    setResendingEmail(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      });

      if (error) throw error;

      toast({
        title: "Confirmation email sent!",
        description: "Please check your inbox for the verification link.",
      });
    } catch (error: any) {
      toast({
        title: "Failed to send email",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setResendingEmail(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        console.error('Login error details:', error);
        throw error;
      }

      console.log('Login successful:', data);
      
      toast({
        title: "Welcome back!",
        description: "You've been logged in successfully.",
      });
      
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Full login error:', error);
      
      let errorMessage = error.message;
      let showResendButton = false;
      
      // Handle specific error cases
      if (error.message?.includes('Invalid login credentials')) {
        errorMessage = "Invalid email or password. Please try again.";
      } else if (error.message?.includes('Email not confirmed')) {
        errorMessage = "Please verify your email address before logging in.";
        showResendButton = true;
      } else if (error.status === 400) {
        errorMessage = "Invalid request. Please check your email and password.";
      }

      toast({
        title: "Login failed",
        description: (
          <div>
            <p>{errorMessage}</p>
            {showResendButton && (
              <Button
                variant="link"
                className="p-0 h-auto text-primary font-normal"
                onClick={handleResendConfirmation}
                disabled={resendingEmail}
              >
                {resendingEmail ? 'Sending...' : 'Resend confirmation email'}
              </Button>
            )}
          </div>
        ),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'linkedin') => {
    setSocialLoading(provider);
    
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        }
      });

      if (error) throw error;

    } catch (error: any) {
      console.error(`${provider} login error:`, error);
      toast({
        title: `${provider.charAt(0).toUpperCase() + provider.slice(1)} login failed`,
        description: error.message || "Could not login with social provider.",
        variant: "destructive",
      });
    } finally {
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4 pt-14">
      <div className="w-full max-w-md mt-8">
        <Card className="backdrop-blur-sm bg-card/80 border-primary/20 shadow-2xl">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Welcome Back
            </CardTitle>
            <CardDescription>
              Sign in to your Synq Tech account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Social Login Buttons */}
            <div className="space-y-3 mb-6">
              <Button
                type="button"
                variant="outline"
                className="w-full border-border hover:bg-muted/50"
                onClick={() => handleSocialLogin('google')}
                disabled={!!socialLoading || isLoading}
              >
                {socialLoading === 'google' ? (
                  <div className="animate-spin mr-2">
                    <Chrome className="w-4 h-4" />
                  </div>
                ) : (
                  <Chrome className="w-4 h-4 mr-2 text-[#DB4437]" />
                )}
                Continue with Google
              </Button>

              {/* <Button
                type="button"
                variant="outline"
                className="w-full border-border hover:bg-muted/50"
                onClick={() => handleSocialLogin('facebook')}
                disabled={!!socialLoading || isLoading}
              >
                {socialLoading === 'facebook' ? (
                  <div className="animate-spin mr-2">
                    <Facebook className="w-4 h-4" />
                  </div>
                ) : (
                  <Facebook className="w-4 h-4 mr-2 text-[#1877F2]" />
                )}
                Continue with Facebook
              </Button> */}

              {/* <Button
                type="button"
                variant="outline"
                className="w-full border-border hover:bg-muted/50"
                onClick={() => handleSocialLogin('linkedin')}
                disabled={!!socialLoading || isLoading}
              >
                {socialLoading === 'linkedin' ? (
                  <div className="animate-spin mr-2">
                    <Linkedin className="w-4 h-4" />
                  </div>
                ) : (
                  <Linkedin className="w-4 h-4 mr-2 text-[#0A66C2]" />
                )}
                Continue with LinkedIn
              </Button> */}
            </div>

            <Separator className="my-6" />

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-background/50 pl-10"
                    disabled={isLoading || !!socialLoading}
                  />
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-background/50 pr-10"
                    disabled={isLoading || !!socialLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    disabled={isLoading || !!socialLoading}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                disabled={isLoading || !!socialLoading}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link 
                  to="/get-started" 
                  className="text-primary hover:underline font-medium"
                >
                  Get Started
                </Link>
              </p>
              <p className="text-sm text-muted-foreground">
                <Link 
                  to="/forgot-password" 
                  className="text-primary hover:underline"
                >
                  Forgot your password?
                </Link>
              </p>
              <p className="text-sm text-muted-foreground">
                <Link 
                  to="/" 
                  className="text-primary hover:underline"
                >
                  Back to Home
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;