import { Navigate } from 'react-router-dom';
import { useSubscription } from '@/hooks/useSubscription';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPlan?: 'Starter' | 'Pro' | 'Business';
  requireAnyPlan?: boolean;
}

export function ProtectedRoute({ 
  children, 
  requiredPlan, 
  requireAnyPlan = false 
}: ProtectedRouteProps) {
  const { hasActivePlan, hasAnyPlan, loading, user } = useSubscription();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAnyPlan && !hasAnyPlan()) {
    return <Navigate to="/products" replace />;
  }

  if (requiredPlan && !hasActivePlan(requiredPlan)) {
    return <Navigate to="/products" replace />;
  }

  return <>{children}</>;
}