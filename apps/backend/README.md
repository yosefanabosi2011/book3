# bookshare-backend

واجهة Java / Spring Boot لتطبيق مشاركة الكتب (كل الكتب / كل الناس).

## التشغيل محلياً
يتطلب Java 17+ و Maven. الافتراضي يستخدم قاعدة بيانات H2 في الذاكرة، فلا تحتاج إعداداً خارجياً:

```bash
cd apps/backend
mvn spring-boot:run
```

أو من جذر المشروع:
```bash
mvn -f apps/backend/pom.xml spring-boot:run
```

الخدمة تعمل على `http://localhost:8080`. تحقق منها:
```bash
curl http://localhost:8080/api/health
```

### حسابات تجريبية (تُنشأ تلقائياً عند التشغيل المحلي)
| البريد | كلمة المرور | الدور |
| --- | --- | --- |
| `demo@kitabi.app` | `123456` | مستخدم |
| `sara@kitabi.app` | `123456` | مستخدم |
| `admin@kitabi.app` | `Admin@123` | مدير |

لتعطيل البيانات التجريبية: `BOOKSHARE_DEV_SEED=false`.

## ربط الواجهة (Web / Mobile / Desktop)
في `apps/web/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8080
```
كل الطلبات المحمية ترسل الترويسة `Authorization: Bearer <accessToken>`.

## قاعدة البيانات الإنتاجية (Postgres / Supabase)
```bash
BOOKSHARE_DB_URL="jdbc:postgresql://HOST:5432/DB" \
BOOKSHARE_DB_USER=postgres \
BOOKSHARE_DB_PASSWORD="..." \
BOOKSHARE_JWT_SECRET="سر-عشوائي-طويل-32-حرفاً-أو-أكثر" \
BOOKSHARE_DEV_SEED=false \
BOOKSHARE_DEV_RETURN_RESET_TOKEN=false \
mvn -f apps/backend/pom.xml spring-boot:run
```
راجع `.env.example` لكل المتغيرات.

## أهم نقاط الأمان
- كلمات المرور تُخزَّن بـ BCrypt فقط ولا تُعاد في أي استجابة.
- بريد المستخدم ظاهر فقط لحسابه أو للمدير؛ بقية المستخدمين يرون الاسم والمدينة فقط.
- النقاط (١٠ للمالك، ٥ للطالب) وعداد `exchanged` تُحتسب على الخادم فقط عند `POST /api/requests/{id}/complete`، وبصلاحية مالك الكتاب، وبشكل idempotent (لا تتكرر عند إعادة الطلب).
- رفع الصور يتم بتوقيع HMAC موقوت (`POST /api/uploads/sign` ثم `PUT` على الرابط الموقّع) مع التحقق من النوع والحجم والمسار.
- تحديد معدل الطلبات (Rate Limit) على التسجيل والدخول وإنشاء الكتب والطلبات والرسائل والتبليغات.
- إعادة تعيين كلمة المرور تُرجع رمزاً في الاستجابة **فقط** في وضع التطوير (`BOOKSHARE_DEV_RETURN_RESET_TOKEN=true`)؛ في الإنتاج يُرسل عبر البريد عند تزويد مزوّد بريد.

## الاختبارات
```bash
mvn -f apps/backend/pom.xml test
```
تغطي الاختبارات: الصحة والقوائم، إخفاء كلمات المرور والبريد، صلاحية `complete` واحتساب النقاط مرة واحدة، توقيع الرفع، والتبليغات/صلاحيات المدير.

## المجلدات
- `config/` — الأمان، WebSocket، CORS، إعدادات التطبيق، بيانات التطوير
- `controller/` — نقاط النهاية `/api/**`
- `service/` — منطق الأعمال
- `model/` و `repo/` — كيانات JPA ومستودعاتها
- `security/` — JWT، الفلاتر، تحديد المعدل
- `dto/` — مدخلات التحقق وعروض الاستجابة الآمنة
