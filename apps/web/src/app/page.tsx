export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-green-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm font-medium text-orange-500">مجاني 100% - بدون بيع</p>
            <h1 className="text-2xl font-bold text-green-700">مشاركة الكتب المدرسية</h1>
            <p className="text-sm text-gray-600">جت • باقة الغربية</p>
          </div>
          <span className="rounded-full bg-green-50 px-3 py-1 text-sm text-green-700">أساس المشروع</span>
        </div>
      </header>

      <section className="container-page py-10">
        <div className="rounded-3xl border border-green-100 bg-green-50/50 p-6 md:p-8">
          <p className="mb-2 inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
            المرحلة 1: تأسيس Monorepo
          </p>
          <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">منصة لمشاركة الكتب المدرسية بين العائلات</h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-700">
            هذا الأساس يحتوي على تطبيق ويب (Next.js)، تطبيق موبايل (Expo)، خادم API بلغة Java (Spring Boot)،
            وتطبيق سطح مكتب JavaFX. الخطوة التالية: بناء قاعدة البيانات وميزات مشاركة الكتب.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button className="rounded-xl bg-green-600 px-5 py-3 text-base font-semibold text-white shadow-sm">
              أضف كتابًا
            </button>
            <button className="rounded-xl border border-orange-300 bg-white px-5 py-3 text-base font-semibold text-orange-700">
              أبحث عن كتاب
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Web", desc: "Next.js + Tailwind (RTL/Arabic)", path: "apps/web" },
            { title: "Mobile", desc: "Expo React Native (iOS/Android)", path: "apps/mobile" },
            { title: "Backend", desc: "Java Spring Boot REST API", path: "apps/backend" },
            { title: "Desktop", desc: "JavaFX admin/desktop shell", path: "apps/desktop" },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-bold text-green-700">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">{item.desc}</p>
              <p className="mt-3 rounded-lg bg-gray-50 px-2 py-1 text-xs text-gray-500 ltr:text-left" dir="ltr">
                {item.path}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <p className="font-semibold">ملاحظة مهمة</p>
          <p className="mt-1 text-sm leading-7">
            الموقع مخصص فقط لمدينتي جت وباقة الغربية. جميع الكتب مجانية، ويُمنع البيع.
          </p>
        </div>
      </section>
    </main>
  );
}
