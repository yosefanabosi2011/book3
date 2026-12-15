export type ListingType = 'exchange' | 'donate';
export type BookStatus = 'available' | 'reserved' | 'done';
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  country: string;
  city: string;
  points: number;
  exchanged: number;
}

export interface Book {
  id: string;
  ownerId: string;
  title: string;
  author: string;
  category: string;
  /** only used for school books */
  grade: string;
  country: string;
  city: string;
  condition: string;
  description: string;
  imageUri?: string;
  type: ListingType;
  status: BookStatus;
  createdAt: number;
}

export interface BookRequest {
  id: string;
  bookId: string;
  requesterId: string;
  ownerId: string;
  offeredBookId: string | null;
  note: string;
  status: RequestStatus;
  createdAt: number;
}

export interface Message {
  id: string;
  requestId: string;
  senderId: string;
  text: string;
  createdAt: number;
}
