# كتابي — Web Frontend (Next.js)

واجهة ويب عربية RTL لمنصة تبادل وتبرع الكتب للجميع (كل الكتب / كل الناس)، مبنية بـ Next.js 16 + Tailwind CSS 4 + Turbopack.

## التشغيل

من جذر المستودع:

```bash
npm run dev --workspace @bookshare/web
```

أو من داخل `apps/web`:

```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000).

## إعداد الربط بالـ Backend

انسخ `.env.example` إلى `.env.local` وضبط عنوان الـ API:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

بدون هذا المتغير تعمل الواجهة بالبيانات التجريبية في `src/lib/data.ts` (لا حاجة لـ backend لتجربة الشاشات). عند ضبطه تستخدم الصفحات `src/lib/api.ts` وترسل `Authorization: Bearer <token>` بعد تسجيل الدخول.

## الصفحات

- `/` — الرئيسية والبحث والفلاتر والكتب
- `/books/[id]` — تفاصيل الكتاب، طلبه، والتبليغ
- `/add` — إضافة كتاب (`POST /api/books`)
- `/requests` — الطلبات الواردة/الصادرة وإجراءات القبول/الرفض/الإلغاء/إتمام التسليم
- `/login` — تسجيل الدخول (حساب تجريبي: `demo@kitabi.app` / `123456`)
- `/privacy` — الخصوصية

## ملاحظات الأمان

- النقاط وعدّاد التبادلات تُحسب على الخادم عند `POST /api/requests/:id/complete` فقط، ولا تُعدَّل من الواجهة.
- كلمة المرور لا تُخزَّن محلياً؛ يُحفظ رمز الوصول فقط في `localStorage` عبر `src/lib/auth.ts`.
- الصور تُرفع عبر توقيع الخادم `POST /api/uploads/sign`.

## التحقق

```bash
npm run lint --workspace @bookshare/web
npm run build --workspace @bookshare/web
```
