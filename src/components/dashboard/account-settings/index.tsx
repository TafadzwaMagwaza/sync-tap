// src/components/dashboard/account-settings/index.tsx
import { Suspense, lazy } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import AccountInfo from "./AccountInfo";
import ThemeCustomizer from "../ThemeCustomizer";

// Lazy load heavy components
const QRCodeGenerator = lazy(() => import("./qr-generator"));
const NFCBusinessCard = lazy(() => import("./nfc-card"));
const SecurityPrivacy = lazy(() => import("./SecurityPrivacy"));
const SubscriptionBilling = lazy(() => import("./SubscriptionBilling"));
const DangerZone = lazy(() => import("./DangerZone"));

interface AccountSettingsProps {
  user: any;
  profile: any;
}

const CardSkeleton = () => (
  <div className="rounded-lg border bg-card p-6 space-y-4">
    <Skeleton className="h-6 w-48" />
    <Skeleton className="h-4 w-72" />
    <div className="space-y-3 pt-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  </div>
);

const AccountSettings = ({ user, profile }: AccountSettingsProps) => {
  return (
    <TooltipProvider>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Always visible - Account Info */}
        <AccountInfo user={user} profile={profile} />

        {/* Lazy loaded sections */}
        <Suspense fallback={<CardSkeleton />}>
          <QRCodeGenerator user={user} profile={profile} />
        </Suspense>

        <Suspense fallback={<CardSkeleton />}>
          <NFCBusinessCard user={user} profile={profile} />
        </Suspense>

        <Suspense fallback={<CardSkeleton />}>
          <SecurityPrivacy user={user} profile={profile} />
        </Suspense>

        {/* Theme Customizer - already separate */}
        <ThemeCustomizer />

        <Suspense fallback={<CardSkeleton />}>
          <SubscriptionBilling user={user} profile={profile} />
        </Suspense>

        <Suspense fallback={<CardSkeleton />}>
          <DangerZone />
        </Suspense>
      </div>
    </TooltipProvider>
  );
};

export default AccountSettings;