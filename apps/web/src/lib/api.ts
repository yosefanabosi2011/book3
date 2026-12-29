import type { Book, BookRequest, User } from './types';
import { getToken } from './auth';

const BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

let tokenOverride: string | null = null;
export function setToken(value: string | null): void {
  tokenOverride = value;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!BASE) throw new ApiError(0, 'NEXT_PUBLIC_API_URL غير مضبوط');
  const token = tokenOverride ?? getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function query(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  return qs.toString();
}

export interface BooksPage {
  items: Book[];
  page: number;
  total: number;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  country: string;
  city: string;
}

export interface CreateBookInput {
  title: string;
  author?: string;
  category: string;
  grade?: string | null;
  country: string;
  city: string;
  condition?: string;
  description?: string;
  imageUrl?: string;
  type: 'exchange' | 'donate';
}

export const api = {
  // 1. المصادقة والحساب
  login: (email: string, password: string) =>
    request<{ accessToken: string; refreshToken?: string }>('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    }),
  register: (d: RegisterInput) =>
    request<{ accessToken: string }>('/api/auth/register', { method: 'POST', body: JSON.stringify(d) }),
  refresh: (refreshToken: string) =>
    request<{ accessToken: string }>('/api/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }),
  forgotPassword: (email: string) =>
    request<void>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token: string, password: string) =>
    request<void>('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  me: () => request<User>('/api/me'),
  updateMe: (d: { name?: string; country?: string; city?: string }) =>
    request<User>('/api/me', { method: 'PATCH', body: JSON.stringify(d) }),
  deleteMe: () => request<void>('/api/me', { method: 'DELETE' }),

  // 2. القوائم المساعدة
  countries: () => request<string[]>('/api/countries'),
  cities: (country: string) => request<string[]>(`/api/cities?${query({ country })}`),
  categories: () => request<string[]>('/api/categories'),

  // 3. الكتب
  books: async (filters: Record<string, string | number | undefined>): Promise<BooksPage> => {
    const data = await request<Book[] | BooksPage>(`/api/books?${query(filters)}`);
    return Array.isArray(data) ? { items: data, page: 1, total: data.length } : data;
  },
  book: (id: string) => request<Book>(`/api/books/${encodeURIComponent(id)}`),
  createBook: (d: CreateBookInput) =>
    request<Book>('/api/books', { method: 'POST', body: JSON.stringify(d) }),
  updateBook: (id: string, d: Partial<CreateBookInput>) =>
    request<Book>(`/api/books/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(d) }),
  deleteBook: (id: string) => request<void>(`/api/books/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  myBooks: () => request<Book[]>('/api/me/books'),
  signUpload: (d: { contentType: string; size: number }) =>
    request<{ url: string; imageUrl: string }>('/api/uploads/sign', { method: 'POST', body: JSON.stringify(d) }),
  favorites: () => request<Book[]>('/api/me/favorites'),
  toggleFavorite: (bookId: string) =>
    request<void>(`/api/me/favorites/${encodeURIComponent(bookId)}`, { method: 'PUT' }),

  // 4. الطلبات
  createRequest: (d: { bookId: string; offeredBookId?: string | null; note?: string }) =>
    request<BookRequest>('/api/requests', { method: 'POST', body: JSON.stringify(d) }),
  requests: (box: 'incoming' | 'outgoing') => request<BookRequest[]>(`/api/requests?${query({ box })}`),
  requestById: (id: string) => request<BookRequest>(`/api/requests/${encodeURIComponent(id)}`),
  acceptRequest: (id: string) => request(`/api/requests/${encodeURIComponent(id)}/accept`, { method: 'POST' }),
  rejectRequest: (id: string) => request(`/api/requests/${encodeURIComponent(id)}/reject`, { method: 'POST' }),
  cancelRequest: (id: string) => request(`/api/requests/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
  completeRequest: (id: string) => request(`/api/requests/${encodeURIComponent(id)}/complete`, { method: 'POST' }),

  // 5. المحادثات والإشعارات
  chats: () => request('/api/chats'),
  messages: (requestId: string, after?: string) =>
    request(`/api/requests/${encodeURIComponent(requestId)}/messages?${query({ after })}`),
  sendMessage: (requestId: string, text: string) =>
    request(`/api/requests/${encodeURIComponent(requestId)}/messages`, { method: 'POST', body: JSON.stringify({ text }) }),
  notifications: () => request('/api/me/notifications'),
  readNotifications: () => request('/api/me/notifications/read', { method: 'POST' }),

  // 6. الإبلاغ والأدمن
  report: (d: { bookId?: string; userId?: string; reason: string }) =>
    request('/api/reports', { method: 'POST', body: JSON.stringify(d) }),
  adminReports: () => request('/api/admin/reports'),
  moderateReport: (id: string, status: 'resolved' | 'rejected') =>
    request(`/api/admin/reports/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  hideBook: (id: string, hidden: boolean) =>
    request(`/api/admin/books/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ hidden }) }),
  adminUsers: () => request('/api/admin/users'),
  banUser: (id: string, banned: boolean) =>
    request(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ banned }) }),
};
