// src/components/dashboard/account-settings/SubscriptionBilling.tsx
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Crown, Zap, Check } from "lucide-react";

interface SubscriptionBillingProps {
  user: any;
  profile?: any;
}

const SubscriptionBilling = ({ user, profile }: SubscriptionBillingProps) => {
  return (
    <Card className="bg-gradient-card border-card-border shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          Subscription & Billing
        </CardTitle>
        <CardDescription>
          Manage your subscription and payment methods
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-semibold text-lg">Pro Plan</h4>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                <Zap className="w-3 h-3 mr-1" />
                Active
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              All premium features included
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-2xl font-bold">$9.99</p>
            <p className="text-sm text-muted-foreground">/month</p>
          </div>
        </div>
        
        <Separator />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button variant="outline" className="w-full">
            View Billing History
          </Button>
          <Button variant="outline" className="w-full">
            Manage Subscription
          </Button>
        </div>
        
        <div className="bg-muted/30 rounded-lg p-4 space-y-3">
          <h5 className="font-medium flex items-center gap-2">
            <Crown className="w-4 h-4 text-yellow-500" />
            Pro Plan Features
          </h5>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <li className="flex items-center gap-2 text-muted-foreground">
              <Check className="w-4 h-4 text-green-600" />
              Unlimited profile views
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Check className="w-4 h-4 text-green-600" />
              Advanced analytics
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Check className="w-4 h-4 text-green-600" />
              Custom branding
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Check className="w-4 h-4 text-green-600" />
              Branded QR Codes
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Check className="w-4 h-4 text-green-600" />
              Priority support
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Check className="w-4 h-4 text-green-600" />
              Team collaboration
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default SubscriptionBilling;