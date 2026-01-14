// src/types/subscription.ts
export type PlanName = 'free' | 'pro' | 'business';

export interface Subscription {
  plan_name: PlanName;                 // e.g., 'pro'
  end_date: string | Date | null;      // ISO string or Date or null
  // optional extras
  start_date?: string | Date | null;
  status?: 'active' | 'trialing' | 'canceled' | 'expired';
  seats?: number;
}