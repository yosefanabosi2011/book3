import type { Book, BookRequest, User } from './types';

export const COUNTRIES = ['الأردن', 'السعودية', 'فلسطين', 'مصر', 'الإمارات', 'الكويت', 'قطر', 'البحرين', 'عُمان', 'العراق', 'سوريا', 'لبنان'];

export const CITIES: Record<string, string[]> = {
  'الأردن': ['عمّان', 'إربد', 'الزرقاء', 'العقبة', 'السلط', 'مادبا', 'جرش'],
  'السعودية': ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام'],
  'فلسطين': ['القدس', 'رام الله', 'نابلس', 'الخليل', 'غزة', 'بيت لحم'],
  'مصر': ['القاهرة', 'الإسكندرية', 'الجيزة', 'المنصورة'],
  'الإمارات': ['دبي', 'أبوظبي', 'الشارقة', 'العين'],
};

export const CATEGORIES = ['روايات وقصص', 'كتب مدرسية', 'كتب جامعية', 'دين وفكر', 'علوم وتقنية', 'تاريخ وسير', 'تطوير الذات', 'أطفال وناشئة', 'شعر وأدب', 'لغات', 'طبخ وصحة', 'فن وتصميم', 'أخرى'];
export const SCHOOL_CATEGORY = 'كتب مدرسية';
export const GRADES = ['الصف الأول','الصف الثاني','الصف الثالث','الصف الرابع','الصف الخامس','الصف السادس','الصف السابع','الصف الثامن','الصف التاسع','الصف العاشر','الصف الحادي عشر','الصف الثاني عشر (التوجيهي)'];
export const CONDITIONS = ['ممتازة', 'جيدة', 'مقبولة'];

export const CATEGORY_COLORS: Record<string, [string, string]> = {
  'روايات وقصص': ['#8E3B46', '#FFFFFF'],
  'كتب مدرسية': ['#1D5FA8', '#FFFFFF'],
  'كتب جامعية': ['#2F3E52', '#FFFFFF'],
  'دين وفكر': ['#0B4D32', '#FFFFFF'],
  'علوم وتقنية': ['#1F8A8A', '#FFFFFF'],
  'تاريخ وسير': ['#8A5A2B', '#FFFFFF'],
  'تطوير الذات': ['#E8B94A', '#5A3B0A'],
  'أطفال وناشئة': ['#E07A3F', '#FFFFFF'],
  'شعر وأدب': ['#5B3F9E', '#FFFFFF'],
  'لغات': ['#B5483B', '#FFFFFF'],
  'طبخ وصحة': ['#3F7D3A', '#FFFFFF'],
  'فن وتصميم': ['#C2377A', '#FFFFFF'],
  'أخرى': ['#6B7A74', '#FFFFFF'],
};

export const TYPE_LABEL = { exchange: 'للتبادل', donate: 'للتبرع' } as const;
export const STATUS_LABEL = { available: 'متاح', reserved: 'محجوز', done: 'تم التسليم' } as const;
export const REQUEST_LABEL = { pending: 'بانتظار الرد', accepted: 'مقبول', rejected: 'مرفوض', completed: 'تم التسليم', cancelled: 'ملغي' } as const;

export const DEMO_USERS: User[] = [
  { id: 'u1', name: 'أحمد محمد', email: 'demo@kitabi.app', country: 'الأردن', city: 'عمّان', points: 120, exchanged: 8 },
  { id: 'u2', name: 'سارة خالد', email: 'sara@kitabi.app', country: 'الأردن', city: 'إربد', points: 60, exchanged: 3 },
  { id: 'u3', name: 'عمر يوسف', email: 'omar@kitabi.app', country: 'السعودية', city: 'الرياض', points: 35, exchanged: 2 },
];

const ago = (d: number) => Date.now() - d * 86400000;
const b = (id: string, ownerId: string, title: string, author: string, category: string, type: Book['type'], condition: string, desc: string, days: number, grade = '', country?: string, city?: string): Book => {
  const o = DEMO_USERS.find((u) => u.id === ownerId)!;
  return { id, ownerId, title, author, category, grade, country: country ?? o.country, city: city ?? o.city, condition, description: desc, type, status: 'available', createdAt: ago(days) };
};

export const DEMO_BOOKS: Book[] = [
  b('b1','u1','مئة عام من العزلة','غابرييل غارسيا ماركيز','روايات وقصص','exchange','ممتازة','رواية كلاسيكية، قراءة واحدة فقط.',1),
  b('b2','u1','الرياضيات','وزارة التربية','كتب مدرسية','donate','جيدة','كتاب مدرسي مع بعض الملاحظات بالقلم.',3,'الصف العاشر'),
  b('b3','u2','العادات الذرية','جيمس كلير','تطوير الذات','exchange','جيدة','نظيف وبدون تمزيق.',2),
  b('b4','u2','قصص الأنبياء','ابن كثير','دين وفكر','donate','ممتازة','جديد تقريباً.',4),
  b('b5','u3','موجز تاريخ الزمن','ستيفن هوكينغ','علوم وتقنية','exchange','جيدة','ترجمة عربية ممتازة.',5),
  b('b6','u3','Harry Potter','J. K. Rowling','لغات','donate','مقبولة','نسخة إنجليزية مستعملة.',6),
  b('b7','u2','الأمير الصغير','أنطوان دو سانت إكزوبيري','أطفال وناشئة','exchange','ممتازة','طبعة مصوّرة جميلة.',7),
  b('b8','u3','ديوان محمود درويش','محمود درويش','شعر وأدب','donate','جيدة','المجلد الأول.',8),
];

export const DEMO_REQUESTS: BookRequest[] = [
  { id: 'r1', bookId: 'b1', requesterId: 'u2', ownerId: 'u1', offeredBookId: null, note: 'مرحباً، هل الكتاب متاح للتبادل؟', status: 'pending', createdAt: ago(1) },
  { id: 'r2', bookId: 'b3', requesterId: 'u1', ownerId: 'u2', offeredBookId: null, note: 'أرغب بهذا الكتاب، شكراً.', status: 'accepted', createdAt: ago(2) },
  { id: 'r3', bookId: 'b4', requesterId: 'u1', ownerId: 'u2', offeredBookId: null, note: 'هل يمكن التبرع به؟', status: 'completed', createdAt: ago(4) },
];
