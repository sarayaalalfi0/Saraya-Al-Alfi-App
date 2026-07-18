/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export interface MenuItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  prepTime: number; // in minutes
  calories: number;
  isPopular?: boolean;
  isSpicy?: boolean;
  isVegetarian?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  customizations: {
    spiciness: 'none' | 'low' | 'medium' | 'high';
    notes: string;
    extras: string[];
  };
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  address: string;
  paymentMethod: string;
  status: 'placed' | 'preparing' | 'delivering' | 'delivered';
  timestamp: string;
  scheduledTime?: string;
}

export interface Notification {
  id: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  timestamp: string;
  isRead: boolean;
  type: 'order' | 'promo' | 'system';
}

export interface Offer {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  code: string;
  discountPercent: number;
  image: string;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
}

