import Link from 'next/link';
import { DEMO_BOOKS, DEMO_USERS } from '@/lib/data';
import { BookDetailsClient } from '@/components/book-details-client';

export function generateStaticParams() {
  return DEMO_BOOKS.map((b) => ({ id: b.id }));
}

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = DEMO_BOOKS.find((b) => b.id === id);
  if (!book) {
    return (
      <main className="min-h-screen bg-[#fafcf9]">
        <div className="container-page py-20 text-center">
          <p className="text-xl font-bold text-gray-800">الكتاب غير موجود</p>
          <Link href="/" className="mt-4 inline-block text-green-700 underline">العودة للرئيسية</Link>
        </div>
      </main>
    );
  }
  const owner = DEMO_USERS.find((u) => u.id === book.ownerId);
  return <BookDetailsClient book={book} owner={owner} />;
}