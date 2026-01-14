import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <Card className="bg-gradient-card border-card-border shadow-float">
          <CardHeader>
            <div className="flex items-center gap-4 mb-4">
              <Button variant="ghost" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>
            <CardTitle>Privacy Policy</CardTitle>
            <CardDescription>
              Last updated: {new Date().toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <section>
              <h3 className="text-lg font-semibold mb-2">1. Information We Collect</h3>
              <p className="text-muted-foreground">
                Synq Tech collects information that you provide directly to us, including:
                profile information, contact details, and social links when you create
                your digital business card.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">2. How We Use Your Information</h3>
              <p className="text-muted-foreground">
                We use the information we collect to provide and maintain our services,
                communicate with you, and improve your experience on Synq Tech.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">3. Information Sharing</h3>
              <p className="text-muted-foreground">
                We do not sell your personal information. We may share information
                with service providers who assist us in operating our platform, or
                when required by law.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">4. Cookies</h3>
              <p className="text-muted-foreground">
                We use cookies and similar technologies to enhance your experience.
                You can manage your cookie preferences through our Cookie Settings.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">5. Your Rights</h3>
              <p className="text-muted-foreground">
                You have the right to access, correct, or delete your personal information.
                Contact us at privacy@synqtech.com for assistance.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">6. Contact Us</h3>
              <p className="text-muted-foreground">
                If you have any questions about this Privacy Policy, please contact us at:
                <br />
                Email: privacy@synqtech.com
              </p>
            </section>

            <div className="text-sm text-muted-foreground">
              <p>
                This policy may be updated from time to time. We will notify you of any
                material changes by posting the new policy on this page.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PrivacyPolicy;