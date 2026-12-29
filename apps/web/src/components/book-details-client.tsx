'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CATEGORY_COLORS, STATUS_LABEL, TYPE_LABEL } from '@/lib/data';
import { api } from '@/lib/api';
import type { Book, User } from '@/lib/types';

export function BookDetailsClient({ book, owner }: { book: Book; owner?: User }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bg, fg] = CATEGORY_COLORS[book.category] ?? ['#6B7A74', '#fff'];
  const taken = book.status === 'done';

  async function sendRequest() {
    setError('');
    if (!process.env.NEXT_PUBLIC_API_URL) {
      setSent(true);
      setOpen(false);
      return;
    }
    setLoading(true);
    try {
      await api.createRequest({ bookId: book.id, note: note.trim() || undefined });
      setSent(true);
      setOpen(false);
    } catch {
      setError('تعذر إرسال الطلب. تأكد من تسجيل الدخول ومن اتصال الخادم.');
    } finally {
      setLoading(false);
    }
  }

  async function reportBook() {
    if (!process.env.NEXT_PUBLIC_API_URL) {
      alert('تم إرسال التبليغ (تجريبي). عند الربط سيُحفظ عبر POST /api/reports.');
      return;
    }
    try {
      await api.report({ bookId: book.id, reason: 'كتاب غير مطابق للوصف أو مخالف' });
      alert('تم إرسال التبليغ، شكراً لتنبيهك.');
    } catch {
      alert('تعذر إرسال التبليغ. حاول لاحقاً.');
    }
  }

  const ownerName = book.ownerName ?? owner?.name ?? '—';

  return (
    <main className="min-h-screen bg-[#fafcf9]">
      <header className="border-b border-green-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-4">
          <Link href="/" className="text-xl font-bold text-green-700">📚 كتابي</Link>
          <Link href="/" className="text-sm text-gray-600 hover:text-green-700">← العودة للكتب</Link>
        </div>
      </header>

      <div className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            <div className="flex min-h-[360px] items-center justify-center p-8 text-center" style={{ background: `linear-gradient(160deg, ${bg}, ${bg}dd)` }}>
              <div>
                <p className="text-3xl font-extrabold leading-10" style={{ color: fg }}>{book.title}</p>
                {book.author && <p className="mt-3 text-lg opacity-90" style={{ color: fg }}>{book.author}</p>}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">{TYPE_LABEL[book.type]}</span>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${taken ? 'bg-gray-100 text-gray-600' : 'bg-orange-50 text-orange-700'}`}>{STATUS_LABEL[book.status]}</span>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">{book.category}</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold text-gray-900">{book.title}</h1>
            {book.author && <p className="mt-2 text-lg text-gray-600">{book.author}</p>}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ['التصنيف', book.category],
                ...(book.grade ? [['الصف', book.grade] as const] : []),
                ['المكان', `${book.city}، ${book.country}`],
                ['الحالة', book.condition],
                ['المالك', ownerName],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="mt-1 font-semibold text-gray-800">{value}</p>
                </div>
              ))}
            </div>

            {book.description && (
              <div className="mt-5">
                <p className="text-sm font-semibold text-gray-700">الوصف</p>
                <p className="mt-2 leading-8 text-gray-700">{book.description}</p>
              </div>
            )}

            {taken ? (
              <div className="mt-6 rounded-2xl bg-gray-100 p-4 text-gray-700">هذا الكتاب تم تسليمه ولا يمكن طلبه الآن.</div>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => setOpen(true)} className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">طلب الكتاب</button>
                <button onClick={reportBook} className="rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-600 hover:bg-red-50">تبليغ</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {sent && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-lg">تم إرسال الطلب بنجاح</div>}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-900">طلب الحصول على الكتاب</h2>
            <p className="mt-2 text-sm text-gray-600">أرسل رسالة لصاحب الكتاب. تُدار النقاط والحالة على الخادم فقط.</p>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="مرحباً، هل الكتاب ما زال متاحاً؟" className="mt-4 min-h-28 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-green-400" />
            {error && <p className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="mt-4 flex gap-3">
              <button onClick={sendRequest} disabled={loading} className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white disabled:opacity-60">{loading ? 'جارٍ الإرسال...' : 'إرسال الطلب'}</button>
              <button onClick={() => setOpen(false)} className="rounded-xl border border-gray-200 px-5 py-3">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
