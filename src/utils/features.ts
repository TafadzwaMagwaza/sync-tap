export const FEATURES = {
  Starter: {
    profiles: 1,
    analytics: false,
    customBranding: false,
    prioritySupport: false,
    crmIntegration: false,
  },
  Pro: {
    profiles: Infinity,
    analytics: true,
    customBranding: true,
    prioritySupport: true,
    crmIntegration: true,
  },
  Business: {
    profiles: Infinity,
    analytics: true,
    customBranding: true,
    prioritySupport: true,
    crmIntegration: true,
    teamManagement: true,
    apiAccess: true,
  }
} as const;

type PlanName = keyof typeof FEATURES;

// Only include boolean features for the hasFeature function
type BooleanFeature = Exclude<keyof typeof FEATURES[PlanName], 'profiles'>;

export function hasFeature(planName: string, feature: string): boolean {
  if (!(planName in FEATURES)) {
    return false;
  }
  
  const plan = FEATURES[planName as PlanName];
  
  if (!(feature in plan)) {
    return false;
  }
  
  const value = (plan as any)[feature];
  
  // For profiles, treat any positive number as "true"
  if (feature === 'profiles') {
    return typeof value === 'number' && value > 0;
  }
  
  // For all other features, return the boolean value
  return !!value;
}

// Separate function to get profile limit
export function getProfileLimit(planName: string): number {
  if (!(planName in FEATURES)) {
    return 0;
  }
  
  const plan = FEATURES[planName as PlanName];
  return (plan as any).profiles || 0;
}

// Strict version for TypeScript users
export function hasFeatureStrict(planName: PlanName, feature: BooleanFeature): boolean {
  const plan = FEATURES[planName];
  return !!plan[feature];
}