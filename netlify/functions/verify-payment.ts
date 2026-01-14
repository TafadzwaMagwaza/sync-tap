// netlify/functions/verify-payment.ts
import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://pxbbvvynokboloscntxh.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4YmJ2dnlub2tib2xvc2NudHhoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODE5NTYxNSwiZXhwIjoyMDczNzcxNjE1fQ.3Nrh-fWuyuItilnuHzJ4pI7yRSZQ5I_jdrEQj3R2_uE'
);

// Your Paystack Secret Key
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_d17d39322747ddaa97d50b52425a42682bd6f3d8';

interface PaymentVerificationRequest {
  reference: string;
  email: string;
  plan: string;
}

export const handler: Handler = async (event) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const body: PaymentVerificationRequest = JSON.parse(event.body || '{}');
    const { reference, email, plan } = body;

    if (!reference || !email || !plan) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required fields' })
      };
    }

    // Verify payment with Paystack
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const paystackData = await response.json();

    if (!paystackData.status || paystackData.data.status !== 'success') {
      return {
        statusCode: 400,
        body: JSON.stringify({ 
          error: 'Payment verification failed',
          details: paystackData 
        })
      };
    }

    // Payment verified! Now save to database
    const paymentData = paystackData.data;
    
    // 1. Save payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        reference: paymentData.reference,
        email: paymentData.customer.email,
        amount: paymentData.amount / 100, // Convert from kobo to currency
        currency: paymentData.currency,
        status: paymentData.status,
        plan_name: plan,
        payment_date: new Date().toISOString(),
        paystack_customer_code: paymentData.customer.customer_code,
        metadata: paymentData.metadata
      })
      .select()
      .single();

    if (paymentError) {
      console.error('Error saving payment:', paymentError);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to save payment' })
      };
    }

    // 2. Create or update subscription
    const subscriptionEndDate = new Date();
    subscriptionEndDate.setMonth(subscriptionEndDate.getMonth() + 1); // 1 month from now

    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .upsert({
        email: email,
        plan_name: plan,
        status: 'active',
        start_date: new Date().toISOString(),
        end_date: subscriptionEndDate.toISOString(),
        payment_reference: reference,
        auto_renew: true
      }, {
        onConflict: 'email'
      })
      .select()
      .single();

    if (subError) {
      console.error('Error creating subscription:', subError);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to create subscription' })
      };
    }

    // 3. Update or create user profile
    const { error: profileError } = await supabase
      .from('users')
      .upsert({
        email: email,
        subscription_status: 'active',
        subscription_plan: plan,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'email'
      });

    if (profileError) {
      console.error('Error updating user profile:', profileError);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Payment verified and subscription activated',
        subscription: subscription,
        payment: payment
      })
    };

  } catch (error) {
    console.error('Verification error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    };
  }
};