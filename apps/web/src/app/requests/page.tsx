'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DEMO_BOOKS, DEMO_REQUESTS, DEMO_USERS, REQUEST_LABEL } from '@/lib/data';
import { api } from '@/lib/api';
import type { BookRequest, RequestStatus } from '@/lib/types';

type Box = 'incoming' | 'outgoing';
type Filter = RequestStatus | 'all';

const tabs: { id: Filter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'بانتظار الرد' },
  { id: 'accepted', label: 'مقبول' },
  { id: 'completed', label: 'تم التسليم' },
];

export default function RequestsPage() {
  const [box, setBox] = useState<Box>('incoming');
  const [tab, setTab] = useState<Filter>('all');
  const [apiItems, setApiItems] = useState<BookRequest[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_API_URL) return;
    let active = true;
    api.requests(box)
      .then((r) => { if (active) setApiItems(Array.isArray(r) ? r : []); })
      .catch(() => { if (active) setApiItems(null); });
    return () => { active = false; };
  }, [box]);

  const demoForBox = DEMO_REQUESTS.filter((r) => box === 'incoming' ? r.ownerId === 'u1' : r.requesterId === 'u1');
  const items = (apiItems ?? demoForBox).filter((r) => tab === 'all' || r.status === tab);

  async function act(id: string, action: 'accept' | 'reject' | 'cancel' | 'complete') {
    setError('');
    if (!process.env.NEXT_PUBLIC_API_URL) {
      setApiItems((prev) => (prev ?? demoForBox).map((r) =>
        r.id === id ? { ...r, status: action === 'accept' ? 'accepted' : action === 'complete' ? 'completed' : action === 'reject' ? 'rejected' : 'cancelled' } : r
      ));
      return;
    }
    try {
      if (action === 'accept') await api.acceptRequest(id);
      else if (action === 'reject') await api.rejectRequest(id);
      else if (action === 'cancel') await api.cancelRequest(id);
      else await api.completeRequest(id);
      const refreshed = await api.requests(box);
      setApiItems(Array.isArray(refreshed) ? refreshed : []);
    } catch {
      setError('تعذر تنفيذ الإجراء. تأكد من صلاحيتك ومن اتصال الخادم.');
    }
  }

  return (
    <main className="min-h-screen bg-[#fafcf9]">
      <header className="border-b border-green-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-4">
          <Link href="/" className="text-xl font-bold text-green-700">📚 كتابي</Link>
          <nav className="flex gap-2 text-sm">
            <Link href="/" className="rounded-xl px-3 py-2 text-gray-700 hover:bg-gray-50">تصفّح الكتب</Link>
            <Link href="/add" className="rounded-xl px-3 py-2 text-gray-700 hover:bg-gray-50">إضافة كتاب</Link>
          </nav>
        </div>
      </header>

      <div className="container-page py-8">
        <h1 className="text-3xl font-extrabold text-gray-900">الطلبات</h1>
        <p className="mt-2 text-gray-600">تابع طلباتك الواردة والصادرة. النقاط وعدّاد التبادلات تُحدَّث على الخادم عند إتمام التسليم فقط.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={() => setBox('incoming')} className={`rounded-xl px-4 py-2 text-sm font-semibold ${box === 'incoming' ? 'bg-green-600 text-white' : 'border border-gray-200 bg-white text-gray-700'}`}>الواردة</button>
          <button onClick={() => setBox('outgoing')} className={`rounded-xl px-4 py-2 text-sm font-semibold ${box === 'outgoing' ? 'bg-green-600 text-white' : 'border border-gray-200 bg-white text-gray-700'}`}>الصادرة</button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab === t.id ? 'bg-orange-500 text-white' : 'border border-gray-200 bg-white text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="mt-6 grid gap-4">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-600">
              لا توجد طلبات في هذا التبويب.
              <div className="mt-4">
                <Link href="/" className="inline-block rounded-xl bg-green-600 px-5 py-3 font-semibold text-white">تصفّح الكتب</Link>
              </div>
            </div>
          ) : items.map((r) => {
            const book = DEMO_BOOKS.find((b) => b.id === r.bookId);
            const requester = DEMO_USERS.find((u) => u.id === r.requesterId);
            return (
              <div key={r.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-gray-900">{book?.title ?? 'كتاب'}</p>
                    <p className="text-sm text-gray-600">الطالب: {requester?.name ?? 'مستخدم'}</p>
                  </div>
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700">{REQUEST_LABEL[r.status]}</span>
                </div>
                {r.note && <p className="mt-3 text-sm text-gray-700">{r.note}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {r.status === 'pending' && box === 'incoming' && (
                    <>
                      <button onClick={() => act(r.id, 'accept')} className="rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white">قبول</button>
                      <button onClick={() => act(r.id, 'reject')} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">رفض</button>
                    </>
                  )}
                  {r.status === 'pending' && box === 'outgoing' && (
                    <button onClick={() => act(r.id, 'cancel')} className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700">إلغاء الطلب</button>
                  )}
                  {r.status === 'accepted' && (
                    <button onClick={() => act(r.id, 'complete')} className="rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white">تأكيد التسليم</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
