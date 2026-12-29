'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CATEGORIES, CITIES, CONDITIONS, COUNTRIES, GRADES, SCHOOL_CATEGORY } from '@/lib/data';
import { api, setToken } from '@/lib/api';
import { getToken } from '@/lib/auth';

const emptyForm = {
  title: '', author: '', category: '', grade: '', country: 'فلسطين', city: '',
  condition: 'جيدة', type: 'exchange', description: '',
};

export default function AddBookPage() {
  const [form, setForm] = useState(emptyForm);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const cities = CITIES[form.country] ?? [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.category || !form.country || !form.city) {
      return setError('يرجى تعبئة الحقول المطلوبة: العنوان، التصنيف، البلد، المدينة.');
    }
    if (form.category === SCHOOL_CATEGORY && !form.grade) {
      return setError('يرجى اختيار الصف للكتب المدرسية.');
    }
    if (!process.env.NEXT_PUBLIC_API_URL) {
      setDone(true);
      return;
    }
    setLoading(true);
    try {
      const token = getToken();
      if (token) setToken(token);
      await api.createBook({
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category,
        grade: form.grade || null,
        country: form.country,
        city: form.city,
        condition: form.condition,
        type: form.type as 'exchange' | 'donate',
        description: form.description.trim(),
      });
      setDone(true);
    } catch {
      setError('تعذر حفظ الكتاب. تأكد من تسجيل الدخول ومن اتصال الخادم.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fafcf9]">
      <header className="border-b border-green-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-4">
          <Link href="/" className="text-xl font-bold text-green-700">📚 كتابي</Link>
          <nav className="flex gap-2 text-sm">
            <Link href="/" className="rounded-xl px-3 py-2 text-gray-700 hover:bg-gray-50">تصفّح الكتب</Link>
            <Link href="/requests" className="rounded-xl px-3 py-2 text-gray-700 hover:bg-gray-50">الطلبات</Link>
          </nav>
        </div>
      </header>

      <div className="container-page max-w-3xl py-8">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <p className="text-sm font-medium text-orange-500">شارك كتاباً مع شخص يحتاجه</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900">إضافة كتاب</h1>
          <p className="mt-2 text-gray-600">أضف كتاباً للتبادل أو التبرع. عند ربط الـ backend سيُحفظ عبر <code dir="ltr">POST /api/books</code>، وعند رفع صورة تُستخدم <code dir="ltr">POST /api/uploads/sign</code>.</p>

          {done ? (
            <div className="mt-6 rounded-2xl bg-green-50 p-6 text-green-800">
              <p className="font-bold">✓ تمت إضافة الكتاب {process.env.NEXT_PUBLIC_API_URL ? 'بناجاح' : '(تجريبي)'}.</p>
              <p className="mt-2 text-sm">يمكنك إضافة كتاب آخر أو العودة لتصفّح الكتب.</p>
              <div className="mt-4 flex gap-3">
                <button onClick={() => { setDone(false); setForm({ ...form, title: '', author: '', description: '' }); }} className="rounded-xl bg-green-600 px-4 py-2 font-semibold text-white">إضافة كتاب آخر</button>
                <Link href="/" className="rounded-xl border border-green-200 px-4 py-2 font-semibold text-green-700">تصفّح الكتب</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 grid gap-4">
              <label className="grid gap-1">
                <span className="text-sm font-medium text-gray-700">عنوان الكتاب *</span>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400" placeholder="مثال: النحو العربي المبسّط" />
              </label>
              <label className="grid gap-1">
                <span className="text-sm font-medium text-gray-700">المؤلف (اختياري)</span>
                <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400" placeholder="مثال: أحمد شوقي" />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-sm font-medium text-gray-700">التصنيف *</span>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, grade: e.target.value === SCHOOL_CATEGORY ? form.grade : '' })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                    <option value="">اختر التصنيف</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                {form.category === SCHOOL_CATEGORY && (
                  <label className="grid gap-1">
                    <span className="text-sm font-medium text-gray-700">الصف *</span>
                    <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                      <option value="">اختر الصف</option>
                      {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </label>
                )}
                <label className="grid gap-1">
                  <span className="text-sm font-medium text-gray-700">البلد *</span>
                  <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value, city: '' })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-medium text-gray-700">المدينة *</span>
                  <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                    <option value="">اختر المدينة</option>
                    {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-medium text-gray-700">حالة الكتاب</span>
                  <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                    {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-medium text-gray-700">نوع العرض</span>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                    <option value="exchange">تبادل</option>
                    <option value="donate">تبرع</option>
                  </select>
                </label>
              </div>
              <label className="grid gap-1">
                <span className="text-sm font-medium text-gray-700">وصف (اختياري)</span>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-28 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400" placeholder="اكتب ملاحظات عن حالة الكتاب..." />
              </label>
              {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={loading} className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60">{loading ? 'جارٍ الحفظ...' : 'نشر الكتاب'}</button>
                <Link href="/" className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700">إلغاء</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
