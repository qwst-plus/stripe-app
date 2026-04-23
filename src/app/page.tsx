import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-5xl font-bold text-gray-900">My SaaS</h1>
      <p className="text-xl text-gray-600 text-center">
        14日間無料トライアルで今すぐ始めよう
      </p>
      <div className="flex gap-4 flex-wrap justify-center">
        <Link
          href="/pricing"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          料金プランを見る
        </Link>
        <Link
          href="/auth"
          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
        >
          ログイン
        </Link>
      </div>
    </div>
  );
}
