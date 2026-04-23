import { createClient } from '@/lib/supabase/server';
import CheckoutButton from '@/components/CheckoutButton';

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-4 text-gray-900">
          料金プラン
        </h1>
        <p className="text-center text-gray-600 mb-12">
          14日間無料トライアル付き。いつでもキャンセル可能。
        </p>

        <div className="bg-white rounded-2xl shadow-lg p-8 border-2 border-blue-500 max-w-sm mx-auto">
          <div className="text-center mb-6">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
              プロプラン
            </p>
            <div className="mt-4">
              <span className="text-5xl font-bold text-gray-900">¥2,980</span>
              <span className="text-gray-500 ml-1">/月</span>
            </div>
            <p className="mt-2 text-sm text-green-600 font-medium">
              最初の14日間は無料
            </p>
          </div>

          <ul className="space-y-3 mb-8 text-sm text-gray-700">
            {[
              '全機能へのフルアクセス',
              '優先メールサポート',
              'APIアクセス（1日10,000リクエスト）',
              '無制限プロジェクト作成',
              'データエクスポート機能',
            ].map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-green-500 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <CheckoutButton isLoggedIn={!!user} />

          <p className="mt-4 text-xs text-center text-gray-400">
            クレジットカード情報はStripeにより安全に管理されます
          </p>
        </div>
      </div>
    </div>
  );
}
