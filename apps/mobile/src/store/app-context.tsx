import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { Book, BookRequest, Message, User } from '@/types';

const KEY = 'kitabi:v2';
// Data from older versions of the app is dropped once on first launch.
const OLD_KEYS = ['kitabi:v1'];

interface State {
  users: User[];
  books: Book[];
  requests: BookRequest[];
  messages: Message[];
  favorites: Record<string, string[]>; // userId -> bookIds
  currentUserId: string | null;
  remember: boolean;
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const DAY = 86400000;

function seed(): State {
  const now = Date.now();
  const users: User[] = [
    { id: 'u1', name: 'أحمد محمد', email: 'demo@kitabi.app', password: '123456', country: 'الأردن', city: 'عمّان', points: 120, exchanged: 8 },
    { id: 'u2', name: 'سارة خالد', email: 'sara@kitabi.app', password: '123456', country: 'الأردن', city: 'إربد', points: 60, exchanged: 3 },
    { id: 'u3', name: 'عمر يوسف', email: 'omar@kitabi.app', password: '123456', country: 'السعودية', city: 'الرياض', points: 35, exchanged: 2 },
  ];
  const mk = (
    ownerId: string,
    title: string,
    author: string,
    category: string,
    type: Book['type'],
    condition: string,
    description: string,
    ago: number,
    grade = '',
  ): Book => {
    const o = users.find((u) => u.id === ownerId)!;
    return {
      id: uid() + ago,
      ownerId,
      title,
      author,
      category,
      grade,
      country: o.country,
      city: o.city,
      condition,
      description,
      type,
      status: 'available',
      createdAt: now - ago * DAY,
    };
  };
  const books: Book[] = [
    mk('u1', 'مئة عام من العزلة', 'غابرييل غارسيا ماركيز', 'روايات وقصص', 'exchange', 'ممتازة', 'قرأتها مرة واحدة فقط', 1),
    mk('u1', 'الرياضيات', 'وزارة التربية', 'كتب مدرسية', 'donate', 'جيدة', 'عليه بعض الملاحظات بالقلم الرصاص', 3, 'الصف العاشر'),
    mk('u2', 'العادات الذرية', 'جيمس كلير', 'تطوير الذات', 'exchange', 'جيدة', 'نظيف وبدون تمزيق', 2),
    mk('u2', 'قصص الأنبياء', 'ابن كثير', 'دين وفكر', 'donate', 'ممتازة', 'جديد تقريباً', 4),
    mk('u3', 'تاريخ موجز للزمن', 'ستيفن هوكينغ', 'علوم وتقنية', 'exchange', 'جيدة', 'ترجمة عربية', 5),
    mk('u3', 'Harry Potter and the Philosopher\'s Stone', 'J. K. Rowling', 'لغات', 'donate', 'مقبولة', 'نسخة إنجليزية مستعملة لكنها مقروءة بالكامل', 6),
    mk('u2', 'الأمير الصغير', 'أنطوان دو سانت إكزوبيري', 'أطفال وناشئة', 'exchange', 'ممتازة', 'طبعة مصوّرة', 7),
    mk('u3', 'ديوان محمود درويش', 'محمود درويش', 'شعر وأدب', 'donate', 'جيدة', 'المجلد الأول', 8),
  ];
  return { users, books, requests: [], messages: [], favorites: {}, currentUserId: null, remember: true };
}

interface Ctx {
  ready: boolean;
  me: User | null;
  users: User[];
  books: Book[];
  requests: BookRequest[];
  messages: Message[];
  favorites: string[];
  userById: (id: string) => User | undefined;
  bookById: (id: string) => Book | undefined;
  login: (email: string, password: string, remember: boolean) => string | null;
  register: (d: { name: string; email: string; password: string; country: string; city: string }) => string | null;
  logout: () => void;
  updateProfile: (d: { name: string; country: string; city: string }) => void;
  addBook: (d: Omit<Book, 'id' | 'ownerId' | 'status' | 'createdAt'>) => void;
  deleteBook: (id: string) => void;
  toggleFavorite: (bookId: string) => void;
  createRequest: (bookId: string, offeredBookId: string | null, note: string) => string | null;
  respondRequest: (id: string, accept: boolean) => void;
  cancelRequest: (id: string) => void;
  completeRequest: (id: string) => void;
  sendMessage: (requestId: string, text: string) => void;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.multiRemove(OLD_KEYS).catch(() => {});
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const s = JSON.parse(raw) as State;
          if (!s.remember) s.currentUserId = null;
          setState(s);
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const me = state.users.find((u) => u.id === state.currentUserId) ?? null;

  const userById = useCallback((id: string) => state.users.find((u) => u.id === id), [state.users]);
  const bookById = useCallback((id: string) => state.books.find((b) => b.id === id), [state.books]);

  const login: Ctx['login'] = (email, password, remember) => {
    const u = state.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.password !== password) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
    setState((s) => ({ ...s, currentUserId: u.id, remember }));
    return null;
  };

