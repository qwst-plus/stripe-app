import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types/database';

export async function POST() {
  console.log('[checkout] POST started');
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  console.log('[checkout] user:', user?.id, 'error:', userError?.message);

  if (userError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // profile 読み書きは認証済みユーザーなので anon クライアントで RLS を通す
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single();

  console.log('[checkout] profile:', profileData, 'error:', profileError?.message);

  if (profileError) {
    return NextResponse.json({ error: 'Profile not found', detail: profileError.message }, { status: 500 });
  }

  const profile = profileData as Pick<Profile, 'stripe_customer_id'>;
  let customerId = profile.stripe_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email!,
      metadata: { supabase_user_id: user.id },
    });
    customerId = customer.id;

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ stripe_customer_id: customerId })
      .eq('id', user.id);

    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to save customer' },
        { status: 500 },
      );
    }
  }

  const priceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID!;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  console.log('[checkout] creating session with priceId:', priceId, 'appUrl:', appUrl);
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { user_id: user.id },
    subscription_data: {
      metadata: { user_id: user.id },
      trial_period_days: 14,
    },
    success_url: `${appUrl}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pricing`,
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url });
}
