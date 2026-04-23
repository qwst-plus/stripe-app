import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import ManageSubscriptionButton from '@/components/ManageSubscriptionButton';
import LogoutButton from '@/components/LogoutButton';
import type { Subscription } from '@/lib/types/database';

export const dynamic = 'force-dynamic';

function isActiveSubscription(status: Subscription['status']): boolean {
  return status === 'active' || status === 'trialing';
}

const STATUS_LABEL: Record<Subscription['status'], string> = {
  active: '有効',
  trialing: 'トライアル中',
  past_due: '支払い遅延',
  canceled: 'キャンセル済み',
  unpaid: '未払い',
  incomplete: '処理中',
  incomplete_expired: '期限切れ',
  paused: '一時停止中',
};

const STATUS_COLOR: Record<Subscription['status'], string> = {
  active: 'text-green-600 bg-green-50',
  trialing: 'text-blue-600 bg-blue-50',
  past_due: 'text-red-600 bg-red-50',
  canceled: 'text-gray-600 bg-gray-50',
  unpaid: 'text-red-600 bg-red-50',
  incomplete: 'text-yellow-600 bg-yellow-50',
  incomplete_expired: 'text-gray-600 bg-gray-50',
  paused: 'text-orange-600 bg-orange-50',
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth');
  }

  const { data: subData } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const subscription = subData as Subscription | null;

  const hasActiveSubscription =
    subscription !== null &&
    subscription !== undefined &&
    isActiveSubscription(subscription.status);

  if (!hasActiveSubscription) {
    redirect('/pricing');
  }

  const formatDate = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString('ja-JP', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : '—';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">My SaaS</h1>
          <LogoutButton />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-sm text-gray-500">ログイン中</p>
          <p className="text-lg font-semibold mt-1">{user.email}</p>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">サブスクリプション</h2>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">ステータス</p>
              <span
                className={`mt-1 inline-block px-2 py-1 rounded text-xs font-semibold ${STATUS_COLOR[subscription!.status]}`}
              >
                {STATUS_LABEL[subscription!.status]}
              </span>
            </div>

            {subscription!.trial_end && (
              <div>
                <p className="text-gray-500">トライアル終了</p>
                <p className="mt-1 font-medium">
                  {formatDate(subscription!.trial_end)}
                </p>
              </div>
            )}

            {subscription!.current_period_end && (
              <div>
                <p className="text-gray-500">次回更新日</p>
                <p className="mt-1 font-medium">
                  {formatDate(subscription!.current_period_end)}
                </p>
              </div>
            )}

            <div>
              <p className="text-gray-500">自動更新</p>
              <p className="mt-1 font-medium">
                {subscription!.cancel_at_period_end
                  ? '期末でキャンセル予定'
                  : '有効'}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <ManageSubscriptionButton />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold mb-3">プレミアムコンテンツ</h2>
          <p className="text-gray-600 text-sm">
            ここには有料会員のみが閲覧できるコンテンツが表示されます。
            サーバーサイドでサブスクリプション状態を検証済みです。
          </p>
        </div>
      </main>
    </div>
  );
}
