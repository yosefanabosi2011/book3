'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, setToken } from '@/lib/api';
import { saveToken } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('demo@kitabi.app');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!process.env.NEXT_PUBLIC_API_URL) {
        if (email === 'demo@kitabi.app' && password === '123456') {
          saveToken('demo-token');
          setToken('demo-token');
          router.push('/');
          return;
        }
        setError('بيانات الدخول غير صحيحة. جرّب الحساب التجريبي.');
        return;
      }
      const res = await api.login(email, password);
      saveToken(res.accessToken);
      setToken(res.accessToken);
      router.push('/');
    } catch {
      setError('تعذر تسجيل الدخول. تأكد من البيانات أو من اتصال الخادم.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fafcf9]">
      <header className="border-b border-green-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-4">
          <Link href="/" className="text-xl font-bold text-green-700">📚 كتابي</Link>
          <Link href="/" className="text-sm text-gray-600 hover:text-green-700">الرئيسية</Link>
        </div>
      </header>
      <div className="container-page flex justify-center py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-extrabold text-gray-900">تسجيل الدخول</h1>
          <p className="mt-2 text-sm text-gray-600">سجّل دخولك لتضيف كتباً وتتابع الطلبات.</p>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <label className="grid gap-1">
              <span className="text-sm font-medium text-gray-700">البريد الإلكتروني</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400" />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium text-gray-700">كلمة المرور</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400" />
            </label>
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={loading} className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60">
              {loading ? 'جارٍ الدخول...' : 'دخول'}
            </button>
          </form>
          <p className="mt-5 text-sm text-gray-600">الحساب التجريبي: <code dir="ltr">demo@kitabi.app</code> / <code dir="ltr">123456</code></p>
        </div>
      </div>
    </main>
  );
}