  const register: Ctx['register'] = (d) => {
    const email = d.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === email)) return 'هذا البريد الإلكتروني مسجّل مسبقاً';
    const user: User = { id: uid(), name: d.name.trim(), email, password: d.password, country: d.country, city: d.city, points: 0, exchanged: 0 };
    setState((s) => ({ ...s, users: [...s.users, user], currentUserId: user.id, remember: true }));
    return null;
  };

  const logout = () => setState((s) => ({ ...s, currentUserId: null }));

  const updateProfile: Ctx['updateProfile'] = (d) =>
    setState((s) => ({ ...s, users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...d } : u)) }));

  const addBook: Ctx['addBook'] = (d) =>
    setState((s) => {
      if (!s.currentUserId) return s;
      const book: Book = { ...d, id: uid(), ownerId: s.currentUserId, status: 'available', createdAt: Date.now() };
      return { ...s, books: [book, ...s.books] };
    });

  const deleteBook = (id: string) =>
    setState((s) => ({
      ...s,
      books: s.books.filter((b) => b.id !== id),
      requests: s.requests.map((r) =>
        (r.bookId === id || r.offeredBookId === id) && (r.status === 'pending' || r.status === 'accepted')
          ? { ...r, status: 'cancelled' }
          : r,
      ),
    }));

  const toggleFavorite = (bookId: string) =>
    setState((s) => {
      if (!s.currentUserId) return s;
      const cur = s.favorites[s.currentUserId] ?? [];
      const next = cur.includes(bookId) ? cur.filter((x) => x !== bookId) : [...cur, bookId];
      return { ...s, favorites: { ...s.favorites, [s.currentUserId]: next } };
    });

  const createRequest: Ctx['createRequest'] = (bookId, offeredBookId, note) => {
    const book = state.books.find((b) => b.id === bookId);
    if (!me || !book) return 'تعذّر إنشاء الطلب';
    if (book.status !== 'available') return 'هذا الكتاب لم يعد متاحاً';
    if (book.ownerId === me.id) return 'لا يمكنك طلب كتابك';
    if (state.requests.some((r) => r.bookId === bookId && r.requesterId === me.id && r.status === 'pending'))
      return 'لديك طلب سابق على هذا الكتاب';
    const id = uid();
    const req: BookRequest = {
      id,
      bookId,
      requesterId: me.id,
      ownerId: book.ownerId,
      offeredBookId,
      note,
      status: 'pending',
      createdAt: Date.now(),
    };
    const first: Message = {
      id: uid(),
      requestId: id,
      senderId: me.id,
      text: note.trim() || 'مرحباً، أرغب بالحصول على هذا الكتاب 📚',
      createdAt: Date.now(),
    };
    setState((s) => ({ ...s, requests: [req, ...s.requests], messages: [...s.messages, first] }));
    return null;
  };

  const setBookStatus = (books: Book[], ids: (string | null)[], status: Book['status']) =>
    books.map((b) => (ids.includes(b.id) ? { ...b, status } : b));

  const respondRequest = (id: string, accept: boolean) =>
    setState((s) => {
      const req = s.requests.find((r) => r.id === id);
      if (!req || req.status !== 'pending') return s;
      if (!accept) {
        return { ...s, requests: s.requests.map((r) => (r.id === id ? { ...r, status: 'rejected' } : r)) };
      }
      const requests = s.requests.map((r) => {
        if (r.id === id) return { ...r, status: 'accepted' as const };
        // other pending requests for the same book can't be satisfied any more
        if (r.bookId === req.bookId && r.status === 'pending') return { ...r, status: 'rejected' as const };
        return r;
      });
      return { ...s, requests, books: setBookStatus(s.books, [req.bookId, req.offeredBookId], 'reserved') };
    });

  const cancelRequest = (id: string) =>
    setState((s) => {
      const req = s.requests.find((r) => r.id === id);
      if (!req || (req.status !== 'pending' && req.status !== 'accepted')) return s;
      const books = req.status === 'accepted' ? setBookStatus(s.books, [req.bookId, req.offeredBookId], 'available') : s.books;
      return { ...s, books, requests: s.requests.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r)) };
    });

  const completeRequest = (id: string) =>
    setState((s) => {
      const req = s.requests.find((r) => r.id === id);
      if (!req || req.status !== 'accepted') return s;
      const book = s.books.find((b) => b.id === req.bookId);
      const isDonation = book?.type === 'donate';
      const hasOffer = !!req.offeredBookId;
      // Points: donating a book earns 10, a swap earns 5 for each side.
      const ownerPts = isDonation ? 10 : hasOffer ? 5 : 8;
      const reqPts = hasOffer ? 5 : 0;
      const users = s.users.map((u) => {
        if (u.id === req.ownerId) return { ...u, points: u.points + ownerPts, exchanged: u.exchanged + 1 };
        if (u.id === req.requesterId) return { ...u, points: u.points + reqPts, exchanged: u.exchanged + 1 };
        return u;
      });
      return {
        ...s,
        users,
        books: setBookStatus(s.books, [req.bookId, req.offeredBookId], 'done'),
        requests: s.requests.map((r) => (r.id === id ? { ...r, status: 'completed' } : r)),
      };
    });

  const sendMessage = (requestId: string, text: string) => {
    const t = text.trim();
    if (!t) return;
    setState((s) =>
      s.currentUserId
        ? { ...s, messages: [...s.messages, { id: uid(), requestId, senderId: s.currentUserId, text: t, createdAt: Date.now() }] }
        : s,
    );
  };

  const value = useMemo<Ctx>(
    () => ({
      ready,
      me,
      users: state.users,
      books: state.books,
      requests: state.requests,
      messages: state.messages,
      favorites: me ? (state.favorites[me.id] ?? []) : [],
      userById,
      bookById,
      login,
      register,
      logout,
      updateProfile,
      addBook,
      deleteBook,
      toggleFavorite,
      createRequest,
      respondRequest,
      cancelRequest,
      completeRequest,
      sendMessage,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, ready, me, userById, bookById],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
