import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CookiePreferences = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="bg-gradient-card border-card-border shadow-float">
          <CardHeader>
            <div className="flex items-center gap-4 mb-4">
              <Button variant="ghost" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>
            <CardTitle>Cookie Preferences</CardTitle>
            <CardDescription>
              Manage your cookie settings for Synq Tech
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="necessary-cookies">Necessary Cookies</Label>
                  <p className="text-sm text-muted-foreground">
                    Essential for the website to function properly
                  </p>
                </div>
                <Switch id="necessary-cookies" checked disabled />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="analytics-cookies">Analytics Cookies</Label>
                  <p className="text-sm text-muted-foreground">
                    Help us understand how visitors interact with our website
                  </p>
                </div>
                <Switch id="analytics-cookies" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-cookies">Marketing Cookies</Label>
                  <p className="text-sm text-muted-foreground">
                    Used to track visitors across websites for advertising
                  </p>
                </div>
                <Switch id="marketing-cookies" />
              </div>
            </div>

            <div className="flex gap-4">
              <Button className="flex-1" variant="outline">
                Reject All
              </Button>
              <Button className="flex-1">
                Save Preferences
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>
                For more information about how we use cookies, please read our 
                <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/privacy')}>
                  Privacy Policy
                </Button>
                .
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CookiePreferences;