// netlify/functions/paystack-webhook.ts
import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://pxbbvvynokboloscntxh.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4YmJ2dnlub2tib2xvc2NudHhoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODE5NTYxNSwiZXhwIjoyMDczNzcxNjE1fQ.3Nrh-fWuyuItilnuHzJ4pI7yRSZQ5I_jdrEQj3R2_uE'
);

// Your Paystack Secret Key
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_d17d39322747ddaa97d50b52425a42682bd6f3d8';

export const handler: Handler = async (event: { httpMethod: string; body: any; headers: { [x: string]: any; }; }) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Verify webhook signature
    const hash = crypto
      .createHmac('sha512', PAYSTACK_SECRET_KEY)
      .update(event.body || '')
      .digest('hex');

    const paystackSignature = event.headers['x-paystack-signature'];

    if (hash !== paystackSignature) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: 'Invalid signature' })
      };
    }

    const webhookData = JSON.parse(event.body || '{}');
    const eventType = webhookData.event;

    console.log('Webhook received:', eventType);

    switch (eventType) {
      case 'charge.success':
        await handleChargeSuccess(webhookData.data);
        break;

      case 'subscription.create':
        await handleSubscriptionCreate(webhookData.data);
        break;

      case 'subscription.disable':
        await handleSubscriptionDisable(webhookData.data);
        break;

      case 'subscription.not_renew':
        await handleSubscriptionNotRenew(webhookData.data);
        break;

      default:
        console.log('Unhandled event type:', eventType);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ received: true })
    };

  } catch (error) {
    console.error('Webhook error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Webhook processing failed' })
    };
  }
};

async function handleChargeSuccess(data: any) {
  const { reference, customer, amount, currency, metadata } = data;

  // Save payment record
  await supabase.from('payments').insert({
    reference: reference,
    email: customer.email,
    amount: amount / 100,
    currency: currency,
    status: 'success',
    plan_name: metadata?.plan_name || 'Unknown',
    payment_date: new Date().toISOString(),
    paystack_customer_code: customer.customer_code,
    metadata: metadata
  });

  console.log('Payment recorded:', reference);
}

async function handleSubscriptionCreate(data: any) {
  const { customer, plan, subscription_code, next_payment_date } = data;

  await supabase.from('subscriptions').upsert({
    email: customer.email,
    plan_name: plan.name,
    status: 'active',
    subscription_code: subscription_code,
    start_date: new Date().toISOString(),
    end_date: next_payment_date,
    auto_renew: true
  }, {
    onConflict: 'email'
  });

  // Update user profile
  await supabase.from('users').upsert({
    email: customer.email,
    subscription_status: 'active',
    subscription_plan: plan.name,
    updated_at: new Date().toISOString()
  }, {
    onConflict: 'email'
  });

  console.log('Subscription created:', subscription_code);
}

async function handleSubscriptionDisable(data: any) {
  const { customer, subscription_code } = data;

  await supabase
    .from('subscriptions')
    .update({
      status: 'cancelled',
      auto_renew: false,
      cancelled_at: new Date().toISOString()
    })
    .eq('subscription_code', subscription_code);

  // Update user profile
  await supabase
    .from('users')
    .update({
      subscription_status: 'cancelled',
      updated_at: new Date().toISOString()
    })
    .eq('email', customer.email);

  console.log('Subscription disabled:', subscription_code);
}

async function handleSubscriptionNotRenew(data: any) {
  const { customer, subscription_code } = data;

  await supabase
    .from('subscriptions')
    .update({
      auto_renew: false,
      updated_at: new Date().toISOString()
    })
    .eq('subscription_code', subscription_code);

  console.log('Subscription set to not renew:', subscription_code);
}