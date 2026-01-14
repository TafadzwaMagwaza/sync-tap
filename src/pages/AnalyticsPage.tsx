import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSubscription } from '@/hooks/useSubscription';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function AnalyticsPage() {
  const { isPro, isBusiness, loading, subscription } = useSubscription();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isPro() && !isBusiness()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Premium Feature</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Analytics is available for Pro and Business plans.</p>
            <Link to="/products">
              <Button className="w-full">Upgrade Now</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const plan = subscription?.plan_name ?? 'free';
  const expires = subscription?.end_date
    ? new Date(subscription.end_date).toLocaleDateString()
    : '—';

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Analytics Dashboard</h1>
      <p>Your Pro analytics content here...</p>
      <p className="text-sm text-muted-foreground mt-4">
        Plan: {plan} | Expires: {expires}
      </p>
    </div>
  );
}