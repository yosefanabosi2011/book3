'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CATEGORIES, CITIES, COUNTRIES, DEMO_BOOKS, DEMO_USERS, GRADES, SCHOOL_CATEGORY, STATUS_LABEL, TYPE_LABEL, CATEGORY_COLORS } from '@/lib/data';
import { api } from '@/lib/api';
import type { Book } from '@/lib/types';

function BookCard({ book }: { book: Book }) {
  const [bg, fg] = CATEGORY_COLORS[book.category] ?? ['#6B7A74', '#fff'];
  const ownerName = book.ownerName ?? DEMO_USERS.find((u) => u.id === book.ownerId)?.name ?? 'مستخدم';
  return (
    <Link href={`/books/${book.id}`} className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-44 items-center justify-center p-4 text-center" style={{ background: `linear-gradient(160deg, ${bg}, ${bg}dd)` }}>
        <div>
          <p className="text-lg font-bold leading-7" style={{ color: fg }}>{book.title}</p>
          {book.author && <p className="mt-2 text-sm opacity-90" style={{ color: fg }}>{book.author}</p>}
        </div>
      </div>
      <div className="p-4">
        <div className="mb-2 flex flex-wrap gap-2">
          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">{TYPE_LABEL[book.type]}</span>
          <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">{STATUS_LABEL[book.status]}</span>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{book.category}</span>
        </div>
        <p className="text-sm text-gray-600">{book.city}، {book.country}</p>
        <p className="mt-1 text-xs text-gray-500">بواسطة {ownerName}</p>
      </div>
    </Link>
  );
}

export default function Home() {
  const [q, setQ] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [type, setType] = useState('');

  const [apiBooks, setApiBooks] = useState<Book[] | null>(null);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_API_URL) return;
    let active = true;
    api.books({ q, country, city, category, grade, type })
      .then((r) => { if (active) setApiBooks(r.items); })
      .catch(() => { if (active) setApiBooks(null); });
    return () => { active = false; };
  }, [q, country, city, category, grade, type]);

  const cities = country ? (CITIES[country] ?? []) : Object.values(CITIES).flat();
  const books = apiBooks ?? DEMO_BOOKS.filter((b) =>
    b.status !== 'done' &&
    (!q.trim() || `${b.title} ${b.author} ${b.description}`.includes(q.trim())) &&
    (!country || b.country === country) &&
    (!city || b.city === city) &&
    (!category || b.category === category) &&
    (!grade || b.grade === grade) &&
    (!type || b.type === type)
  );

  const reset = () => { setQ(''); setCountry(''); setCity(''); setCategory(''); setGrade(''); setType(''); };

  return (
    <main className="min-h-screen bg-[#fafcf9]">
      <header className="sticky top-0 z-20 border-b border-green-100 bg-white/95 backdrop-blur">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-xl">📚</div>
            <div>
              <p className="text-xs font-medium text-orange-500">تبادل وتبرع بالكتب للجميع</p>
              <h1 className="text-xl font-bold text-green-700">كتابي</h1>
            </div>
          </Link>
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/" className="rounded-xl bg-green-50 px-3 py-2 font-semibold text-green-700">الرئيسية</Link>
            <Link href="/add" className="rounded-xl px-3 py-2 text-gray-700 hover:bg-gray-50">إضافة كتاب</Link>
            <Link href="/requests" className="rounded-xl px-3 py-2 text-gray-700 hover:bg-gray-50">الطلبات</Link>
            <Link href="/login" className="rounded-xl border border-green-200 px-3 py-2 font-semibold text-green-700">دخول</Link>
          </nav>
        </div>
      </header>

      <section className="border-b border-green-100 bg-gradient-to-b from-green-50 to-[#fafcf9]">
        <div className="container-page py-10 md:py-14">
          <div className="max-w-3xl">
            <p className="mb-3 inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">مجاني • للجميع • أي كتاب</p>
            <h2 className="text-3xl font-extrabold leading-tight text-gray-900 md:text-5xl">أعطِ كتابك حياة جديدة</h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-700">تبادل أو تبرع بالكتب مع الناس في بلدك ومدينتك. روايات، كتب مدرسية، جامعية، دينية، وأكثر.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/add" className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-green-700">أضف كتاباً</Link>
              <a href="#browse" className="rounded-xl border border-orange-300 bg-white px-5 py-3 font-semibold text-orange-700">تصفح الكتب</a>
            </div>
          </div>
        </div>
      </section>

      <section id="browse" className="container-page py-8">
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-gray-900">ابحث عن كتاب</h3>
            <span className="text-sm text-gray-500">{books.length} نتيجة</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالعنوان أو المؤلف..." className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400 xl:col-span-2" />
            <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
              <option value="">كل الأنواع</option>
              <option value="exchange">للتبادل</option>
              <option value="donate">للتبرع</option>
            </select>
            <select value={country} onChange={(e) => { setCountry(e.target.value); setCity(''); }} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
              <option value="">كل البلدان</option>
              {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
              <option value="">كل المدن</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={category} onChange={(e) => { setCategory(e.target.value); if (e.target.value !== SCHOOL_CATEGORY) setGrade(''); }} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
              <option value="">كل التصنيفات</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {category === SCHOOL_CATEGORY && (
            <div className="mt-3 max-w-xs">
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-400">
                <option value="">كل الصفوف</option>
                {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <button onClick={reset} className="rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">مسح الفلاتر</button>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book) => <BookCard key={book.id} book={book} />)}
        </div>
        {books.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-600">
            لا توجد كتب مطابقة. جرّب تغيير البحث أو الفلاتر.
          </div>
        )}
      </section>

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
          <p>© 2026 كتابي — تبادل الكتب للجميع</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-green-700">الخصوصية</Link>
            <Link href="/login" className="hover:text-green-700">دخول</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
