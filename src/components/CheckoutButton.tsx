'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CheckoutButtonProps {
  isLoggedIn: boolean;
}

export default function CheckoutButton({ isLoggedIn }: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleClick() {
    if (!isLoggedIn) {
      router.push('/auth');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/checkout', { method: 'POST' });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        throw new Error(data.error ?? 'Checkout failed');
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
      className="w-full py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-lg transition-colors"
    >
      {loading
        ? '処理中...'
        : isLoggedIn
          ? '14日間無料で始める'
          : 'ログインして始める'}
    </button>
  );
}
