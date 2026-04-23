'use client';

import { useState } from 'react';

export default function ManageSubscriptionButton() {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);

    try {
      const response = await fetch('/api/portal', { method: 'POST' });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        throw new Error(data.error ?? 'Portal failed');
      }

      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      alert('エラーが発生しました。もう一度お試しください。');
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="py-2 px-6 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 font-medium transition-colors"
    >
      {loading ? '処理中...' : 'プランを管理する（キャンセル・変更）'}
    </button>
  );
}
