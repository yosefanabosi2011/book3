import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#fafcf9]">
      <header className="border-b border-green-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-4">
          <Link href="/" className="text-xl font-bold text-green-700">📚 كتابي</Link>
          <Link href="/" className="text-sm text-gray-600 hover:text-green-700">الرئيسية</Link>
        </div>
      </header>
      <div className="container-page max-w-3xl py-10">
        <h1 className="text-3xl font-extrabold text-gray-900">الخصوصية</h1>
        <div className="mt-6 space-y-4 rounded-3xl border border-gray-200 bg-white p-6 leading-8 text-gray-700 shadow-sm">
          <p>كتابي منصة لتبادل والتبرع بالكتب. نعرض فقط المعلومات اللازمة لإتمام التبادل مثل اسم العرض والمدينة/البلد.</p>
          <p>لا تُعرض كلمات المرور أو البريد الإلكتروني للآخرين. عند تفعيل الـ backend سيتم تطبيق صلاحيات السيرفر، تشفير كلمات المرور، ورفع الصور عبر روابط موقعة.</p>
          <p>يمكنك الإبلاغ عن أي محتوى مخالف من صفحة تفاصيل الكتاب.</p>
        </div>
      </div>
    </main>
  );
}